import {type Tutorial,yes,no,drill,rewrites,uses} from './drill.ts'

export const firstProofs:Tutorial[]=[
  {
    before:'0.1/1',title:'Read a Lean goal',
    independent:'Can you close the goal without knowing ~x~ or ~q~? Keep the statement and replace just ~sorry~.',
    tip:'Find the claim, then write your first proof with ~rfl~.',
    idea:'An ~example~ asks you to prove a claim. ~(n : ℕ)~ gives you a natural number, such as 0, 1 or 2. The claim between the next colon and ~:= by~ is your goal. The proof starts on the next line. ~sorry~ marks a gap.',
    sample:'example (n : ℕ) : n + 2 = n + 2 := by\n  sorry',
    question:'Which part is the goal?',
    choices:[
      no('n : ℕ','This introduces the variable ~n~. Look past the closing parenthesis for the claim.'),
      yes('n + 2 = n + 2','Exactly. The expressions on both sides are identical. You can prove this without knowing ~n~.'),
      no('sorry','This marks an unfinished proof. Look just before ~:= by~ for what you must prove.')
    ],
    drills:[drill('(k : ℕ) : k + 5 = k + 5',
      'Here both sides are identical. Replace ~sorry~ with ~rfl~, the command for a matching equality. Keep the two spaces at the start of the line and press Run. A proof command is called a tactic.',
      'rfl','Select just the word ~sorry~. Type the three lowercase letters r, f, l. The last letter is an L.',
      'Both sides are ~k + 5~. In NNG 1, leave ~open NNG~ in place so Lean can find course rules. ~(x q : ℕ)~ gives you two numbers. The sign ~*~ means multiplication. Compare the two sides before doing any arithmetic.')]
  },
  {
    before:'0.1/2',title:'Rewrite with a fact',
    independent:'Which fact lets you replace ~y~ inside ~2 * y~? Use its name to make the two sides match.',
    tip:'In ~h : a = b~, the name is ~h~. Write ~rw [h]~ to replace ~a~ by ~b~ in the goal.',
    idea:'A fact you are given is called a hypothesis. In ~e : u = v~, the part before the colon names the fact. The command ~rw [e]~ reads it from left to right, even inside a larger expression.',
    sample:'e : u = v\nGoal   u + 4 = v + 4\nMove   rw [e]',
    question:'What does the left side become?',
    choices:[
      yes('v + 4','Only ~u~ changes. The new sides match, so ~rw~ closes the goal automatically.'),
      no('u + 4','That is the starting expression. Replace the ~u~ named on the left of ~e~.'),
      no('v','The fact replaces just ~u~. The surrounding ~+ 4~ stays in place.')
    ],
    drills:[drill('(a b : ℕ) (same : a = b) : 3 * a = 3 * b',
      'Now the hypothesis is called ~same~. Replace ~a~ with ~b~ in the goal using its name. Type ~[~ and Lean adds the closing bracket. In Lean, ~*~ means multiplication.',
      'rw [same]','Read the fact from left to right. Use square brackets after ~rw~. The name before ~: a = b~ belongs inside them.',
      'The rewrite changed ~3 * a~ into ~3 * b~. The goal closed, so you do not need another line.',
      'sorry',data=>rewrites(data)[0]?.after.target.lean==='3 * b = 3 * b')]
  },
  {
    before:'0.1/3',title:'Chain named rules',
    independent:'Use two rules from the row below to build ~2~ from zero. Which one can you use first?',
    tip:'~Nat.succ n~ means the next number. ~rw [first, second]~ applies two equalities in order.',
    idea:'~Nat.succ n~ or ~n.succ~ is the next number after ~n~. The ~#check~ row above an exercise shows the rules you can use. With ~open NNG~ the short names below work. A comma separates the steps of a rewrite.',
    sample:'three_eq_succ_two   3 = Nat.succ 2\ntwo_eq_succ_one     2 = Nat.succ 1\none_eq_succ_zero    1 = Nat.succ 0',
    question:'Starting with 3, which rule exposes a 2?',
    choices:[
      no('two_eq_succ_one','Its left side is ~2~. You must first make a ~2~ appear.'),
      yes('three_eq_succ_two','Now ~Nat.succ 2~ contains the ~2~ that the other rule needs.')
    ],
    drills:[drill(': 3 = Nat.succ (Nat.succ 1)',
      'Replace ~sorry~ with a single ~rw~ list. Start with ~three_eq_succ_two~, then use ~two_eq_succ_one~ inside the successor.',
      'rw [three_eq_succ_two, two_eq_succ_one]',
      'Put both names inside one pair of square brackets. Separate them with a comma. Separate commands may close the goal too early.',
      'The first rule exposed ~2~ and the second changed it to ~Nat.succ 1~. After the list, ~rw~ tried ~rfl~ and finished.',
      'sorry',data=>data.steps.some(s=>s.rewriteStates?.length===2)&&uses('NNG.three_eq_succ_two')(data)&&uses('NNG.two_eq_succ_one')(data))]
  },
  {
    before:'0.1/4',title:'Turn a rule around',
    independent:'Start from the same equality. This time, turn the inner ~Nat.succ 0~ on the right back into a number.',
    tip:'~rw [← h]~ looks for the right side of ~h~. Type ~\\l~ then Space for ~←~.',
    idea:'Use a reverse arrow inside the brackets to change which side of the rule Lean looks for. It changes the rule’s direction, regardless of where the match sits in the goal.',
    sample:'two_eq_succ_one   2 = Nat.succ 1\n\nNat.succ 1   →   2',
    question:'Which command makes this change?',
    choices:[
      no('rw [two_eq_succ_one]','This looks for ~2~ and expands it. We want to start with ~Nat.succ 1~.'),
      yes('rw [← two_eq_succ_one]','Yes. The arrow tells Lean to match the expression after the equals sign.')
    ],
    drills:[drill('(k : ℕ) : k + Nat.succ 1 = k + 2',
      'Use ~two_eq_succ_one~ backwards to replace ~Nat.succ 1~. Type ~\\l~ and Space after the opening bracket, or type ~<-~.',
      'rw [← two_eq_succ_one]','Put the arrow just before the rule name, inside the brackets.',
      'The arrow made Lean look for ~Nat.succ 1~ in the goal. Replacing it with ~2~ leaves matching sides.',
      'sorry',data=>rewrites(data).some(r=>/^(←|<-)/.test(r.rule))&&uses('NNG.two_eq_succ_one')(data))]
  },
  {
    before:'0.1/5',title:'Follow the remaining goal',
    independent:'After you remove the zero next to ~b~, which sum still needs work? Use a separate line for each move.',
    tip:'~Nat.add_zero~ rewrites ~x + 0~ to ~x~. If a different sum remains, use the rule again.',
    idea:'~Nat.add_zero~ works for any natural number. Lean first chooses a matching sum and changes every identical copy. A different sum needs another use. Keep successive commands aligned under ~by~.',
    sample:'Goal   (u + 0) + (v + 0) = u + v\nMove   rw [Nat.add_zero]',
    question:'Which sum still has a trailing zero?',
    choices:[
      no('u + 0','The first match is ~u + 0~. That zero has already gone.'),
      yes('v + 0','Right. The first match chose ~u~. The second sum has a different input, ~v~.')
    ],
    drills:[drill('(p q : ℕ) : (p + 0) * (q + 0) = p * q',
      'The first line removes the zero next to ~p~. Replace ~sorry~ with a second rewrite for ~q~. Keep both lines aligned.',
      'rw [Nat.add_zero]','Repeat the first line. The rule can now match ~q + 0~.',
      'Each use removed a zero from a different factor. In the exercise, InfoView → After shows what a selected step left to prove.',
      'rw [Nat.add_zero]\nsorry',data=>data.steps.filter(s=>s.rewriteStates?.length).length===2&&
        rewrites(data)[0].after.target.lean==='p * (q + 0) = p * q')]
  },
  {
    before:'0.1/6',title:'Choose the match',
    independent:'Remove the zero next to ~c~ first. How can you tell Lean which sum to choose?',
    tip:'A space supplies an input. ~Nat.add_zero v~ targets ~v + 0~, even if another sum appears first.',
    idea:'A rule can take an argument. The name ~Nat.add_zero~ leaves the number open. Add a space and the number to choose which instance Lean should use. All of it goes inside the brackets.',
    sample:'Goal   (u + 0) * (v + 0) = u * v',
    question:'How do you start with the right factor?',
    choices:[
      no('rw [Nat.add_zero u]','This names the input of the left factor. Find the letter next to the other zero.'),
      no('rw [Nat.add_zero, v]','A comma starts a new rule. Use a space to give the current rule an argument.'),
      yes('rw [Nat.add_zero v]','This picks ~v + 0~ even though ~u + 0~ comes first.')
    ],
    drills:[drill('(u v : ℕ) : (u + 0) * (v + 0) = u * v',
      'Remove the zero next to ~v~ first, then the one next to ~u~. Use two commands or one comma-separated list.',
      'rw [Nat.add_zero v, Nat.add_zero u]','Give ~v~ as the first argument. After that rewrite only ~u + 0~ needs attention.',
      'Choosing ~v~ changed the right factor first. In the next exercise, choose the letter next to the zero you want.',
      'sorry',data=>rewrites(data).length===2&&rewrites(data)[0].after.target.lean==='(u + 0) * v = u * v')]
  },
  {
    before:'0.1/7',title:'Add a successor',
    independent:'What must ~1~ look like before you can use the rule for adding a successor?',
    tip:'~Nat.add_succ~ turns ~a + Nat.succ b~ into ~Nat.succ (a + b)~.',
    idea:'The successor must be the second input to addition. Moving it outside leaves a smaller sum. To use the rule on ~a + 1~, first write ~1~ as ~Nat.succ 0~.',
    sample:'one_eq_succ_zero   1 = Nat.succ 0\nNat.add_succ       a + Nat.succ b = Nat.succ (a + b)',
    question:'After expanding 1 and moving the successor, what is inside it?',
    choices:[
      yes('a + 0','The second input inside the successor is now zero. ~Nat.add_zero~ can remove it.'),
      no('a + 1','The successor now sits outside. Keeping ~1~ here would count that extra step twice.')
    ],
    drills:[drill('(p q : ℕ) : p + Nat.succ q = Nat.succ (p + q)',
      'The second input is already a successor. Use ~Nat.add_succ~ in a rewrite.',
      'rw [Nat.add_succ]','The left side has the exact pattern ~a + Nat.succ b~. Put the rule name inside ~rw […]~.',
      'The successor moved outside the sum. In NNG 7 you will first need to expose a successor inside ~n + 1~.',
      'sorry',uses('Nat.add_succ'))]
  },
  {
    before:'0.1/8',title:'Find every copy',
    independent:'Expose the successors in both copies of ~2~. How many times do you need the same rule?',
    tip:'A rewrite changes every copy of the same match. Check both inputs of the sum.',
    idea:'If an expression occurs twice, one rewrite can change both copies. Contrast this with different letters in ~u + 0~ and ~v + 0~.',
    sample:'Goal   (1 : ℕ) + 1 = 2\nMove   rw [one_eq_succ_zero]',
    question:'What does the left side look like after replacement?',
    choices:[
      no('Nat.succ 0 + 1','The second ~1~ matches exactly the same rule. Check that copy too.'),
      yes('Nat.succ 0 + Nat.succ 0','Both occurrences changed. The second input now has the shape needed for ~Nat.add_succ~.')
    ],
    drills:[drill(': (1 : ℕ) + 1 = 2',
      'Use ~one_eq_succ_zero~ once for both copies of 1, then ~Nat.add_succ~ in the same list. ~(1 : ℕ)~ tells Lean which kind of number 1 is.',
      'rw [one_eq_succ_zero, Nat.add_succ]','Write one list with two rule names. The second rule moves the successor outside the addition.',
      'One rule changed both copies. The addition rule then exposed a sum small enough for Lean to compute.',
      'sorry',data=>rewrites(data).length===2&&uses('NNG.one_eq_succ_zero')(data)&&uses('Nat.add_succ')(data))]
  },
]
