import * as THREE from 'three'
import { rateAt } from './rates.js'

// The rate chart as a landscape: one bar for every fat and SNF pair.
export function createRateChart(canvas, tag, onPick) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  const scene = new THREE.Scene()
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6fa8e8, 1.5))
  const sun = new THREE.DirectionalLight(0xffffff, 2.2)
  sun.position.set(-6, 9, 5)
  scene.add(sun)

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100)
  const world = new THREE.Group()
  scene.add(world)

  const MAX = 420
  const geometry = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
  const bars = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ roughness: 0.75 }), MAX)
  bars.frustumCulled = false
  world.add(bars)
  const chosen = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0x55d416, roughness: 0.4 }))
  world.add(chosen)

  const low = new THREE.Color(0x2f86ea)
  const high = new THREE.Color(0xffd163)
  const color = new THREE.Color()
  const matrix = new THREE.Matrix4()
  let chart
  let cells = []
  let target = { x: 0, z: 0, h: 1 }
  let turn = -0.62
  let turnTo = -0.62
  let pending = 0
  let born = 0
  let sway = 1
  let from = null
  let visible = false

  const nf = () => chart.fat.to - chart.fat.from + 1
  const ns = () => chart.snf.to - chart.snf.from + 1
  const spot = (fat, snf) => ({
    x: (fat - chart.fat.from + 0.5) * (7.2 / nf()) - 3.6,
    z: 2.3 - (snf - chart.snf.from + 0.5) * (4.6 / ns()),
  })

  function build() {
    cells = []
    for (let f = chart.fat.from; f <= chart.fat.to; f++)
      for (let s = chart.snf.from; s <= chart.snf.to; s++) cells.push({ fat: f, snf: s, rate: rateAt(chart, f, s) })
    const rates = cells.map((c) => c.rate)
    const min = Math.min(...rates)
    const max = Math.max(...rates)
    const w = (7.2 / nf()) * 0.74
    const d = (4.6 / ns()) * 0.74
    cells.forEach((c, i) => {
      const t = (c.rate - min) / (max - min)
      c.h = 0.2 + t * 3.1
      const { x, z } = spot(c.fat, c.snf)
      Object.assign(c, { x, z, w, d })
      bars.setColorAt(i, color.lerpColors(low, high, t))
    })
    bars.count = cells.length
    born = 0
    stand(still ? 9 : 0)
    bars.instanceColor.needsUpdate = true
    bars.computeBoundingSphere()
    chosen.scale.set(w * 1.5, 1, d * 1.5)
  }

  // Bars rise in a wave from the cheapest corner to the dearest.
  function stand(age) {
    cells.forEach((c, i) => {
      const wait = (c.x + 3.6) * 0.11 + (2.3 - c.z) * 0.09
      const k = Math.min(1, Math.max(0, (age - wait) / 0.7))
      const rise = k === 1 ? 1 : 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.12
      matrix.makeScale(c.w, Math.max(0.02, c.h * rise), c.d).setPosition(c.x, 0, c.z)
      bars.setMatrixAt(i, matrix)
    })
    bars.instanceMatrix.needsUpdate = true
  }

  const v = new THREE.Vector3()
  function render() {
    pending = 0
    const k = still ? 1 : 0.12
    const now = performance.now() / 1000
    born ||= now
    const rising = !still && now - born < 2.4
    if (rising) stand(now - born)
    if (!still && !from) turnTo = -0.62 + Math.sin(now * 0.35) * 0.22 * sway
    turn += (turnTo - turn) * k
    world.rotation.y = turn
    chosen.position.x += (target.x - chosen.position.x) * k
    chosen.position.z += (target.z - chosen.position.z) * k
    chosen.scale.y += (target.h - chosen.scale.y) * k
    renderer.render(scene, camera)
    v.set(chosen.position.x, chosen.scale.y, chosen.position.z).applyMatrix4(world.matrixWorld).project(camera)
    const W = canvas.clientWidth
    const half = tag.offsetWidth / 2 + 4
    const px = Math.min(W - half, Math.max(half, (v.x * 0.5 + 0.5) * W))
    tag.style.transform = `translate(${px}px, ${(0.5 - v.y * 0.5) * canvas.clientHeight}px) translate(-50%, -128%)`
    const moving = Math.abs(turnTo - turn) + Math.abs(target.x - chosen.position.x) +
      Math.abs(target.z - chosen.position.z) + Math.abs(target.h - chosen.scale.y)
    if (moving > 0.002 || rising || (!still && sway)) queue()
  }
  function queue() {
    if (!pending && visible) pending = requestAnimationFrame(render)
  }

  function resize() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const reach = Math.max(1, 1.42 / camera.aspect)
    camera.position.set(0, 8.5 * reach, 13.1 * reach)
    camera.lookAt(0, 0.75, 0)
    camera.updateProjectionMatrix()
    queue()
  }
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible) { cancelAnimationFrame(pending); pending = 0 } queue() }).observe(canvas)

  // Drag to turn, tap a bar to try that reading.
  canvas.addEventListener('pointerdown', (e) => { sway = 0;  from = { x: e.clientX, y: e.clientY, turn: turnTo } })
  addEventListener('pointermove', (e) => {
    if (!from) return
    turnTo = Math.max(-1.35, Math.min(0.5, from.turn + (e.clientX - from.x) * 0.006))
    queue()
  })
  addEventListener('pointercancel', () => { from = null })
  const ray = new THREE.Raycaster()
  addEventListener('pointerup', (e) => {
    if (!from) return
    const moved = Math.hypot(e.clientX - from.x, e.clientY - from.y)
    from = null
    if (moved > 6) return
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera)
    const cell = cells[ray.intersectObject(bars)[0]?.instanceId]
    if (cell) onPick(cell.fat, cell.snf)
  })

  return (nextChart, fat, snf) => {
    if (nextChart !== chart) { chart = nextChart; build() }
    const cell = cells.find((c) => c.fat === fat && c.snf === snf)
    target = { ...spot(fat, snf), h: cell.h + 0.45 }
    queue()
  }
}
