import {bodies} from './domain.ts'
import {lightTrip,restoreSignal,guessChoices,positionAt,lightSource,c,type Link} from './light-time.ts'
import {sprite} from './art.ts'
import './signal.css'

let data=restoreSignal(''),unavailable=false,progress=0,active=false,guess=-1
const textures=new Map<number,string>()
try{data=restoreSignal(localStorage.getItem('orbit-signal')||'')}catch{unavailable=true}
function save(){try{localStorage.setItem('orbit-signal',JSON.stringify(data));unavailable=false}catch{unavailable=true}}
function stop(){progress=0;active=false;guess=-1}
export function beginSignal(id:number,day:number){
 data.route={from:3,to:id===3?4:id,day};stop();save()
}
export function resetSignal(){data=restoreSignal('');stop();save()}
function face(i:number){
 if(!textures.has(i))textures.set(i,sprite(i,320).toDataURL('image/webp',.95))
 return '<img data-planet="'+i+'" src="'+textures.get(i)+'" alt="">'
}
export function signalScreen(ar:boolean,quiz:boolean,motion:boolean,miles:boolean,systemDay:number){
 active=false
 const t=(en:string,arabic:string)=>ar?arabic:en
 const num=(n:number,d=1)=>n.toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:d})
 const name=(i:number)=>bodies[i][ar?'ar':'en']
 const distance=(km:number)=>num(km*(miles?.621371192:1),0)+ (miles?t(' mi',' ميل'):t(' km',' كم'))
 const seconds=(v:number)=>{
 const total=Math.round(v),h=Math.floor(total/3600),m=Math.floor(total/60)%60,s=total%60
 return [h?num(h)+t(' h',' س'):'',m?num(m)+t(' min',' د'):'',num(s)+t(' s',' ث')].filter(Boolean).join(' ')
 }
 const btn=(key:string,label:string,cls='')=>'<button data-s="'+key+'" class="'+cls+'">'+label+'</button>'
 const link=(key:string,label:string,cls='')=>'<button data-act="'+key+'" class="'+cls+'">'+label+'</button>'
 const warning=t('Storage unavailable. Changes apply to this visit only.','التخزين غير متاح. ستبقى التغييرات لهذه الزيارة فقط.')
 const route=data.route
 function selector(key:'from'|'to'){
 return '<label>'+t(key==='from'?'From':'To',key==='from'?'من':'إلى')+'<select id="signal-'+key+'">'+bodies.map((b,i)=>'<option value="'+i+'" '+(route[key]===i?'selected':'')+'>'+name(i)+'</option>').join('')+'</select></label>'
 }
 function pair(r:Link){
 return '<bdi>'+name(r.from)+t(' → ',' ← ')+name(r.to)+'</bdi>'
 }
 function stage(){
 return '<div class="signal-stage"><div class="endpoint">'+face(route.from)+'<b dir="auto">'+name(route.from)+'</b></div>'+
 '<div class="beams"><div class="outbound"><i></i><span>›</span></div><div class="inbound"><i></i><span>‹</span></div></div>'+
 '<div class="endpoint">'+face(route.to)+'<b dir="auto">'+name(route.to)+'</b></div></div>'
 }
 function comparison(){
 const compactTime=(value:number)=>seconds(value).replace(/([0-9٠-٩]) /g,'$1\u00a0')
 const a=data.saved
 if(!a)return '<div class="pin-row"><p>'+t('Pin this route, then change the bodies or advance the day.','ثبّت الرحلة ثم غيّر الجرمين أو قدّم اليوم للمقارنة.')+'</p>'+btn('pin',t('Pin for comparison','ثبّت للمقارنة'))+'</div>'
 const diff=lightTrip(route).seconds-lightTrip(a).seconds
 return '<section class="pinned"><div class="pin-row"><h2>'+t('Compare routes','مقارنة الرحلات')+'</h2>'+btn('clear',t('Remove pin','إلغاء التثبيت'))+'</div><table><thead><tr>'+[t('Route','الرحلة'),t('Day','اليوم'),t('One way','الذهاب'),t('Round trip','الذهاب والرد')].map(k=>'<th>'+k+'</th>').join('')+'</tr></thead><tbody>'+[a,route].map((r,i)=>'<tr><td><small>'+(i?t('Current','الحالية'):t('Pinned','المثبّتة'))+'</small>'+pair(r)+'</td><td>'+num(r.day,2)+'</td><td>'+compactTime(lightTrip(r).seconds)+'</td><td>'+compactTime(lightTrip(r).round)+'</td></tr>').join('')+'</tbody></table><p>'+(Math.abs(diff)<.5?t('Same one-way time to the nearest second.','وقت الذهاب متساوٍ لأقرب ثانية.'):(diff>0?t('Current route takes longer by ','تزيد مدة الذهاب الحالية بمقدار '):t('Current route is shorter by ','تقل مدة الذهاب الحالية بمقدار '))+seconds(Math.abs(diff)))+'</p></section>'
 }
 function lab(){
 const trip=lightTrip(route)
 const metrics=[[t('Distance','المسافة'),distance(trip.distance)],[t('One way','الذهاب'),seconds(trip.seconds)],[t('Round trip','الذهاب والرد'),seconds(trip.round)]]
 return '<div class="signal-picker">'+selector('from')+btn('swap','⇄','swap')+selector('to')+'</div>'+stage()+
 '<div class="metrics">'+metrics.map(([label,v])=>'<div><span>'+label+'</span><strong>'+v+'</strong></div>').join('')+'</div>'+
 (trip.distance?'<div class="signal-status"><output id="s-where"></output><span id="s-time"></span></div><input type="range" id="s-scrub" aria-label="'+t('Round-trip progress','تقدّم الذهاب والرد')+'" min="0" max="2000" dir="ltr" value="'+Math.floor(progress*1000)+'">'+
 '<div class="signal-transport">'+btn('send','', 'primary')+btn('step',t('Next stop','المرحلة التالية'))+btn('rewind',t('Reset','إعادة'))+
 (motion?'<label>'+t('Playback','سرعة العرض')+'<select id="s-rate">'+[.5,1,2,4].map(v=>'<option value="'+v+'" '+(data.rate===v?'selected':'')+'>'+num(v)+'×</option>').join('')+'</select></label>':'')+'</div>'+
 '<p class="signal-hint">'+(motion?t('Playback compresses the journey into '+num(8/data.rate)+' seconds. The calculated times stay fixed.','مدة العرض '+num(8/data.rate)+' ث. لا تتغيّر الأزمنة المحسوبة.'):t('Reduced motion · step through arrival and reply or drag the timeline.','حركة مخفّضة · انتقل إلى الوصول ثم الرد، أو اسحب المؤشر.'))+'</p>':
 '<p class="signal-empty" role="status">'+t('Same body. Choose a different destination to send a signal.','الجرم نفسه. اختر وجهة مختلفة لإرسال إشارة.')+'</p>')+
 '<div class="signal-day"><b>'+t('Frozen at day ','ثبات المواضع عند اليوم ')+num(route.day,2)+'</b>'+btn('later',t('+ 90 days','أضف ٩٠ يومًا'))+btn('now',t('Use system day','استخدم يوم الخريطة'))+'</div>'+comparison()+
 '<details class="method"><summary>'+t('How we calculate light time','كيف نحسب زمن الضوء؟')+'</summary><p>'+t('We freeze both centers on the circular model at the selected simulated day. Straight-line distance divided by light speed in vacuum gives the one-way time. An immediate reply doubles it. The illustration is not to scale. Motion during flight, obstructions and processing delays are ignored.','نثبّت مركزي الجرمين في النموذج الدائري عند اليوم المختار. نقسم المسافة المستقيمة على سرعة الضوء في الفراغ لحساب زمن الذهاب، ونضاعفه لرد فوري. الرسم توضيحي ونتجاهل الحركة أثناء الرحلة والعوائق وزمن معالجة الإشارة.')+'</p><a href="'+lightSource+'" target="_blank" rel="noopener">NIST · '+num(c,3)+t(' km/s',' كم/ث')+' ↗</a></details>'
 }
 function challenge(){
 if(route.from===route.to)return '<p>'+t('Choose two distinct bodies in the lab first.','اختر جرمين مختلفين في المعمل أولًا.')+'</p>'+link('/signal',t('Choose bodies','اختيار الجرمين'),'primary')
 const trip=lightTrip(route),choices=guessChoices(route)
 return '<p>'+t('How long does light take one way?','كم يستغرق الضوء في اتجاه واحد؟')+'</p>'+stage()+'<p>'+distance(trip.distance)+' · '+t('Day ','اليوم ')+num(route.day,2)+'</p><div class="signal-choices">'+choices.map((v,i)=>btn('guess'+i,seconds(v),guess<0?'':v===trip.seconds?'right':guess===i?'wrong':'')).join('')+'</div>'+
 (guess<0?'':'<div class="s-answer" role="status"><h2>'+(choices[guess]===trip.seconds?t('Correct','صحيح'):t('One-way time','زمن الذهاب'))+' · '+seconds(trip.seconds)+'</h2><p>'+t('Divide the distance in kilometers by ','نقسم المسافة بالكيلومترات على ')+num(c,3)+t(' km/s. With an instant reply the total is ',' كم/ث. مع الرد الفوري يصبح الإجمالي ')+seconds(trip.round)+'.</p>'+btn('another',t('New route','رحلة أخرى'),'primary')+'</div>')
 }
 const top='<div class="phase-head">'+link(quiz?'/signal':'/system',t('‹ ','› ')+(quiz?t('Light signal','إشارة ضوئية'):t('Solar system','المجموعة الشمسية')),'back')+(quiz?'':link('/signal-quiz',t('Guess the time →','خمّن الزمن ←'),'try-phase'))+'</div>'
 const body=()=>'<div class="lab-heading"><h1>'+(quiz?t('Time challenge','تحدّي الزمن'):t('Light signal','إشارة ضوئية'))+'</h1><span>'+t('Frozen positions · simulated','مواضع ثابتة · محاكاة')+'</span></div>'+(quiz?challenge():lab())+'<p class="storage">'+(unavailable?warning:'')+'</p>'
 const html='<article class="signal-lab '+(quiz?'s-quiz':'')+'">'+top+'<section id="s-body">'+body()+'</section></article>'
 function attach(){
 const root=document.querySelector<HTMLElement>('#s-body')!
 const find=<T extends HTMLElement=HTMLElement>(q:string)=>root.querySelector<T>(q)!
 function update(){
 if(quiz||route.from===route.to)return
 const {fraction,stage,elapsed}=positionAt(progress)
 const labels=[t('Ready','جاهز'),t('Outbound','في طريق الذهاب'),t('Received','وصلت الإشارة'),t('Reply in flight','الرد في الطريق'),t('Reply received','وصل الرد')]
 find('#s-where').textContent=labels[stage]
 find('#s-time').textContent=t('Elapsed · ','المنقضي · ')+seconds(elapsed*lightTrip(route).seconds)
 const slider=find<HTMLInputElement>('#s-scrub')
 slider.value=String(Math.floor(elapsed*1000))
 slider.setAttribute('aria-valuetext',labels[stage]+' '+find('#s-time').textContent)
 find('.outbound i').style.left=100*fraction+'%'
 find('.inbound i').style.left=100*fraction+'%'
 find('.outbound i').hidden=progress>1;find('.inbound i').hidden=progress<=1
 find('[data-s=send]').textContent=active?t('Pause','إيقاف'):progress===2?t('Send again','إعادة الإرسال'):progress===0?t('Send signal','أرسل الإشارة'):motion?t('Resume','استكمال'):t('Show reply','اعرض الرد')
 }
 function refresh(key:string){
 save();root.innerHTML=body();init()
 root.querySelector<HTMLElement>(key)?.focus({preventScroll:true})
 }
 function init(){
 if(quiz){
 if(guess>=0)root.querySelectorAll<HTMLButtonElement>('.signal-choices button').forEach(b=>b.disabled=true)
 return
 }
 find('.swap').setAttribute('aria-label',t('Swap bodies','بدّل الجرمين'))
 update()
 }
 root.oninput=e=>{
 const el=e.target as HTMLInputElement
 if(el.id==='s-scrub'){active=false;progress=+el.value/1000;update()}
 }
 root.onchange=e=>{
 const el=e.target as HTMLSelectElement
 if(el.id==='s-rate'){data.rate=+el.value;refresh('#s-rate')}
 if(el.id==='signal-from'||el.id==='signal-to'){route[el.id==='signal-from'?'from':'to']=+el.value;stop();refresh('#'+el.id)}
 }
 root.onclick=e=>{
 const k=(e.target as Element).closest<HTMLElement>('[data-s]')?.dataset.s
 if(!k)return
 if(k==='send'){
 if(progress>=2)progress=0
 if(motion)active=!active
 else progress=progress<1?1:2
 update();return
 }
 if(k==='step'||k==='rewind'){active=false;progress=k==='rewind'||progress>=2?0:progress<1?1:2;update();return}
 if(k.startsWith('guess')){guess=Number(k.slice(-1));refresh('[data-s=another]');return}
 if(k==='pin')data.saved={...route}
 if(k==='clear')data.saved=null
 if(k==='swap')[route.from,route.to]=[route.to,route.from]
 if(k==='later')route.day=Math.min(1e10,route.day+90)
 if(k==='now')route.day=systemDay
 if(k==='another'){route.to=(route.to+1)%bodies.length;if(route.to===route.from)route.to=(route.to+1)%bodies.length}
 if(!['pin','clear'].includes(k))stop()
 refresh(k==='another'?'[data-s=guess0]':'[data-s='+(k==='pin'?'clear':k==='clear'?'pin':k)+']')
 }
 init()
 return (dt:number)=>{
 if(!active||quiz||!motion)return
 progress=Math.min(2,progress+dt*data.rate/4)
 if(progress===2)active=false
 update()
 return active
 }
 }
 return {html,attach}
}



