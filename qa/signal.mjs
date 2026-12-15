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
 if(!sessionStorage.getItem('seed')){
 sessionStorage.setItem('seed','yes')
 localStorage.setItem('orbit-signal','bad')
 localStorage.setItem('orbit2',JSON.stringify({v:2,id:6,other:4,mode:0,step:2,days:0,origin:0}))
 localStorage.setItem('orbit-eclipses',JSON.stringify({v:1,angle:180,node:0,tilt:5,solved:2}))
 }
 })
 const act=k=>p.locator('[data-act="'+k+'"]').first().click()
 const control=k=>p.locator('[data-s="'+k+'"]').first()
 const click=k=>control(k).click()
 const shot=async name=>{
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(120);await p.mouse.move(0,0)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow')
 await p.screenshot({path:'qa/round6/'+name+'.png',fullPage:true})
 }
 const brand=async suffix=>{
 const img=p.locator('.logo img')
 assert(await img.evaluate(e=>e.naturalWidth>0&&getComputedStyle(e).transform==='none'&&e.width>=30))
 assert.equal(await p.getByRole('button',{name:'ORBIT',exact:true}).count(),1)
 assert.equal(await p.locator('link[rel=icon]').getAttribute('href'),'/brand/favicon.svg')
 await p.locator('header').screenshot({path:'qa/round6/brand-'+width+'-'+suffix+'.png'})
 }
 const info=()=>p.locator('.metrics').innerText()
 const sender=p.locator('#signal-from'),target=p.locator('#signal-to')
 await p.goto(url+'/system')
 await brand('en');await shot(width===1440?'desktop':width===390?'mobile':width+'-system')
 await act('lang');await brand('ar');await shot(width+'-system-ar')
 await act('lang')
 if(width<=768){
 await act('bodyNext');assert.equal(await p.locator('h1').innerText(),'Uranus')
 await act('bodyPrev');assert.equal(await p.locator('h1').innerText(),'Saturn')
 }
 await act('sendFrom')
 assert.equal(await sender.inputValue(),'3');assert.equal(await target.inputValue(),'6')
 const original=await info()
 const seek=p.locator('#s-scrub')
 await seek.fill('440')
 await shot(width===1440?'feature':width===390?'feature-mobile':width+'-signal')
 await click('rewind')
 if(width===360){
 await control('send').tap();assert.equal(await seek.inputValue(),'1000')
 await control('send').tap();assert.equal(await seek.inputValue(),'2000')
 }else{
 await p.locator('#s-rate').selectOption('4')
 assert.equal(await info(),original)
 await click('send');await p.waitForTimeout(320);await click('send')
 const stopped=await seek.inputValue();assert(+stopped>0&&+stopped<2000)
 await p.waitForTimeout(200);assert.equal(await seek.inputValue(),stopped)
 await click('send');await p.waitForFunction(()=>document.querySelector('#s-where').textContent==='Reply received')
 assert.equal(await seek.inputValue(),'2000')
 }
 await click('swap');assert.equal(await info(),original)
 await click('swap');await click('pin');await click('later')
 assert.notEqual(await info(),original)
 await target.selectOption('4');await p.reload()
 assert.equal(await target.inputValue(),'4')
 assert.equal(await p.locator('.pinned tbody tr').count(),2)
 await seek.fill('1560')
 await shot(width===1440?'result':width+'-routes')
 await act('lang')
 assert(await p.evaluate(()=>{const [a,b]=document.querySelectorAll('.endpoint');return a.getBoundingClientRect().x>b.getBoundingClientRect().x}))
 await shot(width===390?'arabic':width+'-signal-ar')
 await click('clear')
 await sender.selectOption('4');await p.locator('.signal-empty').waitFor()
 await act('/signal-quiz');await p.locator('.s-quiz .primary').click()
 await sender.selectOption('0');await target.selectOption('3')
 await act('lang')
 assert.match(await info(),/8 min 19 s/)
 await click('now');await act('/signal-quiz')
 const correct=p.getByRole('button',{name:'8 min 19 s',exact:true})
 await correct.focus();await p.keyboard.press('Enter')
 assert.match(await p.locator('.s-answer').innerText(),/Correct/)
 await shot(width+'-quiz')
 await click('another');await act('lang')
 await click('guess0');await p.locator('.s-answer').waitFor()
 await shot(width+'-quiz-ar')
 await p.goBack();await p.locator('.signal-picker').waitFor()
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('orbit-eclipses')).solved),2)
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('orbit2')).step),2)
 if(width===1440){
 const sample=await context.newPage()
 await sample.setContent('<body style="display:flex;margin:0;height:86px">'+['mark','inverse','favicon'].map((n,i)=>'<div style="background:'+(i?'#05090c':'#fff')+';display:flex;align-items:center;gap:18px;padding:22px">'+[16,24,34,42].map(d=>'<img src="'+url+'/brand/'+n+'.svg" width="'+d+'" height="'+d+'">').join('')+'</div>').join(''))
 assert(await sample.evaluate(()=>Array.from(document.images).every(e=>e.naturalWidth>0)))
 await sample.screenshot({path:'qa/round6/brand-sizes.png',clip:{x:0,y:0,width:642,height:86}})
 await sample.close()
 }
 assert.deepEqual(errors,[])
 console.log('PASS light',width,port)
 await context.close()
 }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}


