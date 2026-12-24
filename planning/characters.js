import characters from '../src/characters.json'
import art from '../src/generated.json'
import profiles from './profiles.json'

const byId = (id) => document.getElementById(id)
const dialog = document.querySelector('dialog')
if (location.protocol === 'file:') {
  document.querySelector('.brand').removeAttribute('href')
  document.querySelectorAll('nav a[href]').forEach((link) => link.remove())
}
byId('slice').src = art.pizza

const labels = {
  idle: 'Idle', step: 'Step', run: 'Run', hero: 'Stride', air: 'Jump', bend: 'Bend',
  duck: 'Duck', slip: 'Slip', panic: 'Panic', flinch: 'Flinch', recoil: 'Recoil',
  blink: 'Blink', glance: 'Glance', stare: 'Stare', shut: 'Portrait blink', talk: 'Talk',
  clearCheer: 'Level clear', clearSettle: 'Level clear · Settle', bossCheer: 'Boss defeated',
  bossLeap: 'Boss defeated · Jump',
}
const cast = []
for (const [id, hero] of Object.entries(characters.heroes)) {
  const frames = { ...hero.frames }
  if (hero.lids) frames.shut = frames.stare
  const keys = [...Object.keys(labels).filter((k) => frames[k]), ...Object.keys(frames).filter((k) => !labels[k])]
  cast.push({
    id, name: hero.name, role: 'Hero', portrait: id + '-hero', lines: hero.lines,
    poses: keys.map((key) => ({
      label: labels[key] ?? key,
      image: id + '-' + (key === 'shut' ? 'stare' : key),
      lids: key === 'shut' ? hero.lids : null,
    })),
  })
}
const villainLabels = {
  base: 'Idle', flare: 'Quills up', hold: 'Quills raised',
  lookBack: 'Look back', 'wind-up': 'Wind-up', letter: 'Flying envelope',
  shuffle: 'Shuffle', sneak: 'Sneak', stand: 'Stand', windup: 'Windup',
  extended: 'Charge 1', passing: 'Charge 2', skid: 'Skid', impact: 'Stomped', flat: 'Flattened',
  wingsUp: 'Wings up', glide: 'Glide', wingsDown: 'Wings down', recovery: 'Recovery',
}
function poseLabel(key, paired) {
  const phase = key.replace(/Empty$/, '')
  const label = villainLabels[phase] ?? phase.replace(/([A-Z0-9])/g, ' $1').replace(/^./, c => c.toUpperCase())
  return paired ? label + (key === phase ? ' · Pizza' : ' · Empty') : label
}
for (const [id, villain] of Object.entries(characters.villains)) {
  const name = villain.name ?? ({ manager: 'The Manager', scope: 'Scope Creep' }[id] ?? id)
  const poses = villain.frames
    ? Object.keys(villain.frames).map(key => ({
        label: poseLabel(key, !!villain.frames[key.replace(/Empty$/, '') + 'Empty']),
        image: key === villain.portrait ? id : id + '-' + key,
      }))
    : [{ label: 'Patrol', image: id }]
  if (villain.squash !== undefined) {
    poses.push(
      { label: 'Stomped', image: 'squash' + (2 * villain.squash) },
      { label: 'Flattened', image: 'squash' + (2 * villain.squash + 1) },
    )
  }
  if (villain.galleryAnimation) {
    const { label, thumbnail, durationMs } = villain.galleryAnimation
    poses.push({
      label, image: id + '-animation', durationMs,
      thumbnail: thumbnail === villain.portrait ? id : id + '-' + thumbnail,
    })
  }
  cast.push({ id, name, role: 'Villain', portrait: id, poses, lines: villain.lines })
}
// Match Bill's head width in the tornado. The original portraits have a tighter crop.
const chairScale = 0.75
const spin = [0, 1, 2, 3].map(i => ({ label: 'Spin ' + (i + 1), image: 'billSpin' + i, durationMs: 65 }))
const dizzy = [
  { label: 'Dizzy left', image: 'billDizzyLeft', durationMs: 300, scale: chairScale },
  { label: 'Dizzy right', image: 'billDizzyRight', durationMs: 300, scale: chairScale },
]
const spinUp = { label: 'Spin-up', image: 'billSpinUp', durationMs: 180, scale: chairScale }
const headBoop = { label: 'Head boop', image: 'billHeadBoop', durationMs: 480, scale: chairScale }
const attack = [
  { image: 'billPoint', durationMs: 700, scale: chairScale },
  spinUp,
  ...Array(6).fill(spin).flat(),
  { image: 'billSpin0', durationMs: 110 },
  { ...spinUp, durationMs: 90 },
  ...dizzy, ...dizzy, headBoop,
]
// The executive suite loads the boss separately from the roaming villains.
cast.push({
  id: 'ceo', name: 'The CEO', role: 'Boss', portrait: 'ceo0',
  poses: [
    ...['Idle', 'Point', 'Hit', 'Defeated'].map((label, i) => ({ label, image: 'ceo' + i, scale: 0.60 })),
    spinUp, ...spin, ...dizzy, headBoop,
    {
      label: 'Tornado attack', image: 'billSpin0', sequence: attack,
      durationMs: attack.reduce((total, frame) => total + frame.durationMs, 0),
    },
  ],
})

// Names, stories and abilities for the cheat sheet live in profiles.json.
for (const member of cast) {
  const profile = profiles[member.id] ?? {}
  Object.assign(member, profile, {
    name: profile.name ?? member.name,
    role: profile.tier === 'boss' ? 'Boss' : member.role,
    quote: profile.quote ?? member.lines?.[0] ?? '',
  })
  if (Array.isArray(member.quote)) member.quote = member.quote.join(' ')
}

function picture(key) {
  const img = new Image()
  img.alt = ''
  img.src = art[key]
  return img
}

function poseImage({ image, lids, thumbnail, scale }, inGrid = false) {
  const img = picture(inGrid && thumbnail ? thumbnail : image)
  if (!inGrid && image.startsWith('billSpin')) img.style.objectPosition = 'center bottom'
  if (scale && !inGrid) {
    img.style.objectPosition = 'center bottom'
    img.style.transformOrigin = 'center bottom'
    img.style.transform = 'scale(' + scale + ')'
  }
  if (!lids) return img
  // Match the selection blink in src/cast.js, in the portrait's original crop coordinates.
  const [x, y, height, row] = lids
  const blink = picture('blinks')
  const canvas = document.createElement('canvas')
  Promise.all([img.decode(), blink.decode()]).then(() => {
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext('2d')
    const scale = canvas.height / height
    ctx.drawImage(img, 0, 0)
    ctx.drawImage(blink, 0, row * 140, 260, 140, x * scale, y * scale, 260 * scale, 140 * scale)
  })
  return canvas
}

function element(tag, text, className = '') {
  const el = document.createElement(tag)
  el.textContent = text
  el.className = className
  return el
}

function abilityRow([name, detail, status]) {
  const row = document.createElement('li')
  const kind = !status ? 'live' : status === 'Idea' ? 'idea' : 'planned'
  const label = { live: 'In game', idea: 'Idea', planned: 'Planned · ' + status }[kind]
  const title = element('strong', name)
  title.append(element('span', label, 'status ' + kind))
  row.append(title, element('p', detail))
  return row
}

function showProfile(member) {
  byId('portrait').replaceChildren(picture(member.portrait))
  byId('portrait').dataset.member = member.id
  byId('tagline').textContent = [member.role, member.species, member.job].filter(Boolean).join(' · ')
  byId('story').textContent = member.story ?? 'No story yet. Add one to planning/profiles.json.'
  byId('quote').textContent = member.quote && '“' + member.quote + '”'
  const facts = [['Look', member.look], ['How to beat', member.beat], ['Old name', member.formerly]]
  byId('facts').replaceChildren(...facts.filter(([, value]) => value)
    .flatMap(([term, value]) => [element('dt', term), element('dd', value)]))
  const abilities = (member.abilities ?? []).map(abilityRow)
  byId('abilities').replaceChildren(...(abilities.length ? abilities : [element('li', 'No abilities listed yet.')]))
}

let current, index, timer
function select(member) {
  current = member
  for (const button of document.querySelectorAll('#roster button'))
    button.setAttribute('aria-pressed', button.dataset.id === member.id)
  byId('name').textContent = member.name
  showProfile(member)
  byId('total').textContent = member.poses.length + (member.poses.length === 1 ? ' pose' : ' poses')
  byId('slideshow').hidden = member.poses.length < 2
  byId('poses').replaceChildren(...member.poses.map((pose, i) => {
    const button = document.createElement('button')
    const frame = document.createElement('span')
    frame.append(poseImage(pose, true))
    button.append(frame, pose.label.replace(' · ', '\n· '))
    button.onclick = () => openViewer(i)
    return button
  }))
}

const groups = {}
for (const [role, title] of [['Hero', 'Heroes'], ['Villain', 'Common villains'], ['Boss', 'Bosses']]) {
  const members = cast.filter((member) => member.role === role)
  const group = document.createElement('div')
  group.className = 'group'
  group.style.setProperty('--count', members.length)
  const cards = element('div', '', 'cards')
  group.append(element('h2', title), cards)
  groups[role] = cards
  byId('roster').append(group)
}
for (const member of cast) {
  const button = document.createElement('button')
  button.dataset.id = member.id
  button.className = member.role.toLowerCase()
  button.innerHTML = `
    <span class="portrait"></span>
    <span class="identity"><span></span>
      <small><svg aria-hidden="true"><use href="#${button.className}"/></svg>${member.role}</small>
    </span>
    <svg class="check" aria-hidden="true"><use href="#check"/></svg>`
  button.querySelector('.portrait').append(picture(member.portrait))
  button.querySelector('.identity span').textContent = member.name
  button.onclick = () => {
    select(member)
    history.replaceState(null, '', '#' + member.id)
    // On small screens the roster fills the view, so bring the profile up.
    if (byId('profile').getBoundingClientRect().top > innerHeight * 0.6)
      byId('profile').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' })
  }
  groups[member.role].append(button)
}
const linked = () => cast.find((member) => member.id === location.hash.slice(1))
select(linked() ?? cast[0])
onhashchange = () => linked() && select(linked())

let frameTimer
function show(i) {
  clearTimeout(frameTimer)
  const count = current.poses.length
  index = (i + count) % count
  const pose = current.poses[index]
  const preview = byId('preview')
  if (pose.sequence) {
    const frames = pose.sequence.map(frame => poseImage(frame))
    function draw(n) {
      preview.replaceChildren(frames[n])
      frameTimer = setTimeout(() => draw((n + 1) % frames.length), pose.sequence[n].durationMs)
    }
    draw(0)
  } else {
    preview.replaceChildren(poseImage(pose))
  }
  byId('pose').textContent = pose.label
  byId('number').textContent = (index + 1) + ' / ' + count
}

function queueNext() {
  timer = setTimeout(() => {
    show(index + 1)
    queueNext()
  }, current.poses[index].durationMs ?? 1000)
}

function play(enabled) {
  clearTimeout(timer)
  timer = null
  if (enabled) queueNext()
  byId('toggle').textContent = enabled ? 'Pause' : 'Play poses'
}

function openViewer(i, autoplay = false) {
  byId('character').textContent = current.name
  for (const id of ['prev', 'next', 'toggle']) byId(id).hidden = current.poses.length < 2
  show(i)
  play(autoplay)
  dialog.showModal()
}

function step(offset) {
  play(false)
  show(index + offset)
}

byId('slideshow').onclick = () => openViewer(0, true)
byId('toggle').onclick = () => play(!timer)
byId('prev').onclick = () => step(-1)
byId('next').onclick = () => step(1)
byId('close').onclick = () => dialog.close()
dialog.onclose = () => {
  clearTimeout(frameTimer)
  play(false)
}
dialog.onclick = (event) => {
  if (event.target === dialog) dialog.close()
}
dialog.onkeydown = (event) => {
  if (event.key === 'ArrowLeft') step(-1)
  if (event.key === 'ArrowRight') step(1)
}
