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

const memories = [
  { question: 'Where are the passports?', answer: 'In the blue box in the wardrobe.', when: '3 weeks ago', match: /\b(passports?|wardrobe|blue box|travel documents?)\b/i },
  { question: 'When did we open the milk?', answer: 'The milk was opened on Monday at 8:15 am.', when: 'Monday, 8:15 am', match: /\b(milk|carton|bottle|dairy)\b/i },
  { question: 'Who has the drill?', answer: 'Marta borrowed the drill.', when: '12 days ago', match: /\b(drill|marta|tool|borrowed|lent)\b/i }
]
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const cards = all('.scenes figure')
const article = $('article')
const query = $('#query')
function reveal(el) {
  if (!reduce.matches) el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'})
}
function answer(index) {
  const match = memories[index]
  all('#memos button').forEach((btn, i) => btn.setAttribute('aria-pressed', i === index))
  const heading = document.createElement('h3')
  const source = document.createElement('p')
  const tag = document.createElement('small')
  heading.textContent = match ? match.answer : 'I couldn’t match that memory.'
  tag.textContent = match ? 'Saved ' + match.when : 'Demo'
  source.textContent = match ? match.quote : 'Try asking about the passports, the milk, or the drill.'
  article.replaceChildren(heading, tag, source)
  reveal(article)
}
memories.forEach((memo, index) => {
  memo.quote = cards[index].querySelector(".words").textContent
  const button = document.createElement('button')
  button.textContent = memo.question
  button.onclick = () => { query.value = memo.question; answer(index) }
  $('#memos').append(button)
})
$('#ask').onsubmit = event => {
  event.preventDefault()
  const index = memories.findIndex(m => m.match.test(query.value))
  answer(index)
}
query.value = memories[0].question
answer(0)

// Map the pinned section's travel to the 21 days between saving and asking.
const story = $('#story')
const sticky = $('.sticky')
const dial = $('.dial')
const days = $('.clock strong')
const exchange = all('.exchange p')
for (let i = 0; i < 120; i++) {
  const tick = document.createElement('i')
  tick.style.setProperty('--angle', i * 3 + 'deg')
  tick.style.setProperty('--length', (i % 5 ? 4 + 8 * Math.sin(i * .21) ** 4 : 15) + '%')
  dial.append(tick)
}
let scheduled = false
const clamp = x => Math.min(1, Math.max(0, x))
function paint() {
  scheduled = false
  const rect = story.getBoundingClientRect()
  if (rect.top > innerHeight || rect.bottom < 0) return
  const travel = rect.height - sticky.offsetHeight
  const progress = reduce.matches || travel < 10 ? 1 : clamp(-rect.top / travel)
  const day = Math.round(21 * clamp(progress * 1.45)) + 1
  if (days.textContent !== String(day).padStart(2,'0')) days.textContent = String(day).padStart(2,'0')
  sticky.style.setProperty('--turn', (clamp(progress * 1.45) * 315) + 'deg')
  exchange.forEach((text, i) => {
    const value = i ? clamp((progress - (i === 1 ? .46 : .7)) * 6) : 1
    text.style.opacity = .18 + .82 * value
    text.style.transform = 'translateY(' + 16 * (1 - value) + 'px)'
  })
}
function schedule() {
  if (scheduled) return
  scheduled = true
  requestAnimationFrame(paint)
}
addEventListener('scroll', schedule, {passive:true})
addEventListener('resize', schedule)
reduce.addEventListener('change',schedule)
schedule()

const enter = new IntersectionObserver(items => {
  for (const {target, isIntersecting} of items) {
    if (!isIntersecting) continue
    enter.unobserve(target)
    if (reduce.matches) continue
    const order = Math.max(0,cards.indexOf(target))
    target.animate([
      {clipPath:'inset(18% 0 82% round 6px)',transform:'translateY(30px)'},
      {clipPath:'inset(0 round 6px)',transform:'translateY(0)'}
    ],{duration:880,delay:order*110,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})
  }
},{threshold:.08})
;[...cards,$('.console'),$('.photo'),$('#household > div'),...all('#places figure')].forEach(el => enter.observe(el))

const compare = $('#compare')
const comparison = $('#comparison')
compare.onclick = () => {
  const open = comparison.hidden
  comparison.hidden = !open
  $('.scale-stage img').hidden = open
  compare.setAttribute('aria-expanded', String(open))
  compare.textContent = open ? 'Back to product' : 'Compare with a phone'
  if (!reduce.matches) {
    const subjects = open ? all('#comparison figure') : [$('.scale-stage img')]
    subjects.forEach((subject, i) => subject.animate(
      [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
      { duration: 420, delay: i * 75, fill: 'backwards', easing: 'ease-out' }
    ))
  }
}

$('.slip').onclick = () => $('#memos button:last-child').click()
const heroObserver = new IntersectionObserver(([entry]) => {
  $('.hero').classList.toggle('paused', !entry.isIntersecting)
})
heroObserver.observe($('.hero'))

const parts = all('.parts button')
const pointer = $('.pointer')
// Normalized anchor coordinates in the exploded illustration.
const anchors = [[54,9], [54.3,36.5], [59,53], [55,88]]
parts.forEach((button, index) => {
  button.onclick = () => {
    parts.forEach(item => {
      item.setAttribute('aria-pressed', item === button)
      item.nextElementSibling.hidden = item !== button
    })
    pointer.style.left = anchors[index][0] + '%'
    pointer.style.top = anchors[index][1] + '%'
    pointer.textContent = button.firstElementChild.textContent
    reveal(button.nextElementSibling)
  }
})
