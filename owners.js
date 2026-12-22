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
    label.textContent = name
    const input = document.createElement('input')
    input.type = 'text'
    input.placeholder = 'Name'
    input.autocomplete = 'off'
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
