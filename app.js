const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]

function wave(selector, count) {
  const box = $(selector)
  for (let i = 0; i < count; i++) {
    const x = i / count
    const bar = document.createElement('i')
    const envelope = selector === '.mini' ? 1 : .16 + .84 * Math.sin(x * Math.PI * 6 + .8) ** 4
    bar.style.setProperty('--h', (2 + envelope * (17 + 70 * Math.sin(i * 42.37) ** 2)) + '%')
    bar.style.setProperty('--delay', (-4 * x - (i % 7) / 8) + 's')
    box.append(bar)
  }
}
wave('.sound', 185)
wave('.mini', 45)

const menu = $('#menu')
function toggle(open) {
  $('#links').classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
}
menu.onclick = () => toggle(menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggle(false) })
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggle(false)
    menu.focus()
  }
})
matchMedia('(max-width:760px)').onchange = () => toggle(false)

const memos = [
  {
    label: 'Team meeting', time: '00:18', title: 'The first print run',
    summary: 'The studio chose uncoated paper for the first 200 copies. Mira will request a new proof today, ahead of the team review on Thursday.',
    transcript: '“Let’s go with the uncoated stock. The photos look softer on it, which I like. Mira, could you ask for a new proof today? We’ll look at it together on Thursday before we print the first two hundred.”',
    tasks: ['Mira — request a proof on uncoated paper today.', 'Team — review the proof on Thursday.', 'Print 200 copies after approval.']
  },
  {
    label: 'Field note', time: '00:14', title: 'Light at the station',
    summary: 'The west platform gets a narrow band of light around five. A wide lens could capture the shadows across the whole wall.',
    transcript: '“It’s just gone five and there’s this stripe of sunlight on the west platform. I should come back tomorrow with the wide lens. Try a frame with the entire wall in shadow except for that stripe.”',
    tasks: ['Bring the wide lens to the west platform tomorrow at five.', 'Frame the entire wall and its band of light.']
  },
  {
    label: 'Personal idea', time: '00:12', title: 'A family cookbook',
    summary: 'Build a family cookbook around handwritten recipes and the stories behind them. Start with Grandma’s lemon cake.',
    transcript: '“What if each recipe had a story next to it? I’ll call Dad tonight about Grandma’s lemon cake. And I need to scan those handwritten cards before I give them back.”',
    tasks: ['Call Dad tonight about Grandma’s lemon cake.', 'Scan the recipe cards before returning them.']
  }
]
let selected = 0
let format = 0
const formats = all('#formats button')
const article = $('article')
function render() {
  const memo = memos[selected]
  $('#copied').textContent = ''
  all('#memos button').forEach((btn, i) => btn.setAttribute('aria-pressed', i === selected))
  formats.forEach((btn, i) => btn.setAttribute('aria-pressed', i === format))
  const heading = document.createElement('h3')
  heading.textContent = memo.title
  const body = document.createElement(format === 2 ? 'ul' : 'p')
  if (format === 2) {
    for (const task of memo.tasks) {
      const item = document.createElement('li')
      item.textContent = task
      body.append(item)
    }
  } else body.textContent = format === 0 ? memo.summary : memo.transcript
  article.replaceChildren(heading, body)
}
memos.forEach((memo, index) => {
  const button = document.createElement('button')
  button.innerHTML = '<svg aria-hidden="true"><use href="#mic"/></svg>' + memo.label + '<small>' + memo.time + '</small>'
  button.onclick = () => { selected = index; render() }
  $('#memos').append(button)
})
formats.forEach((button, index) => {
  button.onclick = () => { format = index; render() }
})
render()
$('#clip').onclick = async () => {
  try {
    await navigator.clipboard.writeText(article.innerText)
    $('#copied').textContent = 'Copied'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(article)
    getSelection().removeAllRanges()
    getSelection().addRange(range)
    $('#copied').textContent = 'Copy selection'
  }
}

const parts = [
  ['The record button', 'A recessed metal disc gives your thumb a place to land. Press once to record and again to finish.'],
  ['The amber light', 'A single warm light stays on for the entire recording, so everyone at the table can see when the microphone is active.'],
  ['The charging port', 'A USB-C port sits on the bottom edge. Plug in the same cable you use for your laptop to charge between sessions.']
]
let current = 0
const pins = all('.photo button')
function show(index) {
  current = (index + parts.length) % parts.length
  pins.forEach((button, i) => button.setAttribute('aria-pressed', current === i))
  const [name, description] = parts[current]
  $('#detail').innerHTML = '<h3>0' + (current + 1) + ' / ' + name + '</h3><p>' + description + '</p>'
}
pins.forEach((button, index) => { button.onclick = () => show(index) })
all('.steps button').forEach((button, i) => { button.onclick = () => show(current + (i ? 1 : -1)) })
show(0)
