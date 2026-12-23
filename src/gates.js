import { ground, world, c, art } from './context.js'
import { box, grad, label } from './drawing.js'
function drawButton(b) {
  const y = b.p ? b.p.y : ground,
    live = b.until > world.t,
    pressed = b.until - world.t > b.time - 0.05,
    sign = y - (pressed ? 290 : 112)
  box(b.x - 66, y - 15, 132, 17, 7, '#3d2749', '#fff2cc', 3)
  const h = pressed ? 9 : 27
  box(
    b.x - 46,
    y - 13 - h,
    92,
    h + 3,
    8,
    live ? grad(y - 40, 30, '#a4ffc9', '#1b9d6b') : grad(y - 40, 30, '#ff9a86', '#d3203f'),
    '#3d2749',
    4,
  )
  box(b.x - 78, sign, 156, 48, 12, '#281732', live ? '#66ff9d' : '#ffc642', 4)
  label(
    live ? (b.until - world.t).toFixed(1) : 'SIGN HERE',
    b.x,
    sign + 25,
    live ? 34 : 27,
    live ? '#66ff9d' : '#ffc642',
  )
}
function drawGhost(p) {
  c.save()
  c.globalAlpha = 0.3
  c.drawImage(art.laptop, p.x, p.y - 5, p.w, p.w * 0.25)
  c.restore()
  c.save()
  c.setLineDash([14, 10])
  c.strokeStyle = '#fff2cc'
  c.lineWidth = 4
  c.beginPath()
  c.roundRect(p.x, p.y - 3, p.w, p.w * 0.23, 9)
  c.stroke()
  c.restore()
  label('PENDING', p.x + p.w / 2, p.y + p.w * 0.115, 27, '#fff9eb', 'center', 6)
}

export { drawGhost, drawButton }
