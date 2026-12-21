import {excerptMarker, preservedStatements} from './levels.ts'
import type {Practice} from './practice'
import type {Result} from '../types'

// Scope the exception to the individual proof, even within a shared level.
// Names come from the learner's original Lean syntax, before macro expansion.
const automation=new Set((
  'simp simp_all simp_arith simp_all_arith simp_rw simpa simpa_all dsimp simp_wf simp_all_wf '+
  'ring ring_nf ring1 noncomm_ring linarith nlinarith norm_num norm_num1 norm_cast field_simp '+
  'positivity polyrith omega decide native_decide aesop grind exact? apply? solve_by_elim '+
  'exact_from_assumption assumption trivial tauto tauto_set simp_add ac_rfl abel abel_nf library_search '+
  'bound gcongr fun_prop linear_combination norm_num2 grind_order'
).split(' '))

const taught=new Map([
  ['2.1/33/proof/1','ac_rfl'],
  ['2.2/proof/1','ring'],
  ['2.3/26/proof/2','linarith'],
  ['2.3/44/proof/1','nlinarith'],
  ['2.5/34/proof/1','simpa'],
  ['2.5/34/proof/2','simpa'],
  ['2.5/38/proof/1','linarith'],
])
export const taughtAutomation=(proof:Practice)=>proof.kind==='nng'?proof.automation:taught.get(proof.key)
export const explicitPractice=(proof?:Practice)=>Boolean(proof&&/^[012]\./.test(proof.section))

export function restrictedWord(proof:Practice|undefined,word:string) {
  if(!proof||!explicitPractice(proof))return false
  const plain=word.replace(/[!?]+$/,'')
  return (automation.has(word)||automation.has(plain))&&taughtAutomation(proof)!==word
}

export function restriction(proof:Practice|undefined,data?:Result) {
  if(!proof||!data||!explicitPractice(proof))return
  const start=proof.kind==='textbook'?proof.starter.indexOf(excerptMarker)+excerptMarker.length:0
  return data.keywords.find(k=>k.from>=start&&restrictedWord(proof,k.word))
}

export function eligible(proof:Practice,code:string,data:Result) {
  if(data.status!=='proved'||restriction(proof,data))return false
  return proof.kind==='textbook'?preservedStatements(proof,code,data):
    code.startsWith(proof.starter.slice(0,proof.starter.lastIndexOf('\n')))
}
