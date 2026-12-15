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

 
 for(const [width,height] of [[360,800],[1440,900],[390,844],[768,1024]]){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<400,reducedMotion:width===360?'reduce':'no-preference'})
 const p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const el=s=>p.locator(s),act=k=>el('[data-act="'+k+'"]').first().click()
 const button=k=>el('[data-cj="'+k+'"]')
 const click=k=>width<400?button(k).tap():button(k).click()
 const shot=async name=>{
 await p.mouse.move(0,0);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(180)
 await p.screenshot({path:'qa/round10/'+name+'.png',fullPage:true})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow')
 }
 const select=el('.pair select'),a=el('#cj-a'),b=el('#cj-b'),range=el('#cj-range')
 const verify=async()=>{
 const data=await p.evaluate(()=>{
 const pos=k=>document.querySelector(k).transform.baseVal.consolidate().matrix
 const angle=k=>{const m=pos('#cj-point-'+k);return Math.atan2(-m.f,m.e)}
 const sep=Math.acos(Math.max(-1,Math.min(1,Math.cos(angle('a')-angle('b')))))*180/Math.PI
 const field=12+sep
 const a=pos('#cj-point-a'),b=pos('#cj-point-b')
 if(Math.hypot(a.e-b.e,a.f-b.f)<34)throw Error('Map symbols overlap')
 return [sep,Math.abs(pos('#cj-mark-b').e-pos('#cj-mark-a').e)/354*field]
 })
 assert(Math.abs(data[0]-data[1])<.0002,JSON.stringify(data))
 }
 await p.goto(url+'/')
 await act('/compare')
 await select.first().selectOption('2');await select.last().selectOption('4')
 await act('/conjunction');assert.equal(await a.inputValue(),'2');assert.equal(await b.inputValue(),'4')
 assert(await b.locator('[value="2"]').isDisabled())
 await range.fill('60');await verify()
 await click('nearest');await verify()
 const best=await range.inputValue()
 assert(await button('nearest').isDisabled())
 console.log('closest',width,best,await el('#cj-angle').innerText())
 await act('lang');await p.reload();assert.equal(await range.inputValue(),best)
 await click('undo');assert.equal(await range.inputValue(),'60')
 await range.fill('730');assert(await button('forward').isDisabled())
 await click('play');assert.equal(await range.inputValue(),'0')
 assert(await button('back').isDisabled())
 await range.press('ArrowRight');console.log('one key',await range.inputValue(),await el('#cj-angle').innerText())
 assert.equal(await range.inputValue(),'1')
 await range.press('Shift+ArrowLeft');assert.equal(await range.inputValue(),'0.99')
 await a.selectOption('1');await b.selectOption('8')
 await range.fill('730');await verify()
 if(width===360)await shot('after')
 await click('nearest');await verify()
 await p.goBack();assert.equal(await select.first().inputValue(),'2')
 await p.goForward();assert.equal(await a.inputValue(),'1')
 await click('undo');assert.equal(await range.inputValue(),'730')
 await act('lang')
 await range.fill('0')
 await click('play')
 if(width===360){await p.waitForTimeout(280);assert.equal(await range.inputValue(),'7')}
 else{await p.waitForTimeout(300);await click('play');const d=await range.inputValue();assert(+d>0);await p.waitForTimeout(200);assert.equal(await range.inputValue(),d)}
 await act('/lab')
 await el('#scrub').fill('60')
 await act('/conjunction')
 console.log('via Time lab',await a.inputValue(),await b.inputValue())
 await click('sync');assert.equal(await range.inputValue(),'60')
 await a.selectOption('2');await b.selectOption('4')
 await range.fill('60');await click('nearest');await verify()
 {
 await shot(width===1440?'desktop':width===390?'mobile':width+'-en')
 await act('lang');await shot(width===1440?'ar-desktop':width===390?'ar-mobile':width+'-ar')
 await click('undo');assert.equal(await range.inputValue(),'60')
 await shot(width+'-undo-ar')
 await act('/lab');assert.equal(await el('#scrub').inputValue(),'60')
 await act('/compare');await act('/solar-day');await el('[data-sd="star"]').click();assert.match(await el('#sd-angle0').innerText(),/محاذاة/)
 }
 assert.deepEqual(errors,[])
 console.log('PASS','final',width,port)
 await context.close()
 }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}


