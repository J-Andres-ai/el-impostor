// Sonidos sintetizados con Web Audio: sin archivos ni red, funcionan en modo avión.
// Ningún sonido depende del rol ni del tipo de ronda antes de End: el oído no puede delatar a nadie.

export type Sound = 'tap' | 'card' | 'drum' | 'fanfare' | 'trombone'

/** Pausa de suspenso de Result: el redoble dura esto y el anuncio aterriza cuando remata. Siempre igual. */
export const SUSPENSE_MS = 900

const KEY = 'impostor:sonido'
let ctx: AudioContext | null = null

export const isMuted = () => localStorage.getItem(KEY) === 'off'
export const setMuted = (muted: boolean) => localStorage.setItem(KEY, muted ? 'off' : 'on')

type Tone = { freq: number; at?: number; dur?: number; gain?: number; to?: number; type?: OscillatorType }

function tone(c: AudioContext, { freq, at = 0, dur = 0.12, gain = 0.15, to, type = 'sine' }: Tone) {
  const t = c.currentTime + at
  const osc = c.createOscillator()
  const env = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur)
  env.gain.setValueAtTime(0.0001, t)
  env.gain.exponentialRampToValueAtTime(gain, t + 0.008)
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(env).connect(c.destination)
  osc.start(t)
  osc.stop(t + dur + 0.02)
}

/** Golpe de ruido filtrado: el parche del redoble. */
function hit(c: AudioContext, at: number, gain: number, dur = 0.06) {
  const t = c.currentTime + at
  const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const src = c.createBufferSource()
  const band = c.createBiquadFilter()
  const env = c.createGain()
  src.buffer = buffer
  band.type = 'bandpass'
  band.frequency.value = 1800
  env.gain.setValueAtTime(gain, t)
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(band).connect(env).connect(c.destination)
  src.start(t)
}

const SOUNDS: Record<Sound, (c: AudioContext) => void> = {
  // Clic corto y suave en cada botón.
  tap: (c) => tone(c, { freq: 900, to: 600, dur: 0.05, gain: 0.08 }),
  // Tarjeta: dos notas que suben. La misma para inocentes e impostores.
  card: (c) => {
    tone(c, { freq: 660, dur: 0.14, type: 'triangle', gain: 0.18 })
    tone(c, { freq: 990, at: 0.09, dur: 0.24, type: 'triangle', gain: 0.18 })
  },
  // Result: redoble que crece durante la pausa de suspenso y remata justo cuando aterriza el anuncio.
  drum: (c) => {
    const end = SUSPENSE_MS / 1000
    const n = Math.round(end / 0.033)
    for (let i = 0; i < n; i++) hit(c, i * 0.033, 0.04 + (i / n) * 0.14)
    tone(c, { freq: 130, to: 55, at: end, dur: 0.4, gain: 0.35 })
    hit(c, end, 0.25, 0.25)
  },
  // Final con ganador: arpegio ascendente.
  fanfare: (c) =>
    [523, 659, 784, 1047].forEach((freq, i) =>
      tone(c, { freq, at: i * 0.11, dur: i === 3 ? 0.55 : 0.16, type: 'triangle', gain: 0.16 })),
  // Final de ronda troll (Sin impostores, Todos impostores): trombón triste que baja, la versión burlona.
  trombone: (c) =>
    [392, 370, 349, 330].forEach((freq, i) =>
      tone(c, { freq, to: i === 3 ? 262 : undefined, at: i * 0.3, dur: i === 3 ? 0.7 : 0.26, type: 'sawtooth', gain: 0.06 })),
}

export function play(sound: Sound) {
  if (isMuted() || typeof AudioContext === 'undefined') return
  ctx ??= new AudioContext()
  // Sin un toque previo el navegador deja el contexto suspendido: se queda en silencio, sin error.
  if (ctx.state === 'suspended') void ctx.resume()
  SOUNDS[sound](ctx)
}
