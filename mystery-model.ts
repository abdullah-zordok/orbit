import {relativeRadius,transitAt} from './transit-model.ts'

export function inferRatio(ppm:number,phase:string){
 if(!Number.isFinite(ppm)||ppm<0||ppm>1e6)throw new RangeError('Invalid loss')
 return phase==='inside'&&ppm>0?Math.sqrt(ppm/1e6):null
}
export function scenario(round:number,seed:number){
 const id=[seed,5,4][round],impact=[.3,1.03,1.2][round]
 const pool=round===0?(relativeRadius(seed)<.02?[1,2,3,4]:[5,6,7,8]):[4,5,6,8]
 const choices=pool.filter(i=>i===id||i!==pool[(pool.indexOf(id)+2)%4])
 const peak=transitAt(id,0,impact)
 return {id,impact,choices,peak,ratio:inferRatio(peak.ppm,peak.phase)}
}
export function judge(q:ReturnType<typeof scenario>,pick:number,digits=2){
 if(q.ratio===null)return pick===(q.peak.loss===0?-2:-1)?'correct':'insufficient'
 if(pick===q.id)return 'correct'
 if(pick>0&&transitAt(pick,0,0).ppm.toFixed(digits)===q.peak.ppm.toFixed(digits))return 'ambiguous'
 return 'retry'
}
export function initialMystery(seed=3,round=0){
 return {seed,round,x:-1.15,pick:0,reveal:false,hint:false}
}
export function readMystery(raw:string){
 try{
 const s=JSON.parse(raw)
 if(![0,1,2].includes(s.round)||!Number.isInteger(s.seed)||s.seed<1||s.seed>8||!Number.isFinite(s.x)||Math.abs(s.x)>1.35)return initialMystery()
 if(![0,-1,-2,...scenario(s.round,s.seed).choices].includes(s.pick))return initialMystery()
 return {...initialMystery(s.seed,s.round),x:Number(s.x),pick:Number(s.pick),hint:s.hint===true,reveal:s.reveal===true&&s.pick!==0}
 }catch{return initialMystery()}
}
