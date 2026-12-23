import { world, step, less, characters, art } from './context.js'
import { tick } from './physics.js'
import { clearStep } from './results.js'
import { manageRoom, waitForArt, decode } from './assets.js'
import { render } from './render.js'
import { makeRoster, stepCast } from './cast.js'
import { makeBosses } from './battle.js'
import { setup } from './session.js'
import { muteButton } from './audio.js'
import { fxPrepare } from './effects.js'
import './input.js'
let lastTime = 0,
  lag = 0
function frame(now) {
  const elapsed = Math.min(0.09, (now - lastTime) / 1000)
  lastTime = now
  if (world.loading) {
    lag = 0
    requestAnimationFrame(frame)
    return
  }
  if (world.mode === 'play') {
    lag += elapsed
    while (lag >= step && world.mode === 'play') {
      tick(step)
      lag -= step
    }
  } else if (world.mode === 'clear') {
    lag = 0
    clearStep(elapsed)
  } else {
    lag = 0
    if (world.mode === 'select') stepCast(elapsed)
    else if (world.mode === 'ready' && !less) world.anim += elapsed
  }
  if (world.mode === 'play') manageRoom()
  render()
  requestAnimationFrame(frame)
}

async function init() {
  makeRoster()
  makeBosses()
  setup()
  muteButton()
  await waitForArt(async () => {
    const [title] = await Promise.all([
      decode(characters.heroes[world.player1].title),
      document.fonts.load('48px Lilita'),
    ])
    art.title = title
    fxPrepare()
    render()
    world.ready = true
    requestAnimationFrame(frame)
  })
}
init()
if (import.meta.env.DEV && new URLSearchParams(location.search).has('test')) {
  import('../tests/harness.js').then(({ testGame }) => {
    window.testGame = testGame
  })
}
