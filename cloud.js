import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'
import {getAuth,GoogleAuthProvider,onAuthStateChanged,signInWithPopup,signInAnonymously,signOut} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js'
import {getDatabase,ref,get,onValue,set,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js'

const app=initializeApp({
 apiKey:'AIzaSyAUJtE_DFO6H87cnjjhNygz0n1Kam7evmk',
 authDomain:'cooking-gantt-charts.firebaseapp.com',
 databaseURL:'https://cooking-gantt-charts-default-rtdb.europe-west1.firebasedatabase.app',
 projectId:'cooking-gantt-charts',
 appId:'1:917225369710:web:c36663841c703f1a1af67f'
})
const auth=getAuth(app), db=getDatabase(app)
const path='plans/family26'
const status=el('cloud-status'), button=document.createElement('button')
const fields=[...document.querySelectorAll('#owners input')]
const main=document.querySelector('main')
let ready=false,connected=false,pending=0,stop=()=>{},failure=''
function update(){
 const enabled=ready&&connected
 main.hidden=!ready
 main.inert=!enabled
 for(const id of ['later','reset','target'])el(id).hidden=!ready
 el('later').disabled=el('reset').disabled=!enabled
 status.textContent=failure||(!ready?'Opening shared plan…':!connected?'Offline · waiting to reconnect':pending?'Saving…':'Live · '+(auth.currentUser.email||'Family guest'))
}
function write(request){
 pending++
 failure=''
 update()
 request.catch(()=>{failure='Change could not be saved. Check access and reload.'}).finally(()=>{pending--;update()})
}
function render(snapshot){
 const data=snapshot.val()||{}
 const nextDone=data.done||{}
 const redraw=!ready||delay!==(data.delay||0)||roast!==(data.roast||170)||JSON.stringify(done)!==JSON.stringify(nextDone)
 delay=data.delay||0
 roast=data.roast||170
 done=nextDone
 fields.forEach((field,i)=>{
  if(field!==document.activeElement)field.value=data.owners?.[i]??familyDefaults[field.parentNode.firstChild.textContent]??''
 })
 if(redraw)draw()
 applyChristmasColours()
 form.hidden=true
 ready=true
 update()
}
fields.forEach((field,i)=>{
 field.onchange=()=>write(set(ref(db,path+'/owners/'+i),field.value))
})
el('steps').onchange=e=>write(set(ref(db,path+'/done/'+e.target.dataset.id),e.target.checked))
el('later').onclick=()=>write(runTransaction(ref(db,path+'/delay'),n=>Math.min(720,(n||0)+5)))
el('reset').onclick=()=>write(set(ref(db,path+'/delay'),0))
el('minutes').onchange=e=>{
 if(e.target.value&&e.target.validity.valid)write(set(ref(db,path+'/roast'),e.target.valueAsNumber))
 else e.target.value=roast
}
const form=document.createElement('form')
form.hidden=true
form.innerHTML='<p>Guest sign-in · Hint <b>First name of the best son, capital first letter</b></p><input type="text" aria-label="Family password" required autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" style="width: min(65%,240px);height:44px;font:inherit;padding:6px"> <button type="button" id="visibility" aria-label="Hide password">Hide</button><br><button type="submit">Join as guest</button><p role="status"></p>'
status.before(form)
const visibility=form.querySelector('#visibility')
visibility.onclick=()=>{
 const input=form.querySelector('input')
 input.type=input.type==='text'?'password':'text'
 visibility.textContent=input.type==='text'?'Hide':'Show'
 visibility.setAttribute('aria-label',visibility.textContent+' password')
 input.focus()
}
const info=form.lastChild
form.onsubmit=async event=>{
 event.preventDefault()
 const input=form.querySelector('input')
 const submit=form.querySelector('[type=submit]')
 if(submit.disabled)return
 submit.disabled=true
 try{
  info.textContent='Checking family access…'
  const hash=await familyKey(input.value)
  input.value=''
  const user=auth.currentUser || (await signInAnonymously(auth)).user
  if(!user.isAnonymous)return
  try{await get(ref(db,'guestSetupV2'))}
  catch(error){
   if(!/permission.denied/i.test(error.message+' '+error.code))throw error
   info.textContent='Guest access isn’t set up yet. The organiser needs to publish the latest Firebase rules.'
   return
  }
  for(let i=0;i<12;i++){
   const slot=ref(db,'guestAttempts/'+i)
   try{await set(slot,{proof:user.uid+':'+hash,at:serverTimestamp()})}
   catch(error){if(error.code==='PERMISSION_DENIED')continue;throw error}
   try{
    await set(ref(db,'guestGrants/'+user.uid),{slot:i,issued:serverTimestamp()})
   }catch(error){
    if(error.code!=='PERMISSION_DENIED')throw error
    info.textContent='Password incorrect. '+(11-i)+' of 12 shared attempts left.'
    return
   }
   await set(slot,null)
   location.reload()
   return
  }
  info.textContent='All 12 guest attempts are locked. Ask the organiser to unlock them or sign in with Google.'
 }catch(error){info.textContent='Unable to sign in. '+(error.code||'Check your connection.')}
 finally{submit.disabled=false}
}
const activity=document.createElement('details')
activity.hidden=true
activity.style.cssText='margin-top:16px;padding:14px;background:#fff8eb;color:#163c30;border-radius:12px'
status.after(activity)
function monitor(user){
 activity.hidden=true
 activity.replaceChildren()
 if(!user||user.isAnonymous)return ()=>{}
 const summary=document.createElement('summary'),totals=document.createElement('p'),events=document.createElement('ol')
 summary.textContent='Guest login activity'
 summary.style.cursor='pointer'
 events.style.cssText='max-height:16rem;overflow:auto;padding-left:22px'
 activity.append(summary,totals,events)
 const attempts=new Map()
 let successes=[]
 const format=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',second:'2-digit'})
 function paint(){
  if(attempts.size<12)return
  const failed=[...attempts.values()].filter(Number.isFinite)
  totals.textContent=(12-failed.length)+' of 12 guesses remaining · '+failed.length+' failed since reset · '+successes.length+' successful sign-ins'
  const rows=[...failed.map(at=>({at,result:'Failed'})),...successes.map(at=>({at,result:'Successful'}))]
  events.replaceChildren(...rows.sort((a,b)=>b.at-a.at).map(({at,result})=>{
   const li=document.createElement('li')
   li.textContent=format.format(at)+' UK · '+result
   return li
  }))
 }
 const listeners=[]
 const hide=()=>{activity.hidden=true}
 listeners.push(onValue(ref(db,'guestGrants'),snap=>{
  successes=Object.values(snap.val()||{}).map(g=>g.issued).filter(Number.isFinite)
  activity.hidden=false
  if(!listeners[1])for(let i=0;i<12;i++)listeners.push(onValue(ref(db,'guestAttempts/'+i+'/at'),s=>{
   attempts.set(i,s.val());paint()
  },hide))
  paint()
 },hide))
 return ()=>listeners.forEach(fn=>fn())
}
onAuthStateChanged(auth,user=>{
 form.hidden=!!user&&!user.isAnonymous
 stop()
 const offActivity=monitor(user)
 ready=false
 failure=''
 update()
 button.textContent=user&&!user.isAnonymous?'Sign out':'Sign in with Google'
 status.after(button)
 if(!user){
  status.textContent='Or sign in with an approved Google account.'
  return
 }
 const offConnection=onValue(ref(db,'.info/connected'),snap=>{connected=snap.val()===true;update()})
 const offData=onValue(ref(db,path),render,()=>{
  ready=false
  failure=user.isAnonymous?'Enter the family password or sign out to use Google.':'No access for '+user.email+'. Check the family access list and reload.'
  update()
 })
 stop=()=>{offConnection();offData();offActivity()}
})
button.onclick=async()=>{
 try{
  if(auth.currentUser&&!auth.currentUser.isAnonymous){await signOut(auth);location.reload()}
  else await signInWithPopup(auth,new GoogleAuthProvider())
 }catch(error){
  status.textContent=error.code==='auth/unauthorized-domain'?'Add egroeg121.github.io to Firebase authorised domains.':'Sign-in did not finish. Please retry. '+error.code
 }
}
