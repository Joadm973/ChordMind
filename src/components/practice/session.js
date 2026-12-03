import { ALL_PITCHES, WHITE_PITCHES } from '../../utils/notes.js'
import { diatonic, keys, pitch, patterns } from './music.js'
import { passedDays, weakTarget } from './history.js'

const tonalities = Object.keys(keys)

export const sessionFormats = {
  daily: {
    title: 'Ma séance',
    blocks: [['notes', 5], ['chords', 5], ['scales', 5], ['rhythm', 5], ['improv', 10]]
  },
  express: {
    title: 'Séance express',
    blocks: [['notes', 1], ['chords', 2], ['improv', 2]]
  }
}

// Accords diatoniques d'une tonalité, hors accord diminué. Avec une note, seuls
// ceux qui la contiennent sont gardés.
function chordsWith(key, note) {
  return [5, 0, 3, 4, 1, 2, 6]
    .map((degree) => ({ degree, ...diatonic(key, degree) }))
    .filter(
      (c) =>
        !c.name.endsWith('dim') &&
        (note === undefined || c.notes.some((n) => pitch(n) === note))
    )
}

export function dailyPlan(history, physical, whiteOnly = false) {
  const studied = new Set(
    history
      .filter((e) => e.skill === 'notes' && e.rating === 'Fluide')
      .map((e) => e.target)
  )
  const pool = !whiteOnly && WHITE_PITCHES.every((n) => studied.has(n))
    ? ALL_PITCHES
    : WHITE_PITCHES
  // La note prioritaire peut être n'importe quelle touche du clavier.
  const weak = weakTarget(history, 'notes', pool)
  const focus = history.length ? weak : 'A'
  // Quand une tonalité contient la note (ce que ne font ni C#, ni D#, ni G# avec
  // les six tonalités proposées), la séance les relie : tonalité et accord en
  // contiennent la note. Sinon la note reste dans le bloc de notes, et la tonalité
  // et l'accord de l'improvisation sont choisis séparément, par leurs révisions.
  const homeKeys = tonalities.filter((k) => chordsWith(k, focus).length)
  const linked = homeKeys.length > 0
  const scaleKey = weakTarget(
    history,
    'scales',
    linked ? homeKeys : tonalities
  )
  const matching = chordsWith(scaleKey, linked ? focus : undefined)
  const name = weakTarget(
    history,
    'chords',
    matching.map((c) => c.name)
  )
  const degree = (matching.find((c) => c.name === name) ?? matching[0]).degree
  const chord = diatonic(scaleKey, degree)
  const progression = [
    degree,
    ...patterns[0].filter((d) => d !== degree)
  ].slice(0, 4)
  const misses = history
    .filter(
      (e) => e.skill === 'notes' && e.target === focus && e.rating !== 'Fluide'
    )
    .at(-1)
  const coordination = physical
    ? 'Basse tenue à gauche, motif libre à droite'
    : 'Écoute le motif, puis reproduis chaque main sur l’écran'
  const lastNotes = history
    .filter((e) => e.skill === 'notes' && e.ms != null)
    .slice(-20)
  const fluent = lastNotes.filter((e) => e.rating === 'Fluide').length
  const previousLimit = lastNotes.at(-1)?.limit ?? 5
  const limits = [5, 3, 2, 1.5]
  const current = Math.max(0, limits.indexOf(previousLimit))
  const faster = lastNotes.length === 20 && fluent >= 16
  const limit =
    limits[
      faster
        ? Math.min(3, current + 1)
        : fluent < 10
          ? Math.max(0, current - 1)
          : current
    ]
  const stage2 = passedDays(history, 'Maîtriser le clavier') >= 2
  const rhythmLevel = passedDays(history, 'Comprendre la tonalité') >= 2 ? 1 : 0
  const passes = history
    .filter((e) => e.skill === 'improv' && e.rating)
    .slice(-3)
  const guide =
    passes.length && passes.every((e) => e.rating === 'Fluide')
      ? Math.max(0, 2 - passes.length)
      : 2
  return {
    focus,
    chordTones: [...new Set([focus, ...chord.notes.map(pitch)])],
    limit,
    stage2,
    rhythmLevel,
    guide,
    allKeys: pool === ALL_PITCHES,
    degree,
    key: scaleKey,
    progression,
    coordination,
    reason: misses
      ? focus + ' a demandé un nouvel essai ou davantage de temps.'
      : linked
        ? 'Retrouve ' +
          focus +
          ', construis ' +
          chord.name +
          ', puis improvise en ' +
          scaleKey +
          '.'
        : 'Retrouve ' +
          focus +
          ', puis construis ' +
          chord.name +
          ' et improvise en ' +
          scaleKey +
          '.'
  }
}

export function expressPlan(history, physical) {
  return {
    ...dailyPlan(history, physical, true),
    noteCount: 8,
    limit: 5,
    stage2: false,
    guide: 2
  }
}
