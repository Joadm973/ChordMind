import { useEffect, useMemo, useRef, useState } from 'react'
import { clipPassage, MAX_BYTES, midiName, parseMidi } from '../../utils/midiImport'
import { preparePiano, startKey } from '../../utils/sound'
import './midiPractice.css'

const clock = seconds => {
  const centiseconds = Math.floor(seconds * 100 + 1e-6)
  return Math.floor(centiseconds / 6000) + ':' +
    String(Math.floor(centiseconds / 100) % 60).padStart(2, '0') + '.' +
    String(centiseconds % 100).padStart(2, '0')
}

export default function MidiPractice() {
  const [song, setSong] = useState(null)
  const [error, setError] = useState('')
  const [range, setRange] = useState([])
  const [rate, setRate] = useState(0.75)
  const [loop, setLoop] = useState(true)
  const [phase, setPhase] = useState('idle')
  const [position, setPosition] = useState(0)
  const playback = useRef(null)
  const generation = useRef(0)
  const fileVersion = useRef(0)
  const loopRef = useRef(loop)
  loopRef.current = loop

  const start = Number(range[0]), end = Number(range[1])
  const valid = song && range.every(x => x.trim() !== '') &&
    Number.isFinite(start) && Number.isFinite(end) &&
    start >= 0 && end <= song.displayEnd && end - start >= Math.min(0.1, song.duration)
  const notes = useMemo(() => valid ? clipPassage(song.notes, start, end) : [], [song, start, end, valid])
  const at = phase === 'playing' ? position - start : 0
  const active = notes.filter(n => n.start <= at + 0.0001 && n.end > at)
  const nextAt = active.length ? null : notes.find(n => n.start >= at)?.start
  const displayed = active.length ? active : notes.filter(n => n.start === nextAt)
  const names = [...new Set(displayed.map(n => n.number))].sort((a, b) => a - b).map(midiName)

  function clearAudio() {
    generation.current++
    const run = playback.current
    if (!run) return
    cancelAnimationFrame(run.frame)
    run.voices.forEach(release => release())
    playback.current = null
  }
  function stop() {
    clearAudio()
    setPhase('idle')
  }
  useEffect(() => {
    const hide = () => { if (document.hidden) stop() }
    document.addEventListener('visibilitychange', hide)
    return () => {
      clearAudio()
      fileVersion.current++
      document.removeEventListener('visibilitychange', hide)
    }
  }, [])

  async function importFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    stop()
    setError('')
    const token = ++fileVersion.current
    try {
      if (!/\.(mid|midi)$/i.test(file.name)) throw new Error('Choisis un fichier .mid ou .midi.')
      if (file.size > MAX_BYTES) throw new Error('Choisis un fichier MIDI de 2 Mo maximum.')
      const data = parseMidi(new Uint8Array(await file.arrayBuffer()))
      if (token !== fileVersion.current) return
      const displayEnd = Math.ceil(data.duration * 100) / 100
      const first = Math.floor(data.notes[0].start * 100) / 100
      setSong({ ...data, displayEnd, name: file.name })
      setRange([String(first), String(Math.min(displayEnd, first + 15))])
      setPosition(first)
    } catch (e) {
      if (token === fileVersion.current) setError(e.message || 'Impossible de lire ce fichier.')
    }
  }

  function adjust(index, value) {
    stop()
    setRange(previous => previous.map((item, i) => i === index ? value : item))
  }

  async function play() {
    if (!valid || !notes.length || phase !== 'idle') return
    setError('')
    setPhase('loading')
    const token = ++generation.current
    try {
      await preparePiano()
    } catch {
      if (token !== generation.current) return
      setError('Le son du piano est indisponible pour le moment.')
      setPhase('idle')
      return
    }
    if (token !== generation.current) return
    const duration = end - start
    const run = { frame: 0, voices: new Map(), index: 0, cycle: -1 }
    playback.current = run
    setPosition(start)
    setPhase('playing')
    const begun = performance.now()
    let lastUi = -Infinity
    function step(now) {
      if (playback.current !== run) return
      const elapsed = Math.max(0, (now - begun) * rate / 1000)
      const cycle = Math.floor(elapsed / duration)
      if (cycle > 0 && !loopRef.current && cycle !== run.cycle) { stop(); return }
      const offset = elapsed - cycle * duration
      if (cycle !== run.cycle) {
        run.voices.forEach(release => release())
        run.voices.clear()
        run.index = 0
        run.cycle = cycle
      }
      for (const [note, release] of run.voices) {
        if (note.end <= offset) { release(); run.voices.delete(note) }
      }
      while (run.index < notes.length && notes[run.index].start <= offset) {
        const note = notes[run.index++]
        if (note.end > offset && run.voices.size < 48)
          run.voices.set(note, startKey(midiName(note.number), note.velocity * 0.65))
      }
      if (now - lastUi >= 45) {
        setPosition(start + offset)
        lastUi = now
      }
      run.frame = requestAnimationFrame(step)
    }
    step(begun)
  }

  return (
    <section className="midi-study" aria-label="Travailler un fichier MIDI">
      <div>
        <h3>Travailler un fichier MIDI</h3>
        <p>Choisis ta version du morceau. Le fichier n’est pas envoyé ; il faut le réimporter si tu quittes cet écran.</p>
      </div>
      <label className="midi-file">
        Choisir un fichier MIDI
        <input type="file" accept=".mid,.midi,audio/midi,audio/x-midi" onChange={importFile} />
      </label>
      {error && <p className="midi-error" role="alert">{error}</p>}
      {song && (
        <>
          <div className="midi-song">
            <h4>{song.name}</h4>
            <p>{song.notes.length} notes · {clock(song.duration)}</p>
          </div>
          <div className="midi-range">
            <label>Début (s)<input type="number" inputMode="decimal" min="0" max={song.displayEnd} step="0.01" value={range[0]} onChange={e => adjust(0,e.target.value)} /></label>
            <label>Fin (s)<input type="number" inputMode="decimal" min="0" max={song.displayEnd} step="0.01" value={range[1]} onChange={e => adjust(1,e.target.value)} /></label>
          </div>
          <p>Définis le passage en secondes, de 0 à {song.displayEnd.toLocaleString('fr-FR')}.</p>
          {!valid && <p className="midi-error">Choisis un début avant la fin (0,10 s minimum, sauf fichier plus court).</p>}
          {valid && !notes.length && <p className="midi-error">Aucune note dans ce passage.</p>}
          <div className="midi-actions">
            <label>Vitesse
              <select value={rate} onChange={e => { stop(); setRate(Number(e.target.value)) }}>
                <option value="0.25">25 %</option><option value="0.5">50 %</option>
                <option value="0.75">75 %</option><option value="1">100 %</option>
              </select>
            </label>
            <label className="midi-loop"><input type="checkbox" checked={loop} onChange={e => setLoop(e.target.checked)} /> En boucle</label>
          </div>
          <div className="midi-reading">
            <button type="button" className="midi-primary" disabled={phase === 'idle' && !notes.length} onClick={phase === 'idle' ? play : stop}>
              {phase === 'idle' ? 'Écouter le passage' : phase === 'loading' ? 'Annuler le chargement' : 'Arrêter'}
            </button>
            {valid && <span aria-label="Position de lecture">{clock(phase === 'playing' ? position : start)} / {clock(end)}</span>}
          </div>
          {valid && names.length > 0 && <div className="midi-notes"><span>{phase === 'playing' && active.length ? 'Notes jouées' : 'Prochaines notes'}</span><strong>{names.join(' · ')}</strong></div>}
        </>
      )}
      <p className="midi-help">Les percussions et les notes hors de l’étendue du piano (A0–C8) sont ignorées. Le MIDI ne sépare pas toujours les deux mains : garde ta partition à côté pour les repères et les doigtés.</p>
    </section>
  )
}
