import { $, characters, world, storage, profiles, roster, c, art, W, H, less, sin } from './context.js'
import { decode, waitForArt, launch } from './assets.js'
import { layer } from './drawing.js'
import { audio } from './audio.js'
import { state } from './session.js'
const portraits = {}
function makeRoster() {
  const list = $('.cast')
  for (const [id, h] of Object.entries(characters.heroes)) {
    const b = document.createElement('button')
    b.id = id
    b.setAttribute('aria-label', 'Play as ' + h.name)
    const canvas = document.createElement('canvas')
    canvas.width = 560
    canvas.height = 550
    const label = document.createElement('span')
    label.textContent = h.name
    b.append(canvas, label)
    list.append(b)
    b.onclick = () => pickCast(id)
    b.onpointerenter = b.onfocus = () => {
      if (!world.loading && world.mode === 'select' && world.player1 !== id) choosePlayer(id)
    }
  }
  for (const b of document.querySelectorAll('[data-difficulty]')) {
    b.onclick = () => {
      setDifficulty(b.dataset.difficulty)
      $('#' + world.player1).focus()
    }
  }
  setDifficulty(world.difficulty)
}
function setDifficulty(value) {
  world.difficulty = value
  storage.set('difficulty', Object.keys(profiles).indexOf(value) + 1)
  for (const b of document.querySelectorAll('[data-difficulty]'))
    b.setAttribute('aria-pressed', String(b.dataset.difficulty === value))
}
async function loadPortraits() {
  const blink = await decode('blinks')
  await Promise.all(
    roster.map(async (id) => {
      if (portraits[id]) return
      const stare = await decode(id + '-stare'),
        lids = characters.heroes[id].lids
      const shut = !lids
        ? stare
        : layer(stare.width, stare.height, (g) => {
            const [x, y, h, row] = lids,
              k = stare.height / h
            g.drawImage(stare, 0, 0)
            g.drawImage(blink, 0, row * 140, 260, 140, x * k, y * k, 260 * k, 140 * k)
          })
      portraits[id] = { stare, shut }
    }),
  )
}
function chooseCast(next) {
  if (!world.ready || world.loading) return
  audio()
  world.pending = next
  return waitForArt(async () => {
    await loadPortraits()
    state('select')
  })
}
function pickCast(id) {
  if (world.mode !== 'select' || world.loading) return
  choosePlayer(id)
  launch(world.pending)
}
function choosePlayer(id) {
  if (!roster.includes(id)) return
  world.player1 = id
  world.nextAside = Math.floor(Math.random() * characters.heroes[id].lines.length)
  for (const name of roster) $('#' + name).setAttribute('aria-pressed', String(name === id))
  try {
    localStorage.setItem('next-employee', id)
  } catch {}
  if (world.mode === 'select') $('#' + id).focus()
}
function drawCast() {
  c.drawImage(art.title, 0, 0, W, H)
  c.fillStyle = '#251635df'
  c.fillRect(0, 0, W, H)
  for (const id of roster) {
    const el = $('#' + id + ' canvas'),
      g = el.getContext('2d'),
      closed = !less && (world.anim + (id === 'max' ? 1.2 : 2.9)) % (id === 'max' ? 3.7 : 4.3) < 0.15
    const img = closed ? portraits[id].shut : portraits[id].stare
    // Both hold the deadpan stare. The highlighted one breathes a little.
    const h = 460 * (id === world.player1 && !less ? 1 + 0.008 * sin(world.anim * 2.7) : 1),
      w = (460 * img.width) / img.height
    g.clearRect(0, 0, el.width, el.height)
    g.fillStyle = '#48203940'
    g.beginPath()
    g.ellipse(el.width / 2, 520, 150, 16, 0, 0, 7)
    g.fill()
    g.drawImage(img, el.width / 2 - w / 2, 522 - h, w, h)
  }
}

export { portraits, chooseCast, pickCast, choosePlayer, makeRoster, drawCast }
