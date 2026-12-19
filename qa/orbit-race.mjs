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
assert.ok(routes.some(r=>new RegExp('^'+r.source+'$').test('/orbit-race')&&r.destination==='/index.html'))
async function open(width,path,opts={}){
 const p=await browser.newPage({viewport:{width,height:width<700?844:940},hasTouch:width<=768,reducedMotion:opts.motion?'no-preference':'reduce'})
 p.setDefaultTimeout(7000)
 p.on('pageerror',error=>errors.push(error.message))
 await p.route('**/*',r=>{
  const {origin,pathname}=new URL(r.request().url())
  if(origin!==base||opts.fail&&pathname.includes('orbit-race-'))return r.abort()
  const file=resolve('dist',pathname.includes('.')?pathname.slice(1):'index.html')
  return existsSync(file)?r.fulfill({path:file}):r.abort()
 })
 await p.addInitScript(({blocked})=>{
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
const race='/orbit-race'
const pick='[data-pick="0"]'
const result='#race-result[data-winner]'
const lab='[data-act="/lab"]'
try{
 for(const w of [360,390,768,1440])for(const lang of ['en','ar']){
  const p=await open(w,'/lab')
  const hit=q=>w<=768?p.locator(q).first().tap():p.locator(q).first().press('Enter')
  if(lang==='ar')await hit('[data-act="lang"]')
  await p.selectOption('#target','4')
  if(w===390)await photo(p,lang+'lab')
  const original=await p.evaluate(()=>localStorage.getItem('orbit2'))
  await hit('[data-act="/orbit-race"]')
  assert.equal(await p.inputValue('#race-0'),'4')
  assert.equal(await p.locator('#race-0 option[value="0"]').count(),0)
  assert.ok(await p.locator('#race-1 option[value="4"]').isDisabled())
  assert.equal(await p.getAttribute('html','lang'),lang)
  await p.fill('#race-days','')
  assert.ok(await p.isVisible('#race-error'))
  assert.ok(await p.isDisabled('#race-end'))
  await p.fill('#race-days',lang==='ar'?'٧٣٠٫٤':'730.4')
  await hit('[data-pick="1"]')
  await hit('#race-play')
  assert.equal(await p.locator('#race-time').evaluate(el=>el.value),730.4/10)
  await hit('#race-step')
  await idle(p)
  await photo(p,lang+w+'-step')
  await hit('#race-end')
  assert.equal(await p.getAttribute(result,'data-winner'),'earth')
  await photo(p,lang+w+'-end')
  assert.equal(await p.evaluate(()=>localStorage.getItem('orbit2')),original)
  assert.equal(await p.locator('#race-result bdi').count(),2)
  assert.equal(await p.locator('#race-result bdi').first().evaluate(el=>getComputedStyle(el).direction),'ltr')
  await hit('#race-reset')
  await p.selectOption('#race-0','1')
  await p.selectOption('#race-1','8')
  await p.fill('#race-days','1')
  await hit('[data-pick="2"]')
  await hit('#race-end')
  assert.equal(await p.getAttribute(result,'data-winner'),'tie')
  await p.reload()
  assert.equal(await p.inputValue('#race-0'),'1')
  assert.equal(await p.inputValue('#race-1'),'8')
  assert.equal(await p.inputValue('#race-days'),'1')
  await p.goBack()
  assert.equal(await p.inputValue('#target'),'4')
  await p.goForward()
  await p.waitForSelector('#race-days')
  await hit(lab)
  await hit('[data-act="/predict"]')
  await p.waitForSelector('#pr-guess')
  await p.close()
  console.log(w,lang,'OK')
 }
 const p=await open(390,race,{motion:true})
 await p.click(pick)
 await p.click('#race-play')
 await p.waitForFunction(()=>document.querySelector('#race-time').value>0)
 const hidden=flag=>p.evaluate(flag=>{
  Object.defineProperty(document,'hidden',{value:flag,configurable:true})
  document.dispatchEvent(new Event('visibilitychange'))
 },flag)
 await hidden(true)
 await idle(p)
 await hidden(false)
 await p.click('#race-play')
 await idle(p)
 await p.click('#race-end')
 await idle(p)
 await p.click('#race-reset')
 await p.fill('#race-days','59800')
 await p.click(pick)
 await p.click('#race-end')
 await photo(p,'maximum')
 await p.click('[data-act="lang"]')
 await p.waitForSelector(result)
 await p.click('[data-act="settings"]')
 await p.click('[data-act="reset"]')
 await p.waitForSelector('#sky')
 assert.equal(await p.evaluate(()=>localStorage.getItem('orbit-race-v1')),null)
 await p.close()
 const nav=await open(390,'/lab')
 const link=nav.locator('.lab-experiments [data-act="/retrograde"]')
 const style=()=>link.evaluate(el=>{
  const css=getComputedStyle(el)
  return [css.color,css.border,css.fontSize,el.offsetWidth,el.offsetHeight]
 })
 await link.waitFor()
 await nav.evaluate(()=>document.fonts.ready)
 const initial=await style()
 assert.notEqual(initial[1].slice(0,3),'0px')
 await link.tap()
 await nav.waitForSelector('#r-time')
 await nav.goBack()
 assert.deepEqual(await style(),initial)
 await nav.close()
 const blocked=await open(360,race,{blocked:true})
 await blocked.waitForSelector('#race-warning')
 await blocked.click(pick)
 await blocked.click('#race-end')
 await blocked.waitForSelector(result)
 await blocked.close()
 const failed=await open(360,race,{fail:true})
 await failed.waitForSelector('article '+lab)
 await failed.click('article '+lab)
 await failed.waitForSelector('#target')
 await failed.close()
 for(const path of ['/parallax','/seasons','/noon-shadow','/retrograde','/equal-areas']){
  const old=await open(390,path)
  await old.waitForSelector('h1')
  await old.click(lab)
  await old.waitForSelector('#target')
  await old.goBack()
  await old.waitForSelector('article:not(.lab) h1')
  await idle(old)
  await old.close()
 }
 assert.deepEqual(errors,[])
 console.log('Pause, hide, idle, denied storage, chunk failure, five deferred routes OK')
}finally{await browser.close()}
