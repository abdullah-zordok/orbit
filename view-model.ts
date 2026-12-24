import {angle,bodies} from './domain.ts'
// Pure rules for the 3D views. No Three.js here, so the 2D fallbacks and the tests share them.
export const ring={from:1.1835,to:2.337}
/** Highest camera latitude. Slightly under the pole keeps "up" defined. */
export const pole=1.45
export const clampPitch=(v:number)=>Math.max(-pole,Math.min(pole,v))
/** North poles point up. A tilt beyond 90° is the same axis described with a reversed spin. */
export const lean=(i:number)=>(bodies[i].tilt>90?180-bodies[i].tilt:bodies[i].tilt)*Math.PI/180
export const spinSign=(i:number)=>Math.sign(bodies[i].rotation)
/** Camera distance that shows a unit sphere with an apparent diameter of `share` × view height. */
export const distance=(share:number,fov:number)=>1/Math.sin(Math.atan(share*Math.tan(fov/2)))

/** The time lab always races two planets: the chosen one and Earth, or Earth and Saturn. */
export function pair(id:number):[number,number]{
 const other=id===3?6:3
 return bodies[id].days<bodies[other].days?[id,other]:[other,id]
}
/** Illustrative scene: radii are not to scale, angles and laps are. */
export const race={inner:1,outer:2.05,height:1.75}
/** The trail keeps one full orbit of the slower planet. Older laps scroll out at the bottom. */
export function trail(i:number,days:number,elapsed:number,window:number){
 const span=Math.min(Math.max(elapsed,0),window),turns=span/bodies[i].days
 return {span,turns,head:angle(i,days)%(2*Math.PI),depth:race.height*span/window}
}
/** Point `t` (0 now, 1 oldest) on a trail. Counterclockwise seen from the north. */
export function trailPoint(r:number,p:ReturnType<typeof trail>,t:number){
 const a=p.head-t*p.turns*2*Math.PI
 return [r*Math.cos(a),-t*p.depth,-r*Math.sin(a)]
}
