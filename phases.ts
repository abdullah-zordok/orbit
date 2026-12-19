import {lighting,month,options,phaseLabels,phaseSources,prompts,restoreLab} from './phase-model.ts'
import {portrait} from './lunar-art.ts'
import {canvas,random,sprite} from './art.ts'
import './phases.css'

let state=restoreLab(''),pending=-1,playing=false
try{state=restoreLab(localStorage.getItem('orbit-phases')||'')}catch{}
window.addEventListener('pagehide',()=>{if(playing)store()})
function store(){try{localStorage.setItem('orbit-phases',JSON.stringify(state))}catch{}}
export function resetPhases(){state=restoreLab('');pending=-1;playing=false;store()}
export function phaseTurn(){return state.turn}
export function useOrbitTurn(turn:number){playing=false;state.turn=turn;store()}
export function pausePhase(){playing=false;store()}
let sun='',earth=''
const surface=canvas(512)
let ready=false
function prepare(wake:()=>void){
 if(sun)return
 sun=sprite(0,260).toDataURL('image/webp',.96)
 earth=sprite(3,240).toDataURL('image/webp',.96)
 const img=new Image()
 img.onload=()=>{
 const g=surface.getContext('2d')!
 g.drawImage(img,0,0)
 const rand=random(455)
 for(const [x,y,r] of [[160,174,84],[220,230,43],[340,205,66],[389,249,44],[264,107,38],[93,268,67]]){
 for(let j=0;j<210;j++){
 const angle=rand()*Math.PI*2,d=Math.sqrt(rand())*r
 g.beginPath();g.arc(x+d*Math.cos(angle),y+d*Math.sin(angle),r*(.06+.28*rand()),0,2*Math.PI)
 g.fillStyle='rgba(14,28,42,.065)';g.fill()
 }
 }
 ready=true;wake()
 }
 img.src=portrait(0,true)
}
// The projected terminator is a half ellipse. Its endpoints stay at the poles.
function paint(c:HTMLCanvasElement,turn:number,south:boolean,texture=true){
 const g=c.getContext('2d')!,r=c.width/2
 const {a,x,y}=lighting(turn)
 g.clearRect(0,0,c.width,c.width);g.save();g.translate(r,r)
 if(south)g.rotate(Math.PI)
 if(y<0)g.scale(-1,1)
 g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.clip()
 g.fillStyle='#172634';g.fillRect(-r,-r,2*r,2*r)
 if(texture&&ready){g.save();if(y<0)g.scale(-1,1);g.globalAlpha=.09;g.drawImage(surface,-r,-r,2*r,2*r);g.restore()}
 g.beginPath();g.arc(0,0,r,-Math.PI/2,Math.PI/2)
 g.ellipse(0,0,r*Math.abs(x),r,0,Math.PI/2,-Math.PI/2,x<0)
 g.closePath();g.clip()
 g.fillStyle='#c2d4e2';g.fillRect(-r,-r,r*2,r*2)
 if(texture&&ready){
 g.save();if(Math.sin(a)<0)g.scale(-1,1)
 g.drawImage(surface,-r,-r,r*2,r*2);g.restore()
 const shade=g.createRadialGradient(r*.36,0,r*.1,0,0,r)
 shade.addColorStop(0,'#f5fbff28');shade.addColorStop(.8,'#07122202');shade.addColorStop(1,'#07122269')
 g.fillStyle=shade;g.fillRect(-r,-r,r*2,r*2)
 }
 g.restore()
}
export function phaseScreen(ar:boolean,quiz:boolean,wake:()=>void){
 prepare(wake)
 const l=(en:string,arabic:string)=>ar?arabic:en
 const label=(i:number)=>phaseLabels[i][+ar]
 const num=(n:number,d=1)=>n.toLocaleString(ar?'ar-EG':'en-US',{maximumFractionDigits:d})
 const btn=(key:string,txt:string,cls='')=>'<button data-p="'+key+'" class="'+cls+'">'+txt+'</button>'
 const route=(path:string,txt:string,cls='')=>'<button data-act="'+path+'" class="'+cls+'">'+txt+'</button>'
 const top='<div class="phase-head">'+route(quiz?'/phases':'/moons',l('‹ ','› ')+(quiz?l('Phase lab','معمل الأطوار'):l('Moon atlas','أطلس الأقمار')),'back')+
 (quiz?'':route('/eclipses',l('Eclipses','الكسوف والخسوف'),'eclipse-shortcut')+route('/phase-challenge',l('Guess the phase  →','خمّن الطور  ←'),'try-phase'))+'</div>'
 const part=state.answers.length,score=state.answers.filter((v,i)=>v===prompts[i]).length
 const meter='<div class="score"><small>'+l('Phase challenge','تحدّي الأطوار')+'</small><b>'+num(part)+l(' / ',' من ')+num(8)+'</b></div><progress max="8" value="'+part+'"></progress>'
 const percent=(t:number)=>num(lighting(t).lit*100)+(ar?'٪':'%')
 function reason(i:number,south:boolean){
 const right=(i<4)!==south
 if(i===0)return l('The Moon is between Earth and the Sun. Its sunlit side faces away from Earth.','يقع القمر بين الأرض والشمس، فيتجه نصفه المضاء بعيدًا عن الأرض.')
 if(i===4)return l('Earth lies on the Sun-facing side of the Moon. We see the entire lit half.','تواجه الأرض جانب القمر المضيء فنرى قرصه مضاءً بالكامل.')
 return (i<4?l('The lit area is growing. ','تزداد المساحة المضيئة. '):l('The lit area is shrinking. ','تتناقص المساحة المضيئة. '))+
 (right?l('The bright edge is on the right.','الحافة المضيئة على اليمين.'):l('The bright edge is on the left.','الحافة المضيئة على اليسار.'))
 }
 function question(){
 if(part===8)return meter+'<h1>'+l('Your results','نتيجتك')+' <b>'+num(score)+l(' / ',' من ')+num(8)+'</b></h1><p>'+l('Review the correct phase for each view.','راجع الطور الصحيح لكل صورة.')+'</p><ol class="review">'+prompts.map((p,j)=>'<li><canvas width="80" height="80" data-moon="'+p+'"></canvas><div><strong>'+label(p)+'</strong><p>'+(state.answers[j]===p?l('Correct','صحيح'):l('Your choice · ','اختيارك · ')+label(state.answers[j]))+'</p></div></li>').join('')+'</ol>'+btn('again',l('Try again','أعد التحدّي'),'primary')
 const i=prompts[part]
 return meter+'<h1>'+l('Which phase is this?','ما طور القمر؟')+'</h1><div class="guess"><div><canvas class="guess-image" width="480" height="480" role="img" aria-label="'+percent(i/8)+' '+l('illuminated','إضاءة')+(i===0||i===4?'':i<4?l(' on the right',' على اليمين'):l(' on the left',' على اليسار'))+'"></canvas><p>'+l('Northern view','منظور شمالي')+' · '+percent(i/8)+'</p></div><div><div class="choices">'+options(part).map(k=>btn('pick'+k,label(k),pending<0?'':k===i?'right':k===pending?'wrong':'')) .join('')+'</div><div role="status">'+(pending<0?'':'<strong>'+(pending===i?l('Correct','صحيح'):l('Answer','الإجابة'))+' · '+label(i)+'</strong><p>'+reason(i,false)+'</p>'+btn('next',part===7?l('View results','النتيجة'):l('Next view','الصورة التالية'),'primary'))+'</div></div></div>'
 }
 function stage(){
 const rays=[-75,-37,0,37,75].map(y=>'<path d="M108 '+(173+y)+'h132m-9 -5 9 5-9 5"/>').join('')
 return '<div class="lab-heading"><h1>'+l('Moon phases','أطوار القمر')+'</h1><span>'+l('Teaching model · sizes and distances adjusted','نموذج تعليمي · أحجام ومسافات توضيحية')+'</span></div>'+
 '<div class="phase-stage"><section class="space-view"><small>'+l('View from above','من أعلى المدار')+'</small><svg viewBox="0 0 602 350" role="img" aria-label="'+l('Sunlight reaches the Moon from the left','تصل أشعة الشمس إلى القمر من اليسار')+'">'+
 '<g stroke="#ff853f" stroke-width="1.4" opacity=".72">'+rays+'</g><circle cx="397" cy="173" r="134" class="path"/><path id="sweep"/><path id="sight"/>'+
 '<image href="'+sun+'" width="242" height="242" x="-64" y="52"/><image href="'+earth+'" width="194" height="194" x="300" y="76"/>'+
 '<g id="satellite" aria-label="'+l('Moon','القمر')+'"><circle r="23" fill="#13212e" stroke="#7191aa"/><path d="M0 -23A23 23 0 0 0 0 23Z" fill="#d8e5ed"/><circle r="29" fill="none" stroke="#5bd7f5" stroke-width="1"/></g>'+
 '<text id="moonTag">'+l('Moon','القمر')+'</text><text x="56" y="253">'+l('Sun','الشمس')+'</text><text x="397" y="240">'+l('Earth','الأرض')+'</text></svg></section>'+
 '<section class="earth-view"><div><small>'+l('Seen from Earth','كما نراه من الأرض')+'</small>'+btn('hemi',state.south?l('South ⇅','جنوب ⇅'):l('North ⇅','شمال ⇅'))+'</div><canvas id="disk" width="540" height="540" role="img"></canvas><div class="phase-read"><h2></h2><output id="lit"></output></div><p id="why"></p></section></div>'+
 '<div class="rail"><div class="transport">'+btn('run','')+btn('prev',l('− 1 day','− يوم'))+'<output id="age"></output>'+btn('nextDay',l('+ 1 day','+ يوم'))+btn('reset',l('New moon','المحاق'))+'</div>'+
 '<input id="ageSlider" type="range" min="0" max="8000" step="1" dir="ltr" aria-label="'+l('Days since new moon','الأيام منذ المحاق')+'"><div class="phase-stop" dir="ltr">'+phaseLabels.map((_,i)=>btn('stop'+i,'<canvas width="72" height="72" data-moon="'+i+'"></canvas><span dir="auto">'+label(i)+'</span>')).join('')+'</div></div>'+
 '<details><summary>'+l('Why 29.5 days?  ·  Model & sources','لماذا ٢٩٫٥ يومًا؟  ·  النموذج والمراجع')+'</summary><p>'+l('The Moon orbits Earth in about 27.3 days. Earth also moves around the Sun, so returning to the same lighting takes about 29.5 days. The Sun lights half the Moon. The percentage refers to the visible disk, not brightness. This circular diagram omits eclipses and uses enlarged bodies. South rotates the view by 180°.','يدور القمر حول الأرض في نحو ٢٧٫٣ يومًا. وتتحرك الأرض حول الشمس، فيحتاج القمر إلى نحو ٢٩٫٥ يومًا لتتكرر الإضاءة نفسها. تضيء الشمس نصف القمر، والنسبة تخص مساحة الجزء المضاء من القرص المرئي. يتجاهل الرسم الدائري الخسوف ويكبّر الأجرام. يدير المنظور الجنوبي الصورة ١٨٠ درجة.')+'</p>'+phaseSources.map((url,i)=>'<a target="_blank" rel="noopener" href="'+url+'">'+(i?'USNO · Moon phases':'NASA · Daily Moon Guide')+' ↗</a>').join('')+'</details>'
 }
 const html='<article class="phase-lab '+(quiz?'quiz-mode':'')+'">'+top+(quiz?question():stage())+'</article>'
 function attach(): (dt:number)=>boolean {
 let activeLoop:(dt:number)=>void
 function bind(){
 
 const root=document.querySelector<HTMLElement>('.phase-lab')!
 const get=<T extends HTMLElement=HTMLElement>(s:string)=>root.querySelector<T>(s)!
 function refresh(key:string){
 const updated=phaseScreen(ar,quiz,wake)
 root.outerHTML=updated.html
 document.querySelector<HTMLElement>('[data-p="'+key+'"]')?.focus({preventScroll:true})
 bind()
 }
 const part=state.answers.length
 let version=ready
 function icons(){root.querySelectorAll<HTMLCanvasElement>('[data-moon]').forEach(c=>paint(c,Number(c.dataset.moon)/8,quiz?false:state.south,false))}
 icons()
 let last=-1
 function update(){
 if(quiz){if(part<8){paint(get('.guess-image'),prompts[part]/8,false);if(pending>=0)root.querySelectorAll<HTMLButtonElement>('.choices button').forEach(b=>b.disabled=true)}return}
 const t=state.turn,{index,x,y,a}=lighting(t)
 const mx=397+134*x,my=173+134*y
 get('#moonTag').setAttribute('x',String(Math.abs(x)>.91?mx:mx+(x<0?-56:56)))
 get('#moonTag').setAttribute('y',String(my+(Math.abs(x)>.91?-39:5)))
 get('#satellite').setAttribute('transform','translate('+mx+' '+my+')')
 get('#sight').setAttribute('d','M397 173L'+mx+' '+my)
 get('#sweep').setAttribute('d',t===1?'M263 173A134 134 0 1 0 531 173A134 134 0 1 0 263 173':'M263 173A134 134 0 '+(a>Math.PI?1:0)+' 0 '+mx+' '+my)
 get('h2').textContent=label(index)
 get('#lit').textContent=percent(t)
 get('#why').textContent=reason(index,state.south)
 const slider=get<HTMLInputElement>('#ageSlider')
 slider.value=String(Math.round(t*8000))
 get('#age').textContent=l('Day ','يوم ')+num(t*month,2)+l(' / ',' من ')+num(month)
 slider.setAttribute('aria-valuetext',get('#age').textContent!+' · '+label(index))
 get('[data-p=run]').textContent=playing?l('Ⅱ Pause','Ⅱ إيقاف'):l('▶ Play','▶ تشغيل')
 get('#disk').setAttribute('aria-label',label(index)+' '+percent(t))
 paint(get('#disk'),t,state.south)
 root.querySelectorAll('.phase-stop button').forEach((b,j)=>b.setAttribute('aria-pressed',String(index===j)))
 last=t
 }
 if(!quiz){
 const slider=get<HTMLInputElement>('#ageSlider')
 slider.oninput=()=>{playing=false;state.turn=+slider.value/8000;update()}
 slider.onchange=store
 }
 
 root.onclick=e=>{
 const key=(e.target as Element).closest<HTMLElement>('[data-p]')?.dataset.p
 if(!key)return
 if(quiz){
 if(key.startsWith('pick')&&pending<0)pending=Number(key.slice(4))
 else if(key==='next'&&pending>=0){state.answers.push(pending);pending=-1}
 else if(key==='again'){state.answers=[];pending=-1}
 else return
 store();refresh(pending>=0?'next':state.answers.length===8?'again':'pick'+options(state.answers.length)[0])
 if(pending<0)window.scrollTo(0,0)
 return
 }
 playing=key==='run'?!playing:false
 if(key==='prev'||key==='nextDay')state.turn=(state.turn+(key==='prev'?-1:1)/month+1)%1
 if(key.startsWith('stop'))state.turn=Number(key.slice(4))/8
 if(key==='reset')state.turn=0
 if(key==='hemi'){state.south=!state.south;store();refresh(key);return}
 update();store()
 }
 update()
 activeLoop=(dt:number)=>{
 if(playing&&!quiz&&dt>0)state.turn=(state.turn+dt/18)%1
 if(version!==ready||(!quiz&&last!==state.turn)){version=ready;update()}
 }
 }
 bind()
 return (dt:number)=>{activeLoop(dt);return playing&&!quiz}
 }
 return {html,attach}
}






