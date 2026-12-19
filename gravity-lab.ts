import {bodies as B,references} from './domain.ts'
import {random} from './art.ts'
import {worlds,duration,flight,initial,position,restore,step,type Jump} from './gravity-model.ts'
import './gravity-lab.css'

const key='orbit-gravity-v1'
let draft:Jump|undefined
let snapshot:string|null=null
export function resetGravity(){
 draft=undefined
 snapshot=null
 try{localStorage.removeItem(key)}catch{}
}
type Context={root:HTMLElement;ar:boolean;motion:boolean;reference:number;thumb:(i:number)=>string}
export function mount({root,ar,motion,reference,thumb}:Context){
 const t=(en:string,arabic:string)=>ar?arabic:en
 const name=(i:number)=>ar?B[i].ar:B[i].en
 const fmt=new Intl.NumberFormat(ar?'ar-EG':'en-US',{maximumFractionDigits:3})
 const n=(v:number)=>fmt.format(Math.abs(v)<1e-10?0:v)
 const peak=(v:number)=>v.toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:4})
 const get=<T extends HTMLElement=HTMLElement>(q:string)=>root.querySelector<T>(q)!
 const m=t('m','م'),s=t('s','ث'),ms=t('m/s','م/ث')
 let blocked=false,running=false,conflict=false
 function read(){
  try{return localStorage.getItem(key)}catch{blocked=true;return null}
 }
 const raw=read()
 if(!draft||reference){
  snapshot=raw
  draft=restore(raw)||initial(reference)
 }else conflict=raw!==snapshot
 const j=draft
 const ids=()=>[j.first,j.second]
 const finished=()=>j.elapsed===duration(j)
 const rng=random(495)
 const stars=Array.from({length:80},()=>`<circle cx="${rng()*260}" cy="${rng()*265}" r="${rng()+.35}" fill="#d3edff" opacity="${rng()*.6+.18}"/>`).join('')
 const track=(k:number)=>`<div class="gj-track">
  <label><span></span><select id="gj-world-${k}" aria-label="${k?t('Second world','العالم الثاني'):t('First world','العالم الأول')}"></select></label>
  <div class="gj-sky">
   <svg viewBox="0 0 260 300" preserveAspectRatio="none" aria-hidden="true">
    ${stars}
    <path fill="currentColor" opacity=".19" d="M0 252L21 227 62 254 84 249 126 267 155 264 199 233 221 238 260 212V300H0Z"/>
    <path fill="currentColor" opacity=".42" d="M0 238L42 253 66 244 88 259 135 265 172 251 214 269 260 241V300H0Z"/>
    <path fill="#09131b" d="M0 251L45 263 128 270 200 267 260 253V300H0Z"/>
   </svg>
   <div class="gj-scale"></div><div class="gj-path"><span class="gj-high" hidden></span><i></i><b></b></div>
  </div>
  <div class="gj-now"></div>
  <dl></dl>
 </div>`
 root.className='gj'
 root.id='gravity-lab'
 root.innerHTML=`<button class="gj-back" data-act="/lab">${t('← Time lab','مختبر الزمن →')}</button>
 <h1>${t('Gravity jump','قفزة الجاذبية')}</h1>
 <div class="gj-grid">
 <div class="gj-tracks">${track(0)}${track(1)}</div>
 <section class="gj-panel">
  <label for="gj-speed">${t('Same launch speed','سرعة انطلاق موحّدة')} <bdi></bdi></label>
  <input id="gj-speed" type="range" min="1" max="10" step=".5" dir="ltr">
  <fieldset><legend>${t('Which jump reaches higher?','أين تصل القفزة إلى ارتفاع أكبر؟')}</legend>
   <div class="gj-row"><button data-guess="0"></button><button data-guess="1"></button></div>
  </fieldset>
  <div class="gj-info"><span></span><bdi></bdi></div>
  <div class="gj-row"><button class="primary" id="gj-play"></button><button id="gj-step">${t('Step +5%','خطوة ٥٪')}</button><button id="gj-end">${t('Finish','للنهاية')}</button></div>
  <div id="gravity-result" role="status" tabindex="-1"></div>
  <div class="gj-row gj-tools"><button id="gj-reset">${t('Try again','أعد التجربة')}</button><button id="gj-save">${t('Save jump','احفظ القفزة')}</button></div>
  <div id="gj-status" role="status"></div>
  <div id="gj-conflict" hidden><button id="gj-load">${t('Open latest','افتح الأحدث')}</button><button id="gj-replace">${t('Replace saved','استبدل المحفوظ')}</button></div>
 </section>
 </div>
 <p>${t('One height scale and clock. Signed velocity is positive upward. The virtual probes stop on landing.','مقياس ارتفاع وساعة مشتركان. السرعة موجبة صعودًا وسالبة هبوطًا. يتوقف المسباران عند الهبوط.')}</p>
 <details><summary>${t('Model and data','النموذج والبيانات')}</summary>
 <p>${t('A vertical launch on four rocky planets. Constant equatorial gravity, no drag or rotation. Time is simulated. Max height and flight time follow','انطلاق رأسي على أربعة كواكب صخرية بجاذبية استوائية ثابتة، مع إهمال مقاومة الهواء والدوران. الزمن محاكَى. الارتفاع الأقصى وزمن العودة حسب المعادلتين')} <bdi dir="ltr">h = v² / (2g) · T = 2v / g</bdi></p>
 <a target="_blank" rel="noopener" href="${references[0]}">NASA / JPL · ${t('Equatorial gravity','الجاذبية الاستوائية')} ↗</a></details>`
 const tracks=Array.from(root.querySelectorAll('.gj-track')).map(el=>({
  select:el.querySelector('select')!,image:el.querySelector('label span')!,
  path:el.querySelector<HTMLElement>('.gj-path')!,scale:el.querySelector('.gj-scale')!,
  now:el.querySelector('.gj-now')!,summary:el.querySelector('dl')!
 }))
 const speed=get<HTMLInputElement>('#gj-speed')
 const choices=Array.from(root.querySelectorAll<HTMLButtonElement>('[data-guess]'))
 const result=get('#gravity-result'),message=get('#gj-status')
 const play=get<HTMLButtonElement>('#gj-play'),manual=get<HTMLButtonElement>('#gj-step'),end=get<HTMLButtonElement>('#gj-end')
 const time=get('.gj-info bdi')
 let scale=1
 function showMessage(text=''){
  get('#gj-conflict').hidden=!conflict
  message.textContent=blocked?t('Temporary session. Storage unavailable.','التخزين غير متاح. الجلسة مؤقتة.'):conflict?t('Saved jump changed in another tab.','تغيّرت القفزة المحفوظة في تبويب آخر.'):text
 }
 function draw(){
  time.textContent=n(j.elapsed)+' '+s
  tracks.forEach((lane,k)=>{
   const pos=position(k?j.second:j.first,j.speed,j.elapsed)
   lane.path.style.setProperty('--height',100*pos.height/scale+'%')
   const status=t('Landed','هبط')
   lane.now.textContent=n(pos.height)+' '+m+'  ·  '+(pos.landed?status+' ('+n(0)+' '+ms+')':'\u2066'+n(pos.velocity)+'\u2069 '+ms)
  })
 }
 function update(){
  const done=finished(),locked=j.elapsed>0||running
  const flights=ids().map(i=>flight(i,j.speed))
  const max=Math.max(...flights.map(f=>f.peak))
  scale=Math.ceil(max*10)/10
  speed.value=String(j.speed)
  speed.disabled=locked
  get('.gj-panel label bdi').textContent=n(j.speed)+' '+ms
  speed.setAttribute('aria-valuetext',n(j.speed)+' '+ms)
  tracks.forEach(({select,summary,scale:marks},k)=>{
   const i=ids()[k],f=flights[k]
   const marker=tracks[k].path.querySelector<HTMLElement>('.gj-high')!
   marker.hidden=j.elapsed<f.apex
   marker.style.height=100*f.peak/scale+'%'
   marker.textContent=j.elapsed>=f.returnTime?peak(f.peak)+' '+m:''
   select.disabled=choices[k].disabled=locked
   choices[k].textContent=name(i)
   choices[k].setAttribute('aria-pressed',String(i===j.guess))
   marks.innerHTML=[1,.5,0].map(r=>`<span>${n(r*scale)} ${m}</span>`).join('')
   const row=(key:string,value:string)=>`<div><dt>${key}</dt><dd>${value}</dd></div>`
   summary.innerHTML=row(t('Gravity','الجاذبية'),n(f.g)+' '+ms+'²')+
    row(t('Peak','القمة'),j.elapsed>=f.apex?peak(f.peak)+' '+m:'—')+
    row(t('Return','العودة'),j.elapsed>=f.returnTime?n(f.returnTime)+' '+s:'—')
  })
  play.disabled=manual.disabled=end.disabled=!j.guess||done
  play.textContent=done?t('Done','اكتمل'):running?t('Pause','أوقف'):!motion?t('Step 10%','خطوة ١٠٪'):j.elapsed?t('Resume','تابع'):t('Launch','أطلق')
  get('.gj-info span').textContent=done?t('Both landed','هبط المسباران'):!j.guess?t('Pick a world first','اختر عالمًا أولًا'):motion?t('Elapsed time','الزمن المنقضي'):t('Manual steps','خطوات يدوية')
  if(done){
   const best=flights[0].peak>flights[1].peak?j.first:j.second
   result.dataset.winner=B[best].slug
   result.textContent=(best===j.guess?t('Correct! ','صحيح! '):t('Compare the peaks. ','قارن القمّتين. '))+t('Gravity is weaker on '+name(best)+', so the probe travels higher and takes longer to return.','الجاذبية أضعف على '+name(best)+'، لذا يرتفع المسبار أكثر ويستغرق وقتًا أطول في العودة.')
  }else{delete result.dataset.winner;result.textContent=''}
  draw()
 }
 function setup(){
  tracks.forEach(({select,image},k)=>{
   const id=ids()[k]
   select.innerHTML=worlds.map(i=>`<option value="${i}" ${i===ids()[1-k]?'disabled':''}>${name(i)}</option>`).join('')
   select.value=String(id)
   image.innerHTML=thumb(id)
  })
  update()
 }
 function reset(){
  running=false
  j.guess=j.elapsed=0
  showMessage()
  setup()
 }
 tracks.forEach(({select},k)=>select.onchange=()=>{
  j[k?'second':'first']=Number(select.value)
  reset()
 })
 speed.oninput=()=>{j.speed=speed.valueAsNumber;j.guess=0;showMessage();update()}
 choices.forEach((button,k)=>button.onclick=()=>{j.guess=ids()[k];showMessage();update()})
 function move(dt:number){
  const previous=j.elapsed
  step(j,dt)
  if(finished()){
   running=false
   update()
   result.focus({preventScroll:true})
   result.scrollIntoView({block:'nearest',behavior:'instant'})
  }else if(!running||ids().some(i=>{
   const f=flight(i,j.speed)
   return [f.apex,f.returnTime].some(mark=>previous<mark&&j.elapsed>=mark)
  }))update()
  else draw()
 }
 play.onclick=()=>{
  showMessage()
  if(!motion)return move(duration(j)/10)
  running=!running
  update()
 }
 manual.onclick=()=>{running=false;showMessage();move(duration(j)/20)}
 end.onclick=()=>{running=false;showMessage();move(duration(j))}
 get('#gj-reset').onclick=()=>{reset();choices[0].focus()}
 function save(replace=false){
  running=false
  update()
  if(!replace&&read()!==snapshot){conflict=true;showMessage();return}
  try{
   const payload=JSON.stringify({v:1,...j})
   localStorage.setItem(key,payload)
   snapshot=payload
   blocked=conflict=false
  }catch{blocked=true}
  showMessage(t('Saved on this device.','حُفظت على هذا الجهاز.'))
 }
 get('#gj-save').onclick=()=>save()
 get('#gj-replace').onclick=()=>save(true)
 get('#gj-load').onclick=()=>{
  snapshot=read()
  const saved=restore(snapshot)
  running=conflict=false
  Object.assign(j,saved||initial())
  setup()
  showMessage(saved?t('Loaded.','فُتحت القفزة.'):t('No valid jump. Ready to start.','لا توجد قفزة صالحة. ابدأ من جديد.'))
 }
 function changed(e:StorageEvent){
  if(e.key!==key&&e.key!==null)return
  conflict=read()!==snapshot
  if(conflict){running=false;update()}
  showMessage()
 }
 window.addEventListener('storage',changed)
 setup()
 showMessage(raw&&!restore(raw)?t('Invalid save. Start a fresh jump.','الحفظ تالف. ابدأ قفزة جديدة.'):raw&&JSON.stringify({v:1,...j})===raw?t('Saved jump restored.','استُعيدت القفزة المحفوظة.'):'')
 return {tick(dt:number){if(running&&dt>0)move(dt);return running},close(){running=false;window.removeEventListener('storage',changed)}}
}
