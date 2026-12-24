import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {readdirSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.LOCALAPPDATA+'/ms-playwright/'
const browser=await chromium.launch({executablePath:existsSync(root)&&process.platform==='win32'?readdirSync(root).sort().reverse().map(k=>root+k+'/chrome-win64/chrome.exe').find(existsSync):undefined,args:['--enable-unsafe-swiftshader']})
// Fulfill from the production build in memory. No listening server or external requests.
const base='http://localhost:5717'
const errors=[]
async function page(width,block=true,reduce=true){
 const p=await browser.newPage({viewport:{width,height:width===390?844:900},hasTouch:width<400,reducedMotion:reduce?'reduce':'no-preference'})
 p.setDefaultTimeout(5500)
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>{
 const {origin,pathname}=new URL(r.request().url())
 if(origin!==base)return r.abort()
 const f=resolve('dist',pathname.slice(1).includes('.')?pathname.slice(1):'index.html')
 if(!existsSync(f))return r.abort()
 return r.fulfill({path:f})})
 await p.addInitScript(block=>{
 window.stats={raf:0,textures:[]}
 const raf=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=fn=>raf(t=>{stats.raf++;fn(t)})
 const make=CanvasRenderingContext2D.prototype.createImageData
 CanvasRenderingContext2D.prototype.createImageData=function(...args){stats.textures.push(args[0]);return make.apply(this,args)}
 const context=HTMLCanvasElement.prototype.getContext
 HTMLCanvasElement.prototype.getContext=function(k,...a){
 if(block&&k.startsWith('webgl'))return null
 const g=context.call(this,k,...a)
 if(k==='webgl2'&&g)window.testGL=g
 return g}
 },block)
 return p
}
const hide=(p,state)=>p.evaluate(state=>{Object.defineProperty(document,'hidden',{configurable:true,value:state});document.dispatchEvent(new Event('visibilitychange'))},state)
const read=p=>p.evaluate(()=>stats)
try{
const act=k=>'[data-act="'+k+'"]'
const idle=async(p,scenario)=>{
 await p.waitForTimeout(150)
 const a=await read(p)
 await p.waitForTimeout(200)
 const b=await read(p)
 assert.equal(b.raf,a.raf,scenario+' requested frames while idle')
}
const interaction=async(p,k,range)=>{
 const prev=await p.inputValue(range)
 await p.locator(k).first().press('Enter')
 await p.waitForFunction(([selector,value])=>document.querySelector(selector).value!==value,[range,prev])
 await p.locator(k).first().press('Enter')
 await idle(p,k)
}
for(const w of [390,1440]){
 const p=await page(w)
 await p.goto(base+'/system')
 await p.waitForSelector('#sky')
 await idle(p,'system')
 // The large ringless Saturn is only needed on the comparison screen.
 assert.ok(!(await read(p)).textures.includes(720))
 const click=k=>w===390?p.locator(act(k)).first().tap():p.locator(act(k)).first().click()
 const width=()=>p.locator('#sky canvas').evaluate(c=>c.width)
 const original=await width()
 await p.setViewportSize({width:w-30,height:810})
 await p.waitForFunction(w=>document.querySelector('#sky canvas').width!==w,original)
 await click('rate2')
 await p.waitForFunction(()=>!document.querySelector('#days').innerText.endsWith(' 0'))
 await hide(p,true)
 const d=await p.innerText('#days')
 await idle(p,'hidden')
 assert.equal(await p.innerText('#days'),d)
 await hide(p,false)
 await p.waitForFunction(v=>document.querySelector('#days').innerText!==v,d)
 await click('play')
 await idle(p,'repaused')
 await click('/body/saturn')
 await p.waitForSelector('#fallback button')
 const painted=()=>p.locator('.object canvas').evaluate(c=>c.toDataURL().slice(-70000))
 const old=await painted()
 await click('rotR')
 await p.waitForTimeout(120)
 assert.ok((await painted())!==old)
 await click('plus')
 await p.waitForFunction(()=>document.querySelector('.object').style.transform==='scale(1.15)')
 await click('home')
 await click('earth')
 await p.waitForSelector('.ruler')
 assert.match(await p.innerText('.result'),/9.14/)
 // Ringless Saturn now comes from the shared picture sheet, never from a new drawing.
 assert.equal((await read(p)).textures.filter(size=>size===720).length,0)
 await click('lang')
 assert.equal((await read(p)).textures.filter(size=>size===720).length,0)
 assert.equal(await p.locator('html').getAttribute('dir'),'rtl')
 await p.goBack()
 await p.waitForSelector('.object')
 await idle(p,'back to Saturn')
 await click('/lab')
 await p.selectOption('#target','4')
 await click('zero')
 await click('jump')
 assert.match(await p.innerText('#elapsed'),/٦٨٧/)
 await click('/predict')
 await p.fill('#pr-guess','١٫٨٨')
 await p.press('#pr-guess','Enter')
 await p.press('#pr-range','End')
 await p.waitForSelector('.pr-answer')
 assert.match(await p.innerText('#pr-v1'),/١٫٨٨/)
 await idle(p,'completed prediction')
 await p.close()
 console.log(w,'2D, resize, clock, compare, history, RTL and reduced motion OK')
}
for(const [path,key,range] of [
 ['phases','p=run','#ageSlider'],['signal','s=send','#s-scrub'],['retrograde','r=play','#r-time'],
 ['solar-day','sd=play','#sd-seek'],['transit','tr=play','#tr-position'],
 ['equal-areas','ka=play','#ka-time'],['conjunction','cj=play','#cj-range'],['predict','p=play','#pr-range']
]){
 const p=await page(390,true,false)
 await p.goto(base+'/'+path)
 if(path==='predict'){
  await p.fill('#pr-guess','29')
  await p.press('#pr-guess','Enter')
 }
 await p.waitForSelector(range)
 await idle(p,path)
 await interaction(p,'[data-'+key+']',range)
 console.log(path,'play, pause, idle OK')
 await p.close()
}
const empty=await page(390)
await empty.goto(base+'/orbit-journal')
await empty.waitForSelector('.pr-log')
assert.deepEqual((await read(empty)).textures,[])
await empty.goto(base+'/eclipses')
await empty.waitForSelector('.eclipse-lab')
await idle(empty,'eclipses')
await empty.close()
const gl=await page(1440,false)
await gl.goto(base+'/body/saturn')
await gl.waitForSelector('canvas.space.on')
await idle(gl,'WebGL')
await gl.evaluate(()=>{window.loss=testGL.getExtension('WEBGL_lose_context');loss.loseContext()})
await gl.waitForSelector('#fallback button')
await gl.evaluate(()=>loss.restoreContext())
await gl.waitForSelector('#fallback button',{state:'detached'})
await gl.waitForSelector('canvas.space.on')
assert.ok(await gl.evaluate(()=>!testGL.isContextLost()))
await idle(gl,'restored WebGL')
console.log('WebGL loss and restore OK')
await gl.close()
assert.deepEqual(errors,[])
}finally{await browser.close()}
