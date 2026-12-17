import { ArrowRight, Repeat, Layers } from "lucide-react";

export default function Hero() {
  return (
    <section className="hero">
      <span className="badge">E-Commerce &amp; Retail · Amazon Reviews 2023</span>
      <h1>
        Naive String Matching <span className="grad">Analyzer</span>
      </h1>
      <p className="lead">
        Mendeteksi kemunculan kata sentimen tertentu (mis. <i>great</i>, <i>love</i>, <i>terrible</i>) pada ulasan produk Amazon dengan algoritma Naive String Matching, lalu bandingkan efisiensi versi <b>iteratif</b> dan{" "}
        <b>rekursif</b>{" "}
      </p>
      <div className="chips">
        <div className="glass chip">
          <span>Algoritma</span>
          <b>Naive String Matching</b>
        </div>
        <div className="glass chip">
          <span>Kompleksitas</span>
          <b>O(n · m)</b>
        </div>
        <div className="glass chip">
          <span>Varian</span>
          <b>
            <Repeat size={14} /> Iteratif · <Layers size={14} /> Rekursif
          </b>
        </div>
      </div>
      <a href="#config" className="btn primary">
        Mulai Analisis <ArrowRight size={18} />
      </a>
    </section>
  );
}
