// Shuffle a complete pass before revisiting any note. A lesson can keep its
// starting notes, but history must never turn the entire set into two notes.
export function makeNoteSeries(pool, count, priority = [], random = Math.random) {
  const opening = [...new Set(priority)].filter(note => pool.includes(note))
  const result = []
  while (result.length < count) {
    const prefix = result.length ? [] : opening
    const rest = pool.filter(note => !prefix.includes(note))
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[rest[i], rest[j]] = [rest[j], rest[i]]
    }
    const pass = [...prefix, ...rest]
    if (pass[0] === result.at(-1)) [pass[0], pass[1]] = [pass[1], pass[0]]
    // Don't hand out a scale in order, even by chance.
    const ascending = pass.every((note, i) => note === pool[i])
    const descending = pass.every((note, i) => note === pool[pool.length - 1 - i])
    if ((ascending || descending) && rest.length >= 2) {
      const last = pass.length - 1
      ;[pass[last - 1], pass[last]] = [pass[last], pass[last - 1]]
    }
    result.push(...pass)
  }
  return result.slice(0, count)
}
