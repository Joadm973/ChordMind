import test from 'node:test'
import assert from 'node:assert/strict'
import { PYRAMID } from '../src/data/pyramid.js'
import { shuffleQuizChoices } from '../src/utils/quiz.js'

test('shuffle copies the choices and preserves the exact answers in every lesson', () => {
  const questions = PYRAMID.flatMap(level => level.lessons.flatMap(lesson => lesson.quiz))
  const original = structuredClone(questions)
  const attempt = shuffleQuizChoices(questions, () => 0)
  assert.deepEqual(questions, original)
  for (const [i, q] of questions.entries()) {
    assert.notEqual(attempt[i], q.choices)
    assert.deepEqual([...attempt[i]].sort(), [...q.choices].sort())
    assert.equal(attempt[i].filter(choice => choice === q.answer).length, 1)
  }
  assert.notDeepEqual(attempt, shuffleQuizChoices(questions, () => 0.99999))
})

test('the first answer can land in all four positions', () => {
  const questions = [{ answer: 'A', choices: ['A', 'B', 'C', 'D'] }]
  const positions = [0, 1, 2, 3].map(target => {
    let step = 3
    return shuffleQuizChoices(questions, () => step-- === target ? 0 : 0.99999)[0].indexOf('A')
  })
  assert.deepEqual(positions, [0, 1, 2, 3])
})
