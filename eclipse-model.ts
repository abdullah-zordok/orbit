export const eclipseSource='https://science.nasa.gov/moon/eclipses/'
export type Orbit={angle:number,tilt:number,node:number}
export const presets:Orbit[]=[
 {angle:0,tilt:5,node:0},{angle:0,tilt:5,node:90},
 {angle:180,tilt:5,node:0},{angle:180,tilt:5,node:90}
]
const rad=Math.PI/180
// Diagram units only. Both cross-sections share the same x coordinate.
// The vertical exaggeration makes the orbital tilt legible on small screens.
export const orbitSize=172,earthSize=27,moonSize=13,slope=.056
export function position({angle,tilt,node}:Orbit){
 const u=(angle-node)*rad,n=node*rad,c=Math.cos(tilt*rad)
 return {
 x:-orbitSize*(Math.cos(n)*Math.cos(u)-Math.sin(n)*Math.sin(u)*c),
 y:orbitSize*(Math.sin(n)*Math.cos(u)+Math.cos(n)*Math.sin(u)*c),
 z:orbitSize*Math.sin(u)*Math.sin(tilt*rad)*5.3
 }
}
export function geometry(o:Orbit){
 const point=position(o)
 const solar=point.x<0,distance=Math.abs(point.x)
 const source=solar?moonSize:earthSize,target=solar?earthSize:moonSize
 const outer=source+slope*distance,inner=Math.max(0,source-slope*distance)
 const miss=Math.hypot(point.y,point.z)
 const zone=miss>=outer+target?'none':miss>=inner+target?'penumbra':'umbra'
 return {...point,solar,zone,miss,outer,inner,source,target}
}
export const arrangements=[['sun','moon','earth'],['sun','earth','moon']] as const
export function checkOrder(task:number,order:string[]){
 if(order.length!==3)return 'incomplete'
 if(new Set(order).size!==3||!arrangements[task])return 'invalid'
 return arrangements[task].every((name,i)=>order[i]===name)?'correct':'wrong'
}
export function readEclipse(raw:string){
 const initial={...presets[0],v:1,solved:0}
 try{
 const p=JSON.parse(raw)
 if(p.v!==1||![p.angle,p.tilt,p.node].every(Number.isFinite)||p.angle<0||p.angle>360||p.tilt<0||p.tilt>6||p.node<0||p.node>180||!Number.isInteger(p.solved)||p.solved<0||p.solved>2)return initial
 return {v:1,angle:Number(p.angle),tilt:Number(p.tilt),node:Number(p.node),solved:Number(p.solved)}
 }catch{return initial}
}

