export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  let v = bytes / 1024
  let i = 0
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++ }
  return `${v.toFixed(v >= 100 ? 0 : 1)} ${units[i]}`
}

export const fmtInt = (n) => Number(n).toLocaleString('id-ID')

export function fmtMs(ms) {
  if (ms === undefined || ms === null) return '-'
  if (ms < 0.01) return ms.toFixed(4)
  if (ms < 1) return ms.toFixed(3)
  if (ms < 100) return ms.toFixed(2)
  return ms.toFixed(1)
}

// Normalisasi nama kolom: "Review Text" / "review_text" / "text" -> huruf kecil tanpa simbol.
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '')

// Deteksi kolom CSV otomatis berdasarkan nama header (urutan kolom bebas).
// Kolom teks utama = isi ulasan; "title"/"product_title" hanya dipakai bila tidak ada kolom ulasan.
export function detectColumns(headers) {
  const normalized = headers.map(norm)
  const find = (candidates) => {
    for (const c of candidates) {
      const idx = normalized.indexOf(c)
      if (idx !== -1) return idx
    }
    return -1
  }
  return {
    text: find(['reviewtext', 'text', 'reviewbody', 'review', 'content', 'body', 'producttitle', 'title']),
    asin: find(['asin', 'parentasin']),
    rating: find(['rating', 'overall', 'stars']),
  }
}
