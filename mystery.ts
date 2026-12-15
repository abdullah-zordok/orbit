import {bodies} from './domain.ts'
import {reach,relativeRadius,transitAt} from './transit-model.ts'
import {scenario,judge,readMystery,initialMystery} from './mystery-model.ts'
import {sprite} from './art.ts'
import './mystery.css'

let state=initialMystery(),blocked=false
try{state=readMystery(sessionStorage.getItem('orbit-mystery')||'')}catch{blocked=true}
function save(){
 try{sessionStorage.setItem('orbit-mystery',JSON.stringify(state));blocked=false}catch{blocked=true}
}
export function resetMystery(){state=initialMystery();save()}

export function mysteryScreen(ar:boolean){
 const t=(en:string,arabic:string)=>ar?arabic:en
 const fmt=(n:number,d=2)=>n.toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:d})
 const name=(id:number)=>bodies[id][ar?'ar':'en']
 const ppm=(v:number)=>fmt(v)+t(' ppm',' جزء بالمليون')
 const html=`<article class="my-lab">
 <div class="my-head"><button class="back" data-act="/transit">${t('‹ Transit curves','› منحنيات العبور')}</button><span>${t('Simulated data','بيانات محاكاة')}</span></div>
 <h1>${t('Mystery planet','الكوكب المجهول')}</h1>
 <div id="my-stage"></div></article>`
 function attach():undefined{
 const root=document.querySelector<HTMLElement>('#my-stage')!
 const el=(s:string)=>root.querySelector<HTMLElement>(s)!
 const button=(id:string,label:string)=>`<button data-my="${id}">${label}</button>`
 const unit=t('Loss in parts per million','الفقد بالأجزاء في المليون')
 const hint=t('Measure the deepest point. If the whole planet fits inside the Sun’s disk, divide ppm by a million and take the square root. Compare that fraction of the Sun’s diameter with the candidates.','قِس أعمق نقطة. إذا احتوى قرص الشمس الكوكب كاملًا، فاقسم الفقد بالأجزاء في المليون على مليون وخذ الجذر التربيعي. قارن النسبة من قطر الشمس بالمرشحين.')
 const partial=t('Partial overlap · depth alone is insufficient','تداخل جزئي · العمق وحده لا يكفي')
 const missing=t('No transit detected','لم يظهر عبور')
 function paint(focus=''){
 save()
 const {round,seed,pick,reveal}=state
 const q=scenario(round,seed),trial=pick>0?pick:0
 const at=(id:number,x:number)=>transitAt(id,x,q.impact).ppm
 const max=Math.max(q.peak.ppm,trial?at(trial,0):0,1)*1.18
 const left=84,width=486
 const px=(x:number)=>left+width*(x+reach)/(2*reach)
 const py=(y:number)=>35+y/max*175
 function curve(id:number){
 return Array.from({length:1081},(_,i)=>{
 const x=(i-540)/400
 return (i?'L':'M')+px(x).toFixed(2)+' '+py(at(id,x)).toFixed(2)
 }).join('')
 }
 const track=curve(q.id)
 const choice=(i:number,label:string)=>`<button data-my="${i}" aria-pressed="${i===pick}" ${reveal?'disabled':''}>${label}</button>`
 const status=judge(q,pick)
 const title=status==='correct'?t('Correct','صحيح'):status==='ambiguous'?t('Equal at this precision','متساويان بهذه الدقة'):status==='retry'?t('Different depths','العمقان مختلفان'):t('Check the evidence','تحقّق من الدليل')
 const reason=q.ratio!==null?t('The entire disk is inside the Sun at maximum loss. The blocked fraction equals the squared diameter ratio.','عند أقصى فقد يقع قرص الكوكب كاملًا داخل قرص الشمس. الكسر المحجوب يساوي مربع نسبة القطرين.'):q.peak.loss?t('The overlay assumes a known path. Only part of the planet overlaps the Sun. The same depth can come from a smaller planet fully inside. The square root would underestimate the diameter.','تفترض المطابقة مسارًا معلومًا. يتداخل جزء فقط من الكوكب مع قرص الشمس. قد يعطي كوكب أصغر داخل القرص العمق نفسه، لذا يعطي الجذر قطرًا أصغر من الحقيقي.'):t('The path misses the Sun. Zero loss cannot identify a planet or measure its diameter.','يمر المسار خارج الشمس. لا يكشف الفقد الصفري هوية الكوكب أو قطره.')
 function disk(id:number){
 const r=relativeRadius(id)*70
 return `<svg viewBox="0 0 240 192" aria-hidden="true"><image href="${sprite(0,240).toDataURL()}" width="336" height="336" x="-48" y="-63"/><path d="M10 ${105-70*q.impact}h220" stroke="#fff" stroke-dasharray="4 4"/><circle cx="120" cy="${105-70*q.impact}" r="${r}" fill="#000"/><circle cx="120" cy="${105-70*q.impact}" r="${r+5}" stroke="#57e1ff"/></svg>`
 }
 root.innerHTML=`<div class="my-head"><strong>${t('Signal','الإشارة')} ${fmt(round+1)}${t(' / ',' من ')}${fmt(3)}</strong><span>${t('Uniform Sun · no rings','سطوع موحّد · بلا حلقات')}</span></div>
 <div class="my-grid"><section class="my-read">
 <div class="my-head"><span>${unit}</span><b id="my-loss" dir="ltr"></b></div>
 <svg class="my-plot" dir="ltr" viewBox="0 0 600 246" aria-hidden="true">
 ${[0,.5,1].map(p=>`<path d="M84 ${py(max*p)}H570" stroke="#335364"/><text style="direction:ltr" x="73" y="${py(max*p)+7}" text-anchor="end">${(p*max).toLocaleString(ar?'ar-EG':'en-US',{useGrouping:false,maximumFractionDigits:max>=1000?0:1})}</text>`).join('')}
 <path d="${track}V35H84Z" fill="#42dffa" opacity=".09"/>
 <path d="${track}" stroke="#53dcff" stroke-width="4"/>
 ${trial?`<path d="${curve(trial)}" stroke="#ff9958" stroke-width="4" stroke-dasharray="9 7"/>`:''}
 <g id="my-mark"><path d="M0 15V227" stroke="#fff" stroke-width="2" stroke-dasharray="3 4"/><circle r="7" fill="#fff" stroke="#03121e" stroke-width="3"/></g>
 </svg>
 <div class="my-key"><span>━ ${t('Signal','الإشارة')}</span>${trial?`<span>┄ ${name(trial)} · ${ppm(at(trial,0))}</span>`:''}</div>
 <div class="my-head"><label for="my-range">${t('Path position','موضع المسار')}</label><b id="my-pos" dir="ltr"></b></div>
 <input dir="ltr" id="my-range" type="range" min="-1350" max="1350" step="1">
 <div class="my-head">${button('peak',t('Measure depth','قياس العمق'))}${button('hint',t('Hint','تلميح'))}</div>
 <p id="my-depth">${t('Peak loss','أقصى فقد')} · ${ppm(q.peak.ppm)}</p>
 ${state.hint?`<p>${hint}</p>`:''}
 </section><section class="my-select">
 <h2>${t('What does the depth tell you?','ماذا يخبرك العمق؟')}</h2>
 <p>${t('Choose a planet to overlay its curve on the same path, or choose an explanation. Sizes are fractions of the Sun’s diameter.','اختر كوكبًا لمطابقة منحناه على المسار نفسه أو اختر تفسيرًا. الأحجام نسب من قطر الشمس.')}</p>
 <div class="my-options">${q.choices.map(i=>choice(i,`${name(i)}<small dir="ltr">${fmt(relativeRadius(i)*100,4)}%</small>`)).join('')}</div>
 ${trial?`<p class="my-gap" role="status">${t('Peak difference','فرق العمقين')} · ${ppm(Math.abs(at(trial,0)-q.peak.ppm))}</p>`:''}
 ${choice(-1,partial)}${choice(-2,missing)}
 ${!reveal?`<button data-my="check" ${pick?'':'disabled'}>${t('Reveal & explain','اكشف التفسير')}</button>`:''}
 </section></div>
 ${reveal?`<section class="my-answer" tabindex="-1">
 <div class="my-disks"><figure>${disk(q.id)}<figcaption>${t('Simulation','المحاكاة')} · ${name(q.id)}</figcaption></figure>${trial?`<figure>${disk(trial)}<figcaption>${t('Guess','التخمين')} · ${name(trial)}</figcaption></figure>`:''}</div>
 <div><h2>${title}</h2><p>${reason}</p>
 ${q.ratio!==null?`<strong dir="ltr">√(${q.peak.ppm.toFixed(5)} / 1,000,000) ≈ ${(q.ratio*100).toFixed(4)}%</strong>`:''}
 <p>${t('At midpoint · cyan marks the location only.','عند المنتصف · الحلقة السماوية لتحديد المكان فقط.')}</p>
 <div class="my-head">${button('retry',t('Retry','إعادة المحاولة'))}${button('next',round===2?t('New set','مجموعة جديدة'):t('Next signal','الإشارة التالية'))}</div>
 ${round===2?`<button data-act="/transit">${t('Finish & return to comparison','إنهاء والعودة للمقارنة')}</button>`:''}</div></section>`:''}
 ${blocked?t('Session storage unavailable','تعذّر حفظ الجلسة'):''}`
 const slider=el('#my-range') as HTMLInputElement,svg=el('.my-plot')
 function seek(x:number){
 state.x=Math.round(Math.max(-reach,Math.min(reach,x))*1000)/1000
 slider.value=String(state.x*1000)
 const n=at(q.id,state.x)
 el('#my-loss').textContent=fmt(n)
 el('#my-pos').textContent=fmt((state.x+reach)*50/reach,2)+'%'
 slider.setAttribute('aria-valuetext',el('#my-pos').textContent+' · '+ppm(n))
 el('#my-mark').setAttribute('transform','translate('+px(state.x)+' 0)')
 el('#my-mark circle').setAttribute('cy',String(py(n)))
 save()
 }
 slider.oninput=()=>seek(+slider.value/1000)
 function drag(e:PointerEvent){
 const box=svg.getBoundingClientRect()
 seek((((e.clientX-box.left)/box.width*600-left)/width*2-1)*reach)
 }
 svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);drag(e)}
 svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))drag(e)}
 seek(state.x)
 root.onclick=e=>{
 const key=(e.target as Element).closest<HTMLButtonElement>('[data-my]')?.dataset.my
 if(!key)return
 if(key==='peak'){seek(0);slider.focus();return}
 if(key==='check'){state.x=0;state.reveal=true;return paint('.my-answer')}
 if(key==='retry'||key==='next'){
 state=key==='retry'?initialMystery(seed,round):round===2?initialMystery(seed%8+1):initialMystery(seed,round+1)
 paint('#my-range');window.scrollTo(0,0);return
 }
 if(key==='hint')state.hint=!state.hint
 else if(!reveal)state.pick=+key
 paint('[data-my="'+key+'"]')
 }
 if(focus)el(focus).focus()
 }
 paint()
 }
 return {html,attach}
}





