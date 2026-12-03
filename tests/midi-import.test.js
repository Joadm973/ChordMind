import test from 'node:test'
import assert from 'node:assert/strict'
import { clipPassage, midiName, parseMidi } from '../src/utils/midiImport.js'
import { midiFixture } from './fixtures/midi-song.js'

test('MIDI 1 combines conductor tempo changes and simultaneous notes', () => {
  const song = parseMidi(midiFixture())
  assert.equal(song.duration, 1.5)
  assert.deepEqual(song.notes.map(({ number, start, end }) => [midiName(number), start, end]), [
    ['C4', 0, .5], ['E4', 0, .5], ['G4', .5, 1.5]
  ])
})

test('MIDI 0 uses the default tempo and clips sustained notes at the passage bounds', () => {
  const song = parseMidi(midiFixture(0))
  assert.equal(song.duration, 1)
  assert.deepEqual(clipPassage(song.notes, .25, .75).map(({ start, end }) => [start, end]), [
    [0, .25], [0, .25], [.25, .5]
  ])
})

test('sustain extends notes; drums and out-of-range notes are ignored', () => {
  const notes = [
    0, 0x90, 60, 90,
    0, 0x99, 36, 90,
    0, 0x90, 12, 90,
    0, 0x90, 109, 90,
    0, 0xb0, 64, 127,
    0x83, 0x60, 0x80, 60, 0,
    0, 0x89, 36, 0,
    0x83, 0x60, 0xb0, 64, 0,
    0, 0xff, 0x2f, 0
  ]
  const song = parseMidi(midiFixture(0, notes))
  assert.equal(song.notes.length, 1)
  assert.equal(song.notes[0].end, 1)
})

test('rejects invalid chunks and unsupported timing without partially reading a file', () => {
  const bytes = midiFixture()
  assert.throws(() => parseMidi(bytes.subarray(0, bytes.length - 1)), /incomplet/)
  assert.throws(() => parseMidi(Uint8Array.from([1, 2, 3])), /incomplet/)
  const smpte = new Uint8Array(bytes)
  smpte[12] = 0xff
  assert.throws(() => parseMidi(smpte), /pas pris en charge/)
})
