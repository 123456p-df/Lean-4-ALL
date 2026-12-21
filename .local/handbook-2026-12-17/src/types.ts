export type Span = { from: number, to: number }
export type MathNode = {
  kind: 'raw' | 'atom' | 'lambda' | 'forall' | 'exists' | 'sequence' | 'call' | 'op'
  name: string
  implicit?: boolean
  witnessBinder?: true
  args?: MathNode[]
  application?: string
  expanded?: Formula
}
export type Formula = { lean: string, tree: MathNode }
export type Hypothesis = { name: string, type: Formula, isProp: boolean }
export type Goal = { id: string, tag: string, target: Formula, locals: Hypothesis[] }
export type Proof = Span & { statement: Formula, goal: Goal }
export type Statement = Span & { statement: Formula, result: Formula, locals: Hypothesis[] }
export type Rewrite = {rule: string, before: string, after: string}
export type RewriteState = {rule:string, before:Goal, after:Goal}
export type Witness = {binder:string,domain:Formula,body:Formula,value:Formula,instance:Formula}
export type Have = {
  formula: Formula, name?: string, kind: 'inline'|'separate'|'term',
  status: 'failed'|'admitted'|'open'|'proved'
}
export type Step = Span & {
  kind: string, tactic: string, before: Goal[], after: Goal[], failed: boolean,
  beforeCount: number, afterCount: number,
  placeholder: boolean, truncated: boolean, links: [string,string][], rewrites: Rewrite[], have?: Have, witness?: Witness,
  induction?:boolean, inductionOf?:string, branch?:string, rewriteStates?:RewriteState[]
}
export type Term = Span & {
  symbol: string | null, formula: Formula, proof: boolean, proposition: boolean, theorem: boolean
}
export type Diagnostic = Span & {severity: 'info'|'warning'|'error', text: string, line: number}
export type Binder = {name:string,type:string,implicit:boolean,proof:boolean}
export type Declaration = {
  binders: Binder[],
  name: string, canonical: string, kind: string, module: string | null, line: number | null,
  doc: string, signature: string, shortType: string, universes: string[], premises: Formula[], conclusion: Formula,
  value: Formula | null, params: {name: string, type: string, implicit: boolean}[],
  dependencies: string[]
}
export type Result = {
  version: string, elapsed: number, messages: Diagnostic[], steps: Step[], proofs: Proof[],
  terms: Term[], statements: Statement[], limited: boolean, detail: Declaration | null,
  keywords: (Span & {word:string,linked?:boolean})[],
  status: 'proved'|'checked'|'incomplete'|'error'
}
export type View = 'Proof tree' | 'Animation' | 'Translation' | 'Explorer'
export type Choice = { title: string, formula: Formula, symbol?: string | null, span?: Span, unfold?: boolean }
export type EditorApi = { select(span: Span): void, focus(): void }
export type Mode = 'Example' | 'Exercise' | 'Textbook' | 'Textbook level'
export type LessonCode = { id: string, mode: Mode, snippet?: number }
