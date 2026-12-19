import {mysteryScreen,resetMystery} from './mystery.ts'
import {solarScreen,resetSolar,saveSolar} from './solar-day.ts'

export function openLab(page:string,ar:boolean,motion:boolean){
 return page==='solar-day'
  ?{view:solarScreen(ar,motion),close:saveSolar}
  :{view:mysteryScreen(ar),close:()=>{}}
}
export function resetLabs(){
 resetMystery()
 resetSolar()
}
