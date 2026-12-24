import { world, art, W, less, c } from './context.js'
import { sprite } from './drawing.js'
import { note } from './audio.js'
import { arrival } from './traffic.js'

// A car in the lane nearest the camera. It is only scenery: nothing collides with it, and it
// waits for a quiet moment so it can't hide a car or a manhole.
const height = 700
const base = 1190
const speed = 3300
const half = 640

function quiet() {
  const h = world.hero
  const hole = world.gaps.some(([l, r]) => r > h.x - 100 && l < h.x + 900)
  return h.on && !h.hit && !hole && !world.cars.some((car) => h.support !== car.roof && arrival(car) < 1.1)
}
export function moveForeground(dt) {
  for (const car of world.foreground) {
    if (car.x !== null) car.x += car.dir * speed * dt
    else if (!less && world.hero.x >= car.from && world.hero.x <= car.to && quiet()) {
      car.x = car.dir < 0 ? W + half : -half
      note(150, 0.5, 0.12, 0, 'triangle', 62)
    }
  }
}
export function resetForeground() {
  for (const car of world.foreground) car.x = null
}
export function drawForeground() {
  for (const [i, car] of world.foreground.entries()) {
    if (car.x === null || Math.abs(car.x - W / 2) > W / 2 + half) continue
    sprite(art[i % 2 ? 'carLavender' : 'carOrange'], Math.round(world.camera) + car.x, base, height, -car.dir)
  }
}
