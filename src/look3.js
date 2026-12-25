// Option 3: a godhadi, the quilt stitched at home from old saris and dhotis.
// Everything is a cloth patch sewn down by hand. Cow shapes come from cows.js.
import './look3.css'
import { calm } from './motion.js'
import { curve, white, brown } from './cows.js'

let seed = 7
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const pick = (list) => list[Math.floor(rand() * list.length)]

/* Cloth. Each print is a small repeating tile. */
const cloth = (id, size, base, marks, turn = 0) => `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="rotate(${turn})"><path fill="${base}" d="M0 0h${size}v${size}H0z"/>${marks}</pattern>`
const buti = (c, l) => `<path fill="${c}" d="M13 5c6 3 7 10 2 13-5 2-9-2-7-6 2-3 5-2 5 0 1-3 1-5 0-7z"/><path fill="${l}" d="M12 19l-2 5 4-3z"/><circle cx="27" cy="27" r="2" fill="${l}"/>`
const prints = `
  ${cloth('red', 32, '#a3262a', buti('#f3c14b', '#f7e6cf'))}
  ${cloth('rust', 26, '#b4532a', '<circle cx="7" cy="7" r="2.1" fill="#f3d9ae"/><circle cx="20" cy="20" r="2.1" fill="#f3d9ae"/>', 12)}
  ${cloth('mustard', 24, '#dc9a24', '<path stroke="#a85a14" stroke-width="2.4" d="M5 0v24"/><path stroke="#f8dc93" stroke-width="1.6" d="M15 0v24"/>', 8)}
  ${cloth('leaf', 32, '#4d7a35', buti('#cfdc8a', '#f2e8c4'), 20)}
  ${cloth('green', 22, '#2f6148', '<path fill="#fff" opacity=".17" d="M0 0h11v22H0zM0 0h22v11H0z"/>')}
  ${cloth('teal', 28, '#2b7a80', '<path d="M0 14L7 7l7 7 7-7 7 7" fill="none" stroke="#bfe0d2" stroke-width="2"/>')}
  ${cloth('pink', 20, '#d0607a', '<path fill="#fbe3df" d="M10 4l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/>')}
  ${cloth('blue', 26, '#2c4f96', '<circle cx="13" cy="13" r="3.4" fill="none" stroke="#d9e4f5" stroke-width="1.7"/><circle cx="0" cy="0" r="1.8" fill="#d9e4f5"/><circle cx="26" cy="26" r="1.8" fill="#d9e4f5"/>')}
  ${cloth('cream', 30, '#f4e8d0', '<circle cx="8" cy="8" r="1.4" fill="#c98f6a"/><circle cx="23" cy="23" r="1.4" fill="#c98f6a"/>')}
  ${cloth('plain', 20, '#f7ecd8', '')}
  ${cloth('night', 20, '#1c2b57', '')}`
const lively = ['red', 'mustard', 'teal', 'pink', 'blue', 'leaf', 'rust', 'cream']

/* A patch: its shadow, the cloth, and whip stitches over the edge. */
const patch = (d, fill, thread = '#fff4dc', extra = '') => `<g ${extra}><path d="${d}" transform="translate(3 6)" fill="#0a1026" opacity=".34"/><path d="${d}" fill="url(#${fill})"/><path d="${d}" class="whip" stroke="${thread}"/></g>`
const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`
const run = (d, c = '') => `<path d="${d}" class="run ${c}"/>`

function cow(c, coat, face, spots, place, id) {
  const line = (points) => curve(points)
  return `<g transform="${place}">
    ${c.far.map((leg) => patch(curve(leg, true), spots, '#2a1a10')).join('')}
    <g class="q-tail"><path d="${line(c.tail)}" fill="none" stroke="#f1dfbd" stroke-width="13" stroke-linecap="round"/><path d="${line(c.tail)}" class="run dark"/>${patch(curve(c.tuft, true), 'night')}</g>
    ${patch(curve(c.horns[1], true), 'night')}
    ${patch(curve(c.body, true), coat, '#7c2d1c')}
    <clipPath id="${id}"><path d="${curve(c.body, true)}"/></clipPath>
    <g clip-path="url(#${id})">${patch(curve(c.mask, true), face)}${c.patches.map((p) => patch(curve(p, true), spots)).join('')}</g>
    ${c.lines.map((l) => run(line(l), 'dark')).join('')}
    ${patch(curve(c.horns[0], true), 'night')}
    <g class="q-ear">${patch(curve(c.ear, true), spots)}</g>
    <circle cx="${c.eye[0]}" cy="${c.eye[1]}" r="11" fill="#fff4dc"/><circle cx="${c.eye[0]}" cy="${c.eye[1]}" r="6.5" fill="#1b1410"/>
  </g>`
}

const sun = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="q-sun">${Array.from({ length: 14 }, (_, i) => `<g transform="rotate(${i * 360 / 14})">${patch('M-13 -58L0 -98L13 -58z', i % 2 ? 'mustard' : 'red')}</g>`).join('')}${patch('M0-60A60 60 0 1 1-.1-60z', 'mustard')}<circle r="42" class="run"/><circle r="26" class="run"/><circle r="11" class="run"/></g></g>`

function tree(x, y, s) {
  const leaves = Array.from({ length: 19 }, (_, i) => {
    const a = i * 2.4
    const r = 23 * Math.sqrt(i)
    return `<g transform="translate(${(Math.cos(a) * r).toFixed(1)} ${(-215 + Math.sin(a) * r * .85).toFixed(1)}) rotate(${(a * 57.3 + 90).toFixed(0)})"><path d="M0-42C27-18 27 18 0 42C-27 18-27-18 0-42z" transform="translate(3 5)" fill="#0a1026" opacity=".34"/><path d="M0-42C27-18 27 18 0 42C-27 18-27-18 0-42z" fill="url(#${['leaf', 'green', 'leaf', 'teal'][i % 4]})"/><path d="M0-30V30" class="run"/></g>`
  }).reverse().join('')
  return `<g transform="translate(${x} ${y}) scale(${s})">${patch('M-15 4C-8-60-8-110-34-170L-14-176L0-130L18-182L36-172C10-110 10-60 17 4z', 'rust')}<g class="q-crown">${leaves}</g></g>`
}

/* A field cut from several lengths of cloth, joined with seams. */
function field(id, edge, cuts) {
  let x = -400
  const strips = cuts.map(([w, fill]) => { const s = patch(box(x, 200, w + 4, 460), fill); x += w; return s }).join('')
  return `<clipPath id="${id}"><path d="${edge}V660H-400z"/></clipPath><path d="${edge}V660H-400z" transform="translate(0 -5)" fill="#0a1026" opacity=".3"/><g clip-path="url(#${id})">${strips}</g><path d="${edge}" class="whip" stroke="#fff4dc" fill="none"/>`
}

const teeth = (y, h) => Array.from({ length: 48 }, (_, i) => patch(`M${-400 + i * 50} ${y + h}l25 ${-h}l25 ${h}z`, lively[i % 5])).join('')
const thread = 'M690 130C750 70 830 230 910 200S970 90 915 95S880 220 990 225S1190 60 1290 120S1450 200 1720 90'

document.querySelector('.mural').innerHTML = `<svg class="quilt" viewBox="0 0 1600 600" role="img" aria-label="A hand-stitched quilt: two cows graze in fields sewn from patches of printed cloth.">
  <defs>${prints}<mask id="sewn" maskUnits="userSpaceOnUse" x="500" y="0" width="1300" height="320"><path d="${thread}" fill="none" stroke="#fff" stroke-width="14" pathLength="1" stroke-dasharray="1"${calm ? '' : ' stroke-dashoffset="1"'}>${calm ? '' : '<animate attributeName="stroke-dashoffset" values="1;0;0;1" keyTimes="0;.8;.97;1" dur="20s" repeatCount="indefinite"/>'}</path></mask></defs>
  <g class="q-far">${sun(1130, 178, .82)}</g>
  <g class="q-sew" mask="url(#sewn)"><path d="${thread}" class="run sew"/></g>
  ${calm ? '' : `<g class="q-sew"><path d="M-52 0Q-26-4 4 0Q-26 4-52 0z" transform="translate(48 0)" fill="#eef3fa" stroke="#7f8ca6" stroke-width="1"/><animateMotion path="${thread}" dur="20s" repeatCount="indefinite" rotate="auto" keyPoints="0;1;1;1" keyTimes="0;.8;.97;1" calcMode="linear"/></g>`}
  <g class="q-mid">${field('hill', 'M-400 470C-100 440 100 500 420 486S800 380 1060 372S1400 330 2000 420', [[380, 'green'], [330, 'teal'], [300, 'green'], [260, 'blue'], [280, 'leaf'], [260, 'teal'], [600, 'green']])}</g>
  ${tree(1330, 480, .95)}
  ${cow(brown, 'rust', 'rust', 'red', 'translate(1462 376) scale(.27)', 'cb')}
  ${field('near', 'M-400 520C0 500 300 540 640 520S1200 470 2000 510', [[260, 'leaf'], [300, 'mustard'], [280, 'leaf'], [240, 'pink'], [330, 'mustard'], [280, 'leaf'], [260, 'mustard'], [460, 'leaf']])}
  ${teeth(566, 38)}
  ${cow(white, 'plain', 'rust', 'rust', 'translate(706 262) scale(.5)', 'cw')}
</svg>`

/* Footer: a border of quilt blocks. */
const at = (g) => `<g transform="translate(100 100)">${g}</g>`
const blocks = {
  cow: () => cow(white, 'plain', 'rust', 'rust', 'translate(16 42) scale(.176)', 'fw'),
  bull: () => cow(brown, 'rust', 'rust', 'red', 'translate(17 46) scale(.176)', 'fb'),
  sun: () => at(sun(0, 0, .8)),
  can: () => at(`${patch('M-42 74V-12C-42-36-24-38-24-54H24C24-38 42-36 42-12V74z', 'blue')}${patch('M-32-72H32V-54H-32z', 'mustard')}<path d="M-42 6H42M-42 54H42" class="run"/>${patch('M0-2C22 24 16 44 0 44S-22 24 0-2z', 'plain', '#7c2d1c')}`),
  drop: () => at(`${patch('M0-74C54-6 46 62 0 62S-54-6 0-74z', 'plain', '#7c2d1c')}<path d="M0-40C30 0 26 42 0 42S-30 0 0-40z" class="run dark"/>`),
  tree: () => tree(100, 184, .56),
  book: () => at(`${patch('M-76-48Q-38-62 0-44V56Q-38 38-76 52z', 'plain', '#7c2d1c')}${patch('M76-48Q38-62 0-44V56Q38 38 76 52z', 'plain', '#7c2d1c')}<path d="M-62-24Q-34-34-12-22M-62-2Q-34-12-12 0M-62 20Q-34 10-12 22M62-24Q34-34 12-22M62-2Q34-12 12 0M62 20Q34 10 12 22" class="run dark"/>`),
  screen: () => at(`${patch('M-76-62H76V38H-76z', 'blue')}${patch('M-60-46H60V22H-60z', 'plain', '#7c2d1c')}${patch('M-14 38H14V58H44V70H-44V58H-14z', 'mustard')}<path d="M-44 6L-16-14L8 2L44-30" class="run dark"/>`),
  mill: (a, b) => at([0, 90, 180, 270].map((r) => `<g transform="rotate(${r})">${patch('M0 0L0-84L84-84z', a)}${patch('M0 0L84-84L84 0z', b)}</g>`).join('')),
  star: (a, b) => at(Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${i * 45})">${patch('M0 0L-22-44L0-88L22-44z', i % 2 ? a : b)}</g>`).join('')),
}
const plan = [
  ['mill', 'teal', 'cream'], ['sun', 'night'], ['star', 'red', 'mustard'], ['cow', 'teal'], ['mill', 'red', 'mustard'], ['can', 'red'], ['star', 'pink', 'cream'], ['tree', 'mustard'],
  ['book', 'red'], ['star', 'mustard', 'teal'], ['drop', 'blue'], ['mill', 'pink', 'blue'], ['bull', 'mustard'], ['star', 'cream', 'rust'], ['screen', 'red'], ['mill', 'leaf', 'cream'],
]
const quilt = plan.map(([name, a, b], i) => `<g transform="translate(${(i % 8) * 200} ${i < 8 ? 0 : 200})"><g class="q-block" style="--i:${(i % 8) + (i < 8 ? 0 : 2)}">${patch(box(3, 3, 194, 194), b ? 'night' : a)}${blocks[name](a, b)}</g></g>`).join('')
const footer = document.querySelector('footer')
footer.querySelector('.warli').remove()
footer.insertAdjacentHTML('beforeend', `<svg class="quilt border" viewBox="0 0 1600 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Quilt blocks sewn from printed cloth: cows, a milk can, a sun, a tree, a register and a computer.">${quilt}</svg>`)
const border = footer.querySelector('.border')
new IntersectionObserver(([e]) => border.classList.toggle('on', e.isIntersecting), { threshold: .15 }).observe(border)
document.querySelector('meta[name=theme-color]').content = '#1c2b57'
