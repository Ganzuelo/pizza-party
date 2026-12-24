import campaign from './campaign.json' with { type: 'json' }
import commute from './levels/commute.js'
import office from './levels/office.js'
import officeNano from './levels/office-nano.js'
import meeting from './levels/meeting.js'
import quietFloor from './levels/quiet-floor.js'
import mailroom from './levels/mailroom.js'
import kitchen from './levels/kitchen.js'

const layouts = { commute, 'commute-nano': commute, office, 'office-nano': officeNano, meeting, 'quiet-floor': quietFloor, mailroom, kitchen }
// Draft levels stay out of the campaign unless a playtest asks for one by ID.
export function createRooms(playtest) {
  return campaign
    .filter((meta) => !meta.draft || meta.id === playtest)
    .map((meta) => ({ ...meta, place: layouts[meta.id] }))
}
