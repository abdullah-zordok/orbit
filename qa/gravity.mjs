import {chromium} from 'playwright'
import {resolve} from 'node:path'
import {existsSync,readdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const out=process.argv[2]
const root=process.env.LOCALAPPDATA+'/ms-playwright/'
const executablePath=existsSync(root)?readdirSync(root).reverse().map(k=>root+k+'/chrome-win64/chrome.exe').find(existsSync):undefined
const browser=await chromium.launch({executablePath})
const base='http://localhost:5717'
const errors=[]
const routes=JSON.parse(readFileSync('vercel.json')).rewrites
assert.ok(routes.some(r=>new RegExp('^'+r.source+'$').test('/gravity-lab')&&r.destination==='/index.html'))
async function open(width,path,opts={}){
 const context=await browser.newContext({viewport:{width,height:width<700?844:940},hasTouch:width<=768,reducedMotion:opts.motion?'no-preference':'reduce'})
 const p=await context.newPage()
 p.setDefaultTimeout(7000)
 p.on('pageerror',error=>errors.push(error.message))
 await p.route('**/*',r=>{
  const {origin,pathname}=new URL(r.request().url())
  if(origin!==base||opts.fail&&/gravity-lab-|orbit-map-/.test(pathname))return r.abort()
  const file=resolve('dist',pathname.includes('.')?pathname.slice(1):'index.html')
  return existsSync(file)?r.fulfill({path:file}):r.abort()
 })
 await p.addInitScript(({blocked,flat})=>{
  if(flat)localStorage.setItem('orbit1',JSON.stringify({v:1,flat:true,motion:false}))
  window.calls=0
  const raf=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=f=>raf(t=>{window.calls++;f(t)})
  if(blocked)Object.defineProperty(window,'localStorage',{get(){throw Error('Denied')}})
 },opts)
 await p.goto(base+path)
 return p
}
async function idle(p){
 await p.waitForTimeout(130)
 const calls=await p.evaluate(()=>window.calls)
 await p.waitForTimeout(220)
 assert.equal(await p.evaluate(()=>window.calls),calls)
}
async function photo(p,label){
 await p.evaluate(()=>document.fonts.ready)
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label)
 if(out)await p.screenshot({path:resolve(out,label+'.png'),fullPage:true})
}
const route='/gravity-lab'
const result='#gravity-result[data-winner]'
const key='orbit-gravity-v1'
const save='#gj-save',step='#gj-step',end='#gj-end'
const lab='[data-act="/lab"]'
try{
 for(const width of [360,390,768,1440])for(const lang of ['en','ar']){
  const p=await open(width,'/lab')
  const hit=q=>width<=768?p.locator(q).first().tap():p.locator(q).first().press('Enter')
  if(lang==='ar')await hit('[data-act="lang"]')
  await p.selectOption('#target','3')
  if(width===360)await photo(p,lang+'-lab')
  const map=await p.evaluate(()=>localStorage.orbit2)
  await hit('[data-act="/gravity-lab"]')
  await p.waitForSelector('#gravity-lab')
  assert.equal(await p.getAttribute('html','lang'),lang)
  assert.equal(await p.locator('#gj-world-0 option').count(),4)
  assert.ok(await p.isDisabled('#gj-play'))
  await p.press('#gj-speed','ArrowRight')
  assert.equal(await p.inputValue('#gj-speed'),'5.5')
  await p.press('#gj-speed','ArrowLeft')
  await hit('[data-guess="1"]')
  for(let i=0;i<3;i++)await hit('#gj-play')
  await hit(step)
  await idle(p)
  await photo(p,lang+width+'-flight')
  await hit(save)
  const time=await p.innerText('.gj-info bdi')
  await p.reload()
  assert.equal(await p.innerText('.gj-info bdi'),time)
  await hit(end)
  assert.equal(await p.getAttribute(result,'data-winner'),'mars')
  assert.equal(await p.locator('.gj-high:not([hidden])').count(),2)
  await photo(p,lang+width+'-end')
  await hit('#gj-reset')
  await p.selectOption('#gj-world-0','1')
  assert.ok(await p.isDisabled('#gj-world-1 [value="1"]'))
  await hit('[data-guess="1"]')
  await hit(end)
  assert.equal(await p.getAttribute(result,'data-winner'),'mercury')
  assert.equal(await p.evaluate(()=>localStorage.orbit2),map)
  await p.goBack()
  assert.equal(await p.inputValue('#target'),'3')
  await p.goForward()
  await p.waitForSelector('#gravity-lab')
  await hit(lab)
  await hit('[data-act="/orbit-race"]')
  await p.waitForSelector('#race-days')
  await p.close()
  console.log(width,lang,'touch/keyboard, restore, outcome, history OK')
 }
 const p=await open(390,route,{motion:true})
 await p.click('[data-guess="0"]')
 await p.click('#gj-play')
 await p.waitForFunction(()=>parseFloat(document.querySelector('.gj-now').textContent)>0)
 await p.click('#gj-play')
 await idle(p)
 await p.click(save)
 const other=await p.context().newPage()
 // Same origin, independent document writing another valid saved trial.
 await other.route('**/*',r=>r.fulfill({body:'<html></html>',contentType:'text/html'}))
 await other.goto(base+'/')
 await other.evaluate(key=>localStorage.setItem(key,JSON.stringify({v:1,first:1,second:4,guess:0,speed:7,elapsed:0})),key)
 await p.waitForSelector('#gj-conflict')
 await p.click(save)
 assert.equal(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).speed,key),7)
 await p.click('#gj-load')
 assert.equal(await p.inputValue('#gj-speed'),'7')
 await other.evaluate(key=>localStorage.removeItem(key),key)
 await p.click('#gj-replace')
 assert.equal(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).speed,key),7)
 await other.close()
 await p.click('[data-guess="1"]')
 await p.click('#gj-play')
 await p.waitForSelector(result)
 await idle(p)
 await p.close()
 const denied=await open(360,route,{blocked:true})
 await denied.click(save)
 assert.match(await denied.innerText('#gj-status'),/unavailable/)
 await denied.close()
 const bad=await open(360,route,{fail:true})
 await bad.click('article '+lab)
 await bad.waitForSelector('#target')
 await bad.close()
 for(const path of ['/mystery','/solar-day','/phases','/eclipses']){
  const old=await open(390,path)
  await old.waitForSelector('article h1')
  if(path==='/phases'){
   await old.click('[data-act="/eclipses"]')
   await old.click('[data-act="showPhase"]')
   await old.waitForSelector('#ageSlider')
  }
  await idle(old)
  await old.close()
 }
 for(const lang of ['en','ar']){
  // Swiping between bodies belongs to the 2D map. In 3D the same gesture turns the camera.
  const map=await open(390,'/system',{fail:lang==='ar',flat:true})
  if(lang==='ar')await map.tap('[data-act="lang"]')
  await map.waitForSelector('#sky')
  if(out)await map.screenshot({path:resolve(out,lang+'-map.png')})
  await map.setViewportSize({width:768,height:844})
  await map.waitForFunction(()=>document.querySelector('.strip').scrollWidth<=900)
  await map.setViewportSize({width:390,height:844})
  await map.waitForFunction(()=>{const rect=document.querySelector('.strip .chosen').getBoundingClientRect();return rect.left>=0&&rect.right<=innerWidth})
  await map.locator('.strip').scrollIntoViewIfNeeded()
  const visible=await map.locator('.strip .chosen').evaluate(el=>{
   const rect=el.getBoundingClientRect()
   return rect.left>=0&&rect.right<=innerWidth
  })
  assert.ok(visible)
  if(out)await map.screenshot({path:resolve(out,lang+'-strip.png')})
  await map.evaluate(()=>{document.querySelector('.strip').scrollLeft=0;scrollTo(0,0)})
  await idle(map)
  assert.equal(await map.locator('.strip').evaluate(el=>el.scrollLeft),0)
  const c=await map.context().newCDPSession(map)
  const from=lang==='ar'?120:260,to=390-from
  // Model a finger drag instead of dispatching every sample at the same instant.
  let timestamp=Date.now()/1000-.3
  for(const [type,x] of [['touchStart',from],['touchMove',195],['touchMove',to],['touchEnd',to]]){
   await c.send('Input.dispatchTouchEvent',{type,timestamp:timestamp+=.06,touchPoints:type==='touchEnd'?[]:[{x,y:320}]})
  }
  await map.waitForFunction(()=>document.querySelector('h1')?.textContent.match(/Uranus|أورانوس/))
  await idle(map)
  await map.tap('[data-act=bodyPrev]')
  await map.waitForFunction(()=>document.querySelector('h1')?.textContent.match(/Saturn|زحل/))
  await idle(map)
  await map.close()
 }
 assert.deepEqual(errors,[])
 console.log('Play, pause, idle, two tabs, blocked storage, chunk failure, old screens, swipes and atlas fallback OK')
}finally{await browser.close()}
