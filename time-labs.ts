// These instruments build their own sky artwork and restore their own clocks.
import {areaScreen,saveOrbit,resetOrbit} from './kepler.ts'
import {retroScreen,resetRetro,saveRetro} from './retrograde.ts'
import {parallaxScreen,resetParallax} from './parallax.ts'
import {seasonScreen,resetYear} from './seasons.ts'

export function resetLabs(){
 resetParallax()
 resetOrbit()
 resetRetro()
 resetYear()
}

export function openLab(page:string,ar:boolean,motion:boolean){
 const view=page==='parallax'?parallaxScreen(ar)
  :page==='equal-areas'?areaScreen(ar,motion)
  :page==='retrograde'?retroScreen(ar,motion)
  :seasonScreen(ar,page==='noon-shadow')
 return {view,close:page==='equal-areas'?saveOrbit:page==='retrograde'?saveRetro:()=>{}}
}
