import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bodies,destination} from '../domain.ts'
import {parseDays,restoreRace,rate,score,winner} from '../orbit-race-model.ts'
test('route and configuration',()=>{
 assert.equal(destination('/orbit-race').page,'orbit-race')
 assert.equal(parseDays('٣٦٥٫٢'),365.2)
 for(const s of ['','0','1.001','-1','Infinity','3e3','59800.01','0.5'])assert.equal(parseDays(s),null)
 assert.equal(parseDays('59800'),59800)
 for(const bad of ['{',null,'{"v":1,"first":0,"second":5,"days":1}','{"v":1,"first":4,"second":4,"days":2}'])
  assert.deepEqual(restoreRace(bad),{first:3,second:4,days:730})
 const raw='{"v":1,"first":6,"second":4,"days":88}'
 assert.deepEqual(restoreRace(raw),{first:6,second:4,days:88})
 assert.deepEqual(restoreRace(raw,4),{first:4,second:6,days:88})
})
test('all planets at and near the finish line',()=>{
 for(let i=1;i<bodies.length;i++){
  const year=bodies[i].days
  for(let lap=1;lap*year<=59800;lap++){
   assert.deepEqual(score(i,year*lap),{whole:lap,fraction:0})
   assert.equal(score(i,year*lap-.00001).whole,lap-1)
  }
 }
 for(const args of [[0,0],[9,1],[3,NaN],[3,-1],[4,Infinity]])assert.throws(()=>score(...args))
})
test('full laps count separately from progress and playback',()=>{
 const run={first:3,second:4,days:730.4}
 assert.equal(winner(run),3)
 assert.equal(winner({...run,days:687}),0)
 assert.equal(winner({...run,days:1}),0)
 assert.equal(winner({...run,first:8}),4)
 assert.equal(score(3,182.6).fraction,.5)
 assert.equal(rate({...run,days:59800,first:1}),88)
 assert.throws(()=>winner({...run,first:4}))
})
