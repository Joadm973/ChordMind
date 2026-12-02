import { diatonic } from './music'

const naturals = [0, 2, 4, 5, 7, 9, 11]
const accidentals = [
  [1, 1],
  [3, 2],
  [6, 4],
  [8, 5],
  [10, 6]
]

export default function SessionScore({ plan }) {
  return (
    <ol className="session-score" aria-label="Progression de la séance">
      {plan.progression.map((degree, i) => {
        const chord = diatonic(plan.key, degree)
        const active = new Set(chord.notes.map((n) => n % 12))
        return (
          <li key={i}>
            <span>{chord.name}</span>
            <div className="score-keys" aria-hidden="true">
              {naturals.map((n) => (
                <i key={n} className={active.has(n) ? 'marked' : ''} />
              ))}
              {accidentals.map(([n, position]) => (
                <i
                  key={n}
                  className={'black' + (active.has(n) ? ' marked' : '')}
                  style={{ left: (position * 100) / 7 + '%' }}
                />
              ))}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
