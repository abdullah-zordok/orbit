import {bodies} from './domain.ts'
import {sprite} from './art.ts'
import {contacts,relativeRadius,reach,transitAt,readTransit} from './transit-model.ts'
import './transit.css'

let state=readTransit(''),blocked=false,substitute=false
try{state=readTransit(localStorage.getItem('orbit-transit')||'')}catch{blocked=true}
export function saveTransit(){
 try{localStorage.setItem('orbit-transit',JSON.stringify(state));blocked=false}catch{blocked=true}
}
export function resetTransit(){state=readTransit('');substitute=false;saveTransit()}
export function startTransit(a:number,b:number){
 substitute=!a||!b
 a=a||3;b=b||5
 if(a!==state.a||b!==state.b)state={...readTransit(''),a,b}
 saveTransit()
}
window.addEventListener('pagehide',()=>{if(document.querySelector('.tr-lab'))saveTransit()})
const keys=['a','b'] as const
type Side=typeof keys[number]
const radius=116,cx=180,cy=166,base=312,depth=92
let sun=''
export function transitScreen(ar:boolean,motion:boolean){
 if(!sun)sun=sprite(0,420).toDataURL()
 const t=(en:string,arabic:string)=>ar?arabic:en
 const num=(v:number,d=2)=>v.toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:d})
 const name=(id:number)=>bodies[id][ar?'ar':'en']
 const percent=(v:number)=>num(v*100,6)+'%'
 const ppm=(v:number)=>num(v,v<1?4:2)+t(' ppm',' ج.م')
 const btn=(id:string,label:string)=>`<button data-tr="${id}">${label}</button>`
 function panel(k:Side){
 return `<section id="tr-${k}">
 <select aria-label="${k==='a'?t('First transit','العبور الأول'):t('Second transit','العبور الثاني')}">${bodies.slice(1).map((_,i)=>`<option value="${i+1}">${name(i+1)}</option>`).join('')}</select>
 <svg viewBox="0 0 360 426" aria-hidden="true">
 <image href="${sun}" x="-98.4" y="-112.4" width="556.8" height="556.8" class="tr-star"/>
 <path class="tr-path" stroke="#fafafa" stroke-width="1.5" stroke-dasharray="5 7" opacity=".7"/>
 <g class="tr-shadow"><circle class="tr-planet" fill="#020608"/><circle class="tr-ring" stroke="#4de5ff" stroke-width="2" stroke-dasharray="4 3"/></g>
 <path d="M23.4 312H336.6M23.4 358H336.6M23.4 404H336.6" stroke="#28404f"/>
 <path class="tr-fill" opacity=".09"/>
 <path class="tr-line" stroke-width="3.5" stroke-linejoin="round"/>
 <path class="tr-cursor" d="M0 303V413" stroke="#cfe7f3" stroke-width="1.75" stroke-dasharray="3 4"/>
 <circle class="tr-dot" r="5.5" stroke="#07101a" stroke-width="2"/>
 </svg>
 <div class="tr-domain" dir="ltr"><bdi dir="ltr"></bdi> – <bdi dir="ltr"></bdi></div>
 <div class="tr-value"><strong dir="ltr"></strong><span></span></div>
 <b class="tr-phase"></b>
 <div class="tr-contacts">${btn('in'+k,t('Entry','الدخول'))}${btn('out'+k,t('Exit','الخروج'))}</div>
 </section>`
 }
 const html=`<article class="tr-lab">
 <div class="tr-top"><button class="back" data-act="/compare">${t('‹ Size comparison','› مقارنة الحجم')}</button><button data-act="/sun-disks">${t('Sun from orbit','الشمس من المدار')}</button></div>
 <div class="my-entry"><h1>${t('Transit light curves','منحنيات ضوء العبور')}</h1><button data-act="/mystery">${t('Mystery planet challenge','تحدّي الكوكب المجهول')} ✦</button></div>
 <p>${t('Two separate passes across the same Sun, seen by a distant observer. Drag either view to trace the remaining light.','عبوران منفصلان أمام الشمس نفسها كما يراهما راصد بعيد. اسحب أيّ مشهد لتتبّع الضوء المتبقي.')}</p>
 <div class="tr-tools">${btn('pair',t('Earth & Jupiter','الأرض والمشتري'))}${btn('zoom',t('Magnify small dips','كبّر الفروق الصغيرة'))}${btn('ring',t('Locator rings','حلقات التحديد'))}</div>
 <p class="tr-scale"></p>
 <div class="tr-duo">${panel('a')}${panel('b')}</div>
 <div class="tr-top"><label for="tr-position">${t('Path position','موضع العبور')}</label><span id="tr-pos" dir="ltr"></span></div>
 <input type="range" id="tr-position" dir="ltr" min="-1.35" max="1.35" step="0.001">
 <div class="tr-tools">${btn('play','')}${btn('limb',t('Solar limb','حافة الشمس'))}${btn('middle',t('Midpoint','المنتصف'))}${btn('rewind',t('Start','البداية'))}</div>
 <div class="tr-top"><label for="tr-impact">${t('Offset · solar radii','البُعد عن المركز · أنصاف أقطار شمسية')}</label><span id="tr-offset-value"></span></div>
 <input type="range" id="tr-impact" min="0" max="1.2" step=".001" dir="ltr">
 <div class="tr-tools">${btn('center',t('Central','مركزي'))}${btn('graze',t('Grazing','جزئي'))}${btn('miss',t('Miss','بلا عبور'))}</div>
 <p id="tr-message" role="status"></p><p id="tr-warn" role="status"></p>
 <details><summary>${t('Read the curves & assumptions','قراءة المنحنيات والافتراضات')}</summary>
 <p>${t('Each upper line is 100% of the light. The lower limit is printed beneath each curve. The horizontal axis follows the same position on a straight path at constant speed, not an observing date or a real duration. Each pass is independent.','يمثّل الخط العلوي كامل الضوء ويظهر الحد الأدنى للتدريج أسفل كل منحنى. يتتبع المحور الأفقي الموضع نفسه على مسار مستقيم بسرعة ثابتة. كل عبور مستقل ولا يمثّل مدة فعلية أو موعد رصد.')}</p>
 <p>${t('The dark disks use the planet-to-Sun diameter ratio. The cyan locator is enlarged for visibility only. The fraction lost is the overlapping area divided by the area of the Sun. We assume uniform brightness despite the decorative texture, opaque planets and no rings. One part per million (ppm) is 0.0001%.','تتبع الأقراص الداكنة نسبة قطر الكوكب إلى قطر الشمس. الحلقة السماوية مكبّرة لتحديد الموضع فقط. الفقد يساوي مساحة التقاطع مقسومة على مساحة قرص الشمس. نفترض سطوعًا موحّدًا رغم الخامة الفنية وكواكب معتمة بلا حلقات. الجزء في المليون (ج.م) يساوي ٠٫٠٠٠١٪.')}</p>
 <a href="https://science.nasa.gov/exoplanets/whats-a-transit/" target="_blank" rel="noopener">NASA ↗</a></details></article>`


 function attach(){
 const root=document.querySelector<HTMLElement>('.tr-lab')!
 const el=(q:string)=>root.querySelector<HTMLElement>(q)!
 const inPanel=(k:Side,q:string)=>el('#tr-'+k+' '+q)
 const btn=(k:string)=>root.querySelector<HTMLButtonElement>('[data-tr="'+k+'"]')!
 const range=root.querySelector<HTMLInputElement>('#tr-position')!,impact=root.querySelector<HTMLInputElement>('#tr-impact')!
 let active=false
 const scales={a:1,b:1}
 function prepare(){
 const {a,b,zoom,ring}=state
 btn('zoom').setAttribute('aria-pressed',String(zoom))
 btn('ring').setAttribute('aria-pressed',String(ring))
 el('.tr-scale').textContent=(zoom?t('Separate light scales','تدريج ضوء مستقل لكل منحنى'):t('Shared light scale','تدريج ضوء مشترك'))+t(' · remaining % and loss in ppm',' · الضوء المتبقي والفقد بالأجزاء في المليون')
 btn('limb').disabled=state.impact>1
 const peak=(id:number)=>transitAt(id,0,state.impact).loss
 const shared=Math.max(peak(a),peak(b))
 keys.forEach(k=>{
 const id=state[k],r=relativeRadius(id),y=cy-radius*state.impact
 const max=(zoom?peak(id):shared)||Math.max(relativeRadius(a)**2,relativeRadius(b)**2)
 scales[k]=max*1.15
 const select=inPanel(k,'select') as HTMLSelectElement
 select.value=String(id)
 inPanel(k,'.tr-path').setAttribute('d',`M23.4 ${y}H336.6`)
 inPanel(k,'.tr-planet').setAttribute('r',String(radius*r))
 inPanel(k,'.tr-ring').setAttribute('r',String(ring?Math.max(radius*r+5,9):0))
 let path=''
 const samples=Array.from({length:541},(_,i)=>(i-270)/200)
 for(const d of [1-r,1,1+r]){
 if(d<state.impact)continue
 const x=Math.sqrt((d-state.impact)*(d+state.impact))
 samples.push(-x,x)
 }
 for(const [i,x] of samples.sort((a,b)=>a-b).entries()){
 path+=(i?'L':'M')+(cx+radius*x).toFixed(2)+' '+(base+depth*transitAt(id,x,state.impact).loss/scales[k]).toFixed(3)
 }
 inPanel(k,'.tr-line').setAttribute('d',path)
 inPanel(k,'.tr-fill').setAttribute('d',path+'Z')
 inPanel(k,'.tr-domain bdi:first-child').textContent=percent(1-scales[k])
 inPanel(k,'.tr-domain bdi:last-child').textContent=percent(1)
 const edge=contacts(id,state.impact)
 for(const part of ['in','out']){
 const b=btn(part+k)
 b.disabled=edge===null
 b.setAttribute('aria-label',b.textContent+' · '+name(id))
 }
 })
 }
 function draw(){
 const {x}=state,u=cx+radius*x
 range.value=String(x);impact.value=String(state.impact)
 el('#tr-offset-value').textContent=num(state.impact,3)
 el('#tr-pos').textContent=num(100*(x+reach)/(2*reach),2)+'%'
 range.setAttribute('aria-valuetext',el('#tr-pos').textContent!)
 btn('play').textContent=x>=reach?t('Replay','إعادة'):active?t('Pause','إيقاف'):motion?t('Play','تشغيل'):t('Next step','خطوة تالية')
 const words={inside:t('Inside disk','داخل القرص'),partial:t('Partial overlap','تداخل جزئي'),contact:t('Contact','تماس'),off:t('Outside disk','خارج القرص')}
 keys.forEach(k=>{
 const id=state[k],v=transitAt(id,x,state.impact)
 inPanel(k,'.tr-shadow').setAttribute('transform',`translate(${u} ${cy-radius*state.impact})`)
 inPanel(k,'.tr-cursor').setAttribute('transform',`translate(${u} 0)`)
 inPanel(k,'.tr-dot').setAttribute('cx',String(u))
 inPanel(k,'.tr-dot').setAttribute('cy',String(base+depth*v.loss/scales[k]))
 inPanel(k,'.tr-value strong').textContent=percent(v.remaining)
 inPanel(k,'.tr-value span').textContent=ppm(v.ppm)
 inPanel(k,'.tr-phase').textContent=contacts(id,state.impact)===null?t('No transit','لا عبور'):words[v.phase]
 })
 el('#tr-warn').textContent=blocked?t('Storage unavailable · this visit only','التخزين غير متاح · لهذه الزيارة فقط'):substitute?t('Sun cannot transit itself. Showing a planet instead.','لا تعبر الشمس أمام نفسها. استُخدم كوكب بدلًا منها.'):''
 }
 function update(){
 active=false;saveTransit();prepare();draw()
 const {a,b,impact}=state
 const first=transitAt(a,0,impact).ppm,second=transitAt(b,0,impact).ppm
 el('#tr-message').textContent=first===0&&second===0?t('Both paths miss the Sun. Move toward the center to see a dip.','المساران خارج الشمس. قرّب المسار من المركز لرؤية انخفاض الضوء.'):t('Peak loss · ','أقصى فقد · ')+name(a)+' '+ppm(first)+' · '+name(b)+' '+ppm(second)
 }
 function seek(x:number){
 state.x=Math.max(-reach,Math.min(reach,x));active=false;saveTransit();draw()
 }
 keys.forEach(k=>{
 const picker=inPanel(k,'select') as HTMLSelectElement
 picker.onchange=()=>{state[k]=+picker.value;substitute=false;update()}
 const svg=root.querySelector<SVGSVGElement>('#tr-'+k+' svg')!
 function drag(e:PointerEvent){
 const rect=svg.getBoundingClientRect()
 seek(((e.clientX-rect.left)/rect.width*360-cx)/radius)
 }
 svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);drag(e)}
 svg.onpointermove=e=>{if(svg.hasPointerCapture(e.pointerId))drag(e)}
 })
 range.oninput=()=>seek(+range.value)
 impact.oninput=()=>{state.impact=+impact.value;update()}
 root.onclick=e=>{
 const key=(e.target as Element).closest<HTMLButtonElement>('[data-tr]')?.dataset.tr
 if(!key)return
 if(key==='play'){
 if(state.x===reach)seek(-reach)
 if(!motion)return seek(state.x+.1)
 active=!active;saveTransit();draw();return
 }
 if(key==='limb')return seek(-Math.sqrt(Math.max(0,1-state.impact**2)))
 if(key==='middle'||key==='rewind')return seek(key==='middle'?0:-reach)
 if(key.startsWith('in')||key.startsWith('out')){
 const edge=contacts(state[key.slice(-1) as Side],state.impact)
 if(edge!==null)seek(key.startsWith('in')?-edge:edge)
 return
 }
 if(key==='pair'){state=readTransit('');substitute=false}
 if(key==='ring')state.ring=!state.ring
 if(key==='zoom')state.zoom=!state.zoom
 if(['center','graze','miss'].includes(key)){state.x=0;state.impact=key==='center'?0:key==='graze'?1:1.2}
 update()
 }
 update()
 return (dt:number)=>{
 if(!active)return
 state.x=Math.min(reach,state.x+dt*.24)
 if(state.x===reach){active=false;saveTransit()}
 draw()
 return active
 }
 }
 return {html,attach}
}




