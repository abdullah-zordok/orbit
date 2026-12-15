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

 const edge=false
 for(const [width,height] of edge?[[360,800]]:[[360,800],[390,844],[768,1024],[1440,900]]){
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<400,reducedMotion:width===360?'reduce':'no-preference'})
 const p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.addInitScript(()=>{
 if(!sessionStorage.seed){
 sessionStorage.seed='1'
 localStorage.setItem('orbit2',JSON.stringify({v:2,id:6,other:3,mode:0,step:1,days:132,origin:12}))
 localStorage.setItem('orbit-disks','{"v":1,"a":0,"b":8,"zoom":0}')
 localStorage.setItem('orbit-conjunction','untouched')
 }
 })
 const el=q=>p.locator(q),act=k=>el('[data-act="'+k+'"]').first().click()
 const button=k=>el('[data-disk="'+k+'"]')
 const click=k=>width<400?button(k).tap():button(k).click()
 const shot=async name=>{
 await p.mouse.move(0,0);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200)
 await p.screenshot({path:'qa/round11/'+name+'.png',fullPage:true})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow')
 }
 const pair=el('.pair select'),a=el('#disk-a'),b=el('#disk-b'),range=el('#ds-range')
 const val=k=>el('#'+k).innerText()
 await p.goto(url+'/')
 await act('/compare')
 await pair.first().selectOption('1');await pair.last().selectOption('8')
 await el('#measure').fill('420')
 await act('/sun-disks')
 assert.equal(await a.inputValue(),'1');assert.equal(await b.inputValue(),'8')
 const values=()=>Promise.all(['deg-a','deg-b','flux-a','flux-b'].map(val))
 const start=await values()
 console.log('disks',width,start)
 assert.equal(await el('#disk-a option').count(),8)
 await range.press('ArrowRight');assert.equal(await range.inputValue(),'1.1')
 await click('inspect');assert.equal(await range.inputValue(),'64')
 await range.fill('64');assert.match(await val('clip-a'),/Cropped/);assert.equal(await val('clip-b'),'')
 assert.deepEqual(await values(),start)
 await click('swap');assert.deepEqual(await values(),[start[1],start[0],start[3],start[2]])
 await act('lang');await p.reload()
 assert.equal(await a.inputValue(),'8');assert.equal(await range.inputValue(),'64')
 assert.match(await val('clip-b'),/مقصوص/)
 if(width===360)await shot('after')
 await click('fit');assert.equal(await val('clip-b'),'')
 await click('earth');assert.equal(await b.inputValue(),'3')
 await act('lang')
 assert.equal(await val('flux-b'),'1×')
 await a.selectOption('3');assert.match(await val('ds-summary'),/Same orbit/)
 await el('.ds-table summary').click()
 assert.equal(await el('.ds-table tbody tr').count(),8)
 await click('orbit4');assert.equal(await b.inputValue(),'4')
 console.log('after table pick',await p.evaluate(()=>({y:scrollY,firstDisk:document.querySelector('#disc-a').getBoundingClientRect().y})))
 assert(await p.evaluate(()=>{const {top,bottom}=document.querySelector('#disc-b').getBoundingClientRect();return top>0&&bottom<innerHeight&&document.activeElement.id==='disk-b'}))
 await click('earth');assert.equal(await b.inputValue(),'4')
 if(width===360)await shot('after-table')
 await p.goBack();assert.equal(await el('#measure').inputValue(),'420')
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('orbit2')).days),132)
 await p.goForward();assert.equal(await b.inputValue(),'4')
 await act('/compare')
 await pair.first().selectOption('0')
 await act('/sun-disks');assert.equal(await a.inputValue(),'3')
 assert.match(await val('ds-warning'),/Sun/)
 await a.selectOption('1');await click('earth')
 if(!edge){
 await shot(width===1440?'desktop':width===390?'mobile':width+'-en')
 await act('lang')
 await shot(width===1440?'ar-desktop':width===390?'ar-mobile':width+'-ar')
 await act('lang')
 await a.selectOption('8');await b.selectOption('7');await click('fit')
 assert.equal(await val('clip-a'),'');assert.equal(await val('clip-b'),'')
 await shot(width+'-outer')
 await act('/compare');await act('/solar-day');await el('[data-sd="star"]').click()
 assert.match(await val('sd-angle0'),/aligned/)
 await el('header .index').selectOption('8');await act('/sun-disks')
 assert.equal(await a.inputValue(),'8');assert.equal(await b.inputValue(),'3')
 }
 assert.equal(await p.evaluate(()=>localStorage.getItem('orbit-conjunction')),'untouched')
 assert.deepEqual(errors,[])
 console.log('PASS disks',width,port)
 await context.close()
 }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}

