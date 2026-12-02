import { useState } from 'react'
import { passedDays } from './history'
const stages = [
  [
    'Maîtriser le clavier',
    ['notes', 'chords', 'ear'],
    [
      'Retrouver au moins 16 notes sur 20 au palier choisi.',
      'Construire trois triades demandées sans modèle.'
    ]
  ],
  [
    'Comprendre la tonalité',
    ['scales', 'chords', 'ear'],
    [
      'Construire I, IV et V dans une tonalité connue.',
      'Jouer la progression dans deux positions.',
      'Expliquer pourquoi une note appartient à la gamme.'
    ]
  ],
  [
    'Développer sa fluidité',
    ['rhythm', 'chords'],
    [
      'Tenir huit mesures avec une basse régulière et un rythme différent à droite.',
      'Rejouer sans démonstration, puis sans clic.'
    ]
  ],
  [
    'Jouer librement',
    ['improv', 'ear', 'notebook'],
    [
      'Accompagner quatre accords dans une tonalité choisie.',
      'Improviser deux phrases distinctes.',
      'Composer une variation de huit mesures.'
    ]
  ]
]
import { skills } from './music'
export default function Course({ history, open, save }) {
  const [checked, setChecked] = useState({})
  const [lesson, setLesson] = useState(null)
  const [notice, setNotice] = useState('')
  return (
    <section className="practice-card">
      <h2>Mon parcours</h2>
      <p>
        Chaque étape se valide sur deux journées de pratique. Les exercices
        libres sont toujours accessibles.
      </p>
      {stages.map(([title, activities, criteria], i) => {
        const days = passedDays(history, title),
          allowed = i === 0 || passedDays(history, stages[i - 1][0]) >= 2
        return (
          <div key={title} className="course-step">
            <button
              disabled={!allowed}
              aria-expanded={lesson === i}
              onClick={() => {
                setLesson(i === lesson ? null : i)
                setNotice('')
              }}
            >
              Semaines {i * 3 + 1} à {i * 3 + 3} · {title} ·{' '}
              {allowed ? Math.min(2, days) + '/2 jours' : 'Verrouillé'}
            </button>
            {lesson === i && (
              <>
                <div className="practice-options">
                  {activities.map((s) => (
                    <button key={s} onClick={() => open(s)}>
                      {skills[s] || 'Composer'}
                    </button>
                  ))}
                </div>
                <p>
                  Bilan pratique · coche ce que tu as réussi sans aide
                  aujourd’hui.
                </p>
                {criteria.map((c) => (
                  <label key={c}>
                    <input
                      type="checkbox"
                      checked={!!checked[c]}
                      onChange={(e) =>
                        setChecked((v) => ({ ...v, [c]: e.target.checked }))
                      }
                    />{' '}
                    {c}
                  </label>
                ))}
                <button
                  disabled={!criteria.every((c) => checked[c])}
                  onClick={() => {
                    save('parcours', title, 'Fluide', {
                      assessment: 'autoévaluation'
                    })
                    setNotice('Passage enregistré pour aujourd’hui.')
                    setChecked({})
                  }}
                >
                  Valider mon passage
                </button>
                <p role="status">{notice}</p>
              </>
            )}
          </div>
        )
      })}
    </section>
  )
}
