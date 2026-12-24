import { world, rooms, art, ground, W, abs, clamp, less, profiles, c, sin } from './context.js'
import { shadow, oval, label } from './drawing.js'
import { note } from './audio.js'
import { burst, hurt } from './physics.js'
import { dropPizza } from './enemies.js'
import { lastScene } from './panels.js'

// The body outline, nose first: how far along the car, then how high.
const carOutline = [[0, 60], [0.05, 118], [0.22, 146], [0.37, 238], [0.5, 252],
  [0.62, 252], [0.75, 238], [0.88, 160], [0.95, 118], [1, 60]]
const cars = [
  { sprite: 'carLavender', width: 435, height: 264, axles: [91, 350], wheelY: 46, radius: 46, outline: carOutline },
  { sprite: 'carOrange', width: 432, height: 264, axles: [90, 347], wheelY: 47, radius: 46, outline: carOutline },
]
const bus = {
  sprite: 'schoolBus', width: 1121, height: 330, axles: [150, 883], wheelY: 69, radius: 69,
  roofFront: 240, roofBack: 1068, roofHeight: 329,
  outline: [[0, 62], [0.012, 105], [0.027, 182], [0.045, 193], [0.133, 210], [0.168, 286], [0.191, 320],
    [240 / 1121, 329], [1068 / 1121, 329], [0.982, 306], [0.991, 151], [1, 58]],
}
const body = (car) => car.kind === 'bus' ? bus : cars[car.kind]
// Oncoming cars leave time to react. Cars from behind must be quick enough for a
// running hero to jump them without turning around.
const speeds = { left: 720, right: 1400, bus: 250 }
const offscreen = (car) => body(car).width / 2 + 30
const entryX = (car, camera) => car.dir < 0 ? camera + W + offscreen(car) : camera - offscreen(car)
// Shoes hold anywhere from the hood to the trunk. Only the bumpers are out of reach.
const carRoof = [0.08, 0.93]
const grip = 40
const run = 620
const jump = 1
const distance = (car) => (world.hero.x - car.x) * car.dir
const soonest = (car) => car.wait + distance(car) / (car.speed + (car.dir < 0 ? run : 0))
const latest = (car) => car.wait + distance(car) / (car.speed - (car.dir < 0 ? 0 : run))

// Seconds until a car could reach the hero. A car that has already passed never will.
export const arrival = (car) =>
  car.hit !== null || distance(car) < -offscreen(car) ? Infinity : soonest(car)

// A roof carries the hero like a moving platform.
export function roofFor(car) {
  const { width } = body(car)
  if (car.kind === 'bus')
    return { x: car.x - width / 2 + bus.roofFront, y: ground - bus.roofHeight, w: bus.roofBack - bus.roofFront, dx: 0, dy: 0 }
  const [nose, tail] = carRoof
  return { x: car.x - width / 2 + width * (car.dir < 0 ? nose : 1 - tail), y: ground, w: width * (tail - nose), dx: 0, dy: 0 }
}

// Cars in one lane reach the hero as far apart as they set off, which leaves time to land.
// After a change of direction the next car also has to arrive a full jump later than the last,
// whether the hero stands still or runs. Nobody is caught between two.
export function moveTraffic(dt, open = true) {
  const { hero: h, camera } = world
  for (const car of world.cars) {
    if (car.hit !== null) continue
    const oldX = car.x
    if (car.wait > 0) {
      car.wait -= dt
      car.x = entryX(car, camera)
    } else car.x += car.dir * car.speed * dt
    if (car.roof) {
      car.roof.dx = car.x - oldX
      car.roof.x += car.roof.dx
    }
  }
  world.cars = world.cars.filter((car) => {
    if (car.hit !== null) return world.t - car.hit < 0.7
    if (car.roof && h.support === car.roof) return true
    return car.dir < 0
      ? car.x > camera - offscreen(car) - 1
      : car.x < camera + W + offscreen(car) + 1
  })
  // Traffic ends before the last scene. Cars already on screen drive away.
  const room = rooms[world.level]
  const end = room.panels ? lastScene(room) : Infinity
  if (h.x >= end) world.cars = world.cars.filter((car) => car.wait <= 0)
  if (!open || h.x > end - 500) return
  const rules = profiles[world.difficulty]
  for (const zone of world.traffic) {
    if (h.x < zone.from || h.x > zone.to) continue
    zone.wait -= dt
    if (zone.wait > 0) continue
    const lane = zone.lanes[zone.turn % zone.lanes.length]
    const dir = lane === 'right' ? 1 : -1
    const next = {
      dir,
      speed: speeds[lane],
      kind: lane === 'bus' ? 'bus' : zone.turn % cars.length,
      wait: 0.8 * rules.warning,
      hit: null,
    }
    next.x = entryX(next, camera)
    const clash = (car) => {
      if (car.hit !== null) return false
      // Keep the street clear while a bus approaches or a hero uses its roof.
      if (lane === 'bus' || car.kind === 'bus') return distance(car) > -offscreen(car) || h.support === car.roof
      return car.dir !== dir && latest(car) + jump > soonest(next)
    }
    if (world.cars.some(clash)) continue
    next.roof = roofFor(next)
    world.cars.push(next)
    zone.turn++
    for (const z of world.traffic) z.wait = zone.every / rules.patrol
    for (const at of [0, 0.17]) for (const hz of [370, 466]) note(hz, 0.13, 0.09, at, 'square')
  }
}
export function resetTraffic() {
  world.cars = []
  for (const zone of world.traffic) Object.assign(zone, { wait: 0.3, turn: 0 })
}
function carTop(car, x) {
  const { width, outline } = body(car)
  const at = clamp(0.5 - ((x - car.x) * car.dir) / width, 0, 1)
  const i = Math.max(1, outline.findIndex(([edge]) => at <= edge))
  const [a, low] = outline[i - 1],
    [b, high] = outline[i]
  return ground - low - ((high - low) * (at - a)) / (b - a)
}

export function trafficRoofAt(x, previousY, y, support) {
  for (const car of world.cars) {
    const { roof, hit, wait } = car
    if (roof && car.kind !== 'bus') {
      if (hit !== null || wait > 0 || x < roof.x || x > roof.x + roof.w) continue
      // Car roofs are curved, so the hero follows the body outline up and down.
      const top = carTop(car, x)
      if (previousY > top + grip || y < top - (support === roof ? grip : 0)) continue
      roof.y = top
      car.ridden = true
      return roof
    }
    if (roof && hit === null && wait <= 0 && x >= roof.x && x <= roof.x + roof.w && previousY <= roof.y && y >= roof.y)
      return roof
  }
  return null
}

// Roofs are safe to run on. Everything below the body outline is a collision.
export function checkTraffic() {
  const h = world.hero
  for (const car of world.cars) {
    if (car.hit !== null || car.wait > 0 || (car.roof && h.support === car.roof)) continue
    const beside = abs(car.x - h.x) > body(car).width / 2 + 26
    // Climbing off a car must not count as running into it.
    if (car.ridden && h.y === ground && beside) car.ridden = false
    if (car.ridden || beside || h.y < carTop(car, h.x)) continue
    // An espresso gets the hero past a bus unhurt, but nothing moves a bus.
    if (h.boost && car.kind === 'bus') car.ridden = true
    else if (h.boost) {
      car.hit = world.t
      car.fling = h.dir
      burst(car.x, ground - 130, 22, ['#ffd347', '#fff9df', '#c9a0ea'], 380)
      note(180, 0.2, 0.2, 0, 'triangle', 565)
    } else if (!h.immune) {
      dropPizza()
      hurt(false, car.kind === 'bus' ? 'Hold jump to reach the bus roof.' : 'Beep beep! Jump on the roof.')
      return
    }
  }
}

function drawWheels(car, { width, axles, wheelY, radius }) {
  const turn = Math.PI * 2
  // The image is mirrored for rightbound traffic, so mirror the rotation too.
  const angle = less ? 0 : (-car.dir * car.x / radius) % turn
  for (const axle of axles) {
    c.save()
    c.translate(axle - width / 2, -wheelY)
    c.rotate(angle)
    for (let i = 0; i < 5; i++) {
      oval(radius * 0.3, 0, radius * 0.057, radius * 0.089, '#56515a')
      c.rotate(turn / 5)
    }
    c.restore()
  }
}

// The sprites face left and sit on their tires. The bus roof has no visual bob.
function drawCar(car, y) {
  const style = body(car)
  const { width, height } = style
  const age = car.hit === null ? 0 : world.t - car.hit
  const bob = less || age || car.kind === 'bus' ? 0 : 1.5 * sin(world.anim * 26 + car.kind)
  c.save()
  if (age) {
    c.globalAlpha = clamp((0.7 - age) * 4, 0, 1)
    if (!less) {
      c.translate(car.x + car.fling * age * 900, y - 130 - 1150 * age + 1500 * age * age)
      c.rotate(car.fling * age * 7)
      c.translate(-car.x, 130 - y)
    }
  } else if (car.kind === 'bus') {
    c.save()
    c.translate(car.x, y)
    c.scale(1, 0.55)
    shadow(0, 0, width * 0.56)
    c.restore()
  } else shadow(car.x, y, width * 0.56)
  c.translate(car.x, y + bob)
  c.scale(-car.dir, 1)
  c.drawImage(art[style.sprite], -width / 2, -height, width, height)
  drawWheels(car, style)
  c.restore()
}
// The far lane sits a little higher on the road, behind the near one.
export function drawTraffic() {
  for (const [dir, y] of [[1, ground - 6], [-1, ground + 8]])
    for (const car of world.cars) if (car.dir === dir && car.wait <= 0) drawCar(car, car.kind === 'bus' ? ground : y)
}
// Headlights and a horn at the edge the car will come from, for players without sound.
export function drawHorns() {
  for (const car of world.cars) {
    if (car.hit !== null) continue
    const edge = car.dir < 0 ? world.camera + W : world.camera
    const nose = car.x + (car.dir * body(car).width) / 2
    if ((nose - edge) * car.dir > 60) continue
    const y = ground - 105
    const glow = c.createRadialGradient(edge, y, 10, edge, y, 230)
    glow.addColorStop(0, '#fff6b8dd')
    glow.addColorStop(1, '#ffe27400')
    c.fillStyle = glow
    c.fillRect(edge - 230, y - 230, 460, 460)
    c.save()
    c.translate(edge + car.dir * 125, y - 90)
    c.rotate(car.dir * -0.1)
    if (!less) c.scale(1 + 0.07 * sin(world.anim * 24), 1 + 0.07 * sin(world.anim * 24))
    label('HONK!', 0, 0, 62, '#ffdc45', 'center', 13)
    c.restore()
  }
}
