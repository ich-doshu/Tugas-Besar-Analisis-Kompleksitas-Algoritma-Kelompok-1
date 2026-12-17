// Web Worker: membaca dataset (CSV atau JSONL, streaming) dan menjalankan pencarian di luar
// thread utama supaya halaman tidak freeze untuk dataset besar.
import Papa from 'papaparse'
import { naiveStringMatchingRecursive, naiveStringMatching } from './algorithms/naive.js'
import { detectColumns } from './utils.js'

const MAX_MATCHES_KEPT = 1000     // batas hasil yang dikirim ke tampilan
const MAX_ROWS = 1000000          // batas ulasan yang dibaca (file kategori besar bisa berisi puluhan juta)
const texts = []                  // teks ulasan
const asins = []
const ratings = []

const post = (msg) => self.postMessage(msg)
const ALGOS = { iteratif: naiveStringMatching, rekursif: naiveStringMatchingRecursive }

function reset() { texts.length = asins.length = ratings.length = 0 }

function finish(extra) {
  post({ type: 'loaded', rows: texts.length, ...extra })
}

// ---------- CSV ----------
function loadCsv(file) {
  let cols = null
  let headerSeen = false
  let lastPct = -1
  let truncated = false

  Papa.parse(file, {
    skipEmptyLines: true,
    chunkSize: 1024 * 1024 * 8,
    chunk: (res, parser) => {
      let rows = res.data
      if (!headerSeen) {
        headerSeen = true
        const headers = rows[0] || []
        cols = detectColumns(headers)
        if (cols.text === -1) {
          parser.abort()
          post({ type: 'error', message: `Kolom teks ulasan ("text" / "review_text") tidak ditemukan. Kolom yang terbaca: ${headers.join(', ') || '(kosong)'}.` })
          return
        }
        rows = rows.slice(1)
      }
      for (const r of rows) {
        const t = r[cols.text]
        if (typeof t !== 'string' || t === '') continue
        if (texts.length >= MAX_ROWS) { truncated = true; parser.abort(); break }
        texts.push(t)
        asins.push(cols.asin >= 0 ? r[cols.asin] || '' : '')
        ratings.push(cols.rating >= 0 ? r[cols.rating] || '' : '')
      }
      const pct = Math.min(99, Math.floor((res.meta.cursor / file.size) * 100))
      if (pct !== lastPct) { lastPct = pct; post({ type: 'progress', pct, rows: texts.length }) }
    },
    complete: () => {
      if (cols && cols.text !== -1) {
        finish({ truncated, columns: { text: true, asin: cols.asin >= 0, rating: cols.rating >= 0 } })
      } else if (!headerSeen) {
        post({ type: 'error', message: 'File CSV kosong.' })
      }
    },
    error: (err) => post({ type: 'error', message: `Gagal membaca file: ${err.message}` }),
  })
}

// ---------- JSONL (format Amazon Reviews 2023: satu objek JSON per baris) ----------
async function loadJsonl(file) {
  const dec = new TextDecoder('utf-8')
  const CHUNK = 8 * 1024 * 1024
  let offset = 0, leftover = '', lastPct = -1, truncated = false, checked = false
  let hasAsin = false, hasRating = false

  const handleLine = (line) => {
    if (!line.trim()) return true
    let o
    try { o = JSON.parse(line) } catch { return true }   // baris rusak dilewati
    const t = o.text ?? o.review_text ?? o.reviewText
    if (!checked) {
      checked = true
      if (typeof t !== 'string') {
        post({ type: 'error', message: `Field teks ulasan ("text") tidak ditemukan pada baris pertama. Field terbaca: ${Object.keys(o).join(', ')}.` })
        return false
      }
      hasAsin = (o.parent_asin ?? o.asin) !== undefined
      hasRating = (o.rating ?? o.overall) !== undefined
    }
    if (typeof t !== 'string' || t === '') return true
    if (texts.length >= MAX_ROWS) { truncated = true; return false }
    texts.push(t)
    asins.push(o.parent_asin || o.asin || '')
    ratings.push(o.rating ?? o.overall ?? '')
    return true
  }

  try {
    let go = true
    while (go && offset < file.size) {
      const buf = await file.slice(offset, offset + CHUNK).arrayBuffer()
      offset += CHUNK
      const lines = (leftover + dec.decode(buf, { stream: true })).split('\n')
      leftover = lines.pop()
      for (const line of lines) { if (!handleLine(line)) { go = false; break } }
      const pct = truncated ? 99 : Math.min(99, Math.floor((Math.min(offset, file.size) / file.size) * 100))
      if (pct !== lastPct) { lastPct = pct; post({ type: 'progress', pct, rows: texts.length }) }
      if (checked && texts.length === 0 && !go) return   // error sudah dikirim
    }
    if (go) { leftover += dec.decode(); if (leftover) handleLine(leftover) }
  } catch (e) {
    post({ type: 'error', message: `Gagal membaca file: ${e.message}` })
    return
  }
  if (!checked) return post({ type: 'error', message: 'File kosong atau bukan format JSONL.' })
  if (texts.length === 0 && !truncated) return   // pesan error sudah dikirim (field teks tidak ada)
  finish({ truncated, columns: { text: true, asin: hasAsin, rating: hasRating } })
}

function loadFile(file) {
  reset()
  if (/\.(jsonl|ndjson|json)$/i.test(file.name)) loadJsonl(file)
  else loadCsv(file)
}

// Menjalankan satu algoritma pada `size` ulasan pertama.
// Perbandingan dihitung dari nilai yang dikembalikan algoritma (operasi aktual).
function scan(algo, size, pattern, keepMatches) {
  const m = pattern.length
  let comparisons = 0, totalChars = 0, worstCase = 0, matchCount = 0, occurrences = 0
  const matches = []
  const t0 = performance.now()
  for (let i = 0; i < size; i++) {
    const text = texts[i]
    const r = algo(text, pattern)
    comparisons += r.comparisons
    totalChars += text.length
    if (text.length >= m) worstCase += (text.length - m + 1) * m
    occurrences += r.positions.length
    if (r.positions.length) {
      matchCount++
      if (keepMatches && matches.length < MAX_MATCHES_KEPT) {
        matches.push({ i, positions: r.positions.slice(0, 10), more: r.positions.length > 10 })
      }
    }
  }
  const ms = performance.now() - t0
  return { ms, comparisons, totalChars, worstCase, matchCount, occurrences, matches }
}

// Potongan teks di sekitar kecocokan pertama (±70 karakter) supaya tabel tetap ringkas.
function snippet(text, pos, m) {
  const start = Math.max(0, pos - 70), end = Math.min(text.length, pos + m + 70)
  const clean = (s) => s.replace(/<br\s*\/?>/gi, ' ')
  return {
    pre: (start > 0 ? '…' : '') + clean(text.slice(start, pos)),
    hit: text.slice(pos, pos + m),
    post: clean(text.slice(pos + m, end)) + (end < text.length ? '…' : ''),
  }
}

function search({ pattern, size, mode }) {
  const n = Math.min(size, texts.length)
  const names = [mode]
  const runs = {}
  try {
    for (const name of names) runs[name] = scan(ALGOS[name], n, pattern, name === names[0])
  } catch (e) {
    post({ type: 'error', message: e instanceof RangeError
      ? 'Stack overflow pada algoritma rekursif. Gunakan algoritma iteratif.'
      : e.message })
    return
  }
  const main = runs[names[0]]
  post({
    type: 'searchDone',
    pattern, size: n, mode,
    checked: n,
    totalChars: main.totalChars,
    worstCase: main.worstCase,
    matchCount: main.matchCount,
    occurrences: main.occurrences,
    runs: Object.fromEntries(Object.entries(runs).map(([k, v]) => [k, { ms: v.ms, comparisons: v.comparisons }])),
    matches: main.matches.map((x) => ({
      i: x.i, snippet: snippet(texts[x.i], x.positions[0], pattern.length), asin: asins[x.i], rating: ratings[x.i],
      positions: x.positions, more: x.more,
    })),
  })
}

// Mengukur rata-rata waktu satu eksekusi; untuk input kecil diulang agar melebihi resolusi timer.
function timeAvg(fn, small) {
  if (small) fn()   // pemanasan JIT
  let reps = 1
  for (;;) {
    const t0 = performance.now()
    for (let r = 0; r < reps; r++) fn()
    const e = performance.now() - t0
    if (e >= 20 || reps >= 1 << 20) return e / reps
    reps *= 2
  }
}

// Pengukuran diulang `repeats` kali, lalu diambil median (kalau satu ukuran sudah > 1 detik, tidak diulang).
function timeMedian(fn, small, repeats) {
  const ts = [timeAvg(fn, small)]
  while (ts.length < repeats && ts[0] < 1000) ts.push(timeAvg(fn, false))
  ts.sort((a, b) => a - b)
  return ts[Math.floor(ts.length / 2)]
}

const REPEATS = 3   // tiap ukuran diukur 3 kali, diambil median

function benchmark({ pattern, sizes, mode }) {
  const algo = ALGOS[mode]
  const rows = []
  try {
    sizes.forEach((s, idx) => {
      const size = Math.min(s, texts.length)
      let comparisons = 0, totalChars = 0, worstCase = 0, matchCount = 0
      const ms = timeMedian(() => {
        const r = scan(algo, size, pattern, false)
        comparisons = r.comparisons; totalChars = r.totalChars; worstCase = r.worstCase; matchCount = r.matchCount
      }, size < 100000, REPEATS)
      rows.push({ size, ms, comparisons, totalChars, worstCase, matchCount })
      post({ type: 'benchProgress', done: idx + 1, total: sizes.length })
    })
  } catch (e) {
    post({ type: 'error', message: e instanceof RangeError ? 'Stack overflow pada algoritma rekursif.' : e.message })
    return
  }
  post({ type: 'benchDone', pattern, mode, rows })
}

self.onmessage = (e) => {
  const d = e.data
  if (d.type === 'load') loadFile(d.file)
  else if (d.type === 'search') search(d)
  else if (d.type === 'benchmark') benchmark(d)
}
