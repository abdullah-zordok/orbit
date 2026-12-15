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

 await picks.first().selectOption('3');await picks.last().selectOption('5')
 await p.locator('#measure').fill('400')
 await tap('Transit light curve')
 console.log(await p.locator('.tr-lab').innerText())
 await p.locator('[data-tr="zoom"]').tap()
 await p.screenshot({path:'qa/round13/before.png',fullPage:true})
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}
