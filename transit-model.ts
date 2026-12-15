import {bodies} from './domain.ts'
export const reach=1.35
export function relativeRadius(id:number){
 if(!Number.isInteger(id)||id<1||id>=bodies.length)throw new RangeError('Unknown planet')
 return bodies[id].diameter/bodies[0].diameter
}
const clamp=(v:number)=>Math.max(-1,Math.min(1,v))
// Stellar radius = 1. Sum two circular segments, with explicit contact limits.
export function obscured(r:number,d:number){
 if(!Number.isFinite(r)||!Number.isFinite(d)||r<0||r>1||d<0)throw new RangeError('Invalid geometry')
 if(!r||d>=1+r-1e-14)return 0
 if(d<=1-r+1e-14)return r*r
 const a=Math.acos(clamp((d*d+1-r*r)/(2*d)))
 const b=Math.acos(clamp((d*d+r*r-1)/(2*d*r)))
 const segment=(t:number)=>t-Math.sin(t)*Math.cos(t)
 return Math.min(r*r,Math.max(0,(segment(a)+r*r*segment(b))/Math.PI))
}
export function contacts(id:number,impact:number){
 const edge=1+relativeRadius(id)
 if(!Number.isFinite(impact)||impact<0)throw new RangeError('Invalid impact')
 return impact>edge?null:Math.sqrt(Math.max(0,(edge-impact)*(edge+impact)))
}
export function transitAt(id:number,x:number,impact:number){
 const r=relativeRadius(id)
 if(!Number.isFinite(x)||!Number.isFinite(impact)||impact<0)throw new RangeError('Invalid path')
 const d=Math.hypot(x,impact),loss=obscured(r,d)
 return {loss,remaining:1-loss,ppm:loss*1e6,phase:Math.abs(d-1-r)<1e-12?'contact':d>1+r?'off':d>1-r+1e-12?'partial':'inside'} as const
}
export function readTransit(raw:string){
 const initial={v:1,a:3,b:5,x:0,impact:0,zoom:false,ring:true}
 try{
 const s=JSON.parse(raw)
 if(s.v!==1||!Number.isFinite(s.x)||Math.abs(s.x)>reach||!Number.isFinite(s.impact)||s.impact<0||s.impact>1.2)return initial
 relativeRadius(s.a);relativeRadius(s.b)
 return {v:1,a:Number(s.a),b:Number(s.b),x:Number(s.x),impact:Number(s.impact),zoom:s.zoom===true,ring:s.ring!==false}
 }catch{return initial}
}

