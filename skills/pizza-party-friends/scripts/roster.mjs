// Inspect the project's own data without regenerating existing character art.
import { readFile, access } from 'node:fs/promises'

const { heroes, villains } = JSON.parse(await readFile('src/characters.json', 'utf8'))
const id = process.argv[2]
const entries = Object.entries({ ...heroes, ...villains }).filter(([key]) => !id || key === id)
if (!entries.length) throw Error('Unknown character ID. Run roster.mjs without an ID to list the roster.')
for (const [key, entry] of entries) {
  const frames = Object.values(entry.frames ?? { patrol: [entry.source] })
  const sources = new Set(frames.map(([stem]) => stem))
  if (entry.lids) sources.add('blinks')
  if (entry.squash !== undefined) sources.add('squash')
  for (const stem of sources) await access('assets/' + stem + '.png')
  const count = frames.length + Number(!!entry.lids) + (entry.squash === undefined ? 0 : 2)
  if (id) console.log(JSON.stringify(entry, null, 2))
  else console.log(key, entry.name ?? key, count, 'gallery poses')
}
if (!id) console.log('CEO is separate. See scripts/assets.mjs and planning/characters.js for the boss.')
