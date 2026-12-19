export const references=['https://ssd.jpl.nasa.gov/planets/phys_par.html','https://nssdc.gsfc.nasa.gov/planetary/factsheet/','https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html']
function body(slug:string,ar:string,r:number,million:number,days:number,tilt:number,rotation:number,color:string){
 return {slug,en:slug[0].toUpperCase()+slug.slice(1),ar,diameter:r*2,distance:million*1e6,days,tilt,rotation,color,verified:'2026-12-12',sources:days?references.slice(0,2):references.slice(2)}
}
export const bodies=[
 body('sun','الشمس',695700,0,0,7.25,25.38,'#ff741a'),
 body('mercury','عطارد',2439.4,57.9,88,.034,58.6462,'#aaa6a2'),
 body('venus','الزهرة',6051.8,108.2,224.7,177.4,-243.018,'#dc9143'),
 body('earth','الأرض',6371.0084,149.6,365.2,23.4,.99726968,'#238cd7'),
 body('mars','المريخ',3389.5,228,687,25.2,1.02595676,'#dc5930'),
 body('jupiter','المشتري',69911,778.5,4331,3.1,.41354,'#d59573'),
 body('saturn','زحل',58232,1432,10747,26.7,.44401,'#e6a863'),
 body('uranus','أورانوس',25362,2867,30589,97.8,-.71833,'#69d8e5'),
 body('neptune','نبتون',24622,4515,59800,28.3,.67125,'#2867e0')]
export const ratio=(a:number,b:number)=>a/b
export const size=(d:number,max:number,width:number)=>ratio(d,max)*width
export const advance=(days:number,dt:number,speed:number)=>days+Math.min(.08,Math.max(dt,0))*speed
export const angle=(i:number,days:number)=>[0,3.55,2.25,5.18,.85,3.26,.15,4.27,2.42][i]+(i?days/bodies[i].days*2*Math.PI:0)
export function destination(path:string){
 const id=bodies.findIndex(b=>path==='/body/'+b.slug)
 return id>=0?{page:'body',id}:{page:['system','compare','tour','sources','lab','moons','moon-compare','discover','phases','phase-challenge','eclipses','eclipse-order','signal','signal-quiz','seasons','retrograde','solar-day','conjunction','sun-disks','transit','mystery','equal-areas','parallax','noon-shadow','predict','orbit-journal','year-challenge','orbit-race'].includes(path.slice(1))?path.slice(1):'missing',id:-1}
}

export function journey(i:number,elapsed:number){
 const b=bodies[i],laps=b.days?elapsed/b.days:0
 return {laps,arc:laps%1,km:2*Math.PI*b.distance*laps}
}
export function measure(a:number,b:number,progress=1){
 const units=a/b,visible=units*progress
 return {units,whole:Math.floor(visible),fraction:visible%1}
}
export function readProgress(raw:string){
 const initial={id:6,other:3,step:0,days:0,origin:0,precise:false,mode:0}
 try{
 const p=JSON.parse(raw)
 if(p.v!==2||![p.id,p.other,p.step,p.mode].every(Number.isInteger)||!bodies[p.id]||!bodies[p.other]||p.step<0||p.step>4||p.mode<0||p.mode>2||![p.days,p.origin].every(Number.isFinite)||p.origin<0||p.origin>p.days||p.days>1e10)return initial
 return {id:p.id as number,other:p.other as number,step:p.step as number,mode:p.mode as number,days:p.days as number,origin:p.origin as number,precise:p.precise===true}
 }catch{return initial}
}















