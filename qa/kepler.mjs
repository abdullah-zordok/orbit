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
 const button=k=>el('[data-ka="'+k+'"]')
 const click=k=>width<400?button(k).tap():button(k).click()
 const shot=async name=>{
 await p.mouse.move(0,0);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(220)
 await p.screenshot({path:'qa/round14/'+name+'.png',fullPage:true})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow')
 }


 const e=el('#ka-e'),d=el('#ka-duration'),time=el('#ka-time')
 const verify=async(circle=false)=>{
 const vals=await el('.ka tbody td').allInnerTexts()
 assert.equal(vals[0],vals[2]);assert.equal(vals[1]===vals[3],circle)
 assert(await el('.ka-sector').evaluateAll(nodes=>nodes.length===2&&nodes.every(n=>n.getBBox().width>0&&n.getBBox().height>0)))
 }
 await p.goto(url+'/');await act('/lab')
 await el('#target').selectOption('4');await act('jump')
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('orbit2')))
 await act('/equal-areas');const saved=await read()
 assert.equal(saved.id,4)
 await verify()
 await click('circle');await verify(true)
 await d.press('Home');assert.equal(await d.inputValue(),'4')
 await e.press('ArrowRight');await verify()
 await click('max');await d.press('End');await verify()
 assert.equal(await e.inputValue(),'80');assert.equal(await d.inputValue(),'32')
 await time.press('Home');await click('prev');assert.equal(await time.inputValue(),'990')
 await click('next');assert.equal(await time.inputValue(),'0')
 await act('lang');await p.reload()
 await verify();assert.equal(await e.inputValue(),'80')
 if(width===360)await shot(edge?'edge':'after')
 const checkLabels=async()=>assert(await el('#ka-labels text').evaluateAll(nodes=>nodes.every(n=>{
 const b=n.getBBox()
 return b.x>=0&&b.x+b.width<=640&&(!n.classList.length||b.y+b.height<80)
 })))
 await checkLabels()
 await click('far');assert.equal(await time.inputValue(),'500')
 const slow=await el('#ka-speed').innerText()
 await click('near');assert.equal(await time.inputValue(),'0')
 assert.notEqual(await el('#ka-speed').innerText(),slow)
 await act('lang');await click('play')
 if(width===360){await p.waitForTimeout(220);assert.equal(await time.inputValue(),'50')}
 else{await p.waitForTimeout(320);await click('play');const value=await time.inputValue();assert(+value>0);await p.waitForTimeout(160);assert.equal(await time.inputValue(),value)}
 await p.goBack();assert.equal(await el('#target').inputValue(),'4')
 assert.equal((await read()).days,saved.days)
 await act('/equal-areas');await click('default');await d.fill('16');await time.fill('80')
 await verify()
 if(!edge){
 await shot(width===1440?'desktop':width===390?'mobile':width+'-en')
 await act('lang')
 await shot(width===1440?'ar-desktop':width===390?'ar-mobile':width+'-ar')
 await click('circle');await verify(true);await checkLabels()
 await click('near');const speed=await el('#ka-speed').innerText()
 await click('far');assert.equal(await el('#ka-speed').innerText(),speed)
 await shot(width+'-circle')
 await el('.ka summary').click();assert(await el('.ka details p').first().isVisible())
 }
 await act('/lab');await act('/retrograde');await p.goBack()
 assert.equal(await el('#target').inputValue(),'4')
 assert.equal((await read()).days,saved.days)
 assert.deepEqual(errors,[])
 console.log('PASS ellipse',width,port,saved.days)
 await context.close()
 }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}

