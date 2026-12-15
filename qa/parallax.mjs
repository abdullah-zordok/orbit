import {preview} from 'vite'
import {chromium} from 'playwright'
import {readdirSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.LOCALAPPDATA+'/ms-playwright/'
const executablePath=existsSync(root)?readdirSync(root).sort().reverse().map(s=>root+s+'/chrome-win64/chrome.exe').find(existsSync):undefined
let port=4717
const serve=()=>preview({preview:{host:'127.0.0.1',port,strictPort:true}})
const server=await serve().catch(e=>{if(e.code!=='EACCES')throw e;port=14717;return serve()})
const url='http://127.0.0.1:'+port
let browser
try{
 browser=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader']})

 const edge=process.argv.includes('--edge')
 for(const [width,height] of edge?[[360,800]]:[[360,800],[390,844],[768,1024],[1440,900]]){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<400,reducedMotion:width===360?'reduce':'no-preference'})
 const p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6500)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>{
 if(!sessionStorage.seed){
 sessionStorage.seed='1'
 localStorage.setItem('orbit2',JSON.stringify({v:2,id:6,other:3,mode:0,step:1,days:132,origin:12}))
 localStorage.setItem('orbit-transit','bad')
 localStorage.setItem('orbit-retro','untouched')
 }
 })
 const el=q=>p.locator(q),act=k=>el('[data-act="'+k+'"]').first().click()
 const button=k=>el('[data-px="'+k+'"]')
 const click=k=>width<400?button(k).tap():button(k).click()
 const shot=async name=>{
 await p.mouse.move(0,0);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(220)
 await p.screenshot({path:'qa/round15/'+name+'.png',fullPage:true})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow')
 }


 const b=el('#px-base'),d=el('#px-distance')
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('orbit2')))
 const pos=()=>el('[data-point]').evaluateAll(nodes=>nodes.map(n=>+n.getAttribute('cx')))
 const sky=()=>el('#px-stars').innerHTML()
 await p.goto(url+'/');await act('/lab');await el('#target').selectOption('4');await act('jump')
 await act('/parallax');const saved=await read(),stars=await sky()
 assert.equal(saved.id,4)
 const original=await pos()
 assert(original[0]>260&&original[1]<260)
 await click('a');assert.equal(await el('[data-point="a"]').evaluate(n=>getComputedStyle(n.parentNode).opacity),'1')
 await click('b');assert.equal(await el('[data-point="a"]').evaluate(n=>getComputedStyle(n.parentNode).opacity),'0.12')
 await click('both')
 await click('double');assert.equal(await d.inputValue(),'12');assert.equal(await b.inputValue(),'6')
 assert((await pos())[0]<original[0]);assert.equal(await el('.px-ghost').count(),2)
 await p.reload();await click('double');assert.deepEqual(await pos(),original)
 assert.equal(await el('.px-ghost').count(),0)
 await click('double')
 await d.press('End');await b.press('Home')
 assert.deepEqual(await pos(),[260,260]);assert.equal(await el('#px-measure').innerText(),'Unknown')
 assert(!/NaN|Infinity/.test(await el('.px-lab').innerText()))
 await act('lang');await p.reload()
 assert.equal(await b.inputValue(),'0');assert.equal(await d.inputValue(),'24')
 assert.equal(await el('.px-coincident').count(),2)
 assert(await button('double').isDisabled())
 assert.match(await el('#px-tip').innerText(),/القاعدة/)
 if(width===360)await shot(edge?'edge-fixed':'after')
 await b.press('ArrowRight');assert.equal(await b.inputValue(),'0.1')
 await b.press('End');await d.press('Home');const extreme=await pos()
 assert(extreme[0]>original[0]);await act('lang');assert.deepEqual(await pos(),extreme)
 assert.equal(await sky(),stars)
 if(!edge&&width===360)await shot('extreme')
 assert.equal(await el('#px-measure').innerText(),'2')
 await d.press('End');await b.fill('0.1')
 assert.equal(await el('#px-measure').innerText(),'24')
 await b.press('End')
 await d.fill('12');await click('double');assert.equal(await d.inputValue(),'24')
 assert(!await button('double').isDisabled());await click('double');assert.equal(await d.inputValue(),'12')
 await p.goBack();assert.equal(await el('#target').inputValue(),'4')
 assert.equal((await read()).days,saved.days)
 await act('/parallax');await click('reset')
 if(!edge){
 await shot(width===1440?'desktop':width===390?'mobile':width+'-en')
 await act('lang')
 await shot(width===1440?'ar-desktop':width===390?'ar-mobile':width+'-ar')
 await click('double');await shot(width+'-double')
 await el('.px-lab summary').click();assert(await el('#px-work').isVisible())
 }
 await act('/lab');await act('/conjunction');await p.goBack()
 assert.equal(await el('#target').inputValue(),'4')
 assert.equal((await read()).days,saved.days)
 assert.deepEqual(errors,[])
 console.log('PASS parallax',width,port,saved.days)
 await context.close()
 }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}


