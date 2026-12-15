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
 const button=k=>el('[data-my="'+k+'"]')
 const click=k=>width<400?button(k).tap():button(k).click()
 const shot=async name=>{
 await p.mouse.move(0,0);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(220)
 await p.screenshot({path:'qa/round13/'+name+'.png',fullPage:true})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow')
 }

 const slider=el('#my-range')
 const original=()=>p.evaluate(()=>localStorage.getItem('orbit-transit'))
 await p.goto(url+'/');await act('/compare')
 if(width===1440){await act('play');await p.waitForTimeout(300)}
 await act('/transit')
 const readDay=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('orbit2')).days)
 const frozenDay=await readDay()
 assert(width===1440?frozenDay>132:frozenDay===132)
 await el('#tr-a select').selectOption('7')
 await el('#tr-impact').fill('0.721');await el('#tr-position').fill('0.928')
 await el('[data-tr="zoom"]').click()
 const saved=await original()
 await act('/mystery')
 const clean=async()=>{
 assert.equal(await el('.my-answer').count(),0)
 assert(await button('check').isDisabled())
 assert.equal(await el('.my-lab [aria-label*="Earth"],.my-lab [alt*="Earth"],.my-lab [title*="Earth"]').count(),0)
 }
 await clean()
 const graph=el('.my-plot'),box=await graph.boundingBox()
 assert(box.height>120&&box.width>290)
 assert(await el('.my-options button').evaluateAll(nodes=>nodes.every(n=>n.scrollWidth<=n.clientWidth)))
 if(width<400)await graph.tap({position:{x:box.width*.55,y:box.height*.5}})
 else await graph.click({position:{x:box.width*.55,y:box.height*.5}})
 assert.equal(await el('#my-loss').innerText(),'83.86')
 await slider.press('Home');assert.equal(await el('#my-loss').innerText(),'0')
 await slider.press('ArrowRight');assert.equal(await slider.inputValue(),'-1349')
 await slider.press('End');assert.equal(await slider.inputValue(),'1350')
 await click('peak');assert.equal(await slider.inputValue(),'0')
 await click('hint');await click('hint')
 if(!edge){
 await shot(width===1440?'desktop':width===390?'mobile':width+'-en')
 await act('lang')
 await shot(width===1440?'ar-desktop':width===390?'ar-mobile':width+'-ar')
 await act('lang')
 }
 await click('2');assert((await el('.my-gap').innerText()).includes(((6371.0084**2-6051.8**2)*1e6/695700**2).toFixed(2)));await click('check')
 assert.match(await el('.my-answer').innerText(),/Different depths/)
 assert.equal(await el('.my-disks svg').count(),2);assert((await el('.my-disks svg').first().boundingBox()).height>90)
 await click('retry');await clean();await click('3');await act('lang');await p.reload()
 assert.equal(await button('3').getAttribute('aria-pressed'),'true')
 await p.goBack();assert.equal(await original(),saved);await p.goForward()
 await click('check');assert.match(await el('.my-answer').innerText(),/صحيح/)
 assert.equal(await slider.inputValue(),'0');if(!edge)await shot(width+'-answer')
 await click('next');await clean()
 await click('peak');await click('5')
 assert(await el('.my-plot text').evaluateAll(nodes=>nodes.every(n=>{const box=n.getBBox();return box.x>=0&&box.x+box.width<84})))
 if(width===360)await shot(edge?'edge-fixed':'after')
 await click('check');assert.match(await el('.my-answer').innerText(),/جزء/)
 await click('retry');await click('-1');await click('check')
 assert.match(await el('.my-answer').innerText(),/صحيح/)
 await click('next');await click('peak')
 await act('lang');assert.equal(await el('#my-loss').innerText(),'0')
 await click('-2');await click('check')
 assert.match(await el('.my-answer').innerText(),/Correct/)
 await el('.my-answer [data-act="/transit"]').click()
 assert.equal(await original(),saved)
 await p.goBack()
 await click('next');await clean()
 await click('peak');assert.match(await el('#my-loss').innerText(),/23\./)
 await act('/transit')
 assert.equal(await original(),saved)
 assert.equal(await el('#tr-a select').inputValue(),'7')
 assert.equal(await el('#tr-position').inputValue(),'0.928')
 assert.equal(await readDay(),frozenDay)
 assert.deepEqual(errors,[])
 console.log('PASS mystery',width,port)
 await context.close()
 }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}





