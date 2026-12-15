import {bodies,angle} from './domain.ts'
import {signed} from './retro-model.ts'

export const candidates=[1,2,4,5,6,7,8]
export const windowDays=730
export const gap=(a:number,b:number)=>Math.abs(signed(b-a))
export const validPair=(a:number,b:number)=>a!==b&&candidates.includes(a)&&candidates.includes(b)
function point(id:number,t:number){
 const theta=angle(id,t),r=bodies[id].distance/1e6
 return {x:r*Math.cos(theta),y:r*Math.sin(theta)}
}
export function viewPair(a:number,b:number,t:number){
 if(!validPair(a,b)||!Number.isFinite(t)||t<0||t>windowDays)throw RangeError('Invalid observation')
 const earth=point(3,t)
 function ray(id:number){
 const p=point(id,t),x=p.x-earth.x,y=p.y-earth.y
 return {x,y,bearing:Math.atan2(y,x)*180/Math.PI,distance:Math.hypot(x,y)}
 }
 const first=ray(a),second=ray(b)
 return {first,second,separation:gap(first.bearing,second.bearing),distance:Math.hypot(second.x-first.x,second.y-first.y)}
}
// Include both edges, refine every sampled local minimum, then prefer the earliest tie.
export function closest(a:number,b:number){
 const f=(t:number)=>viewPair(a,b,t).separation
 let day=0,minimum=f(0)
 function consider(t:number){
 const n=f(t)
 if(n<minimum-1e-8){day=t;minimum=n}
 }
 const step=.25
 let prev=minimum,mid=f(step)
 for(let i=2;i<=windowDays/step;i++){
 const next=f(i*step)
 if(mid<=prev&&mid<=next){
 let lo=(i-2)*step,hi=i*step
 for(let j=0;j<60;j++){
 const left=(2*lo+hi)/3,right=(lo+2*hi)/3
 if(f(left)<f(right))hi=right;else lo=left
 }
 consider((lo+hi)/2)
 }
 prev=mid;mid=next
 }
 consider(windowDays)
 return day
}
export type Observation={v:1,a:number,b:number,day:number,previous:number|null}
export function readView(raw:string):Observation{
 const valid=(v:number)=>Number.isFinite(v)&&v>=0&&v<=windowDays
 try{
 const s=JSON.parse(raw)
 if(s.v===1&&validPair(s.a,s.b)&&valid(s.day))return {v:1,a:s.a,b:s.b,day:s.day,previous:valid(s.previous)?s.previous:null}
 }catch{}
 return {v:1,a:2,b:4,day:0,previous:null}
}

// Keep radial order and bearings without covering one planet with another.
export function plotRadius(distance:number,outer:number,separation:number){
 const r=42+81*distance/outer
 const innerLimit=83+Math.max(0,(separation-20)*4)
 return distance===outer?r:Math.min(innerLimit,r)
}
