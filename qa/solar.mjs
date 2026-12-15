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
 if(!sessionStorage.seed){
 sessionStorage.seed='1'
 localStorage.setItem('orbit2',JSON.stringify({v:2,id:6,other:3,mode:0,step:2,days:87,origin:7}))
 localStorage.setItem('orbit-solar','bad')
 localStorage.setItem('orbit-retro','untouched')
 }
 })
 const el=q=>p.locator(q),act=s=>el('[data-act="'+s+'"]').first().click()
 const shot=async name=>{
 await p.mouse.move(0,0);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(240)
 await p.screenshot({path:'qa/round9/'+name+'.png',fullPage:true})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow')
 }
 const ctrl=k=>el('[data-sd="'+k+'"]'),press=k=>width<400?ctrl(k).tap():ctrl(k).click()
 const seek=el('#sd-seek'),angle=i=>el('#sd-angle'+i).innerText()
 const check=async()=>{
 const error=await p.evaluate(()=>{
 const rotation=q=>{const m=document.querySelector(q).transform.baseVal.consolidate().matrix;return Math.atan2(m.b,m.a)}
 const gap=rotation('#sd-stars .sd-arm')-rotation('#sd-sun .sd-arm')-rotation('#sd-stars .sd-shade')
 return Math.abs(1-Math.cos(gap))
 })
 assert(error<1e-7)
 }
 await p.goto(url+'/compare');await act('swapSizes')
 assert.equal(await el('.pair select').first().inputValue(),'3')
 await el('#measure').fill('500')
 assert.match(await el('#reading').innerText(),/5\.47/)
 assert.equal(await el('.cells').evaluate(e=>getComputedStyle(e).clipPath),'none')
 await shot(width+'-fraction')
 await el('#measure').fill('0');assert(await el('.fraction-bar').isHidden())
 await act('swapSizes');assert.match(await el('.result').innerText(),/9\.14/)
 await el('#measure').fill('330')
 await act('/solar-day');assert.equal(await ctrl(3).getAttribute('aria-pressed'),'true')
 await press('star');assert.match(await angle(0),/aligned/);assert.match(await angle(1),/0\.98|0\.99/);await check()
 assert.match(await el('#sd-detail').innerText(),/Magnified/)
 assert((await el('.sd-lens i').evaluate(e=>parseFloat(e.style.left)))>73)
 await shot(width===1440?'desktop':width===390?'mobile':width+'-en')
 await act('lang');await shot(width===1440?'ar-desktop':width===390?'ar-mobile':width+'-ar')
 await press('noon');assert.match(await angle(1),/الظهر/);await check()
 await press(2);await press('noon');await check()
 assert.match(await el('#sd-sign').innerText(),/عكسي/)
 await shot(width===360?'arabic':width+'-venus-ar')
 await act('lang')
 await press('star');await check();assert.match(await angle(0),/aligned/)
 await press(1);await press('star');await check()
 await el('details summary').first().click()
 await shot(width===1440?'feature':width===390?'feature-mobile':width+'-mercury')
 await press('noon');assert.match(await angle(1),/noon/)
 await press('noon');assert(await ctrl('noon').isDisabled())
 await press('reset');await seek.focus();await p.keyboard.press('ArrowRight')
 assert.equal(await seek.inputValue(),'1')
 await seek.fill('140000');await press('play')
 if(width===360){
 const v=await seek.inputValue();assert(+v>140000);await p.waitForTimeout(260);assert.equal(await seek.inputValue(),v)
 }else{
 await p.waitForTimeout(400);await press('play');const v=await seek.inputValue();assert(+v>140000);await p.waitForTimeout(200);assert.equal(await seek.inputValue(),v)
 }
 await check()
 await act('/compare');assert.equal(await el('#measure').inputValue(),'330')
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('orbit2')).days),87)
 await p.goBack();await seek.waitFor();await press(2);await press('reset');await press('test')
 await press('pickStar');assert.match(await el('#sd-answer').innerText(),/Try again/)
 await ctrl('pickSun').press('Enter');assert.match(await el('#sd-answer').innerText(),/Correct/)
 assert.match(await angle(1),/noon/);await check()
 await shot(width===1440?'result':width+'-result')
 await p.reload();assert.equal(await ctrl(2).getAttribute('aria-pressed'),'true');assert.match(await angle(1),/noon/)
 await act('lang');await press('pickSun');assert.match(await el('#sd-answer').innerText(),/صحيح/)
 await shot(width+'-result-ar')
 await act('/compare');await act('swapSizes');await shot(width+'-fraction-ar')
 assert.equal(await p.evaluate(()=>localStorage.getItem('orbit-retro')),'untouched')
 assert.deepEqual(errors,[]);console.log('PASS solar',width,port)
 await context.close()
 }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}

