// Only shuffle the displayed copies. The answer remains tied to its text.
export function shuffleQuizChoices(questions = [], random = Math.random) {
  return (questions ?? []).map(({ choices }) => {
    const ordered = [...choices]
    for (let i = ordered.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[ordered[i], ordered[j]] = [ordered[j], ordered[i]]
    }
    return ordered
  })
}
