import test from 'node:test'
import assert from 'node:assert/strict'
import { WORKSHOPS, workshopEvents } from '../src/components/learn/workshops.js'

test('two-hand lessons alternate on 1 and 3, then play both on 1', () => {
  const lesson = WORKSHOPS.find(item => item.id === 'two-hands')
  const [alternating, together] = lesson.stages
  assert.deepEqual(alternating.bars.map(bar => bar.chord), ['C', 'G', 'Am', 'F'])
  assert.deepEqual(workshopEvents(alternating.bars).map(event => event.at), [0, 2, 4, 6, 8, 10, 12, 14])
  assert.deepEqual(workshopEvents(together.bars).map(event => event.at), [0, 4, 8, 12])
  together.bars.forEach((bar, i) => {
    assert.deepEqual(bar.cues[0].notes, alternating.bars[i].cues.flatMap(cue => cue.notes))
  })
})

test('inversions keep G4 still, and the improv loop leaves room for the player', () => {
  const [inversions,, improv] = WORKSHOPS
  assert.ok(inversions.stages[0].bars.every(bar => bar.cues[0].notes.includes('G4')))
  const stage = improv.stages[0]
  assert.deepEqual(stage.melody, ['C4', 'E4', 'G4'])
  assert.equal(workshopEvents(stage.bars, true).length, 2)
  assert.ok(workshopEvents(stage.bars, true).every(event => event.notes.every(note => !stage.melody.includes(note))))
  assert.equal(workshopEvents(stage.bars).length, 7)
})
