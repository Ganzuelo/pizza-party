import campaign from './campaign.json' with { type: 'json' }
import bosses from './bosses.json' with { type: 'json' }

// The leaderboard routes, shared by the game and the API. A boss time never mixes with a full run.
export const fullGame = [...campaign, ...bosses.filter((boss) => !boss.battleOnly)].map((stage) => stage.id).join('-')
export const bossRoute = (id) => 'boss-' + id
export const routes = [fullGame, ...bosses.map((boss) => bossRoute(boss.id))]
