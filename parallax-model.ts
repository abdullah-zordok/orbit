export const degrees=(r:number)=>r*180/Math.PI
export function recoverDistance(base:number,full:number){
 if(!Number.isFinite(base)||!Number.isFinite(full)||base<0||full<0||full>=Math.PI)throw new RangeError('Invalid measurement')
 if(!base||!full)return null
 return (base/2)/Math.tan(full/2)
}
export function parallax(base:number,distance:number){
 if(!Number.isFinite(base)||base<0||base>8||!Number.isFinite(distance)||distance<2||distance>24)throw new RangeError('Out of range')
 const half=Math.atan2(base/2,distance),full=2*half
 return {half,full,a:half,b:half?-half:0,inferred:recoverDistance(base,full)}
}
export function initialPair(){return {base:6,distance:6,mode:'both',previous:0}}
export function readPair(raw:string){
 try{
 const {base,distance,mode,previous}=JSON.parse(raw)
 parallax(base,distance)
 if(!['a','b','both'].includes(mode)||!(previous===0||(previous>=2&&previous*2===distance&&Number.isFinite(previous))))return initialPair()
 return {base:Number(base),distance:Number(distance),mode:String(mode),previous:Number(previous)}
 }catch{return initialPair()}
}
