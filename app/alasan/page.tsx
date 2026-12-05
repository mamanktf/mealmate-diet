// Halaman "Pilihan lauk & Kenapa ini?": tukar lauk/nasi/sayur/buah dengan takaran setara,
// dan alasan porsi dalam bahasa sehari-hari dari rule yang terpenuhi, beserta sumbernya.

import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, Clock, ExternalLink } from "lucide-react";
import { Footer, Navbar } from "@/components/Navbar";
import { IkonMakanan } from "@/components/IkonMakanan";
import { CAMILAN } from "@/lib/engine/camilan";
import { giziBahan, giziLauk, giziPenggantiKarbo, KARBO, SAYUR, SAYUR_TAKARAN, type JenisIkon } from "@/lib/engine/porsi";
import { PETA_SUMBER } from "@/lib/engine/sumber";
import { bacaInput, keQuery } from "@/lib/query";
import { cariRekomendasi } from "@/lib/rekomendasi";
import { PROGRAM_LABEL } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pilihan Lauk & Kenapa Ini? – Kepalin" };

const JUDUL_KELOMPOK: Record<string, string> = {
  Strategi: "Arah programmu",
  Karbohidrat: "Nasi & karbohidrat",
  Protein: "Lauk",
  "Sayur & buah": "Sayur & buah",
  Minyak: "Minyak",
  Olahraga: "Olahraga",
  "Paket porsi": "Isi piring akhir",
};
const BUAH = ["pisang", "jeruk", "pepaya", "apel", "semangka"];
const IKON_BUAH: Partial<Record<string, JenisIkon>> = { pisang: "pisang" };

export default async function AlasanPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const input = bacaInput(sp);
  if (!input) redirect("/cari");
  const { bp, hasil } = await cariRekomendasi(input);
  const { ringkasan: r, paket } = hasil;
  if (!paket) redirect(`/hasil?${keQuery(input)}`);

  const lauk = giziLauk(bp.bahan, paket.pr);
  const kepalan = KARBO[paket.kb].kepalan;
  const pengganti = giziPenggantiKarbo(bp.bahan);
  const sayur = SAYUR.map((n) => ({ nama: n, ...giziBahan(bp.bahan, n) }));
  const ideMasakan = (namaBahan: string) => bp.menus.filter((m) => m.bahan.some((b) => b.peran === "utama" && b.nama === namaBahan));
  const kelompok = [...new Set(hasil.alasan.map((a) => a.kelompok))];
  const p = PROGRAM_LABEL[r.strategi];

  return (
    <>
      <Navbar cta={false} />
      <main className="mx-auto max-w-4xl px-4 pt-5 pb-20 sm:px-6">
        <Link href={`/hasil?${keQuery(input)}`} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
          <ChevronLeft className="size-4" /> Kembali ke porsimu
        </Link>
        <h1 className="mt-3 text-[26px] font-extrabold tracking-tight sm:text-3xl">Pilihan lauk & kenapa porsinya begini</h1>
        <p className="mt-1.5 text-muted">Program {p.judul.toLowerCase()} · target {r.targetKalori.toLocaleString("id-ID")} kkal dan {r.targetProtein} g protein sehari.</p>

        {/* ---------- Pilihan lauk ---------- */}
        <section className="mt-8">
          <h2 className="text-xl font-extrabold">Lauk yang bisa kamu pilih</h2>
          <p className="mt-1 text-sm text-muted">Takaranmu {paket.pr === "PR1" ? "1 telapak tangan (tanpa jari)" : "1½–2 telapak tangan"} per makan. Semua di bawah setara takaran itu.</p>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-2.5 sm:grid-cols-2">
            {lauk.map((l) => {
              const ide = ideMasakan(l.bahan);
              return (
                <div key={l.id} className="rounded-2xl border border-line bg-white p-3.5">
                  <div className="flex items-center gap-3">
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-rose-50"><IkonMakanan jenis={l.ikon} className="size-11" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="font-extrabold">{l.nama}</p>
                      <p className="text-[13px]">{l.rumahan[paket.pr]} <span className="text-muted">· {paket.pr === "PR1" ? "100 g" : "150–200 g"}</span></p>
                    </div>
                    <div className="shrink-0 text-right text-xs tabular-nums">
                      <p className="font-extrabold">{l.energi} kkal</p>
                      <p className="text-muted">{l.protein} g protein</p>
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs text-muted">Cara masak: {l.masak}.</p>
                  {ide.length > 0 && (
                    <p className="mt-1.5 flex flex-wrap gap-1">
                      {ide.slice(0, 3).map((m) => (
                        <span key={m.id} className="inline-flex items-center gap-1 rounded-full bg-cream px-2 py-0.5 text-[11px]">
                          {m.nama} <Clock className="size-3 text-muted" /> {m.waktuMasak}′
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <section>
            <h2 className="text-lg font-extrabold">Pengganti nasi</h2>
            <p className="mt-1 text-sm text-muted">Setara energi dengan nasimu ({KARBO[paket.kb].takaran.tangan}, ±{Math.round(kepalan * 175)} kkal).</p>
            <ul className="mt-3 space-y-2">
              <li className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                <IkonMakanan jenis="nasi" className="size-10 shrink-0" />
                <span className="min-w-0 flex-1 text-[13px]"><b className="block text-sm">Nasi putih</b>{KARBO[paket.kb].takaran.rumahan} · {KARBO[paket.kb].takaran.gram}</span>
              </li>
              {pengganti.map((g) => {
                const gram = Math.round((g.gram * kepalan) / 5) * 5;
                const buah = Math.round((gram / g.gramPerBuah) * 2) / 2;
                return (
                  <li key={g.nama} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                    <IkonMakanan jenis={g.ikon} className="size-10 shrink-0" />
                    <span className="min-w-0 flex-1 text-[13px]"><b className="block text-sm">{g.nama}</b>±{buah.toLocaleString("id-ID")} {g.satuan} · ±{gram} g</span>
                  </li>
                );
              })}
            </ul>
          </section>
          <section>
            <h2 className="text-lg font-extrabold">Sayur & buah</h2>
            <p className="mt-1 text-sm text-muted">Sayur {SAYUR_TAKARAN.tangan} ({SAYUR_TAKARAN.rumahan}) tiap makan, boleh lebih. Buah 1 kepalan sehari.</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {sayur.map((s) => (
                <span key={s.nama} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white py-1 pr-3 pl-1 text-[13px]">
                  <IkonMakanan jenis="sayur" className="size-6" /> {s.nama} <span className="text-xs text-muted">{Math.round(s.energi)} kkal/100 g</span>
                </span>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {BUAH.map((id) => CAMILAN.find((c) => c.id === id)).filter((c) => !!c).map((c) => (
                <span key={c.id} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white py-1 pr-3 pl-1.5 text-[13px]">
                  {IKON_BUAH[c.id] ? <IkonMakanan jenis={IKON_BUAH[c.id]!} className="size-6" /> : <span className="emoji text-base">{c.ikon}</span>} {c.nama} <span className="text-xs text-muted">{c.takaran}</span>
                </span>
              ))}
            </div>
          </section>
        </div>

        {/* ---------- Kenapa ini? ---------- */}
        <section className="mt-10">
          <h2 className="text-xl font-extrabold">Kenapa porsinya begini?</h2>
          <p className="mt-1 text-sm text-muted">Disusun dari aturan para pakar yang cocok dengan profilmu, urut sesuai cara sistem menyimpulkannya.</p>

          <div className="mt-4 rounded-2xl bg-cream p-4 text-[13px] leading-relaxed ring-1 ring-line">
            <b className="block text-sm">Dihitung dulu dari profilmu</b>
            IMT kamu {r.imt.toLocaleString("id-ID")} ({r.kategoriImt.toLowerCase()}). Kebutuhan energimu sehari sekitar {r.tdee.toLocaleString("id-ID")} kkal
            (rumus Mifflin-St Jeor dikali faktor aktivitas), jadi target untuk program ini {r.targetKalori.toLocaleString("id-ID")} kkal
            {r.kaloriDibatasi ? " (dinaikkan ke batas aman minimum)" : ""} dan protein {r.targetProtein} g.
            <span className="mt-1 block text-xs text-muted">Sumber: {["mifflin", "fao-pal", "aha2013", "kemenkes-imt"].map((id) => PETA_SUMBER.get(id)!.singkat).join(" · ")}</span>
          </div>

          <div className="mt-4 space-y-5">
            {kelompok.map((k) => (
              <div key={k}>
                <h3 className="text-sm font-bold tracking-wide text-brand-600 uppercase">{JUDUL_KELOMPOK[k] ?? k}</h3>
                <ul className="mt-2 space-y-2">
                  {hasil.alasan.filter((a) => a.kelompok === k).map((a) => (
                    <li key={a.rule} className="rounded-2xl border border-line bg-white p-3.5">
                      <p className="text-[14px] leading-relaxed">{a.alasan}</p>
                      <p className="mt-2 flex flex-wrap gap-1.5">
                        {a.sumber.map((id) => {
                          const s = PETA_SUMBER.get(id)!;
                          return s.url ? (
                            <a key={id} href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full bg-lime-soft px-2.5 py-0.5 text-[11px] font-semibold text-hutan hover:bg-lime">
                              {s.singkat} <ExternalLink className="size-3" />
                            </a>
                          ) : <span key={id} className="rounded-full bg-soft px-2.5 py-0.5 text-[11px] font-semibold text-muted">{s.singkat}</span>;
                        })}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-muted">
            Takaran tangan bersifat perkiraan dan bisa berbeda tiap orang (Gibson dkk. 2016). Rekomendasi ini umum, bukan pengganti saran ahli gizi atau dokter.{" "}
            <Link href="/sumber" className="font-semibold text-brand-600">Lihat semua sumber</Link>
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
