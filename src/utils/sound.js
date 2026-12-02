import { frequencyOf } from './notes'

let audioContext = null

/** Joue une note courte (ex. "C#4"). Silencieux si l'audio n'est pas disponible. */
export function playKey(key) {
  const frequency = frequencyOf(key)
  if (!frequency) return

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    audioContext ??= new AudioCtx()
    if (audioContext.state === 'suspended') audioContext.resume()

    const now = audioContext.currentTime
    const oscillator = audioContext.createOscillator()
    const gain = audioContext.createGain()

    oscillator.type = 'triangle'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.3, now + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8)

    oscillator.connect(gain).connect(audioContext.destination)
    oscillator.start(now)
    oscillator.stop(now + 0.85)
  } catch {
    // Pas de son : sans conséquence pour l'exercice
  }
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
