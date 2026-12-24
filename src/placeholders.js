import { layer } from './drawing.js'
// Stand-in art for draft levels. Register a real image under the same key in
// scripts/assets.mjs and it replaces the stand-in without further changes.
function text(g, str, x, y, size, color) {
  g.font = size + 'px Lilita, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = color
  g.fillText(str, x, y)
}
// Three 16:9 panels side by side. The lower 206 px of each belongs to the floor.
function wall(...panels) {
  return () =>
    layer(1600 * panels.length, 694, (g) => {
      for (const [i, [name, color]] of panels.entries()) {
        const left = i * 1600
        g.fillStyle = color
        g.fillRect(left, 0, 1600, 694)
        g.fillStyle = '#ffffff24'
        for (let x = 0; x < 1600; x += 200) g.fillRect(left + x, 0, 3, 694)
        // Horizon at 60% of the full frame
        g.fillRect(left, 540, 1600, 4)
        g.fillStyle = '#2b244433'
        g.fillRect(left, 0, 6, 694)
        text(g, name + ' · 1600 × 900', left + 800, 250, 58, '#2b244455')
      }
    })
}
const floor = (color) => () =>
  layer(1600, 206, (g) => {
    g.fillStyle = color
    g.fillRect(0, 0, 1600, 206)
    g.fillStyle = '#ffffff55'
    g.fillRect(0, 0, 1600, 8)
    g.fillStyle = '#2b244422'
    for (let x = 0; x < 1600; x += 100) g.fillRect(x, 8, 3, 198)
  })
// Platforms draw 4:1 with the landing edge 10 px below the top of this image.
const platform = (name, color) => () =>
  layer(600, 150, (g) => {
    g.fillStyle = '#2b2444'
    g.fillRect(0, 10, 600, 106)
    g.fillStyle = color
    g.fillRect(8, 18, 584, 90)
    g.fillStyle = '#ffffff88'
    g.fillRect(8, 18, 584, 14)
    text(g, name, 300, 70, 48, '#2b2444')
  })

export const placeholders = {
  mailroomWall: wall(['BEGINNING', '#b9cfe0'], ['MIDDLE', '#cbd9c0'], ['END', '#e3cdb4']),
  mailroomDesk: floor('#8d94ab'),
  mailroomSolid: platform('SOLID', '#7be0cb'),
  mailroomMoving: platform('MOVES', '#ffd45e'),
  mailroomFragile: platform('DROPS', '#ff9077'),
}
