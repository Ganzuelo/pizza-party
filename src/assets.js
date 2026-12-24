import { rooms, world, art, characters, less, $ } from './context.js'
import { layer } from './drawing.js'
import { clearInput, start, setup, state } from './session.js'
import { audio } from './audio.js'
import bosses from './bosses.json' with { type: 'json' }
import { fxPrepare } from './effects.js'
import sources from './generated.json'
const cache = new Map()
function decode(key) {
  if (cache.has(key)) return cache.get(key)
  const img = new Image()
  if (!sources[key]) throw Error('Unknown artwork ' + key)
  img.src = sources[key]
  const promise = img
    .decode()
    .then(() => img)
    .catch((err) => {
      cache.delete(key)
      throw err
    })
  cache.set(key, promise)
  return promise
}
// A room is a level index or a boss ID. Sly follows the last level, then Bill.
function roomKeys(i) {
  const boss = bosses.find((b) => b.id === (i === rooms.length ? 'sly' : i))
  if (boss) return boss.art
  const { theme } = rooms[i]
  const props = { office: ['book0', 'book1'], meeting: ['chair', 'laptop'], kitchen: ['box', 'pot'] }
  return [
    ...new Set([
      theme + 'Wall',
      theme + 'Desk',
      ...props[theme],
      'coffee',
      'pizza',
      ...(theme === 'commute' ? ['schoolBusKid'] : []),
      'squash0',
      'squash1',
      'squash2',
      'squash3',
      ...world.foes.filter((e) => e.room === i).flatMap(({ kind }) => {
        const { patrol, reactions } = characters.villains[kind].motion ?? {}
        if (reactions) return [kind, ...reactions.poses.map((pose) => kind + '-' + pose)]
        if (less || !patrol) return [kind]
        return [kind, ...patrol.poses.concat(patrol.turnPose).map((pose) => kind + '-' + pose)]
      }),
    ]),
  ]
}
let active = -1,
  preloaded = false
function manageRoom() {
  const i = world.boss ? world.boss.id : world.level
  if (i !== active) {
    active = i
    preloaded = false
    delete art.title
    const needed = new Set(roomKeys(i))
    for (const key of cache.keys())
      if (!needed.has(key)) {
        cache.delete(key)
        delete art[key]
      }
    if (!needed.has('officeWall')) delete art.backMirror
  }
  if (
    world.boss?.id === 'sly' &&
    !world.boss.battle &&
    !preloaded
  ) {
    preloaded = true
    Promise.all(roomKeys('bill').map(decode)).catch(() => {
      /* Retry on entry. */
    })
  }
  if (
    !world.boss &&
    !preloaded &&
    world.hero.x > rooms[i].start + (world.finishes[i] - rooms[i].start) * 0.6
  ) {
    preloaded = true
    Promise.all(roomKeys(i + 1).map(decode)).catch(() => {
      /* Retry on entry. */
    })
  }
}
async function loadRoom(i) {
  const keys = roomKeys(i)
  await Promise.all(
    keys.map(async (key) => {
      art[key] = await decode(key)
    }),
  )
  if (keys.includes('officeWall')) {
    const wall = art.officeWall
    art.backMirror = layer(wall.width, 694, (g) => {
      const w = wall.width
      g.translate(w, 0)
      g.scale(-1, 1)
      g.drawImage(wall, 0, 0)
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.drawImage(wall, 99, 226, 132, 191, w - 231, 226, 132, 191)
    })
  }
}
async function loadHero() {
  const { frames } = characters.heroes[world.player1]
  await Promise.all(
    Object.keys(frames).map(async (key) => {
      art[key] = await decode(world.player1 + '-' + key)
    }),
  )
}
async function waitForArt(work) {
  if (world.loading) return
  world.loading = true
  clearInput()
  const overlay = $('#load')
  overlay.hidden = false
  try {
    await work()
    overlay.hidden = true
  } catch (error) {
    console.error(error)
    overlay.textContent = 'Couldn’t load the artwork. '
    const retry = document.createElement('button')
    retry.className = 'primary'
    retry.textContent = 'Reload'
    retry.onclick = () => location.reload()
    overlay.append(retry)
    world.ready = false
  } finally {
    world.loading = false
  }
}
function transition(i, commit) {
  return waitForArt(async () => {
    await loadRoom(i)
    commit()
  })
}
function launch(next, room = 0) {
  audio()
  return waitForArt(async () => {
    if (next === start && world.boss) setup()
    await Promise.all([loadHero(), loadRoom(room)])
    active = -1
    next()
  })
}
// Leave any room for a screen drawn over the title art.
function showMenu(mode, prepare) {
  return waitForArt(async () => {
    const [title] = await Promise.all([decode(characters.heroes[world.player1].title), prepare?.()])
    cache.clear()
    active = -1
    for (const key of Object.keys(art)) delete art[key]
    art.title = title
    fxPrepare()
    setup()
    state(mode)
    $('#phoneToast').textContent = ''
  })
}
function home() {
  return showMenu('ready')
}

export { decode, waitForArt, launch, home, showMenu, manageRoom, transition }
