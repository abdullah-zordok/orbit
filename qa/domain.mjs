import {test} from 'node:test'
import assert from 'node:assert/strict'
import {size,ratio,angle,advance,destination} from '../domain.ts'
test('diameters',()=>{assert.equal(size(200,200,300),size(100,200,300)*2);assert.equal(ratio(200,100),2);assert.equal(ratio(100,100),1)})
test('time',()=>{assert.equal(angle(3,advance(10,.04,0)),angle(3,10));assert.equal(advance(10,0,30),10);assert.equal(advance(0,600,1),.08);assert.ok(Math.abs(angle(3,365.2)-angle(3,0)-2*Math.PI)<1e-9)})
test('routes',()=>{assert.equal(destination('/body/saturn').id,6);assert.equal(destination('/body/none').page,'missing')})

import {readProgress,measure,journey,bodies} from '../domain.ts'
test('ruler includes fraction and reverse',()=>{
 const r=measure(bodies[6].diameter,bodies[3].diameter)
 assert.equal(r.whole,9);assert.ok(r.fraction>.14&&r.fraction<.141)
 assert.equal(measure(100,200).fraction,.5);assert.equal(measure(100,100,0).whole,0)
})
test('elapsed distance and arcs',()=>{
 assert.equal(journey(3,365.2).laps,1)
 assert.equal(journey(6,10747/2).arc,.5)
 assert.equal(journey(0,100).km,0)
 assert.ok(journey(3,10747).km>journey(6,10747).km)
})
test('progress validation',()=>{
 for(const raw of ['invalid','null','{}','{"v":2,"id":100}'])assert.equal(readProgress(raw).id,6)
 assert.equal(readProgress(JSON.stringify({v:2,id:4,other:5,origin:0,step:3,days:40,mode:1})).id,4)
})

import {moons,phase,orbitRadius,readBook,correct,questions} from '../satellites.ts'
test('satellite orbits and scale',()=>{
 for(let i=0;i<5;i++){
 assert.ok(Math.abs(phase(i,moons[i].days)-phase(i,0)-2*Math.PI)<1e-8)
 assert.equal(orbitRadius(i,true),i?moons[i].distance/moons[4].distance:1)
 }
 assert.equal(moons[0].diameter,3474.8)
 assert.equal(moons[3].diameter,5262.4)
})
test('discovery answers',()=>assert.deepEqual(questions.map((_,i)=>correct(i)),[3,1,4,1,0]))
test('book safe storage',()=>{
 for(const value of ['bad','null','{}','{"v":1,"selected":40,"peer":1,"done":9}'])assert.equal(readBook(value).done,0)
 assert.equal(readBook(JSON.stringify({v:1,selected:4,peer:1,done:5})).done,5)
})

import {lighting,month,phaseLabels,prompts,options,restoreLab,illumination} from '../phase-model.ts'
test('synodic cycle, lit fraction and cardinal points',()=>{
 assert.equal(month,29.5)
 for(const [i,expected] of [0,.5,1,.5,0].entries())assert.ok(Math.abs(lighting(i/4).lit-expected)<1e-8)
 assert.deepEqual(phaseLabels.map((_,j)=>lighting(j/8).index),[0,1,2,3,4,5,6,7])
 assert.equal(lighting(-.25).index,6)
 assert.ok(illumination(Math.PI/2,.5,.5)>0&&illumination(Math.PI*1.5,.5,.5)<0)
 assert.equal(lighting(1).index,0)
})
test('challenge pool and corrupt records',()=>{
 assert.equal(new Set(prompts).size,8)
 prompts.forEach((v,j)=>{assert.equal(new Set(options(j)).size,4);assert(options(j).includes(v))})
 assert.equal(restoreLab(JSON.stringify({v:1,turn:.4,answers:prompts})).answers.length,8)
 for(const raw of ['invalid','null','{"v":1,"turn":1.5,"answers":[]}','{"v":1,"turn":0,"answers":[99]}'])assert.equal(restoreLab(raw).turn,.375)
})

import {geometry,checkOrder,readEclipse,presets} from '../eclipse-model.ts'
test('solar and lunar alignments and misses',()=>{
 assert.deepEqual(presets.map(o=>geometry(o).zone),['umbra','none','umbra','none'])
 assert.deepEqual(presets.map(o=>geometry(o).solar),[true,true,false,false])
 for(const angle of [0,180,360]){
 assert.equal(geometry({angle,tilt:0,node:90}).zone,'umbra')
 assert.equal(geometry({angle,tilt:2.5,node:90}).zone,'penumbra')
 }
 assert.equal(geometry({angle:90,tilt:0,node:0}).zone,'none')
})
test('ordering, incomplete choices and corrupt saved geometry',()=>{
 assert.equal(checkOrder(0,[]),'incomplete')
 assert.equal(checkOrder(1,['sun','earth','moon']),'correct')
 assert.equal(checkOrder(0,['sun','earth','moon']),'wrong')
 assert.equal(checkOrder(0,['sun','moon','earth']),'correct')
 assert.equal(checkOrder(1,['earth','moon','moon']),'invalid')
 assert.equal(readEclipse('{"v":1,"angle":0,"tilt":9,"node":20,"solved":2}').solved,0)
 assert.equal(readEclipse('null').tilt,5)
})

import {lightTrip,c,positionAt,restoreSignal,guessChoices} from '../light-time.ts'
test('Sun to Earth and round trip in seconds',()=>{
 const t=lightTrip({from:0,to:3,day:0})
 assert.ok(Math.abs(t.distance-149600000)<.00001)
 assert.ok(Math.abs(t.seconds-499.012)<.01)
 assert.equal(t.round,2*t.seconds)
 assert.equal(c,299792.458)
})
test('static positions, reciprocity and zero-length links',()=>{
 const r={from:3,to:4,day:42}
 assert.deepEqual(lightTrip(r),lightTrip({from:4,to:3,day:42}))
 assert.notEqual(lightTrip(r).distance,lightTrip({...r,day:132}).distance)
 assert.equal(lightTrip({...r,to:3}).seconds,0)
 assert(guessChoices(r).includes(lightTrip(r).seconds))
 assert.equal(positionAt(.25).fraction,positionAt(1.75).fraction)
 assert.equal(positionAt(1).stage,2)
 assert.equal(positionAt(7).stage,4)
 assert.equal(restoreSignal('{"v":1,"route":{"from":12,"to":0,"day":3}}').route.from,3)
})

import {restoreYear,declination,daylight} from '../daylight.ts'
test('solstices, equinoxes and opposing latitudes',()=>{
 assert.equal(destination('/seasons').page,'seasons')
 assert.ok(Math.abs(declination(90)-23.44)<1e-7)
 assert.equal(declination(270),-declination(90))
 assert.equal(daylight(51.5,90).toFixed(2),'16.40')
 for(let a=0;a<=360;a+=5){
 assert.equal(daylight(0,a),12)
 for(const l of [10,24.7,60,66.56,89.9])assert.ok(Math.abs(daylight(l,a)+daylight(-l,a)-24)<1e-8)
 }
})
test('polar boundaries and horizon',()=>{
 for(const l of [66.56,75,90]){
 assert.equal(daylight(l,90),24);assert.equal(daylight(l,270),0)
 assert.equal(daylight(-l,90),0)
 }
 for(const a of [0,180,360]){assert.equal(daylight(90,a),null);assert.equal(daylight(-89,a),12)}
 assert.throws(()=>daylight(91,0));assert.throws(()=>daylight(NaN,90));assert.throws(()=>daylight(0,Infinity))
})
test('year state guards',()=>{
 for(const s of ['bad','null','{"v":1,"lat":91,"turn":40}','{"v":1,"lat":0,"turn":361}'])assert.equal(restoreYear(s).lat,51.5)
 assert.equal(restoreYear('{"v":1,"lat":-90,"turn":0}').lat,-90)
})


import {observe,station,limit,readRetro,signed,wrap} from '../retro-model.ts'
test('relative sightline and two stationary points',()=>{
 assert.equal(destination('/retrograde').page,'retrograde')
 assert.ok(station>35&&station<39)
 for(const sign of [-1,1]){
 assert.equal(observe(sign*station).direction,0)
 assert.equal(observe(sign*(station-.01)).direction,-1)
 assert.equal(observe(sign*(station+.01)).direction,1)
 }
 assert.equal(observe(0).direction,-1)
 assert.equal(observe(0).offset,0)
 assert.equal(observe(limit).direction,1)
})
test('wrapped longitudes stay continuous across all three seam crossings',()=>{
 let prev=observe(-limit),crossings=0
 for(let i=1;i<=limit*20;i++){
 const point=observe(i/10-limit),delta=signed(point.longitude-prev.longitude)
 if(Math.abs(point.longitude-prev.longitude)>180)crossings++
 assert.ok(Math.abs(point.offset-prev.offset)<.06)
 assert.ok(Math.abs(delta-(point.offset-prev.offset))<1e-8)
 if(prev.direction===point.direction)assert.equal(Math.sign(delta),point.direction)
 prev=point
 }
 assert.equal(crossings,3);assert.equal(wrap(-720),0);assert.equal(signed(359),-1)
})
test('relative time guards',()=>{
 assert.throws(()=>observe(NaN));assert.throws(()=>observe(limit+1))
 assert.equal(readRetro('{"v":1,"day":-68}'),-68)
 for(const raw of ['{}','null','bad','{"v":1,"day":103}','{"v":1,"day":"9"}'])assert.equal(readRetro(raw),0)
})

import {solarBody,solarPose,periods,nextEvent,restoreSolar} from '../solar-model.ts'
test('solar periods from signed rates',()=>{
 assert.equal(destination('/solar-day').page,'solar-day')
 const earth=solarBody(3),mercury=solarBody(1),venus=solarBody(2)
 assert.equal(Math.round((earth.solar-earth.sidereal)*86400),236)
 assert.equal(Math.round(mercury.solar),176)
 assert.equal(Math.round(venus.solar),117)
 assert.ok(venus.rate<0&&venus.solar<venus.sidereal)
 for(const id of [1,2,3]){
 const b=solarBody(id)
 assert.ok(Math.abs(solarPose(id,b.sidereal).stars)<1e-7)
 assert.ok(Math.abs(solarPose(id,b.solar).sun)<1e-7)
 }
 assert.ok(solarPose(2,1).stars<0)
})
test('noon boundaries and locked rotation',()=>{
 assert.equal(periods(10,10).solar,null)
 assert.equal(periods(10,-10).solar,5)
 assert.equal(nextEvent(0,null,30),null)
 assert.equal(nextEvent(1,1,2),2);assert.equal(nextEvent(2,1,2),null)
 assert.throws(()=>periods(0,1));assert.throws(()=>periods(1,0))
 assert.throws(()=>solarPose(3,NaN))
 assert.equal(restoreSolar('{"v":1,"id":2,"time":20}').id,2)
 for(const raw of ['broken','null','{"v":1,"id":0,"time":0}','{"v":1,"id":3,"time":5}'])assert.equal(restoreSolar(raw).time,0)
})

import {gap,viewPair,candidates,closest,readView,windowDays} from '../conjunction-model.ts'
test('short sky arc across zero and antipodes',()=>{
 assert.equal(destination('/conjunction').page,'conjunction')
 for(const [x,y,n] of [[359,1,2],[0,360,0],[90,-90,180],[721,-721,2]]){
 assert.equal(gap(x,y),n);assert.equal(gap(y,x),n)
 }
 assert.throws(()=>viewPair(1,1,0));assert.throws(()=>viewPair(3,5,0));assert.throws(()=>viewPair(1,4,-1))
 assert.throws(()=>viewPair(1,4,731))
})
test('nearest separation for all 21 pairs includes boundaries',()=>{
 for(const a of candidates)for(const b of candidates)if(a<b){
 const t=closest(a,b),v=viewPair(a,b,t)
 assert.ok(t>=0&&t<=windowDays);assert.ok(v.distance>0)
 for(let i=0;i<=windowDays;i+=.125)assert.ok(v.separation<=viewPair(a,b,i).separation+1e-6)
 assert.ok(Math.abs(v.separation-viewPair(b,a,t).separation)<1e-7)
 }
})
test('night sky state validation',()=>{
 for(const raw of ['bad','null','{"v":1,"a":2,"b":2,"day":12}','{"v":1,"a":1,"b":4,"day":731}'])assert.equal(readView(raw).day,0)
 assert.deepEqual(readView('{"v":1,"a":2,"b":6,"day":730,"previous":0}'),{v:1,a:2,b:6,day:730,previous:0})
})

import {plotRadius} from '../conjunction-model.ts'
test('compressed sky map keeps conjunction symbols apart',()=>{
 for(const t of [0,55,60,599.613,730]){
 for(const a of candidates)for(const b of candidates)if(a<b){
 const {first,second,separation}=viewPair(a,b,t)
 const max=Math.max(first.distance,second.distance)
 const [r,s]=[first,second].map(p=>plotRadius(p.distance,max,separation))
 assert.ok(Math.sqrt(r*r+s*s-2*r*s*Math.cos(separation*Math.PI/180))>=34)
 }
 }
})

import {orbits,at,apparent,projection,logPosition,fitZoom,readDisks} from '../sun-model.ts'
test('apparent disk geometry and inverse-square irradiance',()=>{
 assert.equal(destination('/sun-disks').page,'sun-disks')
 assert.equal(at(3).flux,1)
 assert.equal(at(3).angle.toFixed(3),'0.533')
 assert.equal(apparent(299200000).flux,.25)
 assert.ok(at(1).angle/at(8).angle>77)
 assert.ok(at(1).flux/at(8).flux>6000)
 for(const id of orbits){
 const p=at(id)
 assert.ok(logPosition(p.flux)>0&&logPosition(p.flux)<100)
 if(id>1)assert.ok(p.angle<at(id-1).angle&&p.flux<at(id-1).flux)
 }
})
test('shared zoom, correct clipping and fit across 64 pairs',()=>{
 for(const a of orbits)for(const b of orbits){
 const zoom=fitZoom(a,b)
 assert.ok(!projection(a,zoom).cropped&&!projection(b,zoom).cropped)
 assert.ok(Math.abs(projection(a,zoom).diameter/projection(b,zoom).diameter-at(a).angle/at(b).angle)<1e-9)
 }
 assert.equal(projection(1,64).cropped,true);assert.equal(projection(8,64).cropped,false)
})
test('reject invalid solar centers and stale zoom',()=>{
 for(const n of [0,-1,NaN,Infinity,695700])assert.throws(()=>apparent(n))
 assert.throws(()=>at(0));assert.throws(()=>projection(3,0))
 for(const raw of ['null','bad','{"v":1,"a":0,"b":8,"zoom":3}','{"v":1,"a":3,"b":8,"zoom":0}'])assert.deepEqual(readDisks(raw),{v:1,a:1,b:3,zoom:1})
})

import {inspectZoom} from '../sun-model.ts'
test('inspect smaller disk preserves its boundary and flags clipping on the larger one',()=>{
 for(const a of orbits)for(const b of orbits){
 const zoom=inspectZoom(a,b)
 assert.equal(zoom,inspectZoom(b,a))
 assert.equal(projection(Math.max(a,b),zoom).cropped,false)
 }
 assert.equal(inspectZoom(1,8),64)
 assert.ok(projection(1,inspectZoom(1,8)).cropped)
})

import {relativeRadius,transitAt,obscured,contacts,readTransit} from '../transit-model.ts'
test('central transit depth equals square of diameter ratio',()=>{
 assert.equal(destination('/transit').page,'transit')
 for(const i of orbits){
 const r=relativeRadius(i)
 assert.equal(transitAt(i,0,0).loss,r*r)
 assert.equal(obscured(r,1-r),r*r)
 assert.equal(obscured(r,1+r),0)
 assert.equal(contacts(i,1+r),0)
 assert.equal(contacts(i,1.2),null)
 assert.equal(transitAt(i,0,1.2).remaining,1)
 }
 assert.equal(Math.round(transitAt(3,0,0).ppm),84)
})
test('transit partial segments, symmetry and limiting geometry',()=>{
 assert.ok(Math.abs(obscured(1,1)-(2/3-Math.sqrt(3)/(2*Math.PI)))<1e-12)
 for(const i of orbits){
 const r=relativeRadius(i)
 assert.ok(obscured(r,1)>0&&obscured(r,1)<r*r)
 for(const b of [0,.4,.999,1,1+r-1e-10,1+r,1.2]){
 const t=contacts(i,b)
 if(t!==null)assert.equal(transitAt(i,t,b).loss,0)
 for(let j=0;j<=270;j++){
 const x=j/200,s=transitAt(i,x,b)
 assert.deepEqual(s,transitAt(i,-x,b))
 assert.ok(Number.isFinite(s.ppm)&&s.loss>=0&&s.loss<=r*r&&s.remaining+s.loss===1)
 }
 }
 }
 assert.equal(obscured(0,0),0);assert.throws(()=>transitAt(0,0,0))
 assert.throws(()=>obscured(.1,NaN));assert.throws(()=>contacts(1,-1))
 assert.throws(()=>transitAt(3,Infinity,0))
})
test('transit data stays within the path',()=>{
 for(const raw of ['bad','null','{"v":1,"a":0,"b":5,"impact":0,"x":0}','{"v":1,"a":3,"b":5,"impact":2,"x":0}'])assert.equal(readTransit(raw).a,3)
 assert.equal(readTransit('{"v":1,"a":1,"b":5,"impact":1,"x":1.35}').a,1)
})

import {inferRatio,scenario,judge,readMystery} from '../mystery-model.ts'
test('mystery conversion and catalog coverage',()=>{
 assert.equal(destination('/mystery').page,'mystery')
 for(const id of orbits){
 const q=scenario(0,id)
 assert.ok(q.choices.includes(id)&&q.choices.length===3)
 assert.ok(Math.abs(q.ratio-relativeRadius(id))<1e-12)
 assert.equal(judge(q,id),'correct')
 for(const b of [1,1+relativeRadius(id),1.2]){
 const p=transitAt(id,0,b)
 assert.equal(inferRatio(p.ppm,p.phase),null)
 }
 }
 assert.equal(inferRatio(100,'inside'),.01)
 for(const invalid of [-1,NaN,Infinity,1000001])assert.throws(()=>inferRatio(invalid,'inside'))
})
test('incomplete evidence and rounding cannot penalize',()=>{
 const partial=scenario(1,3),miss=scenario(2,3)
 assert.equal(judge(partial,5),'insufficient');assert.equal(judge(partial,-1),'correct')
 assert.equal(judge(miss,-2),'correct');assert.equal(judge(miss,4),'insufficient')
 const q=scenario(0,3)
 assert.equal(judge({...q,peak:{...q.peak,ppm:transitAt(2,0,0).ppm+.001}},2),'ambiguous')
 assert.equal(judge(q,2),'retry')
 assert.equal(readMystery('{"round":0,"seed":1,"pick":0,"x":0,"reveal":true}').reveal,false)
 assert.equal(readMystery('bad').pick,0)
})

import {tau,wrap as orbitWrap,position,anomaly,sector,readOrbit} from '../kepler-model.ts'
test('Kepler residual, direction and cycle seams',()=>{
 assert.equal(destination('/equal-areas').page,'equal-areas')
 for(const e of [0,.01,.56,.8]){
 for(const t of [-.15,0,.01,.25,.5,.99,1.01]){
 const E=anomaly(e,t)
 assert.ok(Math.abs(E-e*Math.sin(E)-tau*t)<1e-12)
 const a=position(e,t),b=position(e,t+1)
 assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-12)
 }
 assert.ok(position(e,.001).y>0)
 }
 assert.equal(orbitWrap(-.125),.875)
 assert.ok(position(.8,.25).x<-.5)
})
test('independent triangle sums and chord lengths',()=>{
 for(const e of [0,.01,.56,.8])for(const d of [.04,.16,.32]){
 const a=sector(e,d,0),b=sector(e,d,.5)
 for(const s of [a,b])assert.ok(Math.abs(s.area-Math.PI*Math.sqrt(1-e*e)*d)<.000001)
 assert.equal(a.area.toFixed(4),b.area.toFixed(4))
 if(e===0){assert.ok(Math.abs(a.arc-d*tau)<1e-6);assert.equal(a.arc.toFixed(4),b.arc.toFixed(4))}
 else assert.ok(a.arc>b.arc)
 }
})
test('ellipse guards',()=>{
 for(const v of [NaN,-1,.81,Infinity])assert.throws(()=>anomaly(v,0))
 assert.throws(()=>sector(.3,0,0))
 assert.equal(readOrbit('null').e,.56)
 assert.equal(readOrbit('{"e":0,"duration":0.04,"t":0}').e,0)
})

test('equal area display for every slider combination',()=>{
 for(let i=0;i<=80;i++)for(let j=4;j<=32;j++){
 const a=sector(i/100,j/100,0),b=sector(i/100,j/100,.5)
 assert.equal(a.area.toFixed(4),b.area.toFixed(4),i+' '+j)
 }
})


import {parallax,recoverDistance,readPair,degrees as skyDegrees} from '../parallax-model.ts'
test('symmetric parallax, full rotation and recovery on every slider pair',()=>{
 assert.equal(destination('/parallax').page,'parallax')
 for(let i=0;i<=80;i++)for(let j=20;j<=240;j++){
 const v=parallax(i/10,j/10)
 assert.equal(v.a-v.b,v.full)
 assert.equal(v.a+v.b,0)
 if(i){
 assert.ok(v.a>0&&v.b<0)
 assert.ok(Math.abs(v.inferred-j/10)<1e-11)
 if(j<=120)assert.ok(parallax(i/10,j/5).full<v.full)
 }else assert.equal(v.inferred,null)
 }
 assert.equal(skyDegrees(parallax(8,4).full),90)
})
test('unrounded inversion and invalid geometry',()=>{
 const v=parallax(.1,24)
 assert.ok(Math.abs(recoverDistance(.1,Number(v.full.toFixed(3)))-24)>.1)
 assert.equal(recoverDistance(8,0),null)
 for(const x of [-1,Infinity,NaN,9])assert.throws(()=>parallax(x,2))
 for(const x of [0,25,Infinity,NaN])assert.throws(()=>parallax(1,x))
 assert.throws(()=>recoverDistance(1,Math.PI))
 assert.equal(readPair('bad').base,6)
 assert.equal(readPair('{"base":0,"distance":24,"mode":"a","previous":12}').base,0)
})

import {noonShadow,shadowLimit} from '../shadow-model.ts'
import {declination as solarDec} from '../daylight.ts'
test('noon shadow at equinox and zenith',()=>{
 assert.equal(destination('/noon-shadow').page,'noon-shadow')
 for(const a of [0,180,360]){
 assert.equal(noonShadow(0,a).length,0)
 for(const l of [45,-45]){
 const s=noonShadow(l,a)
 assert.equal(s.height,45);assert.ok(Math.abs(s.length-1)<1e-12)
 assert.equal(s.direction,l>0?'north':'south')
 }
 for(const l of [-90,90])assert.equal(noonShadow(l,a).phase,'horizon')
 }
})
test('declination, polar limits and clipped rays',()=>{
 for(const a of [90,270]){
 const d=solarDec(a),sign=Math.sign(d)
 assert.equal(noonShadow(d,a).phase,'zenith')
 assert.equal(noonShadow(0,a).direction,d>0?'south':'north')
 assert.equal(noonShadow(sign*90,a).direction,null)
 assert.ok(Math.abs(noonShadow(sign*90,a).height-Math.abs(d))<1e-12)
 assert.equal(noonShadow(-sign*90,a).phase,'night')
 const horizon=d-sign*90
 assert.equal(noonShadow(horizon,a).length,null)
 const low=noonShadow(horizon+sign*.001,a)
 assert.ok(low.clipped&&Number.isFinite(low.length)&&low.length>shadowLimit)
 assert.equal(noonShadow(horizon-sign*.001,a).phase,'night')
 }
 assert.throws(()=>noonShadow(91,0));assert.throws(()=>noonShadow(0,NaN))
})
test('opposite hemispheres six months apart',()=>{
 for(let t=0;t<=180;t++)for(const l of [-90,-45,0,45,90]){
 const a=noonShadow(l,t),b=noonShadow(-l,t+180)
 assert.equal(a.phase,b.phase);assert.ok(Math.abs(a.height-b.height)<1e-10)
 if(a.length!==null)assert.ok(Number.isFinite(a.length)&&a.length>=0)
 }
})

import {pair,trail,trailPoint,race,lean,spinSign,clampPitch,distance} from '../view-model.ts'
test('time lab race agrees with the time model',()=>{
 assert.deepEqual(pair(6),[3,6]);assert.deepEqual(pair(3),[3,6]);assert.deepEqual(pair(1),[1,3])
 const window=bodies[6].days
 for(const days of [0,100,5373.5,10747,40000]){
  const p=trail(3,days,days,window)
  assert.ok(Math.abs(p.turns-journey(3,Math.min(days,window)).laps)<1e-9)
  const [x,,z]=trailPoint(1,p,0),a=angle(3,days)
  assert.ok(Math.hypot(x-Math.cos(a),z+Math.sin(a))<1e-6,'the head of the trail is the planet')
 }
 assert.equal(journey(3,window).laps.toFixed(2),'29.43')
 // The trail starts where the race started and never sinks past the floor.
 const p=trail(3,10747,10747,window),[x,y,z]=trailPoint(1,p,1),a=angle(3,0)
 assert.ok(Math.hypot(x-Math.cos(a),z+Math.sin(a))<1e-6);assert.equal(y,-race.height)
 assert.equal(trail(3,9e4,9e4,window).depth,race.height);assert.equal(trail(3,5,-2,window).span,0)
})
test('3D bodies use the listed tilt and spin',()=>{
 assert.ok(Math.abs(lean(3)*180/Math.PI-23.4)<1e-9)
 // Uranus and Venus: north up, turning backwards.
 assert.ok(Math.abs(lean(7)*180/Math.PI-82.2)<1e-9);assert.equal(spinSign(7),-1);assert.equal(spinSign(2),-1);assert.equal(spinSign(6),1)
 assert.ok(clampPitch(9)<Math.PI/2&&clampPitch(-9)>-Math.PI/2)
 assert.ok(distance(.8,.5)>1&&distance(.8,.5)<distance(.4,.5))
})
test('old settings still load',()=>assert.equal(readProgress('{"v":2,"id":6,"other":3,"step":0,"days":10747,"origin":0,"precise":false,"mode":2}').mode,2))
