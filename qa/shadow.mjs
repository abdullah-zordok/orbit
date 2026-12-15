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
 const button=k=>el('[data-sh="'+k+'"]')
 const click=k=>width<400?button(k).tap():button(k).click()
 const shot=async name=>{
 await p.mouse.move(0,0);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(220)
 await p.screenshot({path:'qa/round16/'+name+'.png',fullPage:true})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow')
 }

 const lat=el('#sh-lat'),turn=el('#sh-turn')
 const phases=()=>el('.sh-grid section').evaluateAll(nodes=>nodes.map(n=>n.dataset.phase))
 const direction=()=>el('.sh-line').evaluateAll(nodes=>nodes.map(n=>Number(n.getAttribute('x2'))))
 const map=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('orbit2')))
 await p.goto(url+'/');await act('/lab');await el('#target').selectOption('4');await act('jump')
 await act('/seasons');await el('#y-lat').fill('45');await el('[data-season="0"]').click()
 const saved=await map()
 await act('/noon-shadow')
 assert.equal(await lat.inputValue(),'45')
 assert.deepEqual(await el('.sh-data strong').allInnerTexts(),['1 m','1 m'])
 assert.deepEqual(await direction(),[324,196])
 await click('zero');assert.deepEqual(await phases(),['zenith','zenith'])
 await click('pole');assert(await button('more').isDisabled());await click('flip');assert(await button('less').isDisabled());await click('flip');assert.deepEqual(await phases(),['horizon','horizon'])
 await click('90');assert.deepEqual(await phases(),['day','night'])
 assert.equal(await el('.sh-north').count(),0)
 await click('270');assert.deepEqual(await phases(),['night','day'])
 await lat.fill('66.5');assert.equal(await el('.sh-cut').count(),1)
 await lat.press('ArrowRight');assert.equal((await phases())[0],'night')
 await lat.press('ArrowLeft');await act('lang');await p.reload()
 assert.equal(await lat.inputValue(),'66.5');assert.equal(await turn.inputValue(),'270')
 if(width===360)await shot(edge?'edge-fixed':'after')
 assert.equal(await el('#sh-decl').getAttribute('dir'),'ltr')
 assert.match(await el('#sh-decl').innerText(),/^−٢٣/)
 assert(await el('#sh-decl').evaluate(n=>{
 const r=document.createRange()
 const x=i=>{r.setStart(n.firstChild,i);r.setEnd(n.firstChild,i+1);return r.getBoundingClientRect().x}
 return x(0)<x(1)
 }))
 await click('more');assert.equal((await phases())[0],'night')
 await click('less');assert.equal(await lat.inputValue(),'66.5');assert.equal(await el('.sh-cut').count(),1)
 assert(!/NaN|Infinity/.test(await el('.sh').innerText()))
 await click('mid');await click('180');assert.deepEqual(await direction(),[324,196])
 await click('flip');await click('90');await p.goBack()
 assert.equal(await el('#y-lat').inputValue(),'-45')
 assert.equal(await el('#y-angle').inputValue(),'90')
 await act('/noon-shadow');await click('mid')
 await act('lang')
 if(!edge){
 await shot(width===1440?'desktop':width===390?'mobile':width+'-en')
 const rays=await direction()
 await act('lang');assert.deepEqual(await direction(),rays)
 await shot(width===1440?'ar-desktop':width===390?'ar-mobile':width+'-ar')
 await click('pole');await shot(width+'-pole')
 }
 await act('/seasons');await el('.year-test').click();await el('[data-reason="1"]').press('Enter')
 assert((await el('#y-answer').innerText()).length>0)
 await act('/lab');assert.equal(await el('#target').inputValue(),'4')
 assert.equal((await map()).days,saved.days)
 assert.deepEqual(errors,[])
 console.log('PASS shadow',width,saved.days,port)
 await context.close()
 }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}


