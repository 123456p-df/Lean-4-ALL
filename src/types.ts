export type Span = { from: number, to: number }
export type MathNode = {
  kind: 'raw' | 'atom' | 'lambda' | 'forall' | 'exists' | 'sequence' | 'call' | 'op'
  name: string
  implicit?: boolean
  args?: MathNode[]
  expanded?: Formula
}
export type Formula = { lean: string, tree: MathNode }
export type Hypothesis = { name: string, type: Formula, isProp: boolean }
export type Goal = { id: string, tag: string, target: Formula, locals: Hypothesis[] }
export type Proof = Span & { statement: Formula, goal: Goal }
export type Statement = Span & { statement: Formula, result: Formula, locals: Hypothesis[] }
export type Rewrite = {rule: string, before: string, after: string}
export type Step = Span & {
  kind: string, tactic: string, before: Goal[], after: Goal[], failed: boolean,
  beforeCount: number, afterCount: number,
  placeholder: boolean, truncated: boolean, links: [string,string][], rewrites: Rewrite[]
}
export type Term = Span & {
  symbol: string | null, formula: Formula, proof: boolean, proposition: boolean, theorem: boolean
}
export type Diagnostic = Span & {severity: 'info'|'warning'|'error', text: string, line: number}
export type Declaration = {
  name: string, canonical: string, kind: string, module: string | null, line: number | null,
  doc: string, signature: string, universes: string[], premises: Formula[], conclusion: Formula,
  value: Formula | null, params: {name: string, type: string, implicit: boolean}[],
  dependencies: string[]
}
export type Result = {
  version: string, elapsed: number, messages: Diagnostic[], steps: Step[], proofs: Proof[],
  terms: Term[], statements: Statement[], limited: boolean, detail: Declaration | null,
  status: 'proved'|'checked'|'incomplete'|'error'
}
export type View = 'Proof tree' | 'Animation' | 'Translation' | 'Explorer'
export type Choice = { title: string, formula: Formula, symbol?: string | null, span?: Span }
export type EditorApi = { select(span: Span): void, focus(): void }
export type Mode = 'Example' | 'Exercise' | 'Textbook'
export type LessonCode = { id: string, mode: Mode, snippet?: number }
