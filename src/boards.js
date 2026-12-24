import campaign from './campaign.json' with { type: 'json' }
import bosses from './bosses.json' with { type: 'json' }

// Bump a boss's board ID when its fight is replaced so old times stay separate in the database.
const boardId = (id) => (id === 'bill' ? 'bill-v2' : id)

const live = campaign.filter((stage) => !stage.draft)
// Levels hold 32 slices unless they say otherwise.
export const campaignSlices = live.reduce((sum, { slices = 32 }) => sum + slices, 0)

// The leaderboard routes, shared by the game and the API. A boss time never mixes with a full run.
export const fullGame = [
  ...live.map((stage) => stage.id),
  ...bosses.filter((boss) => !boss.battleOnly).map((boss) => boardId(boss.id)),
].join('-')
export const bossRoute = (id) => 'boss-' + boardId(id)
export const routes = [fullGame, ...bosses.map((boss) => bossRoute(boss.id))]
