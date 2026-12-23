import { $, characters, world, storage, profiles, roster, c, art, W, H, less, sin } from './context.js'
import { decode, waitForArt } from './assets.js'
import { layer } from './drawing.js'
import { audio } from './audio.js'
import { state } from './session.js'
import { clearDuration, sampleClip } from './animation.ts'
import clips from './clips.json'
const portraits = {}
const cheers = clips.celebrate.frames.map(([key]) => key)
function makeRoster() {
  const list = $('#cast .cast')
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
      if (world.castPick || world.loading) return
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
      const [stare, ...celebration] = await Promise.all(
        ['stare', ...cheers].map((key) => decode(id + '-' + key)),
      )
      const lids = characters.heroes[id].lids
      const shut = !lids
        ? stare
        : layer(stare.width, stare.height, (g) => {
            const [x, y, h, row] = lids,
              k = stare.height / h
            g.drawImage(stare, 0, 0)
            g.drawImage(blink, 0, row * 140, 260, 140, x * k, y * k, 260 * k, 140 * k)
          })
      portraits[id] = { stare, shut, ...Object.fromEntries(cheers.map((key, i) => [key, celebration[i]])) }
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
  if (world.mode !== 'select' || !world.ready || world.loading || world.castPick || !roster.includes(id)) return
  choosePlayer(id)
  world.castPick = { id, age: 0 }
}
function stepCast(dt) {
  if (!less) world.anim += dt
  const pick = world.castPick
  if (!pick || pick.age >= clearDuration) return
  pick.age += dt
  if (pick.age >= clearDuration) world.pending()
}
function choosePlayer(id) {
  if (world.castPick || !roster.includes(id)) return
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
    const pick = world.castPick
    const pose = pick?.id === id ? sampleClip('celebrate', pick.age, 0, less) : null
    const el = $('#' + id + ' canvas'),
      g = el.getContext('2d'),
      closed = !less && (world.anim + (id === 'max' ? 1.2 : 2.9)) % (id === 'max' ? 3.7 : 4.3) < 0.15
    const img = portraits[id][pose?.name ?? (closed ? 'shut' : 'stare')]
    const h = 460 * (!pose && id === world.player1 && !less ? 1 + 0.008 * sin(world.anim * 2.7) : 1),
      w = (460 * img.width) / img.height
    g.clearRect(0, 0, el.width, el.height)
    g.fillStyle = '#48203940'
    g.beginPath()
    g.ellipse(el.width / 2, 520, 150, 16, 0, 0, 7)
    g.fill()
    g.drawImage(img, el.width / 2 - w / 2, 522 - h, w, h)
  }
}

export { chooseCast, pickCast, choosePlayer, makeRoster, drawCast, stepCast }
