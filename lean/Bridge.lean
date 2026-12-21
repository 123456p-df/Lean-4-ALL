import MathView

/-! A newline JSON protocol. Each request starts with the same immutable imports.
    Only the preloaded modules participate in elaboration. -/
open Lean Elab Meta
namespace Course

structure Request where
  code : String
  symbol : String := ""
  trace : Bool := true
  deriving FromJson

def bounds (r : Syntax.Range) : List (String × Json) :=
  [("from", toJson r.start.byteIdx), ("to", toJson r.stop.byteIdx)]

def isWrapper (k : Name) : Bool :=
  [`Lean.Parser.Term.byTactic, `by, `Lean.Parser.Tactic.tacticSeq,
   `Lean.Parser.Tactic.tacticSeq1Indented, `Lean.Parser.Tactic.tacticSeqBracketed,
   `Lean.cdot, `Lean.cdotTk, `null, `ident].contains k

def goalsAt (ctx : ContextInfo) (mc : MetavarContext) (ids : List MVarId) : IO Json :=
  ({ctx with mctx := mc} : ContextInfo).runMetaM {} do
    return .arr (← (ids.take 16).toArray.mapM goalJson)

def tacticJson (ctx : ContextInfo) (t : TacticInfo) (r : Syntax.Range) : IO Json := do
  let before ← goalsAt ctx t.mctxBefore t.goalsBefore
  let after ← goalsAt ctx t.mctxAfter t.goalsAfter
  let (links, placeholder) ← ({ctx with mctx := t.mctxAfter} : ContextInfo).runMetaM {} do
    let mut links := #[]
    let mut hole := false
    for g in t.goalsBefore.take 16 do
      if let some val := t.mctxAfter.getExprAssignmentCore? g then
        let val ← instantiateMVars val
        hole := hole || val.hasSorry
        let remaining ← getMVars val
        for next in t.goalsAfter.take 16 do
          if remaining.contains next then
            links := links.push (toJson #[g.name.toString, next.name.toString])
    return (links, hole)
  return Json.mkObj <| bounds r ++ [
    ("kind", toJson t.stx.getKind.toString), ("before", before), ("after", after),
    ("beforeCount", toJson t.goalsBefore.length), ("afterCount", toJson t.goalsAfter.length),
    ("placeholder", toJson placeholder), ("links", .arr links),
    ("truncated", toJson (t.goalsBefore.length > 16 || t.goalsAfter.length > 16))]

def initialJson (ctx : ContextInfo) (t : TacticInfo) (r : Syntax.Range) : IO Json := do
  let some g := t.goalsBefore.head? | return .null
  ({ctx with mctx := t.mctxBefore} : ContextInfo).runMetaM {} <| g.withContext do
    let fvars := (← getLCtx).foldl (fun a d =>
      if d.isImplementationDetail || d.isAuxDecl then a else a.push d.toExpr) #[]
    let full ← mkForallFVars fvars (← g.getType)
    return Json.mkObj <| bounds r ++ [("goal", ← goalJson g), ("statement", ← formula full)]

/-- A proposition may have a term proof and no tactic state. Record its type
    in the declaration's own local context independently of proof steps. -/
def statementJson (ctx : ContextInfo) (t : TermInfo) (r : Syntax.Range) : IO Json :=
  t.runMetaM ctx do
    let e ← instantiateMVars t.expr
    unless ← isProp e do return .null
    let vars := (← getLCtx).foldl (fun a d =>
      if d.isImplementationDetail || d.isAuxDecl then a else a.push d.toExpr) #[]
    let full ← mkForallFVars vars e
    return Json.mkObj <| bounds r ++ [("locals", .arr (← hypotheses)),
      ("result", ← formula e), ("statement", ← formula full)]

def termJson (ctx : ContextInfo) (t : TermInfo) (r : Syntax.Range) : IO Json :=
  t.runMetaM ctx do
    let e ← instantiateMVars t.expr
    if e.hasExprMVar || e.hasLooseBVars then return .null
    let head := e.getAppFn.constName?
    let prop ← isProp e
    let proof ← isProof e
    if proof && head.isNone && !e.isFVar then return .null
    let info := head.bind (← getEnv).find?
    let symbol := if info.isSome then head.map (·.toString) else none
    if !prop && !proof && !e.isApp && !e.isLambda && !e.isForall && !e.isFVar && !e.isConst then
      return .null
    let body ← if proof then formula (← inferType e) else formula e
    return Json.mkObj <| bounds r ++ [
      ("symbol", toJson symbol), ("formula", body), ("proof", toJson proof),
      ("theorem", toJson (info matches some (.thmInfo _))), ("proposition", toJson prop)]

structure Observations where
  steps : Array Json := #[]
  proofs : Array Json := #[]
  statements : Array Json := #[]
  terms : Array Json := #[]
  truncated : Bool := false
  hasHole : Bool := false
  propExamples : Std.HashSet (Nat × Nat) := {}
  seenTerms : Std.HashSet (Nat × Nat) := {}
  seenSteps : Std.HashSet (Nat × Nat) := {}

/-- Preserve the outer tactic attached to original source. Generated tactics
    often share the span of the macro they implement (notably rw and sorry). -/
def observe (cs : Command.State) (types : Std.HashMap (Nat × Nat) Bool) : IO Observations := do
  let out ← IO.mkRef ({} : Observations)
  for tree in cs.infoState.trees do
    tree.visitM' (preNode := fun ctx info _ => do
      let now ← out.get
      match info with
      | .ofTacticInfo t =>
        let some r := t.stx.getRange? true | return true
        let key := (r.start.byteIdx, r.stop.byteIdx)
        let k := t.stx.getKind
        if k == `Lean.Parser.Term.byTactic then
          try
            let p ← initialJson ctx t r
            if p != .null then out.modify fun s => {s with proofs := s.proofs.push p}
          catch _ => out.modify fun s => {s with truncated := true}
        if !(t.stx matches .node ..) || isWrapper k || now.seenSteps.contains key || t.goalsBefore.isEmpty then return true
        unless t.stx.getHeadInfo matches .original .. do return true
        if now.steps.size >= 100 then
          out.modify fun s => {s with truncated := true}
          return false
        try
          let step ← tacticJson ctx t r
          out.modify fun s => {s with
            steps := s.steps.push step
            seenSteps := s.seenSteps.insert key
            truncated := s.truncated || t.goalsBefore.length > 16 || t.goalsAfter.length > 16}
        catch _ => out.modify fun s => {s with truncated := true}
      | .ofTermInfo t =>
        if t.expr.hasSorry then out.modify fun s => {s with hasHole := true}
        let some r := t.stx.getRange? true | return true
        let key := (r.start.byteIdx, r.stop.byteIdx)
        if t.isBinder || now.seenTerms.contains key || r.start == r.stop then return true
        if let some isExample := types[key]? then
          try
            let decl ← statementJson ctx t r
            if decl != .null then
              out.modify fun s => {s with
                propExamples := if isExample then s.propExamples.insert key else s.propExamples
                statements := s.statements.push decl }
          catch _ => pure ()
        if now.terms.size >= 300 then
          out.modify fun s => {s with truncated := true}
          return true
        try
          let term ← termJson ctx t r
          if term != .null then
            out.modify fun s => {s with terms := s.terms.push term, seenTerms := s.seenTerms.insert key}
        catch _ => pure ()
      | _ => pure ()
      return true)
  return ← out.get

def messageJson (file : FileMap) (m : Message) : IO Json := do
  let severity := match m.severity with
    | .information => "info"
    | .warning => "warning"
    | .error => "error"
  let r : Syntax.Range := ⟨file.ofPosition m.pos, file.ofPosition (m.endPos.getD m.pos)⟩
  return Json.mkObj <| bounds r ++ [("trace", toJson m.isTrace), ("severity", toJson severity), ("line", toJson m.pos.line),
    ("text", toJson ((← m.data.toString).take 12000).toString)]

/-- An educational subset, in addition to OS-level isolation. Parse with the
    same environment and command state that will elaborate this command. -/
def allowed (cmd : Syntax) : Bool := Id.run do
  let k := cmd.getKind
  if k == `Lean.Parser.Command.declaration then
    if ![`Lean.Parser.Command.definition, `Lean.Parser.Command.theorem,
          `Lean.Parser.Command.example, `Lean.Parser.Command.abbrev].contains cmd[1].getKind then return false
    if cmd[0].find? (fun x => !x.getAtomVal.isEmpty || x.isIdent) |>.isSome then return false
  else if ![`Lean.Parser.Command.eoi, `Lean.Parser.Command.check, `Lean.Parser.Command.variable,
            `Lean.Parser.Command.section, `Lean.Parser.Command.end, `Lean.Parser.Command.namespace,
            `Lean.Parser.Command.open, `Lean.Parser.Command.universe].contains k then return false
  let forbidden := ["run_tac", "run_elab", "run_cmd", "native_decide", "unsafe",
    "elab", "implemented_by", "sorryAx", "set_option"]
  return (cmd.find? fun x =>
    forbidden.contains x.getAtomVal || (x.isIdent && forbidden.contains x.getId.toString)).isNone

open Frontend in
partial def process : FrontendM (Option Syntax) := do
  updateCmdPos
  let cs ← getCommandState
  let input ← getInputContext
  let scope := cs.scopes.head!
  let (cmd, ps, msgs) := Parser.parseCommand input
    { env := cs.env, options := scope.opts, currNamespace := scope.currNamespace,
      openDecls := scope.openDecls } (← getParserState) cs.messages
  setParserState ps
  setMessages msgs
  if !allowed cmd then return some cmd
  modify fun s => {s with commands := s.commands.push cmd}
  elabCommandAtFrontend cmd
  -- Lean 4.30 resets diagnostics and info trees at every top-level command.
  let fresh ← getCommandState
  setCommandState { fresh with
    messages := msgs ++ fresh.messages
    infoState.trees := cs.infoState.trees.append fresh.infoState.trees }
  if Parser.isTerminalCommand cmd then return none
  process

def check (env : Environment) (req : Request) : IO Json := do
  let opts := ({} : Options).setBool `Elab.async false |>.setBool `trace.Meta.Tactic.simp.rewrite req.trace
    |>.set `maxHeartbeats (400000 : Nat) |>.set `maxRecDepth (1000 : Nat)
  let input := Parser.mkInputContext req.code "Lesson.lean"
  let (blocked, state) ← process.run { inputCtx := input } |>.run
    { parserState := {}, cmdPos := 0, commandState := Command.mkState (env.setMainModule `Lesson) {} opts }
  let cs := state.commandState
  let mut messages ← cs.messages.toList.toArray.mapM (messageJson input.fileMap)
  if let some cmd := blocked then
    let range := cmd.getRange? |>.getD ⟨0, 0⟩
    messages := messages.push <| Json.mkObj <| bounds range ++ [("severity", toJson "error"),
      ("line", toJson (input.fileMap.toPosition range.start).line),
      ("text", toJson "This command is unavailable in the course sandbox. Use examples, theorems, definitions, variables or #check. Course imports are preloaded.")]
  let mut proofs := 0
  let mut holes := false
  let mut types : Std.HashMap (Nat × Nat) Bool := {}
  for cmd in state.commands do
    if cmd.isOfKind `Lean.Parser.Command.declaration then
      if cmd[1].isOfKind `Lean.Parser.Command.theorem then
        proofs := proofs + 1
        if let some r := cmd[1][2][1][1].getRange? true then
          types := types.insert (r.start.byteIdx, r.stop.byteIdx) false
      if cmd[1].isOfKind `Lean.Parser.Command.example then
        -- The explicit result type of an example may be data, e.g. ℕ.
        if let some r := cmd[1][1][1][0][1].getRange? true then
          types := types.insert (r.start.byteIdx, r.stop.byteIdx) true
    if (cmd.find? fun x => ["sorry", "admit"].contains x.getAtomVal).isSome then
      holes := true
  let o ← observe cs types
  let bad := cs.env.constants.foldStage2 (fun flag _ ci =>
    flag || ci.type.hasSorry || (ci.value? (allowOpaque := true)).any (·.hasSorry)) false
  let detail ← if req.symbol.isEmpty then pure .null else describe cs.env cs.scopes.head! req.symbol.toName
  return Json.mkObj [("messages", .arr messages), ("steps", .arr o.steps), ("statements", .arr o.statements),
    ("proofs", .arr o.proofs), ("terms", .arr o.terms), ("proofCount", toJson (proofs + o.propExamples.size)),
    ("incomplete", toJson (holes || o.hasHole || bad)), ("limited", toJson o.truncated), ("detail", detail)]

def imports : Array Import := #[
  { module := `Mathlib.Data.Real.Basic }, { module := `Mathlib.Data.Nat.Prime.Basic },
  { module := `Mathlib.Tactic.Ring }, { module := `Mathlib.Tactic.Linarith },
  { module := `Mathlib.Tactic.NormNum }, { module := `Mathlib.Tactic.FieldSimp },
  { module := `Mathlib.Tactic.Positivity }, { module := `Mathlib.Tactic.Use },
  { module := `Mathlib.Analysis.SpecialFunctions.Log.Basic }, { module := `Mathlib.Tactic.NormNum.Prime },
  { module := `Mathlib.Tactic.Abel }, { module := `Mathlib.Tactic.Contrapose },
  { module := `Mathlib.Tactic.Push }, { module := `Mathlib.Tactic.Convert }
]

end Course

unsafe def main : IO Unit := do
  initSearchPath (← findSysroot)
  enableInitializersExecution
  let env ← importModules Course.imports {} (loadExts := true)
  let stdin ← IO.getStdin
  let stdout ← IO.getStdout
  stdout.putStrLn s!"READY {Lean.versionString}"
  stdout.flush
  repeat
    let line ← stdin.getLine
    if line.isEmpty then break
    let result ← try
      match Json.parse line >>= fromJson? (α := Course.Request) with
      | .ok req => Course.check env req
      | .error _ => pure (Json.mkObj [("error", toJson "Invalid check request.")])
    catch _ => pure (Json.mkObj [("error", toJson "Lean could not inspect this command.")])
    stdout.putStrLn result.compress
    stdout.flush
