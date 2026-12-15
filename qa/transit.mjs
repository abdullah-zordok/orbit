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
 const button=k=>el('[data-tr="'+k+'"]')
 const click=k=>width<400?button(k).tap():button(k).click()
 const shot=async name=>{
 await p.mouse.move(0,0);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(220)
 await p.screenshot({path:'qa/round12/'+name+'.png',fullPage:true})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow')
 }
 const pair=el('.pair select'),a=el('#tr-a select'),b=el('#tr-b select'),range=el('#tr-position'),impact=el('#tr-impact')
 const text=k=>el(k).innerText(),loss=i=>text('#tr-'+i+' .tr-value span')
 const verify=async()=>{
 assert.equal(await el('.tr-duo svg').count(),2)
 assert.equal(await el('.tr-domain bdi[dir=ltr]').count(),4)
 assert(await p.evaluate(()=>{const ids=Array.from(document.querySelectorAll('.tr-lab [id]'),n=>n.id);return new Set(ids).size===ids.length}))
 assert(await p.evaluate(()=>Array.from(document.querySelectorAll('.tr-duo section')).every(panel=>{
 const q=k=>panel.querySelector(k)
 const x=q('.tr-shadow').transform.baseVal.consolidate().matrix.e
 const cursor=q('.tr-cursor').transform.baseVal.consolidate().matrix.e
 const dot=parseFloat(q('.tr-dot').getAttribute('cx'))
 return Math.abs(x-dot)<.001&&Math.abs(cursor-dot)<.001&&Number.isFinite(parseFloat(q('.tr-dot').getAttribute('cy')))
 })))
 }
 await p.goto(url+'/');await act('/compare')
 await pair.first().selectOption('3');await pair.last().selectOption('5')
 await el('#measure').fill('400')
 await act('/sun-disks')
 await el('#ds-range').fill('2.8')
 await act('/transit')
 if(edge&&!(await b.count()))await shot('edge-missing')
 assert.equal(await a.inputValue(),'3');assert.equal(await b.inputValue(),'5')
 await verify()
 const start=await loss('a')
 console.log('center',width,start,await loss('b'))
 assert.match(start,/83\./)
 await click('ina');assert.equal(await loss('a'),'0 ppm');assert.match(await text('#tr-a .tr-phase'),/Contact/)
 await verify();await click('outb');assert.equal(await loss('b'),'0 ppm')
 await click('middle');await click('zoom');assert.equal(await loss('a'),start)
 await click('ring');assert.equal(await loss('a'),start)
 await click('graze');await verify()
 assert.match(await text('#tr-b .tr-phase'),/Partial/)
 await click('miss');assert(await button('ina').isDisabled());assert.equal(await loss('b'),'0 ppm')
 assert(await button('limb').isDisabled());await impact.fill('1.025');await a.selectOption('1');await b.selectOption('5')
 assert(await button('ina').isDisabled());assert(!await button('inb').isDisabled())
 await act('lang');await p.reload()
 assert.equal(await a.inputValue(),'1');assert.equal(await impact.inputValue(),'1.025')
 await verify()
 if(width===360)await shot(edge?'edge':'after')
 await click('inb');await verify()
 await act('lang');assert.match(await text('#tr-b .tr-phase'),/Contact/)
 await click('pair');await range.press('ArrowRight')
 assert.equal(await range.inputValue(),'0.001')
 await click('limb');await verify()
 assert.equal(await range.inputValue(),'-1')
 for(const side of ['a','b'])assert.match(await text('#tr-'+side+' .tr-phase'),/Partial/)
 await click('middle')
 const svg=el('#tr-a svg'),box=await svg.boundingBox()
 if(width<400)await svg.tap({position:{x:box.width*.72,y:box.height*.85}})
 else{await p.mouse.move(box.x+box.width*.25,box.y+box.height*.85);await p.mouse.down();await p.mouse.move(box.x+box.width*.72,box.y+box.height*.85,{steps:6});await p.mouse.up()}
 assert(+await range.inputValue()>.5);await verify()
 await click('middle');await click('play')
 if(width===360){await p.waitForTimeout(250);assert.equal(await range.inputValue(),'0.1')}
 else{await p.waitForTimeout(300);await click('play');const v=await range.inputValue();assert(+v>0);await p.waitForTimeout(220);assert.equal(await range.inputValue(),v)}
 await p.goBack();assert.equal(await el('#ds-range').inputValue(),'2.8')
 await p.goBack();assert.equal(await el('#measure').inputValue(),'400')
 assert.equal(await pair.first().inputValue(),'3');assert.equal(await pair.last().inputValue(),'5')
 await act('/transit');await click('pair')
 if(edge){
 await shot('edge-center')
 await click('zoom');await shot('edge-zoom')
 }else{
 await shot(width===1440?'desktop':width===390?'mobile':width+'-en')
 await act('lang')
 await shot(width===1440?'ar-desktop':width===390?'ar-mobile':width+'-ar')
 await click('zoom');await shot(width+'-zoom-ar')
 await act('/compare');await act('/solar-day');await el('[data-sd="star"]').click()
 assert.match(await text('#sd-angle0'),/محاذاة/)
 }
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('orbit2')).days),132)
 assert.equal(await p.evaluate(()=>localStorage.getItem('orbit-retro')),'untouched')
 assert.deepEqual(errors,[])
 console.log('PASS transit',width,port)
 await context.close()
 }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}




