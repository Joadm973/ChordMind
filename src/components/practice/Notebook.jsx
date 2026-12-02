import { useEffect, useRef, useState } from 'react'
import { readList } from './history'
import { diatonic, keys, keyName, patterns, pitch } from './music'
import { arrange, midiFile } from './song'
import { Keyboard } from './Drill'
import { playKey } from '../../utils/sound'
const store = 'chordmind.ideas.v1'
const initial = () => ({
  id: crypto.randomUUID(),
  title: 'Ma première idée',
  key: 'C',
  tempo: 76,
  sections: [{ degrees: [...patterns[0]], motif: [] }]
})
export default function Notebook({ instrument, inputRef, releaseRef }) {
  const [idea, setIdea] = useState(initial)
  const [index, setIndex] = useState(0)
  const [library, setLibrary] = useState(() => readList(store))
  const [message, setMessage] = useState('')
  const [manualNote, setManualNote] = useState(60)
  const [recording, setRecording] = useState(false)
  const [playing, setPlaying] = useState(false)
  const start = useRef(0),
    timers = useRef([]),
    voices = useRef([]),
    endRecording = useRef()
  const held = useRef(new Map())
  const section = idea.sections[index]
  function change(patch) {
    setIdea((i) => ({ ...i, ...patch }))
    setMessage('')
  }
  function editSection(patch) {
    change({
      sections: idea.sections.map((s, j) =>
        j === index ? { ...s, ...patch } : s
      )
    })
  }
  function stop() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    voices.current.forEach((fn) => fn())
    voices.current = []
    clearTimeout(endRecording.current)
    setPlaying(false)
    setRecording(false)
  }
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout)
      voices.current.forEach((fn) => fn())
      clearTimeout(endRecording.current)
    },
    []
  )
  inputRef.current = (n) => {
    if (!recording) return
    const beat =
      Math.round(
        (((performance.now() - start.current) * idea.tempo) / 60000) * 4
      ) / 4
    if (beat >= 16) return
    held.current.set(n, beat)
    setIdea((i) => ({
      ...i,
      sections: i.sections.map((s, j) =>
        j === index
          ? {
              ...s,
              motif: [...s.motif, { n, beat, length: Math.min(0.5, 16 - beat) }]
            }
          : s
      )
    }))
  }
  releaseRef.current = (n) => {
    const beat = held.current.get(n)
    if (!recording || beat == null) return
    held.current.delete(n)
    const length = Math.min(
      16 - beat,
      Math.max(
        0.125,
        ((performance.now() - start.current) * idea.tempo) / 60000 - beat
      )
    )
    setIdea((i) => ({
      ...i,
      sections: i.sections.map((s, j) =>
        j === index
          ? {
              ...s,
              motif: s.motif.map((m) =>
                m.n === n && m.beat === beat ? { ...m, length } : m
              )
            }
          : s
      )
    }))
  }
  function listen() {
    stop()
    setPlaying(true)
    const unit = 60000 / idea.tempo
    timers.current = arrange(idea).map((e) =>
      setTimeout(
        () => voices.current.push(playKey(keyName(e.n), e.length * unit)),
        e.beat * unit
      )
    )
    timers.current.push(setTimeout(stop, 16 * idea.sections.length * unit))
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([midiFile(idea)], { type: 'audio/midi' })
    )
    const a = document.createElement('a')
    a.href = url
    a.download = (idea.title || 'Piano Libre') + '.mid'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }
  return (
    <section className="practice-card">
      <h2>Carnet de composition</h2>
      <label>
        Idée enregistrée
        <select
          value={library.some((i) => i.id === idea.id) ? idea.id : ''}
          onChange={(e) => {
            stop()
            setIndex(0)
            setIdea(library.find((i) => i.id === e.target.value) || initial())
            setMessage('')
          }}
        >
          <option value="">Nouvelle idée</option>
          {library.map((i) => (
            <option key={i.id} value={i.id}>
              {i.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Titre
        <input
          value={idea.title}
          onChange={(e) => change({ title: e.target.value })}
        />
      </label>
      <fieldset disabled={playing || recording}>
        <div className="practice-options">
          <label>
            Tonalité
            <select
              value={idea.key}
              onChange={(e) => {
                const key = e.target.value,
                  delta = keys[key] - keys[idea.key]
                change({
                  key,
                  sections: idea.sections.map((s) => ({
                    ...s,
                    motif: s.motif.map((m) => ({
                      ...m,
                      n: Math.min(127, Math.max(0, m.n + delta))
                    }))
                  }))
                })
              }}
            >
              {Object.keys(keys).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <label>
            Tempo
            <input
              type="number"
              value={idea.tempo}
              onChange={(e) =>
                change({ tempo: Math.max(35, Math.min(200, +e.target.value)) })
              }
            />
          </label>
        </div>
        <div className="practice-options">
          {idea.sections.map((_, j) => (
            <button
              key={j}
              aria-pressed={index === j}
              onClick={() => setIndex(j)}
            >
              Section {String.fromCharCode(65 + j)}
            </button>
          ))}
          {idea.sections.length < 2 && (
            <button
              onClick={() => {
                change({
                  sections: [
                    section,
                    {
                      ...section,
                      degrees: [...section.degrees],
                      motif: [...section.motif]
                    }
                  ]
                })
                setIndex(1)
              }}
            >
              Créer une variation B
            </button>
          )}
        </div>
        <div className="practice-options">
          {section.degrees.map((d, i) => (
            <label key={i}>
              Mesure {i + 1}
              <select
                value={d}
                onChange={(e) =>
                  editSection({
                    degrees: section.degrees.map((v, j) =>
                      j === i ? +e.target.value : v
                    )
                  })
                }
              >
                {Array.from({ length: 7 }, (_, j) => (
                  <option value={j} key={j}>
                    {diatonic(idea.key, j).name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <details>
          <summary>Changer les notes de basse</summary>
          <div className="practice-options">
            {section.degrees.map((degree, bar) => (
              <label key={bar}>
                Basse {bar + 1}
                <select
                  value={section.bass?.[bar] ?? 0}
                  onChange={(e) =>
                    editSection({
                      bass: section.degrees.map((_, j) =>
                        j === bar ? +e.target.value : (section.bass?.[j] ?? 0)
                      )
                    })
                  }
                >
                  {diatonic(idea.key, degree).notes.map((n, j) => (
                    <option key={j} value={j}>
                      {pitch(n)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </details>
      </fieldset>
      <p>
        Motif ·{' '}
        {section.motif.map((e) => pitch(e.n)).join(' ') || 'Aucune note'}
      </p>
      {instrument.mode !== 'physical' ? (
        <Keyboard instrument={instrument} />
      ) : (
        <div className="practice-options">
          <label>
            Note du motif
            <select
              value={manualNote}
              onChange={(e) => setManualNote(+e.target.value)}
            >
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i} value={48 + i}>
                  {keyName(48 + i)}
                </option>
              ))}
            </select>
          </label>
          <button
            disabled={
              playing || section.motif.some((m) => m.beat + m.length >= 16)
            }
            onClick={() => {
              const beat = Math.ceil(
                Math.max(0, ...section.motif.map((m) => m.beat + m.length))
              )
              if (beat < 16)
                editSection({
                  motif: [...section.motif, { n: manualNote, beat, length: 1 }]
                })
            }}
          >
            Ajouter au motif
          </button>
        </div>
      )}
      <div className="practice-options">
        {recording || playing ? (
          <button onClick={stop}>Arrêter</button>
        ) : (
          <>
            {instrument.mode !== 'physical' && (
              <button
                onClick={() => {
                  start.current = performance.now()
                  setRecording(true)
                  endRecording.current = setTimeout(
                    () => setRecording(false),
                    (16 * 60000) / idea.tempo
                  )
                }}
              >
                Enregistrer un motif
              </button>
            )}
            <button onClick={listen}>Écouter le morceau</button>
            <button
              disabled={!section.motif.length}
              onClick={() => editSection({ motif: section.motif.slice(0, -1) })}
            >
              Retirer la dernière note
            </button>
            <button onClick={() => editSection({ motif: [] })}>
              Effacer le motif
            </button>
          </>
        )}
      </div>
      <div className="practice-options">
        <button
          onClick={() => {
            try {
              const next = [
                ...readList(store).filter((i) => i.id !== idea.id),
                idea
              ]
              localStorage.setItem(store, JSON.stringify(next))
              setLibrary(next)
              setMessage('Idée enregistrée sur cet appareil.')
            } catch {
              setMessage('Stockage indisponible. Exporte ton idée en MIDI.')
            }
          }}
        >
          Enregistrer l’idée
        </button>
        <button onClick={download}>Exporter en MIDI</button>
      </div>
      <p role="status">{message}</p>
    </section>
  )
}
