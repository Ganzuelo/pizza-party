import characters from './characters.json'
import profiles from './difficulty.json'
import { createRooms } from './route.js'
import { fullGame } from './boards.js'
const $ = (s) => document.querySelector(s),
  game = $('main'),
  screenEl = $('canvas'),
  c = screenEl.getContext('2d', { alpha: false })
const W = 1600,
  H = 900,
  ground = 720,
  step = 1 / 120,
  art = {}
// Seconds on the clock before 5 PM. buildLevel() in levels.js sets end and the room edges.
const deadline = 120
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  abs = Math.abs,
  sin = Math.sin
const rand = (a, b) => a + Math.random() * (b - a)
const storage = {
  get(k) {
    try {
      return +localStorage.getItem('meets-v1-' + k) || 0
    } catch {
      return 0
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('meets-v1-' + k, v)
    } catch {}
  },
}
const keys = new Set(),
  held = new Map()
const down = (k) => keys.has(k) || [...held.values()].includes(k)
const less = matchMedia('(prefers-reduced-motion: reduce)').matches

// ?level=<id> starts at that level, drafts included. Those runs keep separate
// records and never reach the leaderboard.
const wanted = new URLSearchParams(location.search).get('level')
const rooms = createRooms(wanted)
const playtest = rooms.some((r) => r.id === wanted)
const startLevel = playtest ? rooms.findIndex((r) => r.id === wanted) : 0
const puzzles = {}
const roomAt = (x) => rooms.findIndex((r) => x < r.stop)
const hasNext = (i) => i < rooms.length - 1
const world = {
  mode: 'ready',
  t: 0,
  anim: 0,
  camera: 0,
  ready: false,
  loading: false,
  boss: null,
  castPick: null,
  level: 0,
  clear: null,
  wipe: null,
  player1: 'max',
  muted: !!storage.get('muted'),
  beat: 0,
  nextBeat: 0,
  nextAside: 0,
  difficulty: Object.keys(profiles)[storage.get('difficulty') - 1] ?? 'normal',
}
function recordKey(id = 'campaign') {
  // A different route deserves its own full-run record. Preserve individual room times.
  const key = id === 'campaign' ? 'campaign-' + fullGame : id
  return (playtest ? 'playtest-' : 'next-v1-') + world.difficulty + '-' + key
}
const roster = Object.keys(characters.heroes)
world.player1 = roster[0]
try {
  const last = localStorage.getItem('next-employee')
  if (roster.includes(last)) world.player1 = last
} catch {}

export {
  rooms,
  playtest,
  startLevel,
  world,
  art,
  characters,
  $,
  roomAt,
  storage,
  ground,
  profiles,
  clamp,
  less,
  recordKey,
  abs,
  c,
  sin,
  roster,
  W,
  H,
  rand,
  keys,
  held,
  puzzles,
  hasNext,
  step,
  down,
  deadline,
  game,
}
