import {bodies as B,journey} from './domain.ts'
import {playbackSeconds,options,yearClue,move,measureYear,parseGuess,planets,type Attempt} from './prediction-model.ts'
import {rows,write,problem,commit} from './prediction-store.ts'
import './prediction.css'

type Context={ar:boolean;motion:boolean;id:number;page:string;root:HTMLElement;thumb:(id:number)=>string;go:(path:string)=>void}
export function mount({ar,motion,id,page,root,thumb,go}:Context){
 const t=(en:string,arabic:string)=>ar?arabic:en
 const name=(i:number)=>ar?B[i].ar:B[i].en
 const fmt=new Intl.NumberFormat(ar?'ar-EG':'en-US',{maximumFractionDigits:2})
 const n=(v:number)=>fmt.format(v)
 const guessText=(v:number)=>v.toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:6})
 const percent=(v:number)=>v<1&&v>=.99995?t('Over 99.99%','أكثر من ٩٩٫٩٩٪'):n(v*100)+'%'
 const total=(v:number)=>{
  const nearest=Math.round(v)
  if(v===nearest||Math.abs(v-nearest)>.005)return n(v)
  const precise=guessText(v)
  return precise!==n(nearest)?precise:
   (v<nearest?t('Just under ','أقل قليلًا من '):t('Just over ','أكثر قليلًا من '))+n(nearest)
 }
 const small=(v:number)=>v>0&&v<.01?t('under 0.01','أقل من ٠٫٠١'):n(v)
 const get=<T extends HTMLElement=HTMLElement>(s:string)=>root.querySelector<T>(s)!
 const btn=(key:string,text:string,cls='')=>`<button type="button" class="${cls}" data-p="${key}">${text}</button>`
 const link=(path:string,label:string)=>`<button data-act="/${path}">${label}</button>`
 const params=new URLSearchParams(location.search)
 let attempt=rows.find(r=>r.id===params.get('attempt'))
 let planet=attempt?.planet??(id||4)
 let running=false,lastSave=0
 const signal=new AbortController()
 const notice=()=>problem==='conflict'?t('Changed in another tab. This copy is temporary. Reload to see the saved version.','تغيّر السجل في تبويب آخر. هذه النسخة مؤقتة. أعد التحميل لعرض النسخة المحفوظة.'):
 problem==='damaged'?t('Unreadable log preserved. Temporary session.','تعذر قراءة السجل. احتفظنا به وهذه الجلسة مؤقتة.'):
 problem?t('Storage unavailable. Temporary session only.','تعذر الحفظ. هذه الجلسة مؤقتة فقط.'):''
 function warning(){
  const el=get('#pr-alert')
  if(el)el.textContent=notice()
 }
 function shell(content:string){
  root.innerHTML=`<div class="pr-nav">${link('lab',t('Time lab','مختبر الزمن'))}${page==='orbit-journal'?'':link('orbit-journal',t('Journal','السجل'))}${page==='year-challenge'?link('predict',t('Predict','توقّع')):link('year-challenge',t('Year challenge','تحدّي السنة'))}</div><p role="status" id="pr-alert"></p>${content}`
  warning()
 }
 const model=t('Circular orbits at constant speeds. Sizes and spacing are illustrative. The clock here is independent of the map.','مدارات دائرية بسرعات ثابتة. الأحجام والتباعد توضيحيان. هذه الساعة مستقلة عن الخريطة.')
 function stage(){
  const a=attempt,done=a?.progress===1
  const select=`<select id="pr-world" aria-label="${t('Planet','الكوكب')}">${planets.map(i=>`<option value="${i}" ${i===planet?'selected':''}>${name(i)}</option>`).join('')}</select>`
  const legend=`<div class="pr-key"><span>${name(planet)}</span><span>${t('Earth','الأرض')}</span></div>`
  const question=`<form><label for="pr-guess">${t('How many times will Earth orbit the Sun in one year on '+name(planet)+'?','كم دورة تقطع الأرض حول الشمس خلال سنة واحدة على '+name(planet)+'؟')}</label>
  <input id="pr-guess" dir="auto" inputmode="decimal" maxlength="12" placeholder="${t('Earth orbits','عدد الدورات')}" aria-describedby="pr-error" autocomplete="off">
  <p role="alert" id="pr-error"></p><button class="primary">${t('Lock prediction','ثبّت توقّعك')}</button></form>`
  const controls=`<div class="pr-times">${motion?btn('play',t('Play','تشغيل'),'primary'):''}${btn('step',t('+ 10%','خطوة ١٠٪'))}${btn('finish',t('Finish year','أكمل السنة'))}</div>`
  shell(`<div class="pr-title"><h1>${t('Predict a year','توقّع قبل القياس')}</h1>${a?btn('new',t('New attempt','محاولة جديدة')):select}</div>
  <div class="pr-layout"><section class="pr-sky">${legend}
   <div class="pr-system" aria-hidden="true" dir="ltr"><div class="pr-sun">${thumb(0)}</div>
   <div class="pr-ring pr-earth ${planet<3?'outer':''}"><i>${thumb(3)}</i></div>
   <div class="pr-ring pr-planet ${planet>=3?'outer':''}"><i>${thumb(planet)}</i></div></div>
   <div class="pr-bar"><label for="pr-range">${t('Year on ','سنة على ')+name(planet)}</label><span id="pr-percent"></span></div>
   <input id="pr-range" type="range" dir="ltr" min="0" max="100" step="1" value="0" ${!a||done?'disabled':''}>
  </section><section class="pr-panel">
   <small>${!a?t('01 / Predict','٠١ / التوقّع'):done?t('03 / Result','٠٣ / النتيجة'):t('02 / Measure','٠٢ / القياس')}</small>
   ${!a?question:`<h2>${name(planet)} · ${t('One year','سنة واحدة')}</h2>
   <p>${t('Your prediction','توقّعك')} <strong>${guessText(a.guess)}</strong></p>
   <table><tbody>${[t('Elapsed days','الأيام المنقضية'),t('Earth orbits','دورات الأرض'),t('Full orbits','الدورات الكاملة'),t('Fraction','الجزء المتبقي')].map((v,i)=>`<tr><th>${v}</th><td id="pr-v${i}"></td></tr>`).join('')}</tbody></table>
   ${done?`<p class="pr-answer" tabindex="-1">${t('Absolute difference','الفرق المطلق')} <strong>${small(measureYear(a).error)}</strong><br>${t('Earth orbits = days ÷ ','دورات الأرض = الأيام ÷ ')+n(B[3].days)}</p>`:controls}`}</section></div>
   <p class="pr-model">${model} ${motion?t('Longer years play more slowly so Earth stays easy to follow.','يبطؤ عرض السنوات الطويلة لتسهيل تتبّع الأرض.'):''}</p>`)
  const form=get('form')
  if(form)form.onsubmit=e=>{
   e.preventDefault()
   if(attempt)return
   const input=get<HTMLInputElement>('#pr-guess')
   const guess=parseGuess(input.value)
   if(guess===null){
    get('#pr-error').textContent=t('Enter a number greater than zero and below 1,000, with up to six decimals.','أدخل عددًا أكبر من صفر وأقل من ألف، بست منازل عشرية كحد أقصى.')
    input.focus();return
   }
   attempt={id:crypto.randomUUID(),planet,guess,progress:0}
   write(attempt)
   history.replaceState(history.state,'','/predict?attempt='+attempt.id)
   stage();get('#pr-range').focus()
  }
  if(planet===3){
   get('.pr-planet').style.display='none'
   get('.pr-key span').hidden=true
  }
  if(!a)get<HTMLSelectElement>('#pr-world').onchange=e=>{
   planet=+(e.target as HTMLSelectElement).value;stage();get('#pr-world').focus()
  }
  const range=get<HTMLInputElement>('#pr-range')
  range.oninput=()=>{running=false;advance(+range.value/100)}
  paint()
 }
 function paint(){
  const ratio=attempt?.progress??0
  const m=attempt?measureYear(attempt):null
  get('.pr-planet').style.transform='rotate('+ratio+'turn)'
  get('.pr-earth').style.transform='rotate('+(m?.laps??0)+'turn)'
  get('#pr-percent').textContent=percent(ratio)
  get<HTMLInputElement>('#pr-range').value=String(ratio*100)
  if(m)[n(m.elapsed),total(m.display),n(m.whole),m.fraction>=.995?t('Almost 1','قرابة ١'):small(m.fraction)].forEach((v,i)=>get('#pr-v'+i).textContent=v)
  const play=get('[data-p=play]')
  if(play)play.textContent=running?t('Pause','إيقاف'):t('Play','تشغيل')
 }
 function advance(to:number){
  if(!attempt||attempt.progress===1)return
  attempt=move(attempt,to)
  if(attempt.progress===1){
   running=false;write(attempt);stage();get('.pr-answer').focus();return
  }
  if(!running||performance.now()-lastSave>750){write(attempt);warning();lastSave=performance.now()}
  paint()
 }
 function pause(){
  if(!running)return
  running=false;advance(attempt!.progress)
 }
 const deleted:{row:Attempt;index:number}[]=[]
 function journal(){
  const removed=deleted.at(-1)
  const finished=rows.filter(r=>r.progress===1)
  const comparisons=planets.map(i=>{
   const list=finished.filter(r=>r.planet===i)
   if(list.length<2)return ''
   return `<h2>${name(i)}</h2><table><thead><tr><th>${t('Attempt','المحاولة')}</th><td>${t('Guess','التوقّع')}</td><td>${t('Difference','الفرق')}</td></tr></thead><tbody>${[list[0],list[list.length-1]].map((a,j)=>`<tr><th>${j?t('Latest','الأحدث'):t('First','الأولى')}</th><td>${guessText(a.guess)}</td><td>${small(measureYear(a).error)}</td></tr>`).join('')}</tbody></table>`
  }).join('')
  shell(`<div class="pr-title"><h1>${t('Orbit journal','سجل المدارات')}</h1>${link('predict',t('New attempt','محاولة جديدة'))}</div>
   <div class="pr-layout pr-log"><section>
   ${removed?`<div class="pr-bar" role="status">${t('Removed','حُذفت محاولة')} · ${name(removed.row.planet)} ${btn('undo',t('Undo','تراجع'))}</div>`:''}
   ${!rows.length?`<p>${t('No attempts yet. Lock a prediction to begin.','لا توجد محاولات بعد. ثبّت توقّعًا لتبدأ.')}</p>`:''}
   ${rows.map((r,i)=>`<div class="pr-row">${thumb(r.planet)}<div><strong>${name(r.planet)} · ${percent(r.progress)}</strong><br>${t('Prediction','التوقّع')} ${guessText(r.guess)}</div>
   ${btn('open-'+i,r.progress===1?t('Result','النتيجة'):t('Resume','استئناف'))}
   ${btn('delete-'+i,t('Delete','حذف'))}</div>`).reverse().join('')}</section>
   <section class="pr-panel"><small>${t('Same planet · One year','الكوكب نفسه · سنة واحدة')}</small>
   ${comparisons||`<p>${t('Finish twice on the same planet to compare your first and latest predictions.','أكمل السنة مرتين للكوكب نفسه لمقارنة أول توقّع بآخر توقّع.')}</p>`}
   <p>${t('Counting only full orbits ignores the distance already travelled on the next lap. Even zero full orbits can mean Earth has moved.','عدّ الدورات الكاملة يُسقط الجزء المقطوع من الدورة التالية. حتى لو كان العدد صفرًا فقد قطعت الأرض جزءًا من مدارها.')}</p></section></div>`)
 }
 function journalAction(k:string){
  const index=Number(k.split('-')[1])
  const row=rows[index]
  if(k.startsWith('open-')&&row)go('/predict?attempt='+row.id)
  if(k.startsWith('delete-')&&row){
   deleted.push({row,index})
   commit(rows.filter(a=>a!==row))
   journal();get('[data-p=undo]').focus()
  }
  if(k==='undo'&&deleted.length){
   const removed=deleted.pop()!
   const next=[...rows]
   next.splice(removed.index,0,removed.row)
   const focus=removed.index
   commit(next);journal();get('[data-p=open-'+focus+']').focus()
  }
 }
 const questions=[4,6,2]
 const quizKey='orbit-year-quiz-v1'
 let round=0,answer=0,hint=false
 function rememberQuiz(){
  try{sessionStorage.setItem(quizKey,JSON.stringify({round,answer,hint}))}
  catch{get('#pr-alert').textContent=t('Challenge progress is temporary.','تقدّم التحدي مؤقت.')}
 }
 function challenge(){
  const target=questions[round]
  const restart=btn('restart',t('Play again','أعد التحدي'))
  if(!target){
   shell(`<h1 tabindex="-1">${t('Three years decoded','تعرّفت إلى السنوات الثلاث')}</h1>
    <div class="pr-log">${questions.map(i=>`<div class="pr-row">${thumb(i)}<div>${name(i)} · ${n(yearClue(i))} ${t('days','يوم')}</div>${link('body/'+B[i].slug,t('Explore','استكشف'))}</div>`).join('')}</div>
    <div class="pr-nav">${restart}${link('predict',t('Make a prediction','توقّع قبل القياس'))}</div>`)
   return
  }
  const correct=answer===target
  const clue=yearClue(target)
  shell(`<div class="pr-title"><h1 tabindex="-1">${t('Whose year?','سنة أيّ كوكب؟')}</h1><span>${n(round+1)} / ${n(questions.length)}</span></div>
   <div class="pr-layout"><section class="pr-clue"><small>${t('One orbit around the Sun','دورة واحدة حول الشمس')}</small>
   <strong>${n(clue)}</strong>${t('Earth days · rounded','يوم أرضي · بالتقريب')}<div class="pr-equivalent">${t('About ','نحو ')+n(journey(3,B[target].days).laps)+t(' Earth orbits',' دورة أرضية')}</div></section>
   <section class="pr-panel"><h2>${t('Choose the planet','اختر الكوكب')}</h2>
   <div class="pr-options">${options(target).map(i=>btn('choice-'+i,name(i),i===answer?(correct?'yes':'no'):'')).join('')}</div>
   ${hint?`<p>${t('Position from the Sun','الترتيب من الشمس')} · ${n(target)}</p>`:btn('hint',t('Hint','تلميح'))}
   <div role="status" tabindex="-1" id="pr-feedback">${!answer?'':correct?
    t('Correct. ','صحيح. ')+name(target)+t(' takes ',' يحتاج ')+n(B[target].days)+t(' Earth days per orbit. Earth completes about ',' يومًا أرضيًا لدورة واحدة. وتقطع الأرض نحو ')+n(journey(3,B[target].days).laps)+t(' orbits in that time.',' دورة في المدة نفسها.'):
    name(answer)+t(' takes ',' يحتاج ')+n(B[answer].days)+t(' days. Try a ',' يومًا. جرّب سنة ')+(B[answer].days>clue?t('shorter year.','أقصر.'):t('longer year.','أطول.'))}</div>
   ${correct?btn('next',round===questions.length-1?t('Results','النتائج'):t('Next planet','الكوكب التالي'),'primary')+link('body/'+B[target].slug,t('Explore ','استكشف ')+name(target)):''}</section></div>
   <p class="pr-model">${model}</p>`)
  if(correct)root.querySelectorAll<HTMLButtonElement>('.pr-options button').forEach(b=>b.disabled=true)
 }
 function quizAction(k:string){
  const target=questions[round]
  if(k==='restart'){round=answer=0;hint=false}
  else if(!target)return
  else if(k==='next'&&answer===target){round++;answer=0;hint=false}
  else if(k==='hint')hint=true
  else if(k.startsWith('choice-')&&answer!==target)answer=Number(k.slice(7))
  else return
  challenge();rememberQuiz()
  if(k==='hint')get('.pr-options button').focus()
  else if(k.startsWith('choice-'))get(answer===target?'#pr-feedback':'[data-p='+k+']').focus()
  else get('h1').focus()
 }
 root.onclick=e=>{
  const k=(e.target as Element).closest('button')?.dataset.p
  if(k&&page==='year-challenge')return quizAction(k)
  if(k&&page==='orbit-journal')return journalAction(k)
  if(k==='play'){
   if(running)pause()
   else{running=true;paint()}
  }
  if(k==='step'){running=false;advance((attempt!.progress*100+10)/100)}
  if(k==='finish')advance(1)
  if(k==='new'){pause();attempt=undefined;history.replaceState(history.state,'','/predict');stage();get('#pr-guess').focus()}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()},{signal:signal.signal})
 window.addEventListener('pagehide',pause,{signal:signal.signal})
 if(page==='year-challenge'){
  try{
   const saved=JSON.parse(sessionStorage.getItem(quizKey)||'null')
   if(saved&&Number.isInteger(saved.round)&&saved.round>=0&&saved.round<=questions.length){
    round=saved.round
    if(questions[round]&&options(questions[round]).includes(saved.answer))answer=saved.answer
    hint=saved.hint===true
   }
  }catch{/* Ignore unreadable quiz state. */}
  challenge()
 }
 else if(page==='orbit-journal')journal()
 else if(params.has('attempt')&&!attempt)shell(`<h1>${t('Attempt unavailable','المحاولة غير متاحة')}</h1>${link('predict',t('Start over','ابدأ من جديد'))}`)
 else stage()
 return {tick(dt:number){if(running&&attempt)advance(attempt.progress+dt/playbackSeconds(attempt.planet));return running},close(){pause();signal.abort()}}
}
