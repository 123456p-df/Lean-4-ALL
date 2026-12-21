import {ease,fade} from '../scene'

export default function TacticBomb({progress:p,label}:{progress:number,label:'simp'|'ring'}) {
  const fall=Math.min(1,p/.41)
  const burst=ease((p-.405)/.4)
  return <>
    <svg className="simp-mark" aria-hidden="true" viewBox="0 0 110 115"
      style={{opacity:1-fade(p,.41,.05), transform:`translate(-50%, ${-165+139*fall*fall}px) rotate(${(1-fall)*-23}deg) scale(${1+.12*fall})`}}>
      <path d="M63 39Q66 13 87 16" fill="none" stroke="#89704e" strokeWidth="4" strokeLinecap="round"/>
      <path d="M88 2l3 9 10-3-7 8 8 5-11-1-4 9-1-10-10 1 8-6-6-8 9 5Z" fill="#f4a83d"/>
      <path d="M46 38l5-14 25 8-5 14" fill="#363059"/>
      <circle cx="50" cy="70" r="39" fill="#302a52"/>
      <path d="M20 57Q26 42 43 39" stroke="#8d86c2" strokeWidth="6" strokeLinecap="round" fill="none"/>
      <rect x="16" y="56" width="68" height="30" rx="8" fill="#f8f6ff"/>
      <text x="50" y="77" textAnchor="middle" fontFamily="monospace" fontSize="21" fontWeight="700" fill="#4c3dd5">{label}</text>
    </svg>
    {p>.4&&p<.85&&<div className="particles" aria-hidden="true">
      {Array.from({length:42},(_,i)=>{
        const a=i*2.39996
        const speed=55+((i*17)%115)
        return <i key={i} style={{
          background:['#7c66fd','#e99c30','#27b198','#c2baff'][i%4],
          opacity:1-fade(p,.48,.35),
          transform:`translate(${Math.cos(a)*speed*burst}px,${Math.sin(a)*speed*burst+45*burst*burst}px) rotate(${a*61*burst}deg) scale(${1.6-burst})`
        }}/>
      })}
    </div>}
  </>
}
