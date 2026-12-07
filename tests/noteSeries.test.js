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

test('free series mix directions and spacing across passes without a fixed opening', () => {
  for (const pool of [WHITE_PITCHES, ALL_PITCHES]) {
    const openings = new Set()
    const near = Math.max(2, Math.floor(pool.length / 4))
    for (let seed = 0; seed < 256; seed++) {
      let state = seed
      const random = () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0
        return state / 2 ** 32
      }
      const series = makeNoteSeries(pool, 40, [], random)
      openings.add(series[0])
      assert.ok(series.every((note, i) => note !== series[i - 1]))
      for (let i = 0; i + pool.length <= series.length; i += pool.length) {
        assert.equal(new Set(series.slice(i, i + pool.length)).size, pool.length)
      }
      const steps = series.slice(1).map((note, i) => pool.indexOf(note) - pool.indexOf(series[i]))
      for (let i = 0; i + 2 < steps.length; i++) {
        const triplet = steps.slice(i, i + 3)
        assert.ok(triplet.some(step => step > 0) && triplet.some(step => step < 0))
        assert.ok(triplet.some(step => Math.abs(step) > near))
      }
    }
    assert.equal(openings.size, pool.length)
  }
})

test('tiny pools terminate and still avoid repeats between passes where possible', () => {
  assert.deepEqual(makeNoteSeries([], 20), [])
  assert.deepEqual(makeNoteSeries(['C'], 3), ['C', 'C', 'C'])
  assert.deepEqual(makeNoteSeries(['C', 'D'], 6, [], () => 0.999), ['C', 'D', 'C', 'D', 'C', 'D'])
})
