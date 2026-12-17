# StringMatch Analyzer

Deteksi kata sentimen pada ulasan produk Amazon Reviews 2023 (McAuley Lab) dengan Naive String Matching, iteratif vs rekursif. Semua proses berjalan di browser (React + Vite + PapaParse, Web Worker).

## Struktur
```
stringmatch-analyzer/
├─ index.html
├─ package.json
├─ vite.config.js
└─ src/
   ├─ main.jsx, App.jsx, index.css
   ├─ worker.js              # baca CSV + jalankan pencarian di Web Worker
   ├─ utils.js               # format angka, deteksi kolom CSV
   ├─ algorithms/
   │  ├─ naive.js            # naiveStringMatching (iteratif) & naiveStringMatchingRecursive
   │  └─ naive.test.js       # uji algoritma: npm run test:algo
   └─ components/            # Hero, Upload, Search, Results, Benchmark, Chart, Complexity
```

## Menjalankan (VS Code)
```
npm install
npm run dev        # buka http://localhost:5173
npm run build      # hasil di folder dist/
npm run test:algo  # uji algoritma
```

## Deploy
**Vercel**: push ke GitHub → vercel.com → Import repo → Framework "Vite" → Deploy.
**GitHub Pages**: `npm run build`, lalu publikasikan folder `dist/` (mis. `npx gh-pages -d dist`, atau GitHub Actions). `base: './'` sudah diatur.

## Dataset
Aplikasi memuat otomatis **dataset bawaan**: sampel acak 150.000 ulasan dari kategori All Beauty
(Amazon Reviews 2023, McAuley Lab), di `public/data/All_Beauty_sample.csv` (±27 MB, kolom `rating,text,asin`).
Tidak perlu upload; langsung klik "Jalankan Analisis".

Upload dataset sendiri bersifat opsional (`.jsonl` atau `.csv`, field/kolom `text` wajib), mis. file penuh dari
https://huggingface.co/datasets/McAuley-Lab/Amazon-Reviews-2023 (folder `raw/review_categories/`).
Maksimal 1.000.000 ulasan pertama dibaca. File dataset hasil unduhan tidak ikut ke repo (`*.csv`, `*.jsonl` di .gitignore),
kecuali sampel bawaan.
