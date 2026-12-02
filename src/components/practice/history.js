const db = 'chordmind.practice.v1'
export function readList(key = db) {
  try {
    const list = JSON.parse(localStorage.getItem(key))
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}
export function record(skill, target, rating, mode, extra = {}) {
  const entry = { skill, target, rating, mode, at: Date.now(), ...extra }
  localStorage.setItem(db, JSON.stringify([...readList(), entry]))
  return entry
}
function day(at) {
  return new Date(at).toLocaleDateString('sv-SE')
}
export function weakTarget(history, skill, choices) {
  const today = Date.now()
  const due = choices.map((target) => {
    const trials = history.filter(
      (e) => e.skill === skill && e.target === target && e.rating
    )
    if (!trials.length) return { target, due: today, difficult: false }
    const last = trials.at(-1)
    const streak = new Set()
    for (
      let i = trials.length - 1;
      i >= 0 && trials[i].rating === 'Fluide';
      i--
    )
      streak.add(day(trials[i].at))
    const days = streak.size >= 3 ? 7 : streak.size === 2 ? 3 : 1
    return {
      target,
      due: streak.size ? last.at + days * 86400000 : last.at,
      difficult: !streak.size
    }
  })
  due.sort((a, b) => Number(b.difficult) - Number(a.difficult) || a.due - b.due)
  return due[0]?.target
}
export function passedDays(history, stage) {
  return new Set(
    history
      .filter(
        (e) =>
          e.skill === 'parcours' && e.target === stage && e.rating === 'Fluide'
      )
      .map((e) => day(e.at))
  ).size
}
