import { useEffect, useRef, useState } from 'react'
import { ratings } from './music'

export default function ScrollPractice({
  prompts,
  seconds,
  skill,
  save,
  onBack
}) {
  const [index, setIndex] = useState(-1)
  const [rating, setRating] = useState('')
  const start = useRef(0)
  const list = useRef(prompts).current
  const ended = index === list.length
  useEffect(() => {
    if (index < 0 || ended) return
    const timer = setTimeout(() => setIndex((i) => i + 1), seconds * 1000)
    return () => clearTimeout(timer)
  }, [index, ended, seconds])
  const logged = useRef(false)
  useEffect(() => {
    if (!ended || logged.current) return
    logged.current = true
    save(skill, 'Défilement', null, { duration: Date.now() - start.current })
  }, [ended, save, skill])
  return (
    <section className="practice-card">
      <h2>Défilement sur le piano</h2>
      {index < 0 ? (
        <>
          <p>
            {list.length} consignes · {seconds} s chacune. Garde les deux mains
            sur le piano jusqu’au bilan.
          </p>
          <button
            className="primary"
            onClick={() => {
              start.current = Date.now()
              setIndex(0)
            }}
          >
            Démarrer le défilement
          </button>
        </>
      ) : ended ? (
        <>
          <p>{rating || 'Comment s’est passé l’enchaînement ?'}</p>
          {!rating &&
            ratings.map((r) => (
              <button
                key={r}
                onClick={() => {
                  save(skill, 'Défilement', r, { assessment: 'autoévaluation' })
                  setRating(r)
                }}
              >
                {r}
              </button>
            ))}
        </>
      ) : (
        <>
          <small>
            {index + 1} / {list.length}
          </small>
          <h2>{list[index]}</h2>
          <p>{list[index + 1] && 'Ensuite · ' + list[index + 1]}</p>
        </>
      )}
      <button onClick={onBack}>Revenir à l’exercice</button>
    </section>
  )
}
