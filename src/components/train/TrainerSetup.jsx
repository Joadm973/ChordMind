import { speechAvailable } from '../../utils/sound'
import { QUESTION_COUNT } from './TrainerGame'

const MODES = [
  {
    id: 'screen',
    icon: '🎹',
    title: 'Clavier à l’écran',
    description: 'Une note s’affiche : clique la bonne touche sur le piano.'
  },
  {
    id: 'keyboard',
    icon: '⌨️',
    title: 'Clavier de l’ordinateur',
    description: 'La lettre est énoncée : appuie sur la même touche de ton vrai clavier.'
  }
]

const KEY_SETS = [
  { id: 'white', label: 'Touches blanches', detail: '7 notes' },
  { id: 'all', label: 'Toutes les touches', detail: '12 notes' }
]

const DURATIONS = [5, 3, 2, 1.5]

function Group({ title, children }) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-muted">{title}</h3>
      {children}
    </div>
  )
}

function optionClass(selected) {
  return `rounded-xl border px-4 py-3 text-left transition-all active:scale-[0.98] ${
    selected
      ? 'border-accent/60 bg-surface'
      : 'border-white/5 bg-surface hover:border-white/15'
  }`
}

export default function TrainerSetup({ config, onChange, onStart }) {
  const set = (patch) => onChange({ ...config, ...patch })

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-2xl font-display font-bold text-ink mb-1 tracking-tight">
          Reconnaître les notes
        </h2>
        <p className="text-muted text-sm">
          {QUESTION_COUNT} notes au hasard, chacune avec un temps limité. Ton score s’affiche à la fin.
        </p>
      </div>

      <Group title="Mode de jeu">
        <div className="grid gap-3 sm:grid-cols-2">
          {MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              aria-pressed={config.mode === mode.id}
              onClick={() => set({ mode: mode.id })}
              className={optionClass(config.mode === mode.id)}
            >
              <span className="font-display font-bold text-ink">
                {mode.icon} {mode.title}
              </span>
              <span className="block text-xs text-muted mt-1 leading-relaxed">
                {mode.description}
              </span>
            </button>
          ))}
        </div>
      </Group>

      <Group title="Notes à reconnaître">
        <div className="grid gap-3 sm:grid-cols-2">
          {KEY_SETS.map((set_) => (
            <button
              key={set_.id}
              type="button"
              aria-pressed={config.keys === set_.id}
              onClick={() => set({ keys: set_.id })}
              className={optionClass(config.keys === set_.id)}
            >
              <span className="font-display font-bold text-ink">{set_.label}</span>
              <span className="block text-xs text-muted mt-0.5">{set_.detail}</span>
            </button>
          ))}
        </div>
        {config.mode === 'keyboard' && config.keys === 'all' && (
          <p className="text-xs text-difficulty/90">
            Pour une note dièse (♯), maintiens <kbd className="px-1.5 py-0.5 rounded bg-raised border border-white/10 font-mono">Maj</kbd> en
            appuyant sur la lettre.
          </p>
        )}
      </Group>

      <Group title="Temps par note">
        <div className="grid grid-cols-3 gap-3">
          {DURATIONS.map((seconds) => (
            <button
              key={seconds}
              type="button"
              aria-pressed={config.seconds === seconds}
              onClick={() => set({ seconds })}
              className={`${optionClass(config.seconds === seconds)} text-center`}
            >
              <span className="font-display font-bold text-ink text-lg">{seconds} s</span>
            </button>
          ))}
        </div>
      </Group>

      {config.mode === 'keyboard' && speechAvailable && (
        <label className="flex items-center gap-3 text-sm text-muted cursor-pointer">
          <input
            type="checkbox"
            checked={config.voice}
            onChange={(e) => set({ voice: e.target.checked })}
            className="h-4 w-4 accent-accent"
          />
          🔊 Énoncer la lettre à voix haute
        </label>
      )}

      <button
        type="button"
        onClick={onStart}
        className="w-full py-3.5 bg-accent text-canvas rounded-xl font-display font-bold text-lg transition-all active:scale-[0.98]"
      >
        Commencer
      </button>
    </div>
  )
}
