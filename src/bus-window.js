import { art, c, clamp, ground, less, world } from './context.js'
import { grad } from './drawing.js'

const busWidth = 1121
const busHeight = 330
const windowBox = { x: 478, y: 57, w: 82, h: 72 }
const windowOffset = windowBox.x + windowBox.w / 2 - busWidth / 2
const duration = 1.25

export function updateBusPeek() {
  const { hero, cars } = world
  if (!hero.support || Math.abs(hero.vx) <= 60) return
  const bus = cars?.find((car) => car.kind === 'bus' && car.roof === hero.support)
  if (bus && bus.peekAt === undefined && Math.abs(hero.x - bus.x - windowOffset) < 165) bus.peekAt = world.t
}

function drawWindow(bus, age) {
  const { schoolBus: image, schoolBusKid: kid } = art
  const open = less ? 1 : clamp(Math.min(age / 0.18, (duration - age) / 0.2), 0, 1)
  const rise = less ? 1 : clamp(Math.min((age - 0.06) / 0.23, (duration - age - 0.09) / 0.21), 0, 1)
  const { x, y, w, h } = windowBox
  const glassY = y + (h - 6) * open * (2 - open)
  const kidHeight = Math.min(65, 74 * kid.height / kid.width)
  const kidWidth = kid.width * kidHeight / kid.height

  c.save()
  c.translate(bus.x - busWidth / 2, ground - busHeight)
  c.beginPath()
  c.roundRect(x, y, w, h, 7)
  c.clip()
  c.fillStyle = grad(y, h, '#263749', '#172637', '#3c5063')
  c.fillRect(x, y, w, h)

  c.save()
  c.translate(x + w / 2, y + h - 4 + 33 * (1 - rise))
  if (!less) c.rotate(0.12 * clamp((world.hero.x - bus.x - windowOffset) / 180, -1, 1) * rise)
  c.drawImage(kid, -kidWidth / 2, -kidHeight, kidWidth, kidHeight)
  c.restore()

  // Slide the original glass inside the rubber frame, in front of the passenger.
  const sx = image.width / busWidth
  const sy = image.height / busHeight
  c.drawImage(image, x * sx, y * sy, w * sx, h * sy, x, glassY, w, h)
  c.fillStyle = '#81a4b8'
  c.fillRect(x, glassY, w, 1.5 * open)
  c.restore()
}

export function drawBusPeek() {
  if (!art.schoolBus || !art.schoolBusKid) return
  for (const bus of world.cars) {
    const age = world.t - bus.peekAt
    if (bus.kind === 'bus' && bus.hit === null && age >= 0 && age < duration) drawWindow(bus, age)
  }
}
