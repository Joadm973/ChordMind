import test from 'node:test'
import assert from 'node:assert/strict'
import { makeNoteSeries } from '../src/components/practice/noteSeries.js'
import { WHITE_PITCHES, ALL_PITCHES } from '../src/utils/notes.js'

test('all enabled notes appear before repeats, including with D and B prioritised', () => {
  for (const pool of [WHITE_PITCHES, ALL_PITCHES]) {
    const notes = makeNoteSeries(pool, 40, ['D', 'B', 'D'])
    assert.deepEqual(notes.slice(0, 2), ['D', 'B'])
    const sortedPool = [...pool].sort()
    for (let i = 0; i + pool.length <= notes.length; i += pool.length) {
      assert.deepEqual(notes.slice(i, i + pool.length).sort(), sortedPool)
    }
    assert.ok(notes.every((note, i) => note !== notes[i - 1]))
  }
})

test('shuffling is never just a scale, preserves daily openings and respects white-only mode', () => {
  const identity = () => 0.999
  assert.notDeepEqual(makeNoteSeries(WHITE_PITCHES, 7, [], identity), WHITE_PITCHES)
  const express = makeNoteSeries(WHITE_PITCHES, 8, ['A', 'C', 'E', 'F#'], identity)
  assert.deepEqual(express.slice(0, 3), ['A', 'C', 'E'])
  assert.deepEqual([...new Set(express)].sort(), [...WHITE_PITCHES].sort())
})
