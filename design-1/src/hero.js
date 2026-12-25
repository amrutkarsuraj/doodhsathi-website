import * as THREE from 'three'

// A steel milk can standing in a pool of milk. Drops fall, the pool ripples,
// and a tap anywhere on the milk adds a ripple of its own.

const RIPPLES = 10

const rippleGLSL = /* glsl */ `
  uniform float uTime;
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

function environment(renderer) {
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
          vec3 c = mix(vec3(0.02,0.09,0.27), vec3(0.10,0.32,0.74), smoothstep(-0.1,0.9,n.y));
          c = mix(vec3(0.85,0.92,1.0), c, smoothstep(-0.28,0.02,n.y));
          float band = smoothstep(-0.05,0.1,n.y) * (1.0 - smoothstep(0.75,0.95,n.y));
          c += 5.5 * band * (1.0 - smoothstep(0.16,0.30,abs(az + 0.95)));
          c += 1.8 * band * (1.0 - smoothstep(0.05,0.12,abs(az - 0.35)));
          c += vec3(1.5,1.9,2.2) * band * (1.0 - smoothstep(0.10,0.25,abs(az - 1.75)));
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

function buildCan(logo) {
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

  // Lid.
  can.add(lathe([
    [0.50, 2.24], [0.53, 2.31], [0.53, 2.37], [0.50, 2.40], [0.36, 2.44], [0.32, 2.47], [0.30, 2.52], [0.24, 2.55], [0, 2.56],
  ], brushed))
  const grip = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 14, 40, Math.PI), brushed)
  grip.position.y = 2.54
  can.add(grip)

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
  return can
}

function dropGeometry() {
  const points = []
  for (let i = 0; i <= 32; i++) {
    const t = (i / 32) * Math.PI
    points.push(new THREE.Vector2(0.105 * Math.sin(t) * Math.pow(Math.sin(t / 2), 1.6), -0.15 * Math.cos(t) * -1))
  }
  return new THREE.LatheGeometry(points, 32)
}

export async function startHero(canvas, stage) {
  let narrow = stage.clientWidth < 860
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.toneMapping = THREE.NeutralToneMapping

  const logo = new Image()
  logo.src = './logo_mark.png'
  await logo.decode()

  const scene = new THREE.Scene()
  scene.environment = environment(renderer)
  const key = new THREE.DirectionalLight(0xffffff, 1.6)
  key.position.set(-4, 6, 4)
  scene.add(key)

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80)
  const can = buildCan(logo)
  scene.add(can)

  // Milk
  const uniforms = {
    uTime: { value: 0 },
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
          vec3 c = mix(vec3(0.60,0.77,0.95), vec3(1.0), smoothstep(0.25, 1.04, light));
          c += 0.6 * pow(max(dot(reflect(-l, n), v), 0.), 60.);
          // The can's soft shadow and the dark line where steel meets milk.
          float r = length(vPos.xz);
          c *= mix(vec3(0.42,0.60,0.86), vec3(1.), smoothstep(0.84, 1.25, r));
          vec2 s = vec2(vPos.x * 0.85 + vPos.z * 0.5, vPos.z * 0.85 - vPos.x * 0.5);
          float shade = (1. - smoothstep(0.2, 1.0, abs(s.y))) * smoothstep(0., .6, s.x) * (1. - smoothstep(0.8, 3.6, s.x));
          c = mix(c, vec3(0.62,0.78,0.95), 0.55 * shade);
          float d = distance(vPos.xz, cameraPosition.xz);
          gl_FragColor = vec4(min(c, 1.), 1. - smoothstep(8., 19., d));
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
    camera.setViewOffset(w, h, narrow ? 0 : -w * 0.235, narrow ? -h * 0.235 : -h * 0.05, w, h)
    camera.updateProjectionMatrix()
  }

  const matrix = new THREE.Matrix4()
  function frame(dt, t) {
    uniforms.uTime.value = t
    const p = Math.min(1, Math.max(0, scrollY / stage.clientHeight))
    eased.x += (pointer.x - eased.x) * Math.min(1, dt * 4)
    eased.y += (pointer.y - eased.y) * Math.min(1, dt * 4)

    const reach = narrow ? 10.4 : 7.4
    camera.position.set(eased.x * 0.5, 1.15 + eased.y * 0.25 + p * 2.6, reach - p * 1.6)
    camera.lookAt(0, 1.15 - p * 0.9, 0)
    can.rotation.set(Math.sin(t * 0.7) * 0.012, -0.22 + eased.x * 0.35 + p * 1.6, Math.sin(t * 0.55) * 0.016)
    can.position.y = -0.09 + Math.sin(t * 0.9) * 0.018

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
  const hit = new THREE.Vector3()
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
