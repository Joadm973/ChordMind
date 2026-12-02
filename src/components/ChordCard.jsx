export default function ChordCard({ name, detail, active, onClick }) {
  return (
    <button
      onClick={() => onClick(name)}
      className={`text-left p-3 rounded-xl border transition-all active:scale-[0.98] ${
        active
          ? 'border-accent/60 bg-accent/10'
          : 'border-white/5 bg-surface hover:border-white/15'
      }`}
    >
      <div className="font-bold text-ink text-base">{name}</div>
      <div className="text-xs text-accent mt-0.5">{detail.notes.join(' – ')}</div>
      <div className="text-xs text-muted mt-1">{detail.role}</div>
    </button>
  )
}
