import ChordCard from './ChordCard'

export default function SongStructure({ result, selectedChord, onSelectChord, chordsDetail }) {
  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-ink tracking-tight">{result.title}</h2>
        <p className="text-muted text-sm mt-1">
          {result.artist} · Tonalité : <span className="text-accent font-semibold">{result.key}</span>
        </p>
      </div>

      <div className="space-y-4">
        {result.structure.map((section, i) => (
          <div
            key={i}
            className="bg-surface rounded-2xl p-4 border border-white/5 hover:border-white/10 transition-colors"
          >
            <h3 className="text-accent font-semibold text-sm uppercase tracking-wide mb-2">
              {section.section}
            </h3>
            <div className="flex flex-wrap gap-2 mb-3">
              {section.progression.map((chord, j) => (
                <button
                  key={j}
                  onClick={() => onSelectChord(chord)}
                  className={`px-3 py-1 rounded-lg text-sm font-mono font-bold transition-all active:scale-95 ${
                    selectedChord === chord
                      ? 'bg-accent text-canvas'
                      : 'bg-raised text-muted hover:bg-raised'
                  }`}
                >
                  {chord}
                </button>
              ))}
            </div>
            <p className="text-muted text-xs leading-relaxed">{section.explanation}</p>
          </div>
        ))}
      </div>

      {chordsDetail && Object.keys(chordsDetail).length > 0 && (
        <div>
          <h3 className="text-muted font-semibold mb-3">Détail des accords</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Object.entries(chordsDetail).map(([name, detail]) => (
              <ChordCard
                key={name}
                name={name}
                detail={detail}
                active={selectedChord === name}
                onClick={onSelectChord}
              />
            ))}
          </div>
          {selectedChord && chordsDetail[selectedChord] && (
            <div className="mt-4 p-4 bg-accent/10 border border-accent/40 rounded-2xl">
              <p className="text-accent text-sm leading-relaxed">
                <span className="font-bold text-ink">{selectedChord} :</span>{' '}
                {chordsDetail[selectedChord].explanation}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
