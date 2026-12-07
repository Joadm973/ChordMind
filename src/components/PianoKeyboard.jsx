import { WHITE_KEYS, BLACK_KEYS, pitchOf } from '../utils/notes'

const EXTENDED_WHITE_KEYS = [...WHITE_KEYS, ...WHITE_KEYS.slice(0, 7).map(key => pitchOf(key) + '5')]
const EXTENDED_BLACK_KEYS = [
  ...BLACK_KEYS,
  ...BLACK_KEYS.slice(0, 5).map(({leftWhite, note}) => ({ leftWhite: leftWhite + 14, note: pitchOf(note) + '5' }))
]

// Enharmonic equivalents → canonical sharp form
const ENHARMONIC = {
  'Db':'C#','Eb':'D#','Fb':'E','Gb':'F#',
  'Ab':'G#','Bb':'A#','Cb':'B',
  'C#':'C#','D#':'D#','F#':'F#','G#':'G#','A#':'A#'
}

// French solfège → English
const SOLFEGE = {
  'do':'C','ré':'D','re':'D','mi':'E','fa':'F',
  'sol':'G','la':'A','si':'B','ti':'B'
}

/** Normalize any note string to canonical form (e.g. "Bb4" → "A#4", "la" → "A") */
function normalizeNote(raw) {
  const s = raw.trim()

  // Try solfège (case-insensitive, with optional accidental + optional octave)
  const solfMatch = s.match(/^(do|ré|re|mi|fa|sol|la|si|ti)([b#]?)(\d?)$/i)
  if (solfMatch) {
    const base  = SOLFEGE[solfMatch[1].toLowerCase()]
    const acc   = solfMatch[2]
    const oct   = solfMatch[3]
    const pitch = acc ? (ENHARMONIC[base + acc] ?? base + acc) : base
    return oct ? `${pitch}${oct}` : pitch
  }

  // Standard letter notation: C, C#3, Bb4, etc.
  const match = s.match(/^([A-Ga-g][b#]?)(\d?)$/)
  if (!match) return s
  const [, rawPitch, octave] = match
  const pitch = rawPitch.charAt(0).toUpperCase() + rawPitch.slice(1)
  const canonical = ENHARMONIC[pitch] ?? pitch
  return octave ? `${canonical}${octave}` : canonical
}

/** Build the set of keyboard key names that belong to the active chord */
function buildActiveSet(chordDetail, whites, blacks) {
  if (!chordDetail) return new Set()
  const notes = chordDetail.notes ?? []
  const result = new Set()

  notes.forEach((raw) => {
    const norm = normalizeNote(raw)
    const hasOctave = /\d$/.test(norm)

    if (hasOctave) {
      // Exact match: only add if key exists in our range
      if (whites.includes(norm) || blacks.some(k => k.note === norm)) {
        result.add(norm)
      }
    } else {
      // No octave: match all keys whose letter part equals norm exactly
      whites.forEach(k => { if (pitchOf(k) === norm) result.add(k) })
      blacks.forEach(k => { if (pitchOf(k.note) === norm) result.add(k.note) })
    }
  })

  return result
}

const WHITE_W  = 36
const WHITE_H  = 120
const BLACK_W  = 22
const BLACK_H  = 74

// Couleurs des retours visuels (mode entraînement)
const STATE_FILL = { correct: '#8cd4ae', wrong: '#ffb680' }

/**
 * Clavier 2 octaves (C3–B4).
 *
 * Affichage : `activeChordDetail` / `changedNote` colorent les touches d'un accord.
 * Interaction (optionnelle) :
 *  - `onKeyPress(note)` rend les touches cliquables (ex. "C#3")
 *  - `keyStates` colore des touches : { "C3": "correct" | "wrong" }
 *  - `hideLabels` masque les noms de notes (sauf sur les touches ayant un état)
 *  - `octave` affiche une octave ; `firstOctave` et `lastOctave` définissent la plage sinon
 *  - `maxWidth` largeur maximale en px
 */
export default function PianoKeyboard({
  activeChordDetail,
  changedNote,
  onKeyPress,
  onKeyRelease,
  keyStates = {},
  hideLabels = false,
  octave,
  firstOctave = 3,
  lastOctave = 4,
  maxWidth
}) {
  const inRange = note => {
    const number = Number(note.at(-1))
    return number >= (octave ?? firstOctave) && number <= (octave ?? lastOctave)
  }
  const whites = EXTENDED_WHITE_KEYS.filter(inRange)
  const blacks = EXTENDED_BLACK_KEYS.filter(key => inRange(key.note))
  const firstWhite = EXTENDED_WHITE_KEYS.indexOf(whites[0])
  const totalWidth = whites.length * WHITE_W
  const active = buildActiveSet(activeChordDetail, whites, blacks)
  const changed = changedNote ? buildActiveSet({ notes: [changedNote] }, whites, blacks) : new Set()
  const interactive = typeof onKeyPress === 'function'

  const keyProps = (note) => ({
    'data-key': note,
    ...(interactive && {
      onPointerDown: (e) => {
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        onKeyPress(note)
      },
      onLostPointerCapture: () => onKeyRelease?.(note),
      role: 'button', tabIndex: 0, 'aria-label': note,
      onKeyDown: e => { if (['Enter', ' '].includes(e.key)) { e.preventDefault(); if (!e.repeat) onKeyPress(note) } },
      onKeyUp: e => { if (['Enter', ' '].includes(e.key)) onKeyRelease?.(note) },
      style: { cursor: 'pointer', touchAction: 'none' }
    })
  })

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${totalWidth} ${WHITE_H}`}
        className="mx-auto block w-full h-auto select-none"
        // Hauteur limitée à la moitié de l'écran : en paysage, le clavier reste entier
        style={{ maxWidth: maxWidth ?? totalWidth * 2, maxHeight: '52vh' }}
      >
        {/* White keys */}
        {whites.map((note, i) => {
          const state = keyStates[note]
          const isChanged = changed.has(note)
          const isActive = active.has(note) || isChanged
          const showLabel = hideLabels
            ? Boolean(state)
            : pitchOf(note) === 'C' || isActive || Boolean(state)
          return (
            <g key={note} {...keyProps(note)}>
              <rect
                x={i * WHITE_W}
                y={0}
                width={WHITE_W - 1}
                height={WHITE_H}
                rx={3}
                fill={STATE_FILL[state] ?? (isChanged ? '#ffb680' : isActive ? '#ff927d' : '#f5f1e9')}
                stroke="#655f59"
                strokeWidth={1}
              />
              {showLabel && (
                <text
                  x={i * WHITE_W + WHITE_W / 2}
                  y={WHITE_H - 8}
                  textAnchor="middle"
                  fontSize={9}
                  fill={isActive || state ? '#141516' : '#655f59'}
                  fontFamily="monospace"
                  style={{ pointerEvents: 'none', userSelect: 'none' }}
                >
                  {note}
                </text>
              )}
            </g>
          )
        })}

        {/* Black keys (rendered on top) */}
        {blacks.map(({ leftWhite, note }) => {
          const state = keyStates[note]
          const isChanged = changed.has(note)
          const isActive = active.has(note) || isChanged
          const x = (leftWhite - firstWhite) * WHITE_W + WHITE_W - BLACK_W / 2
          const showLabel = hideLabels ? Boolean(state) : isActive || Boolean(state)
          return (
            <g key={note} {...keyProps(note)}>
              <rect
                x={x}
                y={0}
                width={BLACK_W}
                height={BLACK_H}
                rx={3}
                fill={STATE_FILL[state] ?? (isChanged ? '#ffb680' : isActive ? '#ff927d' : '#232425')}
                stroke="#141516"
                strokeWidth={1}
              />
              {showLabel && (
                <text
                  x={x + BLACK_W / 2}
                  y={BLACK_H - 6}
                  textAnchor="middle"
                  fontSize={7}
                  fill={isActive || state ? "#141516" : "#f5f1e9"}
                  fontFamily="monospace"
                  style={{ pointerEvents: 'none', userSelect: 'none' }}
                >
                  {note}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
