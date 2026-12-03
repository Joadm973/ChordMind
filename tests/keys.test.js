import test from 'node:test'
import assert from 'node:assert/strict'
import { diatonic, freeKeyGroups, keys, pitchInKey, scale } from '../src/components/practice/music.js'

const all = freeKeyGroups.flatMap(group => group.options)

test('free practice offers every tonic once per mode; the daily key set is unchanged', () => {
  assert.deepEqual(Object.keys(keys), ['C', 'G', 'F', 'Am', 'Em', 'Dm'])
  assert.deepEqual(freeKeyGroups[0].options, Object.keys(keys))
  assert.equal(new Set(all).size, 24)
  for (const minor of [false, true]) {
    const mode = all.filter(key => key.endsWith('m') === minor)
    assert.equal(mode.length, 12)
    assert.equal(new Set(mode.map(key => scale(key)[0] % 12)).size, 12)
    const shape = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]
    for (const key of mode) {
      const notes = scale(key)
      assert.deepEqual(notes.map(note => note - notes[0]), shape)
      assert.equal(new Set(notes.map(note => pitchInKey(note, key)[0])).size, 7)
      assert.ok(notes[0] + 12 <= 71) // C3 through B4 on the touch keyboard
      assert.equal(diatonic(key, minor ? 1 : 6).name.endsWith('dim'), true)
      assert.equal(diatonic(key, 0).name, key.replace('b', '♭'))
    }
  }
})

test('flat and sharp keys are spelled by scale degree', () => {
  assert.deepEqual(scale('Bb').map(note => pitchInKey(note, 'Bb')), ['B♭', 'C', 'D', 'E♭', 'F', 'G', 'A'])
  assert.deepEqual(scale('F#').map(note => pitchInKey(note, 'F#')), ['F#', 'G#', 'A#', 'B', 'C#', 'D#', 'E#'])
  assert.deepEqual(scale('F#m').map(note => pitchInKey(note, 'F#m')), ['F#', 'G#', 'A', 'B', 'C#', 'D', 'E'])
})
