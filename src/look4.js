// Option 4: a page of the dairy's own register, drawn on in blue ballpoint.
// Cow shapes come from cows.js; the readings use the same sample rates as the demo.
import '@fontsource/kalam/latin-400.css'
import '@fontsource/kalam/devanagari-400.css'
import './look4.css'
import { calm, rupees } from './motion.js'
import { charts, rateAt } from './rates.js'
import { curve, white, brown } from './cows.js'

let seed = 11
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const shaky = (n) => () => (rand() - .5) * n
const xy = (s) => s.trim().split(/\s+/).map((p) => p.split(',').map(Number))

/* A pen line. It draws itself once, `at` seconds after the page opens. */
const ink = (d, at = 0, dur = 1, c = '') => `<path class="ink ${c}" pathLength="1" style="--at:${at}s;--dur:${dur}s" d="${d}"/>`
const hatch = (x0, y0, x1, y1, step, lean) => {
  let d = ''
  for (let x = x0; x < x1; x += step) d += `M${(x + rand() * 4).toFixed(0)} ${y0 + rand() * 8 | 0}L${(x - lean + rand() * 6).toFixed(0)} ${y1 - rand() * 8 | 0}`
  return d
}

/* Three drawings of the same cow, shown in turn, so the line trembles like a flip book. */
function cow(c, place, id, at, takes = calm ? 1 : 3) {
  const one = (k) => {
    const s = shaky(k ? 4 : 1.5)
    const line = (p) => curve(p, false, s)
    const shape = (p) => curve(p, true, s)
    const body = shape(c.body)
    return `<g class="take" style="--k:${k}">
      ${c.far.map((l, i) => `<g class="paper">${ink(shape(l), at + 1.4 + i * .2, .8)}</g>`).join('')}
      ${ink(shape(c.horns[1]), at + 1.2, .5, 'paper')}
      <path d="${body}" class="blank"/>${ink(body, at, 2.6, 'bold')}
      <clipPath id="${id}${k}"><path d="${body}"/></clipPath>
      <g clip-path="url(#${id}${k})">${c.patches.map((p, i) => `<clipPath id="${id}${k}p${i}"><path d="${shape(p)}"/></clipPath><g clip-path="url(#${id}${k}p${i})">${ink(hatch(200, 50, 1000, 400, 13, 90), at + 2.2 + i * .3, 1.4, 'thin')}</g>`).join('')}
        ${ink(hatch(500, 330, 800, 450, 12, 60), at + 2.6, 1, 'thin')}${ink(hatch(60, 380, 180, 500, 11, 40), at + 2.8, .8, 'thin')}</g>
      ${c.lines.map((l, i) => ink(line(l), at + 2 + i * .1, .5)).join('')}
      ${ink(shape(c.horns[0]), at + 1.2, .5, 'fill')}
      ${ink(shape(c.ear), at + 1.7, .5, 'paper')}
      <circle cx="${c.eye[0]}" cy="${c.eye[1]}" r="8" class="dot"/>
    </g>`
  }
  return `<g transform="${place}"><g class="p-tail">${ink(curve(c.tail), at + 1.6, .5, 'bold')}${ink(curve(c.tail.map(([x, y]) => [x + 9, y + 3])), at + 1.8, .5)}${ink(curve(c.tuft, true), at + 2, .5, 'fill')}</g>${Array.from({ length: takes }, (_, k) => one(k)).join('')}</g>`
}

/* The palmyra palms, hut and fields that stand behind the herd in the same photograph. */
function palm(x, y, h, at) {
  let fan = ''
  for (let i = 0; i < 17; i++) {
    const a = (i / 16) * Math.PI * 1.36 - Math.PI * 1.18
    const r = h * (.27 + rand() * .06)
    const [ex, ey] = [Math.cos(a) * r, Math.sin(a) * r]
    fan += `M0 0Q${(ex * .5).toFixed(1)} ${(ey * .5 - 7).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}M${(ex * .55).toFixed(1)} ${(ey * .55 - 3).toFixed(1)}l${(ex * .3 + 7).toFixed(1)} ${(ey * .3 + 3).toFixed(1)}`
  }
  return `<g transform="translate(${x} ${y})">${ink(`M-5 0Q2 ${-h / 2}-3 ${-h}M6 0Q9 ${-h / 2} 3 ${-h}`, at, .7)}${ink(hatch(-3, -h * .9, 8, -4, 4, 2), at + .4, .5, 'thin')}<g transform="translate(0 ${-h})"><g class="p-palm">${ink(fan, at + .5, 1)}</g></g></g>`
}
const hut = (x, y, s, at) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="blank" d="M20-62L62-132L178-134L220-60L200-62V0H40V-62z"/>${ink('M14-58Q40-96 62-132L178-134Q202-98 226-56Q120-70 14-58M40-60V0M200-60V0M98 0V-46H134V0', at, 1.4)}${ink(hatch(66, -130, 184, -66, 7, 12), at + .8, 1, 'thin')}${ink('M52-30H86M150-30H190M52-14H84M152-12H188', at + 1.2, .5, 'thin')}</g>`
const grass = (from, to, y, step, at) => {
  let d = ''
  for (let x = from; x < to; x += step * (.5 + rand())) d += `M${x.toFixed(0)} ${y}q-3-9-8-${(12 + rand() * 9).toFixed(0)}M${(x + 3).toFixed(0)} ${y}q1-12 ${(rand() * 6).toFixed(0)}-${(17 + rand() * 10).toFixed(0)}M${(x + 7).toFixed(0)} ${y}q3-8 9-${(10 + rand() * 7).toFixed(0)}`
  return ink(d, at, 2)
}
const birds = (x, y, at) => `<g transform="translate(${x} ${y})"><g class="p-birds">${ink('M0 12q10-12 17-1q9-11 19-1M52-8q8-10 14-1q8-9 15 0M74 26q7-9 13-1q7-8 13 0', at, .8)}</g></g>`

const { cow: gay, buffalo } = charts
const entry = (key, name, chart) => {
  const { litres, fat, snf } = chart.start
  const rate = rateAt(chart, fat, snf)
  return `<span data-t="${key}">${name}</span><span>${litres.toFixed(1)}</span><span>${(fat / 10).toFixed(1)}</span><span>${(snf / 10).toFixed(1)}</span><span>${rate.toFixed(2)}</span><span>${rupees(Math.round(litres * rate * 100) / 100).slice(1)}</span>`
}
document.querySelector('.mural').innerHTML = `
  <div class="entries" aria-hidden="true"><p class="print"><span></span><span data-t="t4">Litres</span><span data-t="t5">Fat</span><span>SNF</span><span data-t="r1">Rate</span><span data-t="r2">Amount</span></p>
    <p style="--n:0">${entry('t2', 'Cow', gay)}</p><p style="--n:1">${entry('t3', 'Buffalo', buffalo)}</p></div>
  <svg class="page" viewBox="0 0 1600 600" role="img" aria-label="A pen drawing on a register page: two cows graze near a hut and palm trees.">
    <g class="p-far">${ink('M600 492Q650 478 700 476T960 440T1240 452T1500 420T1900 450', .2, 2)}${ink(hatch(1250, 440, 1700, 500, 16, 30), 1.2, 1.4, 'thin')}
      ${palm(1236, 470, 125, .9)}${palm(1306, 466, 165, 1.1)}${palm(1568, 456, 150, 1.3)}${hut(1385, 500, .8, 1.2)}${birds(760, 262, 2.4)}</g>
    ${cow(brown, 'translate(1420 420) scale(.29)', 'pb', 2)}
    ${ink('M-400 592Q-100 584 200 590T760 586T1300 590T2000 584', .1, 2.6, 'bold')}
    ${grass(-300, 1900, 590, 62, 1.2)}
    ${cow(white, 'translate(706 270) scale(.5)', 'pw', .5)}
    ${grass(700, 1230, 596, 38, 2.6)}
  </svg>`

/* Footer: one line, never lifted, runs from the cow to the can to the register to the screen. */
const Y = 372
const body = white.body.map(([x, y]) => [x * .5 + 70, y * .5 + Y - 320])
const hand = (s) => curve(xy(s)).replace(/^M/, 'L')
const oneLine = `M-420 ${Y}${hand(`-420,${Y} -200,${Y - 5} 0,${Y + 3} 180,${Y} 323,${Y}`)}${curve(body).replace(/^M/, 'L')}
  ${hand(`341,${Y} 460,${Y + 3} 620,${Y} 668,${Y}`)}L664 262C664 226 690 222 694 200L684 196L684 184L700 180Q722 156 746 180L762 184L762 196L752 200C756 222 782 226 782 262L780 ${Y}
  L668 ${Y - 3}L780 ${Y}${hand(`780,${Y} 850,${Y - 2} 902,${Y}`)}L886 300Q940 272 990 300Q1044 272 1098 300L1082 ${Y}Q1036 350 990 ${Y}Q942 350 902 ${Y}L990 ${Y}L990 300L990 ${Y}L1082 ${Y}
  ${hand(`1082,${Y} 1150,${Y + 2} 1232,${Y}`)}Q1256 368 1258 330L1170 330L1166 176L1396 174L1398 330L1302 331Q1304 368 1330 ${Y}${hand(`1330,${Y} 1450,${Y + 3} 1700,${Y - 3} 2020,${Y}`)}`
const footer = document.querySelector('footer')
footer.querySelector('.warli').remove()
footer.insertAdjacentHTML('beforeend', `<div class="desk"><svg class="page" viewBox="0 0 1600 420" role="img" aria-label="One pen line draws a cow, a milk can, an open register and a computer showing the amount.">
  ${ink(oneLine, 0, 9, 'one')}
  <g transform="translate(70 ${Y - 320}) scale(.5)">${white.far.map((l) => ink(curve(l, false), 3, 1)).join('')}<g class="late" style="--at:3.4s">${white.lines.map((l) => ink(curve(l), 3.4, .8)).join('')}${ink(curve(white.horns[0], true), 3.2, .6, 'fill')}${ink(curve(white.ear, true), 3.3, .6)}<circle cx="60" cy="350" r="8" class="dot"/></g><g class="p-tail">${ink(curve(white.tail), 3.5, .6, 'bold')}${ink(curve(white.tuft, true), 3.8, .5, 'fill')}</g></g>
  ${ink('M664 262H782M666 340H780M664 250C640 250 640 292 664 292M782 250C806 250 806 292 782 292', 5, .8)}
  ${ink('M906 312Q944 296 976 312M908 328Q944 312 978 328M912 344Q944 330 978 344M1004 312Q1040 296 1078 312M1002 328Q1040 312 1076 328', 6.4, 1, 'thin')}
  ${ink('M1180 190H1384V316H1180z', 7.6, .8)}<text x="1282" y="266" class="late" style="--at:8.4s">₹493.75</text>
  ${grass(-380, 640, Y, 70, 4)}${grass(1420, 1980, Y, 70, 8)}
</svg></div>`)
const desk = footer.querySelector('.desk')
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { desk.classList.add('on'); o.disconnect() } }, { threshold: .3 }).observe(desk)
document.querySelector('meta[name=theme-color]').content = '#f8f1dc'
