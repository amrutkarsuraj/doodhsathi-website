// The can beside the calculator. It grows with the litres and turns under a finger.
import * as THREE from 'three'
import { buildCan, environment } from '../hero.js'

export const night = { low: '0.01,0.05,0.12', high: '0.10,0.30,0.55', ground: '0.20,0.29,0.40', side: '3.4,2.2,0.8' }

export async function yourCan(canvas, litres) {
  const logo = new Image(); logo.src = './logo_mark.png'; await logo.decode()
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.toneMapping = THREE.NeutralToneMapping
  const scene = new THREE.Scene(); scene.environment = environment(renderer, night)
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 40); camera.position.set(0, 0.75, 7.4); camera.lookAt(0, 0, 0)
  const { can } = buildCan(logo); scene.add(can)
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix()
  }
  new ResizeObserver(resize).observe(canvas); resize()
  let turn = -0.3, speed = 0, size = 0.8, held = null, last = 0, wobble = 0, before = litres()
  canvas.addEventListener('pointerdown', (e) => { held = e.clientX; canvas.setPointerCapture(e.pointerId) })
  canvas.addEventListener('pointermove', (e) => { if (held !== null) { speed = (e.clientX - held) * 0.9; turn += (e.clientX - held) * 0.012; held = e.clientX } })
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { held = null })
  const loop = (ms) => {
    const dt = Math.min(0.05, ms / 1000 - last); last = ms / 1000
    const l = litres()
    if (l !== before) { wobble = Math.min(1, wobble + 0.3); before = l }
    wobble *= Math.exp(-dt * 2.5); speed *= Math.exp(-dt * 2.5)
    if (held === null) turn += speed * dt * 0.7
    size += (0.62 + 0.42 * Math.cbrt((l - 1) / 39) - size) * (1 - Math.exp(-dt * 6))
    can.scale.setScalar(size)
    can.position.y = -1.15 + 1.15 * size + Math.sin(last * 1.1) * 0.02
    can.rotation.set(0.02, turn + Math.sin(last * 0.5) * 0.35, Math.sin(last * 11) * 0.07 * wobble)
    renderer.render(scene, camera)
  }
  new IntersectionObserver(([e]) => { last = performance.now() / 1000; renderer.setAnimationLoop(e.isIntersecting ? loop : null) }).observe(canvas)
}
