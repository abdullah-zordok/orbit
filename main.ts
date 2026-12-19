import {showResult} from './feedback.ts'
import '@fontsource-variable/space-grotesk/index.css'
import '@fontsource-variable/noto-sans-arabic/index.css'
import './style.css'
import './mystery.css'
import {startTransit,transitScreen,resetTransit,saveTransit} from './transit.ts'
import {diskScreen,resetDisks,startDisks,selectedDisks} from './sun-disks.ts'
import {pairScreen,chooseComparison,resetView,saveView} from './conjunction.ts'
import './solar-day.css'
import {beginSignal,resetSignal,signalScreen} from './signal.ts'
import {moons,readBook,questions,correct,phase,orbitRadius,satelliteSources} from './satellites.ts'
import {portrait} from './lunar-art.ts'
import './atlas.css'
let lunar:typeof import('./lunar-labs.ts')|undefined
// Return true only when the lab needs another animation frame.
type LabTick=(dt:number)=>boolean|void
let phaseFrame:LabTick|undefined
const hostImages=new Map<number,string>()
let book=readBook(''),choice=-1,factor=1,restoreTarget='settings'
try{book=readBook(localStorage.getItem('orbit-moons')||'')}catch{}
import {journey,measure,readProgress,bodies as B,advance,angle,size,ratio,destination,references} from './domain.ts'
import {canvas,random,atlasTile,thumbnail,thumbnailUrl,sprite,rings} from './art.ts'
const app=document.querySelector<HTMLElement>('#app')!,dialog=document.querySelector('dialog')!
const $=<T extends HTMLElement=HTMLElement>(s:string)=>document.querySelector<T>(s)!
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let ar=false,high=true,motion=!reduced.matches,miles=false
try{const p=JSON.parse(localStorage.getItem('orbit1')||'{}')
 if(p.v===1){ar=p.ar===true;high=p.high!==false;motion=motion&&p.motion!==false;miles=p.miles===true}}catch{}
const isExperiment=()=>['predict','orbit-journal','year-challenge','orbit-race','gravity-lab'].includes(page)
const isTimeLab=()=>['parallax','equal-areas','retrograde','seasons','noon-shadow'].includes(page)
const isLunarLab=()=>['phases','phase-challenge','eclipses','eclipse-order'].includes(page)
const isDeferredLab=()=>isTimeLab()||isLunarLab()||page==='solar-day'||page==='mystery'
let labReference=0
let resetGravity:(()=>void)|undefined
let resetRace:(()=>void)|undefined
function save(){
 if(isExperiment()){
  try{localStorage.setItem('orbit1',JSON.stringify({v:1,ar,high,motion,miles}))}catch{}
  return
 }
 try{localStorage.setItem('orbit-moons',JSON.stringify(book))}catch{};try{localStorage.setItem('orbit2',JSON.stringify({v:2,id,other,step,days,origin,precise,mode}));localStorage.setItem('orbit1',JSON.stringify({v:1,ar,high,motion,miles}))}catch{}}
let inner=false
let page='',id=6,other=3,mode=0,speed=motion?.25:0,last=.25,days=0,zoom=1,turn=0,step=0,sound=false
let frame=()=>{},dispose=()=>{},version=0,travel:Animation|undefined,tip=false
let origin=0,precise=false,progress=1000,answer=0
try{
 const raw=localStorage.getItem('orbit2')
 if(raw){({id,other,step,days,origin,precise,mode}=readProgress(raw));speed=0}
}catch{}
window.addEventListener('pagehide',save)
const tour=[0,3,5,6,8]
const l=(en:string,arabic:string)=>ar?arabic:en
const name=(i:number)=>ar?B[i].ar:B[i].en
const number=(n:number,precision=1)=>n.toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:precision})
const lengthText=(km:number)=>'<bdi dir="'+(ar?'rtl':'ltr')+'">'+number(km*(miles?.621371192:1),0)+' '+(miles?l('mi','ميل'):l('km','كم'))+'</bdi>'
const paths:Record<string,string>={
 moons:'M17 3a10 10 0 1 0 4 14A11 11 0 0 1 17 3ZM7 12h1M11 16h1',signal:'M2 12h18m-6-6 6 6-6 6M3 6h4M3 18h4',lab:'M12 2a10 10 0 1 0 .1 0M12 6v6l4 2',system:'M12 2a10 10 0 1 0 10 10 M12 6a6 6 0 1 0 6 6 M12 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2 M18 5a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
 compare:'M10 4a8 8 0 0 0 0 16Z M14 7a5 5 0 0 1 0 10Z',
 tour:'M5 3l15 9-15 9Z',sources:'M3 5q5-2 9 1q4-3 9-1v15q-5-2-9 0q-4-2-9 0Z M12 6v14',
 settings:'M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
 arrow:'M3 12h17m-7-7 7 7-7 7',pause:'M8 5v14M16 5v14',reset:'M4 10a8 8 0 1 1 1 7 M4 4v6h6',close:'M5 5l14 14M19 5 5 19',plus:'M5 12h14M12 5v14',minus:'M5 12h14',left:'M14 5l-7 7 7 7',right:'M10 5l7 7-7 7'}
function icon(k:string){return '<svg aria-hidden="true" class="'+k+'" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'}
function btn(key:string,text:string,cls='',label=''){return '<button data-act="'+key+'" class="'+cls+'" '+(label?'aria-label="'+label+'" title="'+label+'"':'')+'>'+text+'</button>'}
function group(keys:string[],key:string,value:number){return '<div class="group">'+keys.map((s,i)=>btn(key+i,s,i===value?'active':'')).join('')+'</div>'}
function header(){
 return '<header>'+btn('/system','<img src="/brand/inverse.svg" alt="" width="42" height="42">ORBIT','logo')+'<nav>'+['system','moons','compare','lab','tour','sources'].map((s,i)=>btn('/'+s,icon(s)+[l('System','المجموعة'),l('Moons','الأقمار'),l('Compare','المقارنة'),l('Time lab','الزمن'),l('Tour','الجولة'),l('Sources','المراجع')][i],s===page||s==='compare'&&(page==='solar-day'||page==='sun-disks'||page==='transit'||page==='mystery')||s==='lab'&&(isExperiment()||page.startsWith('signal')||isTimeLab()||page==='conjunction')||s==='moons'&&['moon-compare','discover','phases','phase-challenge','eclipses','eclipse-order'].includes(page)||s==='system'&&page==='body'?'current':'')).join('')+'</nav><div>'+picker()+btn('lang',l('عربي','EN'),'language')+btn('settings',icon('settings'),'',l('Settings','الإعدادات'))+'</div></header>'
}
let plainSaturn:string|undefined
function thumb(i:number,plain=false){return '<img alt="" src="'+(plain&&i===6?(plainSaturn??=sprite(6,360,0,false).toDataURL()):thumbnailUrl(i))+'">'}
const rates=[.25,1,10,100]
function attachBodyStrip(strip:HTMLElement){
 const items=Array.from(strip.querySelectorAll('button'))
 const current=strip.querySelector<HTMLButtonElement>('.chosen')!
 current.setAttribute('aria-current','true')
 function center(item:HTMLButtonElement){
 const bounds=strip.getBoundingClientRect(),rect=item.getBoundingClientRect()
 strip.scrollLeft+=rect.left+rect.width/2-bounds.left-bounds.width/2
 }
 center(current)
 // Reposition only on layout changes, never on the user's own horizontal scroll.
 let width=strip.clientWidth
 const resize=new ResizeObserver(()=>{
  if(width===strip.clientWidth)return
  width=strip.clientWidth
  const focused=strip.querySelector<HTMLButtonElement>('button:focus-visible')
  center(focused||current)
 })
 resize.observe(strip)
 const release=dispose
 dispose=()=>{resize.disconnect();release()}
 strip.addEventListener('focusin',e=>{
 if(e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))center(e.target)
 })
 strip.onkeydown=e=>{
 if(!(e.target instanceof HTMLButtonElement)||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
 const i=items.indexOf(e.target),step=ar?-1:1
 const index=e.key==='Home'?0:e.key==='End'?items.length-1:
 e.key==='ArrowRight'?i+step:e.key==='ArrowLeft'?i-step:null
 if(index===null)return
 e.preventDefault()
 const next=items[index]
 if(next){
 next.focus({preventScroll:true})
 next.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 }
}
function updateZoomControls(){
 const value=number(Math.round(zoom*100))+'%'
 $('#zoom-level').textContent=value
 $('.tools [data-act=home]').setAttribute('aria-label',l('Reset view · Zoom ','استعادة المنظر · التكبير ')+value)
 $('.tools [data-act=minus]').setAttribute('aria-disabled',String(zoom<=.55+1e-8))
 $('.tools [data-act=plus]').setAttribute('aria-disabled',String(zoom>=1.6-1e-8))
}
function clockMarkup(){
 return '<div class="clock">'+btn('play',icon(speed?'pause':'tour'),'play',speed?l('Pause time','أوقف الزمن'):l('Resume time','شغّل الزمن'))+'<div><small>'+(speed?l('Running','يعمل'):l('Paused','متوقف'))+'</small><strong id="days"></strong></div>'+group(rates.map(x=>number(x,2)+' '+l('d/s','ي/ث')),'rate',rates.indexOf(speed||last))+btn('resetTime',icon('reset'),'',l('Reset time','صفّر الزمن'))+''+btn('/lab',icon('lab')+l('Time lab','مختبر الزمن'),'labbtn')+'<span class="model">'+l('Circular model · illustrative positions','مدارات دائرية · مواقع توضيحية')+'</span></div>'
}
// Reuse the decoded atlas in the strip. Avoid nine synchronous PNG encodes.
function stripImage(i:number){
 const tile=atlasTile(i)
 if(!tile)return thumb(i)
 const {x,y,size,atlas}=tile
 return `<span class="tile"><img alt="" src="/orbit-map-v1.webp" style="width:${100*atlas.naturalWidth/size}%;left:${-100*x/size}%;top:${-100*y/size}%"></span>`
}
function controls(){
 return '<footer>'+clockMarkup()+'<div class="strip" role="navigation" aria-label="'+l('Body index','فهرس الأجرام')+'">'+B.map((b,i)=>btn('pick'+i,stripImage(i)+name(i),i===id?'chosen':'')).join('')+'</div></footer>'
}
const back=()=>btn('/system',icon('left')+l('Solar system','المجموعة الشمسية'),'back')
const type=(i:number)=>[l('Star','نجم'),l('Rocky planet','كوكب صخري'),l('Gas giant','عملاق غازي'),l('Ice giant','عملاق جليدي')][i===0?0:i<5?1:i<7?2:3]
function facts(i:number,full:boolean){
 const b=B[i]
 const rows=[[l('Mean diameter','متوسط القطر'),lengthText(b.diameter)],[l('Distance from Sun','البعد عن الشمس'),i?lengthText(b.distance):'—'],[l('Orbital period','الدورة المدارية'),i?number(b.days)+l(' days',' يوم'):'—'],[l('Axial tilt','ميل المحور'),'<bdi dir="ltr">'+number(b.tilt,3)+'°</bdi>'],[l('Spin period','فترة الدوران'),number(Math.abs(b.rotation),3)+l(' days',' يوم')+(b.rotation<0?'<span class="spin-direction">'+l(' · retrograde',' · عكسي')+'</span>':'')]]
 return '<dl>'+rows.slice(0,full?5:3).map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'
}
function inspector(i:number,full=false){
 const steps='<div class="body-steps">'+btn('bodyPrev',icon('left'),'',l('Previous body','الجرم السابق'))+btn('bodyNext',icon('right'),'',l('Next body','الجرم التالي'))+'</div>'
 const actions='<div class="body-actions"><button data-act="tip" aria-controls="body-note" aria-expanded="'+tip+'">'+icon(tip?'minus':'plus')+l('Observation','ملاحظة')+'</button>'+'</div>'+
 '<p class="note" id="body-note"'+(tip?'':' hidden')+'>'+notes[i][+ar]+'</p>'
 return (full?'<aside class="profile">':'<aside>')+'<small><em></em>'+type(i)+' &nbsp; / &nbsp; '+(i?l('Planet ','الكوكب ')+number(i):l('Center','المركز'))+'</small><div class="body-name"><h1>'+name(i)+'</h1>' +steps+'</div>'+(full?actions:'')+facts(i,full)+(full?'<div class="body-links">':'')+(full&&i?btn('/predict',l('Predict a year','توقّع قبل القياس'),'pr-entry'):'')+(full&&i?btn('/sun-disks',l('Sun from this orbit','الشمس من هذا المدار')+icon('arrow'),'disk-body'):'')+(i===4?btn('/retrograde',l('Why does Mars reverse?','لماذا يبدو المريخ متراجعًا؟')+icon('arrow'),'year-link'):'')+(i===3?btn('/seasons',l('Seasons & daylight','الفصول وطول النهار')+icon('arrow'),'year-link'):'')+([3,5].includes(i)?btn('hostMoons',icon('moons')+l('Explore moons','استكشف الأقمار'),'moonLink'):'')+(i===3?btn('/phases',icon('moons')+l('Moon phases','أطوار القمر'),'phaseLink'):'')+(full?btn('earth',icon('compare')+l('Compare with Earth','قارن بالأرض'),'primary')+(i?btn('/lab',icon('lab')+l('Try one orbit','جرّب دورة كاملة'),'secondary'):'')+btn('/sources',l('Data sources','مصادر البيانات'),'secondary'):btn('/body/'+B[i].slug,l('Explore ','استكشف ')+name(i)+icon('arrow'),'primary')+btn('earth',icon('compare')+l('Compare with Earth','قارن بالأرض'),'secondary'))+btn('sendFrom',icon('signal')+l('Light signal','إشارة ضوئية'),'signalEntry')+(full?'</div>':'')+'</aside>'
}
function system(){
 return '<main><section class="map"><div class="modes">'+group([l('Illustration','توضيحي'),l('Distances','المسافات'),l('Sizes','الأحجام')],'mode',mode)+'<p>'+[l('Sizes and distances adjusted for clarity','الأحجام والمسافات معدّلة للوضوح'),l('Proportional orbit radii · enlarged bodies','أنصاف المدارات متناسبة · الأجرام مكبّرة'),l('Proportional diameters · compressed distances','الأقطار متناسبة · المسافات مضغوطة')][mode]+'</p></div>'+(mode===1?btn('inner',inner?l('All orbits','كل المدارات'):l('Inner orbits','المدارات الداخلية'),'inner'):'')+'<div id="sky"><canvas></canvas>'+B.map((b,i)=>btn('select'+i,name(i),'label '+(i===id?'focus':''))).join('')+'</div></section>'+inspector(id)+'</main>'
}
function map(){
 const sky=$('#sky'),c=$<HTMLCanvasElement>('#sky canvas'),ctx=c.getContext('2d')!,labels=Array.from(sky.querySelectorAll<HTMLButtonElement>('button'))
 // Swipe across the map to reach even tiny or overlapping bodies. Keep vertical scrolling native.
 let start:{x:number;y:number;pointer:number}|undefined
 sky.onpointerdown=e=>{
  start=e.isPrimary&&e.pointerType==='touch'?{x:e.clientX,y:e.clientY,pointer:e.pointerId}:undefined
 }
 sky.onpointercancel=()=>{start=undefined}
 sky.onpointerup=e=>{
  if(start?.pointer!==e.pointerId)return
  const dx=e.clientX-start.x,dy=e.clientY-start.y
  start=undefined
  if(Math.abs(dx)<48||Math.abs(dx)<Math.abs(dy)*1.6)return
  const next=ar?dx>0:dx<0
  $('.body-steps [data-act='+(next?'bodyNext':'bodyPrev')+']').click()
 }
 const observer=new ResizeObserver(wake)
 observer.observe(sky)
 dispose=()=>observer.disconnect()
 let prev=-1,lastDpr=0
 frame=()=>{
 const w=sky.clientWidth,h=sky.clientHeight,dpr=Math.min(devicePixelRatio,high?2:1)
 const width=Math.round(w*dpr),height=Math.round(h*dpr)
 const resized=c.width!==width||c.height!==height
 if(!resized&&prev===days&&lastDpr===dpr)return
 prev=days;lastDpr=dpr
 if(resized){c.width=width;c.height=height}
 ctx.setTransform(dpr,0,0,dpr,0,0)
 if(!resized)ctx.clearRect(0,0,width/dpr,height/dpr)
 const mobile=w<570,rx=w*.48,ry=Math.min(h*.451,rx*.79),s=Math.min(w/930,h/580),cx=w*.5,cy=h*.51
 const close=mode===1&&inner
 const radius=(i:number)=>mode===1?B[i].distance/B[close?4:8].distance:mode===2?[0,.36,.44,.52,.60,.70,.8,.9,1][i]:[0,.156,.254,.36,.46,.584,.716,.86,1][i]
 const points=B.map((_,i)=>{
  const a=angle(i,days),r=radius(i),cos=Math.cos(a)
  return [cx+rx*r*cos,cy+ry*r*(Math.sin(a)-.29*cos)]
 })
 for(let i=close?4:8;i>0;i--){
 ctx.beginPath();for(let j=0;j<=180;j++){const a=j*Math.PI/90,r=radius(i);ctx.lineTo(cx+rx*r*Math.cos(a),cy+ry*r*(Math.sin(a)-.29*Math.cos(a)))}
 ctx.strokeStyle=i===id?'#5bd7f5a3':'#87aac245';ctx.lineWidth=i===id?1.25:1;ctx.stroke()
 }
 const used:number[][]=[]
 for(const i of [id,...B.map((_,i)=>i).filter(i=>i!==id)]){
 if(close&&i>4){labels[i].style.visibility='hidden';continue}
 const [x,y]=points[i],d=mode===1?(close?[68,23,30,36,28][i]*s:[4,2,3,3,3,32*s,31*s,27*s,28*s][i]):mode===2?size(B[i].diameter,B[0].diameter,145*s):[103,15,26,32,23,70,58,39,37][i]*s
 if(!i){let g=ctx.createRadialGradient(x,y,d*.4,x,y,d*1.28);g.addColorStop(0,'#ff771370');g.addColorStop(.42,'#ff59001f');g.addColorStop(1,'#ff590000');ctx.fillStyle=g;ctx.fillRect(x-d*1.3,y-d*1.3,d*2.6,d*2.6)}
 ctx.drawImage(thumbnail(i),x-d*1.2,y-d*1.2,d*2.4,d*2.4)
 if(id===i){ctx.strokeStyle='#5bd7f5';ctx.lineWidth=1.6;for(let j=0;j<4;j++){ctx.beginPath();ctx.arc(x,y,d*.64+5,j*Math.PI/2+.52,j*Math.PI/2+1.06);ctx.stroke()}}
 const el=labels[i];let lx=Math.max(35,Math.min(w-35,x)),ly=y+(y>h*.82?-1:1)*(d*.55+(mobile?14:19))
 const collides=(px:number,py:number)=>used.some(([a,b])=>Math.abs(a-px)<(mobile?65:74)&&Math.abs(b-py)<30)||B.some((_,j)=>{
 if(close&&j>4)return false
 const [ox,oy]=points[j]
 return Math.abs(ox-px)<(j===0?50*s:15*s)+22&&Math.abs(oy-py)<(j===0?50*s:12*s)+7
 })
 let hide=i!==id&&mode===1&&!inner&&i<5
 if(!hide&&collides(lx,ly)){
 let found=false
 for(const [dx,dy] of [[0,-22],[-32,-22],[32,22],[-35,20],[35,-20],[0,39],[0,-39],[-54,0],[54,0],[0,56],[0,-56],[45,-35],[-45,35]]){
 const px=x+dx,py=y+dy
 if(px<35||px>w-35||py<15||py>h-15||collides(px,py))continue
 lx=px;ly=py;found=true;break
 }
 if(found){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(lx,ly+(ly>y?-9:9));ctx.strokeStyle='#87aac274';ctx.stroke()}
 else if(i!==id)hide=true
 }
 if(!hide)used.push([lx,ly])
 el.style.cssText='left:'+lx+'px;top:'+ly+'px;visibility:'+(hide?'hidden':'visible')+';--hit:'+Math.ceil(d+18)+'px;--dx:'+(x-lx)+'px;--dy:'+(y-ly)+'px'
 }
 }
}

const notes=[
 ['The Sun is the reference point for every orbit.','الشمس هي مركز كل مدار في النموذج.'],
 ['The shortest orbit here takes 88 Earth days.','أقصر دورة في النموذج تستغرق ٨٨ يومًا أرضيًا.'],
 ['Venus spins in the opposite direction to Earth.','تدور الزهرة حول محورها بعكس اتجاه دوران الأرض.'],
 ['Earth is the baseline for diameter comparisons.','الأرض هي مرجع مقارنة الأقطار.'],
 ['Mars is just over half the diameter of Earth.','قطر المريخ يزيد قليلًا على نصف قطر الكرة الأرضية.'],
 ['Jupiter has the largest diameter of the eight planets.','المشتري أكبر الكواكب الثمانية قطرًا.'],
 ['The diameter excludes the rings. Compare the globe alone with Earth.','القطر يستثني الحلقات. قارن كرة زحل وحدها بالأرض.'],
 ['The spin axis lies nearly in the orbital plane.','يكاد محور الدوران يقع في مستوى المدار.'],
 ['The outermost orbit takes about 59,800 Earth days.','تستغرق الدورة الأبعد نحو ٥٩٬٨٠٠ يوم أرضي.']]
function body(){
 const touring=page==='tour'
 const tourTip=btn('tip',tip?'×':'+','hot',l('Observation','ملاحظة'))+(tip?'<p class="note">'+notes[id][+ar]+'</p>':'')
 return '<main><section class="body">'+back()+'<div class="scene"><div class="object"><canvas></canvas></div>'+(touring?tourTip:'')+'</div><div class="tools">'+[['rotL','left','Rotate left','أدر لليسار'],['minus','minus','Zoom out','تصغير'],['home','reset','Reset view','استعادة المنظر'],['plus','plus','Zoom in','تكبير'],['rotR','right','Rotate right','أدر لليمين']].map(([k,a,b,c])=>btn(k,icon(a)+(k==='home'?'<span id="zoom-level"></span>':''),'',l(b,c))).join('')+'</div><div class="flight" hidden>'+btn('hold',icon('pause')+l('Pause flight','أوقف الانتقال'))+btn('skip',l('Skip','تخطّ'))+'</div><div id="fallback"></div></section>'+(touring?'<aside><small>'+l('Guided tour','جولة إرشادية')+' / '+number(step+1)+' '+l('of','من')+' '+number(tour.length)+'</small><h1>'+name(id)+'</h1><p>'+notes[id][+ar]+'</p>'+facts(id,false)+btn(step===tour.length-1?'/system':'next',step===tour.length-1?l('Finish tour','أنه الجولة'):l('Next stop','المحطة التالية'),'primary')+(id?btn('/lab',icon('lab')+l('Test this orbit','اختبر هذا المدار'),'secondary'):'')+(step?btn('prev',l('Previous stop','المحطة السابقة'),'secondary'):'')+'</aside>':inspector(id,true))+'</main>'
}
function scene(fly:boolean){
 updateZoomControls()
 const v=version,i=id,el=$('.object'),c=$<HTMLCanvasElement>('.object canvas'),ctx=c.getContext('2d')!,d=high?800:440,r=d/2
 c.width=c.height=d*2.4;el.classList.toggle('saturn',i===6)
 const glcanvas=canvas(1)
 let gl:ReturnType<typeof import('./gl.ts').globe>|undefined,old=NaN
 function restore(){if(v===version)render()}
 function fallback(event?:Event){
 event?.preventDefault()
 if(v!==version)return
 gl?.dispose();gl=undefined;old=NaN;wake()
 $('#fallback').innerHTML=l('2D view','عرض ثنائي')+btn('retry',l('Retry 3D','إعادة المحاولة'))
 }
 glcanvas.addEventListener('webglcontextlost',fallback);glcanvas.addEventListener('webglcontextrestored',restore)
 if(high&&glcanvas.getContext('webgl2',{alpha:true,antialias:true})){
 import('./gl.ts').then(m=>{if(v===version){gl=m.globe(glcanvas,i,high);old=NaN;wake()}}).catch(()=>fallback())
 }else if(high)fallback()
 dispose=()=>{glcanvas.removeEventListener('webglcontextrestored',restore);glcanvas.removeEventListener('webglcontextlost',fallback);gl?.dispose();if(gl)glcanvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()}
 const base=sprite(i,440)
 frame=()=>{
 el.style.transform='scale('+zoom+')'
 const rad=turn+(motion?days*.07*Math.sign(B[i].rotation):0)
 if(old===rad)return
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,c.width,c.height)
 if(gl){
 gl.draw(rad);ctx.translate(c.width/2,c.height/2)
 if(i===6)rings(ctx,r,false)
 ctx.drawImage(glcanvas,-r,-r,d,d)
 if(i===6)rings(ctx,r,true)
 }else{ctx.translate(c.width/2,c.height/2);ctx.rotate(rad);ctx.drawImage(base,-d*1.2,-d*1.2,d*2.4,d*2.4)}
 old=rad
 }
 const area=$('.scene')
 let x=0
 area.onpointerdown=e=>{if(e.target===area||e.target===c||e.target===el){x=e.clientX;area.setPointerCapture(e.pointerId)}}
 area.onpointermove=e=>{if(area.hasPointerCapture(e.pointerId)){turn+=(e.clientX-x)*.015;x=e.clientX;wake()}}
 if(fly&&motion){
 const panel=$('.flight');panel.hidden=false
 travel=el.animate([{scale:'.35',translate:'18% -8%'},{scale:'1',translate:'0 0'}],{duration:1150,easing:'cubic-bezier(.2,.65,.23,1)'})
 travel.onfinish=()=>{
 if(v!==version)return
 const moveFocus=panel.contains(document.activeElement)
 panel.hidden=true
 if(moveFocus)$('.tools [data-act=home]').focus({preventScroll:true})
 }
 }
}
function compare(){
 const pair=[id,other],max=Math.max(...pair.map(i=>B[i].diameter))
 return '<article>'+back()+'<div class="heading"><h1>'+l('Size comparison','مقارنة الحجم')+'</h1>'+group([l('km','كم'),l('mi','ميل')],'unit',+miles)+'</div><div class="cj-links">'+btn('/sun-disks',l('Sun from each orbit','الشمس من كل مدار')+icon('arrow'),'solar-entry disk-link')+btn('/transit',l('Transit light curve','منحنى العبور')+icon('arrow'),'solar-entry tr-link')+btn('/conjunction',l('Sky separation','الفصل الزاوي')+icon('arrow'),'solar-entry')+btn('/solar-day',l('Solar day & rotation','اليوم الشمسي والدوران')+icon('arrow'),'solar-entry')+'</div><p>'+l('Same scale · mean diameters without rings','مقياس موحّد · متوسط الأقطار دون الحلقات')+'</p><div class="pair">'+btn('swapSizes','⇄','size-swap',l('Swap comparison bodies','اعكس ترتيب الجرمين'))+pair.map((i,j)=>'<div><select aria-label="'+(j?l('Second body','الجسم الثاني'):l('First body','الجسم الأول'))+'">'+B.map((b,k)=>'<option value="'+k+'" '+(k===i?'selected':'')+'>'+name(k)+'</option>').join('')+'</select><div class="well"><div style="width:'+size(B[i].diameter,max,100)+'%">'+thumb(i,true)+'</div></div></div>').join('')+'</div>'+ruler()+'<table><thead><tr><th>'+l('Body','الجسم')+'</th><th>'+l('Mean diameter','متوسط القطر')+'</th></tr></thead><tbody>'+pair.map(i=>'<tr><td>'+name(i)+'</td><td>'+lengthText(B[i].diameter)+'</td></tr>').join('')+'</tbody></table></article>'
}
function sources(){
 return '<article>'+back()+'<h1>'+l('Sources & model','المصادر والنموذج')+'</h1><p>'+l('Checked 12 December 2026. Diameters are twice the volumetric mean radii. Distances and periods are rounded. Solar orbit fields do not apply. Solar tilt is relative to the ecliptic.','تاريخ التحقق ١٢ ديسمبر ٢٠٢٦. القطر يساوي ضعف متوسط نصف القطر الحجمي. المسافات والدورات تقريبية. لا تنطبق حقول المدار على الشمس وميلها مقاس بالنسبة لمستوى الكسوف.')+'</p>'+satelliteSources.map((url,i)=>'<a href="'+url+'" target="_blank" rel="noopener">NASA · '+[l('JPL satellite radii','أنصاف أقطار الأقمار'),l('JPL lunar orbit and satellite distances','مدار القمر ومسافات الأقمار'),l('Jovian satellite periods','دورات أقمار المشتري')][i]+' ↗</a>').join('')+references.map((url,i)=>'<a href="'+url+'" target="_blank" rel="noopener">NASA / '+[l('JPL · radii and rotation','مختبر الدفع النفاث · الأنصاف والدوران'),l('NSSDCA · distances, tilt and periods','المسافات والميل والدورات'),l('NSSDCA · Sun','الشمس')][i]+' ↗</a>').join('')+'<p>'+l('Each simulated Earth day advances an orbit by one revolution divided by its period in days. These are circular paths with invented starting angles, not live positions. Speed is in Earth days per second. Surface spin, textures, lighting and rings are artistic. Land outlines by Natural Earth (public domain). Lab distances equal orbit circumference times elapsed days divided by orbital period. M means million. Audio is synthesized here.','كل يوم أرضي يقدّم الجرم بجزء من دورة يساوي مقلوب مدته المدارية بالأيام. المدارات دائرية وزوايا البدء افتراضية ولا تمثل رصدًا حيًا. السرعة بالأيام الأرضية في الثانية. دوران المجسمات والكسوة والإضاءة والحلقات فنية. حدود اليابسة من ناتشورال إرث ضمن الملك العام. المسافة تساوي محيط المدار مضروبًا في الأيام المنقضية مقسومة على مدة الدورة. الصوت مولّد محليًا.')+'</p></article>'
}
function render(fly=false){
 wake()
 app.dataset.motion=motion?'on':'off'
 if(page==='transit')saveTransit()
 if(page==='conjunction')saveView()
 phaseFrame=undefined
 frameTick=undefined;version++;travel?.cancel();travel=undefined;dispose();dispose=frame=()=>{}
 const route=destination(location.pathname);page=route.page
 if(route.id>=0)id=route.id
 if(page==='tour')id=tour[step]
 if(page==='lab'&&!id)id=3
 history.replaceState({id,other,step,mode,progress,satellite:book.selected,peer:book.peer},'')
 save()
 if(id>4)inner=false
 document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr'
 document.title='ORBIT · '+(page==='body'?name(id):page)
 if(isExperiment()||isDeferredLab()){
  const token=version
  const reference=labReference
  labReference=0
  app.innerHTML=header()+'<article class="pr" aria-busy="true">'+l('Loading…','جارٍ التحميل…')+'</article>'
  const root=$('.pr')
  $<HTMLSelectElement>('.index').onchange=e=>{const val=(e.target as HTMLSelectElement).value;if(val!=='')go('/body/'+B[Number(val)].slug)}
  async function load(){
   if(isDeferredLab()){
    const {openLab}=isTimeLab()?await import('./time-labs.ts'):isLunarLab()?(lunar=await import('./lunar-labs.ts')):await import('./comparison-labs.ts')
    if(token!==version)return
    const {view,close}=openLab(page,ar,motion,wake)
    app.innerHTML=header()+view.html
    phaseFrame=view.attach()
    dispose=close
    $<HTMLSelectElement>('.index').onchange=e=>{const val=(e.target as HTMLSelectElement).value;if(val!=='')go('/body/'+B[Number(val)].slug)}
    wake()
    return
   }
   const module=page==='gravity-lab'?await import('./gravity-lab.ts'):page==='orbit-race'?await import('./orbit-race.ts'):await import('./prediction.ts')
   if(token!==version)return
   root.removeAttribute('aria-busy')
   if('resetGravity' in module)resetGravity=module.resetGravity
   if('resetRace' in module)resetRace=module.resetRace
   const view=module.mount({ar,motion:motion&&!reduced.matches,id,page,root,thumb,go,reference})
   frameTick=view.tick
   dispose=view.close
  }
  load().catch(()=>{
   if(token!==version)return
   root.removeAttribute('aria-busy')
   root.innerHTML=l('Unable to open experiment.','تعذر فتح التجربة.')+btn('/lab',l('Time lab','مختبر الزمن'))
  })
  return
 }
 if(['signal','signal-quiz','conjunction','sun-disks','transit'].includes(page)){
 const view=page==='transit'?transitScreen(ar,motion):page==='sun-disks'?diskScreen(ar):page==='conjunction'?pairScreen(ar,motion,miles,days):signalScreen(ar,page==='signal-quiz',motion,miles,days)
 app.innerHTML=header()+view.html
 phaseFrame=view.attach()
 $<HTMLSelectElement>('.index').onchange=e=>{const val=(e.target as HTMLSelectElement).value;if(val!=='')go('/body/'+B[Number(val)].slug)}
 return
 }
 app.innerHTML=header()+(page==='moons'?moonAtlas():page==='moon-compare'?moonCompare():page==='discover'?discovery():page==='system'?system():page==='body'||page==='tour'?body():page==='lab'?lab():page==='compare'?compare():page==='sources'?sources():'<article><h1>'+l('Destination not found','الوجهة غير موجودة')+'</h1>'+back()+'</article>')+controls()
 if(page==='moons')attachAtlas()
 if(page==='moon-compare')attachMoonCompare()
 if(page==='system')map()
 if(page==='body'||page==='tour')scene(fly)
 $<HTMLSelectElement>('.index').onchange=e=>{const val=(e.target as HTMLSelectElement).value;if(val!=='')go('/body/'+B[Number(val)].slug)}
 if(page==='lab')attachLab()
 if(page==='compare')attachRuler()
 if(page==='compare')document.querySelectorAll<HTMLSelectElement>('.pair select').forEach((el,j)=>el.onchange=()=>{if(j)other=+el.value;else id=+el.value;progress=1000;render();document.querySelectorAll<HTMLSelectElement>('.pair select')[j].focus()})
 const strip=$('.strip')
 if(page==='moons'||page==='moon-compare'){
 $('.chosen').classList.remove('chosen')
 $('[data-act=pick'+moons[book.selected].host+']').classList.add('chosen')
 }
 attachBodyStrip(strip)
 draw()
}
function go(path:string,push=true,earth=false,satellite=-1){
 if(push){history.replaceState({id,other,step,mode,progress,satellite:book.selected,peer:book.peer},'');history.pushState({},'',path)}
 if(satellite>=0)book.selected=satellite
 if(path==='/moons'&&page==='body'&&[3,5].includes(id)&&moons[book.selected].host!==id)book.selected=id===3?0:2
 if(path==='/eclipses'&&page==='phases')lunar?.toEclipse()
 if((path==='/gravity-lab'||path==='/orbit-race')&&page==='lab')labReference=id
 if((path==='/predict'||path==='/orbit-race'||path==='/gravity-lab')&&!isExperiment())save()
 if(path==='/lab'){if(page!=='lab')speed=0;answer=0}
 if(earth)other=3
 if(path==='/transit'&&page==='compare')startTransit(id,other)
 if(path==='/transit'&&page==='sun-disks')startTransit(...selectedDisks())
 if(path==='/sun-disks'&&(page==='body'||page==='compare'))startDisks(id,page==='body'?(id===3?1:3):other)
 if(path==='/conjunction'&&page==='compare')chooseComparison(id,other)
 if(path==='/compare'&&page!=='solar-day'&&page!=='conjunction'&&page!=='sun-disks'&&page!=='transit'&&page!=='mystery')progress=1000
 tip=false;turn=0;zoom=1;render(true);scrollTo(0,0)
}
let audio:AudioContext|undefined
function toggleSound(){
 if(sound){audio?.close();sound=false;return}
 audio=new AudioContext()
 for(const f of [65.41,98,130.98]){const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.value=.022;o.connect(g).connect(audio.destination);o.start()}
 sound=true
}
function settings(){
 dialog.innerHTML=btn('close',icon('close'),'',l('Close','إغلاق'))+'<h2>'+l('Settings','الإعدادات')+'</h2>'+[[l('High quality · 3D','جودة عالية · ثلاثي الأبعاد'),high],[l('Motion','الحركة'),motion],[l('Ambient sound','صوت محيطي'),sound]].map(([k,v],i)=>'<label>'+k+'<input type="checkbox" '+(v?'checked':'')+' data-act="setting'+i+'"></label>').join('')+btn('reset',l('Reset demo','إعادة ضبط التجربة'),'secondary')
 dialog.showModal()
}
document.addEventListener('click',async e=>{
 const el=(e.target as Element).closest<HTMLElement>('[data-act]'),a=el?.dataset.act
 if(!a)return
 const n=Number(a.slice(-1))
 if(a.startsWith('/'))return go(a)
 if(a==='sendFrom'){beginSignal(id,days);return go('/signal')}
 if(page==='body'&&(a==='bodyNext'||a==='bodyPrev')){
 const next=(id+(a==='bodyNext'?1:8))%9
 go('/body/'+B[next].slug)
 $('.profile [data-act='+a+']').focus({preventScroll:true})
 return
 }
 if(a==='bodyNext'||a==='bodyPrev'){id=(id+(a==='bodyNext'?1:8))%9;if(id>4)inner=false}
 if(a==='showPhase'){lunar?.toPhase();return go('/phases')}
 if(a==='hostMoons'){factor=1;return go('/moons',true,false,id===3?0:2)}
 if(a==='lens'){restoreTarget='lens';return lens()}
 if(a==='lunarPlay'){speed=speed?0:last}
 if(a==='lunarLap'){speed=0;days+=moons[book.selected].days}
 if(a==='larger')factor=Math.min(2,factor+.25)
 if(a==='smaller')factor=Math.max(.75,factor-.25)
 if(a==='fit')factor=1
 if(a.startsWith('sat')||a.startsWith('dot'))book.selected=n
 if(a.startsWith('host')){book.selected=n?2:0;factor=1}
 if(a.startsWith('real'))book.scaled=!!n
 if(a.startsWith('guess'))choice=n
 if(a==='record'&&book.done<questions.length&&choice===correct(book.done)){book.done++;choice=-1;scrollTo(0,0)}
 if(a==='restartTrail'){book.done=0;choice=-1;scrollTo(0,0)}
 if(a==='earth'){return go('/compare',true,true)}
 if(a==='swapSizes'){[id,other]=[other,id];progress=1000}
 if(a==='precision')precise=!precise
 if(a==='full'){progress=1000;$<HTMLInputElement>('#measure').value='1000';attachRuler();return}
 if(a==='jump'){speed=0;days+=B[id].days}
 if(a==='zero'){speed=0;origin=days}
 if(a.startsWith('answer')){answer=n;showLabAnswer(true);return}
 if(a.startsWith('pick')){inner=false;return go('/body/'+B[n].slug)}
 if(a.startsWith('select')){if(n===id)return go('/body/'+B[id].slug);id=n}
 if(a.startsWith('mode')){mode=n;inner=false}
 if(a==='inner'){inner=!inner;if(inner&&id>4)id=3}
 if(a.startsWith('unit'))miles=!!n
 if(a==='lang')ar=!ar
 if(a==='settings'){restoreTarget='settings';return settings()}
 if(a==='close')return dialog.close()
 if(a==='setting0')high=!high
 if(a==='setting1'){motion=!motion;speed=motion?last:0}
 if(a==='setting2')return toggleSound()
 if(a==='reset'){
 // Load the original reset handlers before touching any saved data.
 const button=el as HTMLButtonElement
 button.disabled=true
 try{
  const [labs,comparisons,moon]=await Promise.all([import('./time-labs.ts'),import('./comparison-labs.ts'),import('./lunar-labs.ts')])
  if(!button.isConnected||!dialog.open)return
  labs.resetLabs()
  comparisons.resetLabs()
  moon.resetLabs()
 }catch{
  button.disabled=false
  button.textContent=l('Reset unavailable · retry','تعذّر الضبط · أعد المحاولة')
  return
 }
 if(resetGravity)resetGravity()
 else try{localStorage.removeItem('orbit-gravity-v1')}catch{}
 if(resetRace)resetRace()
 else try{localStorage.removeItem('orbit-race-v1')}catch{}
 resetTransit();resetDisks();resetView();resetSignal();book=readBook('');choice=-1;factor=1;origin=answer=0;precise=inner=false;progress=1000;dialog.close();if(sound)toggleSound();ar=miles=false;motion=!reduced.matches;high=true;last=.25;speed=motion?last:0;days=step=mode=0;id=6;other=3;save();return go('/system')}
 if(a==='tip'){
 tip=!tip
 if(page==='body'){
 $('#body-note').hidden=!tip
 el!.setAttribute('aria-expanded',String(tip))
 el!.querySelector('svg')!.outerHTML=icon(tip?'minus':'plus')
 return
 }
 }
 if(a==='hold'&&travel){
 const pause=travel.playState!=='paused'
 if(pause)travel.pause()
 else travel.play()
 $('.flight').classList.toggle('paused',pause)
 el!.innerHTML=pause?icon('tour')+l('Resume flight','استئناف الانتقال'):icon('pause')+l('Pause flight','أوقف الانتقال')
 return
 }
 if(a==='skip')return travel?.finish()
 if(a==='next'||a==='prev'){step+=a==='next'?1:-1;return go('/tour',false)}
 if(a==='rotL'||a==='rotR'){turn+=a==='rotL'?-.4:.4;return}
 if(a==='plus'||a==='minus'){if(el?.getAttribute('aria-disabled')==='true')return;zoom=Math.max(.55,Math.min(1.6,zoom+(a==='plus'?.15:-.15)));updateZoomControls();return}
 if(a==='home'){zoom=1;turn=0;updateZoomControls();return}
 if(a==='play')speed=speed?0:last
 if(a==='resetTime')origin=days=0
 if(a.startsWith('rate'))last=speed=rates[n]
 if(a==='play'||a==='resetTime'||a.startsWith('rate')){
 refreshClock();save()
 }else{save();render()}
 if(!dialog.open)$<HTMLElement>('[data-act="'+a+'"]')?.focus({preventScroll:true})
})
dialog.onclose=()=>$('[data-act='+restoreTarget+']')?.focus()
reduced.onchange=()=>{
 if(!reduced.matches)return
 const inFlight=document.activeElement?.closest('.flight')
 motion=false;speed=0
 const toggle=dialog.querySelector<HTMLInputElement>('[data-act=setting1]')
 if(toggle)toggle.checked=false
 render()
 if(inFlight)document.querySelector<HTMLElement>('.tools [data-act=home]')?.focus({preventScroll:true})
}
onpopstate=e=>{
 if(e.state){({id,other,step,mode,progress}=e.state);if(moons[e.state.satellite]&&moons[e.state.peer]){book.selected=e.state.satellite;book.peer=e.state.peer}}
 tip=false;zoom=1;turn=answer=0;render()
}
if(location.pathname==='/')history.replaceState({},'','/system')
let frameTick:LabTick|undefined
let previous=0
let blurred=false,frozen=false
// Keep at most one pending frame. A static view sleeps until input, resize or asset readiness.
let pending:number|undefined
function suspended(){return document.hidden||blurred||frozen}
function wake(){
 if(pending===undefined&&!suspended())pending=requestAnimationFrame(tick)
}
function syncClock(){
 previous=0
 if(suspended()){
  if(pending!==undefined)cancelAnimationFrame(pending)
  pending=undefined
  save()
 }else wake()
}
document.addEventListener('click',wake,true)
window.addEventListener('resize',wake)
document.onvisibilitychange=syncClock
window.addEventListener('blur',()=>{blurred=true;syncClock()})
window.addEventListener('focus',()=>{blurred=false;syncClock()})
document.addEventListener('freeze',()=>{frozen=true;syncClock()})
document.addEventListener('resume',()=>{frozen=false;syncClock()})
window.addEventListener('pageshow',()=>{frozen=false;blurred=!document.hasFocus();syncClock()})
function draw(){
 const counter=$('#days')
 const text=l('Day ','اليوم ')+number(days,1)
 if(counter.textContent!==text)counter.textContent=text
 frame()
}
function tick(now:number){
 pending=undefined
 if(suspended())return
 if(previous&&now-previous<(high?32:49)){wake();return}
 const dt=previous?Math.min(.08,(now-previous)/1000):0
 let keepGoing:boolean|void=false
 if(isExperiment())keepGoing=frameTick?.(dt)
 else if(phaseFrame||isDeferredLab())keepGoing=phaseFrame?.(dt)
 else{
  days=advance(days,dt,speed)
  draw()
  keepGoing=!!speed
 }
 previous=keepGoing?now:0
 if(keepGoing)wake()
}
render()


const stars=canvas(760,610),sky=stars.getContext('2d')!,rng=random(4717)
for(let j=0;j<290;j++){sky.fillStyle='rgba(202,231,255,'+(.16+rng()*.65)+')';sky.beginPath();sky.arc(rng()*760,rng()*610,.22+rng()**3*1.04,0,Math.PI*2);sky.fill()}
document.documentElement.style.setProperty('--stars','url('+stars.toDataURL()+')')



function picker(){
 return '<select class="index" aria-label="'+l('Explore a body','استكشف جرمًا')+'"><option value="">'+l('All bodies','كل الأجرام')+'</option>'+B.map((b,i)=>'<option value="'+i+'">'+name(i)+'</option>').join('')+'</select>'
}
function ruler(){
 const {units}=measure(B[id].diameter,B[other].diameter)
 const cells=units<1?'<span class="reference-cell" style="width:100%">'+thumb(other,true)+'</span>':Array.from({length:Math.ceil(units)},(_,j)=>'<span style="width:'+100/units+'%">'+(units<24?thumb(other,true):'')+'</span>').join('')
 return '<div class="ruler"><div class="result"><bdi>'+name(id)+' / '+name(other)+'</bdi><strong dir="ltr">'+number(units,precise?4:units<.1?3:2)+'×</strong>'+btn('precision',precise?l('Round','تقريب'):l('More digits','دقة أعلى'))+'</div><p>'+l('How many '+name(other)+' diameters fit across '+name(id)+'?','كم مرة يتسع قطر '+name(id)+' لقطر '+name(other)+'؟')+'</p><div class="scale" dir="ltr"><div class="cells">'+cells+'</div>'+(units<1?'<div class="fraction-bar"></div>':'')+'</div>'+(units<1?'<p class="reference-label">'+l('Full bar = one ','الشريط الكامل يمثّل قطر ')+name(other)+l(' diameter','')+'</p>':'')+'<input type="range" dir="ltr" id="measure" min="0" max="1000" value="'+progress+'" aria-label="'+l('Measure across the diameter','قِس على امتداد القطر')+'"><div class="reading"><output id="reading"></output>'+btn('full',l('Full width','القطر كاملًا'))+'</div></div>'
}
function attachRuler(){
 const input=$<HTMLInputElement>('#measure')
 function update(){
 progress=+input.value
 const m=measure(B[id].diameter,B[other].diameter,progress/1000)
 if(m.units>=1)$('.cells').style.clipPath='inset(0 '+(100-progress/10)+'% 0 0)'
 const part=number(m.fraction*100,precise||m.units<1?3:1)
 const fraction=document.querySelector<HTMLElement>('.fraction-bar')
 if(fraction){
 fraction.style.width=100*m.units*progress/1000+'%'
 fraction.hidden=progress===0
 $('#reading').textContent=part+l('% of one ','٪ من قطر ')+name(other)+l(' diameter','')
 input.setAttribute('aria-valuetext',$('#reading').textContent!)
 return
 }
 $('.scale').style.setProperty('--cut',100*m.whole/m.units+'%')
 $('.scale').style.setProperty('--rest',100*m.fraction/m.units+'%')
 $('#reading').textContent=l(number(m.whole)+' full + '+part+'% of one '+name(other)+' diameter',number(m.whole)+' × قطر '+name(other)+' + '+part+'٪ من القطر')
 input.setAttribute('aria-valuetext',$('#reading').textContent!)
 }
 input.oninput=update;update()
}
function lab(){
 const options=B.slice(1).map((b,j)=>'<option '+(id===j+1?'selected':'')+' value="'+(j+1)+'">'+name(j+1)+'</option>').join('')
 return '<article class="lab">'+back()+'<div class="heading"><h1>'+l('Time lab','مختبر الزمن')+'</h1><select id="target" aria-label="'+l('Reference orbit','المدار المرجعي')+'">'+options+'</select></div><p>'+l('Simulated circular orbits · drag to move time for all eight planets.','مدارات دائرية محاكية · اسحب لتغيير الزمن للكواكب الثمانية.')+'</p>'+'<div class="lab-launch">'+btn('/gravity-lab',l('Gravity jump','قفزة الجاذبية'),'pr-entry')+btn('/orbit-race',l('Orbit race','سباق المدارات')+icon('arrow'),'pr-entry')+btn('/predict',l('Predict a year','توقّع قبل القياس'),'pr-entry')+'</div><div class="orbit-controls"><div class="labtop"><div class="time-readout"><output id="elapsed" aria-live="off"></output><span role="status" id="lab-origin"></span></div>'+btn('jump',l('+ One orbit','أضف دورة'),'primary')+btn('zero',l('Set start','حدّد البداية'))+'</div><input type="range" dir="ltr" id="scrub" min="0" step="any" aria-label="'+l('Elapsed Earth days','الأيام الأرضية المنقضية')+'"><p class="legend">'+l('Arc = current lap · distance includes completed laps','القوس للدورة الحالية · المسافة تشمل كل الدورات')+'</p></div><div class="traces">'+B.slice(1).map((b,j)=>'<div class="trace '+(j+1===id?'target':'')+'"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19"/><circle class="arc" cx="24" cy="24" r="19" pathLength="1" stroke="'+b.color+'"/></svg>'+thumb(j+1)+'<div><b>'+name(j+1)+'</b><span></span></div><output></output></div>').join('')+'</div><div class="quiz"><p>'+l('In the same time, which planet completes more orbits?','أي الكوكبين يكمل عددًا أكبر من الدورات في المدة نفسها؟')+'</p>'+[id,id===3?6:3].map(i=>btn('answer'+i,name(i))).join('')+'<output aria-live="polite" id="explain"></output></div><div class="lablinks">'+btn('/system',l('See positions','شاهد المواقع'))+btn('earth',l('Compare with Earth','قارن بالأرض'))+btn('/tour',l('Resume tour','استكمل الجولة'))+'</div><div class="lab-experiments">'+btn('/parallax',l('Parallax','اختلاف المنظر'))+btn('/equal-areas',l('Equal areas','المساحات المتساوية'))+btn('/conjunction',l('Conjunction','الاقتران'))+btn('/retrograde',l('Mars in reverse','تراجع المريخ')+icon('arrow'))+btn('/seasons',l('Seasons','الفصول'))+btn('/signal',l('Light signal','إشارة ضوئية'))+'</div></article>'
}
function attachLab(){
 const slider=$<HTMLInputElement>('#scrub'),period=B[id].days
 const extent=Math.max(period,days-origin)
 slider.max=String(extent)
 slider.oninput=()=>{speed=0;days=origin+Number(slider.value);refreshClock()}
 slider.onchange=save
 $<HTMLSelectElement>('#target').onchange=e=>{id=Number((e.target as HTMLSelectElement).value);answer=0;save();render();$('#target').focus()}
 const traces=Array.from(document.querySelectorAll<HTMLElement>('.trace'))
 let seen=-1,seenOrigin=-1
 frame=()=>{
 if(seenOrigin!==origin){
 seenOrigin=origin
 $('#lab-origin').textContent=l('Start · Day ','البداية · اليوم ')+number(origin,2)
 }
 const elapsed=Math.round((days-origin)*1e8)/1e8
 if(seen===elapsed)return
 seen=elapsed
 slider.max=String(Math.max(extent,Math.ceil(elapsed/period-1e-10)*period));slider.value=String(elapsed)
 const reading=number(elapsed,2)+l(' days elapsed',' يوم منذ البداية')
 $('#elapsed').textContent=reading
 slider.setAttribute('aria-valuetext',reading)
 traces.forEach((row,j)=>{
 const {laps,arc,km}=journey(j+1,elapsed)
 row.querySelector('.arc')!.setAttribute('stroke-dasharray',(arc===0&&laps?1:arc)+' 1')
 row.querySelector('span')!.textContent=number(laps,laps<.01?4:2)+l(Math.abs(laps-1)<1e-8?' orbit':' orbits',' دورة')
 row.querySelector('output')!.textContent=number(km*(miles?.621371192:1)/1e6,2)+(miles?l(' M mi',' مليون ميل'):l(' M km',' مليون كم'))
 })
 }
 showLabAnswer(false)
}
function showLabAnswer(reveal:boolean){
 const result=$('#explain')
 if(!answer){showResult(result,null,false,'');return}
 const second=id===3?6:3,winner=B[id].days<B[second].days?id:second
 const message=(answer===winner?l('Correct. ','صحيح. '):l('Try again. ','حاول مجددًا. '))+name(winner)+l(' has the shorter period. ',' دورته أقصر. ')+number(B[winner].days)+l(' days versus ',' يوم مقابل ')+number(Math.max(B[id].days,B[second].days))+l(' days.',' يوم.')
 showResult(result,$('[data-act=answer'+answer+']'),answer===winner,message,reveal)
}
function refreshClock(){
 const holder=document.createElement('div');holder.innerHTML=clockMarkup()
 $('.clock').replaceWith(holder.querySelector('.clock')!);draw()
}





function moonName(i:number){return ar?moons[i].ar:moons[i].en}
function moonPic(i:number){return '<img alt="" src="'+portrait(i)+'">'}
function moonBack(){return btn('/moons',icon('left')+l('Moon atlas','أطلس الأقمار'),'back')}
function discoverLink(){
 return btn('/discover',l('Discovery trail','مسار الاكتشاف')+' · '+number(book.done)+' / '+number(questions.length)+icon('arrow'),'trail')
}

function hostPic(i:number){
 if(!hostImages.has(i))hostImages.set(i,sprite(i,360).toDataURL('image/webp',.96))
 return '<img alt="" src="'+hostImages.get(i)+'">'
}
function lunarLength(km:number){return '<bdi>'+number(km*(miles?.621371192:1),2)+' '+(miles?l('mi','ميل'):l('km','كم'))+'</bdi>'}
function moonAtlas(){
 const v=book.selected,m=moons[v],host=m.host,groupIds=host===3?[0]:[1,2,3,4]
 const entries=groupIds.map(i=>btn('sat'+i,moonPic(i)+moonName(i),v===i?'active':'')).join('')
 const rows=[[l('Mean diameter','متوسط القطر'),lunarLength(m.diameter)],[l('Orbital radius','نصف قطر المدار'),lengthText(m.distance)],[l('Orbital period','الدورة المدارية'),number(m.days,3)+l(' days',' يوم')]]
 return '<main class="atlas"><section class="theatre"><div class="atlasbar">'+btn('/body/'+B[host].slug,icon('left')+name(host),'back')+group([name(3),name(5)],'host',host===3?0:1)+'</div><div class="orbitbox"><div class="universe">'+groupIds.map(i=>'<div class="track '+(i===v?'selected':'')+'" style="width:'+100*orbitRadius(i,book.scaled)+'%"></div>').join('')+'<div class="hostplanet">'+hostPic(host)+'</div>'+groupIds.map(i=>btn('dot'+i,moonPic(i),'orbiter '+(i===v?'marked':''),moonName(i))).join('')+'</div></div><div class="mapkey">'+entries+'</div><div class="viewbar">'+group([l('Illustration','توضيحي'),l('Distances','المسافات')],'real',+book.scaled)+'<div>'+btn('smaller',icon('minus'),'',l('Zoom out','تصغير'))+btn('fit',number(factor,2)+'×','',l('Fit orbits','عرض المدارات'))+btn('larger',icon('plus'),'',l('Zoom in','تكبير'))+'</div></div><p class="legend">'+(book.scaled?l('Proportional orbit radii · bodies enlarged independently','أنصاف مدارات متناسبة · أحجام الأجرام مكبّرة بنسب مختلفة'):l('Spacing and sizes adjusted · circular model, simulated positions','المسافات والأحجام توضيحية · مدارات دائرية ومواقع افتراضية'))+'</p></section><aside><small><em></em>'+l('Moon atlas','أطلس الأقمار')+' / '+name(host)+'</small><div class="moonTitle"><h1>'+moonName(v)+'</h1>'+btn('lens',moonPic(v)+icon('plus'),'lens',l('Inspect surface','تفاصيل السطح'))+'</div><dl>'+rows.map(([k,val])=>'<div><dt>'+k+'</dt><dd>'+val+'</dd></div>').join('')+'</dl><div class="timepair">'+btn('lunarPlay',icon(speed?'pause':'tour')+(speed?l('Pause','إيقاف'):l('Play','تشغيل')))+btn('lunarLap',l('+ One orbit','أضف دورة'))+'</div>'+btn('/moon-compare',icon('compare')+l('Compare moons','قارن الأقمار'),'primary')+btn('/phases',icon('moons')+l('Moon phases','أطوار القمر'),'phaseLink')+discoverLink()+btn('/sources',l('Data sources','مصادر البيانات'),'subtle')+'</aside></main>'
}
function attachAtlas(){
 const box=$('.universe')
 const buttons=Array.from(box.querySelectorAll<HTMLElement>('.orbiter'))
 const host=moons[book.selected].host
 const play=$('[data-act=lunarPlay]')
 let running=!!speed,seen=NaN
 frame=()=>{
 if(running!==!!speed){
 running=!!speed;play.innerHTML=icon(speed?'pause':'tour')+(speed?l('Pause','إيقاف'):l('Play','تشغيل'))
 }
 if(seen===days)return
 seen=days
 const locations=buttons.map((el,j)=>{
 const i=host===3?0:j+1,a=phase(i,days),r=orbitRadius(i,book.scaled)
 return [r*Math.cos(a),r*Math.sin(a)]
 })
 const [sx,sy]=locations[host===3?0:book.selected-1]
 box.style.transform='translate('+(-sx*(factor-1)*49)+'%,'+(-sy*(factor-1)*49)+'%) scale('+factor+')'
 buttons.forEach((el,j)=>{
 const [x,y]=locations[j]
 el.style.left=(50+50*x)+'%';el.style.top=(50+50*y)+'%'
 })
 }
}
function lens(){
 const i=book.selected
 const notes=[['Dark plains and pale crater rims','سهول داكنة وحواف فوهات فاتحة'],['Orange volcanic plains and dark pits','سهول بركانية برتقالية وحفر داكنة'],['Fractures crossing an icy surface','شقوق تتقاطع على سطح جليدي'],['Grooves across contrasting terrain','أخاديد في تضاريس متباينة'],['A dense field of impact craters','سطح تملؤه فوهات الاصطدام']]
 dialog.innerHTML=btn('close',icon('close'),'',l('Close','إغلاق'))+'<h2>'+moonName(i)+'</h2><div class="magnified">'+moonPic(i)+'</div><p>'+notes[i][+ar]+'</p><small>'+l('Artistic detail · enlarged','تفاصيل فنية مكبّرة')+'</small>'
 dialog.showModal()
}
function moonCompare(){
 const ids=[book.selected,book.peer],max=Math.max(...ids.map(i=>moons[i].diameter))
 const [a,b]=ids.map(i=>moons[i].diameter)
 return '<article class="lunarPair">'+moonBack()+'<div class="heading"><h1>'+l('Compare moons','مقارنة الأقمار')+'</h1>'+group([l('km','كم'),l('mi','ميل')],'unit',+miles)+'</div><p>'+l('Mean diameters · one shared scale','متوسط الأقطار · مقياس موحّد')+'</p><div class="pair">'+ids.map((i,j)=>'<div><select aria-label="'+(j?l('Second moon','القمر الثاني'):l('First moon','القمر الأول'))+'">'+moons.map((m,k)=>'<option value="'+k+'" '+(k===i?'selected':'')+'>'+moonName(k)+'</option>').join('')+'</select><div class="well"><div style="width:'+size(moons[i].diameter,max,100)+'%">'+moonPic(i)+'</div></div><strong>'+lunarLength(moons[i].diameter)+'</strong></div>').join('')+'</div><div class="moonRatio"><span>'+moonName(ids[0])+' / '+moonName(ids[1])+'</span><strong dir="ltr">'+number(a/b,3)+'×</strong></div><p>'+l('Diameter difference','فرق القطر')+' · '+lunarLength(Math.abs(a-b))+'</p><table><tbody>'+[l('Host','الكوكب'),l('Orbital radius','نصف قطر المدار'),l('Period in days','الدورة بالأيام')].map((k,j)=>'<tr><th>'+k+'</th>'+ids.map(i=>'<td>'+[name(moons[i].host),lengthText(moons[i].distance),number(moons[i].days,3)][j]+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+discoverLink()+'</article>'
}
function attachMoonCompare(){
 const selectors=document.querySelectorAll<HTMLSelectElement>('.lunarPair select')
 selectors.forEach((el,j)=>el.onchange=()=>{if(j)book.peer=+el.value;else book.selected=+el.value;render();document.querySelectorAll<HTMLSelectElement>('.lunarPair select')[j].focus()})
}
function discovery(){
 const done=book.done,count=questions.length,q=questions[done]
 const prompts=[['Which moon is larger?','أي القمرين أكبر قطرًا؟'],['Which orbits Jupiter faster?','أيّهما يكمل دورته حول المشتري أسرع؟'],['Which orbits farther from Jupiter?','أيّهما أبعد عن المشتري؟'],['Which has the wider diameter?','أي القمرين قطره أكبر؟'],['Which takes longer to complete an orbit?','أيّهما يستغرق وقتًا أطول لإكمال دورة؟']]
 const val=(i:number)=>q.key==='days'?number(moons[i].days,3)+l(' days',' يوم'):lunarLength(moons[i][q.key])
 const ok=q&&choice===correct(done)
 let html='<article class="discovery">'+moonBack()+'<div class="trailhead"><small>'+l('Discovery trail','مسار الاكتشاف')+'</small><b>'+number(done)+' / '+number(count)+'</b></div><progress max="'+count+'" value="'+done+'"></progress>'
 if(q){
 html+='<h1>'+prompts[done][+ar]+'</h1><div class="answers">'+[q.a,q.b].map(i=>btn('guess'+i,moonPic(i)+'<b>'+moonName(i)+'</b>',choice===i?(ok?'yes':'no'):'')).join('')+'</div><p>'+l('Artistic views · images are not to scale','صور فنية بأحجام توضيحية')+'</p><div role="status">'+(choice<0?'':(ok?l('Correct','إجابة صحيحة'):l('Try again','حاول مرة أخرى'))+' · '+[q.a,q.b].map(i=>moonName(i)+' '+val(i)).join(' / '))+'</div>'
 if(ok)html+=btn('record',done===count-1?l('View results','عرض النتيجة'):l('Save & continue','احفظ وتابع'),'primary')
 }else{
 html+='<h1>'+l('Trail complete','أكملت مسار الاكتشاف')+'</h1><p>'+l('Five comparisons solved. Review each answer below.','حللت المقارنات الخمس. راجع الإجابات أدناه.')+'</p><ol>'+questions.map((item,j)=>{const i=correct(j);return '<li>'+moonPic(i)+'<div>'+prompts[j][+ar]+'<strong>'+moonName(i)+' · '+(item.key==='days'?number(moons[i].days,3)+l(' days',' يوم'):lunarLength(moons[i][item.key]))+'</strong></div></li>'}).join('')+'</ol>'+btn('/moons',l('Return to atlas','العودة إلى الأطلس'),'primary')
 }
 return html+(book.done||choice>=0?btn('restartTrail',l('Reset trail','تصفير المسار'),'secondary'):'')+'</article>'
}
