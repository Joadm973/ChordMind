import test from 'node:test'
import assert from 'node:assert/strict'
import { PYRAMID } from '../src/data/pyramid.js'

test('each lesson explains a concrete use and gives a playable example', () => {
  const lessons = PYRAMID.flatMap(level => level.lessons)
  for (const lesson of lessons) {
    assert.ok(lesson.usage?.trim(), lesson.id)
    assert.match(lesson.tryOnPiano, /\b[A-G](?:[#♭]|m7|maj7)?\b/, lesson.id)
  }
  assert.equal(new Set(lessons.map(lesson => lesson.tryOnPiano)).size, lessons.length)
})
