import files from '../src/generated.json'
import profiles from '../src/difficulty.json'
import { createRooms } from '../src/route.js'
import { createLayout } from '../src/layout.js'
import { outline } from './outline.js'

const rooms = createRooms()
const layout = createLayout(rooms, profiles.normal, (x, range, kind, p) => ({ x, kind, y: p?.y ?? 720 }))
const live = [...rooms.map((r) => r.id), 'boss']
const proposed = [...live]
proposed.splice(live.indexOf('kitchen'), 0, 'qa', 'deploy')
const el = (id) => document.getElementById(id)
const num = (n) => String(n).padStart(2, '0')
const fmt = (n) => n.toLocaleString('en-US')
const img = (key) => '<img alt="" src="' + files[key] + '">'
el('slice').src = files.pizza
let draft = false
let selected = live[0]

function button(parent, html, active, fn) {
  const b = document.createElement('button')
  b.innerHTML = html
  b.setAttribute('aria-pressed', String(active))
  b.onclick = fn
  parent.append(b)
  return b
}

function drawLayout(room, index) {
  const start = room.start,
    width = room.sections.at(-1).stop - start
  const scale = 1100 / width
  const X = (x) => (x - start) * scale
  const Y = (y) => 46 + y * 0.135
  const inside = (x) => x >= start && x < start + width
  const span = room.sections[index]
  let svg =
    '<svg viewBox="0 0 1100 176" role="img" aria-label="Side view of platforms, pizza, enemies and checkpoints at spawn">'
  const rect = (x, y, w, h, fill, r = 0) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    r +
    '" fill="' +
    fill +
    '"/>'
  const icon = (id, x, y, size) =>
    '<image href="' +
    files[id] +
    '" x="' +
    (X(x) - size / 2) +
    '" y="' +
    (Y(y) - size) +
    '" width="' +
    size +
    '" height="' +
    size +
    '"/>'
  svg += rect(X(span.start), 0, (span.stop - span.start) * scale, 176, '#604465')
  for (const [i, s] of room.sections.entries()) {
    svg += rect(X(s.start), 0, 1, 176, '#fff3')
    svg +=
      '<text x="' +
      (X(s.start) + 9) +
      '" y="19" font-size="14" font-family="Lilita" fill="' +
      (i === index ? '#ffcb48' : '#dfc5e6') +
      '">' +
      num(i + 1) +
      '</text>'
  }
  svg += rect(0, Y(720), 1100, 33, '#126569') + rect(0, Y(720), 1100, 5, '#ffcc89')
  for (const [l, r] of layout.gaps)
    if (inside(l)) svg += rect(X(l), Y(720), (r - l) * scale, 33, '#1c1429')
  for (const p of layout.platforms.filter((p) => inside(p.x))) {
    if (p.lift || p.travel)
      svg += rect(
        X(p.x - p.travel),
        Y(p.y - p.lift),
        scale * (p.w + 2 * p.travel),
        7 + p.lift * 0.27,
        '#fff3',
        4,
      )
    svg += rect(
      X(p.x),
      Y(p.y),
      p.w * scale,
      7,
      p.fragile ? '#ff8568' : p.gate ? '#cf9dff' : '#7be8d3',
      2,
    )
  }
  for (const o of layout.loot)
    if (inside(o.x)) {
      if (o.type === 'coffee') svg += icon('coffee', o.x, o.y + 50, 20)
      else svg += '<circle cx="' + X(o.x) + '" cy="' + Y(o.y) + '" r="3.4" fill="#ffcb48"/>'
    }
  for (const e of layout.foes) if (inside(e.x)) svg += icon(e.kind, e.x, e.y, 29)
  for (const a of layout.chairs) if (inside(a.x)) svg += icon('chair', a.x, 720, 29)
  for (const z of layout.traffic)
    if (inside(z.from))
      z.lanes.forEach((lane, i) => {
        const x = z.from + ((z.to - z.from) * (i + 1)) / (z.lanes.length + 1)
        svg += icon(lane === 'bus' ? 'schoolBus' : i % 2 ? 'carOrange' : 'carLavender', x, 720, lane === 'bus' ? 62 : 34)
        svg += '<text x="' + X(x) + '" y="' + (Y(720) - 36) + '" font-size="14" text-anchor="middle" fill="#ffcb48">' +
          (lane === 'right' ? '→' : '←') + '</text>'
      })
  for (const p of layout.pots) if (inside(p.x)) svg += icon('pot', p.x, 720, 24)
  for (const b of layout.buttons)
    if (inside(b.x)) svg += rect(X(b.x) - 6, Y(b.p.y) - 6, 12, 6, '#ff556c', 2)
  for (const flag of layout.flags)
    if (inside(flag)) {
      svg += rect(X(flag), Y(720), 2, 24, '#fff6e6') + rect(X(flag), Y(720) + 3, 11, 8, '#78ffd9')
    }
  svg += icon('max-run', room.start + (room.start ? 140 : 318), 720, 28)
  el('diagram').innerHTML = svg + '</svg>'
  const svgWidth = el('diagram').firstElementChild.getBoundingClientRect().width
  el('diagram').scrollLeft =
    ((X(span.start) + X(span.stop)) / 2200) * svgWidth - el('diagram').clientWidth / 2
}

function select(id) {
  selected = id
  const data = outline[id]
  const route = draft ? proposed : live
  const room = rooms.find((r) => r.id === id)
  const boss = id === 'boss'
  for (const b of el('route').children) b.setAttribute('aria-pressed', String(b.dataset.id === id))
  el('status').textContent =
    (draft ? 'Proposed order' : 'Live route') +
    '  /  ' +
    num(route.indexOf(id) + 1) +
    '  /  ' +
    data.pace
  el('name').textContent = room?.name ?? data.name
  el('premise').textContent = data.premise
  if (room) {
    const inside = (x) => x >= room.start && x < room.stop
    const count = layout.loot.filter((o) => inside(o.x) && o.type === 'pizza').length
    const flags = layout.flags.filter(inside).length
    el('stats').innerHTML =
      '<span>' +
      img('pizza') +
      count +
      ' slices</span><span>' +
      flags +
      ' flags</span><span>' +
      fmt(room.sections.at(-1).stop - room.start) +
      ' px</span>'
  } else el('stats').textContent = boss ? '3 hits  /  3 hearts' : 'Concept only'
  el('steps').replaceChildren()
  function focus(i) {
    const [name, action, joke] = data.steps[i]
    const span = room?.sections[i]
    el('part').textContent =
      (boss ? 'Round ' : 'Section ') +
      num(i + 1) +
      (span
        ? '   /   ' + fmt(span.start - room.start) + ' – ' + fmt(span.stop - room.start) + ' px'
        : '')
    el('section').textContent = name
    el('action').textContent = action
    el('label').textContent = boss ? 'From the CEO' : 'Proposed office signage'
    el('joke').textContent = joke
    for (const [k, b] of [...el('steps').children].entries())
      b.setAttribute('aria-pressed', String(k === i))
    if (room) drawLayout(room, i)
    else {
      const parts = data.steps.map(
        ([step], j) => '<b class="' + (i === j ? 'active' : '') + '">' + step + '</b>',
      )
      el('diagram').innerHTML = '<div class="flow">' + img(data.prop) + parts.join(' → ') + '</div>'
      const active = el('diagram').querySelector('.active')
      el('diagram').scrollLeft = active.offsetLeft - (el('diagram').clientWidth - active.clientWidth) / 2
    }
  }
  data.steps.forEach(([name], i) =>
    button(el('steps'), num(i + 1) + ' · ' + name, i === 0, () => focus(i)),
  )
  focus(0)
  el('note').textContent = draft
    ? 'Draft only. QA and deployment would come between the meeting and the kitchen. Test the two-minute deadline again before adding both.'
    : room
      ? 'Starting positions from the game. Gold dots mark pizza, mint flags mark checkpoints, purple platforms need sign-off and coral boxes collapse.'
      : 'Normal difficulty. Losing the fight restarts it here.'
}

function showRoute(expanded) {
  draft = expanded
  el('current').setAttribute('aria-pressed', String(!draft))
  el('draft').setAttribute('aria-pressed', String(draft))
  el('route').replaceChildren()
  for (const [i, id] of (draft ? proposed : live).entries()) {
    const data = outline[id]
    const name = rooms.find((r) => r.id === id)?.name ?? data.name
    const html =
      img(data.prop) +
      '<span>' +
      num(i + 1) +
      ' &nbsp; ' +
      (data.concept ? 'CONCEPT' : id === 'boss' ? 'BOSS' : 'PLAYABLE') +
      '</span><b>' +
      name +
      '</b>'
    const b = button(el('route'), html, id === selected, () => select(id))
    b.dataset.id = id
    b.style.backgroundImage = 'url("' + files[data.art] + '")'
    if (data.concept) b.className = 'concept'
  }
  select(draft ? 'qa' : live.includes(selected) ? selected : live[0])
}
el('current').onclick = () => showRoute(false)
el('draft').onclick = () => showRoute(true)
showRoute(false)
