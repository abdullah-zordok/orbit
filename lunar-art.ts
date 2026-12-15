import {moons} from './satellites.ts'
import {canvas,random} from './art.ts'
const cache=new Map<number,string>()
export function portrait(i:number,flat=false){
 const key=flat?-1:i
 const cached=cache.get(key)
 if(cached)return cached
 const dim=512,c=canvas(dim),g=c.getContext('2d')!,rng=random(400+i)
 const base=moons[i].tint.slice(1).match(/../g)!.map(x=>parseInt(x,16))
 const grid=Array.from({length:65536},rng)
 function noise(x:number,y:number){
 const a=Math.floor(x),b=Math.floor(y),s=x-a,t=y-b
 const get=(u:number,v:number)=>grid[(u&255)+256*(v&255)]
 return (get(a,b)*(1-s)+get(a+1,b)*s)*(1-t)+(get(a,b+1)*(1-s)+get(a+1,b+1)*s)*t
 }
 const data=g.createImageData(dim,dim)
 for(let y=0;y<dim;y++)for(let x=0;x<dim;x++){
 const u=x/dim,v=y/dim,a=noise(u*7,v*7),b=noise(u*25+a,v*25),d=noise(u*80+b,v*80),e=noise(u*200,v*200)
 const k=.44*a+.25*b+.17*d+.09*e+.05*rng()
 const j=4*(x+dim*y)
 const rgb=i===1&&k<.42?[179,54,14]:i===3&&k<.47?[93,105,124]:base
 for(let n=0;n<3;n++)data.data[j+n]=rgb[n]*(.35+1.25*k+(i===2?.12:0))
 data.data[j+3]=255
 }
 g.putImageData(data,0,0)
 if(i===2||i===3){
 for(let j=0;j<95;j++){
 g.save();g.translate(rng()*dim,rng()*dim);g.rotate(rng()*6.28)
 g.beginPath();g.moveTo(-230,0)
 for(let n=-210;n<230;n+=14)g.lineTo(n,Math.sin(n/90)*26+rng()*4)
 g.lineWidth=rng()*1.9+.25;g.strokeStyle=i===2?'#82392477':'#b7d5ef66';g.stroke()
 g.translate(0,-2);g.lineWidth=.8;g.strokeStyle='#ffffff88';g.stroke();g.restore()
 }
 }
 for(let j=0;j<[1400,290,35,520,2700][i];j++){
 const x=rng()*dim,y=rng()*dim,r=.4+rng()**9*(i===0?18:10)
 g.beginPath();g.arc(x,y,r,0,Math.PI*2)
 g.fillStyle=i===1?'#601f0aac':'#17202e43';g.fill()
 g.strokeStyle=i===1?'#ffbc4480':'#d7e9ff80';g.lineWidth=Math.min(1.8,r*.35);g.stroke()
 if(i===4&&r>5){g.fillStyle='#e0f1ffb0';g.fillRect(x-1,y-1,3,3)}
 }
 const result=g.getImageData(0,0,dim,dim)
 for(let y=0;y<dim;y++)for(let x=0;x<dim;x++){
 const u=x/256-1,v=y/256-1,z=Math.sqrt(1-u*u-v*v),j=(x+y*dim)*4
 if(!Number.isFinite(z)){result.data[j+3]=0;continue}
 const light=flat?1:.065+1.19*Math.max(0,-u*.75-v*.41+z*.49)**.65
 for(let n=0;n<3;n++)result.data[j+n]=result.data[j+n]*light+(1-z)**4*48
 }
 g.putImageData(result,0,0)
 const src=c.toDataURL('image/webp',.94);cache.set(key,src);return src
}

