export const tau=2*Math.PI
export const wrap=(t:number)=>t-Math.floor(t)
export function anomaly(e:number,time:number){
 if(!Number.isFinite(e)||e<0||e>.8||!Number.isFinite(time))throw new RangeError('Invalid ellipse')
 // The derivative 1 − e cos E is positive, and the root lies within M ± e.
 const m=tau*time
 let lo=m-e,hi=m+e
 for(let n=0;n<46;n++){
 const v=(lo+hi)/2
 if(v-e*Math.sin(v)<m)lo=v
 else hi=v
 }
 return (lo+hi)/2
}
function point(e:number,E:number){
 return {x:Math.cos(E),y:Math.sqrt(1-e*e)*Math.sin(E)}
}
export function position(e:number,t:number){
 return point(e,anomaly(e,wrap(t)))
}
export function sector(e:number,duration:number,center:0|0.5){
 if(!Number.isFinite(duration)||duration<.04||duration>.32)throw new RangeError('Invalid interval')
 const first=anomaly(e,center-duration/2),last=anomaly(e,center+duration/2)
 // Integrate independently in Cartesian coordinates. No area law in this sum.
 let prev=point(e,first),area=0,arc=0
 let coarse=prev,coarseArea=0,coarseArc=0
 const path=[prev],count=2048
 for(let i=1;i<=count;i++){
 const next=point(e,first+(last-first)*i/count)
 area+=((prev.x-e)*next.y-(next.x-e)*prev.y)/2
 arc+=Math.hypot(next.x-prev.x,next.y-prev.y)
 if(i%2===0){
 coarseArea+=((coarse.x-e)*next.y-(next.x-e)*coarse.y)/2
 coarseArc+=Math.hypot(next.x-coarse.x,next.y-coarse.y)
 coarse=next
 }
 if(i%16===0)path.push(next)
 prev=next
 }
 // Cancel the leading quadratic chord error using the half-resolution sum.
 return {area:area+(area-coarseArea)/3,arc:arc+(arc-coarseArc)/3,path}
}
export function readOrbit(raw:string){
 const defaults={e:.56,duration:.16,t:.08}
 try{
 const {e,duration,t}=JSON.parse(raw)
 if([e,duration,t].every(Number.isFinite)&&e>=0&&e<=.8&&duration>=.04&&duration<=.32&&t>=0&&t<1)
 return {e:Number(e),duration:Number(duration),t:Number(t)}
 }catch{}
 return defaults
}

