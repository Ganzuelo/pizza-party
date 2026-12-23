import { world, roster, $, keys, held } from './context.js'
import { chooseCast, pickCast, choosePlayer } from './cast.js'
import { start, tell, pause, resume, clearInput } from './session.js'
import { clearPress, restartLevel } from './results.js'
import { toggleSound } from './audio.js'
import { home, launch } from './assets.js'
import { openBosses, bossPress } from './battle.js'
const chooseHero = () => chooseCast(() => launch(start))
const chooseBattle = () => chooseCast(openBosses)
function press(action) {
  if (action === 'duck') return
  if (world.mode === 'ready') {
    chooseHero()
    return
  }
  if (world.mode === 'select') {
    if (action === 'jump') pickCast(world.player1)
    else
      choosePlayer(
        roster[
          (roster.indexOf(world.player1) + (action === 'left' ? -1 : 1) + roster.length) % roster.length
        ],
      )
    return
  }
  if (world.mode === 'bosses') {
    bossPress(action)
    return
  }
  if (world.mode === 'clear') {
    if (action === 'jump') clearPress()
    return
  }
  if (world.mode !== 'play') return
  if (action === 'jump') world.hero.buffer = 0.15
}
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
  else document.documentElement.requestFullscreen?.().catch(() => tell('Full screen unavailable'))
}
if (!document.fullscreenEnabled) $('#full').hidden = true
document.addEventListener('fullscreenchange', () => {
  $('#full').title = $('#full').ariaLabel = document.fullscreenElement
    ? 'Exit full screen'
    : 'Full screen'
})
$('#full').onclick = fullscreen
$('#sound').onclick = toggleSound
$('#pause').onclick = pause
$('#again').onclick = resume
$('#reset').onclick = restartLevel
$('#next').onclick = clearPress
$('#replay').onclick = restartLevel
$('#start').onclick = chooseHero
$('#battle').onclick = $('#bossesBack').onclick = chooseBattle
$('#how').onclick = () => $('#help').showModal()
$('#helpClose').onclick = () => $('#help').close()
// Leave Space and Enter ready to start the game.
$('#help').onclose = () => $('#start').focus()
$('#back').onclick = home
$('#home').onclick = $('#clearHome').onclick = home
for (const b of document.querySelectorAll('button')) b.addEventListener('click', () => b.blur())
const actions = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowDown: 'duck',
  KeyS: 'duck',
  ArrowUp: 'jump',
  KeyW: 'jump',
  Space: 'jump',
}
addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]')) return
  if (world.loading || !world.ready || e.ctrlKey || e.metaKey || e.altKey) return
  if (world.mode === 'select' && !e.repeat && roster[Number(e.key) - 1]) {
    choosePlayer(roster[Number(e.key) - 1])
    return
  }
  if ((e.code === 'Space' || e.code === 'Enter') && e.target instanceof HTMLButtonElement) {
    // A jump still held from play must not press a button that just took focus.
    if (e.repeat) e.preventDefault()
    return
  }
  const a = actions[e.code]
  if (a || ['KeyP', 'KeyM', 'Escape', 'Enter', 'KeyF'].includes(e.code)) e.preventDefault()
  if (e.repeat) return
  if (a) {
    press(a)
    keys.add(a)
  }
  if (e.code === 'Enter') {
    if (world.mode === 'ready') chooseHero()
    else if (world.mode === 'select') pickCast(world.player1)
    else if (world.mode === 'bosses') bossPress('jump')
    else if (world.mode === 'clear') clearPress()
    else if (world.mode !== 'play') resume()
  }
  if (world.mode === 'select' && e.code === 'Escape') home()
  else if (world.mode === 'bosses' && e.code === 'Escape') chooseBattle()
  else if (e.code === 'KeyP' || e.code === 'Escape') pause()
  if (e.code === 'KeyM') toggleSound()
  if (e.code === 'KeyF' && document.fullscreenEnabled) fullscreen()
})
addEventListener('keyup', (e) => {
  keys.delete(actions[e.code])
})
for (const b of document.querySelectorAll('[data-key]')) {
  b.onpointerdown = (e) => {
    e.preventDefault()
    b.setPointerCapture(e.pointerId)
    const a = b.dataset.key
    press(a)
    held.set(e.pointerId, a)
    b.classList.add('down')
  }
  b.onlostpointercapture =
    b.onpointercancel =
    b.onpointerup =
      (e) => {
        held.delete(e.pointerId)
        b.classList.remove('down')
      }
  b.oncontextmenu = (e) => e.preventDefault()
}
function loseFocus() {
  if (world.mode === 'play') pause()
  else if (world.ready) clearInput()
}
addEventListener('blur', loseFocus)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) loseFocus()
})

export { press }
