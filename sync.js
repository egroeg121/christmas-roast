(()=>{
 if(shared)return
 if(location.protocol!=='http:'||location.port!=='8425')return
 el('join').href='https://egroeg121.github.io/christmas-roast/family-xmas-2026.html?shared=1'
 const area=document.createElement('p')
 el('target').after(area)
 const link=document.createElement('a')
 link.href=liveMode?'?':'?live=1'
 link.textContent=liveMode?'Return to local plan':'Join shared plan on Merlin'
 const status=document.createElement('span')
 area.append(link,status)
 if(!liveMode)return
 el('owner-note').textContent='Shared on Merlin. Finish editing a name to send it. Your local plan stays separate.'
 const fields=[...document.querySelectorAll('#owners input')]
 fields.forEach((input,i)=>{
  input.oninput=null
  input.value=familyDefaults[input.parentNode.firstChild.textContent]||''
  input.onchange=()=>queue('owner:'+i,input.value)
 })
 applyChristmasColours()
 const changes=new Map()
 let busy=false
 function queue(key,value){changes.set(key,value);sync()}
 el('steps').addEventListener('change',e=>queue('done:'+e.target.dataset.id,e.target.checked))
 for(const id of ['later','reset'])el(id).addEventListener('click',()=>queue('delay',delay))
 el('minutes').addEventListener('change',()=>queue('roast',roast))
 async function sync(){
  if(busy)return
  busy=true
  const batch=Object.fromEntries(changes)
  const writing=changes.size>0
  status.textContent=writing?' · Saving…':status.textContent||' · Connecting…'
  try{
   const r=await fetch('/family-state',writing?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(batch),signal:AbortSignal.timeout(6000)}:{cache:'no-store',signal:AbortSignal.timeout(6000)})
   if(!r.ok)throw Error()
   const data=await r.json()
   for(const [key,value] of Object.entries(batch))if(changes.get(key)===value)changes.delete(key)
   let redraw=false
   for(const [key,value] of Object.entries(data)){
    if(changes.has(key))continue
    const [kind,id]=key.split(':')
    if(kind==='owner'&&fields[id]!==document.activeElement)fields[id].value=value
    if(kind==='done'&&done[id]!==value){done[id]=value;redraw=true}
    if(key==='delay'&&delay!==value){delay=value;redraw=true}
    if(key==='roast'&&roast!==value&&document.activeElement!==el('minutes')){roast=value;redraw=true}
   }
   if(redraw)draw()
   applyChristmasColours()
   status.textContent=changes.size?' · Saving…':' · Live on Merlin'
  }catch{status.textContent=' · Offline, retrying…'}
  finally{busy=false}
 }
 sync()
 setInterval(sync,2500)
})()
