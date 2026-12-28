import Link from "next/link";

const featureItems = [
  { number: "01", label: "Kenali jalur sebelum berangkat" },
  { number: "02", label: "Rencanakan perjalanan bersama" },
  { number: "03", label: "Simpan cerita di setiap pendakian" },
];

export default function Home() {
  return (
    <main className="site-shell">
      <header className="site-header">
        <a className="brand" href="#awal" aria-label="SUMMIT, kembali ke awal">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 36 36" fill="none">
              <path d="M4 28.5 14.7 10l5.1 8.1 3.6-5.4L32 28.5H4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="m11.4 28.5 7.1-12.2 7.1 12.2" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          </span>
          <span>SUMMIT</span>
        </a>
        <span className="header-note">Your Journey, Better Prepared.</span>
      </header>

      <section className="hero" id="awal" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> Teman perjalanan para pendaki</p>
          <h1 id="hero-title">Langkah yang baik dimulai <em>dari persiapan.</em></h1>
          <p className="hero-description">
            SUMMIT membantu komunitas pendaki mengenal gunung, menyusun rencana,
            dan membawa pulang cerita dari setiap perjalanan.
          </p>
          <div className="home-actions"><Link className="home-primary" href="/masuk">Masuk sebagai anggota <span aria-hidden="true">↗</span></Link><p className="access-note">Ruang privat untuk komunitas SUMMIT</p></div>
        </div>

        <div className="hero-art" role="img" aria-label="Ilustrasi garis pegunungan di bawah matahari pagi">
          <div className="sun" />
          <svg className="mountain-lines" viewBox="0 0 640 520" fill="none" aria-hidden="true">
            <path d="M-18 420 174 139l72 105 92-142 320 318H-18Z" fill="#202923" />
            <path d="m120 420 198-318 78 119 64-93 217 292H120Z" fill="#171D19" />
            <path d="m270 420 47-76 51 31 50-42 84 87H270Z" fill="#303A33" />
            <path d="m279 232 39-130 36 55-21 7-16-17-16 31 17-5 12 22-12 37-39 0Z" fill="#737F76" />
            <path d="m413 176 33-48 38 52-30-14-13 13-28-3Z" fill="#737F76" />
            <path d="M-20 420h680" stroke="#A0AAA2" strokeOpacity=".26" strokeWidth="2" />
          </svg>
          <div className="art-caption"><span>01 / 03</span><span>Setiap perjalanan punya awal</span></div>
        </div>
      </section>

      <section className="intro" aria-labelledby="intro-title">
        <div className="intro-heading">
          <p className="eyebrow">Temukan ritmenya</p>
          <h2 id="intro-title">Lebih siap melangkah,<br />lebih leluasa menikmati.</h2>
        </div>
        <div className="intro-list">
          {featureItems.map((item) => (
            <div className="intro-item" key={item.number}>
              <span className="item-number">{item.number}</span>
              <span>{item.label}</span>
              <span className="item-arrow" aria-hidden="true">↗</span>
            </div>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <span>SUMMIT</span>
        <span>Your Journey, Better Prepared.</span>
      </footer>
    </main>
  );
}


