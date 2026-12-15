import {bodies} from './domain.ts'
import {sprite,canvas} from './art.ts'
import {at,projection,orbits,field,readDisks,fitZoom,inspectZoom,logPosition} from './sun-model.ts'
import './sun-disks.css'

let data=readDisks(''),blocked=false,substituted=false
try{data=readDisks(localStorage.getItem('orbit-disks')||'')}catch{blocked=true}
function save(){
 try{localStorage.setItem('orbit-disks',JSON.stringify(data));blocked=false}catch{blocked=true}
}
export function selectedDisks(){return [data.a,data.b] as const}
export function resetDisks(){data=readDisks('');substituted=false;save()}
export function startDisks(a:number,b:number){
 substituted=!a||!b
 data={v:1,a:a||3,b:b||3,zoom:1}
 save()
}
let source:HTMLCanvasElement
function paint(target:HTMLCanvasElement,id:number,zoom:number){
 if(!source){
 source=canvas(480)
 source.getContext('2d')!.drawImage(sprite(0,480),-336,-336)
 }
 const {diameter}=projection(id,zoom)
 const ctx=target.getContext('2d')!
 ctx.setTransform(2,0,0,2,400,320)
 ctx.clearRect(-200,-160,400,320)
 ctx.setLineDash([]);ctx.strokeStyle='#223e50';ctx.lineWidth=.8
 ctx.beginPath();ctx.moveTo(-200,0);ctx.lineTo(200,0);ctx.moveTo(0,-160);ctx.lineTo(0,160);ctx.stroke()
 for(let i=-9;i<=9;i++){
 const len=i%5===0?9:4
 ctx.beginPath();ctx.moveTo(i*20,160);ctx.lineTo(i*20,160-len);ctx.moveTo(i*20,-160);ctx.lineTo(i*20,-160+len);ctx.stroke()
 }
 ctx.drawImage(source,-diameter/2,-diameter/2,diameter,diameter)
 const radius=projection(3,zoom).diameter/2
 if(radius<=160){
 ctx.setLineDash([5,5]);ctx.strokeStyle='#031825';ctx.lineWidth=4
 ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke()
 ctx.strokeStyle='#64e6ff';ctx.lineWidth=2;ctx.stroke()
 }
}
export function diskScreen(ar:boolean){
 const t=(en:string,a:string)=>ar?a:en
 const num=(x:number,d=2)=>x.toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:d})
 const name=(i:number)=>bodies[i][ar?'ar':'en']
 const deg=(n:number)=>num(n,4)+'°'
 const times=(n:number)=>num(n,n<.01?6:n<1?4:3)+'×'
 const btn=(k:string,label:string)=>`<button data-disk="${k}">${label}</button>`
 const keys=['a','b'] as const
 const picker=(key:string)=>`<select id="disk-${key}" aria-label="${key==='a'?t('First orbit','المدار الأول'):t('Second orbit','المدار الثاني')}">${orbits.map(i=>`<option value="${i}">${name(i)}</option>`).join('')}</select>`
 const html=`<article class="disks">
 <div class="ds-top"><button data-act="/compare" class="back">${t('‹ Size comparison','› مقارنة الحجم')}</button>${btn('earth',t('Compare with Earth','قارن بالأرض'))}</div>
 <h1>${t('The Sun from each orbit','الشمس من كل مدار')}</h1>
 <p>${t('One angular scale for both disks. The illustration shows size only, not real sky color or brightness.','مقياس زاوي واحد للقرصين. الرسم يوضّح الحجم فقط ولا يحاكي لون السماء أو سطوعها.')}</p>
 <button class="tr-open" data-act="/transit">${t('Compare transits →','قارن العبور ←')}</button>
 <div class="ds-pick">${picker('a')}<button data-disk="swap" aria-label="${t('Swap orbits','اعكس المدارين')}">⇄</button>${picker('b')}</div>
 <p id="ds-warning" role="status"></p>
 <div class="ds-scenes">${keys.map(k=>`<section><canvas width="800" height="640" id="disc-${k}" aria-hidden="true"></canvas><span id="clip-${k}"></span><h2 id="name-${k}"></h2><strong id="deg-${k}" dir="ltr"></strong><small id="rel-${k}"></small></section>`).join('')}</div>
 <div class="ds-top ds-legend"><span id="ds-guide"></span><span id="ds-field"></span></div>
 <div class="ds-zoom"><label for="ds-range">${t('Shared zoom','تكبير مشترك')} <b id="ds-factor" dir="ltr"></b></label>
 <input id="ds-range" dir="ltr" type="range" min="1" max="64" step="0.1">
 ${btn('fit',t('Fit both disks','أظهر القرصين'))}${btn('reset',t('Reset zoom','إلغاء التكبير'))}</div>
 <div class="ds-inspect">${btn('inspect',t('Zoom to smaller disk','كبّر القرص الأصغر'))}<span id="ds-inspect-note"></span></div>
 <div id="ds-summary" role="status"></div>
 <section class="ds-power">
 <h2>${t('Relative solar irradiance','شدة الإشعاع الشمسي النسبية')}</h2>
 <p>${t('Earth = 1×. Each step on this logarithmic scale multiplies the power per unit area by ten.','الأرض = ١×. كل مسافة متساوية على التدريج اللوغاريتمي تمثّل عشرة أضعاف القدرة الواردة لكل وحدة مساحة.')}</p>
 ${keys.map(k=>`<div class="ds-level"><span id="flux-name-${k}"></span><b id="flux-${k}" dir="ltr"></b><div class="ds-track" dir="ltr"><i id="point-${k}"></i></div></div>`).join('')}
 <div class="ds-marks" dir="ltr">${[.001,.01,.1,1,10].map(v=>`<span>${num(v,3)}×</span>`).join('')}</div>
 </section>
 <details class="ds-table"><summary>${t('All eight orbits · choose the second','المدارات الثمانية · اختر المدار الثاني')}</summary>
 <table><thead><tr><th>${t('Orbit','المدار')}</th><th>${t('Angular diameter','القطر الزاوي')}</th><th>${t('Irradiance','شدة الإشعاع')}</th></tr></thead>
 <tbody>${orbits.map(i=>`<tr><th scope="row">${btn('orbit'+i,name(i))}</th><td><bdi dir="ltr">${deg(at(i).angle)}</bdi></td><td><bdi dir="ltr">${times(at(i).flux)}</bdi></td></tr>`).join('')}</tbody></table></details>
 <details><summary>${t('Geometry & assumptions','الهندسة والافتراضات')}</summary>
 <p>${t('We take the Sun’s radius and the mean Sun–planet distances from ORBIT. Tangents to a sphere give the angular diameter. Irradiance is power per unit area perpendicular to the rays. It follows the inverse-square law.','نستخدم نصف قطر الشمس ومتوسطات بُعد الكواكب عنها من بيانات المشروع. تحدّد المماسات للكرة القطر الزاوي. شدة الإشعاع هي القدرة الواردة لكل وحدة مساحة عمودية على الأشعة، وتتناسب عكسيًا مع مربع المسافة.')}</p>
 <p dir="ltr">θ = 2 asin(R☉ / d) · F / F⊕ = (d⊕ / d)²</p>
 <p>${t('Assumes constant solar output and mean orbital distances. No atmospheric, surface or observational effects. Zoom changes the drawing only.','نفترض ثبات قدرة الشمس ومتوسط البعد المداري. لا نحسب آثار الغلاف الجوي أو السطح أو ظروف الرصد. التكبير يغيّر الرسم وحده.')}</p></details></article>`


 function attach(){
 const root=document.querySelector<HTMLElement>('.disks')!
 const el=(q:string)=>root.querySelector<HTMLElement>(q)!
 const range=root.querySelector<HTMLInputElement>('#ds-range')!
 function render(){
 const {a,b,zoom}=data
 for(const k of keys){
 const id=data[k],p=at(id),view=projection(id,zoom)
 root.querySelector<HTMLSelectElement>('#disk-'+k)!.value=String(id)
 const c=root.querySelector<HTMLCanvasElement>('#disc-'+k)!
 paint(c,id,zoom)
 el('#clip-'+k).textContent=view.cropped?t('Cropped','القرص مقصوص'):''
 el('#name-'+k).textContent=name(id)+t(' · angular diameter',' · القطر الزاوي')
 el('#deg-'+k).textContent=deg(p.angle)
 el('#rel-'+k).textContent=times(p.angle/at(3).angle)+t(' Earth view',' قياسًا بالأرض')
 el('#flux-name-'+k).textContent=name(id)
 el('#flux-'+k).textContent=times(p.flux)
 el('#point-'+k).style.left=logPosition(p.flux)+'%'
 }
 range.value=String(zoom)
 range.setAttribute('aria-valuetext',times(zoom))
 el('#ds-factor').textContent=times(zoom)
 const focus=inspectZoom(a,b)
 el('#ds-inspect-note').textContent=times(focus)+(projection(a,focus).cropped||projection(b,focus).cropped?t(' · larger disk will be cropped',' · سيُقص القرص الأكبر'):t(' · both disks fit',' · يظهر القرصان كاملين'))
 el('#ds-guide').textContent=(projection(3,zoom).cropped?t('Earth ring out of frame','حلقة الأرض خارج الإطار'):t('Earth ring','حلقة الأرض'))+' · '+deg(at(3).angle)
 el('#ds-field').textContent=t('Vertical field · ','المجال الرأسي · ')+deg(field/zoom)
 el('#ds-warning').textContent=blocked?t('Storage unavailable. This visit only.','التخزين غير متاح. لهذه الزيارة فقط.'):substituted?t('The Sun has no viewing orbit. Earth was substituted.','الشمس ليست مدار رصد. استُخدمت الأرض بدلًا منها.'):''
 const near=at(a).angle>=at(b).angle?a:b,far=near===a?b:a
 el('#ds-summary').textContent=a===b?t('Same orbit. Both measurements match.','المدار نفسه. تتساوى القراءتان.'):t('From '+name(near)+' compared with '+name(far)+', angular diameter is '+times(at(near).angle/at(far).angle)+' as large and irradiance is '+times(at(near).flux/at(far).flux)+' as high.','من مدار '+name(near)+' مقارنة بمدار '+name(far)+'، نسبة القطر الزاوي '+times(at(near).angle/at(far).angle)+' ونسبة شدة الإشعاع '+times(at(near).flux/at(far).flux)+'.')
 root.querySelectorAll<HTMLButtonElement>('.ds-table button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.disk==='orbit'+b)))
 }
 function change(){substituted=false;save();render()}
 range.oninput=()=>{data.zoom=+range.value;change()}
 for(const k of keys)root.querySelector<HTMLSelectElement>('#disk-'+k)!.onchange=e=>{
 const id=Number((e.target as HTMLSelectElement).value)
 if(orbits.includes(id))data[k]=id
 change()
 }
 root.onclick=e=>{
 const k=(e.target as Element).closest<HTMLButtonElement>('[data-disk]')?.dataset.disk
 if(!k)return
 if(k==='swap')[data.a,data.b]=[data.b,data.a]
 if(k==='fit')data.zoom=fitZoom(data.a,data.b)
 if(k==='reset')data.zoom=1
 if(k==='inspect')data.zoom=inspectZoom(data.a,data.b)
 if(k==='earth'){if(data.a!==3)data.b=3;data.zoom=1}
 if(k.startsWith('orbit')){
 data.b=+k.slice(5)
 data.zoom=fitZoom(data.a,data.b)
 change()
 el('#disk-b').focus({preventScroll:true})
 el('.ds-pick').scrollIntoView({block:'start',behavior:'instant'})
 return
 }
 change()
 }
 render()
 return ()=>{}
 }
 return {html,attach}
}


