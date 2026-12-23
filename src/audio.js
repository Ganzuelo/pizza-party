import { world, roomAt, rooms, $, storage } from './context.js'
import { bossBeat } from './boss.js'
let ac, master
function audio() {
  if (world.muted || !window.AudioContext) return
  if (!ac) {
    ac = new AudioContext()
    master = ac.createGain()
    master.gain.value = 0.46
    master.connect(ac.destination)
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {})
}
function note(hz, dur = 0.14, vol = 0.13, delay = 0, wave = 'sine', to = hz) {
  if (!ac || world.muted) return
  const a = ac.currentTime + delay,
    o = ac.createOscillator(),
    v = ac.createGain()
  o.type = wave
  o.frequency.setValueAtTime(hz, a)
  o.frequency.exponentialRampToValueAtTime(to, a + dur)
  v.gain.setValueAtTime(0.0001, a)
  v.gain.exponentialRampToValueAtTime(vol, a + 0.008)
  v.gain.exponentialRampToValueAtTime(0.0001, a + dur)
  o.connect(v).connect(master)
  o.start(a)
  o.stop(a + dur + 0.01)
}
function jingle(hzs, d = 0.084) {
  hzs.forEach((hz, i) => note(hz, 0.36, 0.18, i * d, 'triangle'))
}
function music() {
  if (!ac || world.muted) return
  let now = ac.currentTime
  if (world.nextBeat < now) world.nextBeat = now + 0.01
  if (world.nextBeat > now + 0.08) return
  if (world.boss) {
    bossBeat(world.nextBeat - now)
    return
  }
  const chords = [
    [130.81, 329.63, 392, 493.88],
    [110, 261.63, 329.63, 392],
    [146.83, 293.66, 349.23, 440],
    [98, 246.94, 293.66, 392],
  ]
  const room = roomAt(world.hero.x)
  const [bass, ...ch] = chords[rooms[room].chords[Math.floor(world.beat / 8) % 4]],
    b = world.beat % 8,
    delay = world.nextBeat - now
  if (b === 0 || b === 4) note(bass * (b ? 1.5 : 1), 0.39, 0.14, delay)
  if ([0, 3, 6].includes(b)) ch.forEach((n) => note(n, 0.29, 0.037, delay, 'triangle'))
  if ([2, 5, 7].includes(b))
    note(ch[(world.beat + Math.floor(world.beat / 8)) % 3] * 2, 0.18, 0.048, delay)
  if (b % 2 === 0) note(140, 0.09, 0.08, delay, 'sine', 52)
  if (rooms[room].theme === 'meeting' && b % 4 === 2) note(970, 0.055, 0.037, delay, 'triangle', 530)
  if (rooms[room].theme === 'kitchen' && b % 2) note(ch[(b + 1) % 3] * 2, 0.15, 0.05, delay, 'sine')
  world.beat++
  world.nextBeat += world.hero.boost > 0 ? 0.185 : rooms[room].tempo
}
function muteButton() {
  $('#sound').title = world.muted ? 'Enable sound (M)' : 'Mute (M)'
  $('#sound').ariaLabel = world.muted ? 'Enable sound' : 'Mute'
  $('#waves').setAttribute(
    'd',
    world.muted ? 'M16 9L22 15M22 9L16 15' : 'M16 8Q20 12 16 16M19 4Q27 12 19 20',
  )
}
function toggleSound() {
  world.muted = !world.muted
  storage.set('muted', +world.muted)
  muteButton()
  audio()
  if (master) master.gain.value = world.muted ? 0 : 0.46
  if (!world.muted) jingle([440, 660])
}

export { audio, jingle, note, toggleSound, muteButton, music }
