import {declination,rad} from './daylight.ts'
import {noonShadow,shadowLimit} from './shadow-model.ts'
import './shadow.css'

export function shadowScreen(ar:boolean,year:{lat:number,turn:number},save:()=>boolean){
 const t=(en:string,arabic:string)=>ar?arabic:en
 const num=(x:number,d=2)=>x.toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:d})
 const latName=(v:number)=>v===0?t('Equator','خط الاستواء'):num(Math.abs(v))+'° '+(v>0?t('N','شمالًا'):t('S','جنوبًا'))
 const meter=(x:number)=>num(x,x<.01?7:3)+t(' m',' م')
 const deg=(v:number)=>(v<0?'−':'')+num(Math.abs(v),Math.abs(v)<.01||Math.abs(v)>89.99?7:3)+'°'
 const north=t('North','الشمال'),south=t('South','الجنوب')
 const names=ar?['اعتدال مارس','انقلاب يونيو','اعتدال سبتمبر','انقلاب ديسمبر']:['March equinox','June solstice','September equinox','December solstice']
 const button=(id:string,text:string)=>`<button data-sh="${id}">${text}</button>`
 const html=`<article class="sh">
 <div class="sh-row"><button class="back" data-act="/seasons">${t('‹ Seasons','› الفصول')}</button><span>${t('Model · local solar noon','محاكاة · الظهر الشمسي المحلي')}</span></div>
 <h1>${t('How long is the noon shadow?','كم يبلغ طول ظلّ الظهر؟')}</h1>
 <p>${t('Compare a vertical 1 m pole at opposite latitudes. Both views use the same scale.','قارن ظلّ عمود رأسي طوله متر واحد عند خطّي عرض متناظرين بالمقياس نفسه.')}</p>
 <div class="sh-presets">${names.map((name,i)=>button(String(i*90),name)).join('')}</div>
 <div class="sh-grid" aria-live="polite"></div>
 <div class="sh-controls">
 <section><label class="sh-row" for="sh-turn">${t('Orbit from March equinox','موضع المدار من اعتدال مارس')}<b id="sh-angle" dir="ltr"></b></label>
 <input dir="ltr" id="sh-turn" type="range" min="0" max="360">
 <p>${t('Solar declination · ','ميل الشمس · ')}<bdi id="sh-decl" dir="ltr"></bdi></p></section>
 <section><label class="sh-row" for="sh-lat">${t('Latitude','خط العرض')}<b id="sh-place"></b></label>
 <div class="sh-fine" dir="ltr">${button('less','−0.1°')}<input dir="ltr" id="sh-lat" type="range" min="-90" max="90" step=".1">${button('more','+0.1°')}</div>
 <div class="sh-buttons">${button('zero',t('Equator','الاستواء'))}${button('mid','45°') }${button('pole',t('Pole','القطب'))}${button('flip',t('Swap','تبديل'))}</div></section>
 </div>
 <p id="sh-summary"></p><p id="sh-save"></p>
 <details><summary>${t('Reading the diagram & calculation','قراءة الرسم وطريقة الحساب')}</summary>
 <p>${t('The horizontal line is a flat horizon. Each tick is one meter. The ray through the tip meets the ground at the end of the shadow. The Sun icon indicates direction only.','يمثل الخط الأفقي أفقًا مستويًا. تفصل بين العلامات مسافة متر. يلتقي الشعاع المار برأس العمود بالأرض عند نهاية الظل. يوضّح رمز الشمس اتجاه الضوء فقط.')}</p>
 <p>${t('At local solar noon the Sun reaches its highest point. Its altitude h depends on latitude φ and the seasons model’s declination δ. The Sun is south when φ exceeds δ and the shadow points north. Reverse this for φ below δ.','تبلغ الشمس أقصى ارتفاعها عند الظهر الشمسي المحلي. يعتمد الارتفاع h على خط العرض φ وميل الشمس δ من نموذج الفصول. عندما يتجاوز خط العرض ميل الشمس تكون الشمس جنوبًا ويمتد الظل شمالًا، والعكس صحيح.')}</p>
 <bdi dir="ltr">h = 90° − |φ − δ|<br>L = 1 m / tan(h) &nbsp; (0° &lt; h &lt; 90°)</bdi>
 <p>${t('The model uses the center of the Sun without refraction or terrain. It gives no clock times. At a pole the noon direction is not unique. The sketch uses an arbitrary vertical section.','نستخدم مركز الشمس دون انكسار أو تضاريس ولا نحدّد وقتًا على الساعة. عند القطب لا يوجد اتجاه فريد للظهر، لذا نرسم مقطعًا رأسيًا اختياريًا.')}</p></details>
 </article>`
 function panel(lat:number,i:number){
 const s=noonShadow(lat,year.turn),{phase,length,pole,clipped}=s
 const color=i?'#ff9852':'#64e4ff',day=length!==null
 const sign=s.direction==='south'?-1:s.direction==='north'?1:lat<declination(year.turn)?-1:1
 const h=s.height*rad,c=Math.cos(h),v=Math.sin(h)
 const reach=Math.min(222/Math.max(.001,c),98/Math.max(.001,v))
 const x=260-sign*reach*c,y=132-reach*v
 const span=64*Math.min(length??0,shadowLimit)
 const end=260+sign*span,ey=clipped?132+span*Math.tan(h):196
 const dir=s.direction==='north'?north:s.direction==='south'?south:''
 const reading=phase==='night'?t('Polar night · Sun below horizon','ليل قطبي · الشمس تحت الأفق'):phase==='horizon'?t('On horizon · no finite shadow','على الأفق · لا طول محدود للظلّ'):phase==='zenith'?t('Overhead · no direction','تعامد · بلا اتجاه'):pole?t('Polar section · direction undefined','مقطع قطبي · اتجاه غير محدّد'):t('Shadow toward ','اتجاه الظلّ نحو ')+dir
 const sky='sky'+i
 return `<section style="--tone:${color}" data-phase="${phase}">
 <div class="sh-row"><b>${latName(lat)}</b><span>${t('Altitude','الارتفاع')} <bdi dir="ltr">${deg(s.height)}</bdi></span></div>
 <svg viewBox="0 0 520 252" aria-hidden="true" dir="ltr">
 <defs><linearGradient id="${sky}" x2="0" y2="1"><stop stop-color="#06111d"/><stop offset="1" stop-color="${day?'#18465c':'#102437'}"/></linearGradient></defs>
 <rect width="520" height="196" fill="url(#${sky})"/>
 <path d="M0 196H520V252H0Z" fill="#10212b"/>
 <path d="M0 196H520" stroke="#7299ac" stroke-width="2"/>
 ${[-3,-2,-1,0,1,2,3].map(j=>`<path d="M${260+j*64} 199v10" stroke="#83a0ac" stroke-width="2"/>`).join('')}
 ${day?`<circle cx="${x}" cy="${y}" r="31" fill="#ff8d28" opacity=".12"/><circle cx="${x}" cy="${y}" r="16" fill="#ffa13c"/>
 <path d="M${x} ${y}L260 132L${end} ${ey}" stroke="#ffb456" stroke-width="2.5" stroke-dasharray="7 5"/>
 <line class="sh-line" x1="260" y1="196" x2="${end}" y2="196" stroke="${color}" stroke-width="8"/>
 ${clipped?`<path d="M${end-sign*7} 187L${end+sign*7} 196L${end-sign*7} 205" stroke="${color}" stroke-width="4"/>`:''}`:phase==='horizon'?`<path d="M20 132H500" stroke="#ffb456" stroke-width="2" stroke-dasharray="6 6"/><circle cx="${260-207*sign}" cy="196" r="13" fill="#ff9737"/>`:`<path d="M24 177H496" stroke="#6f8ea3" stroke-dasharray="3 10"/>`}
 <path class="sh-pole" d="M260 196V132" stroke="white" stroke-width="6"/><circle cx="260" cy="132" r="5" fill="white"/>
 <text x="260" y="238">${meter(1)}</text>
 ${pole?'':`<text class="sh-south" x="60" y="238">${south}</text><text class="sh-north" x="460" y="238">${north}</text>`}
 </svg>
 <div class="sh-row sh-data"><span>${reading}</span><strong>${length===null?'—':meter(length)}</strong></div>
 ${clipped?`<p class="sh-cut">${t('Continues beyond the ','يمتدّ الظلّ خارج حدّ الرسم ')+meter(shadowLimit)+t(' limit.','.')}</p>`:''}
 </section>`
 }
 function attach():undefined{
 const root=document.querySelector<HTMLElement>('.sh')!
 const get=(s:string)=>root.querySelector<HTMLElement>(s)!
 const lat=get('#sh-lat') as HTMLInputElement,turn=get('#sh-turn') as HTMLInputElement
 function draw(){
 lat.value=String(year.lat);turn.value=String(year.turn)
 get('#sh-place').textContent=latName(year.lat)
 get('#sh-angle').textContent=deg(year.turn)
 lat.setAttribute('aria-valuetext',latName(year.lat))
 turn.setAttribute('aria-valuetext',names[(year.turn%360)/90]||deg(year.turn))
 get('#sh-decl').textContent=deg(declination(year.turn))
 ;(get('[data-sh="less"]') as HTMLButtonElement).disabled=year.lat<=-90
 ;(get('[data-sh="more"]') as HTMLButtonElement).disabled=year.lat>=90
 get('.sh-grid').innerHTML=panel(year.lat,0)+panel(-year.lat,1)
 root.querySelectorAll<HTMLButtonElement>('.sh-presets button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.sh)===year.turn%360)))
 get('#sh-summary').textContent=Math.abs(year.lat)===90?t('At a pole the Sun circles at constant altitude in this model. The diagram has no unique north–south axis.','تدور الشمس عند القطب على ارتفاع ثابت في هذا النموذج. لا يوجد محور شمال وجنوب فريد للرسم.'):year.lat===0?t('Both panels show the equator.','يعرض المشهدان خط الاستواء.'):t('A higher Sun makes a shorter shadow. North stays on the right.','كلما ارتفعت الشمس قصر الظلّ. يبقى الشمال على اليمين.')
 }
 function change(){
 get('#sh-save').textContent=save()?'':t('Storage unavailable. This visit only.','تعذّر التخزين. التغيير لهذه الزيارة فقط.')
 draw()
 }
 lat.oninput=()=>{year.lat=+lat.value;change()}
 turn.oninput=()=>{year.turn=+turn.value;change()}
 root.onclick=e=>{
 const k=(e.target as Element).closest<HTMLButtonElement>('[data-sh]')?.dataset.sh
 if(!k)return
 if(k==='zero')year.lat=0
 else if(k==='less'||k==='more')year.lat=(Math.round(year.lat*10)+(k==='more'?1:-1))/10
 else if(k==='mid')year.lat=45
 else if(k==='pole')year.lat=90
 else if(k==='flip')year.lat=-year.lat
 else year.turn=+k
 change()
 }
 draw()
 }
 return {html,attach}
}




