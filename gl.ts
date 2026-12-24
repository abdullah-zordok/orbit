import * as T from 'three'
import {fov,layer,planet,ringMap,stage,stars,surfaceMap} from './space.ts'
import {clampPitch,distance} from './view-model.ts'
export type View={w:number,h:number,dpr:number,turns:number,yaw:number,pitch:number,zoom:number,flight:number}
/** Close-up of one body, seen by a free perspective camera. The Sun stays put while the camera moves. */
export async function globe(c:HTMLCanvasElement,i:number){
 const [map,night,clouds,rings]=await Promise.all([surfaceMap(i,false),i===3?layer('earth-night'):null,i===3?layer('earth-clouds'):null,i===6?ringMap():null])
 const s=stage(c),body=planet(i,{map,night,clouds,rings},i===7?.15:i===6?1.02:.62),sky=stars(520,60)
 s.scene.add(body.root,sky.mesh)
 const light=i===6?new T.Vector3(-.92,.2,.62):new T.Vector3(-.8,.26,.72),center=new T.Vector3()
 return {
  draw({w,h,dpr,turns,yaw,pitch,zoom,flight}:View){
   s.resize(w,h,dpr)
   const size=(i===6?Math.min(.4*w,.54*h):Math.min(.675*w,i?.76*h:.64*h))*zoom*(.3+.7*flight)
   s.look(-yaw-(1-flight)*1.1,clampPitch(pitch+(1-flight)*.5),distance(size/h,fov),center)
   body.update(s.cam,light,turns)
   s.render()
  },
  dispose(){body.dispose();sky.dispose();s.dispose()}
 }
}
