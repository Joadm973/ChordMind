const tag = value => Array.from(value, c => c.charCodeAt(0))
const chunk = (id, value) => [...tag(id), 0, 0, value.length >> 8, value.length & 255, ...value]
export const channelTrack = [
  0, 0x90, 60, 100, // C4 at tick 0
  0, 64, 100,       // E4 with running status
  0x83, 0x60, 0x80, 60, 0, // C4 off after 480 ticks
  0, 64, 0,
  0, 0x90, 67, 100, // G4 at tick 480
  0x83, 0x60, 67, 0, // 480 ticks later, running status velocity zero
  0, 0xff, 0x2f, 0
]
const conductor = [
  0, 0xff, 0x51, 3, 0x07, 0xa1, 0x20, // 120 BPM
  0x83, 0x60, 0xff, 0x51, 3, 0x0f, 0x42, 0x40, // 60 BPM
  0, 0xff, 0x2f, 0
]
export function midiFixture(format = 1, notes = channelTrack) {
  return Uint8Array.from([
    ...chunk('MThd', [0, format, 0, format === 0 ? 1 : 2, 1, 224]),
    ...(format === 0 ? [] : chunk('MTrk', conductor)),
    ...chunk('MTrk', notes)
  ])
}
