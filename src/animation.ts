import definitions from './clips.json'
type Clip = keyof typeof definitions
type Frame = [name: string, duration: number, height: number, lift: number, endLift?: number]
type Motion = {
  clip?: Clip
  elapsed: number
  stride: number
  lock: number
  boost: number
  on: boolean
  ducking: boolean
  hit: { age: number } | null
  pit: number[] | null
  vy: number
  vx: number
  dir: number
  bounce?: number
}

const standDuration = Number(definitions.stand.frames[0][1])
const impactDuration = definitions.impact.frames.reduce((sum, f) => sum + Number(f[1]), 0)
export const clearDuration = definitions.celebrate.frames.reduce((sum, f) => sum + Number(f[1]), 0)

function nextClip(h: Motion): Clip | undefined {
  if (h.pit) return 'pit'
  if (h.hit && h.hit.age < impactDuration && !h.bounce && !h.ducking) return 'impact'
  if (h.lock) return 'hurt'
  if (h.bounce) return 'stomp'
  if (!h.on) return h.vy < 0 ? 'rise' : 'fall'
  if (h.ducking) return 'duck'
  if (h.clip === 'duck' || (h.clip === 'stand' && h.elapsed < standDuration)) return 'stand'
  if (['rise', 'fall', 'stomp'].includes(h.clip ?? '')) return 'land'
  if (h.clip === 'land' && h.elapsed < 0.08) return 'land'
  if (h.vx * h.dir < -60) return 'skid'
  const speed = Math.abs(h.vx)
  if (speed < 35) return undefined
  if (h.boost) return 'sprint'
  return speed < 300 ? 'walk' : 'run'
}

export function updateMotion(h: Motion, dt: number) {
  if (h.hit) {
    h.hit.age += dt
    if (h.hit.age >= 0.85) h.hit = null
  }
  h.bounce = Math.max(0, (h.bounce ?? 0) - dt)
  const clip = nextClip(h)
  h.elapsed = clip === h.clip ? h.elapsed + dt : 0
  h.clip = clip
}

// Locomotion uses distance in strides. Other clips use seconds since the transition.
export function sampleClip(clip: Clip, elapsed: number, stride: number, reduced: boolean) {
  const { frames, loop } = definitions[clip] as { frames: Frame[]; loop: boolean }
  const duration = frames.reduce((sum, f) => sum + f[1], 0)
  let time = ['run', 'sprint', 'walk'].includes(clip) ? stride : elapsed
  if (loop) time %= duration
  if (reduced) time = clip === 'duck' || clip === 'pit' ? duration : 0
  for (const [name, length, height, lift, endLift = lift] of frames) {
    if (time < length) return { name, height, lift: reduced ? 0 : lift + (endLift - lift) * time / length }
    time -= length
  }
  const [name, , height, lift, endLift = lift] = frames[frames.length - 1]
  return { name, height, lift: reduced ? 0 : endLift }
}
