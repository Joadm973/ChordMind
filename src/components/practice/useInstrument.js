import { useCallback, useEffect, useRef, useState } from 'react'
import { startKey } from '../../utils/sound'
import { keyName } from './music'

export function useInstrument(onAttack, onRelease) {
  const [mode, setMode] = useState('screen')
  const [monitor, setMonitor] = useState(false)
  const [inputs, setInputs] = useState([])
  const [portId, setPortId] = useState('')
  const [message, setMessage] = useState('')
  const [pressed, setPressed] = useState([])
  const voices = useRef(new Map())
  const access = useRef(null)
  const generation = useRef(0)
  const latest = useRef()
  function release(n) {
    if (voices.current.has(n)) onRelease(n)
    voices.current.get(n)?.()
    voices.current.delete(n)
    setPressed([...voices.current.keys()])
  }
  const stop = useCallback(() => {
    voices.current.forEach((end) => end())
    voices.current.clear()
    setPressed([])
  }, [])
  function attack(n, velocity = 0.8) {
    voices.current.get(n)?.()
    const sound = mode !== 'midi' || monitor
    voices.current.set(n, sound ? startKey(keyName(n), velocity) : () => {})
    setPressed([...voices.current.keys()])
    onAttack(n)
  }
  latest.current = { attack, release }
  function select(next) {
    generation.current++
    stop()
    setMessage('')
    setMode(next)
  }
  async function connect() {
    const token = ++generation.current
    try {
      const device = await navigator.requestMIDIAccess()
      if (token !== generation.current) return
      const available = [...device.inputs.values()].filter(
        (p) => p.state === 'connected'
      )
      if (!available.length) throw Error()
      access.current = device
      setInputs(available)
      setPortId(available[0].id)
      select('midi')
    } catch {
      if (token !== generation.current) return
      select('physical')
      setMessage('Entrée MIDI indisponible. Tu peux continuer sur ton piano.')
    }
  }
  useEffect(() => {
    if (mode !== 'midi') return
    const device = access.current
    const port = device.inputs.get(portId)
    function receive({ data: [status, n, v] }) {
      const type = status >> 4
      if (type === 9 && v) latest.current.attack(n, v / 127)
      else if (type === 8 || type === 9) latest.current.release(n)
    }
    function refresh() {
      const list = [...device.inputs.values()].filter(
        (p) => p.state === 'connected'
      )
      setInputs(list)
      if (!list.some((p) => p.id === portId)) {
        select('physical')
        setMessage(
          'Clavier déconnecté. La séance continue en mode piano physique.'
        )
      }
    }
    port?.addEventListener('midimessage', receive)
    device.addEventListener('statechange', refresh)
    return () => {
      port?.removeEventListener('midimessage', receive)
      device.removeEventListener('statechange', refresh)
      stop()
    }
  }, [mode, portId])
  useEffect(
    () => () => {
      generation.current++
      voices.current.forEach((end) => end())
    },
    []
  )
  return {
    mode,
    select,
    connect,
    inputs,
    portId,
    setPortId,
    monitor,
    setMonitor,
    pressed,
    attack,
    release,
    stop,
    message
  }
}
