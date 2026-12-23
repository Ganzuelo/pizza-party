import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

function point(value) {
  return Array.isArray(value) && value.length === 2 && value.every(Number.isFinite)
}

export async function exportMotion({ dir, id, role, frames, sheets, warnings, sharp }) {
  const save = (name, data) => writeFile(join(dir, name), JSON.stringify(data, null, 2) + '\n')
  const anchors = JSON.parse(await readFile(join(dir, 'anchors.json'), 'utf8').catch(err => {
    if (err.code === 'ENOENT') return '{}'
    throw err
  }))
  const rows = Object.entries(frames).map(([pose, [stem, x, y, width, height]]) =>
    ({ character: id, pose, file: stem + '.png', x, y, width, height }))
  const tracks = {}
  for (const { name, frames: keys, durationMs, loop } of sheets) {
    const poses = Object.keys(keys)
    const flying = name === 'flight' || name === 'flightEmpty'
    const track = tracks[name] = { poses, durationMs, loop, anchor: flying ? 'shoulder' : 'ground', anchorPixels: {} }
    if (name === 'charge') track.repeatWhileCharging = ['charge1', 'charge2']
    for (const key of poses) {
      const [, , , w, h] = frames[key]
      const source = key.replace(/Empty$/, '')
      const measured = anchors.anchorPixels?.[source]
      if (measured !== undefined && (!point(measured) || measured[0] < 0 || measured[0] >= w || measured[1] < 0 || measured[1] > h))
        throw Error('Invalid crop-relative anchor for ' + source)
      if (flying && !measured) {
        track.draft = true
        if (name === 'flight') warnings.push('Measure shoulder in ' + key + ' and rerun with anchors.json')
      }
      track.anchorPixels[key] = measured ?? (flying ? null : [Math.round(w / 2), h - Math.ceil(h * 0.017)])
    }
    if (name === 'flightEmpty') {
      track.onPickup = 'flight'
      track.preservePhase = true
      const offset = anchors.pickupOffsetFromShoulderPx
      if (offset !== undefined && !point(offset)) throw Error('Expected a two-number pickup offset')
      track.pickupOffsetFromShoulderPx = offset ?? null
      if (!offset) {
        track.draft = true
        warnings.push('Measure the empty beak relative to the shoulder for the pickup offset')
      }
    }
    if (!track.draft) {
      const order = name === 'charge' ? [0, 1, 2, 1, 2, 1, 2, 3] : poses.map((_, i) => i)
      await preview(sharp, dir, frames, name, track, order)
    }
  }
  if (role === 'thief' && !tracks.flightEmpty.draft) {
    const { flight, flightEmpty } = tracks
    const poses = [...flightEmpty.poses, ...flightEmpty.poses.slice(0, 2), ...flight.poses.slice(2), ...flight.poses]
    const track = { poses, durationMs: poses.map((_, i) => flight.durationMs[i % 4]),
      anchorPixels: { ...flight.anchorPixels, ...flightEmpty.anchorPixels } }
    await preview(sharp, dir, frames, 'pickup', track, poses.map((_, i) => i))
  }
  await save('animation.json', { [id]: tracks })
  await save('frames.json', rows)
  await writeFile(join(dir, 'frames.csv'), [Object.keys(rows[0]).join(','),
    ...rows.map(row => Object.values(row).join(','))].join('\n') + '\n')
}

// Use one scale per sequence, including the squash. Never resize individual poses to fill the frame.
async function preview(sharp, dir, frames, name, track, order) {
  const size = 360
  const extent = Math.max(...track.poses.map(key => {
    const [, , , width, height] = frames[key], [x, y] = track.anchorPixels[key]
    return Math.max(x, width - x, y, height - y)
  }))
  const scale = (size / 2 - 12) / extent
  const grounded = track.anchor === 'ground'
  const layers = []
  const delay = []
  for (const [page, i] of order.entries()) {
    const key = track.poses[i]
    const [stem, left, top, width, height] = frames[key], [x, y] = track.anchorPixels[key]
    const buffer = await sharp(join(dir, stem + '.png')).extract({ left, top, width, height })
      .resize({ width: Math.max(1, Math.round(width * scale)) }).png().toBuffer()
    layers.push({ input: buffer, left: Math.round(size / 2 - x * scale),
      top: page * size + Math.round((grounded ? size * 0.77 : size / 2) - y * scale) })
    delay.push(Math.round(track.durationMs[i] / 10) * 10)
  }
  const height = size * order.length
  const data = await sharp({ create: { width: size, height, channels: 3, background: '#382641' } })
    .composite(layers).removeAlpha().raw().toBuffer()
  await sharp(data, { raw: { width: size, height, channels: 3, pageHeight: size } })
    .gif({ delay, loop: 0, keepDuplicateFrames: true }).toFile(join(dir, name + '.gif'))
}
