import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'
import {getAuth,GoogleAuthProvider,onAuthStateChanged,signInWithPopup,signOut} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js'
import {getDatabase,ref,onValue,set,runTransaction} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js'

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
 status.textContent=failure||(!ready?'Opening shared plan…':!connected?'Offline · waiting to reconnect':pending?'Saving…':'Live · '+auth.currentUser.email)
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
onAuthStateChanged(auth,user=>{
 stop()
 ready=false
 failure=''
 update()
 button.textContent=user?'Sign out':'Sign in with Google'
 status.after(button)
 if(!user){
  status.textContent='Shared family plan · Sign in with an approved Google account.'
  return
 }
 const offConnection=onValue(ref(db,'.info/connected'),snap=>{connected=snap.val()===true;update()})
 const offData=onValue(ref(db,path),render,()=>{
  ready=false
  failure='No access for '+user.email+'. Check the family access list and reload.'
  update()
 })
 stop=()=>{offConnection();offData()}
})
button.onclick=async()=>{
 try{
  if(auth.currentUser){await signOut(auth);location.reload()}
  else await signInWithPopup(auth,new GoogleAuthProvider())
 }catch(error){
  status.textContent=error.code==='auth/unauthorized-domain'?'Add egroeg121.github.io to Firebase authorised domains.':'Sign-in did not finish. Please retry. '+error.code
 }
}
