// Banco de palabras: una sola categoría de 27 entradas. Caos reparte hasta 14 palabras distintas de
// la MISMA categoría (15 jugadores, 1 impostor), por eso no se parte en categorías más chicas.
import type { Category } from '@/game/types'

export const WORDS: Record<Category, readonly string[]> = {
  todo: [
    'Messi', 'Cristiano Ronaldo', 'Alianza Lima', 'Universitario', 'Real Madrid', 'Barcelona',
    'Goku', 'Shrek', 'Bob Esponja', 'Los Simpson', 'Peppa Pig', 'Rayo McQueen',
    'GTA 6', 'Minecraft', 'Fortnite', 'Free Fire', 'Roblox', 'Titanic', 'Spider-Man',
    'Doomsday', 'Tongo', 'La Tigresa del Oriente', 'Susy Díaz', 'Taylor Swift', 'Yape',
    'UNT', 'Samanamud',
  ],
}
