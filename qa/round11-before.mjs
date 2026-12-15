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

 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
 await p.goto(url+'/')
 console.log('Start',p.url(),await p.locator('h1').innerText())
 const tap=name=>p.getByRole('button',{name,exact:true}).first().tap()

 await tap('Compare')
 const picks=p.locator('.pair select')
 await picks.first().selectOption({label:'Mercury'})
 await picks.last().selectOption({label:'Neptune'})
 console.log('Pair',await p.locator('.result').innerText(),await p.locator('.cj-links').innerText())
 await p.screenshot({path:'qa/round11/before.png',fullPage:true})
 await tap('Solar day & rotation')
 console.log('Solar day choices',await p.locator('.sd-switch').innerText())
 await p.goBack()
 console.log('Restored',await p.locator('.result').innerText())
 await picks.first().selectOption({label:'Sun'})
 console.log('Sun',await p.locator('.result').innerText())
 await p.screenshot({path:'qa/round11/before-sun.png',fullPage:true})
 console.log('port',port)
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}
