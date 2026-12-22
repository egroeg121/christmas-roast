(()=>{
 const picker=el('cook'),button=el('mine')
 let person='',mine=false
 try{
  const saved=JSON.parse(localStorage.getItem('family26.view'))
  if(typeof saved?.person==='string'){person=saved.person;mine=!!saved.mine}
 }catch{}
 function filter(){
  const names=new Map(),assigned=new Map()
  for(const label of el('owners').querySelectorAll('label')){
   const name=label.querySelector('input').value.trim()
   const key=label.dataset.cook||name.toLowerCase()
   if(key)names.set(key,({mum:'Mum',wooz:'Woz',ollie:'Ozza',georgio:'GEORGIO'})[key]||name)
   assigned.set(label.firstChild.textContent,key)
  }
  const active=mine&&names.has(person)
  const choices=[new Option('Choose your name',''),...[...names].map(([key,name])=>new Option(name,key))]
  picker.replaceChildren(...choices)
  picker.value=names.has(person)?person:''
  button.textContent=active?'All tasks':'My tasks'
  button.setAttribute('aria-pressed',String(active))
  let visible=0
  for(const row of el('steps').querySelectorAll('label')){
   row.hidden=!!(active&&row.dataset.dishes&&assigned.get(row.dataset.dishes)!==person)
   if(!row.hidden)visible++
  }
  el('count').textContent=visible+' tasks ↓'
  el('checklist').textContent=(active?names.get(person)+'’s tasks':'Christmas Day ✦ Cooking checklist')
  document.dispatchEvent(new Event('taskview'))
 }
 function save(){
  try{localStorage.setItem('family26.view',JSON.stringify({person,mine}))}catch{}
  filter()
 }
 picker.onchange=()=>{person=picker.value;mine=!!person;save()}
 button.onclick=()=>{
  if(!picker.value){picker.focus();try{picker.showPicker()}catch{};return}
  mine=!mine
  save()
 }
 document.addEventListener('cookchange',filter)
 filter()
})()
