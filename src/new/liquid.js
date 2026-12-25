// Where one ground meets the next, the edge is liquid: it sways on its own and
// sloshes harder the faster the page is scrolled.
export function liquid(sections) {
  const NS = 'http://www.w3.org/2000/svg', N = 22, edges = []
  for (const s of sections) {
    const svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path')
    svg.setAttribute('viewBox', '0 0 1000 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true'); svg.classList.add('edge')
    svg.append(path); s.append(svg)
    const e = { path, seen: false }
    new IntersectionObserver(([i]) => { e.seen = i.isIntersecting; if (e.seen && !running) { running = true; requestAnimationFrame(loop) } }).observe(svg)
    edges.push(e)
  }
  let running = false, energy = 0, before = scrollY, lean = 0
  function loop(ms) {
    const t = ms / 1000, moved = scrollY - before; before = scrollY
    energy += (Math.min(1, Math.abs(moved) / 45) - energy) * (Math.abs(moved) > 1 ? 0.14 : 0.025)
    lean += (Math.max(-1, Math.min(1, moved / 40)) - lean) * 0.08
    const live = edges.filter((e) => e.seen)
    live.forEach((e, n) => {
      const a = 9 + energy * 26
      const y = (i) => { const x = i / N; return 58 - lean * 16 + Math.sin(x * 7 + t * 1.3 + n) * a * 0.55 + Math.sin(x * 15 - t * 2.1) * a * 0.32 + Math.sin(x * 29 + t * 3.1) * a * 0.14 }
      let d = `M0 101V${y(0).toFixed(1)}`
      for (let i = 1; i < N; i++) { const x = (i / N) * 1000, m = ((i + 0.5) / N) * 1000; d += `Q${x.toFixed(1)} ${y(i).toFixed(1)} ${m.toFixed(1)} ${((y(i) + y(i + 1)) / 2).toFixed(1)}` }
      e.path.setAttribute('d', `${d}L1000 ${y(N).toFixed(1)}V101Z`)
    })
    if (live.length) requestAnimationFrame(loop); else running = false
  }
}
