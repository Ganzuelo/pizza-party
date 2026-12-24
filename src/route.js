import campaign from './campaign.json' with { type: 'json' }
import office from './levels/office.js'
import meeting from './levels/meeting.js'
import quietFloor from './levels/quiet-floor.js'
import kitchen from './levels/kitchen.js'

const layouts = { office, meeting, 'quiet-floor': quietFloor, kitchen }
export function createRooms() {
  return campaign.map((meta) => ({ ...meta, place: layouts[meta.id] }))
}
