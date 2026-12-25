// Option 2: real photographs in place of the painted walls.
// Panshet.jpg is under CC BY-SA 4.0, so its credit has to stay on the page.
import './look2.css'

const photo = (name, alt) => `<picture><source media="(max-width: 859px)" srcset="./photos/${name}-phone.webp"><img src="./photos/${name}.webp" alt="${alt}"></picture>`
const birds = '<svg class="swallows" viewBox="0 0 150 60" aria-hidden="true"><path d="M6 26q10-13 17-1q9-11 18 0q-10-4-18 6q-8-9-17-5"/><path d="M66 12q8-10 13-1q7-9 14 0q-8-3-14 5q-6-7-13-4"/><path d="M108 40q7-9 12-1q6-8 13 0q-7-3-13 4q-5-6-12-3"/></svg>'

document.querySelector('.mural').innerHTML = `
  <div class="photo">${photo('panshet', 'A brown cow walking on a green hillside above the lake at Panshet, near Pune')}<i class="shade"></i></div>
  <i class="mist"></i><i class="mist b"></i>${birds}<i class="scrim"></i>`

const footer = document.querySelector('footer')
footer.querySelector('.warli').remove()
footer.insertAdjacentHTML('afterbegin', `<div class="herd">${photo('herd', 'Cows and buffaloes grazing in green fields under monsoon clouds')}${birds}</div>`)
footer.insertAdjacentHTML('beforeend', `<p class="credit band">Photos: <a href="https://commons.wikimedia.org/wiki/File:Panshet.jpg">Panshet</a> by Vijayshinare, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, cropped and toned. <a href="https://commons.wikimedia.org/wiki/File:A_beautiful_photo_of_cows_grazing_in_the.jpg">Cows grazing</a> by Samir8609, CC0.</p>`)
document.querySelector('meta[name=theme-color]').content = '#17351f'
