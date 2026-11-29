import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUp, Clock, Drumstick, Equal, Flame, Wallet } from "lucide-react";
import { Footer } from "@/components/Navbar";
import { Logo } from "@/components/Logo";
import { Ilustrasi } from "@/components/Ilustrasi";
import { ambilSemuaBahan } from "@/lib/data";
import { jumlah, rupiah } from "@/lib/format";
import { cariRekomendasi } from "@/lib/rekomendasi";

export const dynamic = "force-dynamic";

const TUJUAN = [
  { nilai: "cutting", judul: "Cutting", isi: "Turunkan lemak, otot tetap", ikon: ArrowDown, warna: "bg-brand-50", ikonWarna: "bg-brand-600" },
  { nilai: "jaga", judul: "Jaga berat", isi: "Makan seimbang tiap hari", ikon: Equal, warna: "bg-sky-50", ikonWarna: "bg-sky-600" },
  { nilai: "bulking", judul: "Bulking", isi: "Tambah massa otot", ikon: ArrowUp, warna: "bg-sun-50", ikonWarna: "bg-sun-700" },
];

export default async function Beranda() {
  // Contoh hasil dihitung langsung oleh mesin inferensi, bukan angka karangan
  const bahan = await ambilSemuaBahan();
  const id = (n: string) => bahan.find((b) => b.nama === n)?.id;
  const contohBahan = ["Ayam", "Nasi", "Kecap", "Kangkung", "Telur"].map(id).filter((x): x is number => !!x);
  const { hasil } = await cariRekomendasi({
    profil: { jk: "L", umur: 21, bb: 60, tb: 175, aktivitas: "sedang", tujuan: "bulking" },
    bahanTersedia: contohBahan, bolehBelanja: true, budget: 20000, waktuMaks: 60,
  });
  const { ringkasan: r, rencana, olahraga } = hasil;
  const latihan = olahraga.jadwal.flatMap((h) => h.kegiatan).find((k) => k.jenis === "otot");
  const jamMakan = ["07.00", "12.00", "19.00"];

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden rounded-b-[32px] bg-[radial-gradient(120%_80%_at_80%_10%,#2f9158_0%,#1c623b_45%,#134a2c_100%)] text-white">
        <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo kecil terang />
          <nav className="flex items-center gap-1 text-sm font-semibold text-brand-100">
            <Link href="/cari" className="hidden rounded-lg px-3 py-2 hover:bg-white/10 sm:block">Mulai Program</Link>
            <Link href="/sumber" className="rounded-lg px-3 py-2 hover:bg-white/10">Sumber</Link>
          </nav>
        </header>

        <div className="mx-auto grid max-w-6xl items-center gap-4 px-5 pb-8 sm:px-6 md:grid-cols-[1.05fr_1fr] md:gap-10 md:pt-8 md:pb-16">
          <div className="animasi-naik">
            <span className="inline-flex rounded-full bg-brand-300 px-3 py-1.5 text-xs font-bold text-brand-900">Cutting · Bulking · Jaga berat</span>
            <h1 className="mt-4 text-[34px] leading-[1.1] font-extrabold tracking-tight sm:text-5xl">Makan sesuai target, dari bahan di dapurmu.</h1>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-brand-100 sm:text-lg">
              Hitung kalori &amp; protein harian, dapat menu 3x sehari yang hemat, plus latihan yang bisa dikerjakan di rumah.
            </p>
            <div className="mt-7 hidden flex-wrap items-center gap-4 md:flex">
              <Link href="/cari" className="btn btn-lg bg-brand-300 font-extrabold text-brand-900 shadow-[0_10px_24px_rgba(0,0,0,0.2)] hover:bg-brand-200">
                Mulai sekarang, gratis <ArrowRight className="size-4" />
              </Link>
              <span className="text-sm text-brand-200">Tanpa daftar akun · selesai ±1 menit</span>
            </div>
          </div>

          <Piring kalori={r.targetKalori} protein={r.targetProtein} />

          <div className="flex flex-col gap-2.5 md:hidden">
            <Link href="/cari" className="btn btn-lg h-14 rounded-2xl bg-brand-300 text-base font-extrabold text-brand-900 shadow-[0_10px_24px_rgba(0,0,0,0.2)]">
              Mulai sekarang, gratis <ArrowRight className="size-4" />
            </Link>
            <p className="text-center text-xs text-brand-200">Tanpa daftar akun · selesai ±1 menit</p>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {/* ---------- Tujuan ---------- */}
        <section className="pt-8 sm:pt-12">
          <h2 className="px-1 text-xl font-extrabold sm:text-2xl">Apa tujuanmu?</h2>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-4">
            {TUJUAN.map((t) => (
              <Link key={t.nilai} href={`/cari?tujuan=${t.nilai}`} className={`${t.warna} flex flex-col gap-2 rounded-2xl px-2.5 pt-3.5 pb-3 transition hover:-translate-y-0.5 hover:shadow-card sm:gap-3 sm:p-5`}>
                <span className={`${t.ikonWarna} grid size-10 place-items-center rounded-xl text-white`}><t.ikon className="size-5" strokeWidth={2.6} /></span>
                <span className="text-[15px] font-extrabold sm:text-lg">{t.judul}</span>
                <span className="text-[11px] leading-snug text-ink/70 sm:text-sm">{t.isi}</span>
              </Link>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-8 md:grid-cols-2">
          {/* ---------- Fitur ---------- */}
          <section className="pt-9">
            <h2 className="px-1 text-xl font-extrabold sm:text-2xl">Satu aplikasi, tiga hal beres</h2>
            <div className="mt-3 space-y-2.5">
              <Fitur judul="Rencana makan 3x sehari" isi="Porsi disesuaikan supaya pas dengan target kalori & proteinmu." gambar={<GambarPiringKecil />} />
              <Fitur judul="Hemat, mulai Rp5 ribu" isi="Pakai bahan yang ada dulu, belanja hanya yang kurang." gambar={<GambarTas />} />
              <Fitur
                judul="Olahraga di rumah"
                isi="Push-up, squat, plank, cukup pakai badan sendiri atau botol air."
                gambar={<span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-sky-50"><Ilustrasi jenis="squat" className="w-14" /></span>}
              />
            </div>
          </section>

          {/* ---------- Contoh satu hari ---------- */}
          {rencana && (
            <section className="mt-9 h-fit rounded-3xl border border-line bg-white p-4 shadow-card sm:p-5">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-lg font-extrabold">Contoh satu hari</h2>
                <span className="tag bg-sun-50 text-sun-700">Bulking · 60 kg</span>
              </div>
              <ol className="mt-4">
                {(() => {
                  const baris = rencana.menu.map((m, i) => ({ jam: jamMakan[i], warna: "bg-sun-50", judul: m.menu.menu.nama, sub: `${jumlah(m.porsi)}×`, nilai: m.energi.toLocaleString("id-ID") }));
                  if (latihan) baris.splice(2, 0, { jam: "16.30", warna: "bg-sky-50", judul: latihan.nama, sub: "di rumah", nilai: `${latihan.menit} mnt` });
                  if (rencana.camilan.length) baris.splice(1, 0, { jam: "10.00", warna: "bg-brand-50", judul: "Camilan", sub: rencana.camilan.map((c) => c.nama.toLowerCase()).join(", "), nilai: rencana.camilan.reduce((t, c) => t + c.energi, 0).toLocaleString("id-ID") });
                  return baris.map((b, i) => <BarisJadwal key={b.jam} {...b} garis={i < baris.length - 1} />);
                })()}
              </ol>
              <p className="mt-2 flex justify-between border-t border-dashed border-line pt-3 text-sm">
                <span className="text-muted">Total hari ini</span>
                <b className="tabular-nums">{rencana.totalEnergi.toLocaleString("id-ID")} / {r.targetKalori.toLocaleString("id-ID")} kkal</b>
              </p>
              <p className="mt-1 text-[11px] text-muted">
                Dihitung sistem untuk laki-laki 21 th, 175 cm, aktivitas sedang, bahan ayam, nasi, telur, kangkung, kecap, budget {rupiah(20000)}.
              </p>
            </section>
          )}
        </div>

        {/* ---------- Langkah ---------- */}
        <section className="pt-10">
          <h2 className="px-1 text-xl font-extrabold sm:text-2xl">Cuma 3 langkah</h2>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            {[
              ["Isi profil", "BB, TB, umur, tujuan"],
              ["Pilih bahan", "+ budget & waktu"],
              ["Dapat rencana", "menu + olahraga"],
            ].map(([j, s], i) => (
              <div key={j}>
                <span className="mx-auto grid size-11 place-items-center rounded-full bg-brand-600 text-[17px] font-extrabold text-white sm:size-14 sm:text-xl">{i + 1}</span>
                <p className="mt-2 text-[13px] font-bold sm:text-base">{j}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-muted sm:text-sm">{s}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- CTA ---------- */}
        <section className="mt-10 rounded-3xl bg-ink px-5 py-6 text-center text-white sm:py-10">
          <p className="text-xl font-extrabold sm:text-2xl">Siap mulai program hari ini?</p>
          <p className="mt-1.5 text-sm text-white/65">Cek kebutuhan kalorimu, gratis.</p>
          <Link href="/cari" className="btn btn-lg mt-4 w-full bg-brand-300 font-extrabold text-brand-900 hover:bg-brand-200 sm:w-auto">
            Hitung kebutuhanku
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Piring({ kalori, protein }: { kalori: number; protein: number }) {
  return (
    <div className="relative mx-auto h-[280px] w-full max-w-[360px] sm:h-[340px]" aria-hidden>
      <svg viewBox="0 0 200 200" className="animasi-melayang absolute top-6 left-1/2 w-[230px] -translate-x-1/2 sm:w-[280px]">
        <circle cx="100" cy="104" r="92" fill="rgba(0,0,0,0.18)" />
        <circle cx="100" cy="98" r="92" fill="#fbfaf5" />
        <circle cx="100" cy="98" r="74" fill="#fff" stroke="#e3e8e4" strokeWidth="2" />
        <path d="M44 92c0-24 20-38 44-38s40 16 40 36c-14 10-30 14-44 14s-30-4-40-12Z" fill="#fff" stroke="#e8e3d4" strokeWidth="2" />
        <g fill="#f3efe2">
          <circle cx="64" cy="82" r="3" /><circle cx="80" cy="70" r="3" /><circle cx="96" cy="76" r="3" />
          <circle cx="74" cy="90" r="3" /><circle cx="108" cy="88" r="3" /><circle cx="90" cy="94" r="3" />
        </g>
        <ellipse cx="128" cy="112" rx="26" ry="22" fill="#fff" stroke="#efe6cf" strokeWidth="2" />
        <circle cx="131" cy="110" r="10" fill="#f6b73c" />
        <g fill="#b97a3a">
          <rect x="58" y="116" width="26" height="18" rx="4" transform="rotate(-12 71 125)" />
          <rect x="76" y="128" width="26" height="18" rx="4" transform="rotate(8 89 137)" />
        </g>
        <path d="M112 58c10-10 26-8 30 2-10 8-24 8-30-2Z" fill="#2f9158" />
        <path d="M128 72c10-8 24-4 26 6-10 6-22 4-26-6Z" fill="#2f9158" />
        <path d="M108 70c4-10 14-12 20-6-4 8-14 10-20 6Z" fill="#7fc497" />
      </svg>
      <Chip className="top-8 left-0" ikon={<Flame className="size-3.5 text-sun-700" />} latar="bg-sun-50"><b>{kalori.toLocaleString("id-ID")}</b> kkal</Chip>
      <Chip className="top-2 right-0" ikon={<Drumstick className="size-3.5 text-sky-600" />} latar="bg-sky-50"><b>{protein} g</b> protein</Chip>
      <Chip className="top-[196px] left-2 sm:top-[240px]" ikon={<Wallet className="size-3.5 text-brand-600" />} latar="bg-brand-50">belanja <b>Rp10rb</b></Chip>
      <Chip className="top-[222px] right-2 sm:top-[270px]" ikon={<Clock className="size-3.5 text-rose-600" />} latar="bg-rose-50"><b>30</b> menit</Chip>
    </div>
  );
}

function Chip({ className, ikon, latar, children }: { className: string; ikon: React.ReactNode; latar: string; children: React.ReactNode }) {
  return (
    <span className={`absolute flex items-center gap-2 rounded-2xl bg-white px-3 py-2 text-xs whitespace-nowrap text-ink shadow-[0_8px_20px_rgba(10,40,24,0.18)] [&_b]:text-sm [&_b]:font-extrabold [&_b]:tabular-nums ${className}`}>
      <span className={`grid size-6.5 place-items-center rounded-lg ${latar}`}>{ikon}</span>
      <span>{children}</span>
    </span>
  );
}

function Fitur({ judul, isi, gambar }: { judul: string; isi: string; gambar: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-line bg-white p-3.5">
      {gambar}
      <div>
        <p className="text-[15px] font-extrabold">{judul}</p>
        <p className="mt-0.5 text-[13px] leading-snug text-muted">{isi}</p>
      </div>
    </div>
  );
}

function BarisJadwal({ jam, warna, judul, sub, nilai, garis }: { jam: string; warna: string; judul: string; sub: string; nilai: string; garis?: boolean }) {
  return (
    <li className="relative flex gap-3 pb-3 last:pb-0">
      {garis && <span className="absolute top-8 bottom-0 left-[21px] w-0.5 bg-line" />}
      <span className="w-11 shrink-0 pt-2.5 text-xs font-bold text-muted">{jam}</span>
      <span className={`${warna} flex min-w-0 flex-1 items-center justify-between gap-2 rounded-xl px-3 py-2.5`}>
        <span className="min-w-0 truncate text-[13px]"><b>{judul}</b> {sub}</span>
        <span className="shrink-0 text-xs font-bold tabular-nums">{nilai}</span>
      </span>
    </li>
  );
}

function GambarPiringKecil() {
  return (
    <svg viewBox="0 0 64 64" className="size-16 shrink-0" aria-hidden>
      <rect width="64" height="64" rx="16" fill="#fff3d6" />
      <circle cx="32" cy="34" r="18" fill="#fff" stroke="#efd9a8" strokeWidth="2" />
      <circle cx="27" cy="31" r="6" fill="#fff" stroke="#efe6cf" strokeWidth="1.5" />
      <circle cx="27" cy="31" r="2.5" fill="#f6b73c" />
      <rect x="32" y="34" width="9" height="6" rx="1.5" fill="#b97a3a" />
      <path d="M35 24c3-3 8-2 9 1-3 2-7 2-9-1Z" fill="#2f9158" />
    </svg>
  );
}

function GambarTas() {
  return (
    <svg viewBox="0 0 64 64" className="size-16 shrink-0" aria-hidden>
      <rect width="64" height="64" rx="16" fill="#eef8f1" />
      <path d="M18 24h28l-3 22H21Z" fill="#fff" stroke="#237a49" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M25 24c0-5 3-8 7-8s7 3 7 8" fill="none" stroke="#237a49" strokeWidth="2.5" strokeLinecap="round" />
      <text x="32" y="40" textAnchor="middle" fontSize="10" fontWeight="800" fill="#237a49">Rp</text>
    </svg>
  );
}
