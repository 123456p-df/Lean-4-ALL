import {type Tutorial,yes,no,drill,uses,usesHelper} from './drill.ts'

export const implication:Tutorial[]=[
  {
    before:'0.3/1',title:'Use a fact exactly',
    tip:'If the fact named ~h~ matches the whole goal, write ~exact h~. No brackets are needed.',
    idea:'A hypothesis is a fact you can use. With ~rw~ you change an expression inside the goal. With ~exact~ you supply a proof of the entire goal. Compare the statements after the colons.',
    sample:'red    x + y = 6\nblue   x + z = 6\nGoal   x + z = 6',
    question:'Which line finishes the proof directly?',
    choices:[
      no('exact red','The fact named ~red~ mentions ~y~. The goal mentions ~z~. Compare every letter.'),
      yes('exact blue','The entire equality matches. You can ignore any unused facts.'),
      no('exact [blue]','Square brackets make a list. ~exact~ wants a proof on its own, so use just the name.')
    ],
    drills:[drill('(u v : ℕ) (hu : u = 8) (hv : v = 8) : v = 8',
      'Pick the matching fact. Use ~exact~ followed by a space and its name.',
      'exact hv','Which name sits immediately before ~: v = 8~?',
      'The hypothesis ~hv~ already proves the goal. The variable ~u~ and the fact about it were not needed.')]
  },
  {
    before:'0.3/2',title:'Rewrite a hypothesis',
    tip:'~rw [e] at h~ changes the fact named ~h~ and leaves the goal alone.',
    idea:'Sometimes a fact is almost what you need. Add ~at~ and its name after the brackets. Then compare the updated fact with the goal and use ~exact~.',
    sample:'e : p = q\nh : p + 2 = 9\nGoal   q + 2 = 9\nMove   rw [e] at h',
    question:'What changes after this command?',
    choices:[
      yes('h : q + 2 = 9','The rewrite changed ~h~ only. You can now finish with ~exact h~.'),
      no('e : q = q','The equality ~e~ supplies the rule. The name after ~at~ tells you which fact to edit.'),
      no('Goal   p + 2 = 9','The goal stays fixed when you write ~at h~.')
    ],
    drills:[drill('(a b : ℕ) (e : a = b) (h : a * 3 = 12) : b * 3 = 12',
      'First rewrite ~h~ with ~e~. Then use the new ~h~ to finish. Put the two commands on equally indented lines.',
      'rw [e] at h\nexact h','The ~at h~ goes outside the brackets. On the next line, give Lean the updated fact.',
      'The target never changed. The type of ~h~ changed to ~b * 3 = 12~, exactly what the goal required.')]
  },
  {
    before:'0.3/3',title:'Work backwards with apply',
    tip:'Read ~P → Q~ as “P implies Q”. If ~Q~ is the goal, ~apply f~ for ~f : P → Q~ asks you to prove ~P~.',
    idea:'A rule has an input and an output. Match its output to the goal. For a rule named ~step~, ~apply step~ asks for the missing input. If you already have it, ~exact~ finishes the new goal.',
    sample:'step   a = 2 → b = 5\nha     a = 2\nGoal   b = 5\nMove   apply step',
    question:'Which claim is left to prove?',
    choices:[
      no('b = 5','That is the output of ~step~. Lean has now asked for its input.'),
      yes('a = 2','The premise is the expression before the arrow. The next line can be ~exact ha~.')
    ],
    drills:[drill('(u v : ℕ) (rule : u = 7 → v = 3) (givenU : u = 7) : v = 3',
      'Use ~apply~ on the rule whose conclusion is ~v = 3~. Then give the missing input with ~exact~.',
      'apply rule\nexact givenU','The name of the implication is ~rule~. Its premise is proved by ~givenU~.',
      'The first command replaced the goal with a premise. The second supplied its proof. Together they do the work of ~exact rule givenU~.')]
  },
  {
    before:'0.3/4',title:'See the same number two ways',
    tip:'~change … at h~ restates a fact by computation. ~Nat.succ.inj h~ cancels a successor from both sides.',
    idea:'~x + 1~ and ~Nat.succ x~ compute to the same value. Use ~change~ to show this shape explicitly. The rule ~Nat.succ.inj~ says that equal successors have equal inputs. Give it the equality as an argument.',
    sample:'h : x + 1 = 9\nchange Nat.succ x = Nat.succ 8 at h',
    question:'What does Nat.succ.inj h now prove?',
    choices:[
      yes('x = 8','Removing one successor from each side leaves ~x~ and ~8~.'),
      no('x = 9','The numeral on the right also lost its outer successor.'),
      no('Nat.succ x = 8','Injectivity removes the outer successor on both sides together.')
    ],
    drills:[
      drill('(u v : ℕ) (h : Nat.succ u = Nat.succ v) : u = v',
        'Both successors are visible. Give ~exact~ the proof obtained by applying ~Nat.succ.inj~ to ~h~.',
        'exact Nat.succ.inj h','Write the rule name, a space, then ~h~ after ~exact~.',
        'Lean accepted the argument ~h~ because it proves an equality of successors.','sorry',uses('Nat.succ.inj')),
      drill('(t : ℕ) (h : t + 1 = 6) : t = 5',
        'Restate ~h~ using successors on both sides with ~change … at h~. Then cancel them as before.',
        'change Nat.succ t = Nat.succ 5 at h\nexact Nat.succ.inj h',
        'The new statement of ~h~ should be ~Nat.succ t = Nat.succ 5~. Write it after ~change~ and before ~at h~.',
        'The first line displayed the same fact in a different form. The second line proved a new fact about the inputs.',
        'sorry',data=>uses('Nat.succ.inj')(data)&&data.steps.some(s=>s.kind==='Lean.Parser.Tactic.change'&&
          s.after[0]?.locals.some(h=>h.name==='h'&&h.type.tree.name==='Eq'&&
            h.type.tree.args?.every(side=>side.name==='Nat.succ'))))
    ]
  },
  {
    before:'0.3/5',title:'Save an intermediate fact',
    tip:'~have name := proof~ saves a new fact. ~congrArg f h~ applies the same function to both sides of ~h~.',
    idea:'The predecessor ~Nat.pred~ takes a successor back to its input. Given ~h : m = n~, the expression ~congrArg Nat.pred h~ proves ~Nat.pred m = Nat.pred n~. Give this result a short name with ~have~.',
    sample:'h : Nat.succ u = Nat.succ v\nhave smaller := congrArg Nat.pred h',
    question:'What does smaller prove after computation?',
    choices:[
      no('Nat.succ u = v','The function is applied to both sides, so the first successor disappears too.'),
      yes('u = v','Taking the predecessor removes a successor on each side. The new equality has the type we need.')
    ],
    drills:[drill('(u v : ℕ) (e : Nat.succ u = Nat.succ v) : u = v',
      'Name a new fact with ~have~. Apply ~Nat.pred~ to both sides of ~e~ with ~congrArg~. Finish with ~exact~ and the new name.',
      'have smaller := congrArg Nat.pred e\nexact smaller',
      'After ~:=~, give ~congrArg~ the function ~Nat.pred~ and then ~e~. Use your new name on the last line.',
      'You kept the original equality and made a second fact. Lean computed the predecessors when it checked your last line.',
      'sorry',data=>usesHelper(data,(_,s)=>['congrArg','Nat.pred'].every(name=>
        data.terms.some(t=>t.from>=s.from&&t.to<=s.to&&t.symbol===name))))]
  },
  {
    before:'0.3/6',title:'Start an implication',
    tip:'For an arrow in the goal, ~intro h~ assumes its left side. Prove the right side using the new fact.',
    idea:'Look at where the arrow appears. If an implication is given, ~apply~ can use it. If the implication itself is the goal, ~intro~ gives a name to the premise. You choose that name.',
    sample:'Goal   x = 4 → x + 1 = 5\nMove   intro hx',
    question:'What do you have to prove now?',
    choices:[
      yes('x + 1 = 5','The conclusion is still your job. You now have a fact named ~hx~ proving ~x = 4~.'),
      no('x = 4','That is the premise. You can use it immediately under the name ~hx~.')
    ],
    drills:[drill('(n : ℕ) : n = 11 → n = 11',
      'Choose a name after ~intro~. On a new line, give that same name to ~exact~.',
      'intro given\nexact given','Try the name ~given~. The conclusion repeats exactly what you assumed.',
      'An implication lets you use the premise while proving its conclusion. The name you chose is local to this proof.')]
  },
  {
    before:'0.3/7',title:'Introduce, then cancel',
    tip:'~intro h~ turns a premise into a fact. Supply that fact to ~Nat.succ.inj~ to prove equality of the inputs.',
    idea:'Before you write ~intro~, no name stands for the premise. Afterwards you can use that name as the input to a theorem, even if Lean needs to compute ~n + 1~ to see the successor.',
    sample:'Goal   Nat.succ a = Nat.succ b → a = b',
    question:'Which step gives the premise a name?',
    choices:[
      no('exact h','There is no fact called ~h~ yet. Introduce the premise first.'),
      yes('intro h','Now ~h~ has exactly the type of equality the cancellation rule needs.')
    ],
    drills:[drill('(p q : ℕ) : Nat.succ p = Nat.succ q → p = q',
      'Name the premise. Then use ~exact~ with the result of cancelling both successors.',
      'intro e\nexact Nat.succ.inj e','If you choose ~e~ as the name, the proof of the conclusion is ~Nat.succ.inj e~.',
      'You used the premise as an argument. In NNG 20, both occurrences of ~+ 1~ compute to successors.','sorry',uses('Nat.succ.inj'))]
  },
  {
    before:'0.3/8',title:'Turn a disagreement into False',
    tip:'~x ≠ y~ means ~x = y → False~. Use it as a rule whose output is a contradiction.',
    idea:'~False~ is the goal when you must exhibit a contradiction. A proof of inequality takes a proof of equality as input. If you have both, you can prove ~False~.',
    sample:'equal    m = n\ndiffer   m ≠ n\nGoal     False',
    question:'Which rule has False as its output?',
    choices:[
      yes('differ','~apply differ~ changes the goal to ~m = n~. The other fact supplies that equality.'),
      no('equal','This fact proves an equality. It is the input needed by the inequality.')
    ],
    drills:[drill('(x : ℕ) (no : x ≠ 5) (yes : x = 5) : False',
      'Work backwards with ~apply~ on the inequality, then supply the equality with ~exact~.',
      'apply no\nexact yes','Read ~no~ as a rule from ~x = 5~ to ~False~.',
      'The inequality ruled out exactly the equality you supplied. This is why the two assumptions cannot both hold.')]
  },
  {
    before:'0.3/9',title:'Eliminate an impossible equality',
    tip:'To prove ~x ≠ y~, assume equality. ~cases h~ closes an equality assumption that cannot have any cases.',
    idea:'A natural number is zero or a successor. Zero is never a successor. If ~h~ says the two are equal, splitting the supposed equality into cases leaves no way it could have been built.',
    sample:'n : ℕ\nh : Nat.succ n = 0\nGoal   False',
    question:'What happens after cases h?',
    choices:[
      no('Two branches','~cases n~ would split the number. Here you are inspecting an impossible equality instead.'),
      yes('No branches','There is no proof case for an equality between a successor and zero. Lean can close this branch.')
    ],
    drills:[drill('(k : ℕ) : Nat.succ k ≠ 0',
      'Use ~intro~ to assume the forbidden equality and ~cases~ on that new fact.',
      'intro h\ncases h','Choose a name for the equality. Use that same name after ~cases~ instead of the number ~k~.',
      'You ruled out every possible proof of the unwanted equality. For NNG 22 remember that ~1~ is ~Nat.succ 0~.')]
  },
  {
    before:'0.3/10',title:'Reverse an inequality',
    tip:'~Ne.symm~ turns ~a ≠ b~ around. With ~apply Ne.symm~, the goal changes to the opposite direction.',
    idea:'For a goal of the form ~a ≠ b~, use the symmetry rule for “not equal”. It turns the goal around without changing either number. You can also reverse an equality proof ~e~ by writing ~e.symm~.',
    sample:'diff   p ≠ q\nGoal   q ≠ p',
    question:'What is the goal after apply Ne.symm?',
    choices:[
      yes('p ≠ q','The given proof ~diff~ now fits exactly.'),
      no('p = q','Swapping the inputs leaves the relation ~≠~ unchanged.')
    ],
    drills:[
      drill('(a b : ℕ) (e : a = b) : b = a',
        'First reverse an equality. The expression ~e.symm~ is a proof. Give it to ~exact~.',
        'exact e.symm','Write ~.symm~ immediately after the name of the fact.',
        'The same equality now reads in the other direction.'),
      drill('(a b : ℕ) (diff : a ≠ b) : b ≠ a',
        'For an inequality use ~apply Ne.symm~ first. Finish using the original fact.',
        'apply Ne.symm\nexact diff','After you apply the symmetry rule, the goal matches ~diff~.',
        'The two inputs exchanged places. The next exercise can reuse the result from NNG 22.','sorry',uses('Ne.symm'))
    ]
  },
  {
    before:'0.3/11',title:'Cancel more than once',
    tip:'Save each smaller equality with ~have~. Use the latest fact as the next input.',
    idea:'Each use of ~Nat.succ.inj~ removes one pair of successors. Use a new name for each intermediate equality so that you can see which one the next step needs. Names like ~h1~ and ~h2~ work.',
    sample:'h : Nat.succ (Nat.succ u) = Nat.succ (Nat.succ v)\nhave h1 := Nat.succ.inj h',
    question:'Which equality does h1 prove?',
    choices:[
      no('u = v','That takes two cancellations. One pair of successors remains.'),
      yes('Nat.succ u = Nat.succ v','Precisely one pair has gone. Give ~h1~ to the same rule to remove the next pair.')
    ],
    drills:[drill('(x y : ℕ) (h : Nat.succ (Nat.succ x) = Nat.succ (Nat.succ y)) : x = y',
      'Save the first cancellation with ~have h1 := …~. Cancel once more and supply the result with ~exact~.',
      'have h1 := Nat.succ.inj h\nexact Nat.succ.inj h1','Use ~Nat.succ.inj h~ first. The input for the next cancellation is ~h1~.',
      'Two pairs took two cancellations. In a longer proof you can keep naming intermediate facts until the remaining claim is familiar.',
      'sorry',uses('Nat.succ.inj',2))]
  }
]
