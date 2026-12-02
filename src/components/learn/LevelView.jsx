export default function LevelView({ level, isLessonUnlocked, isLessonCompleted, onSelectLesson }) {
  return (
    <div className="space-y-4">

      <h2 className="text-2xl font-display font-bold text-ink tracking-tight">{level.title}</h2>

      <div className="space-y-2">
        {level.lessons.map((lesson) => {
          const unlocked = isLessonUnlocked(lesson.id)
          const completed = isLessonCompleted(lesson.id)
          return (
            <button
              key={lesson.id}
              disabled={!unlocked}
              onClick={() => onSelectLesson(lesson.id)}
              className={`w-full text-left p-4 rounded-2xl border flex items-center justify-between transition-all active:scale-[0.99] ${
                unlocked
                  ? 'border-white/5 bg-surface hover:border-accent/40'
                  : 'border-white/5 bg-surface opacity-50 cursor-not-allowed'
              }`}
            >
              <span className="font-medium text-ink">{lesson.title}</span>
              <span className="text-lg">{completed ? '✅' : unlocked ? '▶' : '🔒'}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
