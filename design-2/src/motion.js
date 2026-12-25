// Everything that moves apart from the two 3D scenes. When the visitor's system
// asks for less motion none of this runs and the page is simply there.
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

const $$ = (s, root = document) => [...root.querySelectorAll(s)]
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

export const rupees = (n) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// Runs a number to its new value.
const running = new WeakMap()
export function count(el, to, ms = 500, from = running.get(el)?.now ?? to) {
  cancelAnimationFrame(running.get(el)?.id)
  if (calm || from === to) {
    running.set(el, { now: to })
    el.textContent = rupees(to)
    return
  }
  const start = performance.now()
  const step = (t) => {
    const k = clamp((t - start) / ms)
    const now = k === 1 ? to : from + (to - from) * (1 - Math.pow(1 - k, 3))
    el.textContent = rupees(now)
    running.set(el, { now, id: k < 1 ? requestAnimationFrame(step) : 0 })
  }
  running.set(el, { now: from, id: requestAnimationFrame(step) })
}

// Headings arrive word by word. Called again after a change of language.
export function splitHeadings() {
  if (calm) return
  for (const h of $$('main h1, main h2, footer h2')) {
    h.innerHTML = h.textContent.trim().split(/\s+/).map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ')
  }
}

const top = document.querySelector('#top')
const stage = document.querySelector('.stage')
export const heroProgress = () => (calm ? 0 : clamp(scrollY / Math.max(1, top.offsetHeight - innerHeight)))

export function startMotion() {
  const phases = $$('.phase').map((el) => [el, el.dataset.phase.split(' ').map(Number)])
  const village = document.querySelector('.warli')
  if (calm) return village.pauseAnimations()
  document.documentElement.classList.add('motion')

  /* Seen: .on plays an element in, and it plays again on the next visit. */
  const seen = new IntersectionObserver((list) => {
    for (const e of list) {
      if (e.isIntersecting && !e.target.classList.contains('on')) {
        e.target.classList.add('on')
        $$('[data-n]', e.target).forEach((n) => setTimeout(() => count(n, +n.dataset.n, 1100, 0), 900))
      } else if (!e.isIntersecting && e.boundingClientRect.top > 0) e.target.classList.remove('on')
    }
  }, { threshold: 0.22 })
  $$('main .head, .pair, .bench > *, article, #also > h2, #also dl > div, #start li, #questions > h2, details, footer h2, .warli').forEach((el) => seen.observe(el))

  /* Scroll-linked */
  const tilted = $$('[data-tilt]')
  const cards = $$('article')
  const done = document.querySelector('#done')
  const book = document.querySelector('.book')
  const steps = document.querySelector('#start ol')
  const stepItems = $$('li', steps)
  const big = document.querySelector('#big')
  let counted = false

  function update() {
    waiting = false
    const H = innerHeight
    done.style.transform = `scaleX(${clamp(scrollY / (document.body.scrollHeight - H))})`

    const p = heroProgress()
    if (scrollY < top.offsetHeight) {
      stage.style.setProperty('--p', p.toFixed(4))
      stage.style.setProperty('--rise', clamp((p - 0.6) / 0.2).toFixed(4))
      for (const [el, [a, b, c, d]] of phases) {
        const o = Math.min(b ? clamp((p - a) / (b - a)) : 1, clamp((d - p) / (d - c)))
        el.style.opacity = o
        el.style.visibility = o < 0.02 ? 'hidden' : 'visible'
        el.style.setProperty('--shift', p < b ? 1 - o : p > c ? o - 1 : 0)
        el.classList.toggle('on', o > 0.3)
      }
      if (p > 0.82 && !counted) { counted = true; count(big, 493.75, 1300, 0) }
      if (p < 0.7) counted = false
    }

    const b = book.getBoundingClientRect()
    book.style.setProperty('--open', clamp((H * 0.98 - b.top) / (H * 0.62)).toFixed(4))

    for (const el of tilted) {
      const r = el.parentElement.getBoundingClientRect()
      if (r.bottom < -200 || r.top > H + 200) continue
      el.style.setProperty('--turn', clamp(((r.top + r.height / 2 - H / 2) / H) * 1.35, -0.35, 1).toFixed(3))
    }
    // A card shrinks back as the next one slides over it.
    cards.forEach((c, i) => {
      const next = cards[i + 1]?.getBoundingClientRect().top ?? 9e9
      const own = c.getBoundingClientRect()
      c.firstElementChild.style.setProperty('--back', clamp(1 - (next - own.top) / own.height).toFixed(4))
    })

    const s = steps.getBoundingClientRect()
    const fill = clamp((H * 0.8 - s.top) / (Math.max(s.height, H * 0.42)))
    steps.style.setProperty('--fill', fill.toFixed(4))
    stepItems.forEach((li, i) => li.classList.toggle('full', fill > (i + 0.15) / stepItems.length))
  }
  let waiting = false
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(update) } }
  addEventListener('scroll', ask, { passive: true })
  addEventListener('resize', ask)
  update()

  /* Buttons lean toward the pointer; pictures in the grid tip under it. */
  if (matchMedia('(hover: hover)').matches) {
    for (const el of $$('.button, #also dl > div')) {
      const strength = el.classList.contains('button') ? 0 : 1
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width - 0.5
        const y = (e.clientY - r.top) / r.height - 0.5
        el.style.setProperty('--mx', strength ? `${x * 14}deg` : `${x * 14}px`)
        el.style.setProperty('--my', strength ? `${y * -14}deg` : `${y * 10}px`)
      })
      el.addEventListener('pointerleave', () => { el.style.removeProperty('--mx'); el.style.removeProperty('--my') })
    }
  }
}
