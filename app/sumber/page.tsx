import { ExternalLink, PlayCircle } from "lucide-react";
import { Footer, Navbar } from "@/components/Navbar";
import { ambilSemuaMenu } from "@/lib/data";
import { SUMBER, VIDEO_ADE_RAI, type Sumber } from "@/lib/engine/sumber";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sumber – Kepalin" };

const KELOMPOK: { id: Sumber["kelompok"]; judul: string; sub: string }[] = [
  { id: "pakar", judul: "Pakar & dokter gizi", sub: "Takaran tangan yang dipakai di aturan porsi Kepalin." },
  { id: "jurnal", judul: "Jurnal ilmiah", sub: "Dasar protein, kecepatan turun/naik berat, dan keterbatasan takaran tangan." },
  { id: "pedoman", judul: "Pedoman resmi", sub: "Porsi standar, data gizi bahan, kategori IMT, dan aktivitas fisik." },
  { id: "perhitungan", judul: "Rumus & data pendukung", sub: "Dipakai untuk menghitung kebutuhan energi sebelum aturan dijalankan." },
];

export default async function SumberPage() {
  const menus = await ambilSemuaMenu({ hanyaAktif: true });
  const resep = menus.filter((m) => m.sumberResep);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 pt-10 pb-20 sm:px-6">
        <p className="text-sm font-semibold text-brand-500">Sumber</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Dari mana takaran Kepalin berasal</h1>
        <p className="mt-3 leading-relaxed text-muted">
          Takaran porsi di Kepalin diambil dari saran dokter spesialis gizi dan Ade Rai, lalu dihitung dengan rumus dan pedoman di bawah.
          Rekomendasi bersifat umum, bukan pengganti saran ahli gizi atau dokter.
        </p>

        {KELOMPOK.map((k) => (
          <section key={k.id} className="mt-10">
            <h2 className="text-xl font-extrabold">{k.judul}</h2>
            <p className="mt-1 text-sm text-muted">{k.sub}</p>
            <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white">
              {SUMBER.filter((s) => s.kelompok === k.id).map((s) => (
                <li key={s.id} className="p-4">
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noreferrer" className="group inline-flex items-start gap-1.5 font-semibold break-words hover:text-brand-600">
                      {s.judul} <ExternalLink className="mt-1 size-3.5 shrink-0 text-muted group-hover:text-brand-500" />
                    </a>
                  ) : (
                    <p className="font-semibold">{s.judul}</p>
                  )}
                  <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-sm text-muted">
                    {s.poin.map((x) => <li key={x}>{x}</li>)}
                  </ul>
                </li>
              ))}
              {k.id === "pakar" && (
                <li className="flex items-start gap-3 p-4">
                  <PlayCircle className="mt-0.5 size-5 shrink-0 text-danger-500" />
                  <div>
                    <p className="font-semibold">Video YouTube channel &ldquo;{VIDEO_ADE_RAI.channel}&rdquo;</p>
                    {VIDEO_ADE_RAI.url ? (
                      <a href={VIDEO_ADE_RAI.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand-600">Tonton video</a>
                    ) : (
                      <p className="text-sm text-muted">{VIDEO_ADE_RAI.teks}</p>
                    )}
                  </div>
                </li>
              )}
            </ul>
          </section>
        ))}

        <section className="mt-10 rounded-2xl bg-sun-50 p-5 text-sm leading-relaxed text-sun-700">
          <h2 className="text-base font-extrabold">Keterbatasan</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Takaran tangan praktis tetapi kurang akurat dibanding takaran rumahan atau timbangan (Gibson dkk. 2016), jadi kalori yang tampil adalah perkiraan.</li>
            <li>Kebutuhan energi dari rumus Mifflin-St Jeor juga perkiraan. Pantau berat badan tiap 1–2 minggu, lalu sesuaikan nasi ½ kepalan.</li>
            <li>Tidak untuk ibu hamil/menyusui, penderita penyakit tertentu (diabetes, ginjal, jantung, dll.), atau usia di bawah 18 tahun.</li>
          </ul>
        </section>

        {resep.length > 0 && (
          <section className="mt-10">
            <h2 className="text-xl font-extrabold">Ide masakan</h2>
            <p className="mt-1 text-sm text-muted">Contoh masakan untuk tiap lauk diadaptasi dari resep berikut:</p>
            <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white text-sm">
              {resep.map((m) => (
                <li key={m.id} className="flex flex-col gap-0.5 p-3.5 sm:flex-row sm:gap-3">
                  <span className="shrink-0 font-semibold sm:w-44">{m.nama}</span>
                  <span className="min-w-0 break-words text-muted">{m.sumberResep}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
