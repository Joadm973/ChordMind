import { useState } from 'react'

export default function SearchBar({ onSearch, loading }) {
  const [value, setValue] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch(value)
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 w-full max-w-xl mx-auto">
      <input
        type="text"
        aria-label="Titre du morceau"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Titre du morceau (ex: Für Elise, Let It Be…)"
        className="flex-1 rounded-xl px-4 py-3 bg-surface border border-white/10 text-ink placeholder-muted focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50 text-sm transition-colors"
        disabled={loading}
      />
      <button
        type="submit"
        disabled={loading || !value.trim()}
        className="px-5 py-3 rounded-xl bg-accent disabled:opacity-40 disabled:cursor-not-allowed text-canvas font-semibold text-sm transition-all active:scale-[0.97]"
      >
        {loading ? '…' : 'Analyser'}
      </button>
    </form>
  )
}
