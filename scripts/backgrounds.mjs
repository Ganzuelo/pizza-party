// Turns one wide painting into the panels of a level:
//   node scripts/backgrounds.mjs <image> <level id> <floor line, as a share of the image height>
// 1. Real-ESRGAN removes JPEG speckle and doubles the size (about four minutes on a CPU).
// 2. The painting is scaled to one 1600 px panel per scene and shifted so the floor line lands at y 666.
// 3. Panels go to assets/<level id>/. Art above the 900 px frame is kept for high jumps.
// The cleaned painting is cached beside the panels' source, so changing the floor line is quick.
import sharp from 'sharp'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { access, mkdir, readFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'

const [file, id, line] = process.argv.slice(2)
const level = JSON.parse(await readFile('src/campaign.json', 'utf8')).find((l) => l.id === id)
if (!level?.panels || !(line > 0 && line < 1))
  throw Error('Usage: node scripts/backgrounds.mjs <image> <level id with panels> <floor line, 0 to 1>')

const tool = process.env.REALESRGAN ?? homedir() + '/.local/share/realesrgan'
const cache = tmpdir() + '/pizza-party-backgrounds'
await mkdir(cache, { recursive: true })
const base = cache + '/' + createHash('sha256').update(await readFile(file)).digest('hex').slice(0, 12)
const clean = base + '-x2.png'
if (!(await access(clean).then(() => true, () => false))) {
  await sharp(file).removeAlpha().png().toFile(base + '.png')
  const run = spawnSync('nice', ['-n', '10', tool + '/realesrgan-ncnn-vulkan', '-i', base + '.png', '-o', clean,
    '-n', 'realesr-animevideov3', '-s', '2', '-m', tool + '/models', '-t', '256', '-j', '1:1:1'], { stdio: ['ignore', 'ignore', 'inherit'] })
  if (run.status) throw Error('Real-ESRGAN failed. Expected it in ' + tool)
}

const W = 1600
const width = W * level.panels.length
const { data, info } = await sharp(clean).resize({ width }).raw().toBuffer({ resolveWithObject: true })
const raw = { raw: { width, height: info.height, channels: info.channels } }
const above = Math.round(line * info.height - 666)
const height = 900 + above
if (above < 0) throw Error('The painting needs ' + -above + ' px more above the floor line')
// Stretch the floor from just below the line to fill the frame. Tile and road lines stay unbroken.
const seam = above + 672
const missing = Math.max(0, height - info.height)
if (missing > 120) throw Error('The painting needs ' + (missing - 120) + ' px more floor below the line')
const part = (top, rows, tall) =>
  sharp(data, raw).extract({ left: 0, top, width, height: rows }).resize(width, tall, { fit: 'fill' }).png().toBuffer()
const floor = height - seam
const whole = await sharp({ create: { width, height, channels: 3, background: '#000' } })
  .composite([
    { input: await part(0, seam, seam), left: 0, top: 0 },
    { input: await part(seam, floor - missing, floor), left: 0, top: seam },
  ])
  .png().toBuffer()
await mkdir('assets/' + id, { recursive: true })
await Promise.all(level.panels.map((name, i) =>
  sharp(whole).extract({ left: i * W, top: 0, width: W, height }).png().toFile('assets/' + id + '/' + name + '.png')))
console.log(level.panels.length + ' panels in assets/' + id + ', ' + above + ' px spare above, ' + missing + ' px of floor added')
