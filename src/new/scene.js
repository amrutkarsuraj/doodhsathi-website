// A real app screen as one sheet in 3D. It can lie flat and ripple like milk,
// stand up, zoom into its own picture and lift one card off itself.
// One unit is one CSS pixel at z = 0, so poses are given in page measures.
import * as THREE from 'three'
import { buildCan, buildStream, environment, RINGS as LOOPS, SIDES } from '../hero.js'
import { paper, receipt, small as slip, farmers } from './paper.js'
import { night } from './yourcan.js'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v) }
const lerp = (a, b, k) => a + (b - a) * k
const RINGS = 10
const TAIL = 0.72 // how long the last beat holds
const SHAPE = 1.6 // width / height of every picture

const vertexShader = /* glsl */ `
  uniform float uWet, uTime; uniform vec2 uSize; uniform vec4 uRing[${RINGS}];
  varying vec2 vUv; varying float vWave;
  #include <common>
  float ring(vec2 p, vec4 r) {
    float age = uTime - r.z; if (age < 0. || age > 5.) return 0.;
    float d = distance(p, r.xy), front = age * 260.;
    return sin((d - front) * .062) * smoothstep(front + 12., front - 60., d) * exp(-d * .0045 - age * .95) * r.w;
  }
  void main() {
    vUv = uv; vec2 p = (uv - .5) * uSize; float h = 0.;
    for (int i = 0; i < ${RINGS}; i++) h += ring(p, uRing[i]);
    vWave = h * uWet;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position + vec3(0., 0., vWave * 20.), 1.);
  }`
const fragmentShader = /* glsl */ `
  uniform sampler2D uA, uB; uniform float uMix, uWet, uTime, uRound, uFade; uniform vec2 uSize; uniform vec4 uCam; uniform vec4 uRing[${RINGS}];
  varying vec2 vUv; varying float vWave;
  void main() {
    vec2 p = (vUv - .5) * uSize, push = vec2(0.); float light = 0.;
    if (uWet > .01) for (int i = 0; i < ${RINGS}; i++) {
      vec4 r = uRing[i]; float age = uTime - r.z; if (age < 0. || age > 5.) continue;
      vec2 v = p - r.xy; float d = length(v) + .001, front = age * 260.;
      float w = cos((d - front) * .062) * smoothstep(front + 12., front - 60., d) * exp(-d * .0045 - age * .95) * r.w;
      push += v / d * w; light += w * dot(v / d, vec2(-.5, .86));
    }
    push *= uWet; light *= uWet;
    vec2 q = vUv - .5 + push * 26. / uSize;
    vec2 at = vec2(uCam.x + q.x * uCam.z, 1. - (uCam.y - q.y * uCam.w));
    vec3 c = mix(texture2D(uA, at).rgb, texture2D(uB, at).rgb, uMix);
    c = mix(c, vec3(.975, .985, .99), uWet * .3) + light * .3;
    vec2 e = abs(p) - uSize * .5 + uRound; float d = length(max(e, 0.)) + min(max(e.x, e.y), 0.) - uRound;
    float a = 1. - smoothstep(-fwidth(d) * 1.2, 0., d);
    gl_FragColor = vec4(c, a * uFade);
  }`
const shadowShader = /* glsl */ `
  uniform vec2 uSize; uniform float uSoft, uFade; varying vec2 vUv;
  void main() {
    vec2 p = (vUv - .5) * (uSize + uSoft * 2.); vec2 e = abs(p) - uSize * .5 + uSoft;
    float d = length(max(e, 0.)) + min(max(e.x, e.y), 0.) - uSoft;
    float k = 1. - smoothstep(-uSoft, uSoft, d); gl_FragColor = vec4(.0, .07, .16, k * k * uFade);
  }`

export function createScene(section, { frames, beats, side = 1, pool = false, dust, onBeat }) {
  const stage = section.querySelector('.stage')
  const canvas = section.querySelector('canvas')
  const captions = [...section.querySelectorAll('.beat')]
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, 50, 9000)
  scene.add(new THREE.HemisphereLight(0xffffff, 0x7fa8d8, pool ? 1.1 : 2.6))
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-1, 2, 2); scene.add(sun)
  const group = new THREE.Group(); scene.add(group)

  /* Pictures come in order; until one is here the last one stays. */
  const small = innerWidth < 860
  const loader = new THREE.TextureLoader()
  const blank = new THREE.DataTexture(new Uint8Array([240, 246, 250, 255]), 1, 1); blank.needsUpdate = true
  const pictures = {}
  const load = (n) => new Promise((done) => loader.load(`./app/${n}.webp`, (t) => {
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
    pictures[n] = t; renderer.initTexture(t); done()
  }, undefined, done))
  ;(async () => { for (const n of frames) await load(n) })()

  const rings = Array.from({ length: RINGS }, () => new THREE.Vector4(0, 0, -99, 0))
  const sheet = (rings) => new THREE.ShaderMaterial({ vertexShader, fragmentShader, transparent: true, uniforms: {
    uA: { value: blank }, uB: { value: blank }, uMix: { value: 0 }, uWet: { value: 0 }, uTime: { value: 0 }, uRound: { value: 16 }, uFade: { value: 1 },
    uSize: { value: new THREE.Vector2(1, 1) }, uCam: { value: new THREE.Vector4(0.5, 0.5, 1, 1) }, uRing: { value: rings } } })
  const shade = (soft) => new THREE.ShaderMaterial({ fragmentShader: shadowShader, vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', transparent: true, depthWrite: false,
    uniforms: { uSize: { value: new THREE.Vector2(1, 1) }, uSoft: { value: soft }, uFade: { value: 0.4 } } })
  const main = new THREE.Mesh(new THREE.BufferGeometry(), sheet(rings))
  const under = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shade(70))
  // Pieces of the screen that come off it, each with its own shadow.
  const cards = Array.from({ length: 5 }, (_, n) => {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sheet(rings)), shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shade(26))
    shadow.renderOrder = 2 + n * 0.1; card.renderOrder = 2.05 + n * 0.1
    return { card, shadow }
  })
  // The window has a thickness, seen when it turns.
  const edge = new THREE.ShaderMaterial({ transparent: true, depthTest: false, uniforms: { uSize: main.material.uniforms.uSize, uTint: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec2 uSize; varying vec2 vUv; void main(){ vec2 e=abs((vUv-.5)*uSize)-uSize*.5+16.; float d=length(max(e,0.))+min(max(e.x,e.y),0.)-16.; gl_FragColor=vec4(.56,.68,.80,1.-smoothstep(-fwidth(d)*1.2,0.,d)); }' })
  const slab = Array.from({ length: 9 }, (_, n) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), edge); m.renderOrder = 0.5 + n * 0.01; m.position.z = -18 + n * 2; return m })
  under.renderOrder = 0; main.renderOrder = 1
  for (const m of [main, under, ...slab, ...cards.flatMap((c) => [c.card, c.shadow])]) { m.frustumCulled = false; m.material.depthTest = false; group.add(m) }
  main.geometry = new THREE.PlaneGeometry(1, 1, pool ? 110 : 1, pool ? 70 : 1)
  // Sizes go into the geometry's scale; waves are in pixels, so scale z stays 1.

  /* Dust in the lamplight, at every depth */
  const COUNT = innerWidth < 860 ? 45 : 90
  const spots = new Float32Array(COUNT * 3), seeds = new Float32Array(COUNT)
  for (let n = 0; n < COUNT; n++) { spots[n * 3] = Math.random() - 0.5; spots[n * 3 + 1] = Math.random() - 0.5; spots[n * 3 + 2] = Math.random(); seeds[n] = Math.random() }
  const dustShape = new THREE.BufferGeometry()
  dustShape.setAttribute('position', new THREE.BufferAttribute(spots, 3)); dustShape.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
  const motes = new THREE.Points(dustShape, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uBox: { value: new THREE.Vector2() }, uPix: { value: 1 }, uUp: { value: 0 }, uColor: { value: new THREE.Color(dust).convertLinearToSRGB() } },
    vertexShader: /* glsl */ `attribute float aSeed; uniform float uTime, uPix, uUp; uniform vec2 uBox; varying float vA;
      void main(){ vec3 p = position; p.y = fract(p.y + .5 + uTime * (.006 + aSeed * .012) + uUp * (.05 + p.z * .16)) - .5; p.x += sin(uTime * .3 + aSeed * 40.) * .012;
        vA = (.25 + .75 * abs(sin(uTime * (.4 + aSeed) + aSeed * 20.))) * smoothstep(.5, .4, abs(p.y));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x * uBox.x * 1.5, p.y * uBox.y * 1.4, -600. + p.z * 900., 1.);
        gl_PointSize = uPix * (2. + aSeed * aSeed * 7.) * (1. + p.z); }`,
    fragmentShader: 'uniform vec3 uColor; varying float vA; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(uColor, vA * .75 * smoothstep(.5, .05, d)); }' }))
  motes.frustumCulled = false; motes.renderOrder = -1; scene.add(motes)

  /* A moon behind the can, then the sun */
  const disc = (sun) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uA: { value: 1 }, uTime: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float uA, uTime; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
        void main(){ vec2 p = (vUv - .5) * 2.; float d = length(p), R = .42, disc = smoothstep(R, R - .008, d);
          ${sun
            ? 'vec3 c = mix(vec3(1.,.93,.70), vec3(1.,.74,.36), smoothstep(.0, R, d)); float halo = pow(max(0., 1. - d), 2.2) * (.75 + .06 * sin(uTime)); vec3 g = vec3(1.,.72,.38);'
            : 'mat2 t = mat2(.8,.6,-.6,.8); vec2 q = p*4.2 + 5.; q += .5*vec2(n(q*1.7), n(q*1.7+9.)); float m = n(q)*.46; q = t*q*2.1; m += n(q)*.27; q = t*q*2.1; m += n(q)*.16; q = t*q*2.2; m += n(q)*.11; float round = sqrt(max(0., 1. - pow(d/R, 2.))); vec3 c = mix(vec3(.60,.70,.82), vec3(.95,.97,1.), smoothstep(.24,.66,m)) * (.62 + .38*round); float halo = pow(max(0., 1. - d), 2.6) * .55; vec3 g = vec3(.35,.55,.85);'}
          gl_FragColor = vec4(mix(g, c, disc), max(disc * .94, halo) * uA); }` }))
    m.renderOrder = -3; m.frustumCulled = false; scene.add(m); return m
  }
  const moon = pool ? disc(false) : null, sunrise = pool ? disc(true) : null
  function moveSky(now) {
    if (!moon) return
    const deep = 1 + 500 / camera.position.z // further away, so drawn larger to match
    const down = smooth((u - 0.3) / 0.9), r = phone ? Math.min(W * 0.27, H * 0.13) : H * 0.31
    moon.visible = down < 1; moon.scale.setScalar((r / 0.21) * deep)
    moon.position.set(((phone ? W * 0.27 : W * 0.31) - mx * 40) * deep, ((phone ? -H * (H < 700 ? 0.27 : 0.2) : H * 0.09) + my * 26 - down * H * 1.05) * deep, -500)
    const rise = smooth((u - 2.3) / 2), q = phone ? W * 0.3 : H * 0.2
    sunrise.visible = rise > 0; sunrise.scale.setScalar((q / 0.21) * deep); sunrise.material.uniforms.uA.value = rise; sunrise.material.uniforms.uTime.value = now
    sunrise.position.set(((phone ? 0 : W * 0.03) - mx * 50) * deep, (-H * 0.85 + rise * H * (phone ? 0.42 : 0.5)) * deep, -500)
  }

  /* Rupee coins, thrown when the net amount lands */
  const COINS = 34
  let coins = null, flying = [], thrown = false
  const pose4 = new THREE.Object3D()
  if (beats.some((b) => b.coins)) document.fonts.load("750 40px 'Anek Devanagari Variable'", '₹').catch(() => {}).then(() => {
    scene.environment = environment(renderer, { low: '0.25,0.38,0.52', high: '0.7,0.85,1.0', ground: '0.55,0.5,0.4', side: '3.0,2.6,1.8' }); renderer.toneMapping = THREE.NeutralToneMapping
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')
    g.fillStyle = '#f0b93a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#a8741a'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke()
    g.fillStyle = '#8c5d10'; g.font = "750 170px 'Anek Devanagari Variable', sans-serif"; g.textAlign = 'center'; g.fillText('₹', 128, 186)
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.center.set(0.5, 0.5); map.rotation = Math.PI / 2
    const gold = { metalness: 0.75, roughness: 0.28, transparent: true }, face = new THREE.MeshStandardMaterial({ ...gold, map })
    coins = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.17, 40), [new THREE.MeshStandardMaterial({ ...gold, color: 0xd99a22 }), face, face], COINS)
    coins.frustumCulled = false; coins.renderOrder = 8; coins.visible = false; scene.add(coins)
  })
  function moveCoins(now, dt) {
    if (!coins) return
    const at = beats.findIndex((b) => b.coins)
    if (u < at + 0.05 || u > at + 0.9) thrown = false
    if (!thrown && u > at + 0.27 && u < at + 0.6 && cards[3].card.visible) {
      thrown = true; cards[3].card.getWorldPosition(v3)
      const wide = cards[3].card.scale.x
      flying = Array.from({ length: COINS }, () => ({ x: v3.x + (Math.random() - 0.5) * wide * 0.8, y: v3.y, z: v3.z + 40, vx: (Math.random() - (phone ? 0.5 : 0.62)) * W * (phone ? 0.55 : 0.3), vy: H * (0.95 + Math.random() * 0.75), vz: Math.random() * 320, a: Math.random() * 6, b: Math.random() * 6, sa: 4 + Math.random() * 7, sb: 2 + Math.random() * 5, wait: Math.random() * 0.45, r: Math.min(W, H) * (0.026 + Math.random() * 0.016) }))
    }
    coins.visible = flying.length > 0
    if (!coins.visible) return
    let up = false
    for (let n = 0; n < COINS; n++) {
      const o = flying[n]
      if (o.wait > 0) { o.wait -= dt; up = true; pose4.scale.setScalar(0.0001) } else {
        o.vy -= H * 1.9 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.a += o.sa * dt; o.b += o.sb * dt
        if (o.y > -H) up = true
        pose4.scale.setScalar(o.r)
      }
      pose4.position.set(o.x, o.y, o.z); pose4.rotation.set(o.a, 0, o.b); pose4.updateMatrix(); coins.setMatrixAt(n, pose4.matrix)
    }
    coins.instanceMatrix.needsUpdate = true
    if (!up) flying = []
  }

  /* The can that the question is about */
  let can = null, lid, stream, blob, poured = -1, pouring = 0, landing = 0
  const lip = new THREE.Vector3(), foot = new THREE.Vector3(), normal = new THREE.Vector3()
  if (pool) {
    const logo = new Image(); logo.src = './logo_mark.png'
    logo.decode().then(() => {
      scene.environment = environment(renderer, night)
      renderer.toneMapping = THREE.NeutralToneMapping
      const built = buildCan(logo); lid = built.lid
      const white = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, clearcoat: 1, side: THREE.DoubleSide })
      stream = buildStream(white); blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shade(60))
      blob.material.depthTest = false; blob.renderOrder = 2; blob.frustumCulled = false; group.add(blob)
      // Drawn after the glass-like window, which is see-through and has no depth.
      for (const root of [built.can, stream]) root.traverse((m) => { if (m.isMesh) { m.material.transparent = true; m.material.forceSinglePass = true; m.renderOrder = 6; m.frustumCulled = false } })
      scene.add(built.can, stream); can = built.can; canSince = performance.now() / 1000
    }).catch(() => {})
  }
  let canSince = 0
  function moveCan(now, dt, p, h) {
    if (!can) return
    const S = phone ? Math.min(H * (H < 700 ? 0.068 : 0.088), 74) : Math.min(H * 0.185, W * 0.105)
    if (u > 1) poured = -1
    const enter = 1 - Math.pow(1 - clamp((now - canSince) / 1.4), 3)
    const wish = Math.max(smooth((u - 0.06) / 0.26), poured > 0 ? smooth((now - poured) / 0.9) : 0)
    pouring = lerp(pouring, wish, 1 - Math.exp(-dt * 8))
    const gone = smooth((u - 0.4) / 0.38)
    can.visible = gone < 0.99; blob.visible = can.visible
    const flow = smooth((pouring - 0.62) / 0.34) * (1 - smooth(gone * 4))
    stream.visible = flow > 0.01
    if (!can.visible) return
    const z = phone ? -H * 0.12 : -H * 0.3
    can.position.set((phone ? W * 0.27 : W * 0.31) + mx * 24 + gone * W * (phone ? 0.75 : 0.25), (phone ? -H * (H < 700 ? 0.28 : 0.215) : H * 0.03) + (1 - enter) * H + pouring * S * (phone ? 0.5 : 0.55) + gone * H * (phone ? 0.12 : 1.1) + Math.sin(now * 1.1) * 5, z)
    can.scale.setScalar(S)
    can.rotation.set(0.07 * (1 - pouring), (-0.35 + mx * 0.7 + Math.sin(now * 0.45) * 0.22 + (1 - enter) * 4) * (1 - pouring) + 0.25 * pouring, pouring * 1.95 + Math.sin(now * 0.8) * 0.02)
    const off = smooth(pouring * 2.4)
    lid.position.set(off * 1.3, off * 1.1, -off * 0.6); lid.rotation.set(off * 0.6, off * 3, -off * 0.8); lid.scale.setScalar(Math.max(0.001, 1 - smooth((pouring - 0.45) / 0.3)))

    // Straight down from a point to the milk, whatever way the pool is leaning.
    normal.set(0, 0, 1).applyQuaternion(group.quaternion)
    const down = (x, zz) => group.position.y - (normal.x * (x - group.position.x) + normal.z * (zz - group.position.z)) / normal.y
    foot.set(can.position.x, down(can.position.x, z), z); group.worldToLocal(foot)
    const near = (1 - pouring * 0.6) * (1 - gone) * enter * p.wet
    blob.position.set(foot.x, foot.y, 0); blob.scale.set(S * 3.6, S * 3.6, 1); blob.material.uniforms.uSize.value.set(S * 1.8, S * 1.8); blob.material.uniforms.uSoft.value = S * 0.9; blob.material.uniforms.uFade.value = 0.42 * near
    if (stream.visible) {
      lip.set(-0.5, 2.27 - 1.15, 0).applyEuler(can.rotation).multiplyScalar(S).add(can.position)
      const x1 = lip.x - S * 0.42, y1 = down(x1, z), drop = lip.y - y1, pos = stream.geometry.attributes.position
      for (let i = 0; i < LOOPS; i++) {
        const q = (i / (LOOPS - 1)) * flow
        const x = lip.x + S * 0.12 - S * 0.5 * Math.sqrt(q), y = lip.y + S * 0.05 - drop * q * q - S * 0.05 * q
        const wide = S * (0.2 - 0.1 * q + 0.014 * Math.sin(q * 16 - now * 13)) * (0.45 + 0.55 * flow)
        for (let j = 0; j < SIDES; j++) { const an = (j / SIDES) * 6.2832; pos.setXYZ(i * SIDES + j, x + Math.cos(an) * wide * 0.62, y + Math.cos(an) * wide * 0.3 * (1 - q), z + Math.sin(an) * wide) }
      }
      pos.needsUpdate = true; stream.geometry.computeVertexNormals()
      landing -= dt
      if (flow > 0.9 && landing < 0) {
        landing = 0.26; foot.set(x1, y1, z); const at = foot.clone(); group.worldToLocal(foot)
        addRing(foot.x, foot.y, 0.9, now); throwBeads(at, 10, now)
      }
    }
  }
  function throwBeads(at, size) {
    for (let q = 0; q < 9; q++) {
      const bead = new THREE.Mesh(ball, milk), an = (q / 9) * 6.283 + Math.random() * 0.5, sp = 50 + Math.random() * 70
      bead.renderOrder = 7; bead.position.copy(at); bead.scale.setScalar(0.01); scene.add(bead)
      beads.push({ m: bead, vx: Math.cos(an) * sp, vz: Math.sin(an) * sp, vy: 170 + Math.random() * 190, floor: at.y - 4, r: size * (0.16 + Math.random() * 0.24) })
    }
  }

  /* Paper */
  const wantsPaper = beats.some((b) => b.slip || b.fan)
  let bill = null, fan = []
  if (wantsPaper) document.fonts.load("750 40px 'Anek Devanagari Variable'", '₹Aa1').catch(() => {}).then(() => {
    bill = paper(receipt(), 46); bill.renderOrder = 5; group.add(bill)
    fan = farmers.map((f, n) => { const m = paper(slip(f, n), 16), s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shade(20)); s.material.depthTest = false; s.renderOrder = 4 + n * 0.02; m.renderOrder = 4.01 + n * 0.02; m.shadow = s; s.visible = false; group.add(m, s); return m })
  })
  function movePaper(now, p, h) {
    if (!bill) return
    const a = beats.findIndex((b) => b.slip), b = beats.findIndex((b) => b.fan)
    const out = a < 0 || phone ? 0 : smooth((u - a + 0.12) / 0.5) * (1 - smooth((u - a - 0.5) / 0.22))
    bill.visible = out > 0.005
    if (bill.visible) {
      const w = p.w * 0.25
      bill.scale.set(w, w * 1.68, 1); bill.material.uniforms.uTime.value = now
      bill.position.set(p.w * 0.385, -h * 0.06 - (1 - out) * H * 1.1, 120); bill.rotation.set((1 - out) * -0.9, -0.22 + Math.sin(now * 0.8) * 0.05, -0.05 + Math.sin(now * 0.6) * 0.02 + (1 - out) * 0.5)
    }
    fan.forEach((m, n) => {
      const s = b < 0 ? 0 : clamp((u - b - 0.02 - n * 0.018) / 0.24)
      m.visible = m.shadow.visible = s > 0.005
      if (!m.visible) return
      const k = smooth(s), c = n - 5.5, w = p.w * (phone ? 0.135 : 0.128), arc = Math.sin(k * Math.PI) * 160
      m.scale.set(w * k, w * 1.33 * k, 1); m.material.uniforms.uTime.value = now + n
      m.position.set(c * p.w * (phone ? 0.078 : 0.083) * k, lerp(h * 0.1, -h * (phone ? 0.36 : 0.37) - c * c * p.w * 0.0024 + Math.sin(now * 1.2 + n * 0.6) * 3, k), 40 + arc + n * 3)
      m.rotation.set((1 - k) * 1.4, 0, -c * 0.035 * k)
      m.shadow.scale.set(w * k + 40, w * 1.33 * k + 40, 1); m.shadow.position.set(m.position.x + 3, m.position.y - 9, m.position.z - 12); m.shadow.rotation.z = m.rotation.z
      m.shadow.material.uniforms.uSize.value.set(w * k, w * 1.33 * k); m.shadow.material.uniforms.uFade.value = 0.32 * k
    })
  }

  /* Drops */
  const ball = new THREE.SphereGeometry(1, 24, 16)
  const milk = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, transparent: true })
  const drops = []
  const beads = []
  let nextRing = 0
  const addRing = (x, y, s, now) => { rings[nextRing++ % RINGS].set(x, y, now, s) }
  function fall(now, u = 0.62 + Math.random() * 0.3, v = 0.42 + Math.random() * 0.4, size = 9 + Math.random() * 6) {
    const m = new THREE.Mesh(ball, milk); m.renderOrder = 7; scene.add(m)
    drops.push({ m, u, v, size, start: now })
  }

  let W = 1, H = 1, phone = false
  function resize() {
    W = stage.clientWidth; H = stage.clientHeight; phone = W < 860
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 2 : 1.75))
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    camera.position.z = H / 2 / Math.tan((camera.fov * Math.PI) / 360)
    camera.updateProjectionMatrix()
  }
  new ResizeObserver(resize).observe(stage); resize()

  /* Where the sheet is for each beat */
  function pose(b) {
    const w = phone ? W - 32 : Math.min(W * 0.52, H * 0.76 * SHAPE)
    const tall = phone ? Math.min(w / (b.phone[3] ?? 0.8), H * (H < 700 ? 0.47 : 0.56)) : w / SHAPE
    const p = { x: phone ? 0 : side * (W / 2 - w / 2 - W * 0.055), y: phone ? -H * 0.5 + 24 + tall / 2 + Math.max(0, H - 264 - tall) / 3 : -26, w, shape: w / tall,
      rx: b.rx ?? 0, ry: phone ? 0 : (b.ry ?? -9) * side, rz: 0, wet: 0, lift: b.cards ? 1 : 0 }
    if (b.flat) Object.assign(p, { x: phone ? 40 : W * 0.29, y: phone ? -H * 0.43 : -H * 0.42, w: phone ? W * 1.35 : Math.min(W * 0.98, H * 2), shape: phone ? 1.25 : SHAPE, rx: phone ? -60 : -64, ry: 0, rz: phone ? -10 : -9, wet: 1 })
    let [cx, cy, z] = phone ? b.phone : b.cam
    const vw = 1 / z, vh = SHAPE / (p.shape * z)
    const fit = Math.min(1, 1 / vh)
    p.vw = vw * fit; p.vh = vh * fit
    p.cx = clamp(cx, p.vw / 2, 1 - p.vw / 2); p.cy = clamp(cy, p.vh / 2, 1 - p.vh / 2)
    return p
  }

  let u = 0, seen = false, shown = null, want = null, mixStart = 0, last = 0, nextDrop = 0.4, mx = 0, my = 0, tx = 0, ty = 0, beat = -1
  const target = () => clamp(-section.getBoundingClientRect().top / Math.max(1, section.offsetHeight - innerHeight)) * (beats.length - 1 + TAIL)
  const v3 = new THREE.Vector3()

  function setPicture(n, now) {
    if (n === want || !pictures[n]) return
    const { uA, uB, uMix } = main.material.uniforms
    if (shown === null || beats.some((b) => b.turn)) { uA.value = uB.value = pictures[n] } else { uA.value = uB.value; uB.value = pictures[n] }
    uMix.value = 0; mixStart = now; want = shown = n
  }

  function draw(ms) {
    if (!seen) return
    requestAnimationFrame(draw)
    const now = ms / 1000
    const dt = Math.min(0.05, now - last); last = now
    const goal = target()
    u = Math.abs(goal - u) > 2.5 ? goal : lerp(u, goal, 1 - Math.exp(-dt * 9))
    mx = lerp(mx, tx, 1 - Math.exp(-dt * 5)); my = lerp(my, ty, 1 - Math.exp(-dt * 5))

    const i = Math.min(beats.length - 1, Math.floor(u))
    const j = Math.min(beats.length - 1, i + 1)
    const k = i === j ? 0 : smooth((u - i - 0.52) / 0.48)
    const a = pose(beats[i]), b = pose(beats[j]), p = {}
    for (const key in a) p[key] = lerp(a[key], b[key], k)
    // Mid-way it swings a little toward the viewer, so the move has depth.
    const swing = Math.sin(k * Math.PI)
    const turn = beats[j].turn && i !== j ? k * 180 - (k > 0.5 ? 180 : 0) : 0

    const cur = k > 0.5 ? j : i
    const list = beats[cur].frames
    const at = clamp((u - cur + 0.2) / 0.62)
    setPicture(list[Math.min(list.length - 1, Math.floor(at * list.length))], now)

    const h = p.w / p.shape
    group.position.set(p.x, p.y, swing * 50 - (turn ? Math.abs(Math.sin(k * Math.PI)) * 260 : 0))
    group.rotation.set(((p.rx + my * 2.5) * Math.PI) / 180, ((p.ry + mx * 5 + turn) * Math.PI) / 180, (p.rz * Math.PI) / 180, 'XYZ')
    const m = main.material.uniforms
    m.uTime.value = now; m.uWet.value = p.wet; m.uSize.value.set(p.w, h); m.uCam.value.set(p.cx, p.cy, p.vw, p.vh)
    m.uRound.value = lerp(16, 60, p.wet); m.uMix.value = smooth((now - mixStart) / 0.28)
    main.scale.set(p.w, h, 1)
    const s = under.material.uniforms
    s.uSize.value.set(p.w, h); s.uFade.value = 0.34 * (1 - p.wet); under.scale.set(p.w + 140, h + 140, 1); under.position.set(0, -26, -40)
    for (const m of slab) { m.scale.set(p.w, h, 1); m.visible = p.wet < 0.03 }

    /* Pieces come forward, one after another */
    const from = k < 0.5 ? beats[i] : beats[j]
    const gate = i === j || !from.cards ? 1 : k < 0.5 ? 1 - smooth(k * 2.2) : smooth(k * 2.2 - 1.2)
    const deep = phone ? 0.42 : 1
    cards.forEach(({ card, shadow }, n) => {
      const c = from.cards?.[n]
      const lift = c && list[c.on ?? 0] && (frames.indexOf(want) >= frames.indexOf(list[c.on ?? 0])) ? gate * smooth((at - (c.at ?? 0)) / 0.24) : 0
      card.visible = shadow.visible = lift > 0.01
      if (!card.visible) return
      const [x0, y0, x1, y1] = c.r
      const cw = ((x1 - x0) / p.vw) * p.w, ch = ((y1 - y0) / p.vh) * h
      const px = (((x0 + x1) / 2 - p.cx) / p.vw) * p.w, py = -(((y0 + y1) / 2 - p.cy) / p.vh) * h
      const un = card.material.uniforms, f = 1 + (phone ? 0.02 : 0.05) * lift, z = (c.z ?? 80) * deep * lift + Math.sin(now * 1.4 + n) * 4 * lift
      un.uA.value = un.uB.value = m.uB.value; un.uSize.value.set(cw, ch); un.uRound.value = Math.min(ch / 2, ((c.round ?? 0.0105) / p.vw) * p.w)
      un.uCam.value.set((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0)
      card.scale.set(cw * f, ch * f, 1); card.position.set(px, py + 5 * lift, z)
      const su = shadow.material.uniforms
      su.uSize.value.set(cw, ch); su.uFade.value = 0.42 * lift
      shadow.scale.set(cw + 52, ch + 52, 1); shadow.position.set(px, py - 13 * lift, z * 0.25)
    })

    movePaper(now, p, h)
    moveSky(now)
    group.updateMatrixWorld()
    moveCoins(now, dt)
    if (pool) {
      if (p.wet > 0.85 && pouring < 0.1 && now > nextDrop) { fall(now, 0.3 + Math.random() * 0.22); nextDrop = now + 0.9 + Math.random() * 1.1 }
      group.updateMatrixWorld()
      moveCan(now, dt, p, h)
      for (let d = drops.length; d--;) {
        const o = drops[d], t = now - o.start
        v3.set((o.u - 0.5) * p.w, (0.5 - o.v) * h, 0); group.localToWorld(v3)
        const from = H * 0.5 + 60, land = Math.sqrt((2 * (from - v3.y)) / 1900)
        if (t >= land || p.wet < 0.4) {
          scene.remove(o.m); drops.splice(d, 1)
          if (p.wet < 0.4) continue
          addRing((o.u - 0.5) * p.w, (0.5 - o.v) * h, o.size / 9, now)
          throwBeads(v3, o.size)
          continue
        }
        const st = 1 + t * 0.9
        o.m.position.set(v3.x, from - 950 * t * t, v3.z); o.m.scale.set(o.size / Math.sqrt(st), o.size * st, o.size / Math.sqrt(st))
      }
      for (let d = beads.length; d--;) {
        const o = beads[d]; o.vy -= 900 * dt
        o.m.position.x += o.vx * dt; o.m.position.y += o.vy * dt; o.m.position.z += o.vz * dt; o.m.scale.setScalar(o.r)
        if (o.vy < 0 && o.m.position.y < o.floor) { scene.remove(o.m); beads.splice(d, 1) }
      }
    }

    motes.material.uniforms.uTime.value = now; motes.material.uniforms.uBox.value.set(W, H); motes.material.uniforms.uPix.value = renderer.getPixelRatio(); motes.material.uniforms.uUp.value = u
    motes.position.set(-mx * 60, my * 40, 0)
    captions.forEach((el, n) => {
      const o = Math.min(n ? smooth((u - n + 0.24) / 0.22) : 1, n < beats.length - 1 ? 1 - smooth((u - n - 0.5) / 0.2) : 1)
      el.style.opacity = o; el.style.visibility = o < 0.02 ? 'hidden' : 'visible'
      el.style.translate = `0 ${((u < n ? 1 - o : o - 1) * (phone ? 14 : 46)).toFixed(1)}px`
      el.classList.toggle('live', o > 0.18)
      if (n) el.style.rotate = `x ${((u < n ? o - 1 : 1 - o) * 38).toFixed(1)}deg`
    })
    const now2 = Math.round(u - 0.12)
    if (now2 !== beat) { beat = now2; onBeat?.(beat) }
    stage.style.setProperty('--u', u.toFixed(3))
    renderer.render(scene, camera)
  }
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { last = performance.now() / 1000; requestAnimationFrame(draw) } }).observe(section)

  /* The pointer tips the sheet, and stirs the milk. */
  const ray = new THREE.Raycaster(), spot = new THREE.Vector2()
  let stirred = 0
  if (matchMedia('(hover: hover)').matches) stage.addEventListener('pointermove', (e) => {
    tx = e.clientX / W - 0.5; ty = e.clientY / H - 0.5
    if (!pool || u > 0.4 || e.timeStamp - stirred < 130) return
    spot.set(tx * 2, -ty * 2); ray.setFromCamera(spot, camera)
    const hit = ray.intersectObject(main)[0]
    if (hit) { stirred = e.timeStamp; addRing((hit.uv.x - 0.5) * main.scale.x, (hit.uv.y - 0.5) * main.scale.y, 0.45, performance.now() / 1000) }
  })

  return {
    pour: () => { poured = performance.now() / 1000 },
    // Page position where a beat is fully shown.
    top: (n) => section.offsetTop + ((section.offsetHeight - innerHeight) * (n + 0.2)) / (beats.length - 1 + TAIL),
  }
}
