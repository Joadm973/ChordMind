import { useEffect, useRef, useState } from 'react'
import PianoKeyboard from '../PianoKeyboard'
import {
  ALL_KEYS,
  ALL_PITCHES,
  WHITE_PITCHES,
  pitchOf,
  letterLabel,
  solfegeLabel,
  flatLabel,
  spokenLabel
} from '../../utils/notes'
import { playKey, speak, stopSpeaking, speechAvailable } from '../../utils/sound'

export const QUESTION_COUNT = 20

// Durée d'affichage de la correction avant la question suivante
const FEEDBACK_CORRECT_MS = 700
const FEEDBACK_WRONG_MS = 1500

/** Tire `count` notes au hasard, sans jamais répéter deux fois de suite la même. */
function buildQuestions(pool, count) {
  const questions = []
  for (let i = 0; i < count; i++) {
    let pitch
    do {
      pitch = pool[Math.floor(Math.random() * pool.length)]
    } while (pitch === questions[i - 1])
    questions.push(pitch)
  }
  return questions
}

export default function TrainerGame({ config, onFinish, onQuit }) {
  const { mode, keys, seconds, voice } = config

  const [questions] = useState(() =>
    buildQuestions(keys === 'white' ? WHITE_PITCHES : ALL_PITCHES, QUESTION_COUNT)
  )
  const [index, setIndex] = useState(0)
  const [status, setStatus] = useState('asking') // 'asking' | 'feedback'
  const [feedback, setFeedback] = useState(null) // { pressed, correct, timedOut }
  const [results, setResults] = useState([])

  const startedAt = useRef(0)
  const answered = useRef(false)
  const submitRef = useRef(null)

  const target = questions[index]
  const score = results.filter((r) => r.correct).length

  /** `pressed` = { pitch, key? } ou null quand le temps est écoulé */
  const submit = (pressed) => {
    if (answered.current) return
    answered.current = true

    const timedOut = pressed === null
    const correct = !timedOut && pressed.pitch === target
    const ms = timedOut ? seconds * 1000 : Math.min(Date.now() - startedAt.current, seconds * 1000)

    setFeedback({ pressed, correct, timedOut })
    setResults((prev) => [
      ...prev,
      { target, pressed: pressed?.pitch ?? null, correct, timedOut, ms }
    ])
    setStatus('feedback')
  }
  // Les écouteurs (minuterie, clavier) appellent toujours la version la plus récente
  submitRef.current = submit

  // Nouvelle question : démarre le chronomètre (et énonce la lettre au clavier)
  useEffect(() => {
    if (status !== 'asking') return
    answered.current = false
    startedAt.current = Date.now()
    if (mode === 'keyboard' && voice) speak(spokenLabel(target))

    const timer = setTimeout(() => submitRef.current(null), seconds * 1000)
    return () => clearTimeout(timer)
  }, [index, status])

  // Correction affichée un instant, puis question suivante ou fin
  useEffect(() => {
    if (status !== 'feedback') return
    const timer = setTimeout(
      () => {
        if (index + 1 >= QUESTION_COUNT) {
          onFinish(results)
        } else {
          setIndex((i) => i + 1)
          setFeedback(null)
          setStatus('asking')
        }
      },
      feedback.correct ? FEEDBACK_CORRECT_MS : FEEDBACK_WRONG_MS
    )
    return () => clearTimeout(timer)
  }, [status, index])

  // Mode « clavier de l'ordinateur » : lettre = note, Maj + lettre = dièse
  useEffect(() => {
    if (mode !== 'keyboard') return

    const onKeyDown = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      const letter = e.key.length === 1 ? e.key.toUpperCase() : ''
      if (!WHITE_PITCHES.includes(letter)) return

      e.preventDefault()
      const pitch = e.shiftKey && keys === 'all' ? `${letter}#` : letter
      playKey(`${pitch}4`)
      submitRef.current({ pitch })
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mode, keys])

  useEffect(() => stopSpeaking, [])

  // Mode « clavier à l'écran »
  const handlePianoKey = (key) => {
    playKey(key)
    submitRef.current({ pitch: pitchOf(key), key })
  }

  const keyStates = {}
  if (status === 'feedback') {
    ALL_KEYS.forEach((key) => {
      if (pitchOf(key) === target) keyStates[key] = 'correct'
    })
    if (!feedback.correct && feedback.pressed?.key) keyStates[feedback.pressed.key] = 'wrong'
  }

  const flat = flatLabel(target)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-sm">
        <button type="button" onClick={onQuit} className="text-indigo-400 hover:text-indigo-300">
          ← Abandonner
        </button>
        <span className="text-slate-400">
          Note <b className="text-white">{index + 1}</b> / {QUESTION_COUNT}
        </span>
        <span className="text-slate-400">
          Score <b className="text-white">{score}</b>
        </span>
      </div>

      {/* Chronomètre */}
      <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden" aria-hidden="true">
        {status === 'asking' ? (
          <div
            key={index}
            className="h-full w-full origin-left rounded-full"
            style={{ animation: `trainer-countdown ${seconds}s linear forwards` }}
          />
        ) : (
          <div
            className={`h-full w-full rounded-full ${feedback.correct ? 'bg-green-500' : 'bg-red-500'}`}
          />
        )}
      </div>

      {/* Question */}
      <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-6 text-center shadow-lg shadow-black/10 backdrop-blur-sm">
        <p className="text-xs uppercase tracking-widest text-slate-400">
          {mode === 'screen' ? 'Clique sur la note' : 'Appuie sur la touche'}
        </p>
        <p
          data-testid="target"
          className="font-display font-extrabold text-7xl text-white mt-2 leading-none"
        >
          {letterLabel(target)}
        </p>
        <p className="text-slate-400 text-sm mt-2">
          {solfegeLabel(target)}
          {flat && <span className="text-slate-500"> · ou {flat}</span>}
        </p>

        <p
          data-testid="feedback"
          className={`mt-4 min-h-6 text-sm font-semibold ${
            feedback?.correct ? 'text-green-400' : 'text-red-400'
          }`}
        >
          {status === 'feedback' &&
            (feedback.correct
              ? '✓ Bravo !'
              : feedback.timedOut
                ? '⏱ Temps écoulé'
                : `✗ Tu as joué ${letterLabel(feedback.pressed.pitch)}`)}
        </p>
      </div>

      {mode === 'screen' ? (
        <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-4 shadow-lg shadow-black/10 backdrop-blur-sm">
          <PianoKeyboard hideLabels maxWidth={720} onKeyPress={handlePianoKey} keyStates={keyStates} />
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-xs text-slate-500">
            Appuie sur la lettre de ton clavier
            {keys === 'all' && ' · Maj + lettre pour un dièse'}
          </p>
          {voice && speechAvailable && (
            <button
              type="button"
              onClick={() => speak(spokenLabel(target))}
              className="text-xs text-indigo-400 hover:text-indigo-300"
            >
              🔊 Répéter la lettre
            </button>
          )}
        </div>
      )}
    </div>
  )
}
