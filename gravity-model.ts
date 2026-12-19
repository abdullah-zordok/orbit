// NASA/JPL Planetary Physical Parameters, equatorial gravity column (m/s²).
// https://ssd.jpl.nasa.gov/planets/phys_par.html
import {bodies} from './domain.ts'

export const worlds=[1,2,3,4]
const gravity:Record<string,number>={mercury:3.70,venus:8.87,earth:9.80,mars:3.71}
export function flight(id:number,speed:number){
 const g=gravity[bodies[id]?.slug]
 if(!worlds.includes(id)||!g||!Number.isFinite(speed)||speed<1||speed>10)throw new RangeError('Invalid jump')
 return {g,peak:speed*speed/(2*g),apex:speed/g,returnTime:2*speed/g}
}
export function position(id:number,speed:number,elapsed:number){
 if(!Number.isFinite(elapsed)||elapsed<0)throw new RangeError('Invalid time')
 const f=flight(id,speed)
 const landed=elapsed>=f.returnTime
 const velocity=landed?0:speed-f.g*elapsed
 return {height:landed?0:Math.max(0,elapsed*(speed-f.g*elapsed/2)),velocity,landed}
}
export type Jump={first:number;second:number;speed:number;guess:number;elapsed:number}
export function duration(j:Jump){
 return Math.max(flight(j.first,j.speed).returnTime,flight(j.second,j.speed).returnTime)
}
export function initial(first=3):Jump{
 if(!worlds.includes(first))first=3
 return {first,second:first===4?3:4,speed:5,guess:0,elapsed:0}
}
export function restore(raw:string|null):Jump|null{
 try{
  const j=JSON.parse(raw||'null')
  if(j?.v!==1||!worlds.includes(j.first)||!worlds.includes(j.second)||j.first===j.second||
   !Number.isInteger(j.speed*2)||typeof j.speed!=='number'||!Number.isFinite(j.elapsed)||
   j.elapsed<0||j.elapsed>duration(j)||![j.first,j.second,0].includes(j.guess)||(!j.guess&&j.elapsed>0))return null
  const {first,second,speed,guess,elapsed}=j
  return {first,second,speed,guess,elapsed}
 }catch{return null}
}
export function step(j:Jump,seconds:number){
 if(!j.guess||!Number.isFinite(seconds)||seconds<=0)return
 const end=duration(j)
 const time=j.elapsed+seconds
 j.elapsed=time>=end-1e-12?end:time
}
