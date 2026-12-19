import {bodies} from './domain.ts'

export type Setup={first:number;second:number;days:number}
export const limit=59800
const planet=(i:number)=>Number.isInteger(i)&&i>0&&i<bodies.length
export function parseDays(input:string){
 const text=input.trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[٫,]/,'.')
 if(!/^\d+(?:\.\d{1,2})?$/.test(text))return null
 const n=Number(text)
 return n>=1&&n<=limit?n:null
}
export function restoreRace(raw:string|null,reference=0):Setup{
 let setup:Setup={first:3,second:4,days:730}
 try{
  const p=JSON.parse(raw||'null')
  if(p?.v===1&&planet(p.first)&&planet(p.second)&&p.first!==p.second&&typeof p.days==='number'&&parseDays(String(p.days))!==null)
   setup={first:p.first,second:p.second,days:p.days}
 }catch{}
 if(planet(reference)&&reference!==setup.first){
  if(reference===setup.second)setup.second=setup.first
  setup.first=reference
 }
 return setup
}
export function score(id:number,elapsed:number){
 if(!planet(id)||!Number.isFinite(elapsed)||elapsed<0||elapsed>limit)throw new RangeError('Invalid race')
 const laps=elapsed/bodies[id].days
 const nearest=Math.round(laps)
 const exact=Math.abs(laps-nearest)<=Number.EPSILON*Math.max(1,laps)*2?nearest:laps
 const whole=Math.floor(exact)
 return {whole,fraction:exact-whole}
}
export function winner({first,second,days}:Setup){
 if(first===second||days<1)throw new RangeError('Invalid race')
 const lead=score(first,days).whole-score(second,days).whole
 return lead===0?0:lead>0?first:second
}
export function rate({first,second,days}:Setup){
 return Math.min(days/10,bodies[first].days,bodies[second].days)
}
