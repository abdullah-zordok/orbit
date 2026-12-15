import {degrees,initialPair,parallax,readPair} from './parallax-model.ts'
import './parallax.css'

let state=initialPair(),blocked=false
try{state=readPair(sessionStorage.getItem('orbit-parallax')||'')}catch{blocked=true}
function save(){
 try{sessionStorage.setItem('orbit-parallax',JSON.stringify(state));blocked=false}catch{blocked=true}
}
export function resetParallax(){state=initialPair();save()}
const stars=Array.from({length:116},(_,i)=>`<circle cx="${(i*137.83)%520}" cy="${(i*i*8.27+19)%275}" r="${i%9===0?1.8:.95}" opacity="${.25+i%6*.1}"/>`).join('')

export function parallaxScreen(ar:boolean){
 const t=(en:string,arabic:string)=>ar?arabic:en
 const num=(v:number,d=2)=>v.toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:d})
 const angle=(v:number)=>num(degrees(v),3)+'°'
 const btn=(id:string,label:string)=>`<button data-px="${id}">${label}</button>`
 const control=(id:string,label:string,min:number,max:number)=>`<div class="px-row"><label for="px-${id}">${label}</label><b id="px-${id}-out"></b></div><input id="px-${id}" type="range" min="${min}" max="${max}" step=".1" dir="ltr">`
 const html=`<article class="px-lab">
 <div class="px-row"><button data-act="/lab" class="back">${t('‹ Time lab','› مختبر الزمن')}</button><span>${t('Simulation · relative units','محاكاة · وحدات نسبية')}</span></div>
 <h1>${t('Distance by parallax','قياس البُعد باختلاف المنظر')}</h1>
 <p>${t('Move from A to B. Your sightline turns left toward the fixed target, while the distant stars keep their direction.','انتقل من A إلى B. يميل خط نظرك إلى اليسار نحو الهدف الثابت، بينما تبقى النجوم البعيدة في اتجاهها.')}</p>
 <div class="px-switch" dir="ltr">${btn('a',t('A · Left','A · اليسار'))}${btn('both',t('Overlay','تراكب'))}${btn('b',t('B · Right','B · اليمين'))}</div>
 <div class="px-grid">
 <section><h2>${t('From above','من الأعلى')}</h2><svg id="px-top" viewBox="0 0 520 282" aria-hidden="true"></svg></section>
 <section><h2>${t('Sky · fixed reference','السماء · مرجع ثابت')}</h2>
 <svg viewBox="0 0 520 282" id="px-sky" aria-hidden="true">
 <g fill="#d4f4ff" id="px-stars">${stars}</g>
 <path d="M260 15V228" stroke="#b6d9ed" stroke-dasharray="5 6"/>
 <path d="M22 140H498M22 228H498" stroke="#527487"/>
 ${[-60,-30,0,30,60].map(v=>`<path d="M${260+v*3.4} 223v11" stroke="#a5c4d5"/><text x="${260+v*3.4}" y="262">${v>0?'+':''}${v}°</text>`).join('')}
 <g id="px-points"></g></svg></section></div>
 <div class="px-metrics">
 <div>${t('Full shift · θ','الانتقال الكامل · θ')}<strong id="px-full" dir="ltr"></strong></div>
 <div>${t('Half angle · p','نصف الزاوية · p')}<strong id="px-half" dir="ltr"></strong></div>
 <div>${t('Recovered distance','البُعد المستنتج')}<strong id="px-measure"></strong></div></div>
 <div class="px-controls">
 <section>${control('base',t('Baseline · L','طول القاعدة · L'),0,8)}
 ${control('distance',t('Target distance · D','بُعد الهدف · D'),2,24)}</section>
 <section><p id="px-read" role="status"></p><p id="px-tip"></p>
 <div class="px-actions">${btn('double',t('Double distance','ضاعف البُعد'))}${btn('reset',t('Reset','إعادة ضبط'))}</div></section>
 </div>
 <details><summary>${t('How to recover distance','كيف نستنتج البُعد؟')}</summary>
 <p>${t('The observers sit equally far from the midpoint, looking along parallel reference axes. The target lies on the perpendicular bisector. Each right triangle has opposite side L/2 and adjacent side D.','يقع الراصدان على مسافتين متساويتين من المنتصف، ومحورا الرصد متوازيان. يقع الهدف على العمود المنصّف للقاعدة. في كل مثلث قائم يساوي الضلع المقابل نصف القاعدة والمجاور بُعد الهدف عن المنتصف.')}</p>
 <bdi dir="ltr">p = θ / 2 &nbsp; · &nbsp; tan(p) = L / (2D)<br>D = L / [2 tan(θ / 2)]</bdi>
 <p id="px-work"></p>
 <p>${t('With the baseline fixed, doubling D halves the tangent of the half angle. The angle itself need not halve.','عند ثبات القاعدة ومضاعفة البُعد، ينخفض ظلّ نصف الزاوية إلى النصف. أمّا الزاوية نفسها فلا يلزم أن تنخفض إلى النصف.')}</p>
 <p>${t('The top diagram fits the geometry to its frame. The sky keeps a fixed angular scale and an ideal distant background. Marker sizes are illustrative. Calculations use unrounded radians. This is a geometric simulation only.','يتكيّف مقياس الرسم العلوي لاحتواء المثلث. يبقى تدريج السماء الزاوي ثابتًا مع خلفية بعيدة مثالية. أحجام العلامات توضيحية. يستخدم الحساب الزوايا بالراديان قبل التقريب. النموذج تمرين هندسي فقط.')}</p></details></article>`
 function attach():undefined{
 const root=document.querySelector<HTMLElement>('.px-lab')!
 const el=(id:string)=>root.querySelector<HTMLElement>('#px-'+id)!
 const range=(k:string)=>el(k) as HTMLInputElement
 const button=(id:string)=>root.querySelector<HTMLButtonElement>('[data-px="'+id+'"]')!
 function draw(){
 const {base,distance,mode}=state,v=parallax(base,distance)
 const scale=Math.min(176/distance,390/Math.max(base,1)),dx=scale*base/2
 const y=223-scale*distance
 const shift=degrees(v.half)*3.4
 const opacity=(k:string)=>mode==='both'||mode===k?1:.12
 const side=['a','b']
 const old=state.previous?parallax(base,state.previous):null
 const ghosts=old?[-1,1].map(sign=>`<circle class="px-ghost" cx="${260+sign*degrees(old.half)*3.4}" cy="140" r="16" stroke="#fff" stroke-width="2" stroke-dasharray="4 5"/>`).join(''):''
 for(const k of [...side,'both'])button(k).setAttribute('aria-pressed',String(mode===k))
 for(const key of ['base','distance'] as const){
 range(key).value=String(state[key]);el(key+'-out').textContent=num(state[key])
 }
 el('top').innerHTML=`<path d="M260 ${y}V223M${260-dx} 223H${260+dx}" stroke="#9aadbf" stroke-dasharray="6 4" stroke-width="2"/>
 <path d="M260 ${y}L${260-dx} 223H${260+dx}Z" fill="#43d9ff" opacity=".08"/>
 ${side.map((k,i)=>{
 const x=260+(i?dx:-dx),label=i?464:56
 return `<g class="px-${k}" opacity="${opacity(k)}">
 <path data-ray="${k}" d="M${x} 223L260 ${y}" stroke="currentColor" stroke-width="3"/>
 <path d="M${x} 223L${label} 250" stroke="currentColor" stroke-dasharray="3 4"/>
 <circle cx="${x}" cy="223" r="7" fill="currentColor"/>
 <text x="${label}" y="271">${k.toUpperCase()}</text></g>`
 }).join('')}
 <circle cx="260" cy="${y}" r="10" fill="#fff"/><circle cx="260" cy="${y}" r="16" stroke="#ebfbff"/>
 <text x="260" y="${y-24}">${t('Target','الهدف')}</text>
 ${!base?'<circle class="px-coincident" cx="260" cy="223" r="10" fill="white"/>':''}
 <text x="260" y="269">${base?'↔ '+num(base):'A + B'}</text>`
 el('points').innerHTML=ghosts+side.map((k,i)=>{
 const x=260+(i?-shift:shift),label=260+(i?-1:1)*Math.max(42,shift)
 return `<g class="px-${k}" opacity="${opacity(k)}">
 <path d="M${x} 140L${label} 68" stroke="currentColor" stroke-width="2"/>
 <text x="${label}" y="56">${k.toUpperCase()}</text>
 <circle data-point="${k}" cx="${x}" cy="140" r="${!i&&mode==='both'&&shift<12?14:9}" stroke="currentColor" stroke-width="3" fill="#071824"/></g>`
 }).join('')+(!base?'<circle class="px-coincident" cx="260" cy="140" r="15" fill="#fff"/>':'')+`<path d="M${260-shift} 182h${2*shift}M${260-shift} 174v16M${260+shift} 174v16" stroke="#f7fbff" stroke-width="2"/>`
 el('full').textContent=angle(v.full)
 el('half').textContent=angle(v.half)
 el('measure').textContent=v.inferred===null?t('Unknown','غير محدّد'):num(v.inferred,3)
 el('read').textContent=base?t('From A the target appears '+angle(v.half)+' right of center. From B it appears equally far left.','من A يظهر الهدف على يمين المرجع بمقدار '+angle(v.half)+'، ومن B على يساره بالمقدار نفسه.'):t('The observers coincide. With zero shift, distance cannot be determined.','يتطابق الراصدان وينعدم الانتقال، فلا يمكن استنتاج البُعد.')
 el('tip').textContent=!base?t('Increase the baseline to separate A and B.','زِد طول القاعدة لفصل موضعي الرصد.'):old?t('Dashed rings show the previous positions. Full shift fell from '+angle(old.full)+' to '+angle(v.full)+'.','الحلقتان المتقطّعتان للموضعين السابقين. انخفض الانتقال الكامل من '+angle(old.full)+' إلى '+angle(v.full)+'.'):distance>12?t('Set distance to 12 or less to double it.','اختر بُعدًا لا يتجاوز ١٢ لمضاعفته.'):t('Try doubling the distance with the same baseline.','جرّب مضاعفة بُعد الهدف مع ثبات طول القاعدة.')
 button('double').textContent=old?t('Undo doubling','تراجع عن المضاعفة'):t('Double distance','ضاعف البُعد')
 button('double').disabled=!old&&(distance>12||!base)
 el('work').textContent=base?t('Using the unrounded half angle gives D = ','باستخدام نصف الزاوية قبل التقريب نحصل على البُعد ')+num(v.inferred!):t('No triangle can be solved at zero baseline.','عند قاعدة صفرية لا يتكوّن مثلث يمكن حلّه.')
 if(blocked)el('tip').textContent+=t(' Storage unavailable.',' تعذّر التخزين.')
 }
 function update(){save();draw()}
 for(const k of ['base','distance'] as const)range(k).oninput=()=>{state[k]=+range(k).value;state.previous=0;update()}
 root.onclick=e=>{
 const k=(e.target as Element).closest<HTMLButtonElement>('[data-px]')?.dataset.px
 if(!k)return
 if(k==='reset')state=initialPair()
 else if(k==='double'){
 if(state.previous){state.distance=state.previous;state.previous=0}
 else{state.previous=state.distance;state.distance*=2}
 }
 else state.mode=k
 update()
 }
 draw()
 }
 return {html,attach}
}



