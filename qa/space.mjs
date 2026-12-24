// 3D views against the production build: npm run build && node qa/space.mjs [screenshot folder]
import {preview} from 'vite'
import {chromium} from 'playwright'
import {existsSync,readdirSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const root=process.env.LOCALAPPDATA+'/ms-playwright/'
const executablePath=existsSync(root)?readdirSync(root).filter(x=>x.startsWith('chromium-')).sort().reverse().map(x=>root+x+'/chrome-win64/chrome.exe').find(existsSync):undefined
const out=process.argv[2]&&resolve(process.argv[2])
if(out)mkdirSync(out,{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4727,strictPort:true}}),url='http://127.0.0.1:4727'
let browser
const act=k=>'[data-act="'+k+'"]'
async function open(path,{width=1440,ar=false,reduce=true,gl=true,progress={},prefs={}}={}){
 const phone=width<500
 const context=await browser.newContext({viewport:{width,height:phone?844:900},hasTouch:phone,isMobile:phone,reducedMotion:reduce?'reduce':'no-preference'})
 const p=await context.newPage(),errors=[],files=[]
 p.setDefaultTimeout(9000)
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('requestfailed',r=>errors.push('failed '+r.url()));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 p.on('request',r=>files.push(new URL(r.url()).pathname))
 await p.addInitScript(([gl,prefs,progress])=>{
  window.frames3=0;window.contexts=0
  const raf=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=f=>raf(t=>{window.frames3++;f(t)})
  const get=HTMLCanvasElement.prototype.getContext,seen=new WeakSet()
  HTMLCanvasElement.prototype.getContext=function(k,...a){
   if(k==='webgl2'&&!gl)return null
   const c=get.call(this,k,...a)
   if(k==='webgl2'&&c&&!seen.has(c)){seen.add(c);window.contexts++;window.gl3=c}
   return c
  }
  if(!sessionStorage.getItem('once')){
   sessionStorage.setItem('once','1')
   localStorage.setItem('orbit1',JSON.stringify(prefs));localStorage.setItem('orbit2',JSON.stringify(progress))
  }
 },[gl,{v:1,ar,high:true,motion:!reduce,miles:false,...prefs},{v:2,id:6,other:3,step:0,days:0,origin:0,precise:false,mode:0,...progress}])
 await p.goto(url+path,{timeout:30000})
 return {p,errors,files,context,
  ready:()=>p.waitForSelector('canvas.space.on'),
  shot:name=>out&&p.screenshot({path:resolve(out,name+'.png')}),
  async done(){
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+' overflows at '+width)
   assert.deepEqual(errors,[]);await context.close()
  }}
}
const still=async(p,why)=>{
 await p.waitForTimeout(500)
 const a=await p.evaluate(()=>frames3);await p.waitForTimeout(400)
 assert.equal(await p.evaluate(()=>frames3),a,why+' keeps drawing while idle')
}
const picture=async(p,sel)=>(await p.locator(sel).screenshot()).toString('base64')
// Share of clearly different pixels. Rasterizing the same view twice may still differ by one color level.
const change=(p,a,b)=>p.evaluate(async list=>{
 const [a,b]=await Promise.all(list.map(async s=>{
  const i=new Image();i.src='data:image/png;base64,'+s;await i.decode()
  const c=document.createElement('canvas');c.width=i.width;c.height=i.height
  const x=c.getContext('2d');x.drawImage(i,0,0);return x.getImageData(0,0,c.width,c.height).data
 }))
 let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>24)n++
 return n*4/a.length
},[a,b])
const drag=async(p,sel,dx,dy)=>{
 const b=await p.locator(sel).boundingBox(),x=b.x+b.width*.5,y=b.y+b.height*.62
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:5});await p.mouse.up();await p.waitForTimeout(250)
}
try{
 browser=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--no-proxy-server']})
 // Close-ups: dragging, tilting and keys must change what is visible, then return home.
 for(const [width,ar] of [[1440,false],[390,true]]){
  const {p,ready,shot,done,files}=await open('/body/saturn',{width,ar});await ready();await p.waitForTimeout(500)
  assert.ok(files.some(f=>/saturn-[\w-]+\.webp/.test(f))&&files.some(f=>/ring-[\w-]+\.webp/.test(f)))
  assert.ok(!files.some(f=>/(jupiter|mars|earth-night)-[\w-]+\.webp/.test(f)),'only the maps of this planet')
  if(width===1440)assert.ok(await p.evaluate(()=>{const r=document.querySelector('.strip').getBoundingClientRect();return r.bottom<=innerHeight+1&&document.documentElement.scrollHeight<=innerHeight+1}),'planet strip below the fold')
  const first=await picture(p,'.scene');await shot('saturn-'+width)
  await drag(p,'.scene',110,-30);const turned=await picture(p,'.scene');assert.ok(await change(p,turned,first)>.05,'dragging changes the view')
  await p.locator(act('home')).click();await p.waitForTimeout(250);assert.ok(await change(p,await picture(p,'.scene'),first)<.001,'reset restores the view')
  await p.locator(act('leanD')).click();await p.waitForTimeout(250);assert.ok(await change(p,await picture(p,'.scene'),first)>.02,'tilt changes the view')
  await p.locator('.scene').focus();await p.keyboard.press('ArrowRight');await p.waitForTimeout(250)
  await still(p,'Saturn')
  assert.equal(await p.locator('.body-links .primary').count(),1,'one primary action')
  await done()
 }
 for(const body of ['sun','mercury','venus','earth','mars','jupiter','uranus','neptune'])for(const ar of [false,true]){
  const {p,ready,shot,done}=await open('/body/'+body,{ar});await ready();await p.waitForTimeout(450)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),body+' does not fit 900 px '+ar)
  assert.equal(await p.locator('.body-links .primary').count(),1)
  await shot(body+(ar?'-ar':''));await done()
 }
 console.log('Close-ups: drag, tilt, keys, reset, idle, one screen and one primary action OK')

 // Time lab: the lap counters, the readout and the trace table must state the same time.
 for(const [width,ar] of [[1440,false],[390,true]]){
  const {p,ready,shot,done}=await open('/lab',{width,ar});await ready()
  const laps=()=>p.locator('.duel-count strong').allInnerTexts()
  const western=s=>s.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫','.')
  const counts=async()=>(await laps()).map(s=>Number(western(s)))
  assert.deepEqual(await counts(),[0,0])
  assert.match(await p.locator('.duel-note').innerText(),ar?/ليست بمقياس/:/not to scale/)
  // Reduced motion: the finished year is shown at once.
  await p.locator(act('raceRun')).click()
  assert.deepEqual(await counts(),[29.43,1])
  assert.match(western(await p.locator('#elapsed').innerText()),/10.747/)
  assert.match(western(await p.locator('.trace').nth(2).locator('span').innerText()),/29\.43/)
  await p.waitForTimeout(300);await shot('lab-'+width)
  const gl=await p.evaluate(()=>contexts),before=await picture(p,'.duel-view')
  await p.locator('#scrub').fill('5373.5');assert.deepEqual(await counts(),[14.71,.5])
  await p.waitForTimeout(150);assert.ok(await change(p,await picture(p,'.duel-view'),before)>.02,'scrubbing moves the race')
  await drag(p,'.duel-view',80,60)
  await p.locator(act('jump')).click();await p.locator(act('lang')).click();await p.waitForTimeout(200)
  assert.equal(await p.evaluate(()=>contexts),gl,'time and language reuse one WebGL context')
  await p.locator('#target').selectOption('4');await p.waitForSelector('canvas.space.on')
  assert.equal(await p.locator('.duel-count').count(),2)
  await still(p,'time lab');await done()
 }
 {
  // With motion: play, pause, change pace, resume and stop exactly at the end of the year.
  const {p,ready,done}=await open('/lab',{reduce:false});await ready()
  const value=()=>p.locator('#scrub').evaluate(e=>Number(e.value))
  await p.locator(act('raceRun')).click();await p.waitForFunction(()=>document.querySelector('#scrub').value>300)
  await p.locator(act('racePlay')).click();const held=await value();await p.waitForTimeout(300);assert.equal(await value(),held)
  await p.locator(act('pace2')).click();assert.ok(await p.locator(act('pace2')).evaluate(e=>e.classList.contains('active')))
  await p.waitForFunction(()=>document.querySelector('.duel-count strong').textContent==='29.43',undefined,{timeout:60000})
  assert.equal(await value(),10747);await still(p,'finished race')
  // The fast pace belongs to this page only.
  await p.locator(act('pace2')).click();await p.locator('header '+act('/system')).last().click()
  assert.equal(await p.locator('.clock .group .active').count(),1);await done()
 }
 console.log('Time lab: 29.43 laps, scrub, pause, pace, exact stop, one context and idle OK')

 // System map: 3D by default, the drawn map one click away and remembered.
 for(const [width,ar] of [[1440,false],[390,true]]){
  const {p,ready,shot,done}=await open('/system',{width,ar});await ready();await p.waitForTimeout(400);await shot('system-'+width)
  const deep=await picture(p,'#sky');await drag(p,'#sky',90,40);assert.ok(await change(p,await picture(p,'#sky'),deep)>.02,'the map tilts')
  await p.locator('.labels,'+act('select5')).first().dispatchEvent('click')
  assert.match(await p.locator('h1').innerText(),/Jupiter|المشتري/)
  assert.ok(await p.locator('.map.deep '+act('leanU')).isVisible(),'camera buttons survive a new selection')
  assert.equal(await p.evaluate(()=>contexts),1);await still(p,'3D map')
  await p.locator(act('view1')).click();assert.equal(await p.locator('canvas.space').count(),0);await shot('flat-'+width)
  await p.reload();await p.waitForSelector('#sky');await p.waitForTimeout(500);assert.equal(await p.locator('canvas.space').count(),0,'2D choice is kept')
  await p.locator(act('view0')).click();await ready();await done()
 }
 {
  // A finger that starts on a planet must still scroll the page.
  const {p,ready,context,done}=await open('/body/earth',{width:390});await ready()
  const c=await context.newCDPSession(p)
  for(const [type,y] of [['touchStart',420],['touchMove',360],['touchMove',280],['touchMove',200],['touchEnd']]){
   await c.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:190,y}]:[]});await p.waitForTimeout(30)
  }
  await p.waitForTimeout(300);assert.ok(await p.evaluate(()=>scrollY)>100,'vertical swipe scrolls');await done()
 }
 {
  // Old saves, no WebGL, and a context lost in use.
  const flat=await open('/lab',{gl:false,progress:{days:10747}});await flat.p.waitForTimeout(400)
  assert.equal(await flat.p.locator('.duel-count strong').first().innerText(),'29.43');await flat.shot('lab-flat')
  assert.ok(await flat.p.locator('.duel-view>canvas:not(.space)').evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(Boolean)))
  await flat.p.locator('header '+act('/system')).last().click();assert.ok(await flat.p.locator('.deck').isHidden());await flat.done()
  const lost=await open('/system');await lost.ready()
  await lost.p.evaluate(()=>{window.loss=gl3.getExtension('WEBGL_lose_context');loss.loseContext()})
  await lost.p.waitForSelector('canvas.space.on',{state:'detached'});await lost.shot('system-lost')
  await lost.p.evaluate(()=>loss.restoreContext());await lost.ready();await lost.done()
 }
 {
  // Visiting many views must not leave GPU contexts behind.
  const {p,ready,done}=await open('/system');await ready()
  for(const path of ['pick0','/lab','pick3','/system','pick8','/lab','pick6','/system','pick2','/compare','pick1','/lab','pick5','/moons','/system','pick4','/lab','/system'])await p.locator(act(path)).last().click()
  await ready();assert.equal(await p.locator('canvas.space').count(),1);await done()
 }
 console.log('System map: 2D choice, touch scroll, no WebGL, lost context and cleanup OK')
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}
