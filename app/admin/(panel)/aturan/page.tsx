import Link from "next/link";
import { Cpu } from "lucide-react";
import { JudulHalaman } from "@/components/admin/ui";
import { PohonRule } from "@/components/admin/PohonRule";
import { tulisRule } from "@/lib/engine/forward-chaining";
import { KELOMPOK, pohonRule, type JenisFakta } from "@/lib/engine/basis-pengetahuan";
import { PETA_SUMBER } from "@/lib/engine/sumber";
import { ambilBasisPengetahuan } from "@/lib/data";

const PREMIS = "bg-sun-100 text-sun-700";
const SUBGOAL = "bg-brand-50 text-brand-800";
const KONKLUSI = "bg-hutan text-lime";
const JENIS: { j: JenisFakta; judul: string; warna: string }[] = [
  { j: "G", judul: "Premis: program", warna: PREMIS },
  { j: "I", judul: "Premis: kategori IMT (dihitung)", warna: PREMIS },
  { j: "L", judul: "Premis: tingkat aktivitas", warna: PREMIS },
  { j: "E", judul: "Premis: kelas target energi (dihitung)", warna: PREMIS },
  { j: "M", judul: "Premis: frekuensi makan", warna: PREMIS },
  { j: "X", judul: "Premis: latihan beban", warna: PREMIS },
  { j: "Z", judul: "Subgoal: rule pengaman", warna: SUBGOAL },
  { j: "D", judul: "Subgoal: strategi", warna: SUBGOAL },
  { j: "KB", judul: "Subgoal: porsi karbohidrat", warna: SUBGOAL },
  { j: "PR", judul: "Subgoal: porsi protein", warna: SUBGOAL },
  { j: "LM", judul: "Subgoal: batas minyak", warna: SUBGOAL },
  { j: "SY", judul: "Konklusi: sayur", warna: KONKLUSI },
  { j: "BH", judul: "Konklusi: buah", warna: KONKLUSI },
  { j: "O", judul: "Konklusi: program olahraga", warna: KONKLUSI },
  { j: "P", judul: "Konklusi: paket porsi akhir", warna: KONKLUSI },
];

const ALGORITMA = [
  "Catat semua fakta yang diinput oleh user (G, I, L, E, M, X). I dan E dihitung dari BB, TB, dan target energi.",
  "Catat semua rule yang bagian premisnya menggunakan fakta tersebut ke dalam Queue Q.",
  "Sampai Q kosong: analisis rule pertama pada Q. Jika premis tidak terpenuhi, hapus dari Q. Jika terpenuhi, catat konklusinya, masukkan rule yang memakai konklusi tersebut ke Q (jika belum ada), lalu hapus rule awal dari Q.",
  "Konklusi akhir diperoleh: paket porsi (P), sayur & buah (SY, BH), dan program olahraga (O).",
];

export default async function AdminAturan() {
  const bp = await ambilBasisPengetahuan();
  const pohon = [
    ...[...bp.paket.keys()].map((k) => ({ nama: bp.label.get(k)!.replace("Paket porsi: ", ""), kode: k, pohon: pohonRule(bp, k) })),
    ...["SY1", "BH1", "O1", "O2", "O3", "O4", "O5"].map((k) => ({ nama: bp.label.get(k)!, kode: k, pohon: pohonRule(bp, k) })),
  ];

  return (
    <>
      <JudulHalaman
        judul="Data Aturan"
        sub={`${bp.fakta.length} kode fakta dan ${bp.rules.length} rule (${bp.paket.size} rule paket porsi dibuat otomatis). Rule tidak disimpan di database.`}
        aksi={<Link href="/admin/simulasi" className="btn-secondary btn-md"><Cpu className="size-4" />Simulasi inferensi</Link>}
      />

      <section className="rounded-2xl bg-hutan p-5 text-white">
        <h2 className="font-bold">Algoritma forward chaining (SBP Pertemuan 9)</h2>
        <ol className="mt-4 grid gap-3 md:grid-cols-4">
          {ALGORITMA.map((a, i) => (
            <li key={i} className="rounded-xl bg-white/6 p-3.5">
              <span className="grid size-7 place-items-center rounded-full bg-lime text-xs font-bold text-hutan">{i + 1}</span>
              <p className="mt-2 text-[13px] leading-relaxed text-white/80">{a}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-xs text-white/60">
          Sebelum inferensi (bukan rule): IMT, BMR Mifflin-St Jeor, TDEE (PAL), target kalori & protein. Setelah inferensi (bukan rule):
          konversi porsi ke tangan/rumahan/gram, jadwal makan, total vs target + saran camilan, program olahraga mingguan.
        </p>
      </section>

      <h2 className="mt-10 text-lg font-bold">1. Pengkodean fakta</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {JENIS.map(({ j, judul, warna }) => {
          const isi = bp.fakta.filter((f) => f.jenis === j);
          return (
            <div key={j} className="rounded-xl border border-line bg-white p-4">
              <h3 className="text-sm font-bold">{judul}</h3>
              <ul className={`mt-2 space-y-1 ${isi.length > 6 ? "max-h-48 overflow-y-auto pr-2" : ""}`}>
                {isi.map((f) => (
                  <li key={f.kode} className="flex items-start gap-2 text-[13px]">
                    <span className={`w-10 shrink-0 rounded py-px text-center font-mono text-[11px] font-bold ${warna}`}>{f.kode}</span>
                    <span>{f.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <h2 className="mt-10 text-lg font-bold">2. Rule pada knowledge base</h2>
      <div className="mt-3 space-y-5">
        {KELOMPOK.map((k) => {
          const isi = bp.rules.filter((r) => r.kelompok === k);
          return (
            <div key={k} className="overflow-hidden rounded-xl border border-line bg-white">
              <div className="flex items-center justify-between border-b border-line bg-soft px-4 py-3">
                <h3 className="text-sm font-bold">Rule {k.toLowerCase()}</h3>
                <span className="text-xs text-muted">{isi.length} rule</span>
              </div>
              <div className={`overflow-x-auto ${k === "Paket porsi" ? "max-h-[420px] overflow-y-auto" : ""}`}>
                <table className="w-full min-w-[640px] text-sm">
                  <tbody className="divide-y divide-line">
                    {isi.map((r) => (
                      <tr key={r.kode}>
                        <td className="w-16 px-4 py-2.5 align-top font-mono font-bold">{r.kode}</td>
                        <td className="px-4 py-2.5 align-top font-mono text-[13px]">{tulisRule(r).replace(`${r.kode} = `, "")}</td>
                        <td className="px-4 py-2.5 align-top text-[13px] text-muted">{r.keterangan}</td>
                        <td className="w-48 px-4 py-2.5 align-top text-xs text-muted">{r.sumber.map((s) => PETA_SUMBER.get(s)?.singkat ?? s).join("; ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      <h2 className="mt-10 text-lg font-bold">3. Tree berdasarkan rule base</h2>
      <p className="mt-1 text-sm text-muted">Pilih konklusi untuk melihat hubungan subgoal, rule, dan premisnya. Fakta yang bisa dihasilkan beberapa rule ditampilkan sebagai cabang &ldquo;atau&rdquo;.</p>
      <PohonRule data={pohon} />
    </>
  );
}
