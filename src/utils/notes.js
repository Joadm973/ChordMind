// Données et helpers sur les notes, partagés par le clavier, le son et l'entraînement.

// Clavier de 2 octaves, de C3 à B4
export const WHITE_KEYS = [
  'C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3',
  'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4'
]

// Touches noires : leftWhite = index de la touche blanche située à gauche
export const BLACK_KEYS = [
  { leftWhite: 0,  note: 'C#3' },
  { leftWhite: 1,  note: 'D#3' },
  { leftWhite: 3,  note: 'F#3' },
  { leftWhite: 4,  note: 'G#3' },
  { leftWhite: 5,  note: 'A#3' },
  { leftWhite: 7,  note: 'C#4' },
  { leftWhite: 8,  note: 'D#4' },
  { leftWhite: 10, note: 'F#4' },
  { leftWhite: 11, note: 'G#4' },
  { leftWhite: 12, note: 'A#4' }
]

export const ALL_KEYS = [...WHITE_KEYS, ...BLACK_KEYS.map((k) => k.note)]

// Classes de hauteur (sans octave)
export const WHITE_PITCHES = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
export const ALL_PITCHES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

/** "C#3" → "C#", "A4" → "A" */
export const pitchOf = (key) => key.replace(/\d+$/, '')

const SOLFEGE = { C: 'Do', D: 'Ré', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' }
const FLAT_EQUIVALENT = { 'C#': 'D♭', 'D#': 'E♭', 'F#': 'G♭', 'G#': 'A♭', 'A#': 'B♭' }
// Prononciation française des lettres, pour la synthèse vocale
const SPOKEN_LETTER = { C: 'cé', D: 'dé', E: 'eu', F: 'èf', G: 'gé', A: 'a', B: 'bé' }

export const isSharp = (pitch) => pitch.includes('#')

/** "F#" → "F♯" */
export const letterLabel = (pitch) => pitch.replace('#', '♯')

/** "F#" → "Fa dièse" */
export const solfegeLabel = (pitch) => SOLFEGE[pitch[0]] + (isSharp(pitch) ? ' dièse' : '')

/** "F#" → "G♭" (null pour une note naturelle) */
export const flatLabel = (pitch) => FLAT_EQUIVALENT[pitch] ?? null

/** "F#" → "èf dièse" */
export const spokenLabel = (pitch) => SPOKEN_LETTER[pitch[0]] + (isSharp(pitch) ? ' dièse' : '')

/** Fréquence en Hz d'une touche ("A4" → 440). null si la touche est invalide. */
export function frequencyOf(key) {
  const match = key.match(/^([A-G]#?)(\d)$/)
  if (!match) return null
  const index = ALL_PITCHES.indexOf(match[1])
  if (index < 0) return null
  const semitonesFromA4 = index - 9 + (Number(match[2]) - 4) * 12
  return 440 * 2 ** (semitonesFromA4 / 12)
}
