import { diatonic } from './music.js'
export function arrange(idea) {
  const events = []
  idea.sections.forEach((section, index) => {
    const offset = index * 16
    section.degrees.forEach((degree, bar) => {
      const chord = diatonic(idea.key, degree)
      const beat = offset + bar * 4
      events.push({
        beat,
        n: chord.notes[section.bass?.[bar] ?? 0] - 12,
        length: 3.75,
        channel: 0
      })
      chord.notes.forEach((n) =>
        events.push({ beat, n, length: 3.5, channel: 1 })
      )
    })
    section.motif.forEach((e) =>
      events.push({ ...e, beat: offset + e.beat, channel: 2 })
    )
  })
  return events
}
function variableLength(value) {
  const bytes = [value & 127]
  while ((value = Math.floor(value / 128)) > 0)
    bytes.unshift((value & 127) | 128)
  return bytes
}
export function midiFile(idea) {
  const tempo = Math.round(60000000 / idea.tempo)
  const track = [0, 255, 81, 3, tempo >> 16, (tempo >> 8) & 255, tempo & 255]
  const events = arrange(idea)
    .flatMap(({ beat, n, length, channel }) => [
      { tick: Math.round(beat * 96), status: 144 + channel, n },
      { tick: Math.round((beat + length) * 96), status: 128 + channel, n }
    ])
    .sort((a, b) => a.tick - b.tick || a.status - b.status)
  let previous = 0
  for (const e of events) {
    track.push(
      ...variableLength(e.tick - previous),
      e.status,
      e.n,
      e.status >= 144 ? 88 : 0
    )
    previous = e.tick
  }
  track.push(0, 255, 47, 0)
  const len = track.length
  return new Uint8Array([
    77,
    84,
    104,
    100,
    0,
    0,
    0,
    6,
    0,
    0,
    0,
    1,
    0,
    96,
    77,
    84,
    114,
    107,
    len >>> 24,
    (len >>> 16) & 255,
    (len >>> 8) & 255,
    len & 255,
    ...track
  ])
}
