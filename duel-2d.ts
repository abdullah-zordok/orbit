import {thumbnail} from './art.ts'
import {bodies as B} from './domain.ts'
import {race,trail,trailPoint} from './view-model.ts'
/** Same race drawn with plain Canvas: shown while 3D loads and wherever WebGL is missing. */
export function flatDuel(ctx:CanvasRenderingContext2D,w:number,h:number,[fast,slow]:[number,number],days:number,elapsed:number){
 const pitch=.42,k=Math.min(w/(race.outer*2.5),h/(race.height*Math.cos(pitch)+race.outer*2*Math.sin(pitch)+.55))
 const cx=w/2,cy=h/2-race.height*Math.cos(pitch)*k*.42
 const at=([x,y,z]:number[]):[number,number]=>[cx+x*k,cy+(z*Math.sin(pitch)-y*Math.cos(pitch))*k]
 const window=B[slow].days
 for(const [i,r] of [[slow,race.outer],[fast,race.inner]]){
  ctx.beginPath();ctx.ellipse(cx,cy,r*k,r*k*Math.sin(pitch),0,0,Math.PI*2);ctx.strokeStyle='#8fb4c855';ctx.lineWidth=1;ctx.stroke()
  const p=trail(i,days,elapsed,window),steps=Math.ceil(p.turns*60)
  const total=elapsed/B[i].days,many=window/B[i].days>5
  ctx.lineWidth=i===slow?2:1.1
  // One stroke per lap, with every fifth lap marked as in the 3D view.
  for(let j=0;j<steps;){
   const lap=Math.floor(total-j/steps*p.turns)
   ctx.beginPath();ctx.moveTo(...at(trailPoint(r,p,j/steps)))
   while(j<steps&&Math.floor(total-j/steps*p.turns)===lap)ctx.lineTo(...at(trailPoint(r,p,++j/steps)))
   ctx.strokeStyle=many&&lap&&lap%5===0?'#ff9d5c':(i===3?'#58b9f5':B[i].color)+'c0';ctx.stroke()
  }
 }
 const marks=[[0,0,.24],[fast,race.inner,.15],[slow,race.outer,.24]].map(([i,r,size])=>{
  const [x,y]=at(i?trailPoint(r,trail(i,days,0,window),0):[0,0,0]),d=size*2*k
  return {i,x,y,d,front:y>=cy}
 })
 for(const m of [...marks].sort((a,b)=>a.y-b.y))ctx.drawImage(thumbnail(m.i),m.x-m.d*1.2,m.y-m.d*1.2,m.d*2.4,m.d*2.4)
 return marks
}
