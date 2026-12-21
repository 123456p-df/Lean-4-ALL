export const prefix='lean-for-all.v1.'
export const resetKey='lean-for-all.last-reset'

// Include old proof drafts and their .previous copies. Leave preferences,
// previous archives and keys we do not recognize alone.
const progress=/^(?:complete$|location$|(?:level-score|level-time|proof-complete|proof-time|syntax|tutorial|\d+\.\d+)\/)/
function snapshot(store:Storage){
  const records:Record<string,string>={}
  for(let i=0;i<store.length;i++){
    const key=store.key(i)
    if(!key?.startsWith(prefix)||!progress.test(key.slice(prefix.length)))continue
    const raw=store.getItem(key)
    if(raw!==null&&raw!=='null')records[key]=raw
  }
  return records
}

export function restart(store:Storage,expected:string|null){
  const verify=(condition:boolean)=>{if(!condition)throw Error('Course storage changed')}
  verify(store.getItem(resetKey)===expected)
  const before=snapshot(store)
  const archive='lean-for-all.archive.'+crypto.randomUUID()
  const backup=JSON.stringify(before)
  verify(store.getItem(archive)===null)
  store.setItem(archive,backup)
  verify(store.getItem(archive)===backup)

  // The loader treats JSON null as unset. Keep all keys in place and
  // notify other tabs only after the entire reset succeeds.
  const changed:string[]=[]
  try{
    for(const [key,raw] of Object.entries(before)){
      verify(store.getItem(key)===raw)
      store.setItem(key,'null')
      changed.push(key)
    }
    verify(!Object.keys(snapshot(store)).length&&store.getItem(resetKey)===expected)
    store.setItem(resetKey,archive)
  }catch(error){
    // Replay sizes in reverse so rollback fits the original storage quota.
    for(const key of changed.reverse()){
      if(store.getItem(key)==='null')store.setItem(key,before[key])
    }
    throw error
  }
}
