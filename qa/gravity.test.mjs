import {test} from 'node:test'
import assert from 'node:assert/strict'
import {destination} from '../domain.ts'
import {initial,flight,position,duration,restore,step,worlds} from '../gravity-model.ts'
test('rocky planets, analytic heights and landing',()=>{
 assert.equal(destination('/gravity-lab').page,'gravity-lab')
 assert.equal(flight(3,5).g,9.8)
 assert.ok(flight(4,5).peak>flight(3,5).peak)
 for(const id of worlds)for(let v=1;v<=10;v+=.5){
  const f=flight(id,v)
  assert.deepEqual(position(id,v,0),{velocity:v,height:0,landed:false})
  const top=position(id,v,f.apex)
  assert.ok(Math.abs(top.velocity)<1e-12&&Math.abs(top.height-f.peak)<1e-12)
  assert.ok(position(id,v,f.apex*1.5).velocity<0)
  assert.deepEqual(position(id,v,f.returnTime),{velocity:0,height:0,landed:true})
  assert.ok(position(id,v,f.returnTime-.001).height>0)
  assert.equal(position(id,v,10).height,0)
 }
 for(const args of [[0,2],[5,5],[4,NaN],[1,11]])assert.throws(()=>flight(...args))
 assert.throws(()=>position(4,5,-1))
})
test('shared timeline and stable end',()=>{
 const j=initial()
 step(j,1)
 assert.equal(j.elapsed,0)
 j.guess=4
 for(let i=0;i<10;i++)step(j,duration(j)/20)
 assert.ok(position(3,5,j.elapsed).landed)
 assert.ok(Math.abs(position(4,5,j.elapsed).velocity)<1e-10)
 for(let i=0;i<11;i++)step(j,duration(j)/20)
 assert.equal(j.elapsed,duration(j))
 assert.ok(flight(1,1).peak>flight(4,1).peak)
})
test('validate stored jumps',()=>{
 const j=initial(4)
 const read=fields=>restore(JSON.stringify({v:1,...j,...fields}))
 assert.deepEqual(read({}),j)
 assert.equal(restore('{'),null)
 for(const bad of [{v:0},{first:0},{second:4},{speed:1.4},{elapsed:-1},{elapsed:1},{guess:1},{guess:3,elapsed:10}])assert.equal(read(bad),null)
})
