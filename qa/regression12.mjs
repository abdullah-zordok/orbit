import {readFileSync,writeFileSync,unlinkSync,mkdirSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {resolve} from 'node:path'
// Redirect the old suites' hard-coded screenshot paths without touching their evidence.
const shadow=process.argv.includes('--round16')
const sky=shadow||process.argv.includes('--round15')
const ellipse=sky||process.argv.includes('--round14')
const latest=ellipse||process.argv.includes('--round13')
const target=shadow?'qa/round16/regression/':sky?'qa/round15/regression/':ellipse?'qa/round14/regression/':latest?'qa/round13/regression/':'qa/round12/regression/'
for(let n=3;n<=15;n++)mkdirSync(resolve(target,'round'+n),{recursive:true})
for(const name of process.argv.includes('--resume-smoke')?['smoke','atlas']:[...(shadow?['parallax']:[]),...(sky?['kepler']:[]),...(ellipse?['mystery']:[]),...(latest?['transit']:[]),'disks','conjunction','solar','retro','seasons','signal','eclipses','phases','smoke','atlas']){
 const source=readFileSync('qa/'+name+'.mjs','utf8')
 const tmp=resolve('qa','.recheck-'+process.pid+'-'+name+'.mjs')
 writeFileSync(tmp,source.replaceAll("path:'qa/","path:'"+target),{flag:'wx'})
 try{
 const result=spawnSync(process.execPath,[tmp],{stdio:'inherit'})
 if(result.status!==0)throw result.error??new Error('Failed '+name)
 }finally{unlinkSync(tmp)}
}





