import { contactForm } from './contact.js'
import './style.css'
import { charts, rateAt } from '../rates.js'
import { contact } from '../site.config.js'
import { calm, rupees, count } from '../motion.js'
import { mr } from './mr.js'
import { tiles, place, home } from './tour.js'
import { liquid } from './liquid.js'

const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const root = document.documentElement

/* The tour: real screens, opened from the real home screen */
let lang = 'en'
let current = null
const opened = new Set()
const spots = [], names = []
tiles.forEach((t, i) => {
  const spot = document.createElement('button')
  spot.type = 'button'; spot.className = 'spot'; spot.style.setProperty('--i', i)
  Object.assign(spot.style, place(t[0], t[1]))
  spot.addEventListener('click', () => openTile(i))
  const [x, y] = [110 + t[0] * 258.7, 567 + t[1] * 259]
  spot.style.backgroundPosition = `${(x / (2420 - 233)) * 100}% ${(y / (1512 - 233)) * 100}%`
  $('#home').append(spot); spots.push(spot)
  const name = document.createElement('button')
  name.type = 'button'
  name.addEventListener('click', () => openTile(i))
  $('#names').append(name); names.push(name)
})
function describe() {
  const h = home[lang], t = tiles[current]
  $('#say-h').textContent = t ? t[lang === 'mr' ? 5 : 3] : h[0]
  $('#say-p').textContent = t ? t[lang === 'mr' ? 6 : 4] : h[1]
  $('#seen').textContent = opened.size ? h[2](opened.size) : ''
  tiles.forEach((t, i) => {
    const label = t[lang === 'mr' ? 5 : 3]
    spots[i].setAttribute('aria-label', label)
    names[i].textContent = label
    names[i].setAttribute('aria-pressed', i === current)
    names[i].classList.toggle('done', opened.has(i)); spots[i].classList.toggle('done', opened.has(i))
  })
}
async function openTile(i) {
  const box = $('#open'), img = $('img', box), t = tiles[i], at = place(t[0], t[1])
  const small = innerWidth < 860 && devicePixelRatio < 2
  current = i; opened.add(i); describe()
  const next = new Image(); next.src = `./app/${t[2]}${small ? '-s' : ''}.webp`
  try { await next.decode() } catch {}
  if (current !== i) return
  img.src = next.src; img.alt = `${t[3]}: ${t[4]}`
  box.style.setProperty('--ox', `calc(${at.left} + 4.8%)`); box.style.setProperty('--oy', `calc(${at.top} + 7.7%)`)
  box.hidden = false; $('#back').hidden = false; box.scrollLeft = 0
  $('#home').inert = true
  $('#window').classList.add('in')
  box.classList.remove('grow'); void box.offsetWidth; box.classList.add('grow')
}
$('#back').addEventListener('click', () => {
  const was = current
  current = null; describe()
  $('#open').hidden = true; $('#back').hidden = true; $('#home').inert = false
  $('#window').classList.remove('in')
  spots[was]?.focus({ preventScroll: true })
})

/* Headings arrive a word at a time */
const headings = $$('.beat:not(.ask) h2, .head h2, #start h2, #questions h2, footer h2')
function split() {
  if (calm) return
  for (const h of headings) h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) => `<span class="w" style="--w:${i}">${w}</span>`).join(' ')
}
if (!calm) {
  const seen = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.classList.add('live'); seen.unobserve(e.target) } }, { threshold: 0.4 })
  headings.filter((h) => !h.closest('.beat')).forEach((h) => seen.observe(h))
}

/* Language */
const en = {}
$$('[data-t]').forEach((el) => { en[el.dataset.t] = el.innerHTML })
function setLanguage(next) {
  lang = next
  $$('[data-t]').forEach((el) => { el.innerHTML = (lang === 'mr' && mr[el.dataset.t]) || en[el.dataset.t] })
  root.lang = lang
  split()
  $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang))
  describe()
  try { localStorage.setItem('lang', lang) } catch {}
}
$$('[data-lang]').forEach((b) => b.addEventListener('click', () => setLanguage(b.dataset.lang)))
let saved
try { saved = localStorage.getItem('lang') } catch {}
setLanguage((new URLSearchParams(location.search).get('lang') ?? saved) === 'mr' ? 'mr' : 'en')

/* The four readings run up to their values, once */
if (!calm) $$('.reading span').forEach((el, i) => {
  const text = el.textContent, value = /\d+\.\d/.exec(text)?.[0], start = performance.now() + 500 + i * 180
  if (!value) return
  const step = (now) => {
    if (!now || root.lang !== lang || el.dataset.stop) return
    const k = Math.min(1, Math.max(0, (now - start) / 1300))
    el.textContent = text.replace(value, (value * (1 - Math.pow(1 - k, 3))).toFixed(1))
    if (k < 1) requestAnimationFrame(step)
  }
  $$('[data-lang]').forEach((b) => b.addEventListener('click', () => { el.dataset.stop = 1; el.innerHTML = (lang === 'mr' && mr[el.dataset.t]) || en[el.dataset.t] }))
  requestAnimationFrame(step)
})

/* Contact buttons, one for each detail filled in */
const ways = [
  contact.whatsapp && ['WhatsApp', `https://wa.me/${contact.whatsapp}`],
  contact.phone && [contact.phone, `tel:${contact.phone.replace(/[^+\d]/g, '')}`],
  contact.email && [contact.email, `mailto:${contact.email}`],
].filter(Boolean)
for (const [label, href] of ways) {
  const a = document.createElement('a')
  a.href = href; a.textContent = label
  $('#ways').append(a)
}
$('#contact').hidden = !ways.length

contactForm($('#write'))

/* Your next can */
const [L, F, S] = ['#i-l', '#i-f', '#i-s'].map((s) => $(s))
let chart
function price() {
  const rate = rateAt(chart, +F.value, +S.value)
  $('#o-l').textContent = (+L.value).toFixed(1); $('#o-f').textContent = (F.value / 10).toFixed(1); $('#o-s').textContent = (S.value / 10).toFixed(1)
  $('#yours-rate').textContent = rupees(rate)
  count($('#yours-amount'), L.value * rate, 350)
  for (const el of [L, F, S]) el.style.setProperty('--p', `${((el.value - el.min) / (el.max - el.min)) * 100}%`)
}
function setKind(kind) {
  chart = charts[kind]
  Object.assign(F, { min: chart.fat.from, max: chart.fat.to, value: chart.start.fat })
  Object.assign(S, { min: chart.snf.from, max: chart.snf.to, value: chart.start.snf })
  $$('[data-kind]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kind === kind))
  price()
}
$$('[data-kind]').forEach((b) => b.addEventListener('click', () => setKind(b.dataset.kind)))
for (const el of [L, F, S]) el.addEventListener('input', price)
setKind('cow')

/* 3D by the pointer: the home screen leans, its tiles stand off it */
const desk = $('#window')
if (!calm && matchMedia('(hover: hover)').matches) desk.addEventListener('pointermove', (e) => {
  const r = desk.getBoundingClientRect()
  desk.style.setProperty('--my', `${((e.clientX - r.left) / r.width - 0.5) * 12}deg`)
  desk.style.setProperty('--mx', `${((e.clientY - r.top) / r.height - 0.5) * -9}deg`)
})
desk.addEventListener('pointerleave', () => { desk.style.removeProperty('--mx'); desk.style.removeProperty('--my') })

/* Header takes the colour of the ground under it; big lines fill as they rise. */
const header = $('header')
const grounds = $$('main > section, footer')
const facts = $$('.fact')
let waiting = false
function onScroll() {
  waiting = false
  const under = grounds.filter((s) => s.getBoundingClientRect().top <= 40).pop()
  if (under) header.dataset.ground = under.dataset.ground
  header.classList.toggle('clear', !calm && under?.id === 'ask')
  if (calm) return
  const d = desk.getBoundingClientRect()
  const up = Math.min(1, Math.max(0, (innerHeight * 1.05 - d.top) / (innerHeight * 0.75)))
  desk.style.setProperty('--lean', `${((1 - up) * 46).toFixed(2)}deg`)
  desk.classList.toggle('up', up > 0.82)
  const line = $('#start ol').getBoundingClientRect()
  $('#start ol').style.setProperty('--s', Math.min(1, Math.max(0, (innerHeight * 0.9 - line.top) / (innerHeight * 0.6))).toFixed(3))
  for (const f of facts) {
    const r = f.getBoundingClientRect()
    f.style.setProperty('--f', Math.min(1, Math.max(0, (innerHeight * 0.95 - r.top) / (innerHeight * 0.55))).toFixed(3))
  }
}
const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(onScroll) } }
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); onScroll()

/* The guess. Then the page plays itself up to the answer, until someone takes over. */
let first = null
let halted = () => {}
function play(to, ms, wait) {
  halted()
  let from, start = performance.now() + wait
  let stop = false
  halted = () => { stop = true }
  const halt = () => { stop = true }
  for (const t of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(t, halt, { once: true, passive: true })
  const step = (now) => {
    if (stop) return
    if (now < start) return requestAnimationFrame(step)
    from ??= scrollY
    const k = Math.min(1, (now - start) / ms)
    scrollTo({ top: from + (to - from) * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)), behavior: 'instant' })
    if (k < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
$$('[data-guess]').forEach((b) => b.addEventListener('click', () => {
  $('#ask').dataset.guess = b.dataset.guess
  $$('[data-guess]', $('.answers')).forEach((o) => o.setAttribute('aria-pressed', o === b))
  if (first) { first.pour(); play(first.top(3), 9000, 2300) } else $('#amount').scrollIntoView({ block: 'center' })
}))

const steps = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.classList.add('on'); steps.unobserve(e.target) } }, { threshold: 0.3 })
$$('#start li').forEach((li) => steps.observe(li))
new IntersectionObserver(([e], me) => {
  if (!e.isIntersecting) return
  me.disconnect()
  if (!calm) import('./yourcan.js').then((m) => m.yourCan($('#yours-can'), () => +L.value)).catch(() => {})
}, { rootMargin: '600px' }).observe($('#yours'))

if (!calm) {
  liquid(grounds.filter((s) => !['ask', 'questions'].includes(s.id)))
  new IntersectionObserver(([e], me) => {
    if (!e.isIntersecting) return
    me.disconnect()
    import('./things.js').then((m) => m.things($('#facts'))).catch(() => {})
  }, { rootMargin: '900px' }).observe($('#facts'))
}

const plain = () => root.classList.remove('motion')
if (!calm) import('./scene.js').then(({ createScene }) => {
  first = createScene($('#ask'), { pool: true, dust: '#ffdf9a', frames: ['entry-0', 'entry-1', 'entry-2', 'entry-3', 'entry-4', 'entry-5'],
    onBeat: (n) => { if (n === 3) count($('#amount'), 493.75, 900, 0) },
    beats: [ // cam: centre x, centre y, zoom. phone: the same for the squarer phone frame.
      { flat: true, frames: ['entry-0'], cam: [0.5, 0.5, 1], phone: [0.5, 0.5, 1.3] },
      { frames: ['entry-0', 'entry-1', 'entry-1'], cam: [0.36, 0.5, 1.5], phone: [0.26, 0.5, 2.2], ry: -12 },
      { frames: ['entry-2', 'entry-3', 'entry-4'], cam: [0.27, 0.66, 1.95], phone: [0.26, 0.66, 2.2], ry: -10, cards: [{ r: [0.0822, 0.6548, 0.1963, 0.7269], at: 0, on: 0, z: 70 }, { r: [0.2037, 0.6548, 0.3174, 0.7269], at: 0.33, on: 1, z: 100 }, { r: [0.3252, 0.6548, 0.4388, 0.7269], at: 0.66, on: 2, z: 130 }] },
      { frames: ['entry-4'], cam: [0.74, 0.66, 2], phone: [0.77, 0.66, 2.3], ry: -16, cards: [{ r: [0.5678, 0.6548, 0.6818, 0.7269], z: 60 }, { r: [0.6888, 0.6243, 0.9178, 0.7216], at: 0.12, z: 130, round: 0.0155 }] },
      { frames: ['entry-5'], cam: [0.5, 0.5, 1], phone: [0.5, 0.6, 1.6], ry: -8 },
    ] })
  createScene($('#payday'), { side: -1, dust: '#ffffff', frames: ['pay-0', 'pay-1', 'receipt', 'bulk-0', 'bulk-1'],
    beats: [
      { frames: ['pay-0'], cam: [0.4, 0.3, 1.25], phone: [0.37, 0.3, 1.6, 1], rx: -14, ry: -14 },
      { frames: ['pay-0', 'pay-1', 'pay-1', 'pay-1'], cam: [0.39, 0.78, 1.4], phone: [0.39, 0.78, 1.6, 1], ry: -10, cash: true, cards: [{ r: [0.0959, 0.6528, 0.6798, 0.6958], at: 0.32, on: 1, z: 50, round: 0.006 }, { r: [0.0959, 0.6958, 0.6798, 0.7388], at: 0.4, on: 1, z: 78, round: 0.006 }, { r: [0.0959, 0.7388, 0.6798, 0.7817], at: 0.48, on: 1, z: 106, round: 0.006 }, { r: [0.1017, 0.8558, 0.674, 0.9524], at: 0.62, on: 1, z: 140, round: 0.0135 }] },
      { frames: ['receipt'], cam: [0.5, 0.5, 1.22], phone: [0.5, 0.5, 1.95], ry: -11, slip: true, cards: [{ r: [0.3, 0.1171, 0.6996, 0.8823], z: 60, round: 0.0245 }, { r: [0.4913, 0.7847, 0.5838, 0.8433], at: 0.2, z: 84, round: 0.0183 }] },
      { turn: true, fan: true, frames: ['bulk-0', 'bulk-1', 'bulk-1'], cam: [0.5, 0.36, 1.15], phone: [0.33, 0.42, 1.6, 1], ry: -10 },
    ] })
  createScene($('#today'), { dust: '#9fd0ff', frames: ['dashboard', 'dash-revenue', 'dash-down', 'dash-all', 'dash-hide'],
    beats: [
      { frames: ['dashboard'], cam: [0.5, 0.5, 1], phone: [0.8, 0.25, 2.1, 1], rx: -8, ry: -14, cards: [{ r: [0.7075, 0.05, 0.8117, 0.158], z: 90, round: 0.015 }, { r: [0.82, 0.05, 0.9242, 0.158], at: 0.16, z: 130, round: 0.015 }] },
      { frames: ['dashboard'], cam: [0.746, 0.44, 2], phone: [0.746, 0.46, 2.05, 1.1], ry: -11, cards: [{ r: [0.525, 0.4053, 0.9667, 0.4507], at: 0.10, z: 50, round: 0.006 }, { r: [0.525, 0.478, 0.9667, 0.5227], at: 0.24, z: 86, round: 0.006 }, { r: [0.525, 0.55, 0.9667, 0.5953], at: 0.38, z: 122, round: 0.006 }] },
      { frames: ['dashboard', 'dashboard', 'dash-revenue'], cam: [0.746, 0.8, 1.9], phone: [0.746, 0.8, 1.95, 1.1], ry: -13, cards: [{ r: [0.5108, 0.7013, 0.981, 0.9693], z: 90, round: 0.015 }] },
      { frames: ['dash-down'], cam: [0.746, 0.42, 2], phone: [0.746, 0.44, 2.05, 1.1], ry: -10, cards: [{ r: [0.525, 0.37, 0.9667, 0.4165], at: 0.10, z: 50, round: 0.006 }, { r: [0.525, 0.423, 0.9667, 0.47], at: 0.24, z: 86, round: 0.006 }, { r: [0.525, 0.4765, 0.9667, 0.526], at: 0.38, z: 122, round: 0.006 }] },
      { frames: ['dash-all', 'dash-hide', 'dash-hide'], cam: [0.5, 0.5, 1.45], phone: [0.5, 0.5, 2.5, 0.95], ry: -12, cards: [{ r: [0.3516, 0.2823, 0.6484, 0.716], at: 0.36, on: 1, z: 80, round: 0.0172 }] },
    ] })
}).catch((e) => { console.warn('3D is off:', e); plain() })
