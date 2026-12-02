import { frequencyOf } from './notes'

const roots = [
  'A2',
  'C3',
  'D#3',
  'F#3',
  'A3',
  'C4',
  'D#4',
  'F#4',
  'A4',
  'C5',
  'F#5'
]
let context
let loading
const buffers = new Map()

export async function preparePiano() {
  const Audio = window.AudioContext || window.webkitAudioContext
  if (!Audio) throw new Error('Audio indisponible')
  context ??= new Audio()
  await context.resume()
  loading ??= Promise.all(
    roots.map(async (key) => {
      if (buffers.has(key)) return
      const response = await fetch('/piano/' + key.replace('#', 's') + '.mp3')
      if (!response.ok) throw new Error('Échantillon indisponible')
      buffers.set(
        key,
        await context.decodeAudioData(await response.arrayBuffer())
      )
    })
  ).catch((error) => {
    loading = null
    throw error
  })
  await loading
}

// Returns immediately so a release during loading also cancels the pending note.
export function startKey(key, velocity = 0.8) {
  let released = false
  let stop
  function attack() {
    const frequency = frequencyOf(key)
    if (!frequency || released) return
    const distance = (root) =>
      Math.abs(Math.log2(frequency / frequencyOf(root)))
    const root = roots.reduce((best, next) =>
      distance(next) < distance(best) ? next : best
    )
    const source = context.createBufferSource()
    const gain = context.createGain()
    source.buffer = buffers.get(root)
    source.playbackRate.value = frequency / frequencyOf(root)
    gain.gain.value = Math.max(0.01, Math.min(1, velocity)) * 0.6
    source.connect(gain).connect(context.destination)
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
    }
    source.start()
    stop = () => {
      gain.gain.setTargetAtTime(0.0001, context.currentTime, 0.045)
      source.stop(context.currentTime + 0.25)
    }
  }
  if (buffers.size === roots.length && context.state === 'running') attack()
  else
    preparePiano()
      .then(attack)
      .catch(() => {})
  return () => {
    if (!released) stop?.()
    released = true
  }
}

export function playKey(key, duration = 600) {
  const release = startKey(key)
  setTimeout(release, duration)
  return release
}

export const speechAvailable =
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  typeof SpeechSynthesisUtterance !== 'undefined'

/** Énonce un texte en français (interrompt la phrase précédente). */
export function speak(text) {
  if (!speechAvailable) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'fr-FR'
  utterance.rate = 1.1
  window.speechSynthesis.speak(utterance)
}

export function stopSpeaking() {
  if (speechAvailable) window.speechSynthesis.cancel()
}
