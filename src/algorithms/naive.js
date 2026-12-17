// ============================================================
// Naive String Matching – versi ITERATIF dan REKURSIF
// Kompleksitas waktu satu teks: O(n · m)
//   n = panjang teks, m = panjang pattern
//
// Kedua fungsi mengembalikan { positions, comparisons }
//   positions   : indeks (mulai 0) setiap kecocokan di dalam teks
//   comparisons : jumlah perbandingan karakter yang BENAR-BENAR dilakukan
//
// Tidak memakai includes(), indexOf(), atau search().
// Case-insensitive: huruf A-Z dilipat ke a-z saat dibandingkan (cukup untuk ulasan
// berbahasa Inggris di Amazon Reviews 2023).
// ============================================================

const fold = (code) => (code >= 65 && code <= 90 ? code + 32 : code)

// ---------- 1. ITERATIF ----------
export function naiveStringMatching(text, pattern) {
  const positions = []
  let comparisons = 0
  const n = text.length
  const m = pattern.length

  // Input kosong / pattern lebih panjang dari teks: tidak ada yang dibandingkan.
  if (m === 0 || n < m) return { positions, comparisons }

  for (let i = 0; i <= n - m; i++) {          // geser pattern satu karakter ke kanan
    let j = 0
    while (j < m) {                            // cek karakter satu per satu
      comparisons++
      if (fold(text.charCodeAt(i + j)) !== fold(pattern.charCodeAt(j))) break
      j++
    }
    if (j === m) positions.push(i)             // semua karakter cocok
  }
  return { positions, comparisons }
}

// ---------- 2. REKURSIF ----------
// Membandingkan karakter ke-j pattern dengan karakter ke-(i+j) teks, secara rekursif.
function matchAt(text, pattern, i, j, m, state) {
  if (j === m) return true                     // basis: seluruh pattern cocok
  state.comparisons++
  if (fold(text.charCodeAt(i + j)) !== fold(pattern.charCodeAt(j))) return false
  return matchAt(text, pattern, i, j + 1, m, state)
}

// Memeriksa semua posisi geser pada rentang [lo, hi]. Rentang dibelah dua dan tiap belahan diperiksa
// secara rekursif (divide & conquer), sehingga kedalaman rekursi hanya O(log n) dan tidak
// stack overflow walau ulasan sangat panjang. Setiap posisi tetap diperiksa satu per satu (naif),
// urutan posisi tetap menaik, dan jumlah perbandingan identik dengan versi iteratif.
function searchRange(text, pattern, lo, hi, m, state) {
  if (lo > hi) return                          // basis: rentang kosong
  if (lo === hi) {                             // basis: satu posisi geser
    if (matchAt(text, pattern, lo, 0, m, state)) state.positions.push(lo)
    return
  }
  const mid = (lo + hi) >> 1
  searchRange(text, pattern, lo, mid, m, state)
  searchRange(text, pattern, mid + 1, hi, m, state)
}

export function naiveStringMatchingRecursive(text, pattern) {
  const state = { positions: [], comparisons: 0 }
  const n = text.length
  const m = pattern.length
  if (m === 0 || n < m) return state
  searchRange(text, pattern, 0, n - m, m, state)
  return state
}
