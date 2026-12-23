import bosses from './bosses.json' with { type: 'json' }
import { $, world, characters, art, c, W, H } from './context.js'
import { audio } from './audio.js'
import { decode, launch, showMenu } from './assets.js'
import { bossRoute } from './boards.js'
import { enterSuite } from './boss.js'
import { hosted, showBoard } from './leaderboard.js'
import { setup, state } from './session.js'
// Battle Mode lists every boss in bosses.json. Each one needs an entry here to start its fight.
const fights = { bill: enterSuite }
const cards = new Map()
let last = bosses[0].id

function makeBosses() {
  for (const { id, name, title } of bosses) {
    const item = document.createElement('div')
    const card = document.createElement('button')
    card.className = 'card'
    card.dataset.boss = id
    card.setAttribute('aria-label', 'Fight ' + name + ', ' + title)
    const portrait = document.createElement('img')
    portrait.alt = ''
    const label = document.createElement('span')
    label.textContent = name
    const role = document.createElement('small')
    role.textContent = title
    card.append(portrait, label, role)
    card.onclick = () => pickBoss(id)
    item.append(card)
    if (hosted) {
      const scores = document.createElement('button')
      scores.className = 'rank'
      scores.textContent = 'Leaderboard'
      scores.setAttribute('aria-label', name + ' leaderboard')
      scores.onclick = () => showBoard(bossRoute(id))
      item.append(scores)
    }
    $('#bossList').append(item)
    cards.set(id, card)
  }
}
function openBosses() {
  return showMenu('bosses', () =>
    Promise.all(
      bosses.map(async ({ id, portrait }) => {
        cards.get(id).firstChild.src = (await decode(portrait)).src
      }),
    ),
  )
}
function showBosses() {
  const { difficulty, player1 } = world
  $('#fighter').textContent =
    characters.heroes[player1].name + ' · ' + difficulty[0].toUpperCase() + difficulty.slice(1)
  cards.get(last).focus({ preventScroll: true })
}
function bossPress(action) {
  const list = [...cards.values()]
  const focused = document.activeElement
  if (action === 'jump') {
    if (focused.closest('#bosses')) focused.click()
    else list[0].focus()
    return
  }
  const at = list.findIndex((card) => card.parentElement.contains(focused))
  const next = action === 'left' ? Math.max(at, 0) - 1 : at + 1
  list[(next + list.length) % list.length].focus()
}
function pickBoss(id) {
  if (world.mode !== 'bosses' || world.loading) return
  last = id
  launch(() => startBattle(id), id)
}
function startBattle(id) {
  if (!world.ready) return
  audio()
  setup()
  state('play')
  fights[id](true)
}
function drawBosses() {
  c.drawImage(art.title, 0, 0, W, H)
  c.fillStyle = '#251635df'
  c.fillRect(0, 0, W, H)
}

export { makeBosses, openBosses, showBosses, bossPress, startBattle, drawBosses }
