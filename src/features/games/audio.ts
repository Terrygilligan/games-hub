// Shared WebAudio SFX synth — no asset files, all sounds generated.
// Mute is global (`games-hub.muted`) so every game respects one switch.
// The AudioContext is created lazily inside a play call, which always
// originates from a user gesture — satisfies the autoplay policy.

const MUTE_KEY = 'games-hub.muted'

let ctx: AudioContext | null = null

export const isMuted = (): boolean => {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

export const setMuted = (m: boolean) => {
  try {
    localStorage.setItem(MUTE_KEY, m ? '1' : '0')
  } catch {
    // storage unavailable
  }
}

const ac = (): AudioContext | null => {
  if (isMuted()) return null
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

const tone = (freq: number, dur: number, type: OscillatorType = 'square', vol = 0.06, slideTo?: number) => {
  const c = ac()
  if (!c) return
  const o = c.createOscillator()
  const g = c.createGain()
  const t = c.currentTime
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t + dur)
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g)
  g.connect(c.destination)
  o.start(t)
  o.stop(t + dur)
}

const noise = (dur: number, vol = 0.15, freq = 800) => {
  const c = ac()
  if (!c) return
  const len = Math.floor(c.sampleRate * dur)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
  const src = c.createBufferSource()
  src.buffer = buf
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = freq
  const g = c.createGain()
  const t = c.currentTime
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f)
  f.connect(g)
  g.connect(c.destination)
  src.start(t)
}

export const sfx = {
  /** Player laser */
  shoot: () => tone(880, 0.07, 'square', 0.045, 240),
  /** Alien destroyed */
  explode: () => noise(0.22, 0.16, 900),
  /** Player hit */
  hit: () => tone(220, 0.3, 'sawtooth', 0.12, 55),
  /** Formation march tick — call once per step */
  march: () => tone(140, 0.045, 'square', 0.03),
  /** Wave cleared */
  waveClear: () => {
    tone(523, 0.09, 'triangle', 0.08)
    setTimeout(() => tone(659, 0.09, 'triangle', 0.08), 90)
    setTimeout(() => tone(784, 0.14, 'triangle', 0.09), 180)
  },
  /** Game over — descending minor phrase */
  gameOver: () => {
    tone(392, 0.18, 'triangle', 0.1)
    setTimeout(() => tone(311, 0.18, 'triangle', 0.1), 180)
    setTimeout(() => tone(262, 0.34, 'triangle', 0.1), 360)
  },
}
