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
 const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'})
 const p=await context.newPage(),errors=[]
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.addInitScript(()=>{
 const get=HTMLCanvasElement.prototype.getContext
 HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:get.call(this,k,...a)}
 if(!sessionStorage.getItem('once')){
 sessionStorage.setItem('once','true')
 localStorage.setItem('orbit2',JSON.stringify({v:2,id:5,other:4,days:0,origin:0,mode:1,step:2}))
 localStorage.setItem('orbit-moons','broken')
 }
 })
 const el=a=>p.locator('[data-act="'+a+'"]').first()
 const click=async a=>el(a).click()
 const title=async name=>assert.equal(await p.locator('h1').innerText(),name)
 const snap=async s=>{
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(100)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),s+' / '+width)
 await p.mouse.move(0,0)
 await p.screenshot({path:'qa/round3/'+s+'.png',fullPage:true})
 }
 await p.goto(url+'/body/jupiter');await click('hostMoons');await title('Europa')
 assert(await p.locator('.universe').evaluate(e=>e.clientWidth>245&&e.clientHeight>100))
 assert(await p.locator('.hostplanet').evaluate(e=>e.clientWidth>60))
 await snap(width===1440?'desktop':width===390?'mobile':width+'-atlas')
 await p.reload();await title('Europa')
 await click('real1')
 const widths=await p.locator('.track').evaluateAll(nodes=>nodes.map(e=>e.getBoundingClientRect().width))
 assert(Math.abs(widths[0]/widths[3]-421800/1882700)<.003)
 if(width===390)await snap('distance-mobile')
 await click('larger')
 assert.equal(await el('fit').innerText(),'1.25×')
 await click('fit');await click('sat1')
 const pos=()=>el('dot1').evaluate(e=>e.style.left)
 const x=await pos();await click('lunarLap');assert(Math.abs(parseFloat(x)-parseFloat(await pos()))<.01)
 await click('lunarPlay');await p.waitForTimeout(240);await click('lunarPlay')
 assert.notEqual(x,await pos())
 const still=await pos();await p.waitForTimeout(180);assert.equal(still,await pos())
 await click('lens');await p.locator('dialog').waitFor()
 if(width===390)await snap('lens')
 await p.keyboard.press('Escape')
 await click('host0');await title('Moon')
 assert.equal(await p.locator('.orbiter').count(),1)
 await p.locator('.atlasbar .back').click();await title('Earth');await click('hostMoons');await title('Moon')
 await click('host1');await click('real0');await click('/moon-compare')
 await title('Compare moons')
 await snap(width===1440?'feature':width===390?'feature-mobile':width+'-compare')
 const sel=p.locator('.lunarPair select')
 await sel.first().selectOption('3')
 assert.equal(await p.locator('.moonRatio strong').innerText(),'1×')
 await sel.last().selectOption('0')
 await click('unit1');await p.reload();assert.match(await p.locator('.lunarPair .pair').innerText(),/mi/)
 await click('unit0');await click('/discover')
 await click('guess2');assert.match(await p.locator('[role=status]').innerText(),/Try again/)
 for(const [j,i] of [3,1,4,1,0].entries()){
 await click('guess'+i);await click('record')
 if(j===0){await p.reload();assert.equal(await p.locator('progress').getAttribute('value'),'1')}
 if(j===1&&width===390)await snap('quiz')
 }
 await title('Trail complete');await p.reload();await title('Trail complete')
 if(width===1440)await snap('result')
 await click('lang');await title('أكملت مسار الاكتشاف')
 await click('restartTrail');assert.equal(await p.locator('progress').getAttribute('value'),'0')
 await click('/moons');await click('host1')
 if(width===390||width===768)await snap(width===390?'arabic':'768-ar')
 await click('lang');await click('/tour');await title('Jupiter')
 await p.goBack();await title('Europa')
 await click('lunarPlay')
 const clock=()=>p.locator('#days').innerText()
 await p.evaluate(()=>document.dispatchEvent(new Event('freeze')))
 const time=await clock();await p.waitForTimeout(550);assert.equal(await clock(),time)
 await p.evaluate(()=>document.dispatchEvent(new Event('resume')))
 await p.waitForTimeout(650);assert.notEqual(await clock(),time)
 if(width===390){
 await click('rate2')
 const session=await context.newCDPSession(p)
 await session.send('Emulation.setFocusEmulationEnabled',{enabled:false})
 const cover=await context.newPage();await cover.bringToFront()
 const hidden=await p.evaluate(()=>document.hidden||!document.hasFocus())
 const before=await clock();await p.waitForTimeout(650);const after=await clock()
 console.log('background state',hidden,before,after)
 if(hidden)assert.equal(before,after)
 await cover.close();await p.bringToFront();await session.detach()
 await p.waitForTimeout(350)
 assert.notEqual(await clock(),after)
 }
 assert.deepEqual(errors,[])
 console.log('PASS',width,port)
 await context.close()
 }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}



