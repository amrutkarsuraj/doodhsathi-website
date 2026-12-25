import * as THREE from 'three'

// A steel milk can standing in a pool of milk. Scrolling lifts it, takes the lid
// off and pours. Drops fall, and a tap on the milk adds a ripple of its own.

const RIPPLES = 10

const rippleGLSL = /* glsl */ `
  uniform float uTime;
  uniform float uNear;
  uniform vec4 uRipples[${RIPPLES}]; // x, z, start time, strength
  float height(vec2 p) {
    float h = 0.012 * sin(p.x * 1.3 + uTime * 0.8) + 0.010 * sin(p.y * 1.7 - uTime * 0.6 + p.x * 0.5);
    for (int i = 0; i < ${RIPPLES}; i++) {
      vec4 r = uRipples[i];
      float age = uTime - r.z;
      if (r.w <= 0.0 || age < 0.0 || age > 6.0) continue;
      float d = distance(p, r.xy) - age * 1.05;
      float ring = exp(-d * d * 7.0) * cos(d * 11.0);
      h += r.w * ring * exp(-age * 0.75);
    }
    return h;
  }`

// What the steel reflects and how the milk is shaded, for each look.
const LOOKS = {
  1: { low: '0.10,0.035,0.02', high: '0.42,0.17,0.09', ground: '1.0,0.96,0.92', side: '2.2,1.9,1.6', dip: '0.95,0.90,0.86', contact: '0.80,0.70,0.64', shade: '0.94,0.88,0.83', x: 0.235 },
  2: { low: '0.07,0.15,0.04', high: '0.42,0.52,0.58', ground: '0.95,1.0,0.95', side: '1.7,2.0,1.6', dip: '0.80,0.88,0.88', contact: '0.55,0.66,0.60', shade: '0.80,0.88,0.86', x: 0.335 },
  3: { low: '0.05,0.07,0.17', high: '0.24,0.33,0.58', ground: '1.0,0.97,0.94', side: '2.2,1.5,0.7', dip: '0.86,0.87,0.92', contact: '0.62,0.64,0.74', shade: '0.84,0.85,0.91', x: 0.335 },
  5: { low: '0.01,0.06,0.20', high: '0.10,0.32,0.72', ground: '0.96,0.98,1.0', side: '1.4,1.9,2.6', dip: '0.80,0.87,0.96', contact: '0.52,0.62,0.78', shade: '0.80,0.86,0.95', x: 0 },
  6: { low: '0.04,0.12,0.12', high: '0.20,0.42,0.40', ground: '0.98,1.0,0.97', side: '1.9,2.2,1.9', dip: '0.84,0.89,0.88', contact: '0.58,0.66,0.65', shade: '0.82,0.88,0.87', x: 0.335 },
  4: { low: '0.30,0.31,0.36', high: '0.80,0.80,0.80', ground: '1.0,0.98,0.94', side: '1.4,1.6,2.2', dip: '0.88,0.89,0.92', contact: '0.62,0.65,0.74', shade: '0.86,0.88,0.92', x: 0.335 },
}

export function environment(renderer, tint) {
  const scene = new THREE.Scene()
  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(10, 48, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: /* glsl */ `
        varying vec3 d;
        void main(){
          vec3 n = normalize(d);
          float az = atan(n.x, n.z);
          vec3 c = mix(vec3(${tint.low}), vec3(${tint.high}), smoothstep(-0.1,0.9,n.y));
          c = mix(vec3(${tint.ground}), c, smoothstep(-0.28,0.02,n.y));
          float band = smoothstep(-0.05,0.1,n.y) * (1.0 - smoothstep(0.75,0.95,n.y));
          c += 5.5 * band * (1.0 - smoothstep(0.16,0.30,abs(az + 0.95)));
          c += 1.8 * band * (1.0 - smoothstep(0.05,0.12,abs(az - 0.35)));
          c += vec3(${tint.side}) * band * (1.0 - smoothstep(0.10,0.25,abs(az - 1.75)));
          c += 2.0 * smoothstep(0.9,0.98,n.y);
          gl_FragColor = vec4(c,1.);
        }`,
    }),
  ))
  const pmrem = new THREE.PMREMGenerator(renderer)
  const texture = pmrem.fromScene(scene, 0.015).texture
  pmrem.dispose()
  return texture
}

export function buildCan(logo) {
  const can = new THREE.Group()
  const steel = new THREE.MeshStandardMaterial({ color: 0xf2f5f8, metalness: 1, roughness: 0.16, side: THREE.DoubleSide })
  const brushed = new THREE.MeshStandardMaterial({ color: 0xc9d4e0, metalness: 1, roughness: 0.36 })
  const lathe = (points, material) =>
    new THREE.Mesh(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 96), material)

  // Body, with the two pressed hoops and the shoulder of a real can.
  const shoulder = []
  for (let i = 0; i <= 14; i++) {
    const t = i / 14
    const s = t * t * (3 - 2 * t)
    shoulder.push([0.86 - 0.40 * s, 1.52 + 0.46 * t])
  }
  can.add(lathe([
    [0, 0], [0.80, 0], [0.86, 0.03], [0.88, 0.08], [0.86, 0.13], [0.86, 0.30],
    [0.885, 0.32], [0.895, 0.35], [0.885, 0.38], [0.86, 0.40],
    [0.86, 1.36], [0.885, 1.38], [0.895, 1.41], [0.885, 1.44], [0.86, 1.46],
    ...shoulder, [0.45, 2.12], [0.47, 2.17], [0.56, 2.25], [0.585, 2.27], [0.575, 2.30], [0.53, 2.29],
  ], steel))

  // Lid, on its own so it can come off.
  const lid = new THREE.Group()
  can.add(lid)
  lid.add(lathe([
    [0.50, 2.24], [0.53, 2.31], [0.53, 2.37], [0.50, 2.40], [0.36, 2.44], [0.32, 2.47], [0.30, 2.52], [0.24, 2.55], [0, 2.56],
  ], brushed))
  const grip = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 14, 40, Math.PI), brushed)
  grip.position.y = 2.54
  lid.add(grip)

  // Milk inside, seen once the lid is off.
  const inside = new THREE.Mesh(new THREE.CircleGeometry(0.455, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }))
  inside.position.y = 2.1
  can.add(inside)

  // Two carrying handles.
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      [0.44, 1.90], [0.66, 2.00], [0.92, 1.92], [1.03, 1.68], [0.98, 1.42], [0.84, 1.33],
    ].map(([x, y]) => new THREE.Vector3(x * side, y, 0)))
    can.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.042, 14), brushed))
  }

  // Enamel plate carrying the logo, wrapped round the front.
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  g.fillStyle = '#fff'
  g.beginPath()
  g.roundRect(6, 6, 500, 500, 90)
  g.fill()
  g.drawImage(logo, 66, 62, 380, 380)
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const arc = 0.86
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.868, 0.868, 0.74, 40, 1, true, -arc / 2, arc),
    new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.35, envMapIntensity: 0.75 }),
  )
  plate.position.y = 0.89
  can.add(plate)

  // Everything hangs from the middle of the can, so it tips about its own weight.
  can.position.y = -MIDDLE
  const pivot = new THREE.Group()
  pivot.add(can)
  return { can: pivot, lid }
}

const MIDDLE = 1.15
export const RINGS = 30
export const SIDES = 14

// The falling milk: a tube whose rings are moved every frame.
export function buildStream(material) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RINGS * SIDES * 3), 3))
  const index = []
  for (let i = 0; i < RINGS - 1; i++)
    for (let j = 0; j < SIDES; j++) {
      const a = i * SIDES + j
      const b = i * SIDES + ((j + 1) % SIDES)
      index.push(a, b, a + SIDES, b, b + SIDES, a + SIDES)
    }
  g.setIndex(index)
  const mesh = new THREE.Mesh(g, material)
  mesh.frustumCulled = false
  return mesh
}

const span = (p, a, b) => {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function dropGeometry() {
  const points = []
  for (let i = 0; i <= 32; i++) {
    const t = (i / 32) * Math.PI
    points.push(new THREE.Vector2(0.105 * Math.sin(t) * Math.pow(Math.sin(t / 2), 1.6), -0.15 * Math.cos(t) * -1))
  }
  return new THREE.LatheGeometry(points, 32)
}

export async function startHero(canvas, stage, progress, look = 1) {
  const tint = LOOKS[look] ?? LOOKS[1]
  let narrow = stage.clientWidth < 860
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.toneMapping = THREE.NeutralToneMapping

  const logo = new Image()
  logo.src = './logo_mark.png'
  await logo.decode()

  const scene = new THREE.Scene()
  scene.environment = environment(renderer, tint)
  const key = new THREE.DirectionalLight(0xffffff, 1.6)
  key.position.set(-4, 6, 4)
  scene.add(key)

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80)
  const { can, lid } = buildCan(logo)
  scene.add(can)

  // Milk
  const uniforms = {
    uTime: { value: 0 },
    uNear: { value: 1 },
    uRipples: { value: Array.from({ length: RIPPLES }, () => new THREE.Vector4(0, 0, -99, 0)) },
  }
  const milk = new THREE.Mesh(
    new THREE.PlaneGeometry(44, 44, 200, 200).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      vertexShader: rippleGLSL + /* glsl */ `
        varying vec3 vPos;
        void main(){
          vec4 w = modelMatrix * vec4(position, 1.);
          w.y += height(w.xz);
          vPos = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: rippleGLSL + /* glsl */ `
        varying vec3 vPos;
        void main(){
          float e = 0.02;
          float h = height(vPos.xz);
          vec3 n = normalize(vec3(h - height(vPos.xz + vec2(e,0.)), e, h - height(vPos.xz + vec2(0.,e))));
          vec3 v = normalize(cameraPosition - vPos);
          vec3 l = normalize(vec3(-0.65, 0.55, 0.35));
          float light = dot(n, l) / l.y;
          vec3 c = mix(vec3(${tint.dip}), vec3(1.0), smoothstep(0.25, 1.04, light));
          c += 0.6 * pow(max(dot(reflect(-l, n), v), 0.), 60.);
          // The can's soft shadow and the dark line where steel meets milk.
          float r = length(vPos.xz);
          c *= mix(vec3(${tint.contact}), vec3(1.), smoothstep(0.84, 1.25, r) * uNear + 1. - uNear);
          vec2 s = vec2(vPos.x * 0.85 + vPos.z * 0.5, vPos.z * 0.85 - vPos.x * 0.5);
          float shade = (1. - smoothstep(0.2, 1.0, abs(s.y))) * smoothstep(0., .6, s.x) * (1. - smoothstep(0.8, 3.6, s.x));
          c = mix(c, vec3(${tint.shade}), 0.55 * shade * uNear);
          float d = distance(vPos.xz, cameraPosition.xz);
          gl_FragColor = vec4(min(c, 1.), 1. - smoothstep(9., 24., d));
        }`,
    }),
  )
  scene.add(milk)

  let next = 0
  const ripple = (x, z, strength) => {
    uniforms.uRipples.value[next].set(x, z, uniforms.uTime.value, strength)
    next = (next + 1) % RIPPLES
  }

  // Falling drops
  const white = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.16, clearcoat: 1, envMapIntensity: 0.9 })
  white.side = THREE.DoubleSide
  const stream = buildStream(white)
  scene.add(stream)
  let landing = 0
  const drops = Array.from({ length: 6 }, (_, i) => {
    const mesh = new THREE.Mesh(dropGeometry(), white)
    scene.add(mesh)
    return { mesh, y: 1 + i * 1.1, x: 0, z: 0, v: 0, wait: 0, size: 1 }
  })
  const place = (d) => {
    const angle = Math.random() * Math.PI * 2
    const radius = 1.5 + Math.random() * 1.7
    d.x = Math.cos(angle) * radius
    if (!narrow && d.x < -1.8) d.x = -d.x // keep clear of the words
    d.z = Math.sin(angle) * radius * 0.9
    d.size = 0.75 + Math.random() * 0.7
    d.v = 0
  }
  drops.forEach(place)

  // The small beads each landing throws up
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.032, 14, 10), white, 56)
  beads.frustumCulled = false
  const bead = Array.from({ length: 56 }, () => ({ p: new THREE.Vector3(0, -9, 0), v: new THREE.Vector3(), s: 1 }))
  let b = 0
  scene.add(beads)
  const splash = (x, z, power) => {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + Math.random() * 0.4
      const o = bead[b]
      b = (b + 1) % bead.length
      const out = (0.35 + Math.random() * 0.35) * power
      o.p.set(x, 0.02, z)
      o.v.set(Math.cos(a) * out, (1.3 + Math.random() * 0.9) * power, Math.sin(a) * out)
      o.s = 0.5 + Math.random() * 0.8
    }
  }

  const pointer = { x: 0, y: 0 }
  const eased = { x: 0, y: 0 }

  function resize() {
    const w = stage.clientWidth
    const h = stage.clientHeight
    narrow = w < 860
    renderer.setPixelRatio(Math.min(devicePixelRatio, narrow ? 1.75 : 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.setViewOffset(w, h, narrow ? 0 : -w * tint.x, narrow ? -h * 0.235 : -h * 0.27, w, h)
    camera.updateProjectionMatrix()
  }

  let shown = 0
  const lip = new THREE.Vector3()
  const hit = new THREE.Vector3()
  const matrix = new THREE.Matrix4()
  function frame(dt, t) {
    uniforms.uTime.value = t
    // Scrolling is eased, so a mouse wheel's steps never show.
    const goal = progress()
    shown = still ? goal : shown + (goal - shown) * Math.min(1, dt * 7)
    const p = shown
    eased.x += (pointer.x - eased.x) * Math.min(1, dt * 4)
    eased.y += (pointer.y - eased.y) * Math.min(1, dt * 4)

    const up = span(p, 0.14, 0.32)
    const tip = span(p, 0.24, 0.42)
    const enter = still ? 1 : 1 - Math.pow(1 - Math.min(1, t / 1.5), 3)

    camera.position.set(eased.x * 0.5, 1.15 + eased.y * 0.25 + up * 0.55, (narrow ? 10.4 : 9.8) + up * (narrow ? 2.4 : 1.2))
    camera.lookAt(0, 1.15 + up * 0.35, 0)
    camera.updateMatrixWorld()
    // Tell the page where the horizon is, so the painted wall stands on it.
    hit.set(0, camera.position.y, -400).project(camera)
    stage.style.setProperty('--hz', `${((0.5 - hit.y * 0.5) * stage.clientHeight).toFixed(1)}px`)

    uniforms.uNear.value = (1 - up) * enter
    const tilt = tip * 1.92
    can.rotation.set(Math.sin(t * 0.7) * 0.012, (-0.22 + eased.x * 0.35 + (1 - enter) * 3.4) * (1 - tip) + 0.25 * tip, tilt + Math.sin(t * 0.55) * 0.016)
    can.position.set(up * (narrow ? 0.35 : 0.5), MIDDLE - 0.09 + up * 1.25 + Math.sin(t * 0.9) * 0.018 - (1 - enter) * 3, 0)

    // The lid pops, spins away to the right and stays out of the pour.
    const off = span(p, 0.15, 0.27)
    lid.position.set(off * 1.5, off * 1.0 - off * off * 0.2, off * -0.5)
    lid.rotation.set(off * 0.6, off * 3, off * -0.7)
    lid.scale.setScalar(Math.max(0.001, 1 - span(p, 0.24, 0.33)))

    // Milk leaves the lower lip once the can is well past level.
    const flow = span(tilt, 1.45, 1.9)
    stream.visible = flow > 0.01
    if (stream.visible) {
      lip.set(-0.5, 2.27 - MIDDLE, 0).applyEuler(can.rotation).add(can.position)
      const drop = lip.y + 0.04
      const reach = 0.42
      const pos = stream.geometry.attributes.position
      for (let i = 0; i < RINGS; i++) {
        const u = (i / (RINGS - 1)) * flow
        const x = lip.x + 0.12 - (reach + 0.12) * Math.sqrt(u) * 0.9
        const y = lip.y + 0.05 - drop * u * u - 0.05 * u
        const wide = (0.2 - 0.1 * u + 0.014 * Math.sin(u * 16 - t * 13)) * (0.45 + 0.55 * flow)
        for (let j = 0; j < SIDES; j++) {
          const a = (j / SIDES) * Math.PI * 2
          pos.setXYZ(i * SIDES + j, x + Math.cos(a) * wide * 0.62, y + Math.cos(a) * wide * 0.3 * (1 - u), lip.z + Math.sin(a) * wide)
        }
      }
      pos.needsUpdate = true
      stream.geometry.computeVertexNormals()
      landing -= dt
      if (flow > 0.9 && landing < 0) {
        landing = 0.24
        const x = lip.x - reach
        ripple(x, lip.z, 0.085)
        splash(x, lip.z, 0.95)
      }
    }

    for (const d of drops) {
      if (d.wait > 0) d.wait -= dt
      else {
        d.v += 4.4 * dt
        d.y -= d.v * dt
        if (d.y < 0) {
          ripple(d.x, d.z, 0.075 * d.size)
          splash(d.x, d.z, 0.8 * d.size)
          place(d)
          d.y = narrow ? 2.1 : 5
          d.wait = Math.random() * 2.2
        }
      }
      d.mesh.position.set(d.x, d.y, d.z)
      const grow = d.size * Math.min(1, d.v * 1.6) // swells as it starts to fall
      d.mesh.scale.set(grow, grow * (1 + d.v * 0.07), grow)
    }

    bead.forEach((o, i) => {
      o.v.y -= 5.5 * dt
      o.p.addScaledVector(o.v, dt)
      if (o.p.y < -0.05) o.p.y = -9
      matrix.makeScale(o.s, o.s, o.s).setPosition(o.p)
      beads.setMatrixAt(i, matrix)
    })
    beads.instanceMatrix.needsUpdate = true
    renderer.render(scene, camera)
  }

  resize()
  if (narrow) drops.forEach((d, i) => { d.y = 2.1; d.wait = i * 0.5 })

  if (still) {
    // One composed frame: a few rings part-way out, drops in the air.
    ripple(-1.5, 1.1, 0.07)
    ripple(1.9, 0.6, 0.07)
    frame(0, 1.1)
    new ResizeObserver(() => { resize(); frame(0, 1.1) }).observe(stage)
    return
  }

  new ResizeObserver(resize).observe(stage)
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return
    pointer.x = (e.clientX / innerWidth) * 2 - 1
    pointer.y = (e.clientY / innerHeight) * 2 - 1
  }, { passive: true })

  const ray = new THREE.Raycaster()
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  stage.addEventListener('click', (e) => {
    if (e.target.closest('a,button')) return
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera)
    if (ray.ray.intersectPlane(ground, hit) && hit.length() < 14) {
      ripple(hit.x, hit.z, 0.13)
      splash(hit.x, hit.z, 1.25)
    }
  })

  let last = 0
  let time = 0
  const loop = (now) => {
    const dt = Math.min(0.04, (now - last) / 1000)
    last = now
    time += dt
    frame(dt, time)
  }
  new IntersectionObserver(([e]) => {
    last = performance.now()
    renderer.setAnimationLoop(e.isIntersecting ? loop : null)
  }).observe(stage)
}
