import {observe,station,limit,readRetro} from './retro-model.ts'
import {random,sprite} from './art.ts'
import './retrograde.css'
let day=0,blocked=false
try{day=readRetro(localStorage.getItem('orbit-retro')||'')}catch{blocked=true}
function persist(){
 try{localStorage.setItem('orbit-retro',JSON.stringify({v:1,day}));blocked=false}catch{blocked=true}
}
export function resetRetro(){day=0;persist()}
export function saveRetro(){persist()}
window.addEventListener('pagehide',()=>{if(document.querySelector('.retro'))persist()})
const faces=new Map<number,string>()
function disk(id:number,r:number,key:string){
 if(!faces.has(id))faces.set(id,sprite(id,160).toDataURL())
 return `<image id="${key}" href="${faces.get(id)}" x="${-r*2.4}" y="${-r*2.4}" width="${r*4.8}" height="${r*4.8}"/>`
}
const skyX=(a:number)=>210-a*13
const rng=random(807)
const stars=Array.from({length:235},(_,i)=>`<circle cx="${rng()*420}" cy="${rng()*265}" r="${.28+rng()**4*1.3}" fill="${i%3?'#d7edff':'#83caff'}" opacity="${.25+rng()*.75}"/>`).join('')
export function retroScreen(ar:boolean,motion:boolean){
 const t=(en:string,a:string)=>ar?a:en
 const number=(v:number)=>Math.abs(v).toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:1})
 const dayText=(v:number)=>Math.abs(v)<.05?t('Day 0 · passing','يوم التجاوز'):ar?(v<0?'قبل التجاوز بـ ':'بعد التجاوز بـ ')+number(v)+' يوم':number(v)+(Math.abs(v)===1?' day':' days')+(v<0?' before':' after')
 const direction=(v:number)=>v<0?t('Westward · retrograde','غربًا · تراجع ظاهري'):v>0?t('Eastward · direct','شرقًا · حركة مباشرة'):t('Stationary · turning','سكون ظاهري · انعكاس')
 const anchor=(v:number)=>skyX(observe(v).offset)
 const presets=[-75,-station,0,station,75]
 const labels=[t('Before','قبل التجاوز'),t('A · Turn','A · سكون'),t('Passing','التجاوز'),t('B · Turn','B · سكون'),t('After','بعد التجاوز')]
 const html=`<article class="retro">
 <div class="r-top"><button data-act="/lab" class="back">${t('‹ Time lab','› مختبر الزمن')}</button><button data-act="/body/mars">${t('Explore Mars','استكشف المريخ')}</button></div>
 <h1>${t('Why does Mars seem to reverse?','لماذا يبدو المريخ متراجعًا؟')}</h1>
 <p>${t('Watch Earth pass Mars. Day zero marks alignment in a circular model. No observing dates.','راقب الأرض وهي تتجاوز المريخ. اليوم صفر لحظة الاصطفاف في نموذج دائري تقريبي، بلا مواعيد رصد.')}</p>
 <div class="r-pair">
 <section><h2>${t('From above','من أعلى')}</h2>
 <svg class="r-orbit" viewBox="0 0 385 312" aria-hidden="true">
 <circle cx="160" cy="156" r="127" stroke="#9f583e"/><circle cx="160" cy="156" r="${127*observe(0).earth.x}" stroke="#438cab"/>
 <path d="M33 156l-5 -9m5 9 6-9" stroke="#ff8958"/><path d="M76.7 156l-5 -9m5 9 6-9" stroke="#5bd7f5"/>
 <g transform="translate(160 156)" class="r-sun">${disk(0,26,'r-solar')}</g>
 <path id="r-ray" stroke="#f1f9ff" stroke-width="1.6" stroke-dasharray="5 5"/>
 <path id="r-tip" stroke="#fff" d="M-9 -5L0 0 -9 5"/>
 ${disk(3,16,'r-earth')}${disk(4,13,'r-mars')}
 </svg>
 <div class="r-key"><span>${t('Earth','الأرض')}</span><span>${t('Mars','المريخ')}</span><span>${t('Line of sight','خط النظر')}</span></div>
 </section>
 <section><h2>${t('From Earth · fixed stars','من الأرض · نجوم ثابتة')}</h2>
 <svg class="r-sky" viewBox="0 41 420 210" aria-hidden="true" dir="ltr">
 <g id="r-stars">${stars}</g>
 <path d="M25 135H395" stroke="#455967" stroke-dasharray="2 6"/>
 <path d="M${anchor(-station)} 135H${anchor(station)}" stroke="#ff8555" stroke-opacity=".6" stroke-width="2"/>
 ${[-station,station].map((s,i)=>`<g transform="translate(${anchor(s)} 135)"><path d="M0 -22V-51" stroke="#a1b4c2"/><circle r="5" fill="#060b10" stroke="white"/><text y="-61">${i?'B':'A'}</text></g>`).join('')}
 <g id="r-trail">${Array.from({length:7},(_,i)=>`<circle r="${4-i*.4}" fill="#ff915c" opacity="${1-i*.11}"/>`).join('')}</g>
 ${disk(4,17,'r-seen')}
 <path id="r-dir" d="M-22 0H22L14 -6M22 0L14 6" stroke-width="2.5" stroke="#61dffc"/>
 ${[-10,-5,0,5,10].map(n=>`<text x="${210+n*13}" y="233">${number(n)}°</text>`).join('')}
 </svg>
 <div class="r-compass" dir="ltr"><span>${t('← East','← شرق')}</span><b id="r-angle" dir="auto"></b><span>${t('West →','غرب →')}</span></div>
 </section></div>
 <div class="r-read"><strong id="r-when"></strong><strong id="r-status"></strong></div>
 <input type="range" aria-label="${t('Days from passing','الأيام من لحظة التجاوز')}" id="r-time" dir="ltr" min="-102" max="102" step="0.1">
 <div class="r-buttons">
 <div class="r-playback" dir="ltr"><button data-r="minus" aria-label="${t('Previous day','اليوم السابق')}">−1</button><button class="r-play" data-r="play"></button><button data-r="plus" aria-label="${t('Next day','اليوم التالي')}">+1</button></div>
 <div class="r-presets">${labels.map((label,i)=>`<button data-stop="${i}">${label}</button>`).join('')}</div>
 </div>
 <p class="r-note" id="r-reading"></p><p id="r-storage" role="status"></p>


 <details><summary>${t('Reading the two views','كيف تقرأ المشهدين؟')}</summary>
 <p>${t('Earth orbits faster on the inner track. Follow the dashed line from Earth past Mars. Against distant stars it swings west between A and B, even as both planets keep moving forward. East is left. The faint dots show recent positions.','تدور الأرض أسرع في المدار الداخلي. اتبع الخط المتقطّع من الأرض عبر المريخ. يتحوّل اتجاهه غربًا بين A وB أمام النجوم، ويظل الكوكبان يتقدّمان في مداريهما. الشرق يسارًا والنقاط الباهتة مواضع سابقة.')}</p>
 <p>${t('We use circular orbits in one plane. Both views share a relative clock independent of the system. The sky strip magnifies the angle from alignment. It shows a straight retraced path, with no latitude loop. Sizes are illustrative.','نفترض مدارين دائريين في مستوى واحد. يتشارك المشهدان ساعة نسبية مستقلة عن الخريطة. نكبّر الزاوية من اتجاه الاصطفاف، فيعود الأثر على الخط نفسه دون حلقة في السماء. أحجام الأجرام توضيحية.')}</p><a href="https://science.nasa.gov/image-article/apod-2025-may-30-mars-in-the-loop/" rel="noopener" target="_blank">NASA ↗</a></details>
 <section class="r-test"><h2>${t('Ten days after alignment, where will Mars appear relative to day zero?','بعد عشرة أيام من الاصطفاف، أين سيبدو المريخ مقارنة باليوم صفر؟')}</h2>
 <div>${[1,0,-1].map((v,i)=>`<button data-predict="${v}"><svg viewBox="0 0 100 32" aria-hidden="true"><path d="M8 16H92" stroke="#527083"/><circle cx="50" cy="16" r="8" stroke="#fff"/><circle cx="${50-30*v}" cy="16" r="6" fill="#ff8047"/></svg>${[t('East','شرقًا'),t('Same spot','المكان نفسه'),t('West','غربًا')][i]}</button>`).join('')}</div>
 <p id="r-result" role="status"></p></section></article>`
 function attach(){
 const root=document.querySelector<HTMLElement>('.retro')!
 const el=(s:string)=>root.querySelector<HTMLElement>(s)!
 const slider=root.querySelector<HTMLInputElement>('#r-time')!
 const points=Array.from(root.querySelectorAll('#r-trail circle'))
 let playing=false,lastSave=day
 function draw(){
 const {earth,mars,offset,direction:dir}=observe(day)
 const x=160+earth.x*127,y=156-earth.y*127
 const end=371,ey=y-(end-x)*Math.tan(offset*Math.PI/180)
 const move=(s:string,v:string)=>el(s).setAttribute('transform',v)
 move('#r-earth',`translate(${x} ${y})`)
 move('#r-mars',`translate(${160+mars.x*127} ${156-mars.y*127})`)
 el('#r-ray').setAttribute('d',`M${x} ${y}L${end} ${ey}`)
 move('#r-tip',`translate(${end} ${ey}) rotate(${-offset})`)
 const px=skyX(offset)
 move('#r-seen',`translate(${px} 135)`)
 move('#r-dir',`translate(${px} 183) scale(${-dir} 1)`)
 points.forEach((p,i)=>{
 const past=day-5*(i+1)
 p.setAttribute('cx',String(past< -limit?-100:anchor(past)))
 p.setAttribute('cy','135')
 })
 slider.value=String(day)
 const time=dayText(day),state=direction(dir)
 el('#r-when').textContent=time
 el('#r-status').textContent=state
 const pos=number(offset)+'°'+(Math.abs(offset)<.05?'':offset>0?t(' E',' شرقًا'):t(' W',' غربًا'))
 el('#r-angle').textContent=pos
 slider.setAttribute('aria-valuetext',[time,state,pos].join(' · '))
 el('.r-play').textContent=!motion?t('Step 5 days','تقدّم ٥ أيام'):playing?t('Pause','إيقاف'):day===limit?t('Replay','أعد العرض'):t('Play','تشغيل')
 if(!motion&&day===limit)el('.r-play').textContent=t('Restart','للبداية')
 root.querySelectorAll<HTMLButtonElement>('[data-stop]').forEach((b,i)=>b.setAttribute('aria-pressed',String(Math.abs(presets[i]-day)<.05)))
 root.querySelector<HTMLButtonElement>('[data-r=minus]')!.disabled=day<=-limit
 root.querySelector<HTMLButtonElement>('[data-r=plus]')!.disabled=day>=limit
 el('#r-reading').textContent=(dir===0?t('At this point Mars appears still before changing direction.','يبدو المريخ ساكنًا لحظة تغيّر الاتجاه.'):dir<0?t('As Earth overtakes Mars, the line of sight sweeps west. Neither orbit reverses.','بينما تتجاوز الأرض المريخ يتحرّك خط النظر غربًا. لا ينعكس مدار أي منهما.'):t('Mars appears to move east against the stars outside the two turns.','خارج الفترة بين نقطتي السكون يبدو المريخ متجهًا شرقًا أمام النجوم.'))+t(' A and B are ',' تسبق النقطة A الاصطفاف وتليه النقطة B بفارق ')+number(station)+t(' days either side of alignment.',' يوم.')
 el('#r-storage').textContent=blocked?t('Storage unavailable. This visit only.','التخزين غير متاح. ستبقى التغييرات لهذه الزيارة فقط.'):''
 }
 function seek(value:number){
 playing=false;day=Math.max(-limit,Math.min(limit,value));persist();draw()
 }
 slider.oninput=()=>{
 const v=Number(slider.value)
 seek(Math.abs(Math.abs(v)-station)<.05?Math.sign(v)*station:v)
 }
 root.onclick=e=>{
 const b=(e.target as Element).closest('button')
 if(!b)return
 const {r,stop,predict}=b.dataset
 if(stop!==undefined)seek(presets[Number(stop)])
 if(r==='plus'||r==='minus')seek(day+(r==='plus'?1:-1))
 if(r==='play'){
 if(!motion)return seek(day>=limit?-limit:day+5)
 if(day>=limit)day=-limit
 playing=!playing;persist();draw()
 }
 if(predict!==undefined){
 seek(10)
 const offset=observe(10).offset,ok=Number(predict)===Math.sign(offset)
 root.querySelectorAll('[data-predict]').forEach(k=>k.classList.remove('right','wrong'))
 b.classList.add(ok?'right':'wrong')
 el('#r-result').textContent=(ok?t('Correct. ','صحيح. '):t('Try again. ','حاول مجددًا. '))+t('Mars appears ','يبدو المريخ على بُعد ')+number(offset)+t('° west of its starting point. Faster Earth changes the viewing angle while Mars continues forward.','° غرب نقطة البداية. تغيّر الأرض الأسرع زاوية الرؤية بينما يتقدّم المريخ في مداره.')
 }
 }
 draw()
 return (dt:number)=>{
 if(!playing)return
 day=Math.min(limit,day+dt*12)
 if(day===limit)playing=false
 if(!playing||Math.abs(day-lastSave)>=1){persist();lastSave=day}
 draw()
 return playing
 }
 }
 return {html,attach}
}

