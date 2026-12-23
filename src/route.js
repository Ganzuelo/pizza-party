import campaign from './campaign.json' with { type: 'json' }
import office from './levels/office.js'
import meeting from './levels/meeting.js'
import kitchen from './levels/kitchen.js'

const layouts = { office, meeting, kitchen }
export function createRooms() {
  return campaign.map((meta) => ({ ...meta, place: layouts[meta.id] }))
}
