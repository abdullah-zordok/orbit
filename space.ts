import * as T from 'three'
import {random,texture} from './art.ts'
import {bodies as B} from './domain.ts'
import {picture} from './maps.ts'
import {lean,ring} from './view-model.ts'
export const fov=28*Math.PI/180
function finish(map:T.Texture){
 map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=8;map.needsUpdate=true
 return map
}
/** Photographic map, or the original procedural one if the file cannot be read. */
export async function surfaceMap(i:number,small:boolean){
 try{return finish(new T.Texture(await picture(B[i].slug+(small?'-s':''))))}
 catch{return finish(new T.CanvasTexture(texture(i,512)))}
}
/** One row of ring colors. Without anisotropy the mipmaps follow the radius and the thin gaps stay smooth. */
export async function ringMap(){
 const map=await layer('ring')
 if(map){map.anisotropy=1;map.wrapS=T.ClampToEdgeWrapping}
 return map
}
/** Optional layers. A missing one leaves the planet without it. */
export async function layer(key:string){
 try{return finish(new T.Texture(await picture(key)))}catch{return null}
}
const squash=(i:number)=>i===5?.935:i===6?.902:1
const vertex=`
uniform float squash;
varying vec3 vP;varying vec3 vN;varying vec2 vUv;
void main(){
 vP=position*vec3(1.,squash,1.);vN=normal/vec3(1.,squash,1.);vUv=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(vP,1.);
}`
// All light is computed in the frame of the equator, so the rings, their shadow and the terminator always agree.
const surfaceShader=`
uniform sampler2D map,night,clouds,rings;
uniform vec3 sun,eye,rim;
uniform float spin,drift,squash,fill;
varying vec3 vP;varying vec3 vN;varying vec2 vUv;
void main(){
 vec3 n=normalize(vN),v=normalize(eye-vP);
 vec2 uv=vec2(vUv.x-spin,vUv.y);
 vec3 c=texture2D(map,uv).rgb;
 float facing=max(dot(n,v),0.);
 #ifdef STAR
 c=c*vec3(1.55,1.3,1.05)*(.45+.55*pow(facing,.45))+vec3(.5,.16,.02)*pow(1.-facing,2.2);
 #else
 float up=dot(n,sun),light=smoothstep(-.06,1.,up)*1.5;
 #ifdef RINGED
 float t=-vP.y/sun.y;
 if(t>0.){
  vec3 q=vP+t*sun;
  float r=(length(q.xz)-${ring.from})/${(ring.to-ring.from).toFixed(4)};
  if(r>0.&&r<1.)light*=1.-.82*texture2D(rings,vec2(r,.5)).a;
 }
 #endif
 #ifdef EARTH
 float cloud=texture2D(clouds,vec2(uv.x-drift,uv.y)).r;
 cloud=smoothstep(.08,.95,cloud);
 float sea=smoothstep(.0,.12,c.b-c.r);
 vec3 h=normalize(sun+v);
 float glint=pow(max(dot(n,h),0.),95.)*sea*(1.-cloud)*.3;
 c=mix(c*1.12,vec3(.92,.95,1.),cloud*.88)*light+vec3(1.,.93,.8)*glint*step(0.,up);
 c+=texture2D(night,uv).rgb*vec3(1.25,.98,.62)*smoothstep(.06,-.16,up)*(1.-cloud*.75)*1.5;
 #else
 c*=light;
 #endif
 c+=texture2D(map,uv).rgb*fill;
 c+=rim*pow(1.-facing,3.2)*smoothstep(-.18,.5,up);
 #endif
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`
const ringShader=`
uniform sampler2D rings;uniform vec3 sun,eye;uniform float squash,fill;
varying vec3 vP;
void main(){
 float r=(length(vP.xz)-${ring.from})/${(ring.to-ring.from).toFixed(4)};
 vec4 c=texture2D(rings,vec2(r,.5));
 // Rebuild the planet as a sphere to test whether it blocks the Sun.
 vec3 s=normalize(vec3(sun.x,sun.y/squash,sun.z));
 float along=dot(vP,s),lit=1.;
 if(along<0.)lit=smoothstep(.975,1.025,sqrt(max(dot(vP,vP)-along*along,0.)));
 float same=step(0.,sun.y*eye.y);
 vec3 glow=c.rgb*vec3(1.75,1.62,1.45)*mix(.42,1.,same);
 gl_FragColor=vec4(glow*(lit*(1.-fill)+fill),c.a*mix(.85,1.,same));
 #include <colorspace_fragment>
}`
const shell=`
uniform vec3 sun,eye,tint;uniform float edge,power,star;
varying vec3 vP;
void main(){
 vec3 d=normalize(vP-eye),q=eye-d*dot(eye,d);
 float b=length(q),h=clamp((b-1.)/(edge-1.),0.,1.);
 float a=pow(1.-h,power)*smoothstep(.93,1.,b);
 a*=mix(smoothstep(-.3,.45,dot(q/b,sun)),1.,star);
 gl_FragColor=vec4(tint*a,a*.75);
 #include <colorspace_fragment>
}`
export type Layers={map:T.Texture,night?:T.Texture|null,clouds?:T.Texture|null,rings?:T.Texture|null}
const air:Record<number,[number,number,number]>={2:[.75,.55,.28],3:[.22,.5,1],4:[.5,.26,.15],7:[.3,.6,.66],8:[.14,.32,.85]}
/** One body with radius 1. `root` holds the tilted equator frame. */
export function planet(i:number,layers:Layers,azimuth=1.05,fill=.02){
 const root=new T.Group(),axis=new T.Group(),owned:{dispose():void}[]=[layers.map]
 // Lean around a horizontal line. The azimuth decides which way the pole points.
 axis.quaternion.setFromAxisAngle(new T.Vector3(Math.sin(azimuth),0,-Math.cos(azimuth)),lean(i))
 root.add(axis)
 for(const x of [layers.night,layers.clouds,layers.rings])if(x)owned.push(x)
 const sun={value:new T.Vector3(0,0,1)},eye={value:new T.Vector3(0,0,5)},flat={value:squash(i)}
 const earth=!!(i===3&&layers.night&&layers.clouds)
 const uniforms={map:{value:layers.map},night:{value:layers.night??null},clouds:{value:layers.clouds??null},rings:{value:layers.rings??null},sun,eye,squash:flat,spin:{value:0},drift:{value:0},fill:{value:fill},rim:{value:new T.Vector3(...(air[i]??[0,0,0]))}}
 const geo=new T.SphereGeometry(1,96,64)
 const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:surfaceShader,uniforms,defines:{...(i?{}:{STAR:''}),...(earth?{EARTH:''}:{}),...(layers.rings?{RINGED:''}:{})}})
 axis.add(new T.Mesh(geo,mat));owned.push(geo,mat)
 if(layers.rings){
  const g=new T.RingGeometry(ring.from,ring.to,180,1).rotateX(-Math.PI/2)
  const m=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:ringShader,uniforms,transparent:true,side:T.DoubleSide,depthWrite:false})
  axis.add(new T.Mesh(g,m));owned.push(g,m)
 }
 const halo=(edge:number,power:number,tint:number[],star:number)=>{
  const g=new T.SphereGeometry(edge*1.01,64,40)
  const m=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:shell,uniforms:{sun,eye,squash:flat,tint:{value:new T.Vector3(...tint)},edge:{value:edge},power:{value:power},star:{value:star}},side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const mesh=new T.Mesh(g,m);axis.add(mesh);owned.push(g,m)
 }
 if(!i){halo(1.22,2.6,[1,.42,.08],1);halo(2.1,4.2,[.85,.25,.03],1)}
 else if(i===3)halo(1.1,3.4,[.3,.62,1],0)
 else if(air[i])halo(1.06,3.5,air[i],0)
 const q=new T.Quaternion(),local=new T.Vector3()
 return {root,
  /** Call after placing root and camera. `light` is the world direction to the Sun. */
  update(cam:T.Camera,light:T.Vector3,turns:number){
   root.updateWorldMatrix(true,true)
   axis.getWorldQuaternion(q).invert()
   sun.value.copy(light).normalize().applyQuaternion(q)
   if(Math.abs(sun.value.y)<1e-4)sun.value.y=1e-4
   eye.value.copy(axis.worldToLocal(local.setFromMatrixPosition(cam.matrixWorld)))
   uniforms.spin.value=((turns+(i===3?-.29:0))%1+1)%1
   uniforms.drift.value=(turns*.12)%1
  },
  dispose(){for(const x of owned)x.dispose()}}
}
export type Planet=ReturnType<typeof planet>
export function stars(count:number,radius:number){
 const rng=random(4717),pos=new Float32Array(count*3),col=new Float32Array(count*3)
 for(let j=0;j<count;j++){
  const y=rng()*2-1,a=rng()*Math.PI*2,k=Math.sqrt(1-y*y),v=.2+rng()**2*.8
  pos.set([k*Math.cos(a)*radius,y*radius,k*Math.sin(a)*radius],j*3);col.set([.8*v,.92*v,v],j*3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(col,3))
 const mat=new T.PointsMaterial({size:1.7,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.75,depthWrite:false})
 return {mesh:new T.Points(geo,mat),dispose(){geo.dispose();mat.dispose()}}
}
/** Renderer, scene and an orbiting camera. Nothing here schedules frames. */
export function stage(c:HTMLCanvasElement){
 const gl=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(fov*180/Math.PI,1,.05,200)
 let w=0,h=0,dpr=0
 const corner=new T.Vector3()
 return {gl,scene,cam,
  resize(width:number,height:number,ratio:number){
   if(width===w&&height===h&&ratio===dpr)return
   w=width;h=height;dpr=ratio
   gl.setPixelRatio(ratio);gl.setSize(w,h,false)
   cam.aspect=w/h;cam.updateProjectionMatrix()
  },
  look(yaw:number,pitch:number,dist:number,target:T.Vector3,roll=0){
   cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(dist).add(target)
   cam.up.set(0,1,0);cam.lookAt(target);if(roll)cam.rotateZ(roll)
   cam.updateMatrixWorld(true)
  },
  /** Move back until every point fits, then center them vertically. Points are [x, y, z]. */
  frame(points:number[][],yaw:number,pitch:number,target:T.Vector3,roll:number,padX:number,padY:number){
   let dist=5
   cam.updateProjectionMatrix()
   for(let n=0;;n++){
    this.look(yaw,pitch,dist,target,roll)
    let top=-9,low=9,side=0
    for(const [x,y,z] of points){
     corner.set(x,y,z).project(cam)
     top=Math.max(top,corner.y);low=Math.min(low,corner.y);side=Math.max(side,Math.abs(corner.x))
    }
    if(n===8){cam.projectionMatrix.elements[9]+=(top+low)/2;return}
    dist=Math.max(1.6,dist*(1+(Math.max(side/(1-padX/w),(top-low)/2/(1-padY/h))-1)*.85))
   }
  },
  render(){gl.render(scene,cam)},
  dispose(){gl.dispose()}}
}
