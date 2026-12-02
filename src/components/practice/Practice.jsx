import { useEffect, useMemo, useRef, useState } from 'react'
import { preparePiano } from '../../utils/sound'
import { dailyPlan } from './session'
import { keys, skills } from './music'
import { readList, record } from './history'
import { useInstrument } from './useInstrument'
import { useBack } from '../../hooks/useBack'
import StudioIcon from '../StudioIcon'
import SessionScore from './SessionScore'
import Drill from './Drill'
import Loop from './Loop'
import Course from './Course'
import Notebook from './Notebook'
import NoteTrainer from '../train/NoteTrainer'

const blocks = ['notes', 'chords', 'scales', 'rhythm', 'improv']
const names = {
  ...skills,
  notebook: 'Composer',
  legacy: 'Série classique',
  course: 'Mon parcours'
}
const modeNames = {
  screen: 'Clavier virtuel',
  physical: 'Piano physique',
  midi: 'MIDI',
  keyboard: 'Clavier ordinateur'
}
export default function Practice({ songChord }) {
  const [activity, setActivity] = useState(null)
  const [key, setKey] = useState('C')
  const [session, setSession] = useState(null)
  const [remaining, setRemaining] = useState(0)
  const [history, setHistory] = useState(() => readList())
  const [status, setStatus] = useState('')
  const [pending, setPending] = useState(false)
  const [fromSong, setFromSong] = useState(false)
  // Page d'où l'exercice a été ouvert (« course » = Mon parcours), pour y revenir
  const [origin, setOrigin] = useState(null)
  const inputRef = useRef(() => {})
  const opening = useRef(0)
  const releaseRef = useRef(null)
  const instrument = useInstrument(
    (n) => inputRef.current(n),
    (n) => releaseRef.current?.(n)
  )
  const plan = useMemo(
    () => dailyPlan(history, instrument.mode !== 'screen'),
    [history, instrument.mode]
  )
  useEffect(
    () => () => {
      opening.current++
    },
    []
  )
  function save(skill, target, rating, extra) {
    try {
      record(skill, target, rating, instrument.mode, extra)
      setHistory(readList())
    } catch {
      setStatus(
        'Le stockage local est indisponible. Tu peux continuer la séance.'
      )
    }
  }
  async function open(id, day = null, song = false) {
    const token = ++opening.current
    setPending(true)
    setStatus('')
    try {
      await preparePiano()
    } catch {
      if (token === opening.current)
        setStatus(
          'Audio indisponible. Les consignes visuelles restent accessibles.'
        )
    }
    if (token !== opening.current) return
    instrument.stop()
    inputRef.current = () => {}
    releaseRef.current = null
    setPending(false)
    setFromSong(song)
    setOrigin(activity === 'course' ? 'course' : null)
    setActivity(id)
    setSession(day ? { ...day, end: Date.now() + 300000 } : null)
  }
  function home(to = null) {
    opening.current++
    instrument.stop()
    setPending(false)
    inputRef.current = () => {}
    releaseRef.current = null
    setActivity(to)
    setSession(null)
    setOrigin(null)
  }
  // Retour à la page précédente : Mon parcours pour un exercice qui en vient,
  // sinon l'accueil de l'entraînement.
  function back() {
    home(origin)
  }
  useBack(activity ? back : null, names[activity], Boolean(activity && !['course', 'notebook'].includes(activity)))
  function advance() {
    if (session.index === blocks.length - 1) {
      home()
      setStatus('Séance terminée. Tes résultats sont enregistrés.')
      return
    }
    const index = session.index + 1
    instrument.stop()
    inputRef.current = () => {}
    releaseRef.current = null
    setActivity(blocks[index])
    setSession({
      ...session,
      index,
      end: Date.now() + (index === 4 ? 10 : 5) * 60000
    })
  }
  useEffect(() => {
    if (!session) return
    function update() {
      setRemaining(Math.max(0, Math.ceil((session.end - Date.now()) / 1000)))
    }
    update()
    const timer = setInterval(update, 500)
    return () => clearInterval(timer)
  }, [session])
  function day() {
    setKey(plan.key)
    open(blocks[0], { ...plan, index: 0 })
  }
  const settings = <>
      <div className="practice-toolbar">
        <label>
          Instrument
          <select
            value={instrument.mode}
            onChange={(e) =>
              e.target.value === 'midi'
                ? instrument.connect()
                : instrument.select(e.target.value)
            }
          >
            <option value="screen">Clavier virtuel</option>
            <option value="physical">Piano physique</option>
            <option value="midi" disabled={!navigator.requestMIDIAccess}>
              MIDI{!navigator.requestMIDIAccess ? ' · indisponible ici' : ''}
            </option>
          </select>
        </label>
        {activity &&
          !['course', 'legacy', 'notebook', 'notes'].includes(activity) && (
            <label>
              Tonalité
              <select value={key} onChange={(e) => setKey(e.target.value)}>
                {Object.keys(keys).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
          )}
      </div>
      {instrument.mode === 'midi' && (
        <div className="practice-options">
          <label>
            Entrée
            <select
              value={instrument.portId}
              onChange={(e) => instrument.setPortId(e.target.value)}
            >
              {instrument.inputs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={instrument.monitor}
              onChange={(e) => instrument.setMonitor(e.target.checked)}
            />{' '}
            Son du clavier dans Piano Libre
          </label>
        </div>
      )}
  </>
  return (
    <div className="practice">
      {activity ? <details className="instrument-settings"><summary><StudioIcon name="sliders" size={18}/> Réglages · {modeNames[instrument.mode]}</summary><div className="settings-body">{settings}</div></details> : settings}
      {(status || instrument.message || pending) && (
        <p role="status">
          {pending ? 'Préparation du piano…' : status || instrument.message}
        </p>
      )}
      {!activity ? (
        <div className="practice-home">
          <div className="practice-primary">
          <div className="practice-hero">
            <div className="session-title"><h2>Ma séance du jour</h2><span><StudioIcon name="clock" size={15}/>30 min</span></div>
            <p>{plan.reason}</p>
            <SessionScore plan={plan}/>
            <button className="primary" disabled={pending} onClick={day}>
              <StudioIcon name="play" size={16}/> Commencer ma séance
            </button>
          </div>
          </div>
          <div className="practice-secondary">
          <h2>Exercices libres</h2>
          <div className="practice-menu">
            {Object.entries(skills).map(([id, name]) => (
              <button key={id} disabled={pending} onClick={() => open(id)}>
                <StudioIcon name={id}/><span>{name}</span><StudioIcon name="next" size={16}/>
              </button>
            ))}
          </div>
          {songChord &&
            /^[A-G][b#]?(maj7|m7|m|sus2|sus4)?$/.test(songChord) && (
              <button onClick={() => open('chords', null, true)}>
                Travailler {songChord} du morceau
              </button>
            )}
          <div className="practice-options">
            <button onClick={() => open('course')}>
              Mon parcours · 12 semaines
            </button>
            <button onClick={() => open('notebook')}>
              Carnet de composition
            </button>
            <button onClick={() => open('legacy')}>
              Série classique · clavier ordinateur
            </button>
          </div>
          <details className="practice-card">
            <summary>Historique de pratique</summary>
            {history.length === 0 ? (
              <p>Ton premier résultat apparaîtra ici.</p>
            ) : (
              <ol>
                {history
                  .slice(-30)
                  .reverse()
                  .map((h, i) => (
                    <li key={i}>
                      {new Date(h.at).toLocaleDateString('fr-FR')} ·{' '}
                      {skills[h.skill] || h.skill} · {h.target} ·{' '}
                      {h.rating || Math.round(h.duration / 1000) + ' s'}
                      {h.ms != null
                        ? ' · ' + (h.ms / 1000).toFixed(1) + ' s'
                        : ''}{' '}
                      · {modeNames[h.mode]}
                      {h.assessment === 'autoévaluation'
                        ? ' · autoévaluation'
                        : ''}
                    </li>
                  ))}
              </ol>
            )}
          </details>
          </div>
        </div>
      ) : (
        <>
          {session && (
            <div className="session-progress">
              <b>
                Ma séance · {session.index + 1}/5 · {names[activity]}
              </b>
              <span>
                {remaining
                  ? Math.floor(remaining / 60) +
                    ' min ' +
                    String(remaining % 60).padStart(2, '0') +
                    ' s'
                  : 'Bloc terminé'}
              </span>
              <button onClick={advance}>
                {session.index === 4 ? 'Terminer la séance' : 'Bloc suivant'}
              </button>
            </div>
          )}
          {activity === 'course' ? (
            <Course history={history} open={open} save={save} />
          ) : activity === 'legacy' ? (
            <NoteTrainer
              onRecord={(r, config) =>
                save(
                  'notes',
                  r.target,
                  r.correct
                    ? r.ms > config.seconds * 700
                      ? 'Avec hésitation'
                      : 'Fluide'
                    : 'À revoir',
                  { ms: r.ms, mode: config.mode }
                )
              }
            />
          ) : activity === 'notebook' ? (
            <Notebook
              instrument={instrument}
              inputRef={inputRef}
              releaseRef={releaseRef}
            />
          ) : ['rhythm', 'improv'].includes(activity) ? (
            <Loop
              daily={session}
              key={activity + key}
              skill={activity}
              tonality={key}
              instrument={instrument}
              inputRef={inputRef}
              save={save}
            />
          ) : (
            <Drill
              key={activity + key}
              skill={activity}
              tonality={key}
              instrument={instrument}
              inputRef={inputRef}
              history={history}
              save={save}
              focus={session?.focus}
              daily={session}
              songChord={fromSong ? songChord : null}
            />
          )}
        </>
      )}
    </div>
  )
}
