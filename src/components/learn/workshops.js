const chords = [
  { chord: 'C', bass: 'C3', right: ['C4', 'E4', 'G4'] },
  { chord: 'G', bass: 'G3', right: ['B3', 'D4', 'G4'] },
  { chord: 'Am', bass: 'A3', right: ['C4', 'E4', 'A4'] },
  { chord: 'F', bass: 'F3', right: ['C4', 'F4', 'A4'] }
]

const row = ({ chord, bass, right }, pattern) => {
  if (pattern === 'right') return { chord, cues: [{ beat: 1, hand: 'Main droite', notes: right }] }
  if (pattern === 'together') return {
    chord, cues: [{ beat: 1, hand: 'Deux mains', notes: [bass, ...right] }]
  }
  return { chord, cues: [
    { beat: 1, hand: 'Main gauche', notes: [bass] },
    { beat: 3, hand: 'Main droite', notes: right }
  ] }
}

export const WORKSHOPS = [
  {
    id: 'connect-chords', title: 'Enchaîner des accords', icon: 'chords',
    summary: 'Garde une touche en commun entre C et G.',
    description: 'Dans un renversement, les notes de l’accord restent les mêmes, mais une autre devient la plus grave. Passe de C à G sans faire un grand saut : G4 reste sous le même doigt.',
    stages: [{
      label: 'C → G → C',
      tip: 'Main droite seule. Sur ton piano, garde le petit doigt sur G4 et déplace les deux autres doigts vers les touches voisines.',
      bars: [chords[0], chords[1], chords[0]].map(chord => row(chord, 'right'))
    }]
  },
  {
    id: 'two-hands', title: 'Jouer à deux mains', icon: 'train',
    summary: 'Ajoute une basse à C–G–Am–F.',
    description: 'Sur C–G–Am–F, la main gauche joue une seule note, la basse. La droite joue les trois notes de l’accord. Compte « 1, 2, 3, 4 » pour chaque accord.',
    stages: [
      {
        label: 'Une main après l’autre',
        tip: 'Joue la basse sur 1, puis l’accord sur 3. Compte 2 et 4 sans ajouter de note.',
        bars: chords.map(chord => row(chord, 'alternate'))
      },
      {
        label: 'Les deux ensemble',
        tip: 'Pose la basse et les trois notes de l’accord ensemble sur 1. Laisse sonner en comptant 2, 3, 4.',
        bars: chords.map(chord => row(chord, 'together'))
      }
    ]
  },
  {
    id: 'three-notes', title: 'Improviser avec trois notes', icon: 'improv',
    summary: 'Invente une mélodie avec C, E et G.',
    description: 'Une mélodie peut commencer avec trois notes. La boucle joue C puis Am pendant que tu inventes la suite à la main droite.',
    stages: [{
      label: 'Trois notes sur la boucle', tip: 'Essaie C4, E4, G4 sur C, puis C4, E4 sur Am. Laisse un temps de silence. Au tour suivant, change le rythme ou répète une note.',
      melody: ['C4', 'E4', 'G4'],
      bars: [chords[0], chords[2]].map(({ chord, bass }, i) => ({
        chord,
        backing: i === 0 ? [bass, 'E3', 'G3'] : ['A2', 'C3', 'E3'],
        cues: (i === 0 ? ['C4', 'E4', 'G4'] : ['E4', 'C4']).map((note, j) => ({
          beat: [1, 2, 4][j], hand: 'Main droite', notes: [note]
        }))
      }))
    }]
  }
]

// All cue positions are in four-beat measures. The example and backing use the same tempo.
export const BEAT_MS = 850
export function workshopEvents(bars, backingOnly = false) {
  return bars.flatMap((bar, i) => {
    const start = i * 4
    return [
      ...(bar.backing ? [{ at: start, length: 3.8, notes: bar.backing, velocity: 0.48 }] : []),
      ...(backingOnly ? [] : bar.cues.map(({ beat, notes }) => ({
        at: start + beat - 1,
        length: bar.backing ? 0.68 : bar.cues.length > 1 ? 1.65 : 3.75,
        notes,
        velocity: 0.76
      })))
    ]
  })
}
