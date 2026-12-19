import {bodies} from './domain.ts'
import {canvas,texture,random,sprite} from './art.ts'
import {planets,solarBody,solarPose,restoreSolar,nextEvent} from './solar-model.ts'
import './solar-day.css'

let state=restoreSolar(''),blocked=false
try{state=restoreSolar(localStorage.getItem('orbit-solar')||'')}catch{blocked=true}
export function saveSolar(){
 try{localStorage.setItem('orbit-solar',JSON.stringify(state));blocked=false}catch{blocked=true}
}
export function resetSolar(){state=restoreSolar('');saveSolar()}
window.addEventListener('pagehide',()=>{if(document.querySelector('.solar-day'))saveSolar()})

// Orthographic view looking down on the north side of the model's orbital plane.
const disks=new Map<number,string>()
function polar(i:number){
 if(!disks.has(i)){
 const d=360,c=canvas(d),ctx=c.getContext('2d')!,img=ctx.createImageData(d,d)
 const src=texture(i,1024).getContext('2d')!.getImageData(0,0,1024,512).data
 for(let j=0;j<d;j++)for(let k=0;k<d;k++){
 const x=(k+.5)/180-1,y=(j+.5)/180-1,r=Math.hypot(x,y)
 if(r>1)continue
 const u=Math.floor(1024*(.5+Math.atan2(x,y)/(2*Math.PI)))%1024
 const v=Math.floor(512*Math.asin(r)/Math.PI),p=(j*d+k)*4
 for(let a=0;a<3;a++)img.data[p+a]=src[4*(v*1024+u)+a]*(1.2-.38*r*r)
 img.data[p+3]=255
 }
 ctx.putImageData(img,0,0);disks.set(i,c.toDataURL())
 }
 return disks.get(i)!
}
const rng=random(917),stars=Array.from({length:220},()=>`<circle cx="${rng()*620-310}" cy="${rng()*620-310}" r="${.45+rng()**4*1.3}" fill="#c1ebff" opacity="${.3+rng()*.7}"/>`).join('')
let sun=''
function scene(solar:boolean){
 if(!sun)sun=sprite(0,128).toDataURL()
 const col=solar?'#ff935d':'#5bd7f5',key=solar?'sun':'stars'
 return `<svg viewBox="-160 -161 320 306" aria-hidden="true" class="sd-disc" id="sd-${key}">
 <defs><linearGradient id="dusk-${key}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ff9150" stop-opacity=".1"/><stop offset=".48" stop-color="#001829" stop-opacity=".05"/><stop offset=".53" stop-color="#000917" stop-opacity=".76"/><stop offset="1" stop-color="#000710" stop-opacity=".97"/></linearGradient></defs>
 <g class="sd-field">${stars}</g>
 <circle r="118" stroke="#294556"/>${Array.from({length:60},(_,j)=>`<path transform="rotate(${6*j})" d="M0 -118v${j%5?4:10}" stroke="${j%5?'#365365':'#7a9caf'}"/>`).join('')}
 <image class="sd-surface" x="-95" y="-95" width="190" height="190"/>
 <circle class="sd-shade" r="95" fill="url(#dusk-${key})" stroke="#456579"/>
 <path d="M0 -123V0" stroke="${col}" stroke-dasharray="4 5" stroke-width="2"/>
 ${solar?`<image x="-38" y="-175" width="76" height="76" href="${sun}" class="sd-sunlight"/>`:'<path d="M0 -155L4 -142L17 -138L4 -134L0 -121L-4 -134L-17 -138L-4 -142Z" fill="#b9f7ff" class="sd-star"/>'}
 <g class="sd-arm"><path d="M0 0V-101" stroke="#031221" stroke-width="6"/><path d="M0 0V-101" stroke="white" stroke-width="2.5"/><circle cy="-100" r="6" fill="#fff" stroke="#0c2737" stroke-width="2"/></g>
 <circle r="4" fill="white"/></svg>`
}

export function solarScreen(ar:boolean,motion:boolean){
 const t=(en:string,a:string)=>ar?a:en
 const num=(x:number,d=2)=>x.toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:d})
 const name=(id:number)=>bodies[id][ar?'ar':'en']
 const time=(v:number)=>{
 if(v>3)return num(v,3)+t(' days',' يوم')
 const n=Math.round(v*86400)
 return num(Math.floor(n/3600))+t(' h ',' س ')+num(Math.floor(n/60)%60)+t(' m ',' د ')+num(n%60)+t(' s',' ث')
 }
 const btn=(key:string,label:string)=>`<button data-sd="${key}">${label}</button>`
 const html=`<article class="solar-day">
 <div class="sd-head"><button class="back" data-act="/compare">${t('‹ Size comparison','› مقارنة الحجم')}</button>${btn('test',t('Visual challenge →','تحدٍّ بصري ←'))}</div>
 <h1>${t('Solar day & rotation','اليوم الشمسي والدوران')}</h1>
 <p>${t('Follow the white meridian. On the left it returns to a distant star. On the right it returns to the Sun at local noon.','اتبع خط الزوال الأبيض. يمينًا يعود إلى نجم بعيد، ويسارًا يعود إلى الشمس عند الظهر المحلي.')}</p>
 <div class="sd-switch">${planets.map(i=>btn(String(i),name(i))).join('')}</div>
 <div class="sd-views">${[false,true].map((s,i)=>`<section><h2>${s?t('Solar day','اليوم الشمسي'):t('Sidereal rotation','الدوران النجمي')}</h2><strong id="sd-period${i}"></strong>${scene(s)}<span id="sd-angle${i}"></span></section>`).join('')}</div>
 <div id="sd-detail">
 <span>${t('Magnified offset from noon','تكبير الانحراف عن الظهر')}</span>
 <div class="sd-lens" dir="ltr"><span>−2°</span><div><i></i></div><span>+2°</span></div>
 </div>
 <div class="sd-head"><b id="sd-time"></b><span id="sd-sign"></span></div>
 <input type="range" id="sd-seek" dir="ltr" min="0" max="1000000" step="1" aria-label="${t('Elapsed time since noon','الزمن المنقضي منذ الظهر')}">
 <div class="sd-actions">${btn('play','')}${btn('star',t('Next rotation','الدورة التالية'))}${btn('noon',t('Next noon','الظهر التالي'))}${btn('reset',t('Reset','للبداية'))}</div>
 <p class="sd-explain" id="sd-why"></p><p id="sd-error" role="status"></p>
 <details><summary>${t('Compare all three planets','قارن الكواكب الثلاثة')}</summary>
 <table><thead><tr><th>${t('Planet','الكوكب')}</th><th>${t('Spin','الدوران')}</th><th>${t('Noon to noon','بين ظهرين')}</th></tr></thead>
 <tbody>${planets.map(i=>`<tr><th scope="row">${name(i)}</th><td>${time(solarBody(i).sidereal)}${i===2?' ↻':''}</td><td>${time(solarBody(i).solar!)}</td></tr>`).join('')}</tbody></table></details>
 <details><summary>${t('How it works · sources','طريقة الحساب والمراجع')}</summary>
 <p>${t('Both views show the same instant from above the orbit. One frame holds the stars still, the other holds the Sun still. We subtract orbital revolutions per day from signed spin revolutions per day. The reciprocal of the absolute difference is the mean solar day. Equal rates would keep the Sun fixed.','يعرض المشهدان اللحظة نفسها من أعلى المدار. نثبّت النجوم في أحدهما والشمس في الآخر. نطرح معدل الحركة المدارية من معدل الدوران الموقّع. مقلوب مقدار الفرق هو طول اليوم الشمسي المتوسط. إذا تساوى المعدلان بقيت الشمس ثابتة.')}</p>
 <p>${t('Circular orbits, upright axes and constant rates. Venus spins clockwise. Times use Earth units. The independent timeline covers two of the longer cycles. Rounded data give approximate values, not observed noon times.','نفترض مدارات دائرية ومحاور عمودية وسرعات ثابتة. تدور الزهرة مع عقارب الساعة. نستخدم وحدات أرضية ومؤشرًا مستقلًا يمتد لدورتين من المدة الأطول. النتائج تقريبية ولا تتنبأ بموعد الظهر.')}</p>
 <a href="https://ssd.jpl.nasa.gov/planets/phys_par.html" target="_blank" rel="noopener">JPL ↗</a></details>
 <section class="sd-test" tabindex="-1"><h2>${t('On Venus, which alignment returns first?','على الزهرة، أيّ اصطفاف يتكرّر أولًا؟')}</h2>
 <div>${btn('pickStar','<span aria-hidden="true">✦</span>'+t('Distant star','النجم البعيد'))}${btn('pickSun','<span aria-hidden="true">☀</span>'+t('Local noon','الظهر المحلي'))}</div>
 <p role="status" id="sd-answer"></p></section></article>`


 function attach(){
 const root=document.querySelector<HTMLElement>('.solar-day')!
 const el=(q:string)=>root.querySelector<HTMLElement>(q)!
 const button=(k:string)=>root.querySelector<HTMLButtonElement>('[data-sd="'+k+'"]')!
 const slider=root.querySelector<HTMLInputElement>('#sd-seek')!
 let active=false,lastBody=0
 function draw(){
 const {id,time:v}=state,{sidereal,solar,span}=solarBody(id),pose=solarPose(id,v)
 if(lastBody!==id){
 root.querySelectorAll('.sd-surface').forEach(f=>f.setAttribute('href',polar(id)))
 planets.forEach(i=>button(String(i)).setAttribute('aria-pressed',String(i===id)))
 el('#sd-period0').textContent=time(sidereal)
 el('#sd-period1').textContent=solar===null?'—':time(solar)
 el('#sd-sign').textContent=bodies[id].rotation<0?t('↻ Retrograde','↻ دوران عكسي'):t('↺ Prograde','↺ دوران مباشر')
 el('#sd-why').textContent=id===3?t('Earth moves along its orbit during a spin. The meridian needs about 3 min 56 s more to face the Sun again.','تتقدّم الأرض في مدارها أثناء دورانها. يحتاج خط الزوال إلى نحو ٣ دقائق و٥٦ ثانية إضافية ليواجه الشمس من جديد.'):id===1?t('Mercury rotates slowly. About three spins and two orbits pass between successive noons.','يدور عطارد ببطء. بين ظهرين متتاليين يدور حول نفسه نحو ثلاث مرات ويكمل مدارين حول الشمس.'):t('Venus spins opposite to its orbital motion. The Sun returns before one full spin.','تدور الزهرة عكس حركتها المدارية. تعود الشمس إلى خط الزوال قبل اكتمال دورة نجمية واحدة.')
 lastBody=id
 }
 function rotate(q:string,degrees:number){el(q).setAttribute('transform','rotate('+degrees+')')}
 rotate('#sd-stars .sd-shade',-pose.orbit)
 rotate('#sd-sun .sd-field',pose.orbit)
 ;[pose.stars,pose.sun].forEach((a,i)=>{
 const prefix=i?'#sd-sun ':'#sd-stars '
 rotate(prefix+'.sd-arm',-a);rotate(prefix+'.sd-surface',-a)
 el('#sd-angle'+i).textContent=Math.abs(a)<1e-7?(i?t('Local noon','الظهر المحلي'):t('Star aligned','محاذاة النجم')):t('Offset ','انحراف ')+(Math.abs(a)<.01?'< '+num(.01):num(Math.abs(a)))+'°'
 })
 const detail=el('#sd-detail')
 const zoom=id===3&&Math.abs(pose.sun)<=2
 const extent=zoom?2:180
 detail.querySelector('span')!.textContent=zoom?t('Magnified offset from noon','تكبير الانحراف عن الظهر'):t('Meridian offset from noon','انحراف خط الزوال عن الظهر')
 el('.sd-lens span:first-child').textContent='+'+num(extent)+'°'
 el('.sd-lens span:last-child').textContent='−'+num(extent)+'°'
 el('.sd-lens i').style.left=(50-50*pose.sun/extent)+'%'
 el('#sd-time').textContent=t('Elapsed · ','المنقضي · ')+time(v)
 slider.value=String(Math.round(v/span*1e6))
 slider.setAttribute('aria-valuetext',[time(v),el('#sd-angle0').textContent,el('#sd-angle1').textContent].join(' · '))
 button('star').disabled=nextEvent(v,sidereal,span)===null
 button('noon').disabled=nextEvent(v,solar,span)===null
 button('play').textContent=v>=span?t('Restart','للبداية'):!motion?t('Step ⅛ spin','ثُمن دورة'):active?t('Pause','إيقاف'):t('Play','تشغيل')
 el('#sd-error').textContent=blocked?t('Storage unavailable · this visit only','التخزين غير متاح · لهذه الزيارة فقط'):v>=span?t('End of timeline. Reset to repeat.','نهاية الفترة. عُد إلى البداية للتكرار.'):''
 }
 function seek(v:number){
 active=false;state.time=v;saveSolar();draw()
 }
 slider.oninput=()=>seek(solarBody(state.id).span*(+slider.value/1e6))
 root.onclick=e=>{
 const k=(e.target as Element).closest<HTMLButtonElement>('[data-sd]')?.dataset.sd
 if(!k)return
 const {sidereal,solar,span}=solarBody(state.id)
 if(planets.includes(+k)){if(state.id!==+k){state.id=+k;seek(0)};return}
 if(k==='reset')seek(0)
 if(k==='play'){
 if(state.time>=span)seek(0)
 else if(!motion)seek(Math.min(span,state.time+sidereal/8))
 else {active=!active;saveSolar();draw()}
 }
 if(k==='star'||k==='noon'){
 const value=nextEvent(state.time,k==='star'?sidereal:solar,span)
 if(value!==null)seek(value)
 }
 if(k==='test'){active=false;saveSolar();draw();el('.sd-test').focus();el('.sd-test').scrollIntoView({block:'center'})}
 if(k.startsWith('pick')){
 const venus=solarBody(2),first=Math.min(venus.sidereal,venus.solar!)
 const ok=(k==='pickSun')===(first===venus.solar)
 state.id=2;seek(first)
 el('#sd-answer').textContent=(ok?t('Correct. ','صحيح. '):t('Try again. ','حاول مجددًا. '))+t('Noon returns after ','يعود الظهر بعد ')+time(first)+t(' because the reverse spin and orbital motion add up in the solar view. The diagrams now show that instant.',' لأن أثر الدوران العكسي والحركة المدارية يتضافران في المشهد الشمسي. يعرض الرسمان هذه اللحظة.')
 button('pickSun').classList.toggle('sd-right',ok)
 button('pickStar').classList.toggle('sd-wrong',!ok)
 }
 }
 draw()
 return (dt:number)=>{
 if(!active)return
 const {span}=solarBody(state.id)
 state.time=Math.min(span,state.time+dt*span/24)
 if(state.time>=span){active=false;saveSolar()}
 draw()
 return active
 }
 }
 return {html,attach}
}


