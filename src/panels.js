import { world, W } from './context.js'
import sources from './generated.json'
// A level can list 1600×900 panels in place of a wall and desk strip.
// name-<hero> replaces name when that artwork exists. A level with a skin tries name-<skin>
// first, so any panel without new artwork keeps the original.
export const panelKeys = (room) =>
  room.panels.map((key) => {
    const names = room.skin ? [key + '-' + room.skin, key] : [key]
    return names.flatMap((name) => [name + '-' + world.player1, name]).find((name) => sources[name]) ?? key
  })
const spare = (room) => (room.panels.length - 1) * W
// How far the panels move for each pixel of camera. At 1 they are locked to the ground.
const pace = (room) => spare(room) / (room.stop - room.start - W)
export const panelX = (room, camera) => Math.round((room.start - camera) * pace(room))
// Where the hero, 480 px into the screen, steps into the last panel.
export const lastScene = (room) => room.start + 480 + (spare(room) - 480) / pace(room)
