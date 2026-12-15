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
 for(const [width,height] of [[1440,900],[390,844],[768,1024],[360,800]]){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<=390,reducedMotion:width===360?'reduce':'no-preference'})
 const p=await context.newPage(),errors=[]
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})

 await p.addInitScript(()=>{
 if(!sessionStorage.seed){sessionStorage.seed='1';localStorage.setItem('orbit-year','broken')
 localStorage.setItem('orbit-signal','prior')}
 })
 const el=q=>p.locator(q),act=s=>el('[data-act="'+s+'"]').first().click()
 const shot=async name=>{
 await p.mouse.move(0,0);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(220)
 await p.screenshot({path:'qa/round7/'+name+'.png',fullPage:true})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow')
 }
 const set=async a=>{const b=el('[data-season="'+a+'"]');if(width<400)await b.tap();else await b.click()}
 const lat=el('#y-lat'),angle=el('#y-angle'),city=el('#y-city')
 const first=()=>el('#y-compare div').first().innerText()
 await p.goto(url+'/body/earth')
 await shot(width+'-earth');await act('/seasons')
 assert.equal(await lat.inputValue(),'51.5')
 await shot(width===1440?'desktop':width===390?'mobile':width+'-en')
 await angle.focus();await p.keyboard.press('ArrowRight');assert.equal(await angle.inputValue(),'91')
 await set(180);assert.match(await first(),/12/)
 await set(0);assert.match(await first(),/12/)
 await city.selectOption('90');assert.match(await first(),/horizon/)
 await set(90);assert.match(await first(),/Polar day/)
 await set(270);assert.match(await first(),/Polar night/)
 await el('#y-reverse').click();assert.match(await first(),/Polar day/)
 await city.selectOption('69.6');await set(90)
 await shot(width===1440?'feature':width===390?'feature-mobile':width+'-polar')
 await lat.fill('30.2');assert.equal(await city.inputValue(),'')
 await p.reload();assert.equal(await lat.inputValue(),'30.2')
 await city.selectOption('0');assert.match(await first(),/12/)
 await city.selectOption('24.7');await act('lang')
 await set(270);await shot(width===360?'arabic':width+'-ar')
 assert(await p.evaluate(()=>Array.from(document.querySelectorAll('#y-chart text[text-anchor=end]')).every(t=>t.getBBox().x+t.getBBox().width<38)))
 await el('#y-table summary').click();assert.equal(await el('tbody tr').count(),12)
 await shot(width+'-table-ar')
 await el('#y-table summary').click()
 await el('.year-test').click()
 await el('[data-reason="0"]').click();assert.match(await el('#y-answer').innerText(),/حاول/)
 await el('[data-reason="1"]').press('Enter');assert.match(await el('#y-answer').innerText(),/صحيح/)
 await shot(width+'-result-ar')
 await act('lang');await el('.year-test').click();await el('[data-reason="1"]').press('Enter')
 assert.match(await el('#y-answer').innerText(),/Correct/)
 await shot(width===1440?'result':width+'-result')
 assert.equal(await lat.inputValue(),'24.7')
 await act('/body/earth');await p.goBack();await lat.waitFor()
 assert.equal(await p.evaluate(()=>localStorage.getItem('orbit-signal')),'prior')
 if(width===360){
 await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}))
 await p.reload();await set(0);assert.match(await el('#y-storage').innerText(),/unavailable/)
 }
 assert.deepEqual(errors,[])
 console.log('PASS year',width,port)
 await context.close()
 }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}


