import '@fontsource-variable/anek-devanagari/wght.css'
import './style.css'
import { charts, rateAt, lacto } from './rates.js'
import { contact, look as chosen } from './site.config.js'
import { mr } from './mr.js'
import { calm, rupees, count, splitHeadings, startMotion, heroProgress } from './motion.js'

const $ = (s, root = document) => root.querySelector(s)
const $$ = (s, root = document) => [...root.querySelectorAll(s)]

/* Six looks for the opening and the footer. */
const asked = Number(new URLSearchParams(location.search).get('look'))
const look = [1, 2, 3, 4, 5, 6].includes(asked) ? asked : chosen
document.documentElement.classList.add(`look-${look}`)
if (look === 2) await import('./look2.js')
if (look === 3) await import('./look3.js')
if (look === 4) await import('./look4.js')
if (look === 5) await import('./look5.js')
if (look === 6) await import('./look6.js')
if (import.meta.env.DEV) {
  // Only while working on the site, never in the built one.
  const bar = document.createElement('p')
  bar.style.cssText = 'position:fixed;z-index:40;left:16px;bottom:16px;display:flex;gap:4px;padding:4px;background:#fff;border-radius:12px;box-shadow:0 6px 24px #0006;font-weight:650'
  bar.innerHTML = [1, 2, 3, 4, 5, 6].map((n) => `<a href="?look=${n}" style="padding:10px 13px 6px;border-radius:9px;text-decoration:none;${n === look ? 'background:#0052ac;color:#fff' : 'color:#0b2545'}">Option ${n}</a>`).join('').replaceAll('Option ', innerWidth < 600 ? '' : 'Option ')
  document.body.append(bar)
}

/* Language. English lives in looks.html; Marathi in mr.js under the same keys. */
const en = {}
$$('[data-t]').forEach((el) => { en[el.dataset.t] = el.innerHTML })
function setLanguage(lang) {
  const words = lang === 'mr' ? mr : en
  $$('[data-t]').forEach((el) => { el.innerHTML = words[el.dataset.t] ?? en[el.dataset.t] })
  document.documentElement.lang = lang
  splitHeadings()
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
  count($('#amount'), qty * rate)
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

/* The demo plays by itself until someone takes over. */
const tour = [[45, 88], [30, 82], [41, 90], [38, 86]] // fat, SNF in tenths
let stop = calm
let turn = 0
const takeOver = () => { stop = true; $('#amount').setAttribute('aria-live', 'polite') }
for (const type of ['pointerdown', 'keydown', 'focusin']) $('.bench').addEventListener(type, takeOver)
let benchSeen = false
new IntersectionObserver(([e]) => { benchSeen = e.isIntersecting }, { threshold: 0.4 }).observe($('.bench'))
function glide(to) {
  const start = performance.now()
  const f0 = +fat.value
  const s0 = +snf.value
  const step = (t) => {
    if (stop) return
    const k = Math.min(1, (t - start) / 900)
    const e = k * k * (3 - 2 * k)
    fat.value = Math.round(f0 + (to[0] - f0) * e)
    snf.value = Math.round(s0 + (to[1] - s0) * e)
    update()
    if (k < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
const clock = setInterval(() => {
  if (stop) return clearInterval(clock)
  if (benchSeen && !document.hidden) glide(tour[turn++ % tour.length])
}, 2600)

startMotion()

/* 3D comes after the words. Without WebGL the page still reads whole. */
import('./hero.js')
  .then((m) => m.startHero($('#milk'), $('.stage'), heroProgress, look))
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
}, { rootMargin: '200px' })
near.observe($('#chart'))
