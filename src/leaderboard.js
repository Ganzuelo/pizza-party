import { $, world, rooms } from './context.js'

const board = $('#board')
const division = $('#division')
const form = $('#shareRun')
const nickname = $('#nickname')
const status = $('#boardStatus')
const table = $('#board table')
const hosted = /^https?:$/.test(location.protocol)
const seconds = ms => (ms / 1000).toFixed(3) + ' s'
let run
let request

// randomUUID is unavailable on plain HTTP LAN connections.
function runId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 15) | 64
  bytes[8] = (bytes[8] & 63) | 128
  return Array.from(bytes, (n, i) =>
    ([4, 6, 8, 10].includes(i) ? '-' : '') + n.toString(16).padStart(2, '0')).join('')
}

export function captureWin() {
  run = hosted && world.mode === 'won' && !world.boss?.practice ? {
    id: runId(), campaignId: rooms.map(room => room.id).join('-'),
    difficulty: world.difficulty, ms: Math.round(world.t * 1000), slices: world.slices,
  } : null
  $('#postScore').hidden = !run
}

async function refresh(post = false) {
  request?.abort()
  const current = request = new AbortController()
  const share = run && !run.posted && run.difficulty === division.value
  form.hidden = !share
  if (share) $('#runInfo').textContent = 'Your run · ' + seconds(run.ms) + ' · ' + run.slices + ' slices'
  table.hidden = true
  status.textContent = post ? 'Posting…' : 'Loading…'
  division.disabled = nickname.disabled = $('#shareRun button').disabled = post
  try {
    const response = await fetch('./api/leaderboard?difficulty=' + division.value, {
      signal: AbortSignal.any([current.signal, AbortSignal.timeout(10000)]),
      ...(post && {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...run, name: nickname.value.trim() }),
      }),
    })
    if (!current.signal.aborted) $('#temporaryBoard').hidden = response.headers.get('X-Board-Mode') !== 'temporary'
    if (!response.ok) throw new Error()
    const rows = await response.json()
    if (current.signal.aborted) return
    const body = table.tBodies[0]
    body.replaceChildren()
    rows.forEach(({ name, ms, slices }, index) => {
      const row = body.insertRow()
      for (const value of [index + 1, name, seconds(ms), slices]) row.insertCell().textContent = value
    })
    table.hidden = !rows.length
    if (post) run.posted = form.hidden = true
    status.textContent = run?.posted && division.value === run.difficulty
      ? 'Time posted! Showing the top 10.' : rows.length ? '' : 'No times yet. Be the first!'
  } catch {
    if (!current.signal.aborted) status.textContent = 'Leaderboard unavailable. Try again later.'
  } finally {
    if (request === current) division.disabled = nickname.disabled = $('#shareRun button').disabled = false
  }
}

$('#scores').hidden = !hosted
$('#scores').onclick = $('#postScore').onclick = () => {
  division.value = world.difficulty
  refresh()
  board.showModal()
}
division.onchange = () => refresh()
$('#boardClose').onclick = () => board.close()
board.onclose = () => request?.abort()
form.onsubmit = event => {
  event.preventDefault()
  if (!/^[\p{L}\p{N}][\p{L}\p{N} _.-]{0,15}$/u.test(nickname.value.trim())) {
    status.textContent = 'Start with a letter or number. Spaces, dots, dashes and underscores are OK.'
    return
  }
  refresh(true)
}
