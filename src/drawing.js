import { c } from './context.js'
function layer(w, h, paint) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  const ctx = el.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  paint(ctx)
  return el
}
function grad(y, h, ...colors) {
  const f = c.createLinearGradient(0, y, 0, y + h)
  colors.forEach((v, i) => f.addColorStop(i / (colors.length - 1), v))
  return f
}
function box(x, y, w, h, r, col, line = '', lw = 2) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fillStyle = col
  c.fill()
  if (line) {
    c.lineWidth = lw
    c.strokeStyle = line
    c.stroke()
  }
}
function oval(x, y, w, h, color) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
  c.fill()
}
function label(str, x, y, size, col = '#fff9ed', align = 'center', outline = 0) {
  c.font = size + 'px Lilita, sans-serif'
  c.textAlign = align
  c.textBaseline = 'middle'
  c.lineJoin = 'round'
  if (outline) {
    c.strokeStyle = '#361b3e'
    c.lineWidth = outline
    c.strokeText(str, x, y)
  }
  c.fillStyle = col
  c.fillText(str, x, y)
}
function shadow(x, y, w) {
  c.save()
  c.translate(x, y)
  c.scale(w, w * 0.14)
  const f = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  f.addColorStop(0, '#48203973')
  f.addColorStop(1, '#33153100')
  oval(0, 0, 1, 1, f)
  c.restore()
}
function sprite(img, x, y, h, dir = 1) {
  const w = (img.width * h) / img.height
  c.save()
  c.translate(x, y)
  c.scale(dir, 1)
  c.drawImage(img, -w / 2, -h, w, h)
  c.restore()
}
function pill(x, y, w, h) {
  box(x, y + 4, w, h, h / 2, '#25142a63')
  box(x, y, w, h, h / 2, grad(y, h, '#523457', '#261631'), '#906592', 3)
}

export { layer, box, grad, shadow, oval, sprite, label, pill }
