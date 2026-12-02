import { ALL_PITCHES, WHITE_PITCHES } from '../../utils/notes.js'
import { diatonic, pitch, patterns } from './music.js'
import { passedDays, weakTarget } from './history.js'

export function dailyPlan(history, physical) {
  const studied = new Set(
    history
      .filter((e) => e.skill === 'notes' && e.rating === 'Fluide')
      .map((e) => e.target)
  )
  const pool = WHITE_PITCHES.every((n) => studied.has(n))
    ? ALL_PITCHES
    : WHITE_PITCHES
  const weak = weakTarget(history, 'notes', pool)
  const focus = history.length ? weak : 'A'
  const scaleKey = weakTarget(history, 'scales', [
    'C',
    'G',
    'F',
    'Am',
    'Em',
    'Dm'
  ])
  const possible = [5, 0, 3, 4, 1, 2, 6].map((d) => ({
    degree: d,
    ...diatonic(scaleKey, d)
  }))
  const matching = possible.filter(
    (c) => !c.name.endsWith('dim') && c.notes.some((n) => pitch(n) === focus)
  )
  const name = weakTarget(
    history,
    'chords',
    matching.map((c) => c.name)
  )
  const degree = matching.find((c) => c.name === name)?.degree ?? 0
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
      : 'Retrouve ' +
        focus +
        ', construis ' +
        chord.name +
        ', puis improvise en ' +
        scaleKey +
        '.'
  }
}
