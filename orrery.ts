import * as T from 'three'
import {fov,planet,ringMap,stage,stars,surfaceMap,type Planet} from './space.ts'
import {bodies as B} from './domain.ts'
import {race,ring,trail} from './view-model.ts'
type Frame={w:number,h:number,dpr:number,yaw:number,pitch:number}
export type Mark={x:number,y:number,d:number,front:boolean}
const origin=new T.Vector3()
async function family(ids:number[]){
 const [rings,...maps]=await Promise.all([ids.includes(6)?ringMap():null,...ids.map(i=>surfaceMap(i,true))])
 return new Map<number,Planet>(ids.map((i,j)=>[i,planet(i,{map:maps[j]!,rings:i===6?rings:null},.9,.17)]))
}
function project(cam:T.PerspectiveCamera,p:T.Vector3,radius:number,w:number,h:number):Mark{
 const depth=p.distanceTo(cam.position),v=p.clone().project(cam)
 return {x:(v.x+1)*w/2,y:(1-v.y)*h/2,d:radius*h/Math.tan(fov/2)/depth,front:depth<cam.position.length()}
}
export type SystemFrame=Frame&{angles:number[],radii:number[],sizes:number[],turns:number[]}
/** The whole system. Orbit lines are projected for the 2D canvas underneath. */
export async function system(c:HTMLCanvasElement){
 const all=await family(B.map((_,i)=>i))
 const s=stage(c),sky=stars(420,70),roll=-.13
 s.scene.add(sky.mesh);for(const p of all.values())s.scene.add(p.root)
 const v=new T.Vector3(),light=new T.Vector3()
 const rim=Array.from({length:28},(_,j)=>[Math.cos(j*Math.PI/14),0,Math.sin(j*Math.PI/14)])
 return {
  draw({w,h,dpr,yaw,pitch,angles,radii,sizes,turns}:SystemFrame){
   s.resize(w,h,dpr);s.frame(rim,-yaw,pitch,origin,roll,52,66)
   const marks=B.map((_,i)=>{
    const {root}=all.get(i)!,r=radii[i],size=sizes[i]
    root.visible=size>0
    root.position.set(r*Math.cos(angles[i]),0,-r*Math.sin(angles[i]));root.scale.setScalar(Math.max(size,1e-6))
    all.get(i)!.update(s.cam,light.copy(root.position).negate().setY(r*.5+.001),turns[i])
    return project(s.cam,root.position,size,w,h)
   })
   s.render()
   const line=(r:number)=>Array.from({length:121},(_,j)=>{
    const a=j*Math.PI/60;v.set(r*Math.cos(a),0,-r*Math.sin(a))
    const near=v.distanceTo(s.cam.position);v.project(s.cam)
    return [(v.x+1)*w/2,(1-v.y)*h/2,near]
   })
   return {marks,line}
  },
  dispose(){for(const p of all.values())p.dispose();sky.dispose();s.dispose()}
 }
}
const trailVertex=`
uniform float head,turns,depth,radius,thick;
attribute vec2 way;
varying float vT;varying vec3 vN;varying float vLap;
void main(){
 float a=head-way.x*turns*6.28318530718;
 vec3 o=vec3(cos(a),0.,-sin(a));
 vec3 n=o*cos(way.y)+vec3(0.,sin(way.y),0.);
 vT=way.x;vN=n;vLap=(1.-way.x)*turns;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(o*radius+vec3(0.,-way.x*depth,0.)+n*thick,1.);
}`
const trailFragment=`
uniform vec3 color,mark;uniform float older,every;
varying float vT;varying vec3 vN;varying float vLap;
void main(){
 float lap=floor(vLap+older+1e-4);
 float fifth=every*step(mod(lap,5.),.5)*step(.5,lap);
 vec3 c=mix(color*(mod(lap,2.)<.5?1.:.62),mark,fifth);
 float shade=.62+.38*max(dot(normalize(vN),normalize(vec3(-.3,.8,.5))),0.);
 gl_FragColor=vec4(c*shade*mix(1.,.5,vT),1.);
 #include <colorspace_fragment>
}`
/** Path already travelled. The vertex shader places it, so a new day only changes a few numbers. */
function ribbon(color:string,radius:number,turns:number,thick:number,every:boolean){
 const around=6,steps=Math.round(Math.min(9600,Math.max(160,turns*(turns>60?48:90))))
 const way=new Float32Array((steps+1)*around*2),index=new Uint32Array(steps*around*6)
 for(let j=0,k=0;j<=steps;j++)for(let n=0;n<around;n++){way[k++]=j/steps;way[k++]=n*Math.PI*2/around}
 for(let j=0,k=0;j<steps;j++)for(let n=0;n<around;n++){
  const a=j*around+n,b=j*around+(n+1)%around
  index.set([a,b,a+around,b,b+around,a+around],k);k+=6
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('way',new T.BufferAttribute(way,2));geo.setIndex(new T.BufferAttribute(index,1))
 const uniforms={head:{value:0},turns:{value:0},depth:{value:0},older:{value:0},every:{value:+every},radius:{value:radius},thick:{value:thick},color:{value:new T.Color(color)},mark:{value:new T.Color('#ff9d5c')}}
 const mat=new T.ShaderMaterial({vertexShader:trailVertex,fragmentShader:trailFragment,uniforms,side:T.DoubleSide})
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false
 return {mesh,uniforms,dispose(){geo.dispose();mat.dispose()}}
}
export type RaceFrame=Frame&{days:number,elapsed:number,spin:number}
/** Two planets around the Sun. Each finished lap sinks and leaves one coil. */
export async function duel(c:HTMLCanvasElement,[fast,slow]:[number,number]){
 const all=await family([0,fast,slow])
 const s=stage(c),sky=stars(360,70),window=B[slow].days
 s.scene.add(sky.mesh);for(const p of all.values())s.scene.add(p.root)
 const spec=[[fast,race.inner,.15],[slow,race.outer,slow===6||slow===5?.27:.2]] as const
 const paths=spec.map(([i,r])=>{
  const path=ribbon(i===3?'#58b9f5':B[i].color,r,window/B[i].days,i===fast?Math.min(.017,.32*race.height*B[i].days/window):.02,i===fast&&window/B[i].days>5)
  s.scene.add(path.mesh);return path
 })
 const rail=new T.LineBasicMaterial({color:'#8fb4c8',transparent:true,opacity:.34}),rails=spec.map(([,r])=>{
  const g=new T.BufferGeometry().setFromPoints(Array.from({length:181},(_,j)=>new T.Vector3(r*Math.cos(j*Math.PI/90),0,r*Math.sin(j*Math.PI/90))))
  s.scene.add(new T.Line(g,rail));return g
 })
 const light=new T.Vector3(),center=new T.Vector3(0,-race.height*.42,0)
 // Outer orbit at the top, its trail a little lower, and the inner coils down to the floor.
 const hull=[[race.outer*1.12,.12],[race.outer*1.04,-race.height*.7],[race.inner*1.05,-race.height]].flatMap(([r,y])=>Array.from({length:16},(_,j)=>[r*Math.cos(j*Math.PI/8),y,r*Math.sin(j*Math.PI/8)]))
 return {
  draw({w,h,dpr,yaw,pitch,days,elapsed,spin}:RaceFrame){
   s.resize(w,h,dpr)
   s.frame(hull,-yaw,pitch,center,0,30,58)
   // Leave room for the lap counters on narrow screens.
   if(w<500)s.cam.projectionMatrix.elements[9]+=.15
   const marks=[0,fast,slow].map((i,j)=>{
    const {root}=all.get(i)!,size=j?spec[j-1][2]/(i===6?1.25:1):.24
    if(j){
     const p=trail(i,days,elapsed,window),u=paths[j-1].uniforms,r=spec[j-1][1]
     u.head.value=p.head;u.turns.value=p.turns;u.depth.value=p.depth;u.older.value=Math.max(0,elapsed/B[i].days-p.turns)
     paths[j-1].mesh.visible=p.span>0
     root.position.set(r*Math.cos(p.head),0,-r*Math.sin(p.head))
    }
    root.scale.setScalar(size)
    all.get(i)!.update(s.cam,light.copy(root.position).negate().setY(.7),spin*(i?1:0))
    return project(s.cam,root.position,size*(i===6?ring.to*.8:1),w,h)
   })
   s.render()
   return marks
  },
  dispose(){for(const p of all.values())p.dispose();for(const p of paths)p.dispose();for(const g of rails)g.dispose();rail.dispose();sky.dispose();s.dispose()}
 }
}
