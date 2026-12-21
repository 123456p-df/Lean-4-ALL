import {type Tutorial,yes,no,drill,rewrites,uses} from './drill.ts'

export const algorithms:Tutorial[]=[
  {
    before:'0.4/1',title:'Bring two inputs together',
    tip:'Undo the grouping first. The arrow in ~rw [← rule]~ lets you return to the left side of an equality.',
    idea:'In ~a + (b + c)~, the inputs of the outer sum are ~a~ and the whole expression ~b + c~. To swap only ~a~ and ~b~, put them in their own sum first.',
    sample:'group   a + b + c = a + (b + c)\nStart   a + (b + c)',
    question:'Which command exposes a + b?',
    choices:[
      yes('rw [← group]','The expression matches the right side of ~group~. Reading it backwards produces ~(a + b) + c~.'),
      no('rw [group]','The sum is already grouped on the right. The forward rule needs a sum grouped on the left.')
    ],
    drills:[drill('(p q s : ℕ) (group : p + q + s = p + (q + s)) (swap : p + q = q + p) : p + (q + s) = q + p + s',
      'Undo ~group~, then use ~swap~ on just the inner pair. Use a single list.',
      'rw [← group, swap]','Use the arrow only on the first rule. The second already has the desired direction.',
      'The last input stayed in place. In NNG 25 use one more grouping step after the swap.',
      'sorry',data=>rewrites(data).length===2)]
  },
  {
    before:'0.4/2',title:'Repeat a shrinking move',
    tip:'~repeat rw [rule]~ keeps trying a rewrite. Use a rule that eventually runs out of matches.',
    idea:'Each rewrite with ~Nat.add_zero~ removes a trailing zero. There are finitely many. A rule that only exchanges two letters could put them back in the starting order, so repeating such a swap can loop.',
    sample:'(p + 0) + (q + 0) + (r + 0)\nrepeat rw [Nat.add_zero]',
    question:'Why does this repetition stop?',
    choices:[
      no('It runs exactly three times','There is no count in ~repeat~. Different inputs can require different numbers of steps.'),
      yes('Each match removes a zero','Eventually there is no matching sum or no remaining goal. The same reasoning works for moving parentheses consistently to the right.')
    ],
    drills:[drill('(x y : ℕ) : (x + 0) * (y + 0) = x * y',
      'Remove the trailing zeros with one repeated command. Use ~repeat~ before ~rw~.',
      'repeat rw [Nat.add_zero]','Put the repeated tactic on the same line as ~repeat~. Give it just the zero rule.',
      'You specified the operation once. Lean repeated it until the goal closed.','sorry',uses('Nat.add_zero'))]
  },
  {
    before:'0.4/3',title:'Choose a simplifier rule list',
    tip:'~simp only [h, rule]~ repeatedly simplifies with the listed facts and basic computation.',
    idea:'A list in ~rw~ is a sequence of moves. A list in ~simp only~ is a set of rules Lean can reuse. The simplifier also orders swaps so it can put expressions into a consistent order. This exercise allows ~simp~ for credit.',
    sample:'h : p = q\nGoal   p + 0 = q\nRules  h, Nat.add_zero',
    question:'Which line asks for just those rules?',
    choices:[
      yes('simp only [h, Nat.add_zero]','The word ~only~ limits the rewrite rules. Lean can use each of them wherever needed.'),
      no('simp [h, Nat.add_zero]','This adds the two rules to the default collection. Include ~only~ to choose the list yourself.')
    ],
    drills:[drill('(u v : ℕ) (e : u = v) : (u + 0) * (u + 0) = v * v',
      'Use ~simp only~ with ~e~ and ~Nat.add_zero~ to simplify both factors.',
      'simp only [e, Nat.add_zero]','Place ~only~ before the opening bracket. Use a comma between the two rules.',
      'The same pair of rules handled both factors. For a long sum, choose rules that order the inputs.',
      'sorry',uses('Nat.add_zero'))]
  },
  {
    before:'0.4/4',title:'Extend the default rules',
    tip:'~simp [h]~ adds ~h~ to the usual simplification rules. Leave out ~only~ when you want the defaults.',
    idea:'The default rules already remove a trailing zero. Add a local equality to simplify the part the defaults cannot know. The accepted automation in the scored exercise is shown above its editor.',
    sample:'h : p = q\nGoal   p + 0 = q',
    question:'Which line adds h to the default collection?',
    choices:[
      no('simp only [h]','The word ~only~ restricts the list. The task asks you to extend the defaults.'),
      yes('simp [h]','The brackets tell Lean which extra rule to use with its built-in collection.')
    ],
    drills:[drill('(u v : ℕ) (e : u = v) : u + 0 = v',
      'Give ~simp~ just the extra fact ~e~ and let the default rules handle zero.',
      'simp [e]','Put ~e~ in brackets after ~simp~. Omit ~only~ this time.',
      'The extra fact connected the two letters. In the scored sum, add the exchange rules you learned earlier.')]
  },
  {
    before:'0.4/7',title:'Use a contradiction as a plan',
    tip:'To prove a new inequality, assume equality and work backwards from an inequality you already have.',
    idea:'Read ~p ≠ q~ as a rule with output ~False~. After ~intro~ converts a negative goal into ~False~, use ~apply~ on the given inequality to see the precise equality you need.',
    sample:'diff   p ≠ q\nGoal   q ≠ p\nMoves  intro e\n       apply diff',
    question:'What is the goal now?',
    choices:[
      no('q = p','This is the type of ~e~, the equality you just assumed. The given inequality expects the opposite direction.'),
      yes('p = q','The assumption ~e~ proves the reverse. Use ~e.symm~ to change direction.')
    ],
    drills:[drill('(x y : ℕ) (diff : x ≠ y) : y ≠ x',
      'Assume the unwanted equality, apply ~diff~, then supply the reversed equality using ~.symm~.',
      'intro e\napply diff\nexact e.symm','Read the type of your new fact. If you called it ~e~, the opposite equality is ~e.symm~.',
      'You reduced a new inequality to the given one. In NNG 31 the needed operation is cancelling successors.')]
  },
  {
    before:'0.4/8',title:'Decide a numerical claim',
    tip:'~decide~ computes a yes-or-no result for a statement with a decision procedure.',
    idea:'A closed calculation contains no unknown inputs. Lean can decide these equalities and inequalities by computing the numbers. With an unknown variable it may need a proof instead. Check that the exercise allows this tactic.',
    sample:'A   (7 : ℕ) + 4 = 11\nB   (n : ℕ) + 4 = 11',
    question:'Which calculation has no unknown inputs?',
    choices:[
      yes('A','Both sides are fixed numbers, so Lean can calculate whether they agree.'),
      no('B','The letter ~n~ has no fixed value. The statement is true for some choices and false for others.')
    ],
    drills:[drill(': (6 : ℕ) + 5 ≠ 12',
      'Use a single tactic to decide whether the two numbers are different. No brackets or arguments are needed.',
      'decide','The tactic is the lowercase word ~decide~.',
      'Lean computed the sum and checked the inequality. This shortcut is allowed only in the exercises that teach it.')]
  }
]
