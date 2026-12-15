export const tilt=23.44,rad=Math.PI/180
export function declination(turn:number){
 if(!Number.isFinite(turn))throw new RangeError('turn')
 return turn%180===0?0:Math.asin(Math.sin(tilt*rad)*Math.sin(turn*rad))/rad
}
export function daylight(lat:number,turn:number){
 if(!Number.isFinite(lat)||Math.abs(lat)>90)throw new RangeError('latitude')
 const d=declination(turn)
 if(d===0)return Math.abs(lat)===90?null:12
 const limit=-Math.tan(lat*rad)*Math.tan(d*rad)
 return limit>=1-1e-12?0:limit<=-1+1e-12?24:24*Math.acos(limit)/Math.PI
}
export function restoreYear(raw:string){
 const fallback={v:1,lat:51.5,turn:90}
 try{
 const {v,lat,turn}=JSON.parse(raw)
 return v===1&&Number.isFinite(lat)&&Math.abs(lat)<=90&&Number.isInteger(turn)&&turn>=0&&turn<=360?{v:1,lat:Math.round(lat*10)/10,turn:Number(turn)}:fallback
 }catch{return fallback}
}

