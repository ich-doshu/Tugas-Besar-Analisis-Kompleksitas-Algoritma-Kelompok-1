import { useEffect, useState } from 'react'
import { fmtInt } from '../utils.js'

const PAGE = 20

function formatRating(r) {
  const v = parseFloat(r)
  return Number.isFinite(v) ? `${v.toFixed(1)} ★` : '-'
}

export default function ResultsSection({ result }) {
  const [page, setPage] = useState(0)
  useEffect(() => setPage(0), [result])

  if (!result) {
    return (
      <section id="hasil" className="section">
        <h2><span className="num">3</span> Hasil Deteksi Kata</h2>
        <div className="glass card muted">Belum ada hasil. Unggah dataset lalu jalankan deteksi kata sentimen.</div>
      </section>
    )
  }

  const { matches, matchCount, occurrences, pattern, checked } = result
  const pages = Math.max(1, Math.ceil(matches.length / PAGE))
  const slice = matches.slice(page * PAGE, page * PAGE + PAGE)

  return (
    <section id="hasil" className="section">
      <h2><span className="num">3</span> Hasil Deteksi Kata</h2>
      <div className="glass card">
        <div className="stats">
          <div className="stat"><span>Pattern</span><b>“{pattern}”</b></div>
          <div className="stat"><span>Ulasan diperiksa</span><b>{fmtInt(checked)}</b></div>
          <div className="stat"><span>Ulasan mengandung kata</span><b>{fmtInt(matchCount)}</b></div>
          <div className="stat"><span>Total kemunculan kata</span><b>{fmtInt(occurrences)}</b></div>
        </div>

        {matchCount === 0 ? (
          <div className="alert warn">Kata “{pattern}” tidak ditemukan pada {fmtInt(checked)} ulasan pertama.</div>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>No</th><th>Teks ulasan</th><th>ASIN</th><th>Rating</th><th>Posisi kecocokan</th></tr>
                </thead>
                <tbody>
                  {slice.map((m, k) => (
                    <tr key={m.i}>
                      <td>{page * PAGE + k + 1}</td>
                      <td className="title-cell">{m.snippet.pre}<mark>{m.snippet.hit}</mark>{m.snippet.post}</td>
                      <td className="mono">{m.asin || '-'}</td>
                      <td>{formatRating(m.rating)}</td>
                      <td className="mono">{m.positions.join(', ')}{m.more ? ', …' : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pager">
              <button className="btn small" disabled={page === 0} onClick={() => setPage(page - 1)}>‹ Sebelumnya</button>
              <span>Halaman {page + 1} / {pages}</span>
              <button className="btn small" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Berikutnya ›</button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
