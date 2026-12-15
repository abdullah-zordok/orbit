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
 if(!sessionStorage.getItem('seen')){
 sessionStorage.setItem('seen','1')
 localStorage.setItem('orbit-phases','bad')
 localStorage.setItem('orbit-moons',JSON.stringify({v:1,selected:0,peer:2,scaled:true,done:3}))
 localStorage.setItem('orbit2',JSON.stringify({v:2,id:3,other:4,mode:1,step:2,days:13,origin:7}))
 }
 })
 const click=key=>p.locator('[data-p="'+key+'"]').first().click()
 const route=key=>p.locator('[data-act="'+key+'"]').first().click()
 const text=s=>p.locator(s).first().innerText()
 const shot=async name=>{
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(220);await p.mouse.move(0,0)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow')
 await p.screenshot({path:'qa/round4/'+name+'.png',fullPage:true})
 }
 const light=()=>p.locator('#disk').evaluate(c=>{
 const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data
 let n=0,sum=0,left=0,right=0
 for(let j=0;j<d.length;j+=4){if(d[j+3]<240)continue;n++;if(d[j+1]>57){sum++;if(j/4%c.width<c.width/2)left++;else right++}}
 return {area:sum/n,left,right}
 })
 await p.goto(url+'/moons');await route('/phases')
 assert.equal(await text('h2'),'Waxing gibbous')
 await shot(width===1440?'desktop':width===390?'mobile':width+'-lab')
 const current=await text('#age')
 await p.waitForTimeout(250);assert.equal(await text('#age'),current)
 for(const [j,lit] of [0,.14645,.5,.85355,1,.85355,.5,.14645].entries()){
 await click('stop'+j)
 const r=await light()
 assert(await p.locator('#moonTag').evaluate(el=>{const box=el.getBBox();return box.x>=0&&box.y>=0&&box.x+box.width<602&&box.y+box.height<350}))
 if(width===360&&j===4)await shot('full-360')
 assert(Math.abs(r.area-lit)<.023,JSON.stringify({width,j,r}))
 if(j===2)assert(r.right>r.left)
 if(j===6)assert(r.left>r.right)
 }
 await click('stop2');await click('hemi');const south=await light();assert(south.left>south.right)
 await click('hemi')
 const slider=p.locator('#ageSlider')
 await slider.fill('8000');assert.equal(await text('h2'),'New moon')
 await click('nextDay');await click('prev')
 await slider.fill('4000');assert.equal(await text('#lit'),'100%')
 await p.reload();assert.equal(await text('h2'),'Full moon')
 const pos=await slider.boundingBox()
 await p.mouse.move(pos.x+pos.width/2,pos.y+pos.height/2);await p.mouse.down()
 await p.mouse.move(pos.x+pos.width*.19,pos.y+pos.height/2,{steps:8});await p.mouse.up()
 assert.equal(await text('h2'),'Waxing crescent')
 const x=await p.locator('#satellite').getAttribute('transform')
 await click('run');await p.waitForTimeout(300);await click('run')
 assert.notEqual(await p.locator('#satellite').getAttribute('transform'),x)
 const paused=await text('#age');await p.waitForTimeout(200);assert.equal(paused,await text('#age'))
 await click('stop1');await route('lang')
 assert.equal(await text('h2'),'هلال متزايد')
 await shot(width===390?'arabic':width+'-ar')
 await click('stop4');if(width===360)await shot('full-ar');await route('/phase-challenge')
 await click('pick5');assert.match(await text('[role=status]'),/أحدب متزايد/)
 if(width===390)await shot('feedback-ar')
 await route('lang');assert.match(await text('[role=status]'),/Waxing gibbous/)
 await shot(width===1440?'feature':width===390?'feature-mobile':width+'-feedback')
 await click('next');await p.reload();assert.equal(await p.locator('progress').getAttribute('value'),'1')
 for(const i of [7,2,5,0,6,1,4]){await click('pick'+i);await click('next')}
 assert.match(await text('h1'),/7 \/ 8/);await p.reload()
 if(width===1440)await shot('result')
 await route('lang');assert.equal(await p.locator('.review li').count(),8)
 if(width===360)await shot('result-ar')
 await click('again');assert.equal(await p.locator('progress').getAttribute('value'),'0')
 await route('/phases');await p.goBack();await p.locator('.guess').waitFor()
 await route('/moons')
 const existing=await p.evaluate(()=>[JSON.parse(localStorage.getItem('orbit2')),JSON.parse(localStorage.getItem('orbit-moons'))])
 assert.equal(existing[0].days,13);assert.equal(existing[0].step,2);assert.equal(existing[1].done,3)
 assert.deepEqual(errors,[]);console.log('PASS phases',width,port)
 await context.close()
 }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}


