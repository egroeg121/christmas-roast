(()=>{
const host=document.querySelector('#alerts'), family=!!document.querySelector('#minutes')
host.innerHTML='<strong>✦ Kitchen reminders</strong><br><button id="arm" aria-pressed="false">Popups off</button><button id="voice" aria-pressed="false">Voice off</button><div>Keep this tab open and awake on '+(family?25:13)+' December 2026 · UK time</div><select aria-label="Choose a step"></select><button id="preview">Preview aloud</button>'
const box=document.createElement('dialog')
box.id='cue'
box.setAttribute('aria-labelledby','cue-title')
box.innerHTML='<h2 id="cue-title"></h2><section></section><button id="say">Read aloud</button><button id="dismiss">Close</button>'
document.body.append(box)
const get=id=>document.getElementById(id), menu=host.querySelector('select')
let armed=false,voice=false,items=[],last='',message=''
const synth=window.speechSynthesis
function speak(text){
 if(!synth)return
 synth.cancel()
 const u=new SpeechSynthesisUtterance(text)
 u.lang='en-GB'
 u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))get('say').textContent='Voice unavailable'}
 synth.speak(u)
}
if(!synth){get('voice').disabled=get('say').disabled=true;get('voice').textContent='Voice unavailable'}
function toggle(id,on,name){get(id).textContent=name+(on?' on':' off');get(id).setAttribute('aria-pressed',String(on))}
get('voice').onclick=()=>{voice=!voice;toggle('voice',voice,'Voice');if(voice)speak('Kitchen voice on');else synth.cancel()}
get('arm').onclick=()=>{armed=!armed;toggle('arm',armed,'Popups');check()}
get('say').onclick=()=>speak(message)
get('dismiss').onclick=()=>box.close()
box.onclose=()=>synth?.cancel()
function art(text){
 const c=document.createElement('canvas');c.width=32;c.height=24
 c.setAttribute('aria-hidden','true')
 const ctx=c.getContext('2d')
 const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
 const dark='#183e35',red='#b4293c',gold='#f6ab29',cream='#fff4cc',grey='#95b4b1'
 rect(0,0,32,24,dark);rect(0,21,32,3,'#985638')
 for(const x of [2,27]){rect(x,3,3,1,gold);rect(x+1,2,1,3,gold)}
 const veg=/pea|sprout/i.test(text)?'#87bf49':/cabbage/i.test(text)?'#b45c94':/carrot/i.test(text)?'#ff7827':gold
 if(/pigs in blankets|thickest sausage/i.test(text)){
  rect(3,7,26,13,grey);rect(4,8,24,11,"#583433");for(let x=5;x<27;x+=6){rect(x,10,5,7,"#be5534");rect(x+1,9,3,9,"#ef9663");rect(x,12,5,3,"#ffe1b3");rect(x+1,13,3,1,red)}
 }else if(/Fizz/i.test(text)){
  for(const x of [7,18]){rect(x,5,7,8,cream);rect(x+1,7,5,6,gold);rect(x+2,13,3,2,cream);rect(x+3,15,1,5,cream);rect(x,20,7,1,cream);rect(x+2,9,1,1,cream);rect(x+4,3,1,1,gold)}
 }else if(/slice|peel|chop|carv/i.test(text)){
  rect(3,17,26,4,'#dc9954');rect(6,8,14,5,grey);rect(20,8,8,3,red);rect(6,12,14,1,cream)
  for(let x=6;x<26;x+=5)rect(x,14,4,3,veg)
 }else if(/boil|braise|gravy|whisk|stock|flour|drain|water/i.test(text)){
  rect(3,11,26,2,grey);rect(7,10,18,10,red);rect(7,10,18,2,cream);rect(9,12,14,2,veg);rect(9,15,2,4,'#ff7867')
  for(let x=10;x<24;x+=5){rect(x,5,1,4,grey);rect(x+1,3,1,2,cream)}
 }else if(/oven|preheat|bake|roast/i.test(text)){
  rect(5,3,22,18,grey);rect(7,8,18,11,'#592c29')
  for(let x=8;x<25;x+=5)rect(x,5,2,2,red)
  rect(8,16,16,1,cream);for(let x=9;x<24;x+=4)rect(x,13,3,3,veg)
 }else{
  rect(4,17,24,2,cream);rect(7,19,18,2,grey);rect(8,11,15,6,'#b65929');rect(11,8,10,5,'#e89439');rect(12,9,5,1,cream);rect(20,13,6,3,gold);rect(25,12,3,2,cream);rect(5,15,4,2,'#89c951')
 }
 return c
}
function refresh(){
 const old=menu.value
 items=[...document.querySelectorAll(family?'#steps label':'#steps [data-timed="true"]')].filter(row=>!row.hidden).map(row=>({
 time:row.querySelector(family?'b':'.when').firstChild.textContent.trim(),
 text:row.querySelector(family?'span':'.tx').firstChild.textContent.trim(),
 dishes:family ? row.dataset.dishes.split('|') : [row.querySelector('.meta > span')?.textContent],
 tick:row.querySelector('input')
 }))
 menu.replaceChildren(...items.map((s,i)=>new Option(s.time+' · '+s.text,i)))
 if(old&&items[old])menu.value=old
}
const pending=new Map()
const idOf=s=>s.tick.dataset.id ?? s.tick.dataset.k
const status=document.createElement('div')
status.setAttribute('role','status')
host.append(status)
function describe(name){
 const n=name.toLowerCase()
 if(n==='georgio')return 'Ho ho ho, Santa Georgio'
 if(n==='mum')return 'Christmas tree captain Mum'
 if(['ozza','ollie','ollie the grinch'].includes(n))return 'Ozza the Grinch'
 if(['woz','wooz'].includes(n))return 'Reindeer '+name
 return name
}
function show(group,preview){
 const title=(preview?'Preview · ':'Kitchen · ')+group[0].time
 get('cue-title').textContent=title
 const body=box.querySelector('section')
 body.replaceChildren()
 const cooks=new Map([...document.querySelectorAll('#owners label')].map(label=>{
  const name=label.querySelector('input').value.trim()
  return [label.firstChild.textContent,/^mum+$/i.test(name)?'Mum':name]
 }))
 const spoken=[]
 for(const s of group){
  const card=document.createElement('article')
  const dish=s.dishes.filter(Boolean).join(' & ')
  if(dish){
   const label=document.createElement('h3')
   label.textContent=dish
   label.style.cssText='font: bold 21px Georgia;margin:12px 0'
   card.append(label)
  }
  const names=[...new Set(s.dishes.map(d=>cooks.get(d)).filter(Boolean))]
  const who=new Intl.ListFormat('en-GB').format(names.map(describe))
  const p=document.createElement('p')
  if(who){
   const heading=document.createElement('strong')
   heading.textContent=who
   p.append(heading,document.createElement('br'))
  }
  p.append(s.text)
  card.append(art(s.text),p)
  const late=document.createElement('button')
  late.textContent='Late +5 min'
  late.onclick=()=>{
   const due=Date.now()+300000
   pending.set(idOf(s),due)
   const when=new Date(due).toLocaleTimeString('en-GB',{timeZone:'Europe/London'})
   status.textContent='Reminder set for '+when+' UK time. Dinner time unchanged.'
   late.textContent='Deferred until '+when
   late.disabled=true
   synth?.cancel()
   if(!body.querySelector('button:enabled'))box.close()
  }
  card.append(late)
  if(body.childElementCount)card.style.borderTop='1px solid #cfac6a'
  body.append(card)
  spoken.push([who,dish,s.text].filter(Boolean).join('. '))
 }
 message=title+'. '+spoken.join(' ')
 if(!box.open)box.showModal()
 box.scrollTop=0
 if(preview||voice)speak(message)
}
get('preview').onclick=()=>{const step=items[menu.value];if(step)show(items.filter(s=>s.time===step.time),true)}
function check(){
 const now=new Date().toISOString().slice(0,16)
 const today=now.startsWith(family?'2026-12-25':'2026-12-13')
 const due=items.filter(s=>{
  const id=idOf(s)
  if(pending.has(id)){
   if(s.tick.checked){pending.delete(id);return false}
   if(pending.get(id)>Date.now())return false
   pending.delete(id)
   return true
  }
  return armed&&today&&last!==now&&s.time===now.slice(11)&&!s.tick.checked
 })
 if(due.length){
  last=now
  if(!pending.size)status.textContent=''
  show(due.map(s=>({...s,time:now.slice(11)})),false)
 }
}
refresh()
document.addEventListener('taskview',refresh)
new MutationObserver(refresh).observe(get('steps'),{childList:true})
setInterval(check,3000)
document.addEventListener('visibilitychange',check)
})()
