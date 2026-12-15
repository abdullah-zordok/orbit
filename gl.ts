import * as T from 'three'
import {texture} from './art.ts'
export function globe(c:HTMLCanvasElement,i:number,high:boolean){
 const renderer=new T.WebGLRenderer({canvas:c,alpha:true,antialias:high})
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,10)
 cam.position.z=4
 const map=new T.CanvasTexture(texture(i,high?1024:512));map.colorSpace=T.SRGBColorSpace
 const mat=i?new T.MeshStandardMaterial({map,roughness:1}):new T.MeshBasicMaterial({map})
 const geo=new T.SphereGeometry(.999,high?96:48,high?64:32)
 const mesh=new T.Mesh(geo,mat);mesh.rotation.order='ZXY';mesh.rotation.z=i===6?.32:.13
 const sun=new T.DirectionalLight(0xffffff,4);sun.position.set(-4,3,2)
 scene.add(mesh,sun,new T.AmbientLight(0xaaccee,.12))
 renderer.setSize(high?960:480,high?960:480,false)
 return {draw(rad:number){mesh.rotation.y=rad+(i===3?-Math.PI*.65:0);renderer.render(scene,cam)},dispose(){geo.dispose();mat.dispose();map.dispose();renderer.dispose()}}
}


