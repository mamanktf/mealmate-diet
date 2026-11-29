import Link from "next/link";
import { Cpu } from "lucide-react";
import { JudulHalaman } from "@/components/admin/ui";
import { PohonRule } from "@/components/admin/PohonRule";
import { tulisRule } from "@/lib/engine/forward-chaining";
import { pohonRule } from "@/lib/engine/basis-pengetahuan";
import { ambilBasisPengetahuan } from "@/lib/data";

const JENIS = [
  { j: "G", judul: "Premis: tujuan", warna: "bg-sun-100 text-sun-700" },
  { j: "I", judul: "Premis: kategori IMT (dihitung)", warna: "bg-sun-100 text-sun-700" },
  { j: "L", judul: "Premis: tingkat aktivitas", warna: "bg-sun-100 text-sun-700" },
  { j: "A", judul: "Premis: bahan tersedia", warna: "bg-sun-100 text-sun-700" },
  { j: "B", judul: "Premis: belanja & budget", warna: "bg-sun-100 text-sun-700" },
  { j: "W", judul: "Premis: waktu masak", warna: "bg-sun-100 text-sun-700" },
  { j: "Z", judul: "Subgoal: rule pengaman", warna: "bg-brand-50 text-brand-800" },
  { j: "D", judul: "Subgoal: strategi gizi", warna: "bg-brand-50 text-brand-800" },
  { j: "H", judul: "Subgoal: kelas energi menu", warna: "bg-brand-50 text-brand-800" },
  { j: "O", judul: "Konklusi: program olahraga", warna: "bg-brand-600 text-white" },
  { j: "C", judul: "Konklusi: jenis camilan", warna: "bg-brand-600 text-white" },
  { j: "S", judul: "Subgoal: kemampuan belanja", warna: "bg-brand-50 text-brand-800" },
  { j: "T", judul: "Subgoal: kecukupan waktu", warna: "bg-brand-50 text-brand-800" },
  { j: "K", judul: "Subgoal: bahan bisa didapat", warna: "bg-brand-50 text-brand-800" },
  { j: "P", judul: "Konklusi: menu", warna: "bg-brand-600 text-white" },
] as const;

const ALGORITMA = [
  "Catat semua fakta yang diinput oleh user.",
  "Catat semua rule yang bagian premisnya menggunakan fakta tersebut ke dalam Queue Q.",
  "Sampai Q kosong: analisis rule pertama pada Q. Jika premis tidak terpenuhi, hapus dari Q. Jika terpenuhi, catat konklusinya, masukkan rule yang memakai konklusi tersebut ke Q (jika belum ada), lalu hapus rule awal dari Q.",
  "Konklusi akhir diperoleh: menu (P), program olahraga (O), dan jenis camilan (C).",
];

export default async function AdminAturan() {
  const bp = await ambilBasisPengetahuan();
  const kelompok = ["Strategi", "Olahraga", "Camilan", "Waktu", "Belanja", "Bahan", "Menu"];
  const pohon = [
    ...["O1", "O2", "O3"].map((k) => ({ id: -Number(k[1]), nama: bp.label.get(k)!.replace("Program olahraga ", "Olahraga "), kode: k, pohon: pohonRule(bp, k) })),
    ...bp.menus.map((m) => ({ id: m.id, nama: m.nama, kode: bp.kodeMenu.get(m.id)!, pohon: pohonRule(bp, bp.kodeMenu.get(m.id)!) })),
  ];

  return (
    <>
      <JudulHalaman
        judul="Data Aturan"
        sub={`${bp.fakta.length} kode fakta dan ${bp.rules.length} rule. Rule menu dan bahan dibuat otomatis dari data, jadi ubah menu atau bahan untuk mengubah rule.`}
        aksi={<Link href="/admin/simulasi" className="btn-secondary btn-md"><Cpu className="size-4" />Simulasi inferensi</Link>}
      />

      <section className="rounded-2xl bg-ink p-5 text-white">
        <h2 className="font-bold">Algoritma forward chaining (SBP Pertemuan 9)</h2>
        <ol className="mt-4 grid gap-3 md:grid-cols-4">
          {ALGORITMA.map((a, i) => (
            <li key={i} className="rounded-xl bg-white/6 p-3.5">
              <span className="grid size-7 place-items-center rounded-full bg-brand-500 text-xs font-bold">{i + 1}</span>
              <p className="mt-2 text-[13px] leading-relaxed text-white/80">{a}</p>
            </li>
          ))}
        </ol>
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
                    <span className={`w-9 shrink-0 rounded py-px text-center font-mono text-[11px] font-bold ${warna}`}>{f.kode}</span>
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
        {kelompok.map((k) => (
          <div key={k} className="overflow-hidden rounded-xl border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line bg-soft px-4 py-3">
              <h3 className="text-sm font-bold">Rule {k.toLowerCase()}</h3>
              <span className="text-xs text-muted">{bp.rules.filter((r) => r.kelompok === k).length} rule</span>
            </div>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-line">
                {bp.rules.filter((r) => r.kelompok === k).map((r) => (
                  <tr key={r.kode}>
                    <td className="w-16 px-4 py-2.5 align-top font-mono font-bold">{r.kode}</td>
                    <td className="px-4 py-2.5 font-mono text-[13px] break-all">{tulisRule(r).replace(`${r.kode} = `, "")}</td>
                    <td className="hidden px-4 py-2.5 text-muted lg:table-cell">{r.keterangan}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-lg font-bold">3. Tree berdasarkan rule base</h2>
      <p className="mt-1 text-sm text-muted">Pilih konklusi untuk melihat hubungan subgoal, rule, dan premisnya.</p>
      <PohonRule data={pohon} />
    </>
  );
}
