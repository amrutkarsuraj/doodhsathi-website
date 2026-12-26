// Rupee notes for the payday scene. Drawn as illustrations in the colours of the
// 500, 200 and 100: a milk can stands where the portrait would be, and there is no
// bank name, signature or number, so they cannot pass for a copy of a real note.
import * as THREE from 'three'

const FONT = "'Anek Devanagari Variable', sans-serif"
const KINDS = [['500', '#b9b8a6', '#dcd9c6', '#3f4a3c', '#6f8f5d'], ['200', '#f0ae3c', '#fbdc92', '#7a3b0c', '#d9772b'], ['100', '#b3a2d6', '#ddd2f0', '#43306f', '#7f68b8']]
const WIDE = 768, TALL = 340

function can(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s); g.beginPath()
  g.roundRect(-20, -62, 40, 12, 5); g.roundRect(-15, -50, 30, 16, 3)
  g.moveTo(-15, -34); g.bezierCurveTo(-34, -26, -38, -18, -38, -6); g.lineTo(-38, 50); g.quadraticCurveTo(-38, 58, -30, 58); g.lineTo(30, 58); g.quadraticCurveTo(38, 58, 38, 50); g.lineTo(38, -6); g.bezierCurveTo(38, -18, 34, -26, 15, -34)
  g.fill(); g.lineWidth = 6; g.beginPath(); g.arc(-38, -16, 13, 1.7, 4.9); g.moveTo(41, -29); g.arc(38, -16, 13, -1.4, 1.5); g.stroke(); g.restore()
}
function sheet() {
  const c = document.createElement('canvas'); c.width = WIDE; c.height = TALL * 3
  const g = c.getContext('2d')
  KINDS.forEach(([value, deep, pale, ink, mark], n) => {
    g.save(); g.translate(0, n * TALL); g.beginPath(); g.rect(0, 0, WIDE, TALL); g.clip()
    const wash = g.createLinearGradient(0, 0, WIDE, 0); wash.addColorStop(0, deep); wash.addColorStop(0.45, pale); wash.addColorStop(1, deep)
    g.fillStyle = wash; g.fillRect(0, 0, WIDE, TALL)
    // Fine engraved waves
    g.strokeStyle = ink; g.globalAlpha = 0.16; g.lineWidth = 1.4
    for (let k = 0; k < 30; k++) { g.beginPath(); for (let x = 0; x <= WIDE; x += 8) g.lineTo(x, k * 13 - 20 + Math.sin(x * 0.014 + k * 0.32) * 24); g.stroke() }
    g.globalAlpha = 0.5; for (let r = 58; r < 112; r += 9) { g.beginPath(); for (let a = 0; a <= 6.32; a += 0.04) g.lineTo(384 + Math.cos(a) * (r + Math.sin(a * 12) * 7), 170 + Math.sin(a) * (r + Math.sin(a * 12) * 7)); g.stroke() }
    g.globalAlpha = 1; g.strokeStyle = g.fillStyle = ink; g.lineWidth = 5; g.strokeRect(14, 14, WIDE - 28, TALL - 28)
    g.fillStyle = mark; g.fillRect(560, 17, 16, TALL - 34)
    g.fillStyle = '#fffdf4'; g.beginPath(); g.arc(384, 170, 72, 0, 7); g.fill(); g.fillStyle = g.strokeStyle = ink; can(g, 384, 172, 0.95)
    g.textAlign = 'left'; g.font = `750 118px ${FONT}`; g.fillText('₹' + value, 38, 140); g.font = `600 44px ${FONT}`; g.fillText('रुपये', 44, 290)
    g.textAlign = 'right'; g.font = `750 84px ${FONT}`; g.fillText(value, 728, 296); g.font = `750 74px ${FONT}`; g.fillText('₹', 728, 100)
    g.restore()
  })
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8
  return t
}

export function notes(count) {
  const shape = new THREE.PlaneGeometry(1, TALL / WIDE, 14, 3)
  shape.setAttribute('aKind', new THREE.InstancedBufferAttribute(Float32Array.from({ length: count }, (_, n) => n % 3), 1))
  shape.setAttribute('aSeed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: count }, () => Math.random() * 6.3), 1))
  const m = new THREE.InstancedMesh(shape, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, uniforms: { uMap: { value: sheet() }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float aKind, aSeed; uniform float uTime; varying vec2 vUv; varying vec3 vPos; varying float vKind;
      void main() {
        vUv = uv; vKind = aKind; vec3 p = position;
        p.z += sin(p.x * 4.2 + uTime * 5. + aSeed) * .085 + p.x * p.x * .3 * sin(aSeed * 3.) + p.x * p.y * .25 * cos(uTime * 3. + aSeed);
        vec4 q = modelViewMatrix * instanceMatrix * vec4(p, 1.); vPos = q.xyz; gl_Position = projectionMatrix * q;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; varying vec2 vUv; varying vec3 vPos; varying float vKind;
      void main() {
        vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos))); // always toward the viewer
        float lit = .66 + .42 * max(0., dot(n, normalize(vec3(-.35, .6, .75))));
        vec2 at = vec2(gl_FrontFacing ? vUv.x : 1. - vUv.x, (2. - floor(vKind + .5) + clamp(vUv.y, .006, .994)) / 3.);
        gl_FragColor = vec4(min(texture2D(uMap, at).rgb * lit, 1.), 1.);
      }`,
  }), count)
  m.frustumCulled = false; m.renderOrder = 8; m.visible = false
  return m
}
