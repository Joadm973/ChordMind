import test from 'node:test'
import assert from 'node:assert/strict'
import { dailyPlan, expressPlan, sessionFormats } from '../src/components/practice/session.js'
import {
  sameChord,
  diatonic,
  pitch,
  keys,
  ratings
} from '../src/components/practice/music.js'
import { ALL_PITCHES, WHITE_PITCHES } from '../src/utils/notes.js'
import { weakTarget, passedDays } from '../src/components/practice/history.js'
import { midiFile, arrange } from '../src/components/practice/song.js'

test('First session connects A to Am and its backing progression', () => {
  const plan = dailyPlan([], true)
  assert.equal(plan.focus, 'A')
  assert.equal(diatonic(plan.key, plan.degree).name, 'Am')
  assert.deepEqual(plan.progression, [5, 3, 0, 4])
})
test('Spaced reviews count distinct days and bring back hesitant notes', () => {
  const day = 86400000,
    now = Date.now()
  const entry = (target, ago, rating = 'Fluide') => ({
    at: now - ago * day,
    target,
    skill: 'notes',
    rating
  })
  const history = [entry('A', 1.5), entry('A', 0.5), entry('E', 1.2)]
  assert.equal(weakTarget(history, 'notes', ['A', 'E']), 'E')
  assert.equal(
    dailyPlan([...history, entry('G', 0.1, 'Avec hésitation')], false).focus,
    'G'
  )
  const pass = { skill: 'parcours', target: 's1', rating: 'Fluide', at: now }
  assert.equal(passedDays([pass, pass], 's1'), 1)
  assert.equal(passedDays([pass, { ...pass, at: now - day }], 's1'), 2)
})
test('Chord identity accepts doublings; a requested inversion checks the lowest note', () => {
  assert.ok(sameChord([48, 52, 55, 60], [64, 67, 72]))
  assert.ok(!sameChord([48, 52, 55], [64, 67, 72], true))
  assert.ok(sameChord([60, 55, 52], [64, 67, 72], true))
  assert.ok(!sameChord([48, 52, 55, 58], [48, 52, 55]))
})
test('Composition retains bass choices and places section B and its melody after A', () => {
  const section = {
    degrees: [0, 3, 4, 0],
    bass: [1, 0, 0, 0],
    motif: [{ beat: 0, n: 72, length: 0.5 }]
  }
  const idea = { key: 'C', tempo: 72, sections: [section, section] }
  const events = arrange(idea)
  assert.equal(events[0].n, 40)
  assert.deepEqual(
    events.filter((e) => e.channel === 2).map((e) => e.beat),
    [0, 16]
  )
  const file = Buffer.from(midiFile(idea))
  assert.equal(file.toString('ascii', 0, 4), 'MThd')
  assert.equal(file.toString('ascii', 14, 18), 'MTrk')
  assert.equal(file.readUInt32BE(18), file.length - 22)
  assert.deepEqual([...file.subarray(-4)], [0, 255, 47, 0])
})

// --- Note prioritaire, tonalité et accord de dailyPlan ---
const DAY = 86400000
const homeless = ['C#', 'D#', 'G#'] // dans aucun accord des six tonalités proposées
const rated = (skill, target, rating, ago) => ({
  skill,
  target,
  rating,
  at: Date.now() - ago * DAY
})

// Invariants de tout plan, quel que soit l'historique.
function assertPlan(plan, label) {
  const chord = diatonic(plan.key, plan.degree)
  const tones = chord.notes.map(pitch)
  assert.ok(Object.keys(keys).includes(plan.key), label)
  assert.ok(
    !chord.name.endsWith('dim'),
    `${label} : accord diminué ${chord.name} en ${plan.key}`
  )
  assert.equal(plan.chordTones[0], plan.focus, label)
  assert.deepEqual(
    [...plan.chordTones].sort(),
    [...new Set([plan.focus, ...tones])].sort(),
    label
  )
  assert.equal(plan.progression[0], plan.degree, label)
  assert.ok(plan.reason.includes(plan.focus), label)
  // Quand une tonalité contient la note, l'accord proposé la contient aussi.
  if (!homeless.includes(plan.focus))
    assert.ok(
      tones.includes(plan.focus),
      `${label} : ${plan.focus} est étranger à ${chord.name} (${plan.key} : ${tones.join(', ')})`
    )
}

test('Documented case: C# stays the priority note, with its own chord and tonality', () => {
  const fluent = WHITE_PITCHES.map((target, i) =>
    rated('notes', target, 'Fluide', 3 + i)
  )
  const plan = dailyPlan([...fluent, rated('notes', 'C#', 'À revoir', 0)], false)
  assert.equal(plan.allKeys, true)
  assert.equal(plan.focus, 'C#')
  assertPlan(plan, 'cas documenté')
})

test('Without a home tonality, the tonality and chord follow their own reviews', () => {
  const history = [
    ...ALL_PITCHES.map((n) => rated('notes', n, n === 'C#' ? 'À revoir' : 'Fluide', n === 'C#' ? 0 : 3)),
    ...Object.keys(keys).map((k) => rated('scales', k, k === 'Em' ? 'À revoir' : 'Fluide', k === 'Em' ? 0 : 2)),
    rated('chords', 'D', 'À revoir', 0)
  ]
  const plan = dailyPlan(history, false)
  assert.equal(plan.focus, 'C#')
  assert.equal(plan.key, 'Em')
  assert.equal(diatonic('Em', plan.degree).name, 'D')
  assertPlan(plan, 'tonalité et accord indépendants')
})

test('The reason does not claim that a homeless note is part of the chord', () => {
  const fluent = WHITE_PITCHES.map((target) => rated('notes', target, 'Fluide', 0))
  const plan = dailyPlan(fluent, false)
  assert.equal(plan.focus, 'C#')
  assert.match(plan.reason, /^Retrouve C#, puis construis .+ et improvise en C\.$/)
  assertPlan(plan, 'texte de la séance')
})

test('Every weak note is kept, and gets a chord that contains it whenever one exists', () => {
  for (const weak of ALL_PITCHES) {
    for (const dueKey of Object.keys(keys)) {
      const history = [
        ...ALL_PITCHES.flatMap((n) => [
          rated('notes', n, n === weak ? 'À revoir' : 'Fluide', n === weak ? 0 : 2),
          ...(n === weak ? [] : [rated('notes', n, 'Fluide', 3)])
        ]),
        ...Object.keys(keys).map((k) =>
          rated('scales', k, k === dueKey ? 'À revoir' : 'Fluide', k === dueKey ? 0 : 2)
        )
      ]
      const plan = dailyPlan(history, false)
      const label = `${weak} à revoir, tonalité ${dueKey} en retard`
      assert.equal(plan.focus, weak, label)
      assertPlan(plan, label)
    }
  }
})

test('Any history yields a coherent plan', () => {
  let seed = 20240607
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const pick = (list) => list[Math.floor(random() * list.length)]
  const now = Date.now()
  const chordNames = ['C', 'Am', 'F', 'G', 'Dm', 'Em', 'B♭']
  for (let run = 0; run < 400; run++) {
    const history = Array.from({ length: Math.floor(random() * 80) }, () => {
      const skill = pick(['notes', 'notes', 'scales', 'chords', 'improv'])
      const target = {
        notes: () => pick(random() < 0.5 ? WHITE_PITCHES : ALL_PITCHES),
        scales: () => pick(Object.keys(keys)),
        chords: () => pick(chordNames),
        improv: () => 'boucle'
      }[skill]()
      return {
        skill,
        target,
        rating: pick(ratings),
        at: now - Math.floor(random() * 10 * 24) * 3600000,
        ...(skill === 'notes' && { ms: 400 + random() * 4000, limit: pick([5, 3, 2, 1.5]) })
      }
    })
    assertPlan(dailyPlan(history, random() < 0.5), `historique aléatoire n°${run}`)
  }
})

test('Express is 1 + 2 + 2 minutes and stays on white keys', () => {
  const history = WHITE_PITCHES.map((target) => ({
    skill: 'notes', target, rating: 'Fluide', at: Date.now()
  }))
  assert.equal(dailyPlan(history, false).allKeys, true)
  const plan = expressPlan(history, false)
  assert.equal(plan.allKeys, false)
  assert.ok(WHITE_PITCHES.includes(plan.focus))
  assert.equal(plan.noteCount, 8)
  assert.equal(plan.stage2, false)
  assert.equal(plan.progression[0], plan.degree)
  assert.deepEqual(sessionFormats.express.blocks, [
    ['notes', 1], ['chords', 2], ['improv', 2]
  ])
  assert.equal(sessionFormats.daily.blocks.reduce((sum, [, min]) => sum + min, 0), 30)
})
