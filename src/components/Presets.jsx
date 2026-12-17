// Chip saran kata kunci dan preset ukuran input (klik untuk mengisi kolom).
export const SENTIMENT_WORDS = {
  Positif: ['great', 'good', 'love', 'excellent', 'perfect', 'amazing', 'best'],
  Negatif: ['bad', 'poor', 'terrible', 'waste', 'broken', 'disappointed'],
}

export const SIZE_PRESETS = [
  { label: '1 s.d. 10.000', sizes: [1, 10, 20, 50, 100, 500, 1000, 2500, 5000, 10000] },
  { label: '1 s.d. 1.000', sizes: [1, 10, 20, 50, 100, 250, 500, 1000] },
  { label: '1.000 - 10.000', sizes: [1000, 2000, 4000, 6000, 8000, 10000] },
  { label: 'Tunggal (5.000)', sizes: [5000] },
]

export function KeywordChips({ onPick }) {
  return (
    <div className="kw-groups">
      {Object.entries(SENTIMENT_WORDS).map(([label, words]) => (
        <div className="chip-row" key={label}>
          <span className="muted small kw-label">{label}:</span>
          {words.map((k) => (
            <button type="button" key={k} className={`mini-chip ${label === 'Positif' ? 'pos' : 'neg'}`} onClick={() => onPick(k)}>{k}</button>
          ))}
        </div>
      ))}
    </div>
  )
}

export function SizePresets({ onPick }) {
  return (
    <div className="chip-row">
      <span className="muted small">Preset:</span>
      {SIZE_PRESETS.map((p) => (
        <button type="button" key={p.label} className="mini-chip" onClick={() => onPick(p.sizes.join(', '))}>{p.label}</button>
      ))}
    </div>
  )
}
