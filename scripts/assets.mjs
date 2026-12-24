import sharp from 'sharp'
import { createHash } from 'node:crypto'
import { mkdir, access, readdir, readFile, writeFile, unlink } from 'node:fs/promises'

const dir = 'public/art'
await mkdir(dir, { recursive: true })
const files = Object.create(null)
const sources = new Map()
async function image(key, source, height, rect, animated = false) {
  if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(key) || !/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(source))
    throw Error('Expected a simple PNG name for ' + key)
  if (files[key]) throw Error('Duplicate asset ID ' + key)
  if (rect && rect.length !== 4) throw Error('Expected left, top, width and height for ' + key)
  const filename = source + (animated ? '.gif' : '.png')
  if (!sources.has(filename)) sources.set(filename, await readFile('assets/' + filename))
  const data = sources.get(filename)
  const hash = createHash('sha256')
    .update(data)
    .update(JSON.stringify([height, rect, 90]))
    .digest('hex')
    .slice(0, 12)
  const path = 'art/' + key + '-' + hash + '.webp'
  files[key] = path
  const target = 'public/' + path

  if (
    await access(target).then(
      () => true,
      () => false,
    )
  )
    return
  let pipeline = sharp(data, { animated })
  if (rect) {
    const [left, top, width, height] = rect
    pipeline = pipeline.extract({ left, top, width, height })
  }
  if (height) pipeline = pipeline.resize({ height })
  await pipeline.webp({ quality: 90, alphaQuality: 97 }).toFile(target)
}
const { heroes, villains } = JSON.parse(await readFile('src/characters.json', 'utf8'))
const clips = JSON.parse(await readFile('src/clips.json', 'utf8'))
const required = new Set(['idle', 'blink', 'stare', 'glance', 'talk'])
for (const clip of Object.values(clips)) {
  for (const [key, duration] of clip.frames) {
    if (!(duration > 0)) throw Error('Invalid frame duration for ' + key)
    if (key !== 'shut') required.add(key)
  }
}
for (const [id, h] of Object.entries(heroes)) {
  if (!h.name || !h.lines?.length || !h.title || !h.badge) throw Error('Missing hero details for ' + id)
  for (const key of required) if (!h.frames[key]) throw Error(id + ' needs a ' + key + ' frame')
}
for (const [id, v] of Object.entries(villains)) {
  if (
    !['patrol', 'copy', 'grow', 'swoop', 'stationary', 'quills', 'throw'].includes(v.movement) ||
    !v.lines?.length ||
    !v.height ||
    typeof v.stomp !== 'boolean' ||
    !Number.isFinite(v.hop)
  )
    throw Error('Invalid villain definition for ' + id)
}
for (const name of new Set(['suite', 'serverRoom', ...Object.values(heroes).map((h) => h.title)]))
  await image(name, name, 900)
for (const [id, v] of Object.entries(villains)) {
  if (v.galleryAnimation)
    await image(id + '-animation', v.galleryAnimation.source, null, null, true)
  if (!v.frames) {
    await image(id, v.source, 384)
    continue
  }
  if (!v.frames[v.portrait]) throw Error('Missing portrait pose for ' + id)
  const patrol = v.motion?.patrol
  if (patrol && (!patrol.poses?.length || !v.frames[patrol.turnPose] ||
      !Number.isFinite(patrol.stride) || patrol.stride <= 0 ||
      !Number.isFinite(patrol.turnSeconds) || patrol.turnSeconds <= 0))
    throw Error('Invalid patrol animation for ' + id)
  for (const track of Object.values(v.motion ?? {})) {
    for (const pose of track.poses ?? []) {
      if (!v.frames[pose]) throw Error(id + ' needs a ' + pose + ' frame')
    }
  }
  for (const [pose, [source, ...rect]] of Object.entries(v.frames)) {
    // The game uses the bare ID for patrols. Keep that alias for the portrait.
    const key = pose === v.portrait ? id : id + '-' + pose
    await image(key, source, rect.length ? Math.min(384, rect[3]) : 384, rect.length ? rect : null)
  }
}
await image('elevator', 'elevatorSquare', 1080, [21, 24, 946, 1550])
await image('coffee', 'coffee', 384)
await image('cooler', 'waterCoolerHero', 512, [60, 40, 770, 1624])
await image('coolerBase', 'waterCoolerHeroSpilled', 328, [64, 30, 620, 844])
await image('coolerSpill', 'waterCoolerHeroSpilled', 210, [750, 330, 962, 550])
await image('pizza', 'pizza', 204, [106, 12, 1078, 1230])
await image('schoolBusKid', 'schoolBusKidV2', 160)
await image('blinks', 'blinks')
for (const [id, h] of Object.entries(heroes)) {
  for (const [key, [source, ...rect]] of Object.entries(h.frames))
    await image(id + '-' + key, source, 384, rect.length ? rect : null)
  await image(id + '-badge', h.badge, 600)
}
for (const [i, rect] of [
  [19, 0, 596, 619],
  [629, 0, 625, 619],
  [20, 623, 601, 631],
  [647, 638, 607, 616],
].entries())
  await image('ceo' + i, 'ceo', 472, rect)
for (const [key, rect] of [
  ['billPoint', [0, 0, 672, 642]],
  ['billDizzyLeft', [672, 0, 672, 642]],
  ['billDizzyRight', [0, 672, 672, 642]],
])
  await image(key, 'billChair', 472, rect)
await image('billSpinUp', 'billReactions', 472, [0, 0, 672, 642])
await image('billHeadBoop', 'billReactions', 472, [672, 0, 672, 642])
for (const [i, rect] of [
  [0, 0, 672, 642],
  [672, 0, 672, 642],
  [0, 672, 672, 642],
  [672, 672, 672, 642],
].entries())
  await image('billSpin' + i, 'billSpin', 472, rect)
for (const [i, rect] of [
  [30, 48, 686, 454],
  [746, 198, 753, 286],
  [25, 527, 648, 469],
  [715, 704, 795, 273],
].entries())
  await image('squash' + i, 'squash', i % 2 ? 144 : 256, rect)
for (const [key, h, rect] of [
  ['chair', 360, [99, 23, 456, 613]],
  ['pot', 240, [632, 187, 597, 397]],
  ['laptop', 126, [11, 907, 605, 151]],
  ['box', 126, [623, 896, 625, 156]],
])
  await image(key, 'props', h, rect)
for (const [i, [x, y]] of [
  [483, 397],
  [1090, 456],
].entries())
  await image('book' + i, 'binders', null, [x, y, 390, 79])
for (const [key, y] of [
  ['meeting', 546],
  ['kitchen', 554],
]) {
  await image(key + 'Wall', key, null, [0, 0, 2172, y])
  await image(key + 'Desk', key, null, [0, y, 2172, 724 - y])
}
for (const [key, source] of [
  ['commuteStart-max', 'commuteStartMax'],
  ['commuteStart-anita', 'commuteStartAnita'],
  ['commuteMiddle', 'commuteMiddle'],
  ['commuteShops', 'commuteShops'],
  ['commutePlaza', 'commutePlaza'],
  ['commuteEnd', 'commuteEnd'],
])
  await image(key, source)
// Trial backgrounds for ?level=commute-nano. Each file is named after the panel it replaces.
// Any size works: it is cropped to 16:9 from the center.
for (const file of (await readdir('assets/commute-nano').catch(() => [])).sort()) {
  const [, panel, hero, type] = file.match(/^(commute(?:Start|Middle|Shops|Plaza|End))(Max|Anita)?\.(png|jpe?g|webp)$/) ?? []
  if (!type) {
    if (!file.startsWith('.')) console.warn('Skipped assets/commute-nano/' + file + ': no panel has that name')
    continue
  }
  const key = panel + '-nano' + (hero ? '-' + hero.toLowerCase() : '')
  if (files[key]) throw Error('Two files for ' + key + ' in assets/commute-nano')
  const data = await readFile('assets/commute-nano/' + file)
  files[key] = 'art/' + key + '-' + createHash('sha256').update(data).digest('hex').slice(0, 12) + '.webp'
  await sharp(data).resize(1600, 900, { fit: 'cover' }).webp({ quality: 90 }).toFile('public/' + files[key])
}
await image('manhole', 'manhole', 84)
for (const key of ['carLavender', 'carOrange']) await image(key, key, 528)
await image('schoolBus', 'schoolBus', 660)
await image('officeWall', 'office', 694, [0, 0, 1672, 725])
await image('officeDesk', 'office', 206, [172, 725, 1328, 216])
const manifest = JSON.stringify(files, null, 2)
const prior = await readFile('src/generated.json', 'utf8').catch(() => null)
if (prior !== manifest) {
  // Vite copies the entire public directory. Retire only our own superseded outputs.
  const current = new Set(Object.values(files))
  for (const old of Object.values(JSON.parse(prior ?? '{}'))) {
    if (current.has(old) || !/^art\/[\w-]+-[\da-f]{12}\.webp$/.test(old)) continue
    await unlink('public/' + old).catch((err) => {
      if (err.code !== 'ENOENT') throw err
    })
  }
  await writeFile('src/generated.json', manifest)
}
console.log(Object.keys(files).length, 'WebP assets ready')
