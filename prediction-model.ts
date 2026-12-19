import {bodies,journey} from './domain.ts'

export type Attempt={id:string;planet:number;guess:number;progress:number}
export const planets=bodies.slice(1).map((_,i)=>i+1)
export function parseGuess(input:string){
 const value=input.trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)%16)).replace(/[٫,]/g,'.')
 if(!/^(?:\d{1,3}(?:\.\d{1,6})?|\.\d{1,6})$/.test(value))return null
 return Number(value)>0?Number(value):null
}
export function valid(a:Attempt){
 return !!a&&typeof a.id==='string'&&/^[a-z0-9-]{1,60}$/.test(a.id)&&planets.includes(a.planet)&&
 Number.isFinite(a.guess)&&a.guess>0&&a.guess<1000&&Number.isFinite(a.progress)&&a.progress>=0&&a.progress<=1
}
export function measureYear(a:Attempt){
 if(!valid(a))throw Error('Invalid attempt')
 const elapsed=bodies[a.planet].days*a.progress
 const {laps}=journey(3,elapsed)
 // Only snap the displayed decomposition, never the orbit or prediction error.
 const nearest=Math.round(laps)
 const display=Math.abs(nearest-laps)<=2*Number.EPSILON*laps?nearest:laps
 const whole=Math.floor(display)
 return {elapsed,laps,display,whole,fraction:display-whole,error:Math.abs(a.guess-laps)}
}
export function move(a:Attempt,to:number){
 if(!Number.isFinite(to)||a.progress===1)return a
 return {...a,progress:Math.min(1,Math.max(0,to))}
}


export function yearClue(i:number){return Math.round(bodies[i].days)}
export function options(i:number){
 const choices=[i]
 for(let step=1;step<planets.length&&choices.length<3;step++){
  const candidate=planets[(i-1+step*3)%planets.length]
  if(choices.every(p=>yearClue(p)!==yearClue(candidate)))choices.push(candidate)
 }
 return choices.sort((a,b)=>a-b)
}
// One Earth revolution takes at least 1.5 seconds of playback.
// This changes presentation speed only, never the simulated time span.
export function playbackSeconds(planet:number){
 return Math.max(12,journey(3,bodies[planet].days).laps*1.5)
}
