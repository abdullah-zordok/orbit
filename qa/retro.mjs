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
 localStorage.setItem('orbit-retro','bad')
 localStorage.setItem('orbit2',JSON.stringify({v:2,id:4,other:3,mode:0,step:1,days:78,origin:5}))
 localStorage.setItem('orbit-year','keep-year')
 }
 })
 const el=q=>p.locator(q),act=s=>el('[data-act="'+s+'"]').first().click()
 const shot=async name=>{
 await p.mouse.move(0,0);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(230)
 await p.screenshot({path:'qa/round8/'+name+'.png',fullPage:true})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow')
 }
 const jump=i=>{const b=el('[data-stop="'+i+'"]');return width<400?b.tap():b.click()}
 const time=el('#r-time'),status=el('#r-status')
 const step=k=>el('[data-r="'+k+'"]').click()
 const check=async()=>{
 const diff=await p.evaluate(()=>{
 const xy=s=>document.querySelector(s).transform.baseVal.consolidate().matrix
 const a=xy('#r-earth'),b=xy('#r-mars'),c=xy('#r-seen'),d=xy('#r-tip')
 const angle=Math.atan2(a.f-b.f,b.e-a.e)*180/Math.PI
 return Math.max(Math.abs(c.e-(210-13*angle)),Math.abs(c.f-135),Math.abs((d.f-a.f)/(d.e-a.e)-(b.f-a.f)/(b.e-a.e)))
 })
 assert(diff<.001,String(diff))
 }
 await p.goto(url+'/body/mars');await shot(width+'-mars')
 await act('/retrograde');assert.equal(await time.inputValue(),'0')
 const stars=await el('#r-stars').innerHTML()
 await check()
 await shot(width===1440?'desktop':width===390?'mobile':width+'-en')
 await act('lang');await shot(width===1440?'ar-desktop':width===390?'ar-mobile':width+'-ar')
 await jump(1);await check();assert.match(await status.innerText(),/سكون/)
 await shot(width===360?'arabic':width+'-turn-ar')
 await time.fill('36.4');assert.match(await status.innerText(),/سكون/)
 await jump(3);await check();assert.match(await status.innerText(),/سكون/)
 await act('lang');await jump(0);assert.match(await status.innerText(),/Eastward/)
 await jump(4);await check();assert.match(await status.innerText(),/Eastward/)
 await jump(2);await time.focus();await p.keyboard.press('ArrowRight');assert.equal(await time.inputValue(),'0.1')
 await time.fill('-22');await check()
 await el('details summary').click();await shot(width===1440?'feature':width===390?'feature-mobile':width+'-details')
 await el('details summary').click()
 await step('play')
 if(width===360){assert.equal(await time.inputValue(),'-17')}else{
 await p.waitForTimeout(420);await step('play');assert(+await time.inputValue()>-22)
 }
 const stopped=await time.inputValue();await p.waitForTimeout(180);assert.equal(await time.inputValue(),stopped)
 await check()
 await time.fill('101');await step('plus');assert.equal(await time.inputValue(),'102')
 assert(await el('[data-r=plus]').isDisabled())
 await time.fill('-102');assert(await el('[data-r=minus]').isDisabled())
 await time.fill('25');await step('minus');await p.reload();assert.equal(await time.inputValue(),'24')
 assert.equal(await el('#r-stars').innerHTML(),stars)
 await act('/lab');assert.equal(await el('#scrub').inputValue(),'73')
 await el('#scrub').fill('240');await shot(width+'-lab')
 await act('/retrograde');assert.equal(await time.inputValue(),'24')
 await time.fill('-2');await p.goBack();assert.equal(await el('#scrub').inputValue(),'240')
 await p.goForward();assert.equal(await time.inputValue(),'-2')
 await el('[data-predict="1"]').click();assert.match(await el('#r-result').innerText(),/Try again/)
 await el('[data-predict="-1"]').press('Enter');assert.match(await el('#r-result').innerText(),/Correct/)
 await check();await shot(width===1440?'result':width+'-result')
 await act('lang');await el('[data-predict="-1"]').click()
 assert.match(await el('#r-result').innerText(),/صحيح/)
 await shot(width+'-result-ar')
 assert.equal(await p.evaluate(()=>localStorage.getItem('orbit-year')),'keep-year')
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('orbit2')).days),245)
 await act('/lab');await shot(width+'-lab-ar')
 assert.deepEqual(errors,[]);console.log('PASS retro',width,port)
 await context.close()
 }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}

