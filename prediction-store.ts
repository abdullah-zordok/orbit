import {type Attempt,valid} from './prediction-model.ts'

const key='orbit-predictions-v1'
let version:string|null=null
export let rows:Attempt[]=[]
export let problem:''|'temporary'|'conflict'|'damaged'=''
try{
 version=localStorage.getItem(key)
 if(version!==null){
  const data=JSON.parse(version)
  if(data?.v===1&&Array.isArray(data.rows)&&data.rows.every(valid)&&new Set(data.rows.map((a:Attempt)=>a.id)).size===data.rows.length)rows=data.rows
  else problem='damaged'
 }
}catch{problem=version===null?'temporary':'damaged'}

// A stale tab keeps its own copy instead of overwriting newer work.
export function commit(next:Attempt[]){
 rows=next
 if(problem)return
 try{
  if(localStorage.getItem(key)!==version){problem='conflict';return}
  const value=JSON.stringify({v:1,rows})
  localStorage.setItem(key,value)
  version=value
 }catch{problem='temporary'}
}
export function write(a:Attempt){
 const old=rows.find(r=>r.id===a.id)
 if(old?.progress===1)return
 commit(old?rows.map(r=>r===old?a:r):[...rows,a])
}
