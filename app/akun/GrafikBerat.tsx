"use client";

import { useState } from "react";

type Titik = { tanggal: string; berat: number }; // tanggal "YYYY-MM-DD", urut naik

const L = 600, T = 220, KIRI = 40, KANAN = 16, ATAS = 16, BAWAH = 28;
const tgl = (s: string) => new Date(`${s}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short" });

/** Grafik garis berat badan (satu seri): garis 2px, titik 8px, grid tipis, tooltip saat disentuh/hover. */
export function GrafikBerat({ data }: { data: Titik[] }) {
  const [aktif, setAktif] = useState<number | null>(null);
  if (data.length === 0) return <p className="rounded-xl bg-soft p-4 text-sm text-muted">Belum ada catatan. Tambahkan berat badanmu minggu ini.</p>;

  const min = Math.floor(Math.min(...data.map((d) => d.berat)) - 1);
  const maks = Math.ceil(Math.max(...data.map((d) => d.berat)) + 1);
  const t0 = new Date(data[0].tanggal).getTime();
  const t1 = new Date(data[data.length - 1].tanggal).getTime();
  const x = (s: string) => (t1 === t0 ? (KIRI + L - KANAN) / 2 : KIRI + ((new Date(s).getTime() - t0) / (t1 - t0)) * (L - KIRI - KANAN));
  const y = (b: number) => ATAS + ((maks - b) / (maks - min)) * (T - ATAS - BAWAH);
  const grid = [0, 1, 2, 3].map((i) => Math.round((min + ((maks - min) * i) / 3) * 10) / 10);
  const garis = data.map((d, i) => `${i ? "L" : "M"}${x(d.tanggal).toFixed(1)} ${y(d.berat).toFixed(1)}`).join(" ");
  const a = aktif !== null ? data[aktif] : null;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${L} ${T}`} className="h-auto w-full" role="img" aria-label={`Grafik berat badan, ${data.length} catatan, terakhir ${data[data.length - 1].berat} kg`} onMouseLeave={() => setAktif(null)}>
        {grid.map((g) => (
          <g key={g}>
            <line x1={KIRI} x2={L - KANAN} y1={y(g)} y2={y(g)} stroke="#e2e5dc" strokeWidth="1" />
            <text x={KIRI - 8} y={y(g) + 4} textAnchor="end" fontSize="11" fill="#5f6b64">{g.toLocaleString("id-ID")}</text>
          </g>
        ))}
        <text x={KIRI} y={T - 8} fontSize="11" fill="#5f6b64">{tgl(data[0].tanggal)}</text>
        {data.length > 1 && <text x={L - KANAN} y={T - 8} textAnchor="end" fontSize="11" fill="#5f6b64">{tgl(data[data.length - 1].tanggal)}</text>}
        {a && <line x1={x(a.tanggal)} x2={x(a.tanggal)} y1={ATAS} y2={T - BAWAH} stroke="#acd5b5" strokeWidth="1" strokeDasharray="3 3" />}
        <path d={garis} fill="none" stroke="#0f3d2a" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => (
          <g key={d.tanggal}>
            <circle cx={x(d.tanggal)} cy={y(d.berat)} r={aktif === i ? 6 : 4} fill="#0f3d2a" stroke="#ffffff" strokeWidth="2" />
            {/* area sentuh lebih besar dari titiknya */}
            <circle
              cx={x(d.tanggal)} cy={y(d.berat)} r="16" fill="transparent"
              onMouseEnter={() => setAktif(i)} onFocus={() => setAktif(i)} onBlur={() => setAktif(null)} onClick={() => setAktif(i)}
              tabIndex={0} aria-label={`${tgl(d.tanggal)}: ${d.berat} kg`}
            />
          </g>
        ))}
      </svg>
      {a && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-lg bg-ink px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg"
          style={{ left: `${(x(a.tanggal) / L) * 100}%`, top: `${(y(a.berat) / T) * 100}%`, marginTop: -10 }}
        >
          <b>{a.berat.toLocaleString("id-ID")} kg</b> · {tgl(a.tanggal)}
        </div>
      )}
    </div>
  );
}
