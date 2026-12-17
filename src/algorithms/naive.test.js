// Uji cepat: hasil kedua algoritma harus sama dengan pembanding acak (indexOf hanya dipakai di sini untuk menguji).
import { naiveStringMatching, naiveStringMatchingRecursive } from './naive.js'

let fail = 0
const check = (name, ok) => { if (!ok) { fail++; console.log('GAGAL:', name) } }

const cases = [
  ['aaaaa', 'aa'], ['Hello World', 'WORLD'], ['abc', ''], ['', 'a'], ['ab', 'abc'],
  ['Sion Softside Luggage', 'side'], ['abababab', 'abab'], ['xyz', 'q'],
]
for (const [t, p] of cases) {
  const a = naiveStringMatching(t, p)
  const b = naiveStringMatchingRecursive(t, p)
  const expected = []
  const tl = t.toLowerCase(), pl = p.toLowerCase()
  if (pl.length) for (let i = 0; i + pl.length <= tl.length; i++) if (tl.startsWith(pl, i)) expected.push(i)
  check(`posisi iteratif ${t}|${p}`, JSON.stringify(a.positions) === JSON.stringify(expected))
  check(`posisi rekursif ${t}|${p}`, JSON.stringify(b.positions) === JSON.stringify(expected))
  check(`jumlah perbandingan sama ${t}|${p}`, a.comparisons === b.comparisons)
}
// perhitungan manual: "aaaaa" cari "aa" -> 4 posisi x 2 perbandingan = 8
check('hitung manual 8', naiveStringMatching('aaaaa', 'aa').comparisons === 8)
// "abcd" cari "x" -> 4 perbandingan
check('hitung manual 4', naiveStringMatching('abcd', 'x').comparisons === 4)

// acak
const alpha = 'abAB '
for (let k = 0; k < 2000; k++) {
  const r = (len) => Array.from({ length: len }, () => alpha[Math.floor(Math.random() * alpha.length)]).join('')
  const t = r(Math.floor(Math.random() * 40)), p = r(1 + Math.floor(Math.random() * 4))
  const a = naiveStringMatching(t, p), b = naiveStringMatchingRecursive(t, p)
  const tl = t.toLowerCase(), pl = p.toLowerCase(), exp = []
  for (let i = 0; i + pl.length <= tl.length; i++) if (tl.startsWith(pl, i)) exp.push(i)
  check('acak posisi', JSON.stringify(a.positions) === JSON.stringify(exp) && JSON.stringify(b.positions) === JSON.stringify(exp))
  check('acak perbandingan', a.comparisons === b.comparisons)
}
console.log(fail === 0 ? 'SEMUA UJI LULUS' : `${fail} uji gagal`)
process.exit(fail ? 1 : 0)
