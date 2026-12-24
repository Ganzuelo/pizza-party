import { c, world, rooms, ground, W, less, clamp, art } from './context.js'
import { clearDuration } from './animation.ts'
import { elevatorWidth as width } from './layout.js'
import { panelKeys } from './panels.js'

const enterTime = 0.62
const closeTime = 0.42
export const exitDuration = less ? 0.3 : clearDuration + enterTime + closeTime + 0.1
// A level with its own exit has a doorway painted in the scenery, so it skips the elevator.
const center = () => rooms[world.level].stop - (rooms[world.level].exit?.right ?? width / 2)
const ease = (t) => t * t * (3 - 2 * t)

export function boarding() {
  if (!world.clear) return 0
  if (less) return world.clear.open ? 1 : 0
  return clamp((world.clear.celebration - clearDuration) / enterTime, 0, 1)
}

export function boardElevator() {
  const t = boarding()
  if (!t) return
  const h = world.hero
  const distance = center() - world.clear.startX
  h.x = world.clear.startX + distance * (1 - (1 - t) ** 1.4)
  h.dir = t < 1 ? 1 : -1
}

export function doorOpening() {
  if (!world.clear) {
    const remaining = world.finishes[world.level] - world.hero.x
    return less ? Number(remaining < 260) : ease(clamp((480 - remaining) / 420, 0, 1))
  }
  if (less) return world.clear.open ? 0 : 1
  return 1 - ease(clamp((world.clear.celebration - clearDuration - enterTime) / closeTime, 0, 1))
}

// Paint the cabin behind the player. Only closing doors pass in front of them.
export function drawElevator() {
  const { exit, stop } = rooms[world.level]
  if (exit) {
    if (!exit.doors) return
    // The cabin fills the painted doorway. Its doors are cut from the panel itself.
    const { left, right, top, bottom } = exit.doors
    if (stop - W + left > world.camera + W) return
    c.drawImage(art.elevator, 67, 240, 523, 808, stop - W + left, top, right - left, bottom - top)
    if (!world.clear) drawDoors()
    return
  }
  const left = center() - width / 2
  if (left > world.camera + W) return
  c.drawImage(art.elevator, left, 0, width, ground)
  if (!world.clear) drawDoors()
}

function slidePaintedDoors(open) {
  const room = rooms[world.level]
  const { left, split, right, top, bottom } = room.exit.doors
  const panel = art[panelKeys(room).at(-1)]
  const scale = panel.width / W
  const spare = panel.height - 900 * scale
  const h = bottom - top
  c.save()
  c.translate(room.stop - W, 0)
  c.beginPath()
  c.rect(left, top, right - left, h)
  c.clip()
  for (const [x, w, dir] of [[left, split - left, -1], [split, right - split, 1]])
    c.drawImage(panel, x * scale, spare + top * scale, w * scale, h * scale, x + dir * w * open, top, w, h)
  c.restore()
}

export function drawDoors() {
  const { exit } = rooms[world.level]
  if (exit && !exit.doors) return
  const open = doorOpening()
  if (open === 1) return
  if (exit) {
    slidePaintedDoors(open)
    return
  }
  c.save()
  c.translate(center(), 0)
  // Inner edges of the gold surround and the top of the sill.
  c.beginPath()
  c.roundRect(-175, 155, 350, 545, [14, 14, 0, 0])
  c.clip()
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.translate(175 * open, 0)
    const metal = c.createLinearGradient(0, 0, 176, 0)
    for (const [at, color] of [[0, '#364257'], [0.025, '#657e8b'], [0.045, '#ecf8f5'],
      [0.08, '#aec8cf'], [0.58, '#d4e4e6'], [0.93, '#96afbf'], [1, '#526779']])
      metal.addColorStop(at, color)
    c.fillStyle = metal
    c.fillRect(-0.5, 155, 177, 545)
    const sheen = c.createLinearGradient(0, 155, 176, 700)
    for (const [at, color] of [[0, '#2e1b3288'], [0.12, '#ffda9144'], [0.37, '#ffffff03'],
      [0.46, '#ffffff88'], [0.55, '#ffffff22'], [0.93, '#43335344'], [1, '#261a3477']])
      sheen.addColorStop(at, color)
    c.fillStyle = sheen
    c.fillRect(0, 155, 176, 545)
    c.restore()
  }
  c.restore()
}
