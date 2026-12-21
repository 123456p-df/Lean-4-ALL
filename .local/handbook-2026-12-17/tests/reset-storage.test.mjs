import test from 'node:test'
import assert from 'node:assert/strict'
import {restart,resetKey} from '../src/resetProgress.ts'

const prefix='lean-for-all.v1.'
const progress={[prefix+'complete']:'["1.1"]',[prefix+'1.1/Example/']:'"draft"',[prefix+'tutorial/calc']:'"calc"'}
const other={[prefix+'dark']:'true',[prefix+'future-setting']:'1','lean-for-all.archive.20261221':'old','another.site':'test'}
function fixture(fail,initial={...progress,...other}){
  const data=new Map(Object.entries(initial))
  return {data,get length(){return data.size},key:i=>[...data.keys()][i],getItem:k=>data.get(k)??null,
    setItem(k,v){if(fail?.(k,v))throw Error('write refused');data.set(k,v)}}
}
test('keep verified backups, skip unrelated keys and reject stale resets',()=>{
  const store=fixture()
  restart(store,null)
  const backup=store.getItem(resetKey)
  assert.deepEqual(JSON.parse(store.getItem(backup)),progress)
  for(const k in progress)assert.equal(store.getItem(k),'null')
  for(const k in other)assert.equal(store.getItem(k),other[k])
  store.setItem(prefix+'complete','["2.1"]')
  assert.throws(()=>restart(store,null))
  restart(store,backup)
  assert.deepEqual(JSON.parse(store.getItem(backup)),progress)
  assert.deepEqual(JSON.parse(store.getItem(store.getItem(resetKey))),{[prefix+'complete']:'["2.1"]'})
})
test('a refused archive, interrupted write or refused final marker preserves the current work',()=>{
  for(const fail of [k=>k.startsWith('lean-for-all.archive.'),(k,v)=>k.endsWith('Example/')&&v==='null',k=>k===resetKey]){
    const store=fixture(fail)
    assert.throws(()=>restart(store,null))
    for(const [k,v] of Object.entries({...progress,...other}))assert.equal(store.getItem(k),v)
    assert.equal(store.getItem(resetKey),null)
  }
})
test('rollback fits even when short values grew to JSON null before a quota failure',()=>{
  const original={[prefix+'location']:'"a fairly long example location"',[prefix+'level-score/1.1']:'0'}
  const store=fixture(undefined,original)
  const size=()=>[...store.data.values()].join('').length
  const set=store.setItem
  let limit=Infinity
  store.setItem=(k,v)=>{
    if(size()-(store.getItem(k)?.length??0)+v.length>limit)throw Error('full')
    set(k,v)
    if(k.startsWith('lean-for-all.archive.'))limit=size()
  }
  assert.throws(()=>restart(store,null),/full/)
  for(const [k,v] of Object.entries(original))assert.equal(store.getItem(k),v)
})
