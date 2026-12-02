export default function LearnHome({ levels, isLevelUnlocked, getLevelProgress, onSelectLevel }) {
  const orderedLevels = [...levels].sort((a, b) => a.order - b.order)

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-display font-bold text-ink mb-1 tracking-tight">
          Apprendre la théorie des accords
        </h2>
        <p className="text-muted text-sm">
          Progresse niveau par niveau, de la base vers les accords complexes.
        </p>
      </div>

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
    </div>
  )
}
