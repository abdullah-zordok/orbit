import {phaseTurn,useOrbitTurn,phaseScreen,pausePhase,resetPhases} from './phases.ts'
import {eclipseScreen,setEclipseAngle,getEclipseTurn,resetEclipse} from './eclipse.ts'

export function resetLabs(){
 resetPhases()
 resetEclipse()
}
export const toEclipse=()=>setEclipseAngle(phaseTurn())
export const toPhase=()=>useOrbitTurn(getEclipseTurn())
export function openLab(page:string,ar:boolean,_motion:boolean,wake:()=>void){
 const view=page.startsWith('eclipse')?eclipseScreen(ar,page==='eclipse-order'):phaseScreen(ar,page==='phase-challenge',wake)
 return {view,close:pausePhase}
}
