import { c, less, ground } from './context.js'
import { oval as dot, label } from './drawing.js'

function shape(path, fill) {
  c.fillStyle = fill
  c.strokeStyle = '#793e20'
  c.lineWidth = 1.3
  const p = new Path2D(path)
  c.fill(p)
  c.stroke(p)
}
function bird(a, t, i) {
  const z = Math.sin(a),
    s = 1 + 0.16 * z,
    flap = Math.sin(25 * t + i * 2)
  c.save()
  c.translate(130 * Math.cos(a), -29 + 26 * z + 3 * Math.sin(9 * t + i))
  c.scale(s, s)
  c.rotate(0.19 * Math.sin(2 * a))
  c.scale(-z < 0 ? -1 : 1, 1)
  const turn = 0.72 + 0.28 * Math.abs(z)
  c.scale(turn, 1)
  c.lineCap = 'round'
  for (let j = 0; j < 2; j++) {
    c.beginPath()
    c.moveTo(-36, -2 + j * 8)
    c.lineTo(-47 - j * 10, 1 + j * 8)
    c.lineWidth = 2.4
    c.strokeStyle = '#fff9c4ae'
    c.stroke()
  }
  function wing(k) {
    c.save()
    c.translate(-3, 1)
    c.rotate(k * (0.45 + flap * 0.82))
    shape('M3 1 Q-4 -13 -24 -10 Q-24 -4 -19 -3 Q-20 2 -15 3 Q-11 10 1 6Z', k < 0 ? '#ffae20' : '#fff276')
    c.restore()
  }
  wing(-1)
  shape('M-12 0L-28 -9L-25 -1L-29 4L-12 8Z', '#ffc12a')
  const g = c.createRadialGradient(7, -12, 1, 3, -6, 22)
  g.addColorStop(0, '#fffcb9')
  g.addColorStop(0.6, '#ffe539')
  g.addColorStop(1, '#f99713')
  shape('M-18 1 Q-15 -8 -7 -9 C-2 -27 23 -20 19 -2 C18 18 -14 21 -18 1Z', g)
  dot(5, 7, 10, 6, '#fff3a0')
  shape('M17 -6 L28 -2 L17 2Z', '#ff8a15')
  dot(10, -8, 3.2, 4.2, '#2d192a')
  dot(11, -10, 1.2, 1.4, 'white')
  dot(8, -1, 4, 2, '#ff9b33')
  wing(1)
  c.restore()
}
function dizzyEye(path, x, y, r, angle) {
  c.save()
  c.clip(new Path2D(path))
  const white = c.createRadialGradient(x, y - 8, 3, x, y, r + 10)
  white.addColorStop(0, '#fffef6')
  white.addColorStop(0.64, '#f4e2d8')
  white.addColorStop(1, '#b08172')
  c.fillStyle = white
  c.fillRect(x - 35, y - 35, 70, 70)
  c.translate(x, y)
  c.rotate(angle)
  c.lineCap = 'round'
  c.lineWidth = r * 0.235
  c.strokeStyle = '#402429'
  c.beginPath()
  for (let n = 0; n <= 120; n++) {
    const theta = n * 0.095,
      radius = (r * n) / 120
    c.lineTo(radius * Math.cos(theta), radius * Math.sin(theta))
  }
  c.stroke()
  c.restore()
}

// Local origin is the top center of the boop sprite. Eye paths use original PNG pixels.
export function drawDizzy(age, w, h) {
  const t = less ? 0 : age
  c.save()
  c.translate(0, -h)
  for (let i = 0; i < 3; i++) bird(t * 3.1 + (i * 2 * Math.PI) / 3 + 0.42, t, i)
  c.translate(-w / 2, 0)
  c.scale(w / 687, h / 887)
  dizzyEye(
    'M274 221 C276 201 292 186 306 189 C326 190 324 216 311 228 C294 244 271 240 274 221Z',
    298,
    213,
    19,
    4.8 * t,
  )
  dizzyEye(
    'M345 231 C346 209 368 195 384 205 C405 215 405 245 388 256 C370 267 342 253 345 231Z',
    372,
    232,
    23,
    -4.8 * t,
  )
  c.restore()
}

export const quip = ['Oh, sure. When I go down,', 'nobody calls IT.']
export function drawQuip(b, height) {
  const x = b.x + b.dir * 28
  const y = ground - height - 150
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(-228, 0, 456, 112, 38)
  c.fillStyle = '#fff9ed'
  c.strokeStyle = '#361b3e'
  c.lineWidth = 5
  c.fill()
  c.stroke()
  c.beginPath()
  c.moveTo(b.dir * 25, 110)
  c.lineTo(b.dir * 68, 142)
  c.lineTo(b.dir * 70, 110)
  c.fill()
  c.stroke()
  quip.forEach((line, i) => label(line, 0, 40 + i * 35, 34, '#361b3e'))
  c.restore()
}
