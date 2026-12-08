import { useState } from 'react'
import { shuffleQuizChoices } from '../utils/quiz'

export default function Quiz({ questions, onComplete }) {
  if (!questions?.length) return null
  return <QuizAttempt key={JSON.stringify(questions)} questions={questions} onComplete={onComplete} />
}

function QuizAttempt({ questions, onComplete }) {
  const [choices, setChoices] = useState(() => shuffleQuizChoices(questions))
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const q = questions[current]

  const handleChoice = (choice) => {
    if (selected !== null) return
    setSelected(choice)
    if (choice === q.answer) setScore((s) => s + 1)
  }

  const handleNext = () => {
    if (current + 1 >= questions.length) {
      setDone(true)
      onComplete?.(score, questions.length)
    } else {
      setCurrent((c) => c + 1)
      setSelected(null)
    }
  }

  const handleReset = () => {
    setChoices(shuffleQuizChoices(questions))
    setCurrent(0)
    setSelected(null)
    setScore(0)
    setDone(false)
  }

  if (done) {
    return (
      <div className="bg-surface border border-white/5 rounded-2xl p-6 text-center">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-raised border border-white/5 flex items-center justify-center mb-3">
          <span className="text-2xl">{score === questions.length ? '🎉' : '🎹'}</span>
        </div>
        <p className="text-ink text-lg font-display font-bold">
          Score : {score} / {questions.length}
        </p>
        <p className="text-muted text-sm mt-1">
          {score === questions.length ? 'Parfait !' : score >= questions.length / 2 ? 'Bien joué !' : 'Continue à pratiquer !'}
        </p>
        <button
          onClick={handleReset}
          className="mt-4 px-4 py-2 bg-accent text-canvas rounded-xl text-sm font-semibold transition-all active:scale-[0.97]"
        >
          Recommencer
        </button>
      </div>
    )
  }

  return (
    <div className="bg-surface border border-white/5 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-muted font-semibold text-sm uppercase tracking-wide">Quiz</h3>
        <span className="text-muted text-xs">{current + 1} / {questions.length}</span>
      </div>

      <p className="text-ink font-medium">{q.question}</p>

      <div className="grid gap-2" role="group" aria-label="Réponses">
        {choices[current].map((choice, i) => {
          let cls = 'w-full text-left px-4 py-2 rounded-xl text-sm border transition-all active:scale-[0.98] '
          if (selected === null) {
            cls += 'border-white/10 bg-raised hover:bg-raised hover:border-white/20 text-ink'
          } else if (choice === q.answer) {
            cls += 'border-success/60 bg-success/10 text-success'
          } else if (choice === selected) {
            cls += 'border-difficulty/60 bg-difficulty/10 text-difficulty'
          } else {
            cls += 'border-white/5 bg-surface text-muted'
          }
          return (
            <button key={i} className={cls} onClick={() => handleChoice(choice)}>
              {choice}
            </button>
          )
        })}
      </div>

      {selected !== null && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted">
            {selected === q.answer ? '✓ Correct !' : `✗ La réponse était : ${q.answer}`}
          </p>
          <button
            onClick={handleNext}
            className="px-4 py-1.5 bg-accent text-canvas rounded-xl text-sm font-semibold transition-all active:scale-[0.97]"
          >
            {current + 1 < questions.length ? 'Suivant' : 'Résultat'}
          </button>
        </div>
      )}
    </div>
  )
}
