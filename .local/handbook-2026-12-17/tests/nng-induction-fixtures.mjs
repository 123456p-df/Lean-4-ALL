export const grouped='example (n : ℕ) : 1 + n = Nat.succ n := by\n  induction n with\n  | zero =>\n    rw [add_comm]\n  | succ n ih =>\n    rw [Nat.add_succ, ih]'
export const separate='example (n : ℕ) : 1 + n = Nat.succ n := by\n  induction n\n  case zero => rfl\n  case succ k ih =>\n    rw [Nat.add_succ]\n    rw [ih]'
export const partial=grouped.replace('rw [Nat.add_succ, ih]','sorry')
export const failed=grouped.replace('rw [Nat.add_succ, ih]','rw [ih]')
export const missing=grouped.slice(0,grouped.indexOf('  | succ')).trimEnd()
export const outOfOrder=separate.replace(/  case zero => rfl\n([\s\S]*)/,'$1\n  case zero => rfl')

const reflexive = 'example (n : ℕ) : n = n := by\n  induction n'
export const bullets = reflexive+'\n  · rfl\n  · rfl'
export const direct = reflexive+'\n  rfl\n  rfl'
export const simultaneous = reflexive+'\n  all_goals rfl'
export const extraDirect = direct+'\n  rfl'
export const bulletRewrite = separate.replace('case zero =>','·').replace('case succ k ih =>','· rename_i k ih')
export const bulletFailure = grouped.split('  induction n with')[0]+'  induction n\n  · rfl\n  · rfl'
export const bulletHole = bulletFailure.replace(/rfl$/,'sorry')
export const multiGoalBranch = 'example (n : ℕ) : n = n ∧ n = n := by\n  induction n\n  · constructor\n    · rfl\n    · rfl\n  · constructor <;> rfl'
