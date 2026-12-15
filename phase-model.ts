export const month=29.5
export const phaseLabels=[
 ['New moon','المحاق'],['Waxing crescent','هلال متزايد'],['First quarter','التربيع الأول'],
 ['Waxing gibbous','أحدب متزايد'],['Full moon','البدر'],['Waning gibbous','أحدب متناقص'],
 ['Last quarter','التربيع الأخير'],['Waning crescent','هلال متناقص']]
export const phaseSources=['https://science.nasa.gov/moon/daily-moon-guide/','https://aa.usno.navy.mil/faq/moon_phases']
export function lighting(turn:number){
 const t=((turn%1)+1)%1
 const a=t*2*Math.PI
 const index=t===0?0:t<.25?1:t===.25?2:t<.5?3:t===.5?4:t<.75?5:t===.75?6:7
 return {a,index,lit:(1-Math.cos(a))/2,x:-Math.cos(a),y:Math.sin(a)}
}
export const prompts=[3,7,2,5,0,6,1,4]
export function options(n:number){
 const right=prompts[n]
 const pool=[right,(8-right)%8,(right+4)%8,(right+2)%8,(right+6)%8,1,5]
 const unique=[...new Set(pool)].slice(0,4)
 return unique.slice(n%3+1).concat(unique.slice(0,n%3+1))
}
export function restoreLab(raw:string){
 const initial={v:1,turn:.375,answers:[] as number[],south:false}
 try{
 const p=JSON.parse(raw)
 if(p.v!==1||!Number.isFinite(p.turn)||p.turn<0||p.turn>1||!Array.isArray(p.answers)||p.answers.length>8||p.answers.some((value:number,j:number)=>!options(j).includes(value)))return initial
 return {...initial,turn:Number(p.turn),answers:p.answers as number[],south:p.south===true}
 }catch{return initial}
}
export const illumination=(angle:number,x:number,z:number)=>x*Math.sin(angle)-z*Math.cos(angle)

