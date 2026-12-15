import {geometry,position,presets,readEclipse,checkOrder,earthSize,moonSize,slope,eclipseSource} from './eclipse-model.ts'
import {lighting,phaseLabels} from './phase-model.ts'
import {thumbs} from './art.ts'
import {portrait} from './lunar-art.ts'
import './eclipse.css'

let s=readEclipse(''),order:string[]=[],message='',failed=false
try{s=readEclipse(localStorage.getItem('orbit-eclipses')||'')}catch{failed=true}
function persist(){
 try{localStorage.setItem('orbit-eclipses',JSON.stringify(s));failed=false}catch{failed=true}
}
export function setEclipseAngle(turn:number){s.angle=Math.round(turn*3600)/10;persist()}
export function getEclipseTurn(){return s.angle/360}
export function resetEclipse(){s=readEclipse('');order=[];message='';persist()}

export function eclipseScreen(ar:boolean,challenge:boolean){
 const t=(en:string,arabic:string)=>ar?arabic:en
 const num=(n:number)=>n.toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:1})
 const names:Record<string,string>={sun:t('Sun','الشمس'),moon:t('Moon','القمر'),earth:t('Earth','الأرض')}
 const pics:Record<string,string>={sun:thumbs[0].toDataURL(),moon:portrait(0),earth:thumbs[3].toDataURL()}
 const title=t('Eclipse lab','الكسوف والخسوف')
 const solar=t('Solar eclipse','كسوف الشمس'),lunar=t('Lunar eclipse','خسوف القمر')
 const route=(path:string,label:string,cls='')=>'<button data-act="'+path+'" class="'+cls+'">'+label+'</button>'
 const button=(key:string,label:string,cls='')=>'<button data-e="'+key+'" class="'+cls+'">'+label+'</button>'
 const top='<div class="phase-head">'+route(challenge?'/eclipses':'/phases',t('‹ ','› ')+(challenge?title:t('Moon phases','أطوار القمر')),'back')+
 (challenge?'':route('/eclipse-order',t('Order challenge →','تحدّي الترتيب ←'),'try-phase'))+'</div>'
 const legend='<div class="shadow-key"><span>'+t('Umbra','الظل التام')+'</span><span>'+t('Penumbra','شبه الظل')+'</span><span>'+t('Orbit','المدار')+'</span></div>'
 const describe=(i:number)=>i===0?t('The Moon moves between the Sun and Earth. Its shadow falls on part of Earth.','يتوسط القمر الشمس والأرض، فيقع ظلّه على جزء من الأرض.'):t('Earth moves between the Sun and Moon. The Moon passes through Earth’s shadow.','تتوسط الأرض الشمس والقمر، فيمر القمر في ظلّ الأرض.')
 const warning=t('Storage unavailable. Progress lasts until you reload.','التخزين غير متاح. سيبقى التقدم حتى تحديث الصفحة.')
 function slider(key:'angle'|'tilt'|'node',label:string,max:number){
 return '<label class="e-slide" for="e-'+key+'"><span>'+label+'</span><output dir="ltr" id="read-'+key+'"></output><input id="e-'+key+'" type="range" dir="ltr" min="0" max="'+max+'" step="'+(key==='tilt'?.1:1)+'" value="'+s[key]+'"></label>'
 }
 function scene(side:boolean){
 const h=side?268:410
 return '<section class="projection"><small>'+ (side?t('Side view','من الجانب'):t('Top view','من الأعلى'))+'</small><svg role="img" aria-label="'+(side?t('Orbit height relative to Earth’s plane','ارتفاع القمر عن مستوى مدار الأرض'):t('Lunar orbit as seen from above','مدار القمر من الأعلى'))+'" viewBox="0 0 700 '+h+'"><g transform="translate(0 '+h/2+')">'+
 '<path class="plane" d="M45 0H696"/>'+
 [-60,-30,30,60].map(y=>'<path class="beam" d="M105 '+y+'H184l-8 -5m8 5-8 5"/>').join('')+
 '<path class="orbit-path"/><path class="node-line"/><path class="penumbra"/><path class="umbra"/>'+
 '<image href="'+pics.sun+'" width="302" height="302" x="-83" y="-151"/>'+
 '<image href="'+pics.earth+'" width="'+earthSize*4.8+'" height="'+earthSize*4.8+'" x="'+(449-earthSize*2.4)+'" y="'+(-earthSize*2.4)+'"/>'+
 '<circle class="earth-hit" cx="449" r="7"/>'+
 '<g class="traveller"><image href="'+pics.moon+'" width="26" height="26" x="-13" y="-13"/><circle class="lunar-hit" r="13"/><circle r="19" stroke="#80eaff" stroke-width="1.4"/></g>'+
 '<g class="scene-labels"><text x="68" y="91">'+names.sun+'</text><text x="449" y="55">'+names.earth+'</text><text class="moon-caption">'+names.moon+'</text></g></g></svg></section>'
 }
 function lab(){
 const tabs=[solar,t('New moon · miss','محاق بلا كسوف'),lunar,t('Full moon · miss','بدر بلا خسوف')]
 return '<div class="lab-heading"><h1>'+title+'</h1><span>'+t('Teaching model · sizes and tilt exaggerated','نموذج تعليمي · الأحجام والميل مكبّرة')+'</span></div>'+
 '<div class="presets">'+tabs.map((v,i)=>button('preset'+i,v)).join('')+'</div>'+
 '<div class="e-grid"><div class="views">'+scene(false)+scene(true)+legend+'</div><aside class="e-controls"><div class="verdict" role="status"><small></small><h2></h2><p></p></div>'+
 slider('angle',t('Moon position','موضع القمر'),360)+slider('tilt',t('Orbital tilt','ميل المدار'),6)+slider('node',t('Line of nodes','اتجاه خط العقدتين'),180)+
 '<div class="adjust">'+button('align',t('Align nodes','حاذِ العقدتين'))+button('flat',t('No tilt','ألغِ الميل'))+'</div>'+
 route('showPhase',t('See this phase from Earth →','شاهد الطور من الأرض ←'),'phaseLink')+
 '<details><summary>'+t('Text description','وصف نصّي للمشهد')+'</summary><p id="e-text"></p></details></aside></div>'+
 '<div class="e-notes"><h2>'+t('Why not every month?','لماذا لا يحدث ذلك كل شهر؟')+'</h2><p>'+t('The Moon’s orbit tilts about 5° to Earth’s orbital plane. The two crossings are nodes. At most new and full moons the Moon passes above or below the alignment. Switch between the paired examples to see the difference from the side.','يميل مدار القمر نحو ٥ درجات عن مستوى مدار الأرض، ويتقاطع معه عند نقطتين تسمّيان العقدتين. في معظم حالات المحاق والبدر يمرّ القمر أعلى المحاذاة أو أسفلها. بدّل بين المثالين لكل طور وقارن المنظر الجانبي.')+'</p><p>'+t('In the umbra, the Sun is fully blocked. In the penumbra, only part is blocked. Both views are projections. Shadow boundaries and contact angles are schematic, never forecasts.','يحجب الجرم الشمس كاملة في الظل التام، ويحجب جزءًا منها في شبه الظل. المشهدان إسقاطان مبسّطان، وحدود الظل وزوايا التلامس توضيحية ولا تصلح للتنبؤ.')+'</p><a target="_blank" rel="noopener" href="'+eclipseSource+'">'+t('NASA · Eclipses and the Moon ↗','ناسا · القمر والكسوف والخسوف ↗')+'</a></div>'
 }
 function renderGeometry(root:HTMLElement){
 const g=geometry(s),p=lighting(s.angle/360)
 const phase=phaseLabels[p.index][+ar]
 const orderText=(g.solar?[names.sun,names.moon,names.earth]:[names.sun,names.earth,names.moon]).join(t(' → ',' ← '))
 const blocked=g.zone!=='none',central=g.zone==='umbra'
 const event=blocked?(g.solar?solar:lunar):t('No eclipse','لا كسوف ولا خسوف')
 const text=blocked?(central?describe(g.solar?0:1):g.solar?t('Only the Moon’s outer shadow reaches Earth. Some observers see a partial eclipse.','يصل شبه ظل القمر وحده إلى الأرض، فيرى بعض المراقبين كسوفًا جزئيًا.'):t('The Moon touches only Earth’s penumbra and dims slightly.','يمر القمر في شبه ظل الأرض فقط فتخفت إضاءته قليلًا.')):
 Math.abs(g.y)>g.outer+g.target?t('The Moon is off the Sun–Earth line in the top view. Move it toward new or full moon.','القمر بعيد عن خط الشمس والأرض في المنظر العلوي. حرّكه نحو المحاق أو البدر.'):
 t('The top view suggests alignment. From the side, the tilted orbit takes the Moon clear of the shadow path.','يوحي المنظر العلوي بالمحاذاة. من الجانب يتضح أن ميل المدار يُبعد القمر عن مسار الظل.')
 root.querySelector('.verdict small')!.textContent=phase+' · '+(blocked?(central?t('Umbra contact','تلامس الظل التام'):t('Penumbra only','شبه الظل فقط')):t('Outside shadow','خارج الظل'))
 root.querySelector('.verdict h2')!.textContent=event
 root.querySelector('.verdict p')!.textContent=text
 root.querySelector('#e-text')!.textContent=t('Along the light direction: ','على اتجاه الضوء: ')+(Math.abs(g.x)<.001?t('Earth and Moon are side by side.','الأرض والقمر متجاوران.'):orderText+'. ')+(Math.abs(g.z)<.01?t('Moon in the orbital plane.','القمر في مستوى المدار.'):g.z>0?t('Moon above the plane.','القمر فوق مستوى المدار.'):t('Moon below the plane.','القمر أسفل مستوى المدار.'))+' '+event+'. '+text
 root.querySelectorAll('.presets button').forEach((b,j)=>b.setAttribute('aria-pressed',String(presets[j].angle===s.angle%360&&presets[j].node===s.node&&presets[j].tilt===s.tilt)))
 for(const k of ['angle','tilt','node'] as const){
 const input=root.querySelector<HTMLInputElement>('#e-'+k)!
 input.value=String(s[k]);input.setAttribute('aria-valuetext',num(s[k])+t(' degrees',' درجة'))
 root.querySelector('#read-'+k)!.textContent=num(s[k])+'°'
 }
 root.querySelectorAll('.projection').forEach((el,j)=>{
 const attr=(k:string,key:string,v:string)=>el.querySelector(k)!.setAttribute(key,v)
 const y=j?-g.z:g.y,x=449+g.x
 const start=g.solar?x:449,line=g.solar?y:0
 const band=(sign:number)=>{
 const len=Math.min(690-start,sign===1?500:g.source/slope)
 const end=start+len,w=Math.max(0,g.source+sign*len*slope)
 return 'M'+start+' '+(line-g.source)+'L'+end+' '+(line-w)+'V'+(line+w)+'L'+start+' '+(line+g.source)+'Z'
 }
 attr('.penumbra','d',band(1));attr('.umbra','d',band(-1))
 const arc=Array.from({length:121},(_,k)=>{const a=position({...s,angle:k*3});return (k?'L':'M')+(449+a.x)+' '+(j?-a.z:a.y)}).join('')
 attr('.orbit-path','d',arc)
 const node=position({...s,angle:s.node})
 attr('.node-line','d',j||s.tilt===0?'':'M'+(449+node.x)+' '+node.y+'L'+(449-node.x)+' '+(-node.y))
 attr('.traveller','transform','translate('+x+' '+y+')')
 const fill=central?'#070b12cf':'#0e17295e'
 attr('.earth-hit','fill',blocked&&g.solar?fill:'none')
 attr('.earth-hit','cy',String(Math.max(-21,Math.min(21,y*.45))))
 attr('.lunar-hit','fill',blocked&&!g.solar?(central?'#b4421dd9':fill):'none')
 attr('.moon-caption','x',String(x+(x>605?10:x>449?50:-49)))
 attr('.moon-caption','y',String(y+(Math.abs(y)>85?5:x>605?-44:-27)))
 })
 }
 function picture(key:string){return '<div class="order-pic '+key+'"><img alt="" src="'+pics[key]+'"></div>'}
 function game(){
 const step=s.solved
 if(step===2)return '<div class="order-end"><small>'+t('Challenge complete','اكتمل التحدّي')+'</small><h1>'+t('Two alignments solved','أتممت المحاذاتين')+'</h1>'+[solar,lunar].map((title,i)=>'<section><div class="order-row">'+(i?['sun','earth','moon']:['sun','moon','earth']).map(k=>'<div>'+picture(k)+names[k]+'</div>').join('')+'</div><div><h2>'+title+'</h2><p>'+describe(i)+'</p>'+button('see'+i,t('View in lab →','جرّب في المعمل ←'))+'</div></section>').join('')+button('again',t('Restart challenge','أعد التحدّي'),'phaseLink')+'</div>'
 const status=message==='correct'?t('Correct. ','صحيح. ')+describe(step):message==='wrong'?t('Try again. Start with the Sun. The middle body casts the shadow.','حاول مجددًا. ابدأ بالشمس. الجرم الأوسط هو الذي يلقي الظل.'):message==='incomplete'?t('Choose all three bodies first.','اختر الأجرام الثلاثة أولًا.'):''
 return '<section class="order-game"><small>'+t('Order challenge','تحدّي الترتيب')+' · '+num(step+1)+t(' of 2',' من ٢')+'</small><h1>'+(step?lunar:solar)+'</h1><p>'+t('Pick the bodies in the order light travels. Start with the Sun. Assume a straight alignment.','اختر الأجرام بترتيب مسار الضوء بدءًا بالشمس. افترض أنها تقع على خط واحد.')+'</p><div class="order-row slots">'+[0,1,2].map(i=>'<div>'+(order[i]?picture(order[i])+names[order[i]]:'<div class="empty-slot">'+num(i+1)+'</div>'+t('Empty','فارغ'))+'</div>').join('')+'</div>'+
 '<div class="order-options">'+['earth','sun','moon'].map(k=>'<button data-e="add-'+k+'" '+(order.includes(k)?'disabled':'')+'>'+picture(k)+names[k]+'</button>').join('')+'</div><div role="status" class="'+message+'">'+status+'</div><div class="order-actions">'+button('undo',t('Undo','تراجع'))+button('clear',t('Clear','مسح'))+button(message==='correct'?'next':'check',message==='correct'?(step?t('Results','النتيجة'):t('Next alignment','المحاذاة التالية')):t('Check order','تحقّق من الترتيب'),'primary')+'</div></section>'
 }
 const html='<article class="eclipse-lab '+(challenge?'order-mode':'')+'">'+top+'<div id="e-body">'+(challenge?game():lab())+'</div><p class="storage" role="status">'+(failed?warning:'')+'</p></article>'
 function attach(){
 const root=document.querySelector<HTMLElement>('.eclipse-lab')!
 const update=()=>{persist();root.querySelector('.storage')!.textContent=failed?warning:'';if(!challenge)renderGeometry(root)}
 if(!challenge)renderGeometry(root)
 root.oninput=e=>{
 const el=e.target as HTMLInputElement
 if(el.type!=='range')return
 const k=el.id.slice(2) as 'angle'|'tilt'|'node'
 s[k]=Number(el.value);update()
 }
 root.onclick=e=>{
 const el=(e.target as Element).closest<HTMLButtonElement>('[data-e]')
 if(!el)return
 const key=el.dataset.e!
 if(!challenge){
 if(key.startsWith('preset'))Object.assign(s,presets[Number(key.slice(-1))])
 if(key==='align')s.node=0
 if(key==='flat')s.tilt=0
 update();return
 }
 if(key.startsWith('see')){
 Object.assign(s,presets[key==='see0'?0:2]);persist()
 root.querySelector<HTMLButtonElement>('[data-act="/eclipses"]')!.click();return
 }
 if(key==='again'){s.solved=0;order=[];message=''}
 if(key.startsWith('add-')&&!order.includes(key.slice(4))&&order.length<3){order.push(key.slice(4));message=''}
 if(key==='undo'){order.pop();message=''}
 if(key==='clear'){order=[];message=''}
 if(key==='check')message=checkOrder(s.solved,order)
 if(key==='next'&&message==='correct'){s.solved++;order=[];message=''}
 update();root.querySelector('#e-body')!.innerHTML=game()
 const focus=root.querySelector<HTMLButtonElement>(s.solved===2?'[data-e=see0]':message==='correct'?'[data-e=next]':message==='wrong'?'[data-e=undo]':order.length===3?'[data-e=check]':'.order-options button:not(:disabled)')
 focus?.focus({preventScroll:true})
 if(key==='next'||key==='again')window.scrollTo(0,0)
 }
 return ()=>{}
 }
 return {html,attach}
}



