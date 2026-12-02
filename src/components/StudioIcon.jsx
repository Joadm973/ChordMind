const paths = {
  train: 'M3 5h18v14H3z M9 5v8H7V5m8 0v8h2V5M9 13v6m6-6v6',
  learn:
    'M12 6C9 4 5 4 2.5 5.5V19c3-1.6 6.5-1.4 9.5.6 3-2 6.5-2.2 9.5-.6V5.5C19 4 15 4 12 6zm0 0v13',
  analyze: 'M4 10v4m4-8v12m4-15v18m4-14v10m4-8v6',
  notes:
    'M9 17V6l10-2v11M9 9l10-2 M9 17c0 3-6 4-6 1s6-4 6-1zm10-2c0 3-6 4-6 1s6-4 6-1z',
  chords: 'M3 5h18v14H3z M8 5v9m4-9v14m4-14v9',
  scales: 'M3 18h4v-4h5v-4h5V6h4',
  rhythm: 'M8 20h9l-3-16h-3L6 20h2zm4-6 7-7',
  improv: 'M2 14c4 0 3-8 7-8s1 13 5 13 3-9 8-9',
  ear: 'M5 11a7 7 0 1 1 12 5c-2 2-2 5-5 5-2 0-3-1-3-3m0-7a3 3 0 1 1 5 2',
  play: 'm8 5 11 7-11 7z',
  back: 'm14 5-7 7 7 7',
  next: 'm9 6 6 6-6 6',
  clock: 'M12 3a9 9 0 1 0 .01 0M12 7v5l3 2',
  sliders: 'M3 7h7m4 0h7M3 17h11m4 0h3M10 4v6m4 4v6'
}
export default function StudioIcon({ name, size = 22 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === 'play' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
