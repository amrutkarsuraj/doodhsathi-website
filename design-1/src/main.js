import '@fontsource-variable/anek-devanagari/wght.css'
import './style.css'
import { charts, rateAt, lacto } from './rates.js'
import { contact } from './site.config.js'
import { mr } from './mr.js'

const $ = (s, root = document) => root.querySelector(s)
const $$ = (s, root = document) => [...root.querySelectorAll(s)]
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

/* Language. English lives in index.html; Marathi in mr.js under the same keys. */
const en = {}
$$('[data-t]').forEach((el) => { en[el.dataset.t] = el.innerHTML })
function setLanguage(lang) {
  const words = lang === 'mr' ? mr : en
  $$('[data-t]').forEach((el) => { el.innerHTML = words[el.dataset.t] ?? en[el.dataset.t] })
  document.documentElement.lang = lang
  $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang))
  try { localStorage.setItem('lang', lang) } catch {}
}
$$('[data-lang]').forEach((b) => b.addEventListener('click', () => setLanguage(b.dataset.lang)))
let saved
try { saved = localStorage.getItem('lang') } catch {}
setLanguage(new URLSearchParams(location.search).get('lang') === 'mr' || saved === 'mr' ? 'mr' : 'en')

/* Phone menu */
const menu = $('#menu')
const links = $('#links')
const openMenu = (open) => {
  menu.setAttribute('aria-expanded', open)
  links.classList.toggle('open', open)
}
menu.addEventListener('click', () => openMenu(menu.getAttribute('aria-expanded') !== 'true'))
links.addEventListener('click', (e) => { if (e.target.closest('a')) openMenu(false) })
addEventListener('keydown', (e) => { if (e.key === 'Escape') openMenu(false) })

/* Contact buttons, one for each detail filled in */
const ways = [
  contact.whatsapp && ['WhatsApp', `https://wa.me/${contact.whatsapp}`],
  contact.phone && [contact.phone, `tel:${contact.phone.replace(/[^+\d]/g, '')}`],
  contact.email && [contact.email, `mailto:${contact.email}`],
].filter(Boolean)
for (const [label, href] of ways) {
  const a = document.createElement('a')
  a.className = 'button'
  a.href = href
  a.textContent = label
  $('#ways').append(a)
}
$('#contact').hidden = !ways.length

/* Try an entry */
const rupees = (n) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const litres = $('#litres')
const fat = $('#fat')
const snf = $('#snf')
let kind = 'cow'
let draw = null

function update() {
  const chart = charts[kind]
  const f = +fat.value
  const s = +snf.value
  const rate = rateAt(chart, f, s)
  const qty = Math.max(0, parseFloat(litres.value) || 0)
  $('#fat-out').textContent = (f / 10).toFixed(1)
  $('#snf-out').textContent = (s / 10).toFixed(1)
  $('#lacto').textContent = lacto(f, s)?.toFixed(1) ?? '–'
  $('#rate').textContent = $('#tag').textContent = rupees(rate)
  $('#amount').textContent = rupees(qty * rate)
  for (const el of [fat, snf]) el.style.setProperty('--p', `${((el.value - el.min) / (el.max - el.min)) * 100}%`)
  draw?.(chart, f, s)
}
function setKind(next) {
  kind = next
  const c = charts[kind]
  Object.assign(fat, { min: c.fat.from, max: c.fat.to, value: c.start.fat })
  Object.assign(snf, { min: c.snf.from, max: c.snf.to, value: c.start.snf })
  litres.value = c.start.litres
  $$('[data-kind]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kind === kind))
  for (const [id, r] of [['fat', c.fat], ['snf', c.snf]]) {
    $(`#${id}-range`).textContent = `${(r.from / 10).toFixed(1)} – ${(r.to / 10).toFixed(1)}`
  }
  update()
}
$$('[data-kind]').forEach((b) => b.addEventListener('click', () => setKind(b.dataset.kind)))
for (const el of [litres, fat, snf]) el.addEventListener('input', update)
setKind('cow')

/* Screens that swing to face you as they reach the middle of the window */
const tilted = $$('[data-tilt]')
let waiting = false
function tilt() {
  waiting = false
  for (const el of tilted) {
    const r = el.parentElement.getBoundingClientRect()
    if (r.bottom < -200 || r.top > innerHeight + 200) continue
    const off = (r.top + r.height / 2 - innerHeight / 2) / innerHeight
    el.style.setProperty('--turn', Math.max(-0.35, Math.min(1, off * 1.35)).toFixed(3))
  }
}
if (!calm) {
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(tilt) } }
  addEventListener('scroll', ask, { passive: true })
  addEventListener('resize', ask)
  tilt()
}

/* 3D comes after the words. Without WebGL the page still reads whole. */
import('./hero.js')
  .then((m) => m.startHero($('#milk'), $('#top')))
  .catch((e) => { console.warn('3D hero is off:', e); document.documentElement.classList.add('no-3d') })

const near = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return
  near.disconnect()
  import('./ratechart.js').then((m) => {
    draw = m.createRateChart($('#chart'), $('#tag'), (f, s) => {
      fat.value = f
      snf.value = s
      update()
    })
    update()
  }).catch((e) => { console.warn('3D chart is off:', e); $('.landscape').classList.add('off') })
}, { rootMargin: '600px' })
near.observe($('#chart'))
