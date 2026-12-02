import { useCallback, useState } from 'react'
import SearchBar from './components/SearchBar'
import SongStructure from './components/SongStructure'
import PianoKeyboard from './components/PianoKeyboard'
import Quiz from './components/Quiz'
import Learn from './components/learn/Learn'
import Practice from './components/practice/Practice'
import Logo from './components/Logo'
import { useSongAnalysis } from './hooks/useSongAnalysis'
import { BackContext } from './hooks/useBack'

const TABS = [
  { id: 'analyze', label: 'Analyser' },
  { id: 'learn', label: 'Apprendre' },
  { id: 'train', label: 'S’entraîner' }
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
  const { result, loading, error, search } = useSongAnalysis()
  const [selectedChord, setSelectedChord] = useState(null)
  const [activeTab, setActiveTab] = useState('analyze')
  // Action du bouton « Retour » déclarée par la section affichée (null à la racine)
  const [back, setBack] = useState(null)
  const registerBack = useCallback((run) => {
    setBack({ run })
    return () => setBack(null)
  }, [])

  const handleSelectChord = (chord) => {
    setSelectedChord((prev) => (prev === chord ? null : chord))
  }

  const activeChordDetail = findChordDetail(result?.chords_detail, selectedChord)

  return (
    <div className="min-h-screen bg-slate-950 bg-radial-glow text-white pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      {/* Header : en web app sur iPhone, la zone de sécurité évite la barre d'état */}
      <header className="sticky top-0 z-20 border-b border-white/5 bg-slate-950/80 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="max-w-3xl mx-auto px-4 py-5 space-y-4">
          <div className="relative flex items-center justify-center gap-2.5">
            {back && (
              <button
                type="button"
                aria-label="Retour"
                onClick={back.run}
                className="absolute left-0 flex items-center gap-1 rounded-full border border-white/10 bg-slate-900/70 py-1.5 pl-2.5 pr-3.5 text-sm font-semibold text-slate-200 transition-all hover:border-white/20 active:scale-[0.96]"
              >
                <span aria-hidden="true" className="text-lg leading-none">‹</span>
                Retour
              </button>
            )}
            <Logo size={30} />
            <h1 className="font-display text-xl font-bold tracking-tight text-white">
              Chord<span className="text-indigo-400">Mind</span>
            </h1>
          </div>

          <div className="flex justify-center">
            <div className="relative grid grid-cols-3 w-full max-w-md bg-slate-900/70 border border-white/5 rounded-full p-1">
              <span
                aria-hidden="true"
                className="absolute inset-y-1 left-1 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-700 shadow-lg shadow-indigo-950/50 transition-transform duration-300 ease-out"
                style={{
                  width: 'calc((100% - 0.5rem) / 3)',
                  transform: `translateX(${TABS.findIndex((tab) => tab.id === activeTab) * 100}%)`
                }}
              />
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative z-10 px-3 py-2 rounded-full text-sm font-semibold transition-colors ${
                    activeTab === tab.id ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'analyze' && <SearchBar onSearch={search} loading={loading} />}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))] space-y-8">
        <BackContext.Provider value={registerBack}>
          {activeTab === 'learn' && <Learn />}

          {activeTab === 'train' && <Practice songChord={selectedChord} />}
        </BackContext.Provider>

        {activeTab === 'analyze' && (
          <>
            {/* Loading */}
            {loading && (
              <div className="flex flex-col items-center gap-3 py-16">
                <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-slate-400 text-sm">Analyse en cours…</p>
              </div>
            )}

            {/* Error */}
            {error && !loading && (
              <div className="bg-red-950/40 border border-red-800/50 rounded-2xl p-4 text-red-300 text-sm shadow-lg shadow-black/20">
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
                  <h3 className="text-slate-300 font-semibold">
                    {selectedChord
                      ? `Accord ${selectedChord} sur le clavier`
                      : 'Clavier — cliquez un accord pour le visualiser'}
                  </h3>
                  <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-4 shadow-lg shadow-black/10 backdrop-blur-sm">
                    <PianoKeyboard activeChordDetail={activeChordDetail} />
                    {selectedChord && /^[A-G][b#]?(maj7|m7|m|sus2|sus4)?$/.test(selectedChord) && <button className="mt-3 text-indigo-300" onClick={()=>setActiveTab('train')}>Travailler cet accord</button>}
                  </div>
                </section>

                {/* Quiz */}
                {result.quiz?.length > 0 && <Quiz questions={result.quiz} />}
              </>
            )}

            {/* Empty state */}
            {!result && !loading && !error && (
              <div className="text-center py-20 space-y-4">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-slate-900/60 border border-white/5 flex items-center justify-center shadow-lg shadow-black/10">
                  <Logo size={30} />
                </div>
                <div className="space-y-1.5">
                  <p className="text-lg font-medium text-slate-300 font-display">
                    Entrez un titre de morceau pour analyser ses accords
                  </p>
                  <p className="text-sm text-slate-500">
                    Ex : Für Elise, Let It Be, Bohemian Rhapsody…
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
