import { useState } from 'react'
import { fmtInt, fmtMs } from '../utils.js'

const W = 720, H = 340
const M = { l: 62, r: 20, t: 20, b: 56 }
const compact = new Intl.NumberFormat('en', { notation: 'compact' })

// Grafik garis SVG statis. `iter` dan `rec` = { pattern, rows } atau null. Penjelasan lewat tooltip hover.
export default function RunningTimeChart({ iter, rec, unit = 'ulasan' }) {
  const chars = unit === 'karakter'
  const [hover, setHover] = useState(null)
  const [showRef, setShowRef] = useState(true)
  const series = [
    iter && { key: 'it', name: 'Iteratif', data: iter },
    rec && { key: 'rec', name: 'Rekursif', data: rec },
  ].filter(Boolean)

  const sizes = [...new Set(series.flatMap((s) => s.data.rows.map((r) => r.size)))].sort((a, b) => a - b)
  const pick = (d, size) => d?.rows.find((r) => r.size === size)

  // Kurva referensi teoritis O(n·m): sebanding dengan batas atas Σ(nᵢ−m+1)·m,
  // diskalakan agar melewati titik terakhir dari seri yang paling lambat.
  const lastSize = sizes[sizes.length - 1]
  const lastPts = series.map((s) => pick(s.data, lastSize)).filter(Boolean)
  const anchor = lastPts.length ? lastPts.reduce((p, c) => (c.ms > p.ms ? c : p)) : null
  const k = anchor && anchor.worstCase ? anchor.ms / anchor.worstCase : 0
  const refRows = sizes.map((size) => {
    const r = pick(iter, size) || pick(rec, size)
    return { size, ms: k * r.worstCase }
  })
  const drawRef = showRef && k > 0 && sizes.length > 1

  const lx = (size) => Math.log10(Math.max(1, size))
  const iw = W - M.l - M.r, ih = H - M.t - M.b
  const xMin = lx(sizes[0]), xMax = lx(lastSize)
  const yMax = Math.max(...series.flatMap((s) => s.data.rows.map((r) => r.ms)), ...(drawRef ? refRows.map((r) => r.ms) : [0])) * 1.1 || 1
  const px = (size) => M.l + (xMax === xMin ? iw / 2 : ((lx(size) - xMin) / (xMax - xMin)) * iw)
  const py = (y) => M.t + ih - (y / yMax) * ih
  const yTicks = Array.from({ length: 5 }, (_, i) => (yMax / 4) * i)

  const bounds = sizes.map((size, i) => {
    const x = px(size)
    const left = i === 0 ? M.l : (x + px(sizes[i - 1])) / 2
    const right = i === sizes.length - 1 ? W - M.r : (x + px(sizes[i + 1])) / 2
    return [left, right - left]
  })

  const onMove = (e, i) => {
    const box = e.currentTarget.ownerSVGElement.parentElement.getBoundingClientRect()
    setHover({ i, x: e.clientX - box.left, y: e.clientY - box.top, w: box.width })
  }

  const tip = hover && (() => {
    const size = sizes[hover.i]
    const a = pick(iter, size), b = pick(rec, size)
    const ref = a || b
    const prev = hover.i > 0 ? sizes[hover.i - 1] : null
    const pa = prev && pick(iter, prev), pb = prev && pick(rec, prev)
    const growth = []
    if (a && pa) growth.push(`iteratif ${(a.ms / pa.ms).toFixed(1)}×`)
    if (b && pb) growth.push(`rekursif ${(b.ms / pb.ms).toFixed(1)}×`)
    return (
      <div className="tooltip" style={{ left: hover.x > hover.w - 300 ? hover.x - 290 : hover.x + 14, top: Math.max(0, hover.y - 20) }}>
        <b>{chars ? `n = ${fmtInt(size)} karakter` : `${fmtInt(size)} ulasan`}</b>{chars ? '' : ` · ${fmtInt(ref.totalChars)} karakter`}
        {iter && <div className="it-t">Iteratif: <b>{a ? `${fmtMs(a.ms)} ms` : 'tidak dijalankan pada ukuran ini'}</b></div>}
        {rec && <div className="rec-t">Rekursif: <b>{b ? `${fmtMs(b.ms)} ms` : 'tidak dijalankan pada ukuran ini'}</b></div>}
        {a && b && <div>Rekursif ≈ {(b.ms / a.ms).toFixed(2)}× iteratif ({b.ms >= a.ms ? 'lebih lambat' : 'lebih cepat'})</div>}
        {drawRef && <div className="muted">Referensi O(n·m): {fmtMs(refRows[hover.i].ms)} ms</div>}
        {!(iter && rec) && <div className="muted">Jalankan mode {iter ? 'rekursif' : 'iteratif'} untuk membandingkan.</div>}
        {growth.length > 0 && <div className="muted">Dari titik sebelumnya: input {(size / prev).toFixed(1)}×, {growth.join(', ')}</div>}
      </div>
    )
  })()

  return (
    <div className="chart-wrap" onMouseLeave={() => setHover(null)}>
      <div className="chart-head">
        <label className="check"><input type="checkbox" checked={showRef} onChange={(e) => setShowRef(e.target.checked)} /> Kurva referensi O(n·m)</label>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Grafik running time">
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={M.l} x2={W - M.r} y1={py(t)} y2={py(t)} className="grid" />
            <text x={M.l - 8} y={py(t) + 4} textAnchor="end" className="tick">{fmtMs(t)}</text>
          </g>
        ))}
        {sizes.map((s) => (
          <text key={s} x={px(s)} y={H - M.b + 18} textAnchor="middle" className="tick">{compact.format(s)}</text>
        ))}
        <text x={M.l + iw / 2} y={H - 8} textAnchor="middle" className="axis">{chars ? 'Ukuran input (n karakter, skala log)' : 'Ukuran input (jumlah ulasan, skala log)'}</text>
        <text transform={`translate(14 ${M.t + ih / 2}) rotate(-90)`} textAnchor="middle" className="axis">Running time (ms)</text>

        {drawRef && <polyline points={refRows.map((r) => `${px(r.size)},${py(r.ms)}`).join(' ')} className="series ref" />}
        {series.map((s) => (
          <g key={s.key}>
            {s.data.rows.length > 1 && <polyline points={s.data.rows.map((r) => `${px(r.size)},${py(r.ms)}`).join(' ')} className={`series ${s.key}`} />}
            {s.data.rows.map((r) => (
              <circle key={r.size} cx={px(r.size)} cy={py(r.ms)} r="5" className={`dot ${s.key} ${hover && sizes[hover.i] === r.size ? 'on' : ''}`} />
            ))}
          </g>
        ))}
        <g className="hover-layer">
          {hover && <line x1={px(sizes[hover.i])} x2={px(sizes[hover.i])} y1={M.t} y2={M.t + ih} className="guide on" />}
          {sizes.map((s, i) => (
            <rect key={s} className="hit" x={bounds[i][0]} width={bounds[i][1]} y={M.t} height={ih}
              onMouseMove={(e) => onMove(e, i)} onMouseEnter={(e) => onMove(e, i)} />
          ))}
        </g>
      </svg>
      {tip}
      <div className="legend">
        {iter && <span><i className="sw it" /> Iteratif (ms)</span>}
        {rec && <span><i className="sw rec" /> Rekursif (ms)</span>}
        {drawRef && <span><i className="sw refsw" /> Referensi teoritis O(n·m)</span>}
      </div>
      <p className="muted small" style={{ textAlign: 'center' }}>Arahkan kursor ke grafik untuk melihat detail tiap ukuran input.</p>
    </div>
  )
}
