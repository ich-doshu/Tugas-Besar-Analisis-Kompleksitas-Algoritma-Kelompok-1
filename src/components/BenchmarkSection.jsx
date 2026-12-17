import RunningTimeChart from './RunningTimeChart.jsx'
import { fmtInt, fmtMs } from '../utils.js'

function SummaryCards({ iter, rec, unit }) {
  const a = iter?.rows[iter.rows.length - 1], b = rec?.rows[rec.rows.length - 1]
  const ref = a || b
  const where = (r) => (unit === 'karakter' ? `Pada n = ${fmtInt(r.size)} karakter` : `Pada ${fmtInt(r.totalChars)} karakter (${fmtInt(r.size)} ulasan)`)
  return (
    <div className="stats">
      <div className="stat"><span>Running time iteratif</span><b>{a ? `${fmtMs(a.ms)} ms` : '–'}</b><small>{a ? where(a) : 'Belum dijalankan'}</small></div>
      <div className="stat"><span>Running time rekursif</span><b>{b ? `${fmtMs(b.ms)} ms` : '–'}</b><small>{b ? where(b) : 'Belum dijalankan'}</small></div>
      <div className="stat"><span>Perbandingan karakter</span><b>{fmtInt(ref.comparisons)}</b><small>Batas atas O(n·m) ≈ {fmtInt(ref.worstCase)}</small></div>
      <div className="stat"><span>Rasio (rekursif / iteratif)</span><b>{a && b && a.size === b.size ? `${(b.ms / a.ms).toFixed(2)}×` : '–'}</b><small>Total kecocokan ditemukan: {fmtInt(ref.matchCount)}</small></div>
    </div>
  )
}

// Menampilkan hasil running time untuk skenario terpilih (grafik menumpuk hasil iteratif & rekursif).
export default function BenchmarkSection({ bench }) {
  const iter = bench.iteratif, rec = bench.rekursif
  const unit = 'ulasan'
  const sizesAll = [...new Set([...(iter?.rows || []), ...(rec?.rows || [])].map((r) => r.size))].sort((a, b) => a - b)
  const find = (b, size) => b?.rows.find((r) => r.size === size)
  const mismatch = iter && rec && iter.pattern !== rec.pattern

  return (
    <section id="benchmark" className="section">
      <h2><span className="num">4</span> Hasil Running Time</h2>
      {!iter && !rec ? (
        <div className="glass card muted">Belum ada hasil. Atur konfigurasi lalu klik “Jalankan Analisis”.</div>
      ) : (
        <div className="glass card">
          {mismatch && <div className="alert warn">Pattern kedua hasil berbeda (iteratif “{iter.pattern}”, rekursif “{rec.pattern}”). Gunakan pattern dan input size yang sama agar perbandingan adil.</div>}

          <h3>Ringkasan pada ukuran input terbesar</h3>
          <SummaryCards iter={iter} rec={rec} unit={unit} />

          <h3>Grafik running time</h3>
          <RunningTimeChart iter={iter} rec={rec} unit={unit} />

          <h3>Tabel running time</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ukuran input ({unit})</th><th>Total karakter (N)</th><th>Perbandingan karakter</th>
                  <th>Iteratif (ms)</th><th>Rekursif (ms)</th><th>Rekursif / Iteratif</th>
                </tr>
              </thead>
              <tbody>
                {sizesAll.map((size) => {
                  const a = find(iter, size), b = find(rec, size)
                  const ref = a || b
                  return (
                    <tr key={size}>
                      <td>{fmtInt(size)}</td>
                      <td>{fmtInt(ref.totalChars)}</td>
                      <td>{fmtInt(ref.comparisons)}{a && b && a.comparisons !== b.comparisons ? ' ⚠' : ''}</td>
                      <td>{a ? fmtMs(a.ms) : '–'}</td>
                      <td>{b ? fmtMs(b.ms) : '–'}</td>
                      <td>{a && b ? `${(b.ms / a.ms).toFixed(2)}×` : '–'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}
