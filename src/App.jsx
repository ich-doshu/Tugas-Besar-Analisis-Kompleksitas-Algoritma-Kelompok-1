import { useEffect, useRef, useState } from "react";
import Hero from "./components/Hero.jsx";
import UploadSection from "./components/UploadSection.jsx";
import ConfigSection from "./components/ConfigSection.jsx";
import ResultsSection from "./components/ResultsSection.jsx";
import BenchmarkSection from "./components/BenchmarkSection.jsx";
import ComplexitySection from "./components/ComplexitySection.jsx";

const BUILTIN_NAME = "All_Beauty_sample.csv";
const EMPTY_BENCH = { iteratif: null, rekursif: null }; // hasil tiap algoritma dipertahankan

export default function App() {
  const workerRef = useRef(null);
  const pendingRef = useRef(null); // konfigurasi yang menunggu tahap benchmark setelah pencarian
  const [dataset, setDataset] = useState(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const [searchResult, setSearchResult] = useState(null);
  const [bench, setBench] = useState(EMPTY_BENCH);
  const [error, setError] = useState("");

  useEffect(() => {
    const w = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
    w.onmessage = (e) => {
      const d = e.data;
      if (d.type === "progress") setDataset((s) => s && { ...s, pct: d.pct, rows: d.rows });
      else if (d.type === "loaded") setDataset((s) => s && { ...s, status: "ready", pct: 100, rows: d.rows, columns: d.columns, truncated: d.truncated });
      else if (d.type === "searchDone") {
        setSearchResult(d);
        const cfg = pendingRef.current;
        if (cfg)
          w.postMessage({ type: "benchmark", ...cfg }); // lanjut ke pengukuran running time
        else setBusy(false);
      } else if (d.type === "benchProgress") setProgress(d);
      else if (d.type === "benchDone") {
        pendingRef.current = null;
        setBench((b) => ({ ...b, [d.mode]: { pattern: d.pattern, rows: d.rows } }));
        setBusy(false);
        setProgress(null);
      } else if (d.type === "error") {
        pendingRef.current = null;
        setBusy(false);
        setProgress(null);
        setDataset((s) => (s && s.status === "loading" ? { ...s, status: "error", error: d.message } : s));
        setError(d.message);
      }
    };
    workerRef.current = w;
    let cancelled = false;
    loadBuiltin(w, () => cancelled);
    return () => {
      cancelled = true;
      w.terminate();
    };
  }, []);

  // Dataset bawaan (sampel All_Beauty) dimuat otomatis saat aplikasi dibuka.
  async function loadBuiltin(w, isCancelled) {
    setError("");
    setSearchResult(null);
    setBench(EMPTY_BENCH);
    setDataset({ name: BUILTIN_NAME, source: "bawaan", size: 0, status: "loading", rows: 0, pct: 0 });
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}data/${BUILTIN_NAME}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      if (isCancelled()) return;
      setDataset((s) => s && { ...s, size: blob.size });
      w.postMessage({ type: "load", file: new File([blob], BUILTIN_NAME, { type: "text/csv" }) });
    } catch (e) {
      if (!isCancelled()) setDataset({ name: BUILTIN_NAME, source: "bawaan", size: 0, status: "error", rows: 0, pct: 0, error: `Dataset bawaan gagal dimuat (${e.message}). Unggah dataset sendiri.` });
    }
  }

  const loadFile = (file) => {
    setError("");
    setSearchResult(null);
    setBench(EMPTY_BENCH);
    if (!/\.(csv|jsonl|ndjson|json)$/i.test(file.name)) {
      setDataset({ name: file.name, source: "unggahan", size: file.size, status: "error", rows: 0, pct: 0, error: "File harus berformat .jsonl atau .csv." });
      return;
    }
    setDataset({ name: file.name, source: "unggahan", size: file.size, status: "loading", rows: 0, pct: 0 });
    workerRef.current.postMessage({ type: "load", file });
  };

  // Satu tombol: pencarian pada ukuran terbesar, lalu pengukuran running time untuk semua ukuran di daftar.
  const runAnalysis = (cfg) => {
    setError("");
    setBusy(true);
    setProgress({ done: 0, total: cfg.sizes.length });
    pendingRef.current = cfg;
    workerRef.current.postMessage({ type: "search", pattern: cfg.pattern, mode: cfg.mode, size: Math.max(...cfg.sizes) });
  };

  const resetAll = () => {
    setSearchResult(null);
    setBench(EMPTY_BENCH);
    setError("");
  };
  const ready = dataset?.status === "ready";

  return (
    <>
      <main className="container" id="top">
        <Hero />
        <UploadSection dataset={dataset} onFile={loadFile} onUseBuiltin={() => loadBuiltin(workerRef.current, () => false)} />
        <ConfigSection ready={ready} totalRows={dataset?.rows || 0} busy={busy} progress={progress} error={error} onRun={runAnalysis} onReset={resetAll} />
        <ResultsSection result={searchResult} />
        <BenchmarkSection bench={bench} />
        <ComplexitySection result={searchResult} />
      </main>

      <footer className="footer">StringMatch Analyzer · Tugas Besar Analisis Kompleksitas Algoritma · Naive String Matching</footer>
    </>
  );
}
