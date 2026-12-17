import { useState } from 'react'
import { Play, RotateCcw, Loader2 } from 'lucide-react'
import { KeywordChips, SizePresets, SIZE_PRESETS } from './Presets.jsx'
import { fmtInt } from '../utils.js'

export default function ConfigSection({ ready, totalRows, busy, progress, error, onRun, onReset }) {
  const [mode, setMode] = useState('iteratif')
  const [pattern, setPattern] = useState('')
  const [sizesText, setSizesText] = useState(SIZE_PRESETS[0].sizes.join(', '))
  const [localError, setLocalError] = useState('')

  const run = (e) => {
    e.preventDefault()
    if (!ready) return setLocalError('Dataset belum siap, tunggu hingga selesai dimuat.')
    if (pattern.trim() === '') return setLocalError('Pattern tidak boleh kosong.')
    const nums = sizesText.split(/[\s,;]+/).filter(Boolean).map((x) => parseInt(x, 10))
    if (nums.length === 0 || nums.some((n) => !Number.isFinite(n) || n < 1)) return setLocalError('Daftar input size harus bilangan bulat ≥ 1, dipisah koma.')
    const sizes = [...new Set(nums.map((n) => Math.min(n, totalRows)))].sort((a, b) => a - b)
    setLocalError('')
    onRun({ pattern, mode, sizes })
  }

  const msg = localError || error

  return (
    <section id="config" className="section">
      <h2><span className="num">2</span> Konfigurasi Algoritma &amp; Input Size</h2>
      <form className="glass card" onSubmit={run}>
        <div className="field">
          <span>Pilihan algoritma</span>
          <div className="segmented">
            {[['iteratif', 'Iteratif'], ['rekursif', 'Rekursif']].map(([v, label]) => (
              <button type="button" key={v} className={mode === v ? 'active' : ''} onClick={() => setMode(v)}>{label}</button>
            ))}
          </div>
        </div>

        <label className="field">
          <span>Kata sentimen / pattern (m = {pattern.length})</span>
          <input type="text" value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder='contoh: "great"' />
        </label>
        <KeywordChips onPick={setPattern} />

        <label className="field" style={{ marginTop: 16 }}>
          <span>Daftar input size, jumlah ulasan (pisahkan dengan koma, atau isi 1 angka){totalRows ? ` — maks ${fmtInt(totalRows)}` : ''}</span>
          <input type="text" className="mono-input" value={sizesText} onChange={(e) => setSizesText(e.target.value)} placeholder="Contoh: 1, 10, 20, 50, 100, 500, 1000, 2500, 5000, 10000" />
        </label>
        <SizePresets onPick={setSizesText} />

        {msg && <div className="alert err">{msg}</div>}

        <div className="actions" style={{ marginTop: 20 }}>
          <button className="btn primary" type="submit" disabled={busy}>
            {busy
              ? <><Loader2 size={18} className="spin" /> {progress?.done ? `Mengukur ${progress.done}/${progress.total}…` : 'Menganalisis…'}</>
              : <><Play size={18} /> Jalankan Analisis &amp; Pencocokan</>}
          </button>
          <button className="btn" type="button" onClick={onReset} disabled={busy}><RotateCcw size={18} /> Reset Hasil</button>
        </div>
      </form>
    </section>
  )
}
