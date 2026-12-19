import {bodies} from './domain.ts'
import {sprite,random} from './art.ts'
import {plotRadius,candidates,viewPair,closest,readView,validPair,windowDays} from './conjunction-model.ts'
import './conjunction.css'
let state=readView(''),blocked=false,substitute=false
try{state=readView(localStorage.getItem('orbit-conjunction')||'')}catch{blocked=true}
export function saveView(){
 try{localStorage.setItem('orbit-conjunction',JSON.stringify(state));blocked=false}catch{blocked=true}
}
export function resetView(){state=readView('');substitute=false;saveView()}
export function chooseComparison(a:number,b:number){
 substitute=!validPair(a,b)
 if(!substitute&&(state.a!==a||state.b!==b)){
 state={...state,a,b,previous:null}
 saveView()
 }
}
window.addEventListener('pagehide',()=>{if(document.querySelector('.cj'))saveView()})
const faces=new Map<number,string>()
function face(i:number){
 if(!faces.has(i))faces.set(i,sprite(i,144,0,false).toDataURL())
 return faces.get(i)!
}
const rand=random(1030)
const stars=Array.from({length:320},()=>`<circle cx="${rand()*440}" cy="${rand()*256}" r="${.28+rand()**5*1.4}" fill="#d9efff" opacity="${.16+rand()*.8}"/>`).join('')
const keys=['a','b'] as const
const colors=['#63e1ff','#ff914e']
export function pairScreen(ar:boolean,motion:boolean,miles:boolean,systemDay:number){
 const t=(en:string,arabic:string)=>ar?arabic:en
 const num=(n:number,d=2)=>n.toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:d})
 const name=(i:number)=>bodies[i][ar?'ar':'en']
 const km=(n:number)=>num(n*(miles?.621371192:1),1)+(miles?t(' M mi',' مليون ميل'):t(' M km',' مليون كم'))
 const btn=(id:string,label:string)=>`<button data-cj="${id}">${label}</button>`
 const selectors=keys.map((k,i)=>`<label><b style="color:${colors[i]}">${k.toUpperCase()}</b><select id="cj-${k}" aria-label="${i?t('Second planet','الكوكب الثاني'):t('First planet','الكوكب الأول')}">${candidates.map(n=>`<option value="${n}">${name(n)}</option>`).join('')}</select></label>`).join('')
 const html=`<article class="cj">
 <div class="cj-top"><button class="back" data-act="/lab">${t('‹ Time lab','› مختبر الزمن')}</button><button data-act="/compare">${t('Size comparison','مقارنة الحجم')}</button></div>
 <h1>${t('Planetary conjunction','اقتران الكواكب')}</h1>
 <p>${t('Two sightlines can nearly coincide even when the planets are far apart. Model days only, no observing dates.','قد يتطابق خطّا النظر تقريبًا رغم بُعد الكوكبين أحدهما عن الآخر. الأيام للمحاكاة فقط، بلا مواعيد رصد.')}</p>
 <div class="cj-pick">${selectors}</div><p id="cj-warning" role="status"></p>
 <div class="cj-pair">
 <section><h2>${t('From above · sightlines','من أعلى · خطّا النظر')}</h2>
 <svg id="cj-map" viewBox="0 0 440 290" aria-hidden="true">
 <g transform="translate(220 145)">
 ${[45,84,124].map(r=>`<circle r="${r}" stroke="#234157"/>`).join('')}
 <path id="cj-sector" fill="#57dffe29" stroke="#73e7ff"/>
 ${keys.map((k,i)=>`<g stroke="${colors[i]}"><path id="cj-line-${k}" stroke-width="2" stroke-dasharray="${i?'5 4':'none'}"/>
 <g id="cj-point-${k}"><circle r="${i?14:17}"/><image width="60" height="60" x="-30" y="-30"/></g></g>`).join('')}
 <image href="${face(3)}" x="-49" y="-49" width="98" height="98"/>
 </g></svg>
 <div class="cj-caption">${t('Earth at center · distances compressed','الأرض في الوسط · المسافات مضغوطة')}</div>
 </section>
 <section><h2>${t('From Earth · sky angle','من الأرض · الزاوية في السماء')}</h2>
 <svg id="cj-sky" viewBox="0 0 440 290" aria-hidden="true">
 <defs><linearGradient id="cj-glow" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#000b13" stop-opacity=".1"/><stop offset=".72" stop-color="#144263" stop-opacity=".55"/><stop offset="1" stop-color="#289ec7" stop-opacity=".72"/></linearGradient></defs>
 <rect width="440" height="260" fill="url(#cj-glow)"/>${stars}
 <path d="M0 253Q220 219 440 253V290H0Z" fill="#050a0f" stroke="#397496"/>
 <path d="M38 137H402" stroke="#64869c" stroke-dasharray="3 6"/>
 <path id="cj-gap" stroke="#ffffff" stroke-width="2"/>
 ${keys.map((k,i)=>`<g id="cj-mark-${k}"><path stroke="${colors[i]}" d="M0 ${i?19:-19}v${i?31:-31}"/><circle r="${i?8:14}" stroke="${colors[i]}" stroke-width="2.5" fill="#081726"/><text fill="${colors[i]}" y="${i?71:-58}">${k.toUpperCase()}</text></g>`).join('')}
 <text x="220" y="274" id="cj-width" fill="#c2d5e4"></text>
 </svg>
 <div class="cj-caption">${t('Centered on the pair · enlarged markers','المشهد يتوسّط الجرمين · العلامات مكبّرة')}</div>
 </section></div>
 <div class="cj-metrics"><div>${t('Angular separation','الفصل الزاوي')}<strong id="cj-angle"></strong></div><div>${t('Between planets','بين الكوكبين')}<strong id="cj-distance"></strong></div></div>
 <div class="cj-top"><b id="cj-day"></b><span>${t('Window · 0 – 730 days','الفترة · ٠ إلى ٧٣٠ يومًا')}</span></div>
 <input id="cj-range" type="range" dir="ltr" aria-label="${t('Simulation day','يوم المحاكاة')}" min="0" max="730" step="0.001">
 <div class="cj-actions">${btn('nearest',t('Find closest approach','أقرب تقارب ظاهري'))}${btn('undo',t('Undo jump','تراجع عن القفزة'))}${btn('play','')}${btn('back',t('−1 day','يوم سابق'))}${btn('forward',t('+1 day','يوم تالٍ'))}</div>
 <p id="cj-hint" role="status"></p>
 <div class="cj-sync">${systemDay<=windowDays?btn('sync',t('Use system day · ','استخدم يوم الخريطة · ')+num(systemDay,3)):t('System day is outside this window.','يوم الخريطة خارج الفترة.')}</div>
 <div class="cj-depth"></div>
 <details><summary>${t('How to read this model','كيف تقرأ النموذج؟')}</summary>
 <p>${t('The angle is measured at Earth between two rays. The first view compresses radial distances, preserving directions. The second shows the magnitude of the angle, with A always at left and B at right. Coincident rings mean one direction, not a collision. The field follows the pair. Arrows move one day, Shift + arrow moves 0.01 day. The distance bars rescale to the farther planet.','نقيس الزاوية عند الأرض بين شعاعين. نضغط المسافات في المشهد الأول مع حفظ الاتجاهات. يعرض الثاني مقدار الزاوية فقط، مع تثبيت A يسارًا وB يمينًا. تتبّع الصورة الزوج. تداخل الحلقتين يعني اتجاهًا واحدًا ولا يعني تصادمًا. تحرّك الأسهم يومًا كاملًا ومع Shift جزءًا من مئة يوم. الشريطان بمقياس يتبع الكوكب الأبعد.')}</p>
 <p>${t('Circular coplanar orbits with invented starting angles. We sample every quarter day and refine the minima, choosing the earliest tie. The closest point in this window may still be widely separated. No horizon, solar glare or visibility forecast.','المدارات دائرية في مستوى واحد بزوايا بدء افتراضية. نفحص كل ربع يوم ثم ندقّق مواضع التقارب ونختار الأسبق عند التعادل. قد تبقى الزاوية كبيرة حتى عند أقرب موضع خلال الفترة. لا نحسب الأفق أو وهج الشمس أو إمكانية الرؤية.')}</p>
 <a href="https://science.nasa.gov/learn/basics-of-space-flight/chapter1-2/" target="_blank" rel="noopener">NASA ↗</a></details></article>`


 function attach(){
 const root=document.querySelector<HTMLElement>('.cj')!
 const el=(q:string)=>root.querySelector<HTMLElement>(q)!
 const button=(id:string)=>root.querySelector<HTMLButtonElement>('[data-cj="'+id+'"]')!
 const slider=root.querySelector<HTMLInputElement>('#cj-range')!
 let running=false,min=closest(state.a,state.b)
 function pair(){
 min=closest(state.a,state.b)
 keys.forEach((k,i)=>{
 const pick=root.querySelector<HTMLSelectElement>('#cj-'+k)!
 pick.value=String(state[k])
 for(const opt of pick.options)opt.disabled=Number(opt.value)===state[keys[1-i]]
 el('#cj-point-'+k+' image').setAttribute('href',face(state[k]))
 pick.onchange=()=>{
 const id=Number(pick.value)
 if(validPair(id,state[keys[1-i]])){
 state[k]=id;state.previous=null;substitute=false;running=false;pair();saveView();draw()
 }else pick.value=String(state[k])
 }
 })
 }
 function draw(){
 const {a,b,day,previous}=state
 const {first,second,separation,distance}=viewPair(a,b,day)
 const scale=Math.max(first.distance,second.distance)
 const field=12+separation
 const shift=separation/field*177
 const point=(v:number,r:number)=>[r*Math.cos(v*Math.PI/180),-r*Math.sin(v*Math.PI/180)]
 const path=(q:string,d:string)=>el(q).setAttribute('d',d)
 const place=(q:string,x:number,y:number)=>el(q).setAttribute('transform',`translate(${x} ${y})`)
 ;[first,second].forEach((ray,i)=>{
 const [x,y]=point(ray.bearing,plotRadius(ray.distance,scale,separation))
 path('#cj-line-'+keys[i],`M0 0L${x} ${y}`)
 place('#cj-point-'+keys[i],x,y)
 place('#cj-mark-'+keys[i],220+(i?1:-1)*shift,137)
 })
 const start=point(first.bearing,34),end=point(second.bearing,34)
 const sweep=Math.sin((second.bearing-first.bearing)*Math.PI/180)<0?1:0
 path('#cj-sector',`M0 0L${start.join(' ')}A34 34 0 0 ${sweep} ${end.join(' ')}Z`)
 path('#cj-gap',`M${220-shift} 137h${2*shift}`)
 el('#cj-width').textContent=t('Field · ','المجال · ')+num(field)+'°'
 el('#cj-angle').textContent=num(separation,3)+'°'
 el('#cj-distance').textContent=km(distance)
 el('#cj-day').textContent=t('Day ','اليوم ')+num(day,3)
 slider.value=String(day)
 slider.setAttribute('aria-valuetext',el('#cj-day').textContent+' · '+el('#cj-angle').textContent)
 const atMin=Math.abs(day-min)<1e-7
 button('nearest').disabled=atMin
 button('undo').disabled=previous===null
 button('back').disabled=day<=0;button('forward').disabled=day>=windowDays
 button('play').textContent=day===windowDays?t('Restart','للبداية'):motion?(running?t('Pause','إيقاف'):t('Play','تشغيل')):t('Step 7 days','تقدّم ٧ أيام')
 el('#cj-warning').textContent=blocked?t('Storage unavailable. This visit only.','التخزين غير متاح. ستبقى التغييرات لهذه الزيارة فقط.'):substitute?t('Choose two different planets. Earth is the observer. Showing the last valid pair.','اختر كوكبين مختلفين. الأرض هي نقطة الرصد. نعرض آخر زوج صالح.'):''
 el('#cj-hint').textContent=atMin?(separation<.001?t('Closest in this window. Same direction, different distances.','أقرب تقارب في الفترة. الاتجاه نفسه والمسافتان مختلفتان.'):t('Smallest angle in this window. The planets do not fully align.','أصغر زاوية في الفترة. لا يتطابق الاتجاهان تمامًا.')):''
 el('.cj-depth').innerHTML=[first,second].map((r,i)=>`<div><span>${name(i?b:a)} · ${t('from Earth','من الأرض')}</span><b>${km(r.distance)}</b><div><i style="width:${100*r.distance/scale}%;background:${colors[i]}"></i></div></div>`).join('')
 }
 function change(day:number){
 running=false;state.day=Math.max(0,Math.min(windowDays,day));saveView();draw()
 }
 slider.oninput=()=>change(+slider.value)
 slider.onkeydown=e=>{
 if(!['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].includes(e.key))return
 e.preventDefault()
 change(state.day+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1)*(e.shiftKey?.01:1))
 }
 root.onclick=e=>{
 const k=(e.target as Element).closest<HTMLButtonElement>('[data-cj]')?.dataset.cj
 if(k==='sync'&&systemDay<=windowDays&&state.day!==systemDay){state.previous=state.day;change(systemDay)}
 if(k==='nearest'){state.previous=state.day;change(min)}
 if(k==='undo'&&state.previous!==null){const day=state.previous;state.previous=null;change(day)}
 if(k==='back'||k==='forward')change(state.day+(k==='back'?-1:1))
 if(k==='play'){
 if(state.day===windowDays)change(0)
 else if(!motion)change(state.day+7)
 else{running=!running;saveView();draw()}
 }
 }
 pair();draw()
 return (dt:number)=>{
 if(!running)return
 state.day=Math.min(windowDays,state.day+dt*16)
 if(state.day===windowDays){running=false;saveView()}
 draw()
 return running
 }
 }
 return {html,attach}
}

