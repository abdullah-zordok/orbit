import {showResult} from './feedback.ts'
import {shadowScreen} from './shadow.ts'
import {daylight,declination,restoreYear,rad,tilt} from './daylight.ts'
import {canvas,texture,sprite} from './art.ts'
import './seasons.css'

let year=restoreYear(''),blocked=false
try{year=restoreYear(localStorage.getItem('orbit-year')||'')}catch{blocked=true}
function save(){try{localStorage.setItem('orbit-year',JSON.stringify(year));blocked=false}catch{blocked=true}}
export function resetYear(){year=restoreYear('');save()}

let earth='',sun=''
function artwork(){
 if(earth)return
 const d=400,c=canvas(d),ctx=c.getContext('2d')!,img=ctx.createImageData(d,d)
 const src=texture(3,1024).getContext('2d')!.getImageData(0,0,1024,512).data
 for(let j=0;j<d;j++)for(let i=0;i<d;i++){
 const x=(i+.5)/200-1,y=(j+.5)/200-1,z=1-x*x-y*y
 if(z<0)continue
 const u=Math.floor(1024*(.56+Math.atan2(x,Math.sqrt(z))/(2*Math.PI)))
 const v=Math.floor(512*(.5+Math.asin(y)/Math.PI))
 const n=(j*d+i)*4
 for(let k=0;k<3;k++)img.data[n+k]=src[4*(v*1024+u)+k]*(.6+.55*Math.sqrt(z))
 img.data[n+3]=255
 }
 ctx.putImageData(img,0,0);earth=c.toDataURL();sun=sprite(0,160).toDataURL()
}
const blue='#62e3ff',orange='#ff914f'
function orbit(a:number){
 const x=190+145*Math.sin(a*rad),y=119+85*Math.cos(a*rad)
 return `<svg viewBox="0 0 380 238" aria-hidden="true">
 <ellipse cx="190" cy="119" rx="145" ry="85" stroke="#456577" stroke-width="1"/>
 ${[0,90,180,270].map(b=>`<circle cx="${190+145*Math.sin(b*rad)}" cy="${119+85*Math.cos(b*rad)}" r="4" fill="#9ab2c1"/>`).join('')}
 <path d="M190 119L${x} ${y}" stroke="${orange}" stroke-dasharray="4 5"/>
 <image href="${sun}" x="100" y="29" width="180" height="180" class="ysun"/>
 <g transform="translate(${x} ${y}) rotate(-${tilt})">
 <circle r="21" stroke="${blue}"/><image href="${earth}" x="-20" y="-20" width="40" height="40"/>
 <path d="M0 -30V30" stroke="white"/><circle cy="-30" r="3" fill="white"/></g></svg>`
}
function globe(lat:number,d:number){
 const stripe=(l:number,col:string,dashed=false)=>{
 const y=-92*Math.sin(l*rad),x=92*Math.cos(l*rad)
 return `<path d="M${-x} ${y}H${x}" stroke="${col}" stroke-width="2" ${dashed?'stroke-dasharray="4 4"':''}/><circle cx="${-x}" cy="${y}" r="3" fill="${col}"/>`
 }
 return `<svg viewBox="0 0 330 238" aria-hidden="true">
 <defs><linearGradient id="shade"><stop stop-color="#020915" stop-opacity=".04"/><stop offset=".49" stop-color="#061325" stop-opacity=".2"/><stop offset=".51" stop-color="#010910" stop-opacity=".82"/><stop offset="1" stop-color="#010510" stop-opacity=".94"/></linearGradient></defs>
 ${[72,119,166].map(y=>`<path d="M15 ${y}h58m-8 -5l8 5-8 5" stroke="${orange}"/>`).join('')}
 <g transform="translate(192 119)">
 <image href="${earth}" x="-92" y="-92" width="184" height="184" transform="rotate(${-d})"/>
 <circle r="92" fill="url(#shade)" stroke="#598eb0"/><path d="M0 -92V92" stroke="#fff" opacity=".68" stroke-width="1"/>
 <g transform="rotate(${-d})"><path d="M0 -112V112M-92 0H92" stroke="#edfaff" stroke-dasharray="4 4" opacity=".7"/>
 <circle cy="-112" r="3" fill="white"/>${lat===0?'':stripe(-lat,orange,true)}${stripe(lat,blue)}</g></g></svg>`
}
function chart(lat:number,turn:number,months:string[],num:(n:number)=>string){
 const x=(n:number)=>38+n*1.48,y=(h:number)=>164-6*h
 function line(l:number,col:string,dash:boolean){
 let path='',move=true
 for(let a=0;a<=360;a++){
 const h=daylight(l,a)
 if(h===null){move=true;continue}
 path+=(move?'M':'L')+x(a).toFixed(1)+' '+y(h).toFixed(2);move=false
 }
 const h=daylight(l,turn)
 return `<path d="${path}" stroke="${col}" stroke-width="3" ${dash?'stroke-dasharray="7 7"':''}/>`+(h===null?'':`<circle cx="${x(turn)}" cy="${y(h)}" r="5" fill="${col}" stroke="#05090c"/>`)
 }
 return `<svg viewBox="0 0 606 210" aria-hidden="true" dir="ltr">
 ${[0,6,12,18,24].map(h=>`<path d="M38 ${y(h)}H571" stroke="#263c48"/><text x="29" y="${y(h)+6}" text-anchor="end">${num(h)}</text>`).join('')}
 ${[0,1,2,3,4].map(i=>`<text x="${x(90*i)}" y="197" text-anchor="middle">${months[i%4]}</text>`).join('')}
 <path d="M${x(turn)} 12V174" stroke="white" opacity=".72"/>
 ${line(lat,blue,false)}${line(-lat,orange,true)}</svg>`
}

export function seasonScreen(ar:boolean,shadow=false){
 if(shadow)return shadowScreen(ar,year,()=>{save();return !blocked})
 artwork()
 const t=(en:string,a:string)=>ar?a:en
 const num=(n:number)=>n.toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:2})
 const latitude=(l:number)=>l===0?t('Equator','الاستواء'):num(Math.abs(l))+'° '+(l>0?t('N','شمالًا'):t('S','جنوبًا'))
 const months=ar?['مارس','يونيو','سبتمبر','ديسمبر']:['Mar','Jun','Sep','Dec']
 const names=ar?['اعتدال مارس','انقلاب يونيو','اعتدال سبتمبر','انقلاب ديسمبر']:['March equinox','June solstice','September equinox','December solstice']
 const places=[51.5,24.7,-33.9,69.6,0,90,-90]
 const cities=ar?['لندن','الرياض','سيدني','ترومسو','خط الاستواء','القطب الشمالي','القطب الجنوبي']:['London','Riyadh','Sydney','Tromsø','Equator','North Pole','South Pole']
 const duration=(h:number|null)=>{
 if(h===null)return t('Sun on horizon','الشمس على الأفق')
 const mins=Math.round(h*60)
 return num(Math.floor(mins/60))+t(' h ',' س ')+num(mins%60)+t(' min',' د')
 }
 const solar=(h:number|null)=>h===24?t('Polar day','نهار قطبي'):h===0?t('Polar night','ليل قطبي'):''
 const html=`<article class="year">
 <div class="year-top"><button class="back" data-act="/body/earth">${t('‹ Earth','› الأرض')}</button><button class="year-test">${t('Try the challenge →','جرّب التحدي ←')}</button></div>
 <h1>${t('Seasons & daylight','الفصول وطول النهار')}</h1>
 <p>${t('Slide through a model year to compare daylight. No local sunrise predictions.','حرّك مؤشر السنة لمقارنة طول النهار. النموذج تقريبي ولا يحدّد مواعيد الشروق.')}</p>

 <div class="year-scene" role="img">
 <section><div id="y-orbit"></div><b>${t('Orbit · fixed axial tilt 23.44°','المدار · ميل ثابت ٢٣٫٤٤°')}</b></section>
 <section><div id="y-earth"></div><b>${t('Sunlight from left · day and night','الضوء من اليسار · النهار والليل')}</b></section>
 </div>
 <div id="y-compare" aria-live="polite"></div>
 <div class="year-controls">
 <div class="year-presets">${names.map((n,i)=>`<button data-season="${i*90}">${n}</button>`).join('')}</div>
 <label class="year-row" for="y-angle">${t('Year from March equinox','السنة من اعتدال مارس')}<span id="y-turn"></span></label>
 <input dir="ltr" type="range" id="y-angle" min="0" max="360" value="${year.turn}">
 <div class="year-select"><label>${t('Sample location','موقع تجريبي')}<select id="y-city"><option value="">${t('Custom latitude','عرض مخصّص')}</option>${places.map((v,i)=>`<option value="${v}">${cities[i]}</option>`).join('')}</select></label>
 <div><label class="year-row" for="y-lat">${t('Latitude','خط العرض')}<span id="y-value"></span></label>
 <input dir="ltr" type="range" id="y-lat" min="-90" max="90" step="0.1" value="${year.lat}"></div></div>
 </div>
 <p id="y-message"></p>
 <button data-act="/noon-shadow" class="noon-entry">${t('Explore noon shadows','استكشف ظلّ الظهر')}</button>
 <div class="year-row"><h2>${t('Daylight hours','ساعات النهار')}</h2><button id="y-reverse">${t('Switch hemispheres','بدّل نصفي الكرة')}</button></div>
 <div id="y-chart"></div>
 <details id="y-table"><summary>${t('Table · 12 points in the year','جدول · ١٢ موضعًا خلال السنة')}</summary><table></table></details>
 <details><summary>${t('Reading the model & sources','قراءة النموذج والمراجع')}</summary>
 <p>${t('The orbit is schematic. The white dot marks north. The globe shows a side section relative to sunlight. Its apparent tilt is the solar declination, while axial tilt stays fixed. The white boundary divides day from night. The two curves coincide at the equator.','المدار توضيحي والنقطة البيضاء تشير إلى الشمال. نعرض الكرة من الجانب بالنسبة للضوء، فيتغيّر الميل الظاهر مع ميل الشمس ويبقى ميل المحور ثابتًا. يفصل الخط الأبيض بين الليل والنهار. يتطابق المنحنيان عند الاستواء.')}</p>
 <p>${t('We count the solar center above a flat horizon, without refraction. Latitudes are rounded samples. Points at the poles are omitted at equinox because the Sun lies on the horizon.','نحسب مدة بقاء مركز الشمس فوق أفق مستوٍ دون انكسار الضوء. خطوط عرض المدن تقريبية. نحذف نقطة الاعتدال عند القطب لأن الشمس تقع على الأفق.')}</p>
 <a href="https://spaceplace.nasa.gov/seasons/en/" target="_blank" rel="noopener">NASA ↗</a> · <a href="https://gml.noaa.gov/grad/solcalc/solareqns.PDF" target="_blank" rel="noopener">NOAA ↗</a></details>
 <section class="year-question" tabindex="-1"><h2>${t('Why is June daylight longer in London than at 51.5° S?','لماذا يطول نهار يونيو في لندن مقارنة بخط عرض ٥١٫٥° جنوبًا؟')}</h2>
 ${[t('Earth moves closer to the Sun','الأرض تقترب من الشمس'),t('The north tilts toward the Sun','يميل الشمال نحو الشمس'),t('Earth spins more slowly','يتباطأ دوران الأرض')].map((a,i)=>`<button aria-pressed="false" data-reason="${i}">${a}</button>`).join('')}
 <div role="status" id="y-answer"></div></section><p role="status" id="y-storage"></p></article>`
 function attach(){
 const root=document.querySelector<HTMLElement>('.year')!
 const get=(q:string)=>root.querySelector<HTMLElement>(q)!
 const input=(id:string)=>root.querySelector<HTMLInputElement>(id)!
 const city=root.querySelector<HTMLSelectElement>('#y-city')!
 function render(){
 const {turn:a,lat:l}=year,d=declination(a),h=daylight(l,a),op=daylight(-l,a)
 const title=names[(a%360)/90]||num(a)+'°'
 get('#y-orbit').innerHTML=orbit(a)
 get('#y-earth').innerHTML=globe(l,d)
 get('.year-scene').setAttribute('aria-label',t('Earth at ','الأرض عند ')+title+t('. Fixed tilt 23.44°. Sunlight enters from the left. The day-night line is vertical. Solar declination: ','. ميل المحور ثابت ٢٣٫٤٤°. يدخل الضوء من اليسار ويفصل الخط الرأسي النهار عن الليل. ميل الشمس ')+latitude(d))
 get('#y-turn').textContent=num(a)+'°'
 get('#y-value').textContent=latitude(l)
 input('#y-angle').value=String(a);input('#y-lat').value=String(l)
 input('#y-angle').setAttribute('aria-valuetext',title)
 input('#y-lat').setAttribute('aria-valuetext',latitude(l))
 city.value=places.includes(l)?String(l):''
 root.querySelectorAll<HTMLButtonElement>('[data-season]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.season)===a%360)))
 get('#y-compare').innerHTML=[l,-l].map((v,i)=>`<div><span>${latitude(v)}</span><strong>${duration(i?op:h)}</strong><b>${solar(i?op:h)}</b></div>`).join('')
 get('#y-message').textContent=h===null?t('At a pole on an equinox the Sun grazes the horizon. No unique duration.','عند الاعتدال تلامس الشمس أفق القطب فلا توجد مدة محددة.'):l===0?t('The two lines overlap. Day and night are equal at the equator in this model.','يتطابق الخطان. يتساوى الليل والنهار على خط الاستواء في النموذج.'):d===0?t('Neither pole leans toward the Sun. Both locations get 12 hours.','لا يميل أي قطب نحو الشمس. يحصل الموقعان على ١٢ ساعة من النهار.'):d>0?t('North tilts toward the Sun. Northern latitudes spend longer in light.','يميل الشمال نحو الشمس فتقضي خطوط العرض الشمالية وقتًا أطول في الضوء.'):t('South tilts toward the Sun. Southern latitudes get longer days.','يميل الجنوب نحو الشمس فيطول النهار في خطوط العرض الجنوبية.')
 get('#y-chart').innerHTML=chart(l,a,months,num)
 get('#y-table table').innerHTML='<thead><tr><th>'+t('Orbit','المدار')+'</th><th>'+latitude(l)+'</th><th>'+latitude(-l)+'</th></tr></thead><tbody>'+Array.from({length:12},(_,i)=>`<tr><th scope="row">${num(i*30)}°</th><td>${duration(daylight(l,i*30))}</td><td>${duration(daylight(-l,i*30))}</td></tr>`).join('')+'</tbody>'
 get('#y-storage').textContent=blocked?t('Storage unavailable. This visit only.','التخزين غير متاح. ستبقى التغييرات لهذه الزيارة فقط.'):''
 }
 function change(){save();render()}
 input('#y-angle').oninput=e=>{year.turn=+(e.target as HTMLInputElement).value;change()}
 input('#y-lat').oninput=e=>{year.lat=+(e.target as HTMLInputElement).value;change()}
 city.onchange=()=>{if(city.value===''){input('#y-lat').focus();city.value=places.includes(year.lat)?String(year.lat):'';return}year.lat=+city.value;change()}
 root.onclick=e=>{
 const b=(e.target as Element).closest('button')
 if(!b)return
 if(b.dataset.season){year.turn=+b.dataset.season;change()}
 if(b.id==='y-reverse'){year.lat=-year.lat;change()}
 if(b.classList.contains('year-test')){get('.year-question').focus();get('.year-question').scrollIntoView({block:'center'})}
 if(b.dataset.reason){
 const ok=b.dataset.reason==='1'
 const message=(ok?t('Correct. ','صحيح. '):t('Try again. ','حاول مجددًا. '))+t('Both places share the same orbit and rotation. Tilt changes how much of each latitude circle is lit. In June London gets ','يشترك الموقعان في المدار وسرعة الدوران. يغيّر الميل الجزء المضاء من دائرة العرض. في يونيو يبلغ نهار لندن ')+duration(daylight(51.5,90))+t(' versus ',' مقابل ')+duration(daylight(-51.5,90))+'.'
 showResult(get('#y-answer'),b,ok,message)
 }
 }
 render()
 return undefined
 }
 return {html,attach}
}




