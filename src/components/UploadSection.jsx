import { useRef, useState } from 'react'
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2, RotateCcw } from 'lucide-react'
import { formatBytes, fmtInt } from '../utils.js'

const STATUS = {
  loading: ['Memuat dataset…', 'warn'],
  ready: ['Dataset siap digunakan', 'ok'],
  error: ['Dataset gagal dibaca', 'err'],
}

export default function UploadSection({ dataset, onFile, onUseBuiltin }) {
  const inputRef = useRef(null)
  const [drag, setDrag] = useState(false)

  const handleDrop = (e) => {
    e.preventDefault()
    setDrag(false)
    const f = e.dataTransfer.files?.[0]
    if (f) onFile(f)
  }

  return (
    <section id="upload" className="section">
      <h2><span className="num">1</span> Dataset</h2>
      <div className="glass card">
        {dataset && (
          <div className="file-info">
            <div className="info-row"><FileText size={18} /> <span className="muted">Sumber</span>
              <b>{dataset.source === 'bawaan' ? 'Dataset bawaan — sampel acak Amazon Reviews 2023 (All Beauty)' : 'File yang Anda unggah'}</b></div>
            <div className="info-row"><span className="muted">Nama file</span> <b className="ellipsis">{dataset.name}</b></div>
            <div className="info-row"><span className="muted">Ukuran file</span> <b>{dataset.size ? formatBytes(dataset.size) : '–'}</b></div>
            <div className="info-row"><span className="muted">Ulasan terbaca</span> <b>{fmtInt(dataset.rows)}</b></div>
            <div className="info-row"><span className="muted">Status</span>
              <b className={`status ${STATUS[dataset.status][1]}`}>
                {dataset.status === 'loading' && <Loader2 size={16} className="spin" />}
                {dataset.status === 'ready' && <CheckCircle2 size={16} />}
                {dataset.status === 'error' && <AlertCircle size={16} />}
                {STATUS[dataset.status][0]}
              </b>
            </div>
            {dataset.status === 'loading' && (
              <div className="progress"><div style={{ width: `${dataset.pct}%` }} /><span>{dataset.pct}%</span></div>
            )}
            {dataset.status === 'ready' && (
              <div className="muted small">
                Kolom terdeteksi: teks ulasan ✓ · ASIN {dataset.columns.asin ? '✓' : '✗'} · rating {dataset.columns.rating ? '✓' : '✗'}{dataset.truncated ? ' · dibatasi 1.000.000 ulasan pertama' : ''}
              </div>
            )}
            {dataset.status === 'error' && <div className="alert err">{dataset.error}</div>}
          </div>
        )}

        <div
          className={`dropzone compact ${drag ? 'drag' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
          onDragLeave={() => setDrag(false)}
          onDrop={handleDrop}
        >
          <UploadCloud size={26} />
          <p><b>Opsional:</b> tarik &amp; lepas dataset sendiri ke sini (<code>.jsonl</code> / <code>.csv</code>, field <code>text</code> wajib)</p>
          <div className="actions" style={{ justifyContent: 'center' }}>
            <button className="btn small" onClick={() => inputRef.current.click()}>Pilih File</button>
            {dataset?.source === 'unggahan' && (
              <button className="btn small" onClick={onUseBuiltin}><RotateCcw size={14} /> Pakai dataset bawaan</button>
            )}
          </div>
          <input ref={inputRef} type="file" accept=".jsonl,.ndjson,.csv,text/csv" hidden
            onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = '' }} />
        </div>
      </div>
    </section>
  )
}
