import {declination,rad} from './daylight.ts'

export const shadowLimit=3.5
export function noonShadow(lat:number,turn:number){
 if(!Number.isFinite(lat)||Math.abs(lat)>90)throw new RangeError('latitude')
 const offset=lat-declination(turn),angle=90-Math.abs(offset)
 const pole=Math.abs(lat)===90
 const phase=angle < -1e-10?'night':Math.abs(angle)<1e-10?'horizon':Math.abs(offset)<1e-10?'zenith':'day'
 const height=phase==='horizon'?0:phase==='zenith'?90:angle
 const length=phase==='day'?Math.tan(Math.abs(offset)*rad):phase==='zenith'?0:null
 const direction=phase==='day'&&!pole?(offset>0?'north':'south'):null
 return {height,length,direction,pole,phase,clipped:length!==null&&length>shadowLimit}
}
