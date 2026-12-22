const familyDefaults = {
  Turkey: 'Mummmmmmmm',
  'Roast potatoes': 'Ozza',
  'Cauliflower cheese': 'Woz',
  'Honey parsnips': 'GEORGIO',
  'Red cabbage': 'GEORGIO',
  'Turkey gravy': 'Mummmm',
  Carrots: 'Ozza',
  Peas: 'Ozza',
  'Sage & onion stuffing': 'Woz',
  'Buck’s Fizz': 'Woz',
  'Brussels sprouts': 'GEORGIO',
  'Pigs in blankets': 'Mummm'
}

function showOwners(meal, dishes) {
  const list = document.getElementById('owners')
  const signature = JSON.stringify(dishes)
  if (list.dataset.menu === signature) return
  list.dataset.menu = signature
  list.replaceChildren()
  const note = document.querySelector('#owner-note')
  for (const [id, name] of dishes) {
    const key = 'dish-owner:' + meal + ':' + id
    const label = document.createElement('label')
    const caption = document.createElement('span')
    caption.textContent = name
    label.append(caption)
    const input = document.createElement('input')
    input.type = 'text'
    input.placeholder = 'Name'
    input.autocomplete = 'off'
    input.setAttribute("list", "cook-names")
    input.maxLength = 80
    input.setAttribute('aria-label', name + ' — person in charge')
    const warning = () => { note.textContent = 'Storage unavailable. Names will be lost on reload.' }
    if (meal === 'family26') input.value = familyDefaults[id] || ''
    else {
    try { input.value = localStorage.getItem(key) ?? input.value } catch { warning() }
    input.oninput = () => {
      try { localStorage.setItem(key, input.value) } catch { warning() }
    }
    }
    label.append(input)
    list.append(label)
  }
}

function applyChristmasColours() {
  const colours = new Map()
  for (const row of document.querySelectorAll('#owners label')) {
    const name = row.querySelector('input').value.trim().toLowerCase()
    const theme = /^mum+$/.test(name) ? 'mum'
      : /^(woz|wooz)$/.test(name) ? 'wooz'
      : /^(ozza|ollie|ollie the grinch)$/.test(name) ? 'ollie'
      : name === 'georgio' ? 'georgio' : ''
    row.dataset.cook = theme
    colours.set(row.firstChild.textContent, theme)
  }
  for (const row of document.querySelectorAll('#chart .row')) {
    if (!row.querySelector('time')) continue
    const dish = row.firstChild.firstChild.textContent.split(' · ')[0]
    const main = {'Rest turkey':'Turkey','Carve & plate':'Turkey','Parboil potatoes':'Roast potatoes'}[dish] || dish
    row.dataset.cook = colours.get(main) || ''
  }
  colourChecklist()
  document.dispatchEvent(new Event("cookchange"))
}
const ownerList = document.getElementById('owners')
ownerList.insertAdjacentHTML('beforebegin', '<datalist id="cook-names"><option value="GEORGIO"><option value="Woz"><option value="Mummmmmmmm"><option value="Ozza"></datalist><div class="cook-key"><span data-cook="wooz">Woz</span><span data-cook="mum">Mummmmmmmm</span><span data-cook="ollie">Ozza the Grinch</span><span data-cook="georgio">GEORGIO · Santa</span></div>')
ownerList.addEventListener('input', applyChristmasColours)
const observer = new MutationObserver(applyChristmasColours)
observer.observe(ownerList, {childList:true})
document.addEventListener('DOMContentLoaded', () => {
  const chart = document.getElementById('chart')
  if (chart) observer.observe(chart, {childList:true})
  if (chart) observer.observe(document.getElementById("steps"), {childList:true})
  applyChristmasColours()
})

function colourChecklist() {
  const cooks = new Map()
  for (const label of ownerList.querySelectorAll('label')) {
    cooks.set(label.firstChild.textContent, label.dataset.cook)
  }
  const badges = {wooz:'🦌 Woz', mum:'🎄 Mum', ollie:'💚 Ozza', georgio:'🎅 GEORGIO'}
  for (const step of document.querySelectorAll('#steps [data-dishes]')) {
    const people = [...new Set(step.dataset.dishes.split('|').map(d=>cooks.get(d)).filter(Boolean))]
    step.dataset.cook = people.length===1 ? people[0] : people.length ? 'team' : ''
    let tags = step.querySelector('.cook-tags')
    if (!tags) {
      tags = document.createElement('div')
      tags.className = 'cook-tags'
      step.append(tags)
    }
    tags.replaceChildren(...people.map(person=>{
      const chip=document.createElement('strong')
      chip.dataset.cook=person
      chip.textContent=badges[person]
      return chip
    }))
  }
}
