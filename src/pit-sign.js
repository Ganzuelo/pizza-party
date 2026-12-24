import { art, c, clamp, H, less, rooms, world } from './context.js'
import { label } from './drawing.js'
import { tell } from './session.js'

// Ben Efits holds up a sign after a fall, or at a checkpoint that warns of one. The first fall of a run always explains the pit.
const signs = [
  { art: 'turtleSignSmug', lines: ['BUDGET', 'CUTS'] },
  { art: 'turtleSignSympathy', lines: ['WE’RE', 'DOWNSIZING'] },
  { art: 'turtleSignDelighted', lines: ['THAT COUNTS', 'AS YOUR', 'LUNCH BREAK'] },
  { art: 'turtleSignDisapproving', lines: ['THIS WILL GO', 'IN YOUR FILE'] },
]
// He dresses for the street in a hard hat and safety vest, and wears his suit indoors.
const streetArt = 'turtleSignSafety'
export const pitSignArt = (theme) => (theme === 'commute' ? [streetArt] : signs.map((sign) => sign.art))

const duration = 1.95
const slide = 0.22
// The sprite is 960 x 912, and its blank placard is centered on (480, 698). At this size and
// position the hero's feet clear the placard and the screen edge hides the cut at his waist.
const scale = 0.53
const left = -14
const top = 421

function raise({ art, lines }) {
  const street = rooms[world.level].theme === 'commute'
  world.pitSign = { art: street ? streetArt : art, lines, at: world.t }
  // The placard replaces the message pill. Screen readers and portrait phones still get the words.
  tell(lines.join(' '), duration)
}
export function showPitSign() {
  raise(signs[world.falls++ % signs.length])
}
// A warning before the pit. Each word gets its own line.
export function showSign(text) {
  raise({ ...signs[0], lines: text.split(' ') })
}
export function pitSignUp() {
  const age = world.t - world.pitSign?.at
  return !world.boss && !world.clear && age >= 0 && age < duration
}
export function drawPitSign() {
  if (!pitSignUp()) return
  const { art: key, lines, at } = world.pitSign
  if (!art[key]) return
  const age = world.t - at
  // A hat makes the sprite taller. The extra art goes above, so the placard stays put.
  const hat = (960 * art[key].height) / art[key].width - 912
  const up = less ? 1 : clamp(Math.min(age, duration - age) / slide, 0, 1)
  c.save()
  c.translate(left, top + (H - top + hat * scale) * (1 - up) ** 2)
  c.scale(scale, scale)
  c.drawImage(art[key], 0, -hat, 960, 912 + hat)
  c.font = '100px Lilita, sans-serif'
  const widest = Math.max(...lines.map((line) => c.measureText(line).width))
  const size = Math.min(150, 32000 / lines.length / 100, 71000 / widest)
  for (const [i, line] of lines.entries())
    label(line, 480, 702 + (i - (lines.length - 1) / 2) * size * 1.02, size, '#292632')
  c.restore()
}
