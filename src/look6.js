// Option 6: inside the collection centre. The clock and calendar show the visitor's own time.
import './look6.css'
import { charts, rateAt } from './rates.js'
import { calm, rupees } from './motion.js'

const { litres, fat, snf } = charts.cow.start
const rate = rateAt(charts.cow, fat, snf)
const values = [litres.toFixed(1), (fat / 10).toFixed(1), (snf / 10).toFixed(1), rate.toFixed(2)]
const amount = rupees(litres * rate)

const can = (x, y, s, c = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${c}"><ellipse cy="2" rx="66" ry="9" fill="#000" opacity=".28"/><path fill="none" stroke="#8b979f" stroke-width="7" d="M-40-138C-76-146-78-100-54-94M40-138C76-146 78-100 54-94"/><path fill="url(#steel)" d="M-54 0V-94C-54-124-30-128-30-150H30C30-128 54-124 54-94V0Q0 9-54 0z"/><path fill="url(#steel)" stroke="#77848c" stroke-width="1.5" d="M-37-152H37V-164Q0-176-37-164zM-14-168Q0-192 14-168"/><path fill="none" stroke="#6d7a82" stroke-opacity=".6" stroke-width="3" d="M-54-88Q0-80 54-88M-54-18Q0-10 54-18"/></g></g>`
const bottle = (x, level, colour) => `<g transform="translate(${x} 0)"><path fill="#e8f5f3" fill-opacity=".34" stroke="#e8f5f3" stroke-opacity=".7" stroke-width="2" d="M-13 0V-44Q-13-54-6-58V-70H6V-58Q13-54 13-44V0z"/><path fill="#fffdf4" d="M-11-2V-${level}H11V-2z"/><path fill="${colour}" d="M-8-80H8V-68H-8z"/></g>`
const steel = '<linearGradient id="steel"><stop stop-color="#76838b"/><stop offset=".22" stop-color="#eef3f5"/><stop offset=".42" stop-color="#a8b4bb"/><stop offset=".7" stop-color="#dfe6ea"/><stop offset="1" stop-color="#66737b"/></linearGradient>'
const screen = `<g class="screen6"><path fill="#f4f8fd" d="M0 0H372V226H0z"/><path fill="#0052ac" d="M0 0H372V34H0z"/><text x="14" y="24" fill="#fff" font-size="18" font-weight="700">DoodhSathi</text>
  ${[['t4', 'Litres'], ['t5', 'Fat'], ['', 'SNF'], ['r1', 'Rate']].map(([k, name], i) => `<g transform="translate(${14 + i * 88} 50)"><text ${k ? `data-t="${k}"` : ''} y="12" fill="#48617f" font-size="15">${name}</text><path fill="#fff" stroke="#bcd7f3" stroke-width="2" d="M0 20H80V60H0z"/><text class="key6" style="--n:${i}" x="40" y="48" text-anchor="middle" fill="#0b2545" font-size="23" font-weight="700">${values[i]}</text></g>`).join('')}
  <path fill="#e4f3dc" d="M14 128H358V210H14z"/><text data-t="r2" x="28" y="176" fill="#2f5b1c" font-size="20">Amount</text><text class="sum6" x="344" y="184" text-anchor="end" fill="#2a8202" font-size="42" font-weight="800">${amount}</text></g>`

document.querySelector('.mural').innerHTML = `<svg class="room" viewBox="0 0 1600 600" role="img" aria-label="A milk collection centre: a computer on the counter shows a milk entry, with a clock, a calendar and sample bottles on the painted wall.">
  <defs>${steel}<radialGradient id="glow"><stop stop-color="#f4fff2" stop-opacity=".5"/><stop offset="1" stop-color="#f4fff2" stop-opacity="0"/></radialGradient></defs>
  <path fill="#163f40" d="M-700 487H2300V600H-700z"/><path fill="#efe3bd" d="M-700 480H2300V488H-700z"/>
  <g class="hang6">
    <g class="tube"><ellipse cx="1325" cy="150" rx="520" ry="260" fill="url(#glow)"/><path fill="#d9ddd5" d="M1170 104H1480V122H1170z"/><path class="lamp" fill="#fbfff4" d="M1184 121H1466V131H1184z"/></g>
    <g transform="translate(806 168)"><circle r="59" cx="4" cy="6" fill="#000" opacity=".25"/><circle r="58" fill="#7c2d1c"/><circle r="49" fill="#fffaf0"/>${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M0-45V${i % 3 ? -39 : -34}" stroke="#2a2320" stroke-width="${i % 3 ? 2 : 4}"/>`).join('')}<path id="hour6" d="M0 6V-25" stroke="#2a2320" stroke-width="5.5" stroke-linecap="round"/><path id="minute6" d="M0 8V-37" stroke="#2a2320" stroke-width="3.6" stroke-linecap="round"/><path id="second6" d="M0 11V-41" stroke="#c02f2f" stroke-width="1.8"/><circle r="4" fill="#c02f2f"/></g>
    <g transform="translate(985 106)"><g class="sheet6"><path fill="#000" opacity=".22" d="M-49 8H57V136H-49z"/><path fill="#fffaf0" d="M-54 0H54V130H-54z"/><path fill="#b3262e" d="M-54 0H54V32H-54z"/><circle r="4" cy="-7" fill="#2a2320"/><path d="M-22 0L0-7L22 0" fill="none" stroke="#2a2320" stroke-width="2"/><text id="month6" y="23" text-anchor="middle" fill="#fff" font-size="19" font-weight="650"></text><text id="day6" y="92" text-anchor="middle" fill="#2a2320" font-size="58" font-weight="800"></text><text id="week6" y="119" text-anchor="middle" fill="#b3262e" font-size="18" font-weight="600"></text></g></g>
  </g>
  <g transform="translate(1300 330)"><path fill="#8a5a33" d="M-110 0H290V13H-110z"/><path fill="#5d3a1e" d="M-80 13H-66V40zM250 13H264V40z"/>${bottle(-80, 38, '#c02f2f')}${bottle(-44, 30, '#2a8202')}${bottle(-8, 42, '#0052ac')}${bottle(170, 34, '#c02f2f')}${bottle(206, 40, '#dc9a24')}${bottle(242, 28, '#0052ac')}</g>
  <g transform="translate(760 262)"><path fill="#000" opacity=".25" d="M-6 6H408V276H-6z"/><path fill="#23282d" d="M176 262H224V318H176z"/><path fill="#2e343a" d="M118 316Q200 300 282 316V326H118z"/><path fill="#1b1f23" d="M-10-8Q200-12 410-8V262H-10z"/><g transform="translate(14 14)">${screen}</g></g>
  <g transform="translate(830 588)"><path fill="#dfe3e4" d="M0-8L14-24H250L264-8V4H0z"/><g class="keys6" fill="#aeb7bb">${Array.from({ length: 24 }, (_, i) => `<path style="--k:${(i * 7) % 24}" d="M${20 + (i % 12) * 19} ${i < 12 ? -20 : -12}h14v5h-14z"/>`).join('')}</g></g>
  ${can(1540, 598, 1)}
  <path fill="#e9e6de" d="M-700 594H2300V602H-700z"/>
</svg>`

const footer = document.querySelector('footer')
footer.querySelector('.warli').remove()
footer.insertAdjacentHTML('beforeend', `<svg class="shop" viewBox="0 0 1600 460" preserveAspectRatio="xMidYMax slice" role="img" aria-label="The front of the collection centre. The shutter rolls up to show the computer on, with milk cans waiting outside.">
  <defs>${steel}<pattern id="slat" width="40" height="18" patternUnits="userSpaceOnUse"><path fill="#7f98a3" d="M0 0h40v18H0z"/><path fill="#a9bdc6" d="M0 1h40v6H0z"/><path fill="#4e6670" d="M0 15h40v3H0z"/></pattern><clipPath id="door"><path d="M500 120H1100V420H500z"/></clipPath><linearGradient id="warm" x2="0" y2="1"><stop stop-color="#ffe9ae"/><stop offset="1" stop-color="#e9b45c"/></linearGradient></defs>
  <path fill="#163f40" d="M-100 270H1700V420H-100z"/><path fill="#efe3bd" d="M-100 264H1700V271H-100z"/>
  <path fill="#efe3bd" d="M482 104H1118V420H482z"/>
  <g clip-path="url(#door)"><path fill="url(#warm)" d="M500 120H1100V420H500z"/>
    <path fill="#8a5a33" d="M560 210H760V220H560zM540 352H1060V420H540z"/><path fill="#a87142" d="M530 340H1070V354H530z"/>
    <g transform="translate(600 210)">${bottle(0, 38, '#c02f2f')}${bottle(38, 30, '#2a8202')}${bottle(76, 42, '#0052ac')}${bottle(114, 34, '#c02f2f')}</g>
    <g transform="translate(820 214) scale(.5)"><path fill="#1b1f23" d="M-10-8H410V252H-10zM176 250H224V252H282V252H118z"/><g transform="translate(14 8)">${screen}</g></g>
    ${can(610, 342, .55)}
    <g class="shutter"><path fill="url(#slat)" d="M500 -190H1100V420H500z"/><path fill="#3d525b" d="M500 408H1100V422H500z"/><path fill="#22333a" d="M780 398H820V408H780z"/></g></g>
  <path fill="#7c2d1c" d="M470 28H1130V112H470z"/><path fill="none" stroke="#f3c14b" stroke-width="3" d="M478 36H1122V104H478z"/>
  <text x="800" y="83" text-anchor="middle" fill="#fff3d6" font-size="41" font-weight="750" lang="mr">दूधसाथी दूध संकलन केंद्र</text>
  <path fill="#0e2b2c" d="M-100 418H1700V460H-100z"/>
  ${[[250, 1], [385, .9], [1215, 1], [1345, .86], [1470, 1]].map(([x, s], i) => `<g class="queue" style="--i:${i}">${can(x, 440, s)}</g>`).join('')}
</svg>`)
const shop = footer.querySelector('.shop')
new IntersectionObserver(([e]) => shop.classList.toggle('on', e.isIntersecting), { threshold: .45 }).observe(shop)

const $ = (id) => document.getElementById(id)
function tell() {
  const now = new Date()
  const [h, m, s] = [now.getHours(), now.getMinutes(), now.getSeconds()]
  const turn = (id, deg) => $(id).setAttribute('transform', `rotate(${deg})`)
  turn('hour6', h * 30 + m / 2); turn('minute6', m * 6 + s / 10); turn('second6', s * 6)
  const say = (o) => now.toLocaleDateString(document.documentElement.lang === 'mr' ? 'mr-IN-u-nu-latn' : 'en-IN', o)
  $('month6').textContent = say({ month: 'long' }); $('day6').textContent = now.getDate(); $('week6').textContent = say({ weekday: 'long' })
}
tell()
if (calm) $('second6').remove()
else setInterval(tell, 1000)
new MutationObserver(() => { if ($('second6')) tell() }).observe(document.documentElement, { attributeFilter: ['lang'] })
document.querySelector('meta[name=theme-color]').content = '#266b66'
