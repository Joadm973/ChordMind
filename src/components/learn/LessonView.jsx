import { useLayoutEffect, useRef } from 'react'
import PianoKeyboard from '../PianoKeyboard'
import Quiz from '../Quiz'

export default function LessonView({
  lesson,
  alreadyCompleted,
  onLessonPassed,
  onNextLesson,
  hasNextLesson
}) {
  const heading = useRef(null)
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [])

  const handleQuizComplete = (score, total) => {
    if (score === total) {
      onLessonPassed(lesson.id)
    }
  }

  return (
    <div className="space-y-6">

      <div>
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-display font-bold text-ink tracking-tight">{lesson.title}</h2>
        <p className="text-muted mt-2 leading-relaxed">{lesson.explanation}</p>
        {lesson.diffFromPrevious && (
          <span className="inline-block mt-3 text-xs font-semibold text-difficulty bg-difficulty/10 border border-difficulty/40 rounded-full px-3 py-1">
            🔄 Un seul changement par rapport à la leçon précédente
          </span>
        )}
      </div>

      <section aria-labelledby="lesson-usage" className="max-w-prose border-l-2 border-accent/60 pl-4 space-y-3">
        <div>
          <h3 id="lesson-usage" className="text-accent font-semibold">À quoi ça sert ?</h3>
          <p className="mt-1 text-muted leading-relaxed">{lesson.usage}</p>
        </div>
        <div>
          <h4 className="text-ink font-semibold">À essayer au piano</h4>
          <p className="mt-1 text-muted leading-relaxed">{lesson.tryOnPiano}</p>
        </div>
      </section>

      <div className="bg-surface border border-white/5 rounded-2xl p-4">
        <PianoKeyboard
          activeChordDetail={{ notes: lesson.keyboardHighlight.notes }}
          changedNote={lesson.keyboardHighlight.changedNote}
        />
      </div>

      <Quiz questions={lesson.quiz} onComplete={handleQuizComplete} />

      {alreadyCompleted && (
        <div className="bg-success/10 border border-success/40 rounded-2xl p-4 flex items-center justify-between">
          <span className="text-success text-sm font-medium">✓ Leçon validée</span>
          {hasNextLesson && (
            <button
              onClick={onNextLesson}
              className="px-4 py-2 bg-accent text-canvas rounded-xl text-sm font-semibold transition-all active:scale-[0.97]"
            >
              Leçon suivante →
            </button>
          )}
        </div>
      )}
    </div>
  )
}
