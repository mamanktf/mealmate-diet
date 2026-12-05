// Piring di hero beranda: isi piring muncul satu per satu (nasi → lauk → sayur → minyak),
// asap mengepul dari nasi, dan label porsi tangan melayang di sekitarnya.
// Semua animasi memakai CSS (globals.css) dan berhenti jika pengguna memilih prefers-reduced-motion.

import { IkonMakanan } from "./IkonMakanan";
import { IkonTangan, type JenisTangan } from "./IkonTangan";

const tunda = (detik: number) => ({ ["--tunda" as string]: `${detik}s` }) as React.CSSProperties;

const LABEL: { teks: string; sub: string; tangan: JenisTangan; posisi: string; t: number }[] = [
  { teks: "1 kepalan", sub: "nasi", tangan: "kepalan", posisi: "top-[6%] left-0 sm:-left-4", t: 0.6 },
  { teks: "1 telapak", sub: "lauk", tangan: "telapak", posisi: "top-[4%] right-0 sm:-right-4", t: 1.2 },
  { teks: "2 telapak", sub: "sayur", tangan: "terbuka", posisi: "bottom-[14%] left-0 sm:-left-6", t: 1.8 },
  { teks: "1 ruas jempol", sub: "minyak", tangan: "jempol", posisi: "bottom-[6%] right-0 sm:-right-6", t: 2.4 },
];

export function PiringAnimasi() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[340px] sm:max-w-[400px]" aria-hidden>
      <svg viewBox="0 0 320 320" className="absolute inset-[9%]">
        {/* bayangan + piring */}
        <ellipse cx="160" cy="300" rx="110" ry="12" fill="rgba(0,0,0,0.22)" />
        <circle cx="160" cy="160" r="150" fill="#f7f5ee" />
        <circle cx="160" cy="160" r="122" fill="#ffffff" stroke="#e2e5dc" strokeWidth="3" />
        {/* garis bagi Isi Piringku: ½ sayur, ¼ nasi, ¼ lauk */}
        <path d="M38 160h244M160 38v122" stroke="#eef0ea" strokeWidth="3" strokeLinecap="round" />

        {/* nasi (kiri atas) + asap */}
        <g className="isi-piring" style={tunda(0.3)}>
          <IkonMakanan jenis="nasi" x={62} y={56} ukuran={96} />
        </g>
        {[96, 112, 128].map((x, i) => (
          <path
            key={x}
            className="asap"
            style={tunda(1 + i * 0.7)}
            d={`M${x} 66c-6-8 6-12 0-20s6-12 0-18`}
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
          />
        ))}

        {/* lauk (kanan atas) */}
        <g className="isi-piring" style={tunda(0.9)}>
          <IkonMakanan jenis="ayam" x={170} y={52} ukuran={68} />
          <IkonMakanan jenis="telur" x={200} y={92} ukuran={56} />
        </g>

        {/* sayur (setengah bawah) */}
        <g className="isi-piring" style={tunda(1.5)}>
          <IkonMakanan jenis="sayur" x={70} y={168} ukuran={84} />
          <IkonMakanan jenis="sayur" x={130} y={178} ukuran={92} />
          <IkonMakanan jenis="sayur" x={196} y={166} ukuran={78} />
        </g>

        {/* minyak (tetes kecil) */}
        <g className="isi-piring" style={tunda(2.1)}>
          <IkonMakanan jenis="minyak" x={242} y={138} ukuran={30} />
        </g>
      </svg>

      {LABEL.map((l) => (
        <span
          key={l.sub}
          className={`label-porsi absolute flex items-center gap-2 rounded-2xl bg-white py-1.5 pr-3 pl-1.5 text-xs whitespace-nowrap text-ink shadow-[0_10px_24px_rgba(5,30,18,0.28)] ${l.posisi}`}
          style={tunda(l.t)}
        >
          <span className="grid size-8 place-items-center rounded-xl bg-lime-soft">
            <IkonTangan jenis={l.tangan} className="size-6" />
          </span>
          <span className="leading-tight">
            <b className="block text-[13px] font-extrabold">{l.teks}</b>
            <span className="text-muted">{l.sub}</span>
          </span>
        </span>
      ))}
    </div>
  );
}
