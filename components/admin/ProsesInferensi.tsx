"use client";

import { useState } from "react";
import { BookOpenCheck, Info, X } from "lucide-react";
import type { HasilFC } from "@/lib/engine/forward-chaining";

type RuleInfo = { kode: string; teks: string };

/** Tabel proses inferensi seperti di slide: fakta awal, Q awal, iterasi No | Q | R | K, konklusi akhir. */
export function ProsesInferensi({ fc, label, rules }: { fc: HasilFC; label: Record<string, string>; rules: RuleInfo[] }) {
  const [hanyaTerpicu, setHanyaTerpicu] = useState(false);
  const ruleMap = new Map(rules.map((r) => [r.kode, r]));
  const baris = hanyaTerpicu ? fc.iterasi.filter((i) => i.k) : fc.iterasi;
  // konklusi akhir: paket porsi (P), sayur & buah (SY, BH), program olahraga (O)
  const konklusiAkhir = fc.konklusiBaru.filter((k) => /^(P|O|SY|BH)\d/.test(k));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-3">
        <Langkah n={1} judul="Catat fakta dari user">
          <div className="mt-3 flex flex-wrap gap-1.5">
            {fc.faktaAwal.map((f) => (
              <span key={f} className="inline-flex items-center gap-1 rounded-lg bg-sun-50 px-2 py-1 text-xs ring-1 ring-sun-100">
                <b className="font-mono">{f}</b> <span className="text-sun-700">{label[f]}</span>
              </span>
            ))}
          </div>
        </Langkah>
        <Langkah n={2} judul="Rule yang premisnya memakai fakta masuk ke Queue Q">
          <p className="mt-3 font-mono text-sm leading-relaxed font-semibold break-words">Q = {fc.qAwal.join(", ")}</p>
        </Langkah>
        <Langkah n={4} judul="Konklusi akhir">
          <div className="mt-3 space-y-1.5">
            {konklusiAkhir.map((k) => (
              <p key={k} className="flex items-center gap-2 text-sm">
                <span className="rounded-md bg-hutan px-1.5 py-0.5 font-mono text-xs font-bold text-lime">{k}</span> {label[k]}
              </p>
            ))}
            {konklusiAkhir.length === 0 && <p className="text-sm text-muted">Tidak ada konklusi paket porsi (P), sayur & buah, atau olahraga (O).</p>}
          </div>
        </Langkah>
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-bold">Langkah 3 · Iterasi Queue ({fc.iterasi.length} iterasi)</h2>
            <p className="text-sm text-muted">Rule pertama pada Q dianalisis. Jika premis terpenuhi, konklusi dicatat dan rule yang memakainya masuk ke Q.</p>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={hanyaTerpicu} onChange={(e) => setHanyaTerpicu(e.target.checked)} className="size-4 accent-brand-600" />
            Hanya yang menghasilkan konklusi
          </label>
        </div>
        <div className="max-h-[600px] overflow-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="sticky top-0 z-10 bg-soft text-left text-xs font-semibold tracking-wide text-muted uppercase">
              <tr>
                <th className="w-14 px-4 py-3">No</th>
                <th className="px-4 py-3">Q</th>
                <th className="w-[40%] px-4 py-3">R</th>
                <th className="w-52 px-4 py-3">K</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {baris.map((it) => (
                <tr key={it.no} className={it.k ? "bg-brand-50/40" : ""}>
                  <td className="px-4 py-2.5 text-muted">{it.no}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-muted">
                    <span className="font-bold text-ink">{it.q[0]}</span>
                    {it.q.length > 1 && `, ${it.q.slice(1, 6).join(", ")}`}
                    {it.q.length > 6 && <span className="ml-1 rounded bg-soft px-1">+{it.q.length - 6}</span>}
                  </td>
                  <td className="px-4 py-2.5">
                    <p className="font-mono text-xs font-semibold break-all">{ruleMap.get(it.r)?.teks}</p>
                    {it.ditambahkan.length > 0 && <p className="mt-0.5 text-xs text-muted">→ masuk Q: {it.ditambahkan.join(", ")}</p>}
                  </td>
                  <td className="px-4 py-2.5">
                    {it.k ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="rounded-md bg-hutan px-1.5 py-0.5 font-mono text-xs font-bold text-lime">{it.k}</span>
                        <span className="text-xs text-brand-800">{label[it.k]}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-muted">
                        <X className="size-3.5" /> {it.terpenuhi ? "sudah ada" : "premis tidak terpenuhi"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-white p-5">
        <p className="flex items-center gap-2 text-sm font-bold"><BookOpenCheck className="size-4 text-brand-600" /> Fakta akhir di working memory</p>
        <p className="mt-2 font-mono text-xs leading-relaxed break-words text-muted">{fc.fakta.join(", ")}</p>
        <p className="mt-3 flex items-start gap-2 text-xs text-muted">
          <Info className="mt-px size-3.5 shrink-0" /> Rule yang konklusinya sudah menjadi fakta tidak dimasukkan lagi ke Q agar proses tidak berulang tanpa akhir.
        </p>
      </div>
    </div>
  );
}

function Langkah({ n, judul, children }: { n: number; judul: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <p className="text-xs font-bold tracking-wider text-brand-600 uppercase">Langkah {n}</p>
      <p className="mt-1 font-bold">{judul}</p>
      {children}
    </div>
  );
}
