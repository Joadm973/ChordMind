import { ALL_PITCHES } from '../../utils/notes.js'

export const skills = {
  notes: 'Notes',
  chords: 'Accords',
  scales: 'Gammes et tonalités',
  rhythm: 'Rythme et mains',
  improv: 'Improvisation',
  ear: 'Oreille musicale'
}
export const qualities = {
  '': [0, 4, 7],
  m: [0, 3, 7],
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7]
}
export const keys = { C: 0, G: 7, F: 5, Am: 9, Em: 4, Dm: 2 }
export const pitch = (n) => ALL_PITCHES[n % 12]
export const keyName = (n) => pitch(n) + (Math.floor(n / 12) - 1)
export function midi(key) {
  const [, name, octave] = /^([A-G]#?)(-?\d+)$/.exec(key)
  return (Number(octave) + 1) * 12 + ALL_PITCHES.indexOf(name)
}
export function scale(key) {
  const steps = key.endsWith('m')
    ? [0, 2, 3, 5, 7, 8, 10]
    : [0, 2, 4, 5, 7, 9, 11]
  return steps.map((step) => 48 + keys[key] + step)
}
export function diatonic(key, degree) {
  const tones = scale(key)
  const notes = [0, 2, 4].map(
    (step) => tones[(degree + step) % 7] + (degree + step >= 7 ? 12 : 0)
  )
  const suffix =
    notes[2] - notes[0] === 6 ? 'dim' : notes[1] - notes[0] === 3 ? 'm' : ''
  return { name: pitchInKey(notes[0], key) + suffix, notes }
}
export const patterns = [
  [5, 3, 0, 4],
  [0, 3, 4, 0],
  [0, 5, 3, 4],
  [1, 4, 0, 0]
]
export function sameChord(played, expected, inversion = false) {
  const classes = new Set(played.map((n) => n % 12))
  return (
    classes.size === expected.length &&
    expected.every((n) => classes.has(n % 12)) &&
    (!inversion || Math.min(...played) % 12 === expected[0] % 12)
  )
}

export const ratings = ['Fluide', 'Avec hésitation', 'À revoir']
export function pitchInKey(n, key) {
  const name = pitch(n)
  return ['F', 'Dm'].includes(key) && name === 'A#' ? 'B♭' : name
}
