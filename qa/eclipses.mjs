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
 const context=await browser.newContext({viewport:{width,height},hasTouch:width<=390,reducedMotion:'reduce'})
 const p=await context.newPage(),errors=[]
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})

 await p.addInitScript(()=>{
 const get=HTMLCanvasElement.prototype.getContext
 HTMLCanvasElement.prototype.getContext=function(k,...args){return k==='webgl2'?null:get.call(this,k,...args)}
 if(!sessionStorage.getItem('seed')){
 sessionStorage.setItem('seed','1')
 localStorage.setItem('orbit-eclipses','bad')
 localStorage.setItem('orbit-phases',JSON.stringify({v:1,turn:.5,south:true,answers:[3]}))
 localStorage.setItem('orbit-moons',JSON.stringify({v:1,selected:4,peer:3,scaled:false,done:2}))
 }
 })
 const act=k=>p.locator('[data-act="'+k+'"]').first().click()
 const ctrl=k=>p.locator('[data-e="'+k+'"]').first()
 const click=k=>ctrl(k).click()
 const value=()=>p.locator('.verdict h2').innerText()
 const field=k=>p.locator('#e-'+k)
 const shot=async name=>{
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(130)
 await p.mouse.move(0,0)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow')
 await p.screenshot({path:'qa/round5/'+name+'.png',fullPage:true})
 }
 await p.goto(url+'/phases');await act('/eclipses')
 assert.equal(await value(),'Lunar eclipse')
 if(width<=390)await ctrl('preset0').tap();else await click('preset0');assert.equal(await value(),'Solar eclipse')
 await shot(width===1440?'desktop':width===390?'mobile':width+'-lab')
 const top=()=>p.locator('.traveller').first().getAttribute('transform')
 const side=()=>p.locator('.traveller').last().getAttribute('transform')
 const a=await top(),b=await side()
 await click('preset1');assert.equal(await value(),'No eclipse');assert.notEqual(await side(),b)
 await shot(width+'-miss')
 await click('align');assert.equal(await top(),a);assert.equal(await side(),b)
 await click('preset3');assert.equal(await value(),'No eclipse')
 await click('flat');assert.equal(await value(),'Lunar eclipse')
 await click('preset3');await field('tilt').fill('2.5')
 assert.match(await p.locator('.verdict small').innerText(),/Penumbra/i)
 await field('tilt').focus();await p.keyboard.press('ArrowRight');assert.equal(await field('tilt').inputValue(),'2.6')
 await field('angle').fill('90');assert.equal(await value(),'No eclipse')
 await field('angle').fill('180');await field('node').fill('0')
 await p.locator('.e-controls summary').click();assert.match(await p.locator('#e-text').innerText(),/Sun → Earth → Moon/)
 await p.reload();assert.equal(await value(),'Lunar eclipse')
 await act('showPhase');assert.equal(await p.locator('h2').innerText(),'Full moon')
 await p.locator('[data-p=stop0]').click();await act('/eclipses');assert.equal(await value(),'Solar eclipse')
 await act('lang');await click('preset3');assert.equal(await value(),'لا كسوف ولا خسوف')
 await shot(width+'-ar-miss')
 await click('preset2');assert.equal(await value(),'خسوف القمر')
 await shot(width===390?'arabic':width+'-ar')
 await act('lang');await act('/eclipse-order')
 await click('check');assert(await p.locator('[role=status].incomplete').count())
 await click('add-earth');await click('undo')
 for(const name of ['sun','earth','moon'])await click('add-'+name)
 await click('check');assert(await p.locator('[role=status].wrong').count())
 await click('clear')
 for(const name of ['sun','moon','earth']){await ctrl('add-'+name).focus();await p.keyboard.press('Enter')}
 await click('check');assert(await p.locator('[role=status].correct').count())
 await shot(width===1440?'feature':width===390?'feature-mobile':width+'-order')
 await click('next');await p.reload();assert.equal(await p.locator('h1').innerText(),'Lunar eclipse')
 await act('lang')
 for(const name of ['sun','earth','moon'])await click('add-'+name)
 await click('check');await shot(width+'-ar-order');await click('next')
 await p.reload();assert.equal(await p.locator('h1').innerText(),'أتممت المحاذاتين')
 await shot(width+'-ar-result');await act('lang');await shot(width===1440?'result':width+'-result')
 await click('see0');assert.equal(await value(),'Solar eclipse')
 await p.goBack();await click('again');assert.equal(await p.locator('h1').innerText(),'Solar eclipse')
 const old=await p.evaluate(()=>[JSON.parse(localStorage.getItem('orbit-phases')),JSON.parse(localStorage.getItem('orbit-moons'))])
 assert.equal(old[0].south,true);assert.equal(old[0].turn,0);assert.equal(old[0].answers.length,1);assert.equal(old[1].done,2)
 assert.deepEqual(errors,[])
 console.log('PASS eclipses',width,port)
 await context.close()
 }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}


