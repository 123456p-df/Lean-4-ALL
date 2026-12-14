// Adapted from the pinned MIL chapters. See /licenses/NOTICE.txt.
// Keep the source paragraphs intact. The editor shows every added declaration.
export type Block = {type:'p'|'code', text:string, context?:string}

const bounds = `def FnUb (f : ℝ → ℝ) (a : ℝ) : Prop :=
  ∀ x, f x ≤ a

def FnLb (f : ℝ → ℝ) (a : ℝ) : Prop :=
  ∀ x, a ≤ f x

def FnHasUb (f : ℝ → ℝ) :=
  ∃ a, FnUb f a

def FnHasLb (f : ℝ → ℝ) :=
  ∃ a, FnLb f a`
const ubAdd = `theorem fnUb_add {f g : ℝ → ℝ} {a b : ℝ}
    (hfa : FnUb f a) (hgb : FnUb g b) :
    FnUb (fun x ↦ f x + g x) (a + b) := by
  intro x
  exact add_le_add (hfa x) (hgb x)`

export function snippet(id:string, i:number, blocks:Block[]):string|null {
  const block=blocks[i]
  let code=block.text
  const context:string[]=[]
  let suffix=''
  const firstParagraph=(k:number)=>blocks[k].text.split('\n\n')[0]
  const scope=(ns:string,vars:string)=>{
    context.push(`namespace ${ns}\nvariable ${vars}`)
    suffix='\n\nend '+ns
  }
  switch(id) {
    case '1.1':
      return '-- Course sandbox: check the type of this string without running #eval.\n'+code.replace('#eval','#check')
    case '1.2':
      if(i===6)context.push(blocks[4].text.split('\n\n')[1])
      break
    case '2.1':
      if(i===7)return null // The displayed output of a tactic.
      if([28,30,33,35,37,42].includes(i))context.push('variable (a b c d e f : ℝ)')
      break
    case '2.2':
      if([17,19,21,25,29,31,34,38,41].includes(i))scope('MyRing','{R : Type*} [Ring R]')
      if(i===47)scope('MyGroup','{G : Type*} [Group G]')
      break
    case '2.3':
      if(i!==6)context.push('open Real\nvariable (a b c d e : ℝ)')
      if(i===9)code=code.replace('∀ a, a ≤ a','∀ a : ℝ, a ≤ a')
      if(i===39||i===42)code=code.replace(/\n  calc\n(    .+\n    .+)/,
        (_,steps:string)=>' := by\n    calc\n'+steps.replace(/^/gm,'  '))
      break
    case '2.4':
      if(i===23||i===28)context.push('section')
      if(i<=23)context.push('variable (a b c d : ℝ)')
      if(i===26||i===28)context.push('variable (w x y z : ℕ)')
      if(i===32)context.push('variable (m n : ℕ)')
      break
    case '2.5':
      if(i===4)context.push(firstParagraph(1))
      if(i===20||i===23)context.push(firstParagraph(7))
      if(i===32||i===34)context.push(firstParagraph(30))
      if(i===38)context.push(firstParagraph(36))
      break
    case '3.1':
      if(i===19||i===22)context.push(blocks[17].text,'variable (f g : ℝ → ℝ) (a b : ℝ)')
      if([30,32,37,39].includes(i))context.push('variable (f g : ℝ → ℝ)')
      if(i===50)context.push('open Function')
      break
    case '3.2':
      if(i>=14&&i<=26) {
        context.push(blocks[12].text)
        if(code.includes('fnUb_add'))context.push(ubAdd)
        if(i!==14)context.push('variable {f g : ℝ → ℝ}')
      }
      if(i===33)context.push(blocks[30].text.split('\n\ntheorem ')[0])
      if(i===35||i===38)context.push('variable {a b c : ℕ}')
      if([40,42,46,48].includes(i))context.push('open Function')
      break
    case '3.3':
      if([2,10,12].includes(i))context.push('variable (a b : ℝ)')
      if(code.includes('FnHas'))context.push(bounds)
      if([5,8,12,25,27,29,31].includes(i))context.push('variable (f : ℝ → ℝ)')
      if(i===21||i===23)context.push('variable {α : Type*} (P : α → Prop) (Q : Prop)')
      if(i===35)context.push('variable (a : ℕ)')
      break
    case '3.5':
      if(i>=3&&i<=11)context.push('variable {x y : ℝ}')
      if(i===16)scope('MyAbs','{x y : ℝ}')
      break
    case '3.6':
      if(i>=12&&i<=27)context.push(blocks[1].text)
      if(i===18)context.push(blocks[12].text)
      if(block.context)context.push(block.context)
      break
  }
  if(!context.length)return code
  return '-- Context from Mathematics in Lean\n'+context.join('\n\n')+'\n\n-- Textbook excerpt\n'+code+suffix
}
