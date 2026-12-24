import { createRequire } from 'node:module'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const sharp = createRequire(resolve('package.json'))('sharp')
const [dir, ...files] = process.argv.slice(2)
let alternate, strip
if (files[0] === '--compare') {
  files.shift()
  strip = Number(files.shift())
  alternate = files.shift()
  if (!alternate || !Number.isSafeInteger(strip) || strip < 1)
    throw Error('Expected --compare PIXELS ALTERNATE_START')
}
if (files.length < 2)
  throw Error('Usage: proof.mjs DIR [--compare PIXELS ALTERNATE_START] PANEL PANEL ...')

const source = name => sharp(resolve(dir, name))
const { width, height } = await source(files[0]).metadata()
for (const name of alternate ? [...files, alternate] : files) {
  const info = await source(name).metadata()
  if (info.width !== width || info.height !== height)
    throw Error(`${name} is ${info.width}×${info.height}, expected ${width}×${height}`)
}
if (alternate) {
  if (strip > width) throw Error('Comparison strip exceeds panel width')
  const edge = name => source(name)
    .extract({ left: width - strip, top: 0, width: strip, height })
    .toColourspace('srgb').ensureAlpha().raw().toBuffer()
  const a = await edge(alternate)
  const b = await edge(files[0])
  if (!a.equals(b)) throw Error(`Alternate starts differ in the last ${strip} columns`)
  console.log(`Shared right edge verified across ${strip} columns`)
}

const out = await mkdtemp(join(tmpdir(), 'level-proof-'))
const route = join(out, 'route.png')
await sharp({ create: { width: width * files.length, height, channels: 4, background: '#0000' } })
  .composite(files.map((name, i) => ({ input: resolve(dir, name), left: i * width, top: 0 })))
  .png().toFile(route)
const half = Math.min(width, 320)
for (let i = 1; i < files.length; i++) {
  await sharp(route).extract({ left: i * width - half, top: 0, width: half * 2, height })
    .png().toFile(join(out, `join-${i}.png`))
}
console.log(`${files.length} panels at ${width}×${height}. Inspect route and joins in ${out}`)
