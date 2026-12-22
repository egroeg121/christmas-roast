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
    try { input.value = localStorage.getItem(key) || '' } catch { warning() }
    input.oninput = () => {
      try { localStorage.setItem(key, input.value) } catch { warning() }
    }
    label.append(input)
    list.append(label)
  }
}

function applyChristmasColours() {
  const colours = new Map()
  for (const row of document.querySelectorAll('#owners label')) {
    const name = row.querySelector('input').value.trim().toLowerCase()
    const theme = ['wooz', 'mum', 'ollie', 'georgio'].includes(name) ? name : ''
    row.dataset.cook = theme
    colours.set(row.firstChild.textContent, theme)
  }
  for (const row of document.querySelectorAll('#chart .row')) {
    if (!row.querySelector('time')) continue
    const dish = row.firstChild.firstChild.textContent.split(' · ')[0]
    const main = {'Rest turkey':'Turkey','Carve & plate':'Turkey','Parboil potatoes':'Roast potatoes'}[dish] || dish
    row.dataset.cook = colours.get(main) || ''
  }
}
const ownerList = document.getElementById('owners')
ownerList.insertAdjacentHTML('beforebegin', '<datalist id="cook-names"><option value="GEORGIO"><option value="Wooz"><option value="Mum"><option value="Ollie"></datalist><div class="cook-key"><span data-cook="wooz">Wooz</span><span data-cook="mum">Mum</span><span data-cook="ollie">Ollie the Grinch</span><span data-cook="georgio">GEORGIO · Santa</span></div>')
ownerList.addEventListener('input', applyChristmasColours)
const observer = new MutationObserver(applyChristmasColours)
observer.observe(ownerList, {childList:true})
document.addEventListener('DOMContentLoaded', () => {
  const chart = document.getElementById('chart')
  if (chart) observer.observe(chart, {childList:true})
  applyChristmasColours()
})
