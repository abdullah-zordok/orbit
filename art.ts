import landPath from './land.ts'
import {bodies} from './domain.ts'
export function canvas(w:number,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
export function random(seed:number){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const rand=random(8),grid=Array.from({length:65536},rand)
function noise(x:number,y:number){
 const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b
 const v=(i:number,j:number)=>grid[(i&255)+((j&255)<<8)]
 return (v(a,b)*(1-f)+v(a+1,b)*f)*(1-g)+(v(a,b+1)*(1-f)+v(a+1,b+1)*f)*g
}
export function texture(i:number,w:number){
 const c=canvas(w,w/2),ctx=c.getContext('2d')!,p=ctx.createImageData(w,w/2),base=bodies[i].color.slice(1).match(/../g)!.map(s=>parseInt(s,16))
 if(i===3){
 ctx.save();ctx.scale(w/3600,w/3600);ctx.fill(new Path2D(landPath),'evenodd');ctx.restore()
 }
 const mask=i===3?ctx.getImageData(0,0,w,w/2).data:null
 for(let y=0;y<w/2;y++)for(let x=0;x<w;x++){
 const u=x/w,v=y*2/w,t=v+.004*Math.sin(u*25+v*50),a=noise(u*8,v*5),b=noise(u*32,v*16),e=noise(u*128,v*64),grain=noise(u*512,v*256)
 let rgb=base,k=.5+.52*a+.3*b+.2*e+.1*grain
 if(i===0){rgb=[255,65+95*b+52*grain,15];k=.65+.4*grain+.32*e}
 if(i===3){
 const land=mask![(y*w+x)*4+3]/255
 const dry=Math.max(0,Math.min(1,1.45-((u-.57)/.145)**2-((v-.372)/.064)**2+(b-.5)*.68+(e-.5)*.4))
 rgb=land>.54?[58+52*b+dry*109,118+38*a+dry*23,88-dry*18]:[10,62+44*b,153+38*a]
 const cloud=Math.max(0,Math.min(1,(noise(u*26,v*40+a*2)*.52+e*.3+grain*.18-.57)*3))
 rgb=rgb.map(channel=>channel+(241-channel)*cloud)
 if(Math.abs(v-.5)>.39+.07*e)rgb=[215,232,245]
 }
 if(i>=5||i===2){
 const s=t+(i===6?.001:.009)*(a+b*.3),stripe=noise(0,s*36),fine=noise(1,s*260)
 k=.58+.47*stripe+.2*fine+.17*noise(1,s*90)+.05*grain
 if(i===5){rgb=stripe>.48?[219,184,161]:[191,117,78];if(((u-.23)/.047)**2+((v-.59)/.032)**2<1)rgb=[189,73,41]}
 if(i===6)rgb=[220,150+42*stripe,89+56*stripe]
 if(i===7)k=.91+.14*stripe+.04*fine
 }
 const j=(y*w+x)*4
 for(let n=0;n<3;n++)p.data[j+n]=rgb[n]*k
 p.data[j+3]=255
 }
 ctx.putImageData(p,0,0);return c
}
export function rings(ctx:CanvasRenderingContext2D,r:number,front:boolean){
 ctx.save();ctx.rotate(-.32);ctx.scale(1,.29)
 const rng=random(55)
 for(let n=0;n<300;n++){
 const d=1.21+n*.0033,alpha=rng()*.41+.28
 if(d>1.84&&d<1.9||d>2.10&&d<2.12)continue
 ctx.strokeStyle='rgba('+(d<1.49?'151,120,92,':d<1.84?'232,182,128,':'191,152,116,')+alpha+')'
 ctx.lineWidth=Math.max(.38,r*.005);ctx.beginPath();ctx.arc(0,0,r*d,front?0:Math.PI,front?Math.PI:Math.PI*2);ctx.stroke()
 }
 ctx.restore()
}
export function sprite(i:number,d:number,offset=0,withRings=true,map?:CanvasImageSource){
 const c=canvas(d*2.4),ctx=c.getContext('2d')!,r=d/2
 ctx.translate(c.width/2,c.height/2)
 if(i===6&&withRings)rings(ctx,r,false)
 ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip()
 ctx.fillStyle=bodies[i].color;ctx.fillRect(-r,-r,d,d)
 const tex=map??texture(i,d*2)
 ctx.rotate(i===6?-.32:-.13)
 ctx.drawImage(tex,-r-(i===3?.56:offset)*d,-r,2*d,d)
 const g=ctx.createRadialGradient(-r*.58,-r*.58,0,-r*.56,-r*.48,r*1.69)
 if(i){g.addColorStop(0,'#ffffff45');g.addColorStop(.36,'#00101a08');g.addColorStop(.75,'#01070fbb');g.addColorStop(1,'#02060efd')}
 else{g.addColorStop(0,'#ffcc3588');g.addColorStop(1,'#ff490046')}
 ctx.fillStyle=g;ctx.fillRect(-d,-d,2*d,2*d);ctx.restore()
 if(i===6&&withRings)rings(ctx,r,true)
 return c
}
// Shared by the map and the HTML views. Only generate the views actually requested.
const previews:HTMLCanvasElement[]=[]
const urls:string[]=[]
// The nine bodies, then Saturn without rings, rendered from the app's own 3D planets. Never wait on the file.
export function atlasTile(i:number){
 const atlas=(window as Window & {orbitAtlas?:HTMLImageElement}).orbitAtlas
 if(atlas?.complete&&atlas.naturalWidth===1800&&atlas.naturalHeight===536)
  return {atlas,x:i===9?1532:i?460+(i-1)%4*268:0,y:i>4&&i<9?268:0,size:i===0?460:268}
}
function preview(i:number){
 const tile=atlasTile(i)
 if(tile){
  const {atlas,x,y,size}=tile,c=canvas(size)
  c.getContext('2d')!.drawImage(atlas,x,y,size,size,0,0,size,size)
  return c
 }
 return i===9?sprite(6,360,0,false):sprite(i,i===0?192:112)
}
export function thumbnail(i:number){
 return previews[i]??=preview(i)
}
/** Drop drawings made before the sheet arrived. */
export function forgetThumbnails(){previews.length=urls.length=0}
export function thumbnailUrl(i:number){
 return urls[i]??=thumbnail(i).toDataURL()
}
