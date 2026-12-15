import {bodies} from './domain.ts'

const earth=bodies[3],mars=bodies[4],tau=2*Math.PI
const e=tau/earth.days,m=tau/mars.days,r=earth.distance/mars.distance
export const limit=102
// Zero of the sightline's angular velocity, using Mars' orbital radius as one unit.
export const station=Math.acos((m+r*r*e)/(r*(e+m)))/(e-m)
export const wrap=(degrees:number)=>((degrees%360)+360)%360
export const signed=(degrees:number)=>wrap(degrees+180)-180
export function observe(t:number){
 if(!Number.isFinite(t)||Math.abs(t)>limit)throw new RangeError('relative day')
 const earth={x:r*Math.cos(e*t),y:r*Math.sin(e*t)}
 const mars={x:Math.cos(m*t),y:Math.sin(m*t)}
 const x=mars.x-earth.x,y=mars.y-earth.y
 const velocity=(m+e*r*r-r*(m+e)*Math.cos((e-m)*t))/(x*x+y*y)*360/tau
 const longitude=wrap(Math.atan2(y,x)*360/tau)
 return {earth,mars,longitude,offset:signed(longitude),velocity,direction:Math.abs(velocity)<1e-9?0:Math.sign(velocity)}
}
export function readRetro(raw:string){
 try{const s=JSON.parse(raw)
 if(s.v===1&&Number.isFinite(s.day)&&Math.abs(s.day)<=limit)return Number(s.day)
 }catch{}
 return 0
}
