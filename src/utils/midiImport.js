const MAX_BYTES = 2 * 1024 * 1024
export { MAX_BYTES }

const invalid = () => new Error('Ce fichier MIDI est incomplet ou illisible.')
export function parseMidi(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length > MAX_BYTES)
    throw new Error('Choisis un fichier MIDI de 2 Mo maximum.')
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let pos = 0, end = bytes.length
  function take(n) {
    if (pos + n > end) throw invalid()
    const offset = pos
    pos += n
    return offset
  }
  const u8 = () => bytes[take(1)]
  const u16 = () => view.getUint16(take(2))
  const u32 = () => view.getUint32(take(4))
  const tag = () => String.fromCharCode(...bytes.subarray(take(4), pos))
  function vlq() {
    let v = 0
    for (let i = 0; i < 4; i++) {
      const b = u8()
      v = v * 128 + (b & 127)
      if (b < 128) return v
    }
    throw invalid()
  }
  if (tag() !== 'MThd') throw invalid()
  const header = u32()
  if (header < 6) throw invalid()
  const format = u16(), tracks = u16(), division = u16()
  if (format > 1 || (division & 0x8000))
    throw new Error('Ce type de MIDI n’est pas pris en charge. Essaie un MIDI standard de type 0 ou 1.')
  if (!division || !tracks || tracks > 128 || (format === 0 && tracks !== 1)) throw invalid()
  take(header - 6)

  const tempos = [{ tick: 0, us: 500000 }], notes = []
  for (let track = 0; track < tracks; track++) {
    end = bytes.length
    if (tag() !== 'MTrk') throw invalid()
    const length = u32()
    end = pos + length
    if (end > bytes.length) throw invalid()
    let tick = 0, running = 0
    const down = new Map(), sustained = new Map(), pedal = new Set()
    function add(note, stop) {
      if (stop > note.tick && note.channel !== 9 && note.number >= 21 && note.number <= 108) {
        if (notes.length >= 40000) throw new Error('Ce MIDI contient trop de notes pour être lu ici.')
        notes.push({ ...note, stop })
      }
    }
    while (pos < end) {
      tick += vlq()
      const first = u8()
      if (first === 0xff) {
        const type = u8(), size = vlq(), offset = take(size)
        if (type === 0x51 && size === 3) {
          const us = bytes[offset] * 65536 + bytes[offset + 1] * 256 + bytes[offset + 2]
          if (us) tempos.push({ tick, us })
        }
        if (type === 0x2f) break
        continue
      }
      if (first === 0xf0 || first === 0xf7) {
        take(vlq()); running = 0; continue
      }
      if (first >= 0xf0 || (first < 128 && !running)) throw invalid()
      if (first >= 128) running = first
      const type = running & 0xf0, channel = running & 15
      const a = first < 128 ? first : u8()
      const b = type === 0xc0 || type === 0xd0 ? 0 : u8()
      if (a >= 128 || b >= 128) throw invalid()
      const id = channel * 128 + a
      if (type === 0x90 && b) {
        const previous = down.get(id)
        if (previous) add(previous, tick)
        const held = sustained.get(id)
        if (held) { add(held, tick); sustained.delete(id) }
        down.set(id, { number: a, velocity: b / 127, channel, tick })
      } else if (type === 0x80 || type === 0x90) {
        const note = down.get(id)
        if (note) {
          down.delete(id)
          if (pedal.has(channel)) sustained.set(id, note)
          else add(note, tick)
        }
      } else if (type === 0xb0 && a === 64) {
        if (b >= 64) pedal.add(channel)
        else {
          pedal.delete(channel)
          for (const [key, note] of sustained) {
            if (note.channel === channel) { add(note, tick); sustained.delete(key) }
          }
        }
      }
    }
    for (const note of down.values()) add(note, tick)
    for (const note of sustained.values()) add(note, tick)
    pos = end
  }

  if (!notes.length) throw new Error('Aucune note dans l’étendue du piano (A0 à C8). Choisis un MIDI qui contient une partie jouable.')
  tempos.sort((a, b) => a.tick - b.tick)
  let ms = 0
  for (let i = 0; i < tempos.length; i++) {
    const prev = tempos[i - 1]
    if (prev) ms += (tempos[i].tick - prev.tick) * prev.us / division / 1000
    tempos[i].ms = ms
  }
  function time(tick) {
    let low = 0, high = tempos.length
    while (low + 1 < high) {
      const mid = Math.floor((low + high) / 2)
      if (tempos[mid].tick <= tick) low = mid
      else high = mid
    }
    const step = tempos[low]
    return (step.ms + (tick - step.tick) * step.us / division / 1000) / 1000
  }
  const list = notes.map((n) => ({
    number: n.number, velocity: n.velocity, start: time(n.tick), end: time(n.stop)
  })).sort((a, b) => a.start - b.start || a.number - b.number)
  const duration = list.reduce((max, n) => Math.max(max, n.end), 0)
  if (duration > 3600) throw new Error('Ce passage est trop long. Choisis un fichier de moins d’une heure.')
  return { notes: list, duration }
}

export function midiName(number) {
  return ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][number % 12] + (Math.floor(number / 12) - 1)
}

export function clipPassage(notes, start, end) {
  return notes.filter(n => n.end > start && n.start < end).map(n => ({
    ...n, start: Math.max(start, n.start) - start, end: Math.min(end, n.end) - start
  }))
}
