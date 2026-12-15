import {angle,bodies} from './domain.ts'
export const c=299792.458
export const lightSource='https://physics.nist.gov/cuu/Constants/Value/c.html'
export type Link={from:number,to:number,day:number}
export function lightTrip({from,to,day}:Link){
 function point(i:number){
 const r=bodies[i].distance,a=angle(i,day)
 return [r*Math.cos(a),r*Math.sin(a)]
 }
 const a=point(from),b=point(to)
 const distance=Math.hypot(a[0]-b[0],a[1]-b[1])
 return {distance,seconds:distance/c,round:distance*2/c}
}
export function positionAt(t:number){
 const elapsed=Math.max(0,Math.min(2,t))
 return {elapsed,fraction:elapsed<=1?elapsed:2-elapsed,stage:elapsed===0?0:elapsed<1?1:elapsed===1?2:elapsed<2?3:4}
}
function valid(route:Link){
 return route&&[route.from,route.to].every(i=>Number.isInteger(i)&&i>=0&&i<bodies.length)&&Number.isFinite(route.day)&&route.day>=0&&route.day<=1e10
}
export function restoreSignal(raw:string){
 const initial={v:1,route:{from:3,to:6,day:0},saved:null as Link|null,rate:1}
 try{
 const data=JSON.parse(raw)
 if(data.v!==1||!valid(data.route))return initial
 const copy=(a:Link)=>({from:a.from,to:a.to,day:a.day})
 return {...initial,route:copy(data.route),saved:valid(data.saved)?copy(data.saved):null,rate:[.5,1,2,4].includes(data.rate)?Number(data.rate):1}
 }catch{return initial}
}
export function guessChoices(route:Link){
 const n=lightTrip(route).seconds
 const factors=[[1,2,.25],[2,1,.5],[.5,2,1]][(route.from+route.to+Math.floor(route.day))%3]
 return factors.map(k=>k*n)
}
