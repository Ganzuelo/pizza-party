import { c, art, ground } from './context.js'

function trapFrame(hasFloor) {
  // Full-height backdrops have more surface in front of the hero than the desk strips.
  return hasFloor ? { top: ground - 29, height: 82 } : { top: ground - 25, height: 57 }
}

export function drawFloorTrap(left, right, hasFloor) {
  const { top, height } = trapFrame(hasFloor)
  const img = art.floorTrap
  const sourceEnd = Math.round(img.width / 4)
  const overhang = Math.round(height * 0.6)
  const x = left - overhang
  const width = right - left + 2 * overhang
  const end = Math.min(Math.round(height * 1.6), Math.floor((width - 1) / 2))
  const middle = width - 2 * end

  // Stretch the plain center independently so the tape and corners stay the same size.
  c.drawImage(img, 0, 0, sourceEnd, img.height, x, top, end, height)
  c.drawImage(img, sourceEnd, 0, img.width - 2 * sourceEnd, img.height, x + end, top, middle, height)
  c.drawImage(img, img.width - sourceEnd, 0, sourceEnd, img.height, x + end + middle, top, end, height)
}

export function traceTrapOpening(left, right, hasFloor) {
  const { top, height } = trapFrame(hasFloor)
  // The front rim starts 72% of the way down the cropped sprite.
  const lip = top + Math.round(height * 0.72)
  const bevel = Math.round(height * 0.22)

  c.moveTo(left, ground - 1)
  c.lineTo(right, ground - 1)
  c.lineTo(right + bevel, lip)
  c.lineTo(left - bevel, lip)
  c.closePath()
}
