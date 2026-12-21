export type ScoreBook=Record<string,{activeMs:number|null}>
export const basePoints=100
export const maxBonus=50
const bonusIntervalMs=6000

export function timeBonus(activeMs:number|null) {
  return activeMs===null?0:Math.max(0,maxBonus-Math.floor(activeMs/bonusIntervalMs))
}

export function points(activeMs:number|null) {return basePoints+timeBonus(activeMs)}

export function totalPoints(book:ScoreBook) {
  return Object.values(book).reduce((total,entry)=>total+points(entry.activeMs),0)
}

export function scoreTime(ms:number) {
  const seconds=Math.floor(ms/1000)
  if(seconds<60)return seconds+' s'
  const minutes=Math.floor(seconds/60)
  if(minutes<60)return minutes+' min '+(seconds%60)+' s'
  return Math.floor(minutes/60)+' h '+(minutes%60)+' min'
}
