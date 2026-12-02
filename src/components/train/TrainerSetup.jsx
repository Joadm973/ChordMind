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
      <h3 className="text-sm font-semibold text-slate-300">{title}</h3>
      {children}
    </div>
  )
}

function optionClass(selected) {
  return `rounded-xl border px-4 py-3 text-left transition-all active:scale-[0.98] ${
    selected
      ? 'border-indigo-400/60 bg-gradient-to-br from-indigo-950/70 to-indigo-900/30 shadow-lg shadow-indigo-950/30'
      : 'border-white/5 bg-slate-900/50 hover:border-white/15'
  }`
}

export default function TrainerSetup({ config, onChange, onStart }) {
  const set = (patch) => onChange({ ...config, ...patch })

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-2xl font-display font-bold text-white mb-1 tracking-tight">
          Reconnaître les notes
        </h2>
        <p className="text-slate-400 text-sm">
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
              <span className="font-display font-bold text-white">
                {mode.icon} {mode.title}
              </span>
              <span className="block text-xs text-slate-400 mt-1 leading-relaxed">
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
              <span className="font-display font-bold text-white">{set_.label}</span>
              <span className="block text-xs text-slate-400 mt-0.5">{set_.detail}</span>
            </button>
          ))}
        </div>
        {config.mode === 'keyboard' && config.keys === 'all' && (
          <p className="text-xs text-amber-300/90">
            Pour une note dièse (♯), maintiens <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-white/10 font-mono">Maj</kbd> en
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
              <span className="font-display font-bold text-white text-lg">{seconds} s</span>
            </button>
          ))}
        </div>
      </Group>

      {config.mode === 'keyboard' && speechAvailable && (
        <label className="flex items-center gap-3 text-sm text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={config.voice}
            onChange={(e) => set({ voice: e.target.checked })}
            className="h-4 w-4 accent-indigo-500"
          />
          🔊 Énoncer la lettre à voix haute
        </label>
      )}

      <button
        type="button"
        onClick={onStart}
        className="w-full py-3.5 bg-gradient-to-br from-indigo-500 to-indigo-700 hover:from-indigo-400 hover:to-indigo-600 text-white rounded-xl font-display font-bold text-lg shadow-lg shadow-indigo-950/50 transition-all active:scale-[0.98]"
      >
        Commencer
      </button>
    </div>
  )
}
