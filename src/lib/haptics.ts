// Vibración con web-haptics: API de vibración en Android y el interruptor nativo de iOS en iPhone.
// Es el único punto de la app que vibra, y solo en cuatro momentos. Ninguno ocurre en el reparto
// ni en las pantallas de turno, y ninguno depende del rol ni del tipo de ronda: una ronda
// sorpresa vibra igual que una normal hasta End.
import { WebHaptics } from 'web-haptics'

const MOMENTS = {
  elegir: 'selection', // tocar a un jugador en la votación: muy suave
  confirmar: 'light', // Confirmar voto: suave
  anuncio: 'medium', // expulsión o empate en Result, cuando aterriza el anuncio
  final: 'success', // ganador en End
} as const

const KEY = 'impostor:vibracion'
const haptics = new WebHaptics() // el constructor no toca el DOM: el interruptor de iOS se crea al primer uso

/** Activada por defecto; se apaga desde la isla y la preferencia se guarda como la del sonido. */
export const isVibrationOn = () => localStorage.getItem(KEY) !== 'off'
export const setVibrationOn = (on: boolean) => localStorage.setItem(KEY, on ? 'on' : 'off')

export function vibrate(moment: keyof typeof MOMENTS) {
  if (isVibrationOn()) void haptics.trigger(MOMENTS[moment])
}
