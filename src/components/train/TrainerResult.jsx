import { ALL_PITCHES, letterLabel, solfegeLabel } from '../../utils/notes'

const MODE_LABEL = { screen: 'Clavier à l’écran', keyboard: 'Clavier de l’ordinateur' }
const KEYS_LABEL = { white: 'Touches blanches', all: 'Toutes les touches' }

function verdict(score, total) {
  const ratio = score / total
  if (ratio === 1) return 'Parfait, aucune erreur ! 🎉'
  if (ratio >= 0.8) return 'Très bien joué !'
  if (ratio >= 0.5) return 'Pas mal, continue comme ça !'
  return 'Encore un peu d’entraînement et ça viendra.'
}

function Stat({ label, value, tone = 'text-ink' }) {
  return (
    <div className="bg-surface border border-white/5 rounded-xl p-3 text-center">
      <p className={`font-display font-bold text-xl ${tone}`}>{value}</p>
      <p className="text-xs text-muted mt-0.5">{label}</p>
    </div>
  )
}

export default function TrainerResult({ results, config, onReplay, onSetup }) {
  const total = results.length
  const correct = results.filter((r) => r.correct)
  const timeouts = results.filter((r) => r.timedOut).length
  const wrong = total - correct.length - timeouts
  const averageSeconds = correct.length
    ? (correct.reduce((sum, r) => sum + r.ms, 0) / correct.length / 1000).toFixed(1)
    : null

  // Notes à revoir, dans l'ordre du clavier
  const missed = ALL_PITCHES.filter((pitch) =>
    results.some((r) => r.target === pitch && !r.correct)
  )

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-accent/30 rounded-2xl p-6 text-center">
        <p className="text-xs uppercase tracking-widest text-accent">Ton score</p>
        <p data-testid="score" className="font-display font-extrabold text-6xl text-ink mt-2">
          {correct.length}
          <span className="text-3xl text-muted"> / {total}</span>
        </p>
        <p className="text-muted mt-3">{verdict(correct.length, total)}</p>
        <p className="text-xs text-muted mt-2">
          {MODE_LABEL[config.mode]} · {KEYS_LABEL[config.keys]} · {config.seconds} s par note
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Stat label="Bonnes réponses" value={correct.length} tone="text-success" />
        <Stat label="Erreurs" value={wrong} tone="text-difficulty" />
        <Stat label="Temps écoulé" value={timeouts} tone="text-difficulty" />
        <Stat label="Temps moyen" value={averageSeconds ? `${averageSeconds} s` : '–'} />
      </div>

      {missed.length > 0 && (
        <div className="bg-surface border border-white/5 rounded-2xl p-4">
          <h3 className="text-sm font-semibold text-muted mb-3">Notes à revoir</h3>
          <div className="flex flex-wrap gap-2">
            {missed.map((pitch) => (
              <span
                key={pitch}
                className="px-3 py-1.5 rounded-lg bg-difficulty/10 border border-difficulty/40 text-sm text-difficulty"
              >
                <b className="font-display">{letterLabel(pitch)}</b>
                <span className="text-difficulty/70"> · {solfegeLabel(pitch)}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={onReplay}
          className="py-3 bg-accent text-canvas rounded-xl font-semibold transition-all active:scale-[0.98]"
        >
          Rejouer
        </button>
        <button
          type="button"
          onClick={onSetup}
          className="py-3 bg-surface border border-white/10 hover:border-white/20 text-muted rounded-xl font-semibold transition-all active:scale-[0.98]"
        >
          Changer les réglages
        </button>
      </div>
    </div>
  )
}
