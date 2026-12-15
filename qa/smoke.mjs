import {preview} from 'vite'
import {chromium} from 'playwright'
import {existsSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.LOCALAPPDATA+'/ms-playwright/'
const executablePath=existsSync(root)?readdirSync(root).filter(x=>x.startsWith('chromium_headless_shell-')).sort().reverse().map(x=>root+x+'/chrome-headless-shell-win64/chrome-headless-shell.exe').find(existsSync):undefined
let port=4717
const serve=()=>preview({preview:{host:'127.0.0.1',port,strictPort:true}})
const server=await serve().catch(err=>{if(err.code!=='EACCES')throw err;port=14717;console.log('4717 reserved; using',port);return serve()})
let browser
try{
const full=executablePath?.replace('chromium_headless_shell-','chromium-').replace('chrome-headless-shell-win64/chrome-headless-shell.exe','chrome-win64/chrome.exe')
browser=await chromium.launch({executablePath:full&&existsSync(full)?full:executablePath,args:['--enable-unsafe-swiftshader']})
for(const [width,height] of [[1440,900],[390,844],[768,1024],[360,800]]){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:width===360?'reduce':'no-preference'})
 const p=await context.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.addInitScript(disable=>{
 // Give the flight controls enough time for a real click on software-rendered Chromium.
 const animate=Element.prototype.animate
 Element.prototype.animate=function(...args){
 const anim=animate.apply(this,args)
 if(this.classList.contains('object'))anim.playbackRate=.15
 return anim
 }
 if(disable){const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...a){return type==='webgl2'?null:orig.call(this,type,...a)}}
 if(!disable){
 const original=HTMLCanvasElement.prototype.getContext
 HTMLCanvasElement.prototype.getContext=function(kind,...args){
 const context=original.call(this,kind,...args)
 if(kind==='webgl2'&&context)window.currentGL=context
 return context
 }
 }
 window.metrics={cls:0};new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.metrics.cls+=e.value}).observe({type:'layout-shift',buffered:true})
 new PerformanceObserver(l=>window.metrics.lcp=l.getEntries().at(-1).startTime).observe({type:'largest-contentful-paint',buffered:true})
 },width===360)
 const click=a=>p.locator('[data-act="'+a+'"]').first().click({timeout:4000})
 const snap=async s=>{await p.waitForTimeout(180);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),s+' overflow '+width);await p.screenshot({path:'qa/'+width+'-'+s+'.png',fullPage:true})}
 const title=async s=>assert.equal(await p.locator('h1').textContent(),s)
 await p.goto('http://127.0.0.1:'+port+'/');await p.waitForSelector('h1',{timeout:5000})
 await snap('system');console.log(width,await p.evaluate(()=>window.metrics))
 await click('/body/saturn');await title('Saturn')
 if(width!==360){await click('hold');await click('skip')}
 await snap('saturn')
 if(width===1440){
 await p.waitForFunction(()=>window.currentGL?.canvas.width===960)
 await p.evaluate(()=>{window.loss=window.currentGL.getExtension('WEBGL_lose_context');window.loss.loseContext()})
 await p.waitForSelector('#fallback button',{timeout:4000});await snap('fallback')
 await p.evaluate(()=>window.loss.restoreContext());await p.waitForSelector('#fallback button',{state:'detached',timeout:5000})
 await p.waitForFunction(()=>window.currentGL.canvas.width===960&&!window.currentGL.isContextLost())
 await snap('restored')
 }
 if(width===360){assert.equal(await p.locator('#days').textContent(),'Day 0');assert(await p.locator('.flight').isHidden())}
 if(width!==360)assert.equal(await p.locator('#fallback button').count(),0)
 await click('rotR');await click('plus');await click('home');await click('tip');assert(await p.locator('.note').isVisible())
 await click('earth');await snap('compare');assert.match(await p.locator('.result').innerText(),/9.14/)
 await click('precision');assert.match(await p.locator('.result').innerText(),/9.1402/)
 await p.locator('#measure').fill('500');assert.match(await p.locator('#reading').innerText(),/4 full/)
 await click('full');await click('lang');await snap('ruler-ar');await click('lang');await click('precision')
 await click('rate2');await click('play')
 const t=await p.locator('#days').textContent();await p.waitForTimeout(170);assert.equal(t,await p.locator('#days').textContent())
 await click('/lab');await click('zero');await click('jump')
 assert.match(await p.locator('#elapsed').innerText(),/10,747/)
 await click('answer6');assert.match(await p.locator('#explain').innerText(),/Try again/)
 await click('answer3');await snap('lab')
 if(width===768){
 const bar=await p.locator('#scrub').boundingBox()
 await p.mouse.move(bar.x+bar.width-8,bar.y+bar.height/2);await p.mouse.down()
 await p.mouse.move(bar.x+bar.width*.3,bar.y+bar.height/2,{steps:6});await p.mouse.up()
 const fraction=await p.locator('#scrub').evaluate(s=>s.value/s.max);assert(fraction>.25&&fraction<.35)
 }
 await p.locator('#scrub').fill('5373.5');assert.match(await p.locator('#elapsed').innerText(),/5,373.5/)
 await p.reload();await title('Time lab');assert.match(await p.locator('#elapsed').innerText(),/5,373.5/)
 await click('lang');await snap('lab-ar');await click('lang')
 await p.locator('.index').selectOption('3');await title('Earth');if(width!==360)await click('skip');await snap('earth')
 if(width===390){
 const box=await p.locator('.scene').boundingBox()
 const start=await p.locator('.object canvas').evaluate(c=>c.toDataURL().slice(0,150000))
 await p.mouse.move(box.x+box.width*.36,box.y+box.height*.5);await p.mouse.down()
 await p.mouse.move(box.x+box.width*.67,box.y+box.height*.5,{steps:5});await p.mouse.up()
 await p.waitForTimeout(180)
 assert.notEqual(await p.locator('.object canvas').evaluate(c=>c.toDataURL().slice(0,150000)),start)
 }
 await p.goBack();await title('Time lab');await p.locator('#target').selectOption('4');await click('zero');await click('jump')
 assert.match(await p.locator('#elapsed').innerText(),/687/)
 await click('pick4');await title('Mars');await p.reload();await title('Mars')
 await click('/system');await click('mode1');await snap('distances');await click('inner');await snap('inner');await click('mode2')
 await click('lang');await snap('ar');await click('settings');await p.keyboard.press('Escape');await p.waitForSelector('dialog',{state:'hidden'});assert(await p.locator('[data-act=settings]').evaluate(e=>e===document.activeElement))
 await click('pick6');await title('زحل');if(width!==360)await click('skip');await snap('ar-body');await click('lang')
 await click('/tour');await click('next');await title('Earth');await p.locator('aside [data-act="/lab"]').click();await p.reload();await click('/tour');await title('Earth');await click('prev');await title('Sun')
 await click('/sources');await p.goBack();await title('Sun')
 await p.evaluate(()=>{for(const i of [6,4,7])document.querySelector('[data-act=pick'+i+']').click()})
 await title('Uranus');await click('earth');await p.locator('.pair select').last().selectOption('7')
 assert.match(await p.locator('.result').innerText(),/1×/)
 if(width===360)for(let i=0;i<9;i++){await click('pick'+i);await p.waitForSelector('#fallback button');await click('earth');await click('/sources')}
 await click('settings');await click('setting0');await click('setting1');await click('setting2');await click('reset');await title('Saturn')
 await p.goto('http://127.0.0.1:'+port+'/body/nope');await title('Destination not found');await click('/system')
 if(width===390){
 await click('rate3')
 const session=await p.context().newCDPSession(p)
 const day=async()=>Number((await p.locator('#days').textContent()).replace(/[^0-9.]/g,''))
 await session.send('Emulation.setFocusEmulationEnabled',{enabled:false})
 await p.evaluate(()=>{window.events=[];for(const k of ['visibilitychange','freeze','resume'])document.addEventListener(k,()=>window.events.push([k,document.hidden,document.querySelector('#days').textContent]))})
 const cover=await p.context().newPage()
 await cover.bringToFront()
 const hidden=await p.evaluate(()=>document.hidden)
 const beforeFreeze=await day()
 await session.send('Page.setWebLifecycleState',{state:'frozen'})
 await new Promise(resolve=>setTimeout(resolve,1600))
 await session.send('Page.setWebLifecycleState',{state:'active'})
 await p.bringToFront()
 const gap=(await day())-beforeFreeze
 const events=await p.evaluate(()=>window.events)
 console.log('background',hidden,events)
 await cover.close()
 console.log('simulated days added around 1.6s browser freeze at 100 d/s',gap)
 if(hidden||events.some(e=>e[1]))assert(gap<100)
 else console.log('SKIP actual background: shell kept page visible. Testing visibilitychange below.')
 await session.detach()
 await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))})
 const moment=await p.locator('#days').textContent();await p.waitForTimeout(700);assert.equal(moment,await p.locator('#days').textContent())
 await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))})
 await p.waitForFunction(value=>document.querySelector('#days').textContent!==value,moment,{timeout:4000})
 assert.notEqual(moment,await p.locator('#days').textContent())
 await p.addInitScript(()=>localStorage.setItem('orbit2','invalid'))
 await p.goto('http://127.0.0.1:'+port+'/system');await title('Saturn')
 }
 console.log(errors);assert.deepEqual(errors,[])
 await context.close()
}
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}










