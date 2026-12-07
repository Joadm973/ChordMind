function shuffle(notes, random) {
  const shuffled = [...notes]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

// Each pass is a random permutation of the enabled notes. Keep some short
// jumps, but avoid long runs in one direction or between nearby keys.
export function makeNoteSeries(pool, count, priority = [], random = Math.random) {
  if (!pool.length || count <= 0) return []
  if (pool.length === 1) return Array(count).fill(pool[0])

  const positions = new Map(pool.map((note, i) => [note, i]))
  const opening = [...new Set(priority)].filter(note => positions.has(note))
  const near = Math.max(2, Math.floor(pool.length / 4))
  const result = []
  while (result.length < count) {
    const pass = result.length ? [] : [...opening]
    const remaining = shuffle(pool.filter(note => !pass.includes(note)), random)
    const trail = [...result.slice(-3), ...pass]
    const needed = Math.min(pool.length, count - result.length)
    let budget = 1024

    function fits(note) {
      if (trail.at(-1) === note) return false
      if (trail.length < 3) return true
      const [a, b, c] = trail.slice(-3).map(n => positions.get(n))
      const steps = [b - a, c - b, positions.get(note) - c]
      return !(
        steps.every(step => step > 0) ||
        steps.every(step => step < 0) ||
        steps.every(step => Math.abs(step) <= near)
      )
    }

    // Try the shuffled candidates in order, undoing a choice if it leaves
    // no valid way to finish this pass (including across pass boundaries).
    function complete() {
      if (pass.length >= needed) {
        return result.length + needed >= count || pool.some(fits)
      }
      if (--budget < 0) return false
      for (let i = 0; i < remaining.length; i++) {
        const note = remaining[i]
        if (!fits(note)) continue
        remaining.splice(i, 1)
        pass.push(note)
        trail.push(note)
        if (complete()) return true
        trail.pop()
        pass.pop()
        remaining.splice(i, 0, note)
      }
      return false
    }

    // A very small pool or a forced lesson opening may make the spacing
    // impossible. Coverage is more important than spacing in that case.
    if (!complete()) {
      if (!pass.length && remaining[0] === result.at(-1)) {
        ;[remaining[0], remaining[1]] = [remaining[1], remaining[0]]
      }
      pass.push(...remaining)
    }
    result.push(...pass)
  }
  return result.slice(0, count)
}
