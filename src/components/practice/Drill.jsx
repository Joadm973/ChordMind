import { useEffect, useRef, useState } from 'react'
import ScrollPractice from './ScrollPractice'
import PianoKeyboard from '../PianoKeyboard'
import { playKey } from '../../utils/sound'
import { ALL_PITCHES, WHITE_PITCHES, solfegeLabel } from '../../utils/notes'
import {
  diatonic,
  keyName,
  midi,
  pitch,
  pitchInKey,
  ratings,
  qualities,
  sameChord,
  scale,
  tonalityLabel
} from './music'
import { makeNoteSeries } from './noteSeries'

export function Keyboard({
  instrument,
  highlights = [],
  keyStates,
  hideLabels = false,
  octave,
  firstOctave,
  lastOctave,
  maxWidth = 1400
}) {
  return (
    <PianoKeyboard
      hideLabels={hideLabels}
      keyStates={keyStates}
      octave={octave}
      firstOctave={firstOctave}
      lastOctave={lastOctave}
      maxWidth={maxWidth}
      activeChordDetail={{
        notes: [...highlights, ...instrument.pressed].map(keyName)
      }}
      onKeyPress={(key) => instrument.attack(midi(key))}
      onKeyRelease={(key) => instrument.release(midi(key))}
    />
  )
}
// Keep any matching notes in the octave the learner actually chose.
function chordCorrection(chord, selected, low, high) {
  const states = {}
  const expected = new Set(chord.map(pitch))
  const visible = selected.filter(n => n >= low && n < high)
  for (const n of visible) {
    states[keyName(n)] = expected.has(pitch(n)) ? 'correct' : 'wrong'
  }
  for (const n of chord) {
    if (!visible.some(played => pitch(played) === pitch(n))) {
      const shown = n >= low && n < high ? n : high - 12 + n % 12
      states[keyName(shown)] = 'correct'
    }
  }
  return states
}
const chordKeyboards = {
  standard: { first: 3, last: 4, label: 'C3–B4' },
  upper: { first: 4, last: 5, label: 'C4–B5' },
  full: { first: 3, last: 5, label: 'C3–B5' },
}
const intervals = ['Tierce mineure', 'Tierce majeure', 'Quinte']
const earTypes = ['Qualité', 'Intervalle', 'Mélodie', 'Progression']
export default function Drill({
  skill,
  tonality,
  instrument,
  inputRef,
  save,
  focus,
  daily,
  songChord,
  onNextScale
}) {
  const [scroll, setScroll] = useState(null)
  const [seriesId, setSeriesId] = useState(0)
  const [round, setRound] = useState(0)
  const [kind, setKind] = useState(daily?.stage2 ? 'Renverser' : 'Construire')
  const [quality, setQuality] = useState('auto')
  const [chordKeyboard, setChordKeyboard] = useState('standard')
  const [ear, setEar] = useState(earTypes[0])
  const [black, setBlack] = useState(!!daily?.allKeys || !!focus?.includes('#'))
  const [limit, setLimit] = useState(daily?.limit ?? 5)
  const [selected, setSelected] = useState([])
  const [answer, setAnswer] = useState(null)
  const [active, setActive] = useState(false)
  const [series, setSeries] = useState([])
  const [help, setHelp] = useState(false)
  const start = useRef(0)
  const sequenceIndex = useRef(0)
  const previousNote = useRef(null)
  const usedHint = useRef(false)
  const locked = useRef(false)
  const timers = useRef([])
  const committed = useRef(null)
  const notes = scale(tonality)
  const pool = black ? ALL_PITCHES : WHITE_PITCHES
  const noteCount = daily?.noteCount ?? 20
  const noteSeries = useRef(null)
  const seriesKey = [seriesId, black, noteCount, focus].join('|')
  function makePrompts() {
    return makeNoteSeries(pool, noteCount, daily?.chordTones)
  }
  if (skill === 'notes' && noteSeries.current?.id !== seriesKey) {
    noteSeries.current = { id: seriesKey, notes: makePrompts() }
  }
  // Freeze each prompt while its result updates the shared history.
  const signature = [
    round,
    skill,
    tonality,
    black,
    quality,
    kind,
    ear,
    focus
  ].join('|')
  if (committed.current?.id !== signature) {
    committed.current = {
      id: signature,
      seed: Math.floor(Math.random() * 10000)
    }
  }
  const note = noteSeries.current?.notes[round % noteCount]
  const { seed } = committed.current
  const degrees = [0, 5, 3, 4, 1, 2, 6].filter(
    (d) => !diatonic(tonality, d).name.endsWith('dim')
  )
  // Démarre au degré de la séance puis avance sans rejouer le même accord.
  const firstDegreeIndex = daily ? Math.max(0, degrees.indexOf(daily.degree)) : 0
  const degree =
    daily && round === 0 ? daily.degree : degrees[(firstDegreeIndex + round) % degrees.length]
  const base = diatonic(tonality, degree)
  const defaultSuffix = base.name.endsWith('m') ? 'm' : ''
  const suffix = quality === 'auto' ? defaultSuffix : quality
  const chord = qualities[suffix].map((i) => base.notes[0] + i)
  let chordName = pitchInKey(chord[0], tonality) + suffix
  if (songChord && round === 0) {
    const match = /^([A-G])([b#]?)(maj7|m7|m|sus2|sus4)?$/.exec(songChord)
    if (match) {
      const offset = match[2] === 'b' ? -1 : match[2] === '#' ? 1 : 0
      const root = 48 + ALL_PITCHES.indexOf(match[1]) + offset
      chord.splice(
        0,
        chord.length,
        ...qualities[match[3] || ''].map((i) => root + i)
      )
      chordName = songChord
    }
  }
  if (kind === 'Renverser') {
    const count = 1 + (round % (chord.length - 1))
    for (let i = 0; i < count; i++) chord.push(chord.shift() + 12)
  }
  const earIndex = seed % 3
  const melody = [notes[seed % 7], notes[(seed + 2) % 7], notes[(seed + 5) % 7]]
  const cadence = seed % 2 ? [0, 3, 4, 0] : [0, 5, 3, 4]
  const earAnswer =
    ear === 'Qualité'
      ? ['Majeur', 'Mineur'][seed % 2]
      : ear === 'Intervalle'
        ? intervals[earIndex]
        : cadence.join('–')
  const target = { notes: note, chords: chordName, scales: tonality, ear }[
    skill
  ]
  const sequence = skill === 'scales' ? [...notes, notes[0] + 12] : melody
  const isSequence =
    skill === 'scales' || (skill === 'ear' && ear === 'Mélodie')
  const physical = instrument.mode === 'physical'
  const measured = skill === 'notes' && !physical
  function evaluate(rating, ms) {
    if (rating === 'Fluide' && usedHint.current) rating = 'Avec hésitation'
    if (locked.current) return
    locked.current = true
    setAnswer(rating)
    save(skill, target, rating, {
      ...(ms == null ? {} : { ms }),
      assessment: physical && !choiceTask ? 'autoévaluation' : 'mesuré',
      ...(skill === 'notes' ? { limit } : {})
    })
    if (skill === 'notes') setSeries((list) => [...list, rating])
  }
  const showCorrection = skill === 'chords' && kind === 'Construire' && answer === 'À revoir'
  function retryChord() {
    setSelected([])
    setAnswer(null)
    setHelp(false)
    usedHint.current = true
    locked.current = false
  }
  function next() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setRound((r) => r + 1)
    setAnswer(null)
    setSelected([])
    setHelp(false)
    usedHint.current = false
    locked.current = false
    sequenceIndex.current = 0
  }
  useEffect(() => {
    if (answer || (measured && !active)) return
    start.current = Date.now()
    if (!measured) return
    const timer = setTimeout(
      () => evaluate('À revoir', limit * 1000),
      limit * 1000
    )
    return () => clearTimeout(timer)
  }, [round, active, limit, measured, answer])
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout)
    },
    []
  )
  // Avance après le retour de réponse, sauf quand la correction doit rester
  // visible pour permettre de réessayer les notes sur le clavier tactile/MIDI.
  const autoNextChord = skill === 'chords' && kind !== 'Reconnaître' &&
    (physical || answer !== 'À revoir')
  const autoNext = !!answer && (
    (skill === 'notes' && series.length < noteCount) || autoNextChord ||
    (onNextScale && (physical || answer !== 'À revoir'))
  )
  const feedbackDelay =
    answer === 'Fluide' || (autoNextChord && answer === 'Avec hésitation') ? 600 : 1200
  useEffect(() => {
    if (!autoNext) return
    const timer = setTimeout(onNextScale ?? next, feedbackDelay)
    return () => clearTimeout(timer)
  }, [autoNext, round, feedbackDelay, onNextScale])
  inputRef.current = (n) => {
    if (locked.current) return
    if (skill === 'notes') {
      if (!active && measured) return
      const ms = Date.now() - start.current
      evaluate(
        pitch(n) !== note
          ? 'À revoir'
          : ms > limit * 700 || help
            ? 'Avec hésitation'
            : 'Fluide',
        ms
      )
    } else if (isSequence) {
      const index = sequenceIndex.current++
      const previous = previousNote.current
      previousNote.current = n
      setSelected((prev) => [...prev, n])
      if (
        pitch(n) !== pitch(sequence[index]) ||
        (index > 0 &&
          isSequence &&
          n - previous !== sequence[index] - sequence[index - 1])
      )
        evaluate('À revoir')
      else if (index + 1 === sequence.length)
        evaluate(help ? 'Avec hésitation' : 'Fluide')
    } else if (skill === 'chords' && kind !== 'Reconnaître') {
      setSelected((prev) =>
        prev.includes(n) ? prev.filter((v) => v !== n) : [...prev, n]
      )
    }
  }
  function listen() {
    timers.current.forEach(clearTimeout)
    let groups
    if (skill === 'ear') {
      if (ear === 'Qualité')
        groups = [[notes[0], notes[0] + (seed % 2 ? 3 : 4), notes[0] + 7]]
      if (ear === 'Intervalle')
        groups = [[notes[0]], [notes[0] + [3, 4, 7][earIndex]]]
      if (ear === 'Mélodie') groups = melody.map((n) => [n])
      if (ear === 'Progression')
        groups = cadence.map((d) => diatonic(tonality, d).notes)
    } else groups = isSequence ? sequence.map((n) => [n]) : [chord]
    timers.current = groups.map((group, i) =>
      setTimeout(() => group.forEach((n) => playKey(keyName(n), 420)), i * 550)
    )
  }
  const choices =
    skill === 'ear'
      ? ear === 'Qualité'
        ? ['Majeur', 'Mineur']
        : ear === 'Intervalle'
          ? intervals
          : ['0–3–4–0', '0–5–3–4']
      : [
          chordName,
          ...['C', 'Am', 'G', 'Dm', 'F']
            .filter((v) => v !== chordName)
            .slice(0, 2)
        ].sort()
  const recognizeChord = skill === 'chords' && kind === 'Reconnaître'
  const choiceTask = (skill === 'ear' && ear !== 'Mélodie') || recognizeChord
  const adjustableKeyboard = skill === 'chords' && !recognizeChord && !physical
  const { first, last } = chordKeyboards[chordKeyboard]
  const lowKey = (first + 1) * 12
  const highKey = (last + 2) * 12
  const selectionOutsideRange = adjustableKeyboard && selected.some(n => n < lowKey || n >= highKey)
  const text =
    skill === 'notes'
      ? 'Retrouve ' + note
      : skill === 'chords'
        ? kind === 'Reconnaître'
          ? 'Quel accord vois-tu ?'
          : kind === 'Renverser'
            ? 'Joue ' + chordName + ' avec ' + pitch(chord[0]) + ' à la basse'
            : 'Construis ' + chordName
        : skill === 'scales'
          ? 'Monte la gamme de ' + tonalityLabel(tonality)
          : ear === 'Mélodie'
            ? 'Écoute, puis rejoue les trois notes'
            : 'Écoute et identifie ' +
              {
                Qualité: 'l’accord',
                Intervalle: 'l’intervalle',
                Progression: 'la progression'
              }[ear]
  if (scroll && physical) {
    return (
      <ScrollPractice
        prompts={scroll}
        seconds={limit}
        skill={skill}
        save={save}
        onBack={() => setScroll(null)}
      />
    )
  }
  if (series.length === noteCount && answer)
    return (
      <section>
        <h2>Série terminée</h2>
        <p>
          {series.filter((r) => r !== 'À revoir').length} / {noteCount} notes retrouvées.
        </p>
        <button
          onClick={() => {
            setSeries([])
            setSeriesId(id => id + 1)
            next()
            setActive(false)
          }}
        >
          Nouvelle série
        </button>
      </section>
    )
  return (
    <section className="practice-card">
      {!active && !answer && skill === 'notes' && !daily?.noteCount && (
        <div className="practice-options">
          <label>
            Touches
            <select
              value={black ? 'all' : 'white'}
              onChange={(e) => setBlack(e.target.value === 'all')}
            >
              <option value="white">Blanches</option>
              <option value="all">Blanches et noires</option>
            </select>
          </label>
          <label>
            Délai
            <select value={limit} onChange={(e) => setLimit(+e.target.value)}>
              {[5, 3, 2, 1.5].map((n) => (
                <option key={n} value={n}>
                  {n} s
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      {physical && ['notes', 'chords'].includes(skill) && (
        <button onClick={() => setScroll(skill === 'notes'
          ? makePrompts()
          : [0, 3, 4, 0, 5, 3, 4, 0].map(d => diatonic(tonality, d).name)
        )}>Défilement chronométré</button>
      )}
      {skill === 'chords' && (
        <div className="practice-options">
          <label>
            Exercice
            <select
              value={kind}
              onChange={(e) => {
                setKind(e.target.value)
                next()
              }}
            >
              {['Construire', 'Reconnaître', 'Renverser'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Famille
            <select
              value={quality}
              onChange={(e) => {
                setQuality(e.target.value)
                next()
              }}
            >
              <option value="auto">Majeur et mineur</option>
              {Object.keys(qualities).map((q) => (
                <option key={q} value={q}>
                  {q || 'Majeur'}
                </option>
              ))}
            </select>
          </label>
          {adjustableKeyboard && (
            <label>
              Clavier
              <select value={chordKeyboard} onChange={(e) => setChordKeyboard(e.target.value)}>
                {Object.entries(chordKeyboards).map(([id, range]) => (
                  <option key={id} value={id}>{range.label}</option>
                ))}
              </select>
            </label>
          )}
        </div>
      )}
      {skill === 'ear' && (
        <label>
          Écoute
          <select
            value={ear}
            onChange={(e) => {
              setEar(e.target.value)
              next()
            }}
          >
            {earTypes.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      )}
      {measured && !active ? (
        <button className="primary" onClick={() => setActive(true)}>
          Démarrer les {noteCount} notes
        </button>
      ) : (
        <>
          {skill === 'notes' && (
            <small>
              Note {series.length + (answer ? 0 : 1)} / {noteCount} · {limit} s
            </small>
          )}
          {/* La piste garde sa place après la réponse : le clavier ne doit pas bouger. */}
          {measured && (
            <div
              className="h-2 overflow-hidden rounded bg-raised"
              aria-hidden="true"
            >
              {!answer && (
                <div
                  key={round}
                  className="h-full origin-left"
                  style={{
                    animation:
                      'trainer-countdown ' + limit + 's linear forwards'
                  }}
                />
              )}
            </div>
          )}
          <h2 className={skill==='notes'?'note-prompt':undefined}>{text}</h2>
          {skill === 'chords' &&
            kind === 'Reconnaître' &&
            (physical ? (
              <p>{chord.map(pitch).join(' · ')}</p>
            ) : (
              <PianoKeyboard
                activeChordDetail={{
                  notes: chord.map((n) => keyName(n >= 72 ? n - 12 : n))
                }}
              />
            ))}
          {skill !== 'notes' && <button onClick={listen}>Écouter</button>}
          {choiceTask ? (
            <div className={recognizeChord ? 'chord-answer-row' : undefined}>
              <div className="practice-options">
                {choices.map((c) => (
                  <button
                    key={c}
                    disabled={!!answer}
                    onClick={() =>
                      evaluate(
                        c === (skill === 'ear' ? earAnswer : chordName)
                          ? 'Fluide'
                          : 'À revoir'
                      )
                    }
                  >
                    {c.includes('–')
                      ? c
                          .split('–')
                          .map((d) => diatonic(tonality, +d).name)
                          .join(' – ')
                      : c}
                  </button>
                ))}
              </div>
              {recognizeChord && (
                <button
                  className="primary chord-continue"
                  style={answer ? undefined : { visibility: 'hidden' }}
                  disabled={!answer}
                  onClick={next}
                >
                  Continuer
                </button>
              )}
            </div>
          ) : physical ? (
            <p>Joue sur ton piano, puis évalue ton passage.</p>
          ) : (
            <Keyboard
              instrument={instrument}
              highlights={skill === 'chords' ? selected : []}
              keyStates={showCorrection ? chordCorrection(chord, selected, lowKey, highKey) : undefined}
              firstOctave={adjustableKeyboard ? first : undefined}
              lastOctave={adjustableKeyboard ? last : undefined}
              hideLabels={skill === 'notes'}
              // La note est reconnue dans n'importe quelle octave : une seule,
              // plus grande, suffit. Gammes et accords gardent les deux octaves.
              octave={skill === 'notes' ? 4 : undefined}
              maxWidth={skill === 'notes' ? 1000 : 1400}
            />
          )}
          {selectionOutsideRange && (
            <small>Notes sélectionnées : {[...selected].sort((a, b) => a - b).map(keyName).join(' · ')}</small>
          )}
          {!physical && skill === 'chords' && !choiceTask && !showCorrection && (
            <button
              disabled={!!answer || !selected.length}
              onClick={() =>
                evaluate(
                  sameChord(selected, chord, kind === 'Renverser')
                    ? help
                      ? 'Avec hésitation'
                      : 'Fluide'
                    : 'À revoir'
                )
              }
            >
              Valider les notes
            </button>
          )}
          {!physical && skill === 'chords' && !choiceTask && !showCorrection && (
            <button disabled={!!answer} onClick={() => setSelected([])}>
              Effacer la sélection
            </button>
          )}
          {skill === 'chords' && !choiceTask && !physical && !showCorrection && (
            <small>
              Touche les notes ensemble ou successivement, puis valide.
            </small>
          )}
          {physical && !choiceTask && !answer && (
            <div className="practice-options">
              {ratings.map((r) => (
                <button key={r} onClick={() => evaluate(r)}>
                  {r}
                </button>
              ))}
            </div>
          )}
          {!showCorrection && (skill !== 'ear' || answer) && (
            <button
              onClick={() => {
                usedHint.current = true
                setHelp((v) => !v)
              }}
            >
              {help ? 'Masquer' : 'Afficher'} le repère
            </button>
          )}
          {help && skill === 'scales' && (
            <p>
              Pars de la tonique et avance de{' '}
              {tonality.endsWith('m')
                ? '2, 1, 2, 2, 1, 2, 2'
                : '2, 2, 1, 2, 2, 2, 1'}{' '}
              demi-tons. Deux touches voisines sont séparées d’un demi-ton.
            </p>
          )}
          {help && !showCorrection && (
            <p>
              {skill === 'notes'
                ? solfegeLabel(note)
                : skill === 'chords'
                  ? chord.map(pitch).join(' · ')
                  : skill === 'ear' && !isSequence
                    ? earAnswer
                    : sequence.map((n) => pitchInKey(n, tonality)).join(' · ')}
            </p>
          )}
          {/* Notes : la place du commentaire est réservée dès le départ, pour que la
              hauteur de la page ne change pas quand il s'affiche. */}
          {skill === 'notes' && !answer && (
            <div role="status" className="min-h-6" />
          )}
          {showCorrection && (
            <>
              <div role="status" className="chord-correction">
                <p>{chordName} = {chord.map(n => pitchInKey(n, tonality)).join(' · ')}</p>
                {!physical && <small>En vert, les notes de l’accord. En orange, les notes en trop.</small>}
              </div>
              {!autoNext && (
                <div className="practice-options">
                  <button className="primary" onClick={retryChord}>Réessayer</button>
                  <button onClick={next}>Continuer</button>
                </div>
              )}
            </>
          )}
          {answer && !showCorrection && (
            <div role="status" data-rating={answer} className={skill === 'notes' ? 'min-h-6' : undefined}>
              <p>
                {answer}
                {answer === 'À revoir' && choiceTask
                  ? ' · ' +
                    (skill === 'ear'
                      ? ear === 'Progression'
                        ? cadence
                            .map((d) => diatonic(tonality, d).name)
                            .join(' – ')
                        : earAnswer
                      : chordName)
                  : ''}
              </p>
              {!autoNext && !recognizeChord && (
                onNextScale ? (
                  <div className="practice-options">
                    <button className="primary" onClick={next}>Réessayer</button>
                    <button onClick={onNextScale}>Gamme suivante</button>
                  </div>
                ) : <button className="primary" onClick={next}>Continuer</button>
              )}
            </div>
          )}
        </>
      )}
    </section>
  )
}
