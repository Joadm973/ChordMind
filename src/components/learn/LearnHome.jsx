import StudioIcon from '../StudioIcon'

export default function LearnHome({
  levels, isLevelUnlocked, getLevelProgress, onSelectLevel, workshops, onSelectWorkshop
}) {
  const orderedLevels = [...levels].sort((a, b) => a.order - b.order)

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-display font-bold text-ink mb-1 tracking-tight">
          Apprendre
        </h2>
        <p className="text-muted text-sm">
          Comprends une idée, puis essaie-la au piano.
        </p>
      </div>

      <section aria-labelledby="workshop-title">
        <h3 id="workshop-title" className="learn-section-title">Mini-leçons à jouer</h3>
        <div className="workshop-list">
          {workshops.map(lesson => (
            <button type="button" key={lesson.id} onClick={() => onSelectWorkshop(lesson.id)}>
              <StudioIcon name={lesson.icon}/>
              <span>
                <strong>{lesson.title}</strong>
                <small>{lesson.summary}</small>
              </span>
              <StudioIcon name="next" size={16}/>
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="theory-title">
        <h3 id="theory-title" className="learn-section-title">Les bases</h3>
        <div className="divide-y divide-white/10">
          {orderedLevels.map((level) => {
            const unlocked = isLevelUnlocked(level.id)
            const { completed, total } = getLevelProgress(level.id)
            return (
              <button
                key={level.id}
                disabled={!unlocked}
                onClick={() => onSelectLevel(level.id)}
                className={`w-full py-4 px-1 text-left transition-all active:scale-[0.99] ${
                  unlocked
                    ? 'text-ink'
                    : 'border-white/5 bg-surface opacity-60 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-ink">{level.title}</span>
                  <span className="text-xs text-muted">
                    {unlocked ? `${completed}/${total}` : '🔒'}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
