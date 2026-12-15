export const satelliteSources=['https://ssd.jpl.nasa.gov/sats/phys_par/','https://ssd.jpl.nasa.gov/sats/elem/','https://nssdc.gsfc.nasa.gov/planetary/factsheet/joviansatfact.html']
function moon(en:string,ar:string,radius:number,distance:number,days:number,tint:string,phase:number){
 return {en,ar,diameter:2*radius,distance,days,tint,phase,host:en==='Moon'?3:5,checked:'2026-12-12'}
}
export const moons=[
 moon('Moon','قمر الأرض',1737.4,384400,27.322,'#9fabbb',-.34),
 moon('Io','آيو',1821.49,421800,1.769138,'#f89836',2.75),
 moon('Europa','أوروبا',1560.8,671100,3.551181,'#9bcbdc',-.32),
 moon('Ganymede','غانيميد',2631.2,1070400,7.154553,'#b18367',4.25),
 moon('Callisto','كاليستو',2410.3,1882700,16.689017,'#728597',.98)]
export const orbitRadius=(i:number,scaled:boolean)=>i===0?1:scaled?moons[i].distance/moons[4].distance:[0,.43,.62,.81,1][i]
export const phase=(i:number,day:number)=>moons[i].phase+day/moons[i].days*2*Math.PI
export const questions=[
 {a:2,b:3,key:'diameter',max:true},
 {a:1,b:4,key:'days',max:false},
 {a:4,b:2,key:'distance',max:true},
 {a:0,b:1,key:'diameter',max:true},
 {a:3,b:0,key:'days',max:true}
] as const
export function correct(q:number){
 const {a,b,key,max}=questions[q]
 return (moons[a][key]>moons[b][key])===max?a:b
}
export function readBook(raw:string){
 const defaults={v:1,selected:2,peer:3,scaled:false,done:0}
 try{
 const p=JSON.parse(raw)
 if(p.v!==1||![p.selected,p.peer,p.done].every(Number.isInteger)||!moons[p.selected]||!moons[p.peer]||p.done<0||p.done>questions.length)return defaults
 return {...defaults,selected:Number(p.selected),peer:Number(p.peer),scaled:p.scaled===true,done:Number(p.done)}
 }catch{return defaults}
}

