// Keep the answer buttons mounted so keyboard focus and the live region survive a retry.
export function showResult(status:HTMLElement, selected:Element|null, correct:boolean, message:string, reveal=true){
 const state=correct?'right':'wrong'
 status.parentElement!.querySelectorAll('button').forEach(button=>{
  button.setAttribute('aria-pressed',String(button===selected))
  button.classList.toggle('right',button===selected&&correct)
  button.classList.toggle('wrong',button===selected&&!correct)
 })
 status.className=selected?'answer-feedback '+state:''
 status.textContent=message
 if(reveal&&selected&&status.getBoundingClientRect().bottom>innerHeight-12){
  status.scrollIntoView({block:'nearest'})
 }
}
