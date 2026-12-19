import {position,sector,readOrbit,wrap} from './kepler-model.ts'
import './kepler.css'
let state=readOrbit(''),blocked=false
try{state=readOrbit(sessionStorage.getItem('orbit-ellipse')||'')}catch{blocked=true}
export function saveOrbit(){
 try{sessionStorage.setItem('orbit-ellipse',JSON.stringify(state));blocked=false}catch{blocked=true}
}
export function resetOrbit(){state=readOrbit('');saveOrbit()}
window.addEventListener('pagehide',()=>{if(document.querySelector('.ka'))saveOrbit()})

export function areaScreen(ar:boolean,motion:boolean){
 const t=(en:string,arabic:string)=>ar?arabic:en
 const n=(x:number,d=2)=>x.toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:d})
 const button=(k:string,text:string)=>`<button data-ka="${k}" dir="${k==='prev'||k==='next'?'ltr':'auto'}">${text}</button>`
 const slider=(k:string,label:string,min:number,max:number)=>`<div class="ka-row"><label for="ka-${k}">${label}</label><b id="ka-${k}-value" dir="ltr"></b></div><input type="range" id="ka-${k}" dir="ltr" min="${min}" max="${max}" step="1">`
 const near=t('Periapsis','الحضيض'),far=t('Apoapsis','الأوج')
 const focus=t('Focus','البؤرة'),center=t('Center','المركز')
 const html=`<article class="ka">
 <div class="ka-row"><button class="back" data-act="/lab">${t('‹ Time lab','› مختبر الزمن')}</button><span>${t('Illustrative orbit · relative units','مدار افتراضي · وحدات نسبية')}</span></div>
 <h1>${t('Equal time, equal areas','زمن متساوٍ ومساحتان متساويتان')}</h1>
 <p>${t('Compare two equal intervals centered on the nearest and farthest points. Move the white dot to follow one orbit.','قارن فترتين متساويتين حول أقرب نقطة وأبعد نقطة. حرّك النقطة البيضاء لتتبّع دورة كاملة.')}</p>
 <div class="ka-layout"><section>
 <svg class="ka-orbit" viewBox="0 0 640 520" aria-hidden="true">
 <defs><pattern id="ka-grid" width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="#345262"/></pattern></defs>
 <rect width="640" height="520" fill="url(#ka-grid)"/>
 <path d="M50 260H590M320 16V504" stroke="#426275" stroke-dasharray="4 8"/>
 <ellipse id="ka-ellipse" cx="320" cy="260" rx="222" stroke="#718ca1" stroke-width="2"/>
 ${['near','far'].map(k=>`<g class="ka-${k}"><path class="ka-sector" fill="currentColor" fill-opacity=".21" stroke="currentColor" stroke-width="2"/><path class="ka-arc" stroke="currentColor" stroke-width="7"/></g>`).join('')}
 <line id="ka-ray" y1="260" stroke="#fff" stroke-width="2" stroke-dasharray="5 5"/>
 <g id="ka-labels"></g>
 <circle id="ka-body" r="10" stroke="#092437" stroke-width="4" fill="white"/>
 </svg>
 <div class="ka-buttons ka-jumps">${button('near',near)}${button('far',far)}</div>
 <div class="ka-row ka-position"><span id="ka-distance"></span><span id="ka-speed"></span></div>
 ${slider('time',t('Elapsed cycle','المنقضي من الدورة'),0,999)}
 <div class="ka-buttons">${button('prev','−1%')}${button('play','')}${button('next','+1%')}</div>
 </section><section class="ka-controls">
 ${slider('e',t('Eccentricity','الاختلاف المركزي'),0,80)}
 <div class="ka-buttons">${button('circle',t('Circle','دائرة'))}${button('default',t('Ellipse','بيضاوي'))}${button('max',t('Maximum','الأقصى'))}</div>
 ${slider('duration',t('Each interval · % of cycle','مدة كل فترة من الدورة'),4,32)}
 <table><thead><tr><th>${t('Interval','الفترة')}</th><th>${t('Area','المساحة')}</th><th>${t('Arc length','طول القوس')}</th></tr></thead><tbody>
 ${['near','far'].map(k=>`<tr class="ka-${k}"><th scope="row"></th><td></td><td></td></tr>`).join('')}
 </tbody></table>
 <p id="ka-result" role="status"></p><p id="ka-note"></p>
 </section></div>
 <details><summary>${t('How the model works','كيف نحسب المساحتين؟')}</summary>
 <p>${t('The semi-major axis and orbital period are each one unit. The focus is at (e, 0). The center is (0, 0). This is a fictional orbit with a uniformly advancing time fraction t.','نصف المحور الأكبر والدورة يساوي كل منهما وحدة واحدة. البؤرة عند (e, 0) والمركز عند (0, 0). المدار افتراضي وتتقدم نسبة الزمن t بانتظام.')}</p>
 <bdi dir="ltr">b = √(1 − e²) · x = cos E · y = b sin E</bdi>
 <p>${t('A thin triangle from the focus sweeps half the cross product of the radius and its change. Substituting the coordinates gives the differential below. Integrating from periapsis and dividing by the total area πb gives Kepler’s equation.','مساحة المثلث الدقيق تساوي نصف مقدار الضرب الاتجاهي بين متجه الموضع من البؤرة وتغيّره. بالتعويض نحصل على التفاضل أدناه. نكامل من الحضيض ونقسم على المساحة الكلية πb، فتنتج معادلة كبلر لأن المساحة تتناسب مع الزمن.')}</p>
 <bdi dir="ltr">dA = b(1 − e cos E)dE / 2<br>E − e sin E = 2πt</bdi>
 <p>${t('We solve for the eccentric anomaly E by bisection. It does not advance uniformly in an ellipse. For each interval we independently add 2,048 triangle areas from the focus and 2,048 chord lengths. We correct the leading error by adding one third of the difference from the 1,024-step sum. Values are rounded to four decimals. Speed is measured in length units per cycle.','نحسب الزاوية المساعدة E بالتنصيف. لا تتقدم بانتظام في المدار البيضاوي. نجمع لكل فترة مساحات ٢٠٤٨ مثلثًا رأسها البؤرة وأطوال ٢٠٤٨ وترًا بصورة مستقلة. نصحّح الخطأ بإضافة ثلث الفرق عن مجموع ١٠٢٤ خطوة ثم نقرّب لأربع منازل عشرية. السرعة بوحدات الطول لكل دورة.')}</p>
 </details></article>`
 function attach(){
 const root=document.querySelector<HTMLElement>('.ka')!
 const get=(q:string)=>root.querySelector<HTMLElement>(q)!
 const range=(k:string)=>get('#ka-'+k) as HTMLInputElement
 const btn=(k:string)=>get('[data-ka="'+k+'"]')
 const X=(x:number)=>320+222*x,Y=(y:number)=>260-222*y
 let playing=false
 function draw(){
 const {e,t:time}=state
 const p=position(e,time),r=Math.hypot(p.x-e,p.y)
 const ray=get('#ka-ray'),body=get('#ka-body')
 ray.setAttribute('x1',String(X(e)));ray.setAttribute('x2',String(X(p.x)));ray.setAttribute('y2',String(Y(p.y)))
 body.setAttribute('cx',String(X(p.x)));body.setAttribute('cy',String(Y(p.y)))
 get('#ka-distance').textContent=t('Focus distance ','البُعد عن البؤرة ')+n(r,3)
 get('#ka-speed').textContent=t('Speed ','السرعة ')+n(2*Math.PI*Math.sqrt(2/r-1),3)
 range('time').value=String(Math.floor(time*1000+1e-8))
 get('#ka-time-value').textContent=n(Math.floor(time*1000+1e-8)/10,1)+'%'
 range('time').setAttribute('aria-valuetext',get('#ka-time-value').textContent!)
 btn('play').textContent=motion?(playing?t('Pause','إيقاف'):t('Play','تشغيل')):t('Step 5%','خطوة ٥٪')
 }
 function measure(){
 const {e,duration}=state
 const a=sector(e,duration,0),b=sector(e,duration,.5)
 const f=X(e)
 get('#ka-ellipse').setAttribute('ry',String(222*Math.sqrt(1-e*e)))
 const names=e?[near,far]:[t('Right','اليمين'),t('Left','اليسار')]
 get('#ka-labels').innerHTML=`<path d="M312 260H328M320 252V268" stroke="#fff" stroke-width="3"/>
 <circle cx="${f}" cy="260" fill="#ffb046" r="9"/>
 <text x="320" y="302">${center}</text><text x="${f}" y="231" fill="#ffb046">${focus}</text>
 <path d="M570 62V221L548 245M70 62V221L92 245" stroke="#6a8899" stroke-dasharray="4 5"/>
 <text x="565" y="48" class="ka-near">${names[0]}</text><text x="75" y="48" class="ka-far">${names[1]}</text>`
 btn('near').textContent=t('Go to ','انتقل إلى ')+names[0]
 btn('far').textContent=t('Go to ','انتقل إلى ')+names[1]
 ;[a,b].forEach(({area,arc,path},i)=>{
 const coords=path.map(p=>X(p.x).toFixed(2)+' '+Y(p.y).toFixed(2)).join('L')
 root.querySelectorAll('.ka-sector')[i].setAttribute('d','M'+f+' 260L'+coords+'Z')
 root.querySelectorAll('.ka-arc')[i].setAttribute('d','M'+coords)
 const row=root.querySelectorAll<HTMLTableRowElement>('tbody tr')[i]
 row.cells[0].textContent=names[i]
 row.cells[1].textContent=area.toLocaleString(ar?'ar-EG':'en-US',{minimumFractionDigits:4,maximumFractionDigits:4})
 row.cells[2].textContent=n(arc,4)
 })
 range('e').value=String(e*100);range('duration').value=String(duration*100)
 get('#ka-e-value').textContent=n(e);get('#ka-duration-value').textContent=n(duration*100)+'%'
 range('e').setAttribute('aria-valuetext',n(e))
 range('duration').setAttribute('aria-valuetext',n(duration*100)+'%')
 get('#ka-result').textContent=e?t('Equal areas. Near periapsis the arc is '+n(a.arc/b.arc,3)+'× as long.','المساحتان متساويتان. طول قوس الحضيض يساوي '+n(a.arc/b.arc,3)+' ضعف طول قوس الأوج.'):t('Equal areas and equal arcs. The focus and center coincide.','تتساوى المساحتان والقوسان وتتطابق البؤرة مع المركز.')
 get('#ka-note').textContent=(e?t('Closer to the focus, the radius is shorter. The body must travel faster to sweep the same area.','قرب البؤرة يقصر نصف القطر، فيتحرك الجسم أسرع ليمسح المساحة نفسها.'):t('In a circle the speed is constant. There is no unique nearest or farthest point.','في الدائرة تثبت السرعة ولا توجد نقطة وحيدة للحضيض أو الأوج.'))+(blocked?t(' Session storage unavailable.',' تعذّر حفظ الجلسة.'):'')
 draw()
 }
 function stop(){playing=false;saveOrbit();draw()}
 range('time').oninput=()=>{state.t=+range('time').value/1000;stop()}
 range('e').oninput=()=>{state.e=+range('e').value/100;stop();measure()}
 range('duration').oninput=()=>{state.duration=+range('duration').value/100;stop();measure()}
 root.onclick=event=>{
 const key=(event.target as Element).closest<HTMLButtonElement>('[data-ka]')?.dataset.ka
 if(!key)return
 if(key==='near'||key==='far'){state.t=key==='near'?0:.5;stop();return}
 if(key==='play'&&motion){playing=!playing;saveOrbit();draw();return}
 if(['circle','default','max'].includes(key)){state.e=key==='circle'?0:key==='default'?.56:.8;stop();measure();return}
 state.t=wrap(Math.round((state.t+(key==='prev'?-.01:key==='play'?.05:.01))*1000)/1000)
 stop()
 }
 measure()
 return (dt:number)=>{if(playing){state.t=wrap(state.t+dt/20);draw()}return playing}
 }
 return {html,attach}
}




