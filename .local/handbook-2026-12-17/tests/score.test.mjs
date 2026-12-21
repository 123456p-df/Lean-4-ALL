import assert from 'node:assert/strict'
import {test} from 'node:test'
import {points,scoreTime,timeBonus,totalPoints} from '../src/score.ts'

test('Score retains base credit and counts only complete six-second intervals',()=>{
  assert.equal(points(null),100)
  for(const [ms,bonus] of [[0,50],[5999,50],[6000,49],[11999,49],[12000,48],[299999,1],[300000,0],[3600000,0]]){
    assert.equal(timeBonus(ms),bonus)
    assert.equal(points(ms),100+bonus)
  }
  assert.equal(totalPoints({}),0)
  assert.equal(totalPoints({'3.1':{activeMs:null},'3.2':{activeMs:300000},'3.3':{activeMs:6000}}),349)
})

test('Score separates seconds, minutes and hours in the learner’s record',()=>{
  for(const [ms,label] of [[0,'0 s'],[59999,'59 s'],[60000,'1 min 0 s'],[3600000,'1 h 0 min'],[3780000,'1 h 3 min']]){
    assert.equal(scoreTime(ms),label)
  }
})
