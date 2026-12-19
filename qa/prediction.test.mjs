import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bodies,journey} from '../domain.ts'
import {parseGuess,valid,measureYear,move,planets} from '../prediction-model.ts'
const a={planet:4,id:'m',progress:0,guess:1.88}
test('localized input and bounds',()=>{
 for(const s of ['١٫٨٨','1.88','۱٫۸۸','1,88'])assert.equal(parseGuess(s),1.88)
 for(const s of ['','-3','1e3','NaN','Infinity','1000','1.2.3'])assert.equal(parseGuess(s),null)
 assert.ok(!valid({...a,progress:NaN})&&!valid({...a,planet:0}))
})
test('orbital years and exact lap boundary',()=>{
 for(const planet of planets)assert.equal(measureYear({...a,planet,progress:1}).laps,journey(3,bodies[planet].days).laps)
 const m=measureYear(move(a,1))
 assert.equal(m.whole,1);assert.equal(m.fraction.toFixed(2),'0.88')
 assert.equal(m.laps.toFixed(2),'1.88')
 assert.equal(measureYear({...a,planet:6,progress:1}).laps.toFixed(2),'29.43')
 for(const delta of [-1e-6,0,1e-6])assert.equal(measureYear(move(a,(365.2+delta)/687)).whole,delta<0?0:1)
})
test('finite, bounded, one finish',()=>{
 assert.equal(move(a,NaN),a);assert.equal(move(a,-4).progress,0)
 const end=move(a,2);assert.equal(end.progress,1);assert.equal(move(end,0),end)
})
import {options,yearClue} from '../prediction-model.ts'
test('one unambiguous answer for every whole-day clue',()=>{
 for(const i of planets){
  const group=options(i)
  assert.ok(group.includes(i));assert.equal(new Set(group.map(yearClue)).size,3)
 }
})
import {playbackSeconds} from '../prediction-model.ts'
test('outer planets have readable playback without changing the result',()=>{
 for(const i of planets)assert.ok(playbackSeconds(i)>=journey(3,bodies[i].days).laps*1.5)
})

test('positive predictions only, in both numeral systems',()=>{
 for(const value of ['0','0.00','٠','٠٫٠٠','.0'])assert.equal(parseGuess(value),null)
 assert.equal(parseGuess('٠٫٢٤'),.24)
 assert.equal(valid({...a,guess:0}),false)
})
test('snap binary rounding at whole laps without changing the measurement',()=>{
 for(const [planet,count] of [[6,1],[7,11],[8,13]]){
  for(const offset of [-1e-10,0,1e-10]){
   const progress=(count+offset)*bodies[3].days/bodies[planet].days
   const m=measureYear({...a,planet,progress})
   assert.equal(m.laps,journey(3,bodies[planet].days*progress).laps)
   assert.equal(m.error,Math.abs(a.guess-m.laps))
   assert.equal(m.whole,offset<0?count-1:count)
   if(!offset)assert.equal(m.fraction,0)
   else assert.ok(offset<0?m.fraction>.999999:m.fraction>0)
  }
 }
 const mars=measureYear({...a,progress:.53})
 assert.equal(mars.whole,0);assert.ok(mars.display>.995&&mars.display<1)
})
