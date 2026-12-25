// Option 5: a poster. The name in giant letters fills with milk as the page scrolls.
import './look5.css'

const word = '<span class="tank" lang="mr">दूधसाथी</span>'
document.querySelector('.mural').innerHTML = `<div class="big" aria-hidden="true">${word}</div>`
const footer = document.querySelector('footer')
footer.querySelector('.warli').remove()
const drips = [[60, 70], [170, 34], [300, 104], [415, 48], [560, 80], [690, 30], [800, 118], [930, 58], [1070, 92], [1190, 36], [1310, 76], [1460, 110], [1550, 44]]
footer.insertAdjacentHTML('afterbegin', `<svg class="drips" viewBox="0 0 1600 150" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M0 0H1600V14H0z"/>${drips.map(([x, h], i) => `<g style="--d:${-i * 1.7}s"><path class="run5" d="M${x - 46} 13C${x - 20} 14 ${x - 15} 22 ${x - 14} 38V${h}a14 14 0 0 0 28 0V38C${x + 15} 22 ${x + 20} 14 ${x + 46} 13z"/><path class="fall5" d="M${x} ${h - 12}c9 15 11 19 11 25a11 11 0 0 1-22 0c0-6 2-10 11-25z"/></g>`).join('')}</svg>`)
footer.insertAdjacentHTML('beforeend', `<div class="big end" aria-hidden="true">${word}</div><div class="pool" aria-hidden="true"><i></i><i></i></div>`)
document.querySelector('meta[name=theme-color]').content = '#0047a0'
