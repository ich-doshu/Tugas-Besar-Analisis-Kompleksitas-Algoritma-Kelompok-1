import { fmtInt } from '../utils.js'

export default function ComplexitySection({ result }) {
  const m = result ? result.pattern.length : null
  const run = result ? Object.entries(result.runs) : []
  const val = (v) => (result ? fmtInt(v) : '–')

  return (
    <section id="analisis" className="section">
      <h2><span className="num">5</span> Analisis Kompleksitas</h2>

      <div className="glass card">
        <div className="stats">
          <div className="stat"><span>Kompleksitas teoritis</span><b>O(n · m)</b></div>
          <div className="stat"><span>Panjang pattern (m)</span><b>{val(m)}</b></div>
          <div className="stat"><span>Ulasan diperiksa (k)</span><b>{val(result?.checked)}</b></div>
          <div className="stat"><span>Total karakter ulasan (N)</span><b>{val(result?.totalChars)}</b></div>
          {run.map(([name, r]) => (
            <div className="stat" key={name}><span>Perbandingan aktual ({name})</span><b>{fmtInt(r.comparisons)}</b></div>
          ))}
          <div className="stat"><span>Batas atas Σ(nᵢ−m+1)·m</span><b>{val(result?.worstCase)}</b></div>
        </div>
        {!result && <p className="muted small">Angka akan terisi setelah pencarian dijalankan.</p>}
      </div>
    </section>
  )
}
