import assert from 'node:assert/strict'
import {createServer} from 'node:net'
import {readFileSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {prepare, root} from '../server/runtime.mjs'

const {command,env}=prepare()
const probe=join(root,'lean','IsolationProbe.lean')
const marker=join(root,'.local','isolation-'+Date.now()+'.txt')
writeFileSync(marker,'test\n',{flag:'wx'})
let connections=0
const local=createServer(s=>{connections++;s.end()})
await new Promise((ok,fail)=>local.once('error',fail).listen(0,'127.0.0.1',ok))
try {
  const args = [probe,marker,String(local.address().port)]
  async function run(cmd) {
    const {stdout}=await promisify(execFile)(cmd[0],cmd.slice(1),{env,timeout:20000,cwd:root})
    return stdout.split('\n').filter(line=>/^(read|write|child|network):/.test(line)).map(line=>line.split(' ')[0])
  }
  // The positive control contains no learner input and uses a project-local marker.
  const control=await run([join(env.LEAN_SYSROOT,'bin/lean'),'--run',...args])
  console.log('Positive control',control)
  assert.deepEqual(control,['read:allowed','write:allowed','child:allowed','network:allowed'])
  const isolated=await run([...command.slice(0,-1),...args])
  console.log('Isolated probe',isolated)
  assert.deepEqual(isolated,['read:blocked','write:blocked','child:blocked','network:blocked'])
  assert.equal(connections,1)
  assert.equal(readFileSync(marker,'utf8'),'test\nsample\n')
} finally {local.close()}
