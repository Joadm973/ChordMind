import { useEffect, useRef, useState } from 'react'
import PianoKeyboard from '../PianoKeyboard'
import StudioIcon from '../StudioIcon'
import { preparePiano, startKey } from '../../utils/sound'
import { BEAT_MS, workshopEvents } from './workshops'
import './workshops.css'

export default function Workshop({ lesson }) {
  const [stageIndex, setStageIndex] = useState(0)
  const [barIndex, setBarIndex] = useState(0)
  const [trying, setTrying] = useState(false)
  const [phase, setPhase] = useState('idle')
  const [cursor, setCursor] = useState(null)
  const [held, setHeld] = useState([])
  const [error, setError] = useState('')
  const playback = useRef({ version: 0, timers: new Set(), voices: new Set() })
  const pressed = useRef(new Map())
  const stage = lesson.stages[stageIndex]

  function clearAudio() {
    const run = playback.current
    run.version++
    run.timers.forEach(clearTimeout)
    run.timers.clear()
    run.voices.forEach(release => release())
    run.voices.clear()
    pressed.current.forEach(release => release())
    pressed.current.clear()
  }

  function stop() {
    clearAudio()
    setHeld([])
    setPhase('idle')
    setCursor(null)
  }

  useEffect(() => {
    const onHide = () => { if (document.hidden) stop() }
    document.addEventListener('visibilitychange', onHide)
    return () => {
      clearAudio()
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [])

  async function listen(loop = false) {
    stop()
    setError('')
    const run = playback.current
    const version = run.version
    setPhase('loading')
    try {
      await preparePiano()
    } catch {
      if (run.version !== version) return
      setError('Le son du piano n’est pas disponible. Tu peux suivre les notes et essayer sur ton piano.')
      setPhase('idle')
      return
    }
    if (run.version !== version) return
    setPhase(loop ? 'loop' : 'example')
    const events = workshopEvents(stage.bars, loop)
    const beats = stage.bars.length * 4
    function later(fn, ms) {
      const timer = setTimeout(() => {
        run.timers.delete(timer)
        if (run.version === version) fn()
      }, ms)
      run.timers.add(timer)
    }
    function cycle() {
      setCursor({ bar: 0, beat: 1 })
      for (let b = 1; b < beats; b++) {
        later(() => setCursor({ bar: Math.floor(b / 4), beat: b % 4 + 1 }), b * BEAT_MS)
      }
      for (const { at, length, notes, velocity } of events) {
        const play = () => {
          const releaseNotes = notes.map(note => startKey(note, velocity))
          const release = () => releaseNotes.forEach(fn => fn())
          run.voices.add(release)
          later(() => { release(); run.voices.delete(release) }, length * BEAT_MS)
        }
        if (at === 0) play()
        else later(play, at * BEAT_MS)
      }
      later(loop ? cycle : stop, beats * BEAT_MS)
    }
    cycle()
  }

  function press(note) {
    if (pressed.current.has(note)) return
    pressed.current.set(note, startKey(note))
    setHeld([...pressed.current.keys()])
  }

  function release(note) {
    pressed.current.get(note)?.()
    pressed.current.delete(note)
    setHeld([...pressed.current.keys()])
  }

  function tryKeyboard() {
    stop()
    setTrying(true)
    setError('')
    const version = playback.current.version
    preparePiano().catch(() => {
      if (playback.current.version === version)
        setError('Le son du piano n’est pas disponible. Essaie les notes indiquées sur ton piano.')
    })
  }

  function selectStage(index) {
    stop()
    setBarIndex(0)
    setStageIndex(index)
  }

  const currentBar = cursor?.bar ?? barIndex
  const bar = stage.bars[currentBar]
  const targets = stage.melody ?? bar.cues.flatMap(cue => cue.notes)

  return (
    <article className="workshop">
      <div>
        <h2>{lesson.title}</h2>
        <p>{lesson.description}</p>
      </div>
      {lesson.stages.length > 1 && <div className="workshop-switch workshop-stages" role="group" aria-label="Étapes">
        {lesson.stages.map((step, index) => (
          <button type="button" key={step.label} aria-pressed={stageIndex === index} onClick={() => selectStage(index)}>
            {index + 1}. {step.label}
          </button>
        ))}
      </div>}
      <p>{stage.tip}</p>

      <div className="workshop-card">
        <div className="workshop-switch" role="group" aria-label="Accords de l’exemple">
          {stage.bars.map(({ chord }, index) => (
            <button type="button" key={index} aria-label={`Mesure ${index + 1} : ${chord}`}
              aria-pressed={currentBar === index}
              onClick={() => { stop(); setBarIndex(index) }}>{chord}</button>
          ))}
        </div>
        <ol className="workshop-beats" aria-label="Temps de la mesure">
          {[1, 2, 3, 4].map(beat => (
            <li key={beat} data-on={cursor?.beat === beat}>{beat}</li>
          ))}
        </ol>
        <ul className="workshop-cues" aria-label="Notes à jouer">
          {bar.cues.map(({ beat, hand, notes }) => (
            <li key={beat} data-on={cursor?.beat === beat}>
              <span>Temps {beat} · {hand}</span>
              <strong>{hand === 'Deux mains' ? `${notes[0]} à gauche · ${notes.slice(1).join(' + ')} à droite` : notes.join(' + ')}</strong>
            </li>
          ))}
        </ul>
        <div className="workshop-actions">
          <button type="button" onClick={phase === 'idle' ? () => listen() : stop}>
            <StudioIcon name="play" size={18}/>
            {phase === 'idle' ? 'Écouter l’exemple' : phase === 'loading' ? 'Annuler le chargement' : 'Arrêter le son'}
          </button>
          {!trying && <button type="button" className="workshop-primary" onClick={tryKeyboard}>
            Essayer au clavier
          </button>}
          {trying && stage.melody && phase === 'idle' && <button type="button" className="workshop-primary" onClick={() => listen(true)}>
            Lancer la boucle
          </button>}
        </div>
        {error && <p role="alert">{error}</p>}
      </div>

      {trying && <section className="workshop-play" aria-label="Clavier de la mini-leçon">
        <p>{stage.melody
          ? 'Les trois touches colorées sont tes notes de départ. La boucle joue seulement l’accompagnement.'
          : 'Les touches colorées indiquent où poser les doigts. Choisis l’accord au-dessus pour avancer à ton rythme.'}</p>
        <PianoKeyboard
          activeChordDetail={{ notes: targets }}
          keyStates={Object.fromEntries(held.map(note => [note, 'correct']))}
          onKeyPress={press}
          onKeyRelease={release}
          maxWidth={720}
        />
        <p>C4 désigne le C du milieu sur ton piano. Tu peux reproduire l’exercice dessus, sans branchement.</p>
      </section>}
    </article>
  )
}
