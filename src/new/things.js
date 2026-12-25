// Three small models beside the big yellow lines: a computer that goes on working
// when the signal drops, a pen drive taking its daily copy, and a PIN pad.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { environment } from '../hero.js'

const FONT = "'Anek Devanagari Variable', sans-serif"
const ease = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v) }
const std = (color, roughness = 0.35, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })
const box = (w, h, d, r, m) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), m)
const drawn = (w, h, paint) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}

function computer() {
  const g = new THREE.Group(), ink = std(0x0b2238, 0.3)
  g.add(box(3, 1.95, 0.16, 0.08, ink))
  const map = new THREE.TextureLoader().load('./app/dashboard-s.webp'); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.75), new THREE.MeshBasicMaterial({ map, toneMapped: false })); screen.position.z = 0.085; g.add(screen)
  const neck = box(0.4, 0.5, 0.12, 0.04, ink); neck.position.set(0, -1.15, -0.06); g.add(neck)
  const foot = box(1.3, 0.09, 0.7, 0.04, ink); foot.position.set(0, -1.4, 0.05); g.add(foot)
  const signal = new THREE.Group(); signal.position.set(1.95, 0.75, 0.1); g.add(signal)
  const arcs = [0, 0.3, 0.56, 0.82].map((r) => {
    const m = new THREE.Mesh(r ? new THREE.TorusGeometry(r, 0.065, 12, 30, Math.PI / 2) : new THREE.SphereGeometry(0.1, 20, 14), std(0x1673d1))
    if (r) m.rotation.z = Math.PI / 4
    signal.add(m); return m
  })
  return { g, move(t, on) {
    const c = (t * 0.22) % 1
    arcs.forEach((a, n) => {
      const out = ease((c - 0.35 - (3 - n) * 0.05) / 0.08), back = ease((c - 0.9 - n * 0.02) / 0.05), k = Math.max(0.001, 1 - out + back)
      a.scale.setScalar(Math.min(1, k)); a.position.y = -(1 - Math.min(1, k)) * 1.1
    })
    g.rotation.set(0.05, -0.42 + Math.sin(t * 0.7) * 0.16 + (1 - on) * 2.2, 0); g.position.x = -0.35
  } }
}
function drive() {
  const g = new THREE.Group(), lean = new THREE.Group(); g.add(lean)
  lean.add(box(1.05, 1.85, 0.42, 0.14, std(0x1673d1, 0.25)))
  const metal = std(0xd7e2ec, 0.18, 1), plug = box(0.7, 0.62, 0.28, 0.03, metal); plug.position.y = 1.2; lean.add(plug)
  for (const x of [-0.16, 0.16]) { const h = box(0.13, 0.13, 0.02, 0.01, std(0x0b2238)); h.position.set(x, 1.28, 0.145); lean.add(h) }
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.4, map: drawn(256, 256, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill() }) }))
  mark.position.set(0, -0.2, 0.216); lean.add(mark)
  const logo = new THREE.TextureLoader().load('./logo_mark.png'); logo.colorSpace = THREE.SRGBColorSpace
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshStandardMaterial({ map: logo, transparent: true, roughness: 0.4 })); face.position.set(0, -0.2, 0.222); lean.add(face)
  const page = drawn(160, 200, (c) => { c.fillStyle = '#fffef9'; c.fillRect(0, 0, 160, 200); c.fillStyle = '#1673d1'; c.fillRect(18, 22, 70, 18); c.fillStyle = '#10202e'; for (let y = 62; y < 180; y += 24) c.fillRect(18, y, 124, 7) })
  const pages = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.7), new THREE.MeshStandardMaterial({ map: page, side: THREE.DoubleSide, roughness: 0.8 })); g.add(m); return m })
  const from = new THREE.Vector3(-3.1, 0.7, -0.6), via = new THREE.Vector3(-1.2, 2.5, 0.3), to = new THREE.Vector3(), path = new THREE.QuadraticBezierCurve3(from, via, to)
  return { g, move(t, on) {
    lean.rotation.set(0.1, 0.35 + Math.sin(t * 0.8) * 0.3 + (1 - on) * -3, 0.42)
    to.set(0, 1.35, 0).applyEuler(lean.rotation)
    pages.forEach((m, n) => {
      const q = (t * 0.24 + n / pages.length) % 1, k = ease(q)
      path.getPoint(k, m.position); m.rotation.set(Math.sin(q * 6) * 0.5, q * 5, 0.42 * k)
      m.scale.setScalar(Math.max(0.001, ease(q / 0.15) * (1 - ease((q - 0.84) / 0.14))) * on)
    })
    lean.scale.setScalar(1 + 0.03 * Math.pow(Math.max(0, Math.sin(t * 0.24 * 5 * Math.PI * 2)), 6)); g.position.x = 0.5; g.position.y = -0.35
  } }
}
function pad() {
  const g = new THREE.Group()
  g.add(box(2.15, 2.75, 0.34, 0.2, std(0x0b2238, 0.3)))
  const white = std(0xffffff, 0.35), keys = {}
  '123456789 0 '.split('').forEach((d, n) => {
    if (d === ' ') return
    const key = new THREE.Group(); key.position.set((n % 3 - 1) * 0.62, 0.42 - Math.floor(n / 3) * 0.52, 0.24)
    key.add(box(0.52, 0.42, 0.2, 0.08, white))
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: drawn(128, 128, (c) => { c.fillStyle = '#0b2238'; c.font = `750 104px ${FONT}`; c.textAlign = 'center'; c.fillText(d, 64, 98) }) }))
    label.position.z = 0.102; key.add(label); g.add(key); keys[d] = key
  })
  const dots = [0, 1, 2, 3].map((n) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), std(0x3a5168)); m.position.set((n - 1.5) * 0.36, 1.02, 0.19); g.add(m); return m })
  const order = '2580', dim = new THREE.Color(0x3a5168), lit = new THREE.Color(0xffc93c), done = new THREE.Color(0x35c46b)
  return { g, move(t, on) {
    const c = (t * 0.26) % 1
    order.split('').forEach((d, n) => {
      const at = 0.12 + n * 0.12, press = ease((c - at) / 0.03) * (1 - ease((c - at - 0.04) / 0.04))
      keys[d].position.z = 0.24 - press * 0.13
      dots[n].material.color.copy(c > 0.62 && c < 0.94 ? done : c > at + 0.02 && c < 0.94 ? lit : dim)
    })
    const open = ease((c - 0.62) / 0.06) * (1 - ease((c - 0.72) / 0.1))
    g.rotation.set(-0.12, -0.45 + Math.sin(t * 0.6) * 0.2 + (1 - on) * 2.6, 0.05); g.scale.setScalar(1 + open * 0.07)
  } }
}

export function things(section) {
  const canvas = section.querySelector('canvas'), slots = [...section.querySelectorAll('.thing')]
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); renderer.toneMapping = THREE.NeutralToneMapping
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(20, 1, 50, 20000)
  scene.environment = environment(renderer, { low: '0.5,0.4,0.2', high: '1.0,0.9,0.7', ground: '0.75,0.55,0.18', side: '2.2,2.2,2.4' })
  const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(-2, 3, 4); scene.add(sun)
  const items = [computer(), drive(), pad()].map((o, n) => { const hold = new THREE.Group(); hold.add(o.g); scene.add(hold); return { ...o, hold, slot: slots[n], on: 0 } })
  let W = 1, H = 1, mx = 0, my = 0, tx = 0, ty = 0, last = 0
  // The canvas is one screen tall and stays put; the models follow their places in the text.
  const resize = () => { W = canvas.clientWidth; H = canvas.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H, false); camera.aspect = W / H; camera.position.z = H / 2 / Math.tan(Math.PI / 18); camera.updateProjectionMatrix() }
  new ResizeObserver(resize).observe(canvas); resize()
  if (matchMedia('(hover: hover)').matches) section.addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5 })
  const loop = (ms) => {
    const t = ms / 1000, dt = Math.min(0.05, t - last); last = t
    mx += (tx - mx) * (1 - Math.exp(-dt * 5)); my += (ty - my) * (1 - Math.exp(-dt * 5))
    const home = canvas.getBoundingClientRect()
    for (const o of items) {
      const r = o.slot.getBoundingClientRect(), y = r.top + r.height / 2 - home.top
      const seen = y > -r.height && y < H + r.height
      o.hold.visible = seen
      const want = y < H * 0.92 ? 1 : 0
      o.on += (want - o.on) * (1 - Math.exp(-dt * 3.2))
      if (!seen) continue
      o.hold.position.set(r.left + r.width / 2 - home.left - W / 2, H / 2 - y + Math.sin(t * 1.2 + r.top * 0) * 4, 0)
      o.hold.scale.setScalar((Math.min(r.height, r.width * 0.62) / 3.1) * (0.4 + 0.6 * o.on)); o.hold.rotation.set(my * 0.4, mx * 0.7, 0)
      o.move(t, o.on)
    }
    renderer.render(scene, camera)
  }
  new IntersectionObserver(([e]) => { last = performance.now() / 1000; renderer.setAnimationLoop(e.isIntersecting ? loop : null) }).observe(section)
}
