import {bodies} from './domain.ts'

export const planets=[3,1,2]
export function periods(orbit:number,spin:number){
 if(!Number.isFinite(orbit)||!Number.isFinite(spin)||orbit<=0||spin===0)throw RangeError('Invalid orbital or spin period')
 const rate=1/spin-1/orbit
 const solar=rate===0?null:Math.abs(1/rate)
 const sidereal=Math.abs(spin)
 return {rate,solar,sidereal,span:2*Math.max(sidereal,solar??0)}
}
export function solarBody(id:number){
 const b=bodies[id]
 return periods(b.days,b.rotation)
}
export function solarPose(id:number,time:number){
 if(!Number.isFinite(time)||time<0)throw RangeError('Invalid time')
 const b=bodies[id],{rate}=solarBody(id)
 const wrap=(n:number)=>n-Math.round(n)
 return {stars:360*wrap(time/b.rotation),sun:360*wrap(time*rate),orbit:360*wrap(time/b.days)}
}
export function nextEvent(time:number,period:number|null,span:number){
 if(period===null||period<=0||!Number.isFinite(period))return null
 const next=(Math.floor(time/period+1e-10)+1)*period
 return next<=span+1e-10?Math.min(span,next):null
}
export function restoreSolar(raw:string){
 try{
 const s=JSON.parse(raw)
 if(s.v===1&&planets.includes(s.id)&&Number.isFinite(s.time)&&s.time>=0&&s.time<=solarBody(s.id).span)
 return {v:1,id:Number(s.id),time:Number(s.time)}
 }catch{}
 return {v:1,id:3,time:0}
}
