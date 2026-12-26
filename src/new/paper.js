// The shared receipt as a PDF page, and a small card for each farmer.
import * as THREE from 'three'

const FONT = "'Anek Devanagari Variable', sans-serif"
function draw(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d')
  g.fillStyle = '#fffef9'; g.fillRect(0, 0, w, h); g.fillStyle = '#10202e'; g.textBaseline = 'alphabetic'
  paint(g)
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8
  return t
}
export const receipt = () => draw(512, 860, (g) => {
  const row = (y, a, b, bold) => {
    g.font = `${bold ? 750 : 450} ${bold ? 44 : 30}px ${FONT}`
    g.textAlign = 'left'; g.fillText(a, 44, y); g.textAlign = 'right'; g.fillText(b, 468, y)
  }
  const rule = (y) => { for (let x = 44; x < 468; x += 14) g.fillRect(x, y, 8, 2) }
  g.fillStyle = '#1673d1'; g.fillRect(0, 0, 512, 168); g.fillStyle = '#fff'; g.textAlign = 'left'
  g.font = `750 46px ${FONT}`; g.fillText('Sample Dairy', 44, 84); g.font = `450 30px ${FONT}`; g.fillText('Payment Receipt', 44, 130)
  g.beginPath(); g.roundRect(376, 52, 92, 54, 12); g.fill(); g.fillStyle = '#1673d1'; g.textAlign = 'center'; g.font = `750 34px ${FONT}`; g.fillText('PDF', 422, 91)
  g.fillStyle = '#10202e'
  row(232, 'Farmer', '101'); row(278, '', 'Suresh Jadhav'); row(324, 'Period', '12/12 to 26/12'); rule(358)
  row(414, 'Milk', '13,521.85'); row(464, 'Advance', '−1,500.00'); row(514, 'Deduction', '−120.00'); row(564, 'Feed', '−1,450.00'); rule(598)
  row(668, 'Net', '₹10,451.85', true); rule(704); row(764, 'Mode', 'Cash')
})
// The same twelve farmers and amounts as the Bulk Settlement picture.
export const farmers = [['Suresh', 'Jadhav', 10452], ['Vitthal', 'More', 14691], ['Sunita', 'Pawar', 13336], ['Ramesh', 'Shinde', 10264], ['Lata', 'Gaikwad', 13480], ['Ganesh', 'Kale', 13513], ['Mangal', 'Bhosale', 10676], ['Dattatray', 'Thorat', 14028], ['Anil', 'Wagh', 13298], ['Kavita', 'Salunkhe', 13322], ['Balu', 'Dhumal', 13964], ['Shobha', 'Kadam', 12885]]
export const small = ([first, last, net], i) => draw(256, 340, (g) => {
  g.textAlign = 'left'
  g.fillStyle = '#1673d1'; g.font = `750 58px ${FONT}`; g.fillText(101 + i, 22, 76)
  g.fillStyle = '#10202e'; g.font = `550 32px ${FONT}`; g.fillText(first, 22, 128); g.fillText(last, 22, 166)
  for (let x = 22; x < 236; x += 14) g.fillRect(x, 212, 8, 2)
  g.font = `750 37px ${FONT}`; g.fillText('₹' + net.toLocaleString('en-IN'), 20, 276)
})

export function paper(map, curl) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 32), new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, depthTest: false,
    uniforms: { uMap: { value: map }, uCurl: { value: curl }, uTime: { value: 0 }, uFade: { value: 1 } },
    vertexShader: /* glsl */ `
      uniform float uCurl, uTime; varying vec2 vUv; varying float vLit;
      void main() {
        vUv = uv; vec3 p = position; float y = uv.y - .5;
        float sway = sin(uTime * 1.3) * .12;
        // z is in pixels: the mesh is scaled in x and y only.
        float bend = (y * y * 4. * (1. + sway) - .3) * uCurl; float slope = y * 8. * uCurl * .004;
        p.z += bend; vLit = 1. - clamp(slope, -.05, .22) * .8;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: 'uniform sampler2D uMap; uniform float uFade; varying vec2 vUv; varying float vLit; void main(){ vec4 c = texture2D(uMap, vUv); gl_FragColor = vec4(c.rgb * vLit, uFade); }',
  }))
  m.frustumCulled = false; m.visible = false
  return m
}
