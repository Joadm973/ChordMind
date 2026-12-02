import test from 'node:test'
import assert from 'node:assert/strict'
import { dailyPlan } from '../src/components/practice/session.js'
import { sameChord, diatonic } from '../src/components/practice/music.js'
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
