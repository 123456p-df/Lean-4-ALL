import Lean

/-!
Send a small view of elaborated expressions. The pretty-printed text is always
available alongside the tree. Reducibility here has an educational boundary:
class dictionaries, proof terms and implementation details stay opaque.
-/
open Lean Meta Elab
namespace Course

def pretty (e : Expr) : MetaM String := do
  return (← ppExpr e).pretty 110

def leaf (value : String) (kind := "atom") : Json :=
  Json.mkObj [("kind", toJson kind), ("name", toJson value)]

def node (kind name : String) (args : Array Json)
    (extra : List (String × Json) := []) : Json :=
  Json.mkObj <| [("kind", toJson kind), ("name", toJson name), ("args", .arr args)] ++ extra

def binaryNames : List Name := [
  `And, `Or, `Iff, `Eq, `Ne, `LT.lt, `LE.le, `GT.gt, `GE.ge, `HAdd.hAdd,
  `HSub.hSub, `HMul.hMul, `HDiv.hDiv, `HPow.hPow, `HMod.hMod, `Dvd.dvd,
  `Membership.mem, `Union.union, `Inter.inter, `SDiff.sdiff, `HasSubset.Subset,
  `Min.min, `Max.max, `Function.comp, `Prod.mk]

def canUnfold (env : Environment) (n : Name) : Bool :=
  ((env.find? n) matches some (.defnInfo _)) && (
  (env.getModuleIdxFor? n).isNone || [
    `Monotone, `Antitone, `StrictMono, `StrictAnti, `Function.Injective,
    `Function.Surjective, `Function.Bijective, `Function.comp, `Function.LeftInverse,
    `Even, `Odd, `Not, `Ne, `Set.Subset, `Set.InjOn, `Set.SurjOn,
    `Set.image, `Set.preimage, `Set.range, `Set.Nonempty, `Set.BddAbove,
    `BddAbove, `BddBelow, `upperBounds, `lowerBounds, `abs].contains n)

/-- Follow binders using local declarations, never textual substitutions. -/
partial def view (term : Expr) (fuel := 18) (seen : List Name := [])
    (marked : Option FVarId := none) : MetaM Json := do
  let e := term.consumeMData.headBeta
  if fuel == 0 then return leaf (← pretty e) "raw"
  let go := fun (a : Expr) => view a (fuel - 1) seen marked
  match e with
  | .forallE n dom body bi =>
    if !body.hasLooseBVars && (← isProp dom) && (← isProp e) then
      return node "op" "implies" #[← go dom, ← go body]
    if !body.hasLooseBVars && !(← isProp e) then
      return node "op" "arrow" #[← go dom, ← go body]
    withLocalDecl n bi dom fun x => do
      return node "forall" (← pretty x) #[← go dom, ← go (body.instantiate1 x)]
        [("implicit", toJson (!bi.isExplicit))]
  | .lam n dom body bi =>
    withLocalDecl n bi dom fun x => do
      return node "lambda" (← pretty x) #[← go dom, ← go (body.instantiate1 x)]
  | .letE _ _ val body _ => go (body.instantiate1 val)
  | .fvar id =>
    if marked == some id then
      return Json.mkObj [("kind", toJson "atom"), ("name", toJson (← pretty e)), ("witnessBinder", toJson true)]
    return leaf (← pretty e)
  | .sort .. | .lit .. => return leaf (← pretty e)
  | .const .. | .app .. =>
    let fn := e.getAppFn
    let args := e.getAppArgs
    if fn.isFVar then
      let ty ← inferType fn
      let seq := args.size == 1 && ty.isForall && ty.bindingDomain!.isConstOf `Nat
      return node (if seq then "sequence" else "call") (← pretty fn) (← args.mapM go)
    let some n := fn.constName? | return leaf (← pretty e) "raw"
    if n == `OfNat.ofNat || [`Real, `Int, `Nat, `Rat, `True, `False].contains n then
      return leaf (← pretty e)
    if n == `Exists && args.size == 2 then
      if let .lam x dom body bi := args[1]!.consumeMData then
        return ← withLocalDecl x bi dom fun y => do
          return node "exists" (← pretty y) #[← go dom, ← go (body.instantiate1 y)]
    let mut extra := []
    if seen.length < 4 && !seen.contains n && canUnfold (← getEnv) n && !(← isProof e) then
      if let some result ← observing? (unfoldDefinition? e (ignoreTransparency := true)) then
        if let some expanded := result then
          let body := expanded.headBeta
          -- Preserve the application before unfolding, including local names
          -- and notation. Nested occurrences need their own source expression.
          extra := [("application", toJson (← pretty e)),
            ("expanded", Json.mkObj [("lean", toJson (← pretty body)),
            ("tree", ← view body (fuel - 1) (n :: seen))])]
    let binary := binaryNames.contains n
    let unary := [`abs, `Neg.neg, `Inv.inv, `Not, `Real.sqrt, `Set, `Real.exp, `Real.log].contains n
    if args.isEmpty && extra.isEmpty && !binary && !unary then return leaf (← pretty e)
    let info ← getFunInfo fn (some args.size)
    let mut xs := #[]
    for i in [:args.size] do
      if info.paramInfo[i]?.all (·.isExplicit) then
        xs := xs.push (← go args[i]!)
    -- Never use hidden parameters as operands or silently drop an extra
    -- argument. In particular, (f ∘ g) x is a three-argument application.
    if binary || unary then
      if xs.size != (if binary then 2 else 1) then return leaf (← pretty e) "raw"
      -- Membership.mem is declared with the container argument first.
      return node "op" n.toString (if n == `Membership.mem then xs.reverse else xs) extra
    if xs.isEmpty && extra.isEmpty then return leaf (← pretty e) "raw"
    return node "call" n.toString xs extra
  | _ => return leaf (← pretty e) "raw"

def formula (e : Expr) (marked : Option FVarId := none) : MetaM Json := do
  let e ← instantiateMVars e
  let s ← pretty e
  let t ← try view e (marked := marked) catch _ => pure (leaf s "raw")
  return Json.mkObj [("lean", toJson s), ("tree", t)]

def hypotheses : MetaM (Array Json) := do
  let mut locals := #[]
  for d in (← getLCtx) do
    unless d.isImplementationDetail || d.isAuxDecl do
      let typ ← instantiateMVars d.type
      locals := locals.push <| Json.mkObj [
        ("name", toJson (← pretty d.toExpr)), ("type", ← formula typ),
        ("isProp", toJson (← isProp typ))]
  return locals

def goalJson (id : MVarId) : MetaM Json := id.withContext do
  return Json.mkObj [("id", toJson id.name.toString),
    ("tag", toJson (← id.getTag).toString),
    ("target", ← formula (← id.getType)), ("locals", .arr (← hypotheses))]

def describe (env : Environment) (scope : Command.Scope) (requested : Name) : IO Json := do
  -- Exported aliases such as zero_mul and open namespaces need Lean's name
  -- resolver. Multiple candidates are not enough evidence to select one.
  let matches' := ResolveName.resolveGlobalName env scope.opts scope.currNamespace scope.openDecls requested
  let candidates := (matches'.filter (·.2.isEmpty) |>.map (·.1)).eraseDups
  let [name] := candidates | return Json.null
  let some c := env.find? name | return Json.null
  let ctx : ContextInfo := { env, fileMap := default, ngen := {} }
  ctx.runMetaM {} do
    let signature ← withOptions (fun o => o.setBool `pp.piBinderTypes true) <|
      pretty c.type
    let mod := (env.getModuleIdxFor? name).map fun i => env.header.moduleNames[i.toNat]!.toString
    let doc := (← findDocString? env name).getD ""
    let kind := match c with
      | .thmInfo _ => "theorem"
      | .defnInfo _ => "definition"
      | .axiomInfo _ => "axiom"
      | .inductInfo _ => "inductive"
      | .ctorInfo _ => "constructor"
      | _ => "constant"
    let body := c.value? (allowOpaque := true)
    let deps := (body.map (·.getUsedConstants)).getD #[] |>.filter fun n =>
      match env.find? n with
      | some (.thmInfo _) => true
      | some (.defnInfo _) => !n.isInternal && !(n.toString.startsWith "inst")
      | _ => false
    let (binders, params, premises, result, shortType) ← forallTelescope c.type fun xs conclusion => do
      let mut binders := #[]
      let mut params := #[]
      let mut premises := #[]
      let mut visible : Array Expr := #[]
      for x in xs do
        let d ← x.fvarId!.getDecl
        let proof ← isProp d.type
        -- Hide only the initial inferred arguments. Let Lean print the rest
        -- so dependent arguments, precedence and parentheses stay intact.
        if d.binderInfo.isExplicit || !visible.isEmpty then visible := visible.push x
        let parameter := [("name", toJson (← pretty x)), ("type", toJson (← pretty d.type)),
          ("implicit", toJson (!d.binderInfo.isExplicit))]
        -- Interleaved data and proof arguments must keep their telescope order.
        binders := binders.push (Json.mkObj (parameter ++ [("proof", toJson proof)]))
        if proof && d.binderInfo.isExplicit then
          premises := premises.push (← formula d.type)
        else
          params := params.push (Json.mkObj parameter)
      let visibleType ← mkForallFVars visible conclusion
      let shortType ← withOptions (fun o => o.setBool `pp.piBinderTypes true) <| pretty visibleType
      return (binders, params, premises, ← formula conclusion, shortType)
    let value ← if kind == "definition" && canUnfold env name then
      match body with
      | some b => formula b
      | none => pure .null
      else pure .null
    return Json.mkObj [("name", toJson requested.toString), ("canonical", toJson name.toString), ("kind", toJson kind),
      ("universes", toJson (c.levelParams.map (·.toString))),
      ("signature", toJson signature), ("shortType", toJson shortType), ("module", toJson mod),
      ("line", toJson ((← findDeclarationRanges? name).map (·.range.pos.line))),
      ("doc", toJson (doc.take 1200).toString), ("params", .arr params), ("binders", .arr binders),
      ("premises", .arr premises), ("conclusion", result), ("value", value),
      ("dependencies", toJson ((deps.take 12).map (·.toString)))]

end Course
