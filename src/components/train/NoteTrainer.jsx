import { useState } from 'react'
import TrainerSetup from './TrainerSetup'
import TrainerGame from './TrainerGame'
import TrainerResult from './TrainerResult'

const DEFAULT_CONFIG = {
  mode: 'screen', // 'screen' (piano cliquable) | 'keyboard' (clavier de l'ordinateur)
  keys: 'white', // 'white' | 'all'
  seconds: 5, // 5 | 3 | 2
  voice: true // énoncer la lettre (mode clavier)
}

export default function NoteTrainer({onRecord}) {
  const [config, setConfig] = useState(DEFAULT_CONFIG)
  const [phase, setPhase] = useState('setup') // 'setup' | 'playing' | 'result'
  const [results, setResults] = useState([])
  const [runId, setRunId] = useState(0) // change à chaque partie pour repartir de zéro

  const start = () => {
    setRunId((id) => id + 1)
    setPhase('playing')
  }

  if (phase === 'playing') {
    return (
      <TrainerGame
        key={runId}
        config={config}
        onFinish={(finalResults) => {
          finalResults.forEach(r=>onRecord?.(r,config))
          setResults(finalResults)
          setPhase('result')
        }}
        onQuit={() => setPhase('setup')}
      />
    )
  }

  if (phase === 'result') {
    return (
      <TrainerResult
        results={results}
        config={config}
        onReplay={start}
        onSetup={() => setPhase('setup')}
      />
    )
  }

  return <TrainerSetup config={config} onChange={setConfig} onStart={start} />
}
