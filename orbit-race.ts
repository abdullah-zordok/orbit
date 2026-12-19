import {bodies as B} from './domain.ts'
import {random} from './art.ts'
import {limit,parseDays,rate,restoreRace,score,winner,type Setup} from './orbit-race-model.ts'
import './orbit-race.css'

const key='orbit-race-v1'
let session:{setup:Setup;elapsed:number;pick:number}|undefined
let temporary=false
export function resetRace(){
 session=undefined
 try{localStorage.removeItem(key)}catch{}
}
type Context={root:HTMLElement;ar:boolean;motion:boolean;reference:number;thumb:(i:number)=>string}
export function mount({root,ar,motion,reference,thumb}:Context){
 const t=(en:string,arabic:string)=>ar?arabic:en
 const name=(i:number)=>ar?B[i].ar:B[i].en
 const fmt=new Intl.NumberFormat(ar?'ar-EG':'en-US',{maximumFractionDigits:2})
 const n=(v:number)=>fmt.format(v)
 const get=<T extends HTMLElement=HTMLElement>(q:string)=>root.querySelector<T>(q)!
 if(!session||reference){
  let raw=''
  try{raw=localStorage.getItem(key)||''}catch{temporary=true}
  const previous=session?JSON.stringify({v:1,...session.setup}):raw
  session={setup:restoreRace(previous,reference),elapsed:0,pick:-1}
 }
 const state=session
 const config=state.setup
 const pair=()=>[config.first,config.second]
 let running=false
 const stars=random(827)
 const sky=Array.from({length:140},()=>`<circle cx="${stars()*640}" cy="${stars()*360}" r="${stars()+.25}" opacity="${stars()*.65+.1}"/>`).join('')
 const lane=(j:number)=>`<section class="race-lane">
 <select id="race-${j}" aria-label="${j?t('Second planet','الكوكب الثاني'):t('First planet','الكوكب الأول')}"></select>
 <div class="race-track" aria-hidden="true">
  <svg viewBox="-130 -130 260 260">
   <circle r="106" stroke="#294153" stroke-width="2"/>
   <circle r="93" pathLength="60" stroke-dasharray=".02 .98" stroke-width="2" opacity=".65"/>
   <path d="M0 -116V-96M0 96V108M-108 0H-96M96 0H108"/>
   <circle class="race-arc" r="106" transform="rotate(-90)" pathLength="1" stroke-width="4"/>
  </svg>
  <div class="race-sun">${thumb(0)}</div><div class="race-dot"></div>
 </div>
 <div class="race-count">${t('Full laps','دورات كاملة')} <strong></strong></div>
 <div class="race-part"></div>
 </section>`
 root.className='race'
 root.innerHTML=`<button class="race-back" data-act="/lab">${t('← Time lab','مختبر الزمن →')}</button>
 <h1>${t('Orbit race','سباق المدارات')}</h1>
 <div class="race-layout">
 <div class="race-sky">
 <svg viewBox="0 0 640 360" aria-hidden="true">${sky}</svg>
 ${lane(0)}${lane(1)}
 </div>
 <section class="race-console">
 <label for="race-days">${t('Duration in Earth days','المدة بالأيام الأرضية')}</label>
 <input id="race-days" dir="ltr" inputmode="decimal" maxlength="14" aria-describedby="race-error">
 <div id="race-error" role="alert"></div>
 <fieldset><legend>${t('Who finishes more full laps?','من يكمل دورات أكثر؟')}</legend>
 <div class="race-picks">${[0,1,2].map(j=>`<button data-pick="${j}"></button>`).join('')}</div></fieldset>
 <div class="race-time"><span></span><bdi dir="ltr"><b></b> / <b></b></bdi></div>
 <progress id="race-time" aria-label="${t('Elapsed days','الأيام المنقضية')}"></progress>
 <div class="race-actions">
 <button class="primary" id="race-play"></button>
 <button id="race-step" dir="ltr">+5%</button>
 <button id="race-end">${t('Finish','للنهاية')}</button>
 </div>
 <div role="status" id="race-result" tabindex="-1"></div>
 <div class="race-bottom"><span></span><button id="race-reset">${t('Reset','أعد التجربة')}</button></div>
 <small id="race-warning" role="status"></small>
 </section></div>
 <p class="race-note">${t('Both clocks start together. The circles show progress around each orbit. Sizes and distances are illustrative. A lap counts only after a full revolution.','يبدأ الكوكبان معًا. تبيّن الدائرتان التقدم في كل مدار. الأحجام والمسافات توضيحية. لا تُحتسب الدورة إلا بعد اكتمالها.')}</p>`
 const input=get<HTMLInputElement>('#race-days')
 const play=get<HTMLButtonElement>('#race-play'),step=get<HTMLButtonElement>('#race-step'),finish=get<HTMLButtonElement>('#race-end')
 const choices=Array.from(root.querySelectorAll<HTMLButtonElement>('[data-pick]'))
 const result=get('#race-result'),progress=get<HTMLProgressElement>('#race-time')
 const time=get('.race-time b:first-child'),total=get('.race-time b:last-child')
 const lanes=Array.from(root.querySelectorAll('.race-lane')).map(el=>({
  select:el.querySelector('select')!,arc:el.querySelector('svg .race-arc')!,
  dot:el.querySelector<HTMLElement>('.race-dot')!,count:el.querySelector('strong')!,part:el.querySelector<HTMLElement>('.race-part')!
 }))
 const done=()=>state.elapsed===config.days
 const value=()=>parseDays(input.value)
 input.value=String(config.days)
 function persist(){
  try{localStorage.setItem(key,JSON.stringify({v:1,...config}));temporary=false}catch{temporary=true}
  get('#race-warning').textContent=temporary?t('Storage unavailable. Settings last until reload.','التخزين غير متاح. تبقى الإعدادات حتى التحديث.'):''
 }
 function draw(){
  progress.value=state.elapsed
  time.textContent=n(state.elapsed)
  lanes.forEach(({arc,dot,count,part},j)=>{
   const {whole,fraction}=score(j?config.second:config.first,state.elapsed)
   const a=fraction*2*Math.PI
   dot.style.left=50+Math.sin(a)*106/2.6+'%'
   dot.style.top=50-Math.cos(a)*106/2.6+'%'
   arc.setAttribute('stroke-dasharray',fraction+' 1')
   count.textContent=n(whole)
   const pct=fraction*100
   const label=pct>99.99?'>'+n(99.99):pct>0&&pct<.01?'<'+n(.01):n(pct)
   part.textContent=t('Current lap · ','الدورة الحالية · ')+'\u2066'+label+'%\u2069'
  })
 }
 function reveal(){
  const best=winner(config)
  const verdict=best===state.pick?t('Correct!','صحيح!'):t('Check the totals.','قارن عدد الدورات.')
  const leader=best?t(name(best)+' wins.', 'الفائز هو '+name(best)+'.'):t('A tie in full laps.','تعادل في الدورات الكاملة.')
  result.innerHTML=`<strong>${verdict} ${leader}</strong>
   <small>${t('Days ÷ orbital period, rounded down','نقسم الأيام على مدة الدورة ونأخذ الجزء الصحيح')}</small>`+
   pair().map(i=>`<div>${name(i)} <bdi dir="ltr"><span>${n(config.days)}</span> ÷ <span>${n(B[i].days)}</span> → <b>${n(score(i,config.days).whole)}</b></bdi></div>`).join('')
  result.dataset.winner=best?B[best].slug:'tie'
 }
 function update(){
  progress.max=config.days
  total.textContent=n(config.days)
  const locked=state.elapsed>0||running
  input.disabled=locked
  lanes.forEach(({select})=>select.disabled=locked)
  const valid=value()!==null
  input.setAttribute('aria-invalid',String(!valid))
  get('#race-error').textContent=valid?'':t('Enter 1 to 59800 days, up to two decimal places.','أدخل مدة من ١ إلى '+n(limit)+' يومًا بمنزلتين عشريتين كحد أقصى.')
  choices.forEach((button,j)=>{
   const i=pair()[j]??0
   button.disabled=locked
   button.textContent=i?name(i):t('Tie','تعادل')
   button.setAttribute('aria-pressed',String(i===state.pick))
  })
  const disabled=!valid||state.pick<0||done()
  play.disabled=step.disabled=finish.disabled=disabled
  play.textContent=done()?t('Done','اكتمل'):running?t('Pause','إيقاف مؤقت'):!motion?t('Step 10%','خطوة ١٠٪'):state.elapsed?t('Resume','متابعة'):t('Start','ابدأ')
  get('.race-time span').textContent=done()?t('Finished','انتهى السباق'):state.pick<0?t('Pick an answer','اختر إجابة'):running?t('Running','جارٍ'):t('Elapsed days','أيام منقضية')
  get('.race-bottom span').textContent=motion?t('Playback · ','العرض · ')+n(rate(config))+t(' days/s',' يوم/ث'):t('Manual steps','خطوات يدوية')
  if(done())reveal()
  else{result.textContent='';delete result.dataset.winner}
  draw()
 }
 function paintLanes(){
  lanes.forEach(({select,dot},j)=>{
   const ids=pair()
   select.innerHTML=B.slice(1).map((b,k)=>`<option value="${k+1}" ${ids[1-j]===k+1?'disabled':''}>${name(k+1)}</option>`).join('')
   select.value=String(ids[j])
   dot.innerHTML=thumb(ids[j])
  })
 }
 function restart(){
  state.elapsed=0
  state.pick=-1
  running=false
  paintLanes()
  update()
 }
 lanes.forEach(({select},j)=>select.onchange=()=>{
  config[j?'second':'first']=Number(select.value)
  persist()
  restart()
 })
 input.oninput=()=>{
  const days=value()
  if(days!==null){config.days=days;persist()}
  state.pick=-1
  update()
 }
 choices.forEach((button,j)=>button.onclick=()=>{state.pick=pair()[j]??0;update()})
 function advance(amount:number){
  const next=state.elapsed+amount
  state.elapsed=next>=config.days-Number.EPSILON*config.days*8?config.days:next
  if(done()){
   running=false
   update()
   result.focus({preventScroll:true})
   result.scrollIntoView({block:'nearest',behavior:'instant'})
  }else if(running)draw()
  else update()
 }
 play.onclick=()=>{
  if(!motion)return advance(config.days/10)
  running=!running
  update()
 }
 step.onclick=()=>{running=false;advance(config.days/20)}
 finish.onclick=()=>{running=false;advance(config.days)}
 get('#race-reset').onclick=()=>{input.value=String(config.days);restart();choices[0].focus({preventScroll:true})}
 paintLanes()
 persist()
 update()
 return {tick(dt:number){
  if(running)advance(rate(config)*dt)
  return running
 },close(){running=false}}
}
