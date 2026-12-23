// Run from the Pizza Party project root. Planning needs only Node. Checking uses project Sharp.
import { villainSheets } from './villains.mjs'
import { exportMotion } from './motion.mjs'
import { createRequire } from 'node:module'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'

const [command, role, id, input] = process.argv.slice(2)
if (!['plan', 'check'].includes(command) || !['hero', 'villain', 'charge', 'flight', 'thief', 'armored', 'legacy'].includes(role)
    || !/^[a-z][a-z0-9]*$/.test(id ?? '') || !input?.trim()) {
  throw Error('Usage: node friends.mjs plan|check hero|villain|charge|flight|thief|armored|legacy lowercaseid "description or version directory"')
}
const hero = role === 'hero'
const direction = hero ? 'RIGHT' : 'LEFT'
const model = id + '.png'
const tone = 'Original Pizza Party office platformer sprite. Match the reference rendering: dimensional stylized toy-like 3D, big expressive head, strong readable silhouette, rounded shapes, soft material detail, warm golden rim and gentle cool fill. Clear readable eyes and hands. Full character including every extremity and accessory. True transparent alpha background. No floor, cast shadow on ground, scenery, typography, captions, outlines around the sprite, watermarks, border, panel lines, motion marks or detached effects.'
const masterPose = hero
  ? 'Confident mid-run, near leg stretched behind, far shoe forward, free arm pumping, signature prop secure. A wry, determined half-smile.'
  : role === 'flight' ? 'Steady left-facing hover, both wings visible. Leave clearance around the wingtips.'
  : role === 'thief' ? 'Standing with both feet planted, wings folded, guarding one stolen slice of pizza with a sly expression.'
  : 'Standing at rest facing left, both feet planted, signature prop clearly visible, comic workplace menace.'
const sheets = []
function sheet(suffix, reference, frames) {
  sheets.push({ file: id + suffix + '.png', reference, frames })
}
if (hero) {
  sheet('Poses', 'poses.png', {
    idle: 'Relaxed standing smirk, both soles planted.',
    step: 'A passing stride with one foot underneath, the other knee beginning to lift.',
    run: 'Opposite stride to the approved run. Near leg reaches far forward and far leg kicks back.',
    air: 'Joyful jump, knees tucked, free fist raised high, big happy open mouth.'
  })
  sheet('Actions', 'maxActions.png', {
    bend: 'Alert half squat, shoulders raised, knees bent, both feet planted.',
    duck: 'Deep compact duck, sitting on heels, chin tucked, ears back, free hand protecting head, both soles planted.',
    slip: 'Just slipped into a pit. Wide eyes looking DOWN, small O mouth, feet thrust forward and free arm out.',
    panic: 'Plummeting feet first. Terrified open mouth, eyes wide, free arm reaching high, legs kicking apart and loose accessories flying up.'
  })
  sheet('Hits', 'heroHits.png', {
    flinch: 'Impact from the right. Hunch forward, knees bent, tightly shut eyes, teeth gritted, free hand to head.',
    recoil: 'Knocked back to the left, still facing right. Back arched, eyes squeezed shut, yelping, feet flung right, fingers splayed. Keep the prop. No flying pizza or stars.'
  })
  sheet('Idle', 'idle.png', {
    blink: 'Same grounded side idle as the movement sheet, eyes shut for a blink.',
    glance: 'Keep feet planted and turn eyes and head halfway toward the viewer with one raised brow.',
    stare: 'Look directly at the camera, dry deadpan expression, mouth closed. This is the selection portrait.',
    talk: 'Match the direct stare exactly with a small open speaking mouth and a knowing expression.'
  })
} else {
  sheets.push(...villainSheets(role, id))
}
const baseKey = hero ? 'hero' : 'base'
if (command === 'plan') {
  const identity = input.trim()
  const plan = {
    role, id, identity, transparent_background: true,
    model: {
      file: model, references: hero ? ['hero.png', 'anita.png'] : ['manager.png', 'scope.png'],
      prompt: [tone, 'Use reference images only for visual style. Design this new character:', identity,
        'One character only. Square canvas. Three-quarter side view facing ' + direction + '.',
        masterPose, 'Fill the canvas with a small clear margin on all four sides.'].join(' ')
    },
    sheets: sheets.map(({ file, reference, frames, direction: detail, name }) => {
      const pair = Object.keys(frames).length === 2
      const cells = pair ? ['Left', 'Right'] : ['Top left', 'Top right', 'Bottom left', 'Bottom right']
      return {
        file, references: [model, reference].filter(Boolean), order: Object.keys(frames),
        prompt: [tone, 'Reference 1 is the approved character. Preserve its exact face, markings, colors, outfit, scale and proportions. Keep props consistent except where the action explicitly changes them.', identity,
          reference && name !== 'flightEmpty' ? 'Reference 2 is only an example of gesture and rendering. Ignore its character identity, layout and number of characters.' : '',
          detail,
          pair ? 'Wide 2:1 canvas. Exactly two full bodies, one per half in one row.' : 'Square 2 by 2 atlas. Exactly four full bodies, one in each equal quadrant.',
          'Center each figure in its own cell. Leave a generous fully transparent gutter along each division and clear outer margins. Same camera, light, head scale and foot baseline across corresponding grounded poses.',
          'Three-quarter view facing ' + direction + ' unless a pose turns toward camera.',
          ...Object.values(frames).map((pose, i) => cells[i] + ' — ' + pose)
        ].filter(Boolean).join('\n')
      }
    })
  }
  console.log(JSON.stringify(plan, null, 2))
} else {
  await check(resolve(input))
}

// Real atlases can be slightly off-center. Find the nearest fully clear line near each midline.
// Ignore faint alpha noise when measuring and pad the actual crop for antialiased fur.
function split(profile, file) {
  const middle = Math.floor(profile.length / 2)
  for (let d = 0; d < profile.length * 0.12; d++) {
    for (const i of [middle - d, middle + d]) {
      if (!profile[i] && !profile[i - 1] && !profile[i + 1]) return i
    }
  }
  throw Error(file + ' has no clear central gutter. Inspect for overlap or request a better-separated sheet.')
}

async function check(dir) {
  const sharp = createRequire(resolve('package.json'))('sharp')
  const frames = {}
  const tiles = []
  const warnings = []
  const heights = { bend: 193, duck: 153, slip: 210, panic: 236, flinch: 201, recoil: 207 }
  const cols = hero ? 5 : 4
  const entries = [{ file: model, frames: { [baseKey]: '' } }, ...sheets]
  let flightSize
  const loadedTiles = new Map()
  for (const { file, frames: poses, name } of entries) {
    const png = sharp(join(dir, file))
    const { format, hasAlpha, width, height } = await png.metadata()
    if (format !== 'png' || !hasAlpha) throw Error(file + ' must be a transparent PNG')
    const flight = name === 'flight' || name === 'flightEmpty'
    if (name === 'flight') flightSize = [width, height]
    if (name === 'flightEmpty' && (width !== flightSize[0] || height !== flightSize[1]))
      throw Error(file + ' needs the same dimensions as the loaded flight sheet')
    const threshold = flight ? 13 : 48
    const keys = Object.keys(poses)
    const ratio = keys.length === 2 ? 2 : 1
    if (Math.abs(width / height / ratio - 1) > 0.2) warnings.push(file + ' has unusual proportions')
    const alpha = await png.extractChannel('alpha').raw().toBuffer()
    const ys = new Uint8Array(height)
    for (let i = 0; i < alpha.length; i++) if (alpha[i] >= threshold) ys[Math.floor(i / width)] = 1
    const rows = keys.length === 4 ? [0, split(ys, file), height] : [0, height]
    for (let row = 0; row < rows.length - 1; row++) {
      const y0 = rows[row], y1 = rows[row + 1]
      const xs = new Uint8Array(width)
      for (let i = y0 * width; i < y1 * width; i++) if (alpha[i] >= threshold) xs[i % width] = 1
      const cuts = keys.length > 1 ? [0, split(xs, file), width] : [0, width]
      for (let col = 0; col < cuts.length - 1; col++) {
        const key = keys[row * 2 + col]
        const x0 = cuts[col], x1 = cuts[col + 1]
        let l = x1, t = y1, r = x0, b = y0, clear = 0, ink = 0
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
          const a = alpha[y * width + x]
          if (!a) clear++
          if (a < threshold) continue
          ink++
          l = Math.min(l, x); t = Math.min(t, y)
          r = Math.max(r, x); b = Math.max(b, y)
        }
        const area = (x1 - x0) * (y1 - y0)
        if (ink < area * 0.02 || clear < area * 0.05) throw Error(file + ' / ' + key + ' looks empty or opaque')
        if (l === x0 || r === x1 - 1 || t === y0 || b === y1 - 1) warnings.push(key + ' touches a cell edge')
        const pad = Math.ceil((b - t + 1) * 0.018)
        let left = Math.max(x0, l - pad), top = Math.max(y0, t - pad)
        let w = Math.min(x1, r + pad + 1) - left, h = Math.min(y1, b + pad + 1) - top
        if (name === 'flightEmpty') {
          const loaded = frames[key.slice(0, -'Empty'.length)]
          ;[, left, top, w, h] = loaded
          if (l < left || t < top || r >= left + w || b >= top + h)
            throw Error(key + ' spills outside the matching loaded frame. Re-align the empty sheet.')
        }
        frames[key] = [file.slice(0, -4), left, top, w, h]
        const n = tiles.length / 2
        const x = n % cols * 250, y = Math.floor(n / cols) * 242
        const target = Math.round((heights[key] ?? 218) * 0.8)
        const { data, info } = await sharp(join(dir, file)).extract({ left, top, width: w, height: h })
          .resize(238, target, { fit: 'inside' }).png().toBuffer({ resolveWithObject: true })
        if (name === 'flight') loadedTiles.set(key, data)
        if (name === 'flightEmpty' && data.equals(loadedTiles.get(key.replace(/Empty$/, ''))))
          throw Error(key + ' looks identical to the loaded pose. Check that only the loaded beak carries pizza.')
        tiles.push({ input: data, left: x + Math.floor((250 - info.width) / 2), top: y + 203 - info.height })
        const caption = '<svg width="250" height="36"><path d="M10 1H240" stroke="#92809e"/><text x="125" y="25" font-size="17" font-family="sans-serif" text-anchor="middle" fill="white">' + key + '</text></svg>'
        tiles.push({ input: Buffer.from(caption), left: x, top: y + 203 })
      }
    }
  }
  if (hero) {
    const clips = JSON.parse(await readFile('src/clips.json', 'utf8'))
    const needed = new Set(['idle', 'blink', 'glance', 'stare', 'talk'])
    for (const clip of Object.values(clips)) for (const [key] of clip.frames) if (key !== 'shut') needed.add(key)
    const missing = [...needed].filter(key => !frames[key])
    if (missing.length) throw Error('Additional frames required by this game: ' + missing.join(', '))
  }
  if (!hero) await exportMotion({ dir, id, role, frames, sheets, warnings, sharp })
  const review = { role, id, frames, warnings }
  const height = Math.ceil(Object.keys(frames).length / cols) * 242
  await sharp({ create: { width: cols * 250, height, channels: 3, background: '#382641' } })
    .composite(tiles).png().toFile(join(dir, 'proof.png'))
  await writeFile(join(dir, 'crops.json'), JSON.stringify(review, null, 2) + '\n')
  console.log(Object.keys(frames).length + ' frames checked in ' + dir)
  for (const warning of warnings) console.warn(warning)
}
