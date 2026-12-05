import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUp, Equal, Quote, Stethoscope } from "lucide-react";
import { Footer } from "@/components/Navbar";
import { Logo } from "@/components/Logo";
import { PiringAnimasi } from "@/components/PiringAnimasi";
import { IkonMakanan } from "@/components/IkonMakanan";
import { IkonTangan, type JenisTangan } from "@/components/IkonTangan";
import type { JenisIkon } from "@/lib/engine/porsi";

export const dynamic = "force-dynamic";

const TAKARAN: { tangan: JenisTangan; takaran: string; untuk: string; ikon: JenisIkon; ket: string }[] = [
  { tangan: "kepalan", takaran: "Kepalan", untuk: "Nasi & karbohidrat", ikon: "nasi", ket: "½–2 kepalan per makan, sesuai programmu" },
  { tangan: "telapak", takaran: "Telapak tanpa jari", untuk: "Lauk (protein)", ikon: "ayam", ket: "1 sampai 2 telapak per makan" },
  { tangan: "terbuka", takaran: "2 telapak terbuka", untuk: "Sayur", ikon: "sayur", ket: "minimal segini, boleh lebih" },
  { tangan: "jempol", takaran: "Ruas jempol", untuk: "Minyak", ikon: "minyak", ket: "1–2 sendok teh per makan" },
];

const PROGRAM = [
  { nilai: "diet", judul: "Diet", isi: "Turunkan berat pelan-pelan tanpa kelaparan", ikon: ArrowDown, warna: "bg-lime-soft", ikonWarna: "bg-hutan text-lime" },
  { nilai: "jaga", judul: "Jaga berat", isi: "Makan seimbang supaya berat tetap stabil", ikon: Equal, warna: "bg-brand-50", ikonWarna: "bg-brand-500 text-white" },
  { nilai: "bulking", judul: "Bulking", isi: "Tambah otot dengan porsi lebih besar", ikon: ArrowUp, warna: "bg-sun-50", ikonWarna: "bg-sun-700 text-white" },
];

export default function Beranda() {
  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden rounded-b-[32px] bg-hutan text-white">
        <div className="pointer-events-none absolute -top-32 -right-24 size-[420px] rounded-full bg-hutan-2 blur-2xl" />
        <header className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <Logo kecil terang />
          <nav className="flex items-center gap-1 text-sm font-semibold text-brand-100">
            <Link href="/sumber" className="rounded-lg px-3 py-2 hover:bg-white/10">Sumber</Link>
          </nav>
        </header>

        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-5 pt-4 pb-10 sm:px-6 md:grid-cols-[1.05fr_1fr] md:gap-10 md:pt-8 md:pb-16">
          <div className="animasi-naik">
            <span className="inline-flex rounded-full bg-lime px-3 py-1.5 text-xs font-bold text-hutan">Diet · Jaga berat · Bulking</span>
            <h1 className="mt-4 text-[34px] leading-[1.08] font-extrabold tracking-tight sm:text-5xl">
              Takar porsi makan pakai <span className="text-lime">tanganmu sendiri.</span>
            </h1>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-brand-100 sm:text-lg">
              Berapa kepalan nasi, telapak lauk, dan sayur yang pas tiap kali makan? Kepalin menghitungnya dari profil dan tujuanmu, plus program olahraganya.
            </p>
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-4">
              <Link href="/cari" className="btn-lime btn-lg h-14 rounded-2xl text-base sm:h-12 sm:rounded-xl">
                Hitung porsiku <ArrowRight className="size-4" />
              </Link>
              <span className="text-center text-sm text-brand-200 sm:text-left">Tanpa akun · selesai ±1 menit</span>
            </div>
          </div>
          <PiringAnimasi />
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {/* ---------- Tanganmu = alat takarnya ---------- */}
        <section className="relative -mt-6 rounded-3xl border border-line bg-white p-5 shadow-card sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold tracking-wider text-brand-500 uppercase">Tanpa timbangan</p>
              <h2 className="mt-1 text-xl font-extrabold sm:text-2xl">Tanganmu = alat takarnya</h2>
            </div>
            <p className="max-w-sm text-[13px] text-muted">Ukuran tangan ikut besar tubuhmu, jadi takarannya otomatis menyesuaikan dan selalu kamu bawa.</p>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {TAKARAN.map((t) => (
              <div key={t.tangan} className="flex flex-col gap-3 rounded-2xl bg-cream p-3.5">
                <div className="flex items-center gap-1.5">
                  <span className="grid size-12 place-items-center rounded-xl bg-lime-soft"><IkonTangan jenis={t.tangan} className="size-9" /></span>
                  <span className="text-lg font-extrabold text-muted">=</span>
                  <span className="grid size-12 place-items-center rounded-xl bg-white"><IkonMakanan jenis={t.ikon} className="size-10" /></span>
                </div>
                <div>
                  <p className="text-[15px] leading-tight font-extrabold">{t.takaran}</p>
                  <p className="text-[13px] font-semibold text-brand-600">{t.untuk}</p>
                  <p className="mt-1 text-xs leading-snug text-muted">{t.ket}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Pilih program ---------- */}
        <section className="pt-10">
          <h2 className="px-1 text-xl font-extrabold sm:text-2xl">Pilih programmu</h2>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-4">
            {PROGRAM.map((p) => (
              <Link key={p.nilai} href={`/cari?program=${p.nilai}`} className={`${p.warna} group flex items-center gap-3.5 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:shadow-card sm:flex-col sm:items-start sm:p-5`}>
                <span className={`${p.ikonWarna} grid size-11 shrink-0 place-items-center rounded-xl`}><p.ikon className="size-5" strokeWidth={2.6} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-extrabold">{p.judul}</span>
                  <span className="block text-[13px] leading-snug text-ink/70">{p.isi}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-ink/40 transition group-hover:translate-x-0.5 sm:hidden" />
              </Link>
            ))}
          </div>
        </section>

        {/* ---------- Saran dokter gizi ---------- */}
        <section className="mt-10 grid gap-4 md:grid-cols-[1.3fr_1fr]">
          <div className="rounded-3xl bg-hutan p-5 text-white sm:p-7">
            <div className="flex items-center gap-2 text-lime">
              <Stethoscope className="size-5" />
              <p className="text-xs font-bold tracking-wider uppercase">Saran dokter spesialis gizi</p>
            </div>
            <Quote className="mt-4 size-7 text-lime/60" />
            <ul className="mt-2 space-y-2 text-[15px] leading-relaxed text-brand-50">
              <li>Lauk <b className="text-white">1 telapak tangan tanpa jari</b>, nasi <b className="text-white">maksimal 1 kepalan</b>.</li>
              <li>Sayur <b className="text-white">minimal 2 telapak tangan terbuka</b>, buah minimal 1 kepalan sehari.</li>
              <li>Minyak dan garam <b className="text-white">maksimal 1 ruas jempol</b> sehari.</li>
            </ul>
            <p className="mt-4 text-xs text-brand-200">
              dr. Fiastuti Witjaksono, SpGK(K) –{" "}
              <a href="https://health.detik.com/diet/d-3500353/cara-mudah-tentukan-porsi-makan-yang-sehat-dengan-menggunakan-tangan" target="_blank" rel="noreferrer" className="underline decoration-lime/60 underline-offset-2 hover:text-white">detikHealth, 14 Mei 2017</a>
            </p>
          </div>
          <div className="flex flex-col justify-between gap-4 rounded-3xl border border-line bg-white p-5 sm:p-7">
            <div>
              <Quote className="size-6 text-brand-300" />
              <p className="mt-2 text-[15px] leading-relaxed">
                Tidak perlu menimbang makanan terus-menerus. <b>Takaran rumahan</b> sudah cukup untuk sehari-hari.
              </p>
              <p className="mt-3 text-xs text-muted">
                dr. Igus Ulfa Yaze, SpGK –{" "}
                <a href="https://health.detik.com/diet/d-8703936/harus-selalu-timbang-makanan-saat-diet-begini-kata-dokter-gizi" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">detikHealth</a>
              </p>
            </div>
            <p className="rounded-2xl bg-cream p-3.5 text-[13px] leading-relaxed text-muted">
              Kepalin juga memakai takaran Ade Rai: karbohidrat ½ kepalan untuk turun berat, 1–2 kepalan untuk menambah otot.
            </p>
          </div>
        </section>

        {/* ---------- Langkah ---------- */}
        <section className="pt-10">
          <h2 className="px-1 text-xl font-extrabold sm:text-2xl">Cuma 2 langkah</h2>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            {[
              ["Isi profil", "program, BB, TB, umur, aktivitas"],
              ["Kebiasaan", "makan berapa kali, latihan beban"],
              ["Dapat porsi", "isi piring + jadwal + olahraga"],
            ].map(([j, s], i) => (
              <div key={j}>
                <span className={`mx-auto grid size-11 place-items-center rounded-full text-[17px] font-extrabold sm:size-14 sm:text-xl ${i === 2 ? "bg-lime text-hutan" : "bg-hutan text-white"}`}>{i === 2 ? "✓" : i + 1}</span>
                <p className="mt-2 text-[13px] font-bold sm:text-base">{j}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-muted sm:text-sm">{s}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- CTA ---------- */}
        <section className="mt-10 rounded-3xl bg-ink px-5 py-7 text-center text-white sm:py-10">
          <p className="text-xl font-extrabold sm:text-2xl">Siap tahu porsi pasmu?</p>
          <p className="mt-1.5 text-sm text-white/65">Gratis, tanpa daftar, langsung jadi.</p>
          <Link href="/cari" className="btn-lime btn-lg mt-5 w-full sm:w-auto">Hitung porsiku</Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
