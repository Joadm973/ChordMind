import { useCallback, useState } from 'react'
import SearchBar from './components/SearchBar'
import SongStructure from './components/SongStructure'
import PianoKeyboard from './components/PianoKeyboard'
import Quiz from './components/Quiz'
import Learn from './components/learn/Learn'
import Practice from './components/practice/Practice'
import MidiPractice from './components/analysis/MidiPractice'
import StudioIcon from './components/StudioIcon'
import Logo from './components/Logo'
import { useSongAnalysis } from './hooks/useSongAnalysis'
import { BackContext } from './hooks/useBack'
import { useScreenWakeLock } from './hooks/useScreenWakeLock'

const TABS = [
  { id: 'learn', label: 'Apprendre' },
  { id: 'train', label: 'S’entraîner' },
  { id: 'analyze', label: 'Analyser' }
]

/**
 * Find chord detail with graceful fallback:
 * 1. Exact key match
 * 2. Case-insensitive match
 * 3. The chord name is contained in a key (e.g. "Am" matches "Am7")
 * 4. A key is contained in the chord name
 */
function findChordDetail(chordsDetail, chordName) {
  if (!chordsDetail || !chordName) return null
  if (chordsDetail[chordName]) return chordsDetail[chordName]
  const keys = Object.keys(chordsDetail)
  const lower = chordName.toLowerCase()
  // Case-insensitive exact
  const exact = keys.find(k => k.toLowerCase() === lower)
  if (exact) return chordsDetail[exact]
  // Chord name starts with key (e.g. "Am" in "Am7")
  const startsWith = keys.find(k => lower.startsWith(k.toLowerCase()))
  if (startsWith) return chordsDetail[startsWith]
  // Key starts with chord name
  const keyStarts = keys.find(k => k.toLowerCase().startsWith(lower))
  if (keyStarts) return chordsDetail[keyStarts]
  return null
}

export default function App() {
  useScreenWakeLock()
  const { result, loading, error, search } = useSongAnalysis()
  const [analysisSource, setAnalysisSource] = useState('title')
  const [selectedChord, setSelectedChord] = useState(null)
  const [activeTab, setActiveTab] = useState('train')
  // Action du bouton « Retour » déclarée par la section affichée (null à la racine)
  const [back, setBack] = useState(null)
  const registerBack = useCallback((run, title, focus) => {
    setBack({ run, title, focus })
    return () => setBack(null)
  }, [])

  const handleSelectChord = (chord) => {
    setSelectedChord((prev) => (prev === chord ? null : chord))
  }

  const activeChordDetail = findChordDetail(result?.chords_detail, selectedChord)

  return (
    <div className="studio" data-focused={Boolean(back?.focus)}>
      <header className="studio-header">
        <div className="studio-header-inner">
          {back ? <>
            <button className="back-button" aria-label="Retour" onClick={back.run}><StudioIcon name="back" size={18}/>Retour</button>
            <h1>{back.title}</h1>
          </> : <>
            <Logo size={28}/>
            <h1 className="sr-only">Piano Libre</h1>
          </>}
        </div>
      </header>
      <main className="studio-main">
        {activeTab === 'analyze' && (
          <div className="analysis-search">
            <h2>Analyser un morceau</h2>
            <div className="analysis-source" role="group" aria-label="Source du morceau">
              <button type="button" aria-pressed={analysisSource === 'title'} onClick={() => setAnalysisSource('title')}>Par titre</button>
              <button type="button" aria-pressed={analysisSource === 'midi'} onClick={() => setAnalysisSource('midi')}>Fichier MIDI</button>
            </div>
            {analysisSource === 'title' ? <SearchBar onSearch={search} loading={loading}/> : <MidiPractice />}
          </div>
        )}
        <BackContext.Provider value={registerBack}>
          {activeTab === 'learn' && <Learn />}

          {activeTab === 'train' && <Practice songChord={selectedChord} />}
        </BackContext.Provider>

        {activeTab === 'analyze' && analysisSource === 'title' && (
          <>
            {/* Loading */}
            {loading && (
              <div className="flex flex-col items-center gap-3 py-16">
                <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin" />
                <p className="text-muted text-sm">Analyse en cours…</p>
              </div>
            )}

            {/* Error */}
            {error && !loading && (
              <div className="bg-difficulty/10 border border-difficulty/50 rounded-2xl p-4 text-difficulty text-sm">
                {error}
              </div>
            )}

            {/* Results */}
            {result && !loading && (
              <>
                <SongStructure
                  result={result}
                  selectedChord={selectedChord}
                  onSelectChord={handleSelectChord}
                  chordsDetail={result.chords_detail}
                />

                {/* Piano */}
                <section className="space-y-2">
                  <h3 className="text-muted font-semibold">
                    {selectedChord
                      ? `Accord ${selectedChord} sur le clavier`
                      : 'Clavier — cliquez un accord pour le visualiser'}
                  </h3>
                  <div className="bg-surface border border-white/5 rounded-2xl p-4">
                    <PianoKeyboard activeChordDetail={activeChordDetail} />
                    {selectedChord && /^[A-G][b#]?(maj7|m7|m|sus2|sus4)?$/.test(selectedChord) && <button className="mt-3 text-accent" onClick={()=>setActiveTab('train')}>Travailler cet accord</button>}
                  </div>
                </section>

                {/* Quiz */}
                {result.quiz?.length > 0 && <Quiz questions={result.quiz} />}
              </>
            )}

            {/* Empty state */}
            {!result && !loading && !error && (
              <div className="text-center py-20 space-y-4">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-surface border border-white/5 flex items-center justify-center">
                  <Logo size={30} />
                </div>
                <div className="space-y-1.5">
                  <p className="text-lg font-medium text-muted font-display">
                    Entrez un titre de morceau pour analyser ses accords
                  </p>
                  <p className="text-sm text-muted">
                    Ex : Für Elise, Let It Be, Bohemian Rhapsody…
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </main>
      {!back?.focus && <nav aria-label="Navigation principale" className="studio-nav"><div>
        {TABS.map(tab => (
          <button
            key={tab.id}
            type="button"
            aria-label={tab.label}
            aria-current={activeTab === tab.id ? 'page' : undefined}
            onClick={() => { setActiveTab(tab.id); window.scrollTo(0, 0) }}
          >
            <StudioIcon name={tab.id} size={26}/>
          </button>
        ))}
      </div></nav>}
    </div>
  )
}
