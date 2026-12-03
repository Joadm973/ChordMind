import { useEffect, useRef, useState } from 'react'
import { playKey } from '../../utils/sound'
import {
  diatonic,
  keyName,
  patterns,
  pitchInKey,
  ratings,
  scale
} from './music'
import { Keyboard } from './Drill'

const rhythms = [
  'Basse tenue et mélodie',
  'Noires et croches',
  'Silences et contretemps'
]
export default function Loop({
  skill,
  tonality,
  instrument,
  inputRef,
  save,
  daily
}) {
  const rhythm = skill === 'rhythm'
  const [pattern, setPattern] = useState(daily ? -1 : 0)
  const [tempo, setTempo] = useState(72)
  const [level, setLevel] = useState(daily?.rhythmLevel ?? 0)
  const [hands, setHands] = useState('Ensemble')
  const [guide, setGuide] = useState(daily?.guide ?? 2)
  const [click, setClick] = useState(true)
  const [step, setStep] = useState(null)
  const [done, setDone] = useState(null)
  const [review, setReview] = useState(false)
  const [rated, setRated] = useState('')
  const [demo, setDemo] = useState(true)
  const started = useRef(0)
  const details = useRef()
  const voices = useRef([])
  const playing = step !== null
  const sequence = (pattern === -1 ? daily.progression : patterns[pattern]).map(
    (d) => diatonic(tonality, d)
  )
  const bar = Math.floor(Math.max(0, step || 0) / 8) % 4
  const chord = sequence[bar]
  const allowed = guide === 2 ? chord.notes : scale(tonality)
  const displayed = allowed.some(n => n >= 72) ? allowed.map(n => n - 12) : allowed
  inputRef.current = () => {}
  details.current = { sequence, tempo, level, hands, click, demo, rhythm }
  useEffect(() => {
    if (!playing) return
    let tick = -8,
      timer
    let due = performance.now()
    function advance() {
      const { sequence, tempo, level, hands, click, demo, rhythm } =
        details.current
      const beat = 60000 / tempo
      const c = sequence[Math.floor(Math.max(0, tick) / 8) % 4]
      const pos = Math.max(0, tick) % 8
      const ring = (n, duration) =>
        voices.current.push(playKey(keyName(n), duration))
      voices.current = voices.current.slice(-24)
      if (tick % 2 === 0 && (click || tick < 0))
        ring(tick % 8 === 0 ? 90 : 86, 55)
      if (tick >= 0 && demo) {
        if (!rhythm && pos === 0) c.notes.forEach((n) => ring(n, beat * 3.6))
        if (
          rhythm &&
          hands !== 'Droite' &&
          (level === 0 ? pos === 0 : pos % 2 === 0)
        )
          ring(c.notes[0] - 12, level === 0 ? beat * 3.5 : beat * 0.65)
        if (
          rhythm &&
          hands !== 'Gauche' &&
          (level === 0 ? pos % 2 === 0 : level === 1 || pos % 2 === 1)
        )
          ring(c.notes[Math.floor(pos / (level === 0 ? 2 : 1)) % 3], beat * 0.4)
      }
      setStep(tick++)
      due = Math.max(performance.now(), due) + beat / 2
      timer = setTimeout(advance, Math.max(0, due - performance.now()))
    }
    advance()
    return () => {
      clearTimeout(timer)
      voices.current.forEach((end) => end())
      voices.current = []
    }
  }, [playing])
  function stop() {
    const duration = Math.max(0, Date.now() - started.current)
    setDone(duration)
    setStep(null)
    setReview(true)
    save(skill, tonality, null, { duration, tempo })
  }
  return (
    <section className="practice-card">
      <h2>
        {rhythm ? 'Deux mains, un tempo' : 'Improviser sur quatre accords'}
      </h2>
      <p>
        {rhythm
          ? daily?.coordination ||
            'Écoute chaque main, puis réunis les deux motifs.'
          : daily?.format === 'express'
            ? 'Joue une note par mesure. Sur ton piano, ajoute la basse à gauche quand tu te sens prêt. Essaie de tenir deux tours sans t’arrêter.'
            : 'Joue une courte phrase sur le premier accord. Garde une note commune quand l’accord change.'}
      </p>
      <div className="practice-options">
        <label>
          Tempo
          <input
            type="number"
            min="35"
            max="200"
            value={tempo}
            onChange={(e) =>
              setTempo(Math.min(200, Math.max(35, +e.target.value)))
            }
          />
        </label>
        {rhythm && (
          <>
            <label>
              Motif
              <select value={level} onChange={(e) => setLevel(+e.target.value)}>
                {rhythms.map((s, i) => (
                  <option value={i} key={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Main
              <select value={hands} onChange={(e) => setHands(e.target.value)}>
                {['Ensemble', 'Gauche', 'Droite'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>
      <div className="progression">
        {sequence.map((c, i) => (
          <span className={bar === i ? 'current' : ''} key={i}>
            {c.name}
          </span>
        ))}
      </div>
      <p>
        {step < 0
          ? 'Départ dans ' + Math.ceil(-step / 2)
          : playing
            ? 'Mesure ' +
              (1 + Math.floor(step / 8)) +
              ' · Temps ' +
              (1 + Math.floor((step % 8) / 2))
            : 'Quatre temps de départ'}
      </p>
      {rhythm && (
        <div className="rhythm-grid">
          {['Gauche', 'Droite']
            .filter((h) => hands === 'Ensemble' || hands === h)
            .map((h) => (
              <div key={h}>
                <b>{h}</b>
                {Array.from({ length: 8 }, (_, i) => (
                  <span
                    key={i}
                    className={
                      step >= 0 && playing && step % 8 === i ? 'current' : ''
                    }
                  >
                    {(
                      h === 'Gauche'
                        ? level === 0
                          ? i === 0
                          : i % 2 === 0
                        : level === 0
                          ? i % 2 === 0
                          : level === 1 || i % 2 === 1
                    )
                      ? '●'
                      : '·'}
                  </span>
                ))}
              </div>
            ))}
        </div>
      )}
      <div className="practice-options">
        <button
          className="primary"
          onClick={() => {
            if (playing) stop()
            else {
              started.current = Date.now()
              setStep(-8)
              setReview(false)
              setRated('')
            }
          }}
        >
          {playing ? 'Terminer le passage' : 'Lancer la boucle'}
        </button>
        <button
          onClick={() =>
            setPattern(
              (p) =>
                (p + 1 + Math.floor(Math.random() * (patterns.length - 1))) %
                patterns.length
            )
          }
        >
          Autre progression
        </button>
      </div>
      <label>
        <input
          type="checkbox"
          checked={click}
          onChange={(e) => setClick(e.target.checked)}
        />{' '}
        Métronome
      </label>
      <label>
        <input
          type="checkbox"
          checked={demo}
          onChange={(e) => setDemo(e.target.checked)}
        />{' '}
        {rhythm ? 'Démonstration des mains' : 'Accompagnement'}
      </label>
      <label>
        Repères
        <select value={guide} onChange={(e) => setGuide(+e.target.value)}>
          <option value="2">Notes de l’accord</option>
          <option value="1">Gamme</option>
          <option value="0">Masqués</option>
        </select>
      </label>
      {guide > 0 && (
        <p>{allowed.map((n) => pitchInKey(n, tonality)).join(' · ')}</p>
      )}
      {instrument.mode !== 'physical' && (
        <Keyboard instrument={instrument} highlights={guide ? displayed : []} />
      )}
      {review && (
        <div>
          <p>
            {Math.round(done / 1000)} s de pratique ·{' '}
            {rated || 'Comment as-tu joué ?'}
          </p>
          {!rated &&
            ratings.map((r) => (
              <button
                key={r}
                onClick={() => {
                  save(skill, tonality, r, {
                    tempo,
                    assessment: 'autoévaluation'
                  })
                  setRated(r)
                }}
              >
                {r}
              </button>
            ))}
        </div>
      )}
    </section>
  )
}
