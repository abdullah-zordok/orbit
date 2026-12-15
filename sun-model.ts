import {bodies} from './domain.ts'
export const orbits=bodies.slice(1).map((_,i)=>i+1)
const sunRadius=bodies[0].diameter/2
const ref=bodies[3].distance
export function apparent(distance:number){
 if(!Number.isFinite(distance)||distance<=sunRadius)throw new RangeError('An orbit must lie outside the Sun')
 return {angle:360/Math.PI*Math.asin(sunRadius/distance),flux:(ref/distance)**2}
}
export function at(id:number){
 if(!orbits.includes(id))throw new RangeError('Invalid planet')
 return apparent(bodies[id].distance)
}
export const logPosition=(flux:number)=>(Math.log10(flux)+3)*25
export const field=1.8
export function projection(id:number,zoom:number){
 if(!Number.isFinite(zoom)||zoom<1||zoom>64)throw new RangeError('Invalid zoom')
 const diameter=at(id).angle*zoom/field*320
 return {diameter,cropped:diameter>320}
}
export function inspectZoom(a:number,b:number){
 return Math.min(64,Math.max(1,Math.floor(10*field*.75/Math.min(at(a).angle,at(b).angle))/10))
}
export function fitZoom(a:number,b:number){
 return Math.min(64,Math.max(1,Math.floor(10*field*.85/Math.max(at(a).angle,at(b).angle))/10))
}
export function readDisks(raw:string){
 const fallback={v:1,a:1,b:3,zoom:1}
 try{
 const s=JSON.parse(raw)
 if(s.v===1&&orbits.includes(s.a)&&orbits.includes(s.b)&&Number.isFinite(s.zoom)&&s.zoom>=1&&s.zoom<=64)return {v:1,a:Number(s.a),b:Number(s.b),zoom:Number(s.zoom)}
 }catch{}
 return fallback
}

