"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Equal, Info, Search, TriangleAlert, X } from "lucide-react";
import { Stepper } from "@/components/Stepper";
import { BUDGET, WAKTU } from "@/lib/engine/basis-pengetahuan";
import { hitungImt, kategoriImt, type Aktivitas, type JenisKelamin, type Tujuan } from "@/lib/engine/gizi";
import type { InputPengguna } from "@/lib/engine/konsultasi";
import { BATAS, keQuery } from "@/lib/query";

type BahanPilihan = { id: number; nama: string; kategori: string; ikon: string };
const KATEGORI = ["Semua", "Pokok", "Lauk", "Sayur", "Buah & Susu", "Bumbu"];

const AKTIVITAS: { nilai: Aktivitas; judul: string; isi: string }[] = [
  { nilai: "rendah", judul: "Rendah", isi: "Kerja/kuliah banyak duduk, jarang olahraga" },
  { nilai: "sedang", judul: "Sedang", isi: "Olahraga 3–5 kali seminggu" },
  { nilai: "tinggi", judul: "Tinggi", isi: "Latihan berat hampir tiap hari atau kerja fisik" },
];
const TUJUAN: { nilai: Tujuan; judul: string; isi: string; ikon: typeof ArrowDown }[] = [
  { nilai: "cutting", judul: "Cutting", isi: "Turunkan lemak", ikon: ArrowDown },
  { nilai: "jaga", judul: "Jaga berat", isi: "Pertahankan", ikon: Equal },
  { nilai: "bulking", judul: "Bulking", isi: "Tambah otot", ikon: ArrowUp },
];
const LABEL_BUDGET: Record<number, { nama: string; contoh: string }> = {
  5000: { nama: "Hemat", contoh: "bahan murah seperti wortel, kol, jagung, dan bumbu" },
  10000: { nama: "Sedang", contoh: "bahan murah dan sedang seperti telur, tempe, tahu, dan sayur" },
  20000: { nama: "Leluasa", contoh: "semua bahan, termasuk ayam dan ikan" },
};

export function CariWizard({ bahan, awal, langkahAwal }: { bahan: BahanPilihan[]; awal: InputPengguna; langkahAwal: 1 | 2 | 3 }) {
  const router = useRouter();
  const [langkah, setLangkah] = useState<1 | 2 | 3>(langkahAwal);
  // profil
  const [jk, setJk] = useState<JenisKelamin>(awal.profil.jk);
  const [umur, setUmur] = useState(String(awal.profil.umur));
  const [bb, setBb] = useState(String(awal.profil.bb));
  const [tb, setTb] = useState(String(awal.profil.tb));
  const [aktivitas, setAktivitas] = useState<Aktivitas>(awal.profil.aktivitas);
  const [tujuan, setTujuan] = useState<Tujuan>(awal.profil.tujuan);
  const [cobaLanjut, setCobaLanjut] = useState(false);
  // bahan & preferensi
  const [dipilih, setDipilih] = useState<number[]>(awal.bahanTersedia.filter((id) => bahan.some((b) => b.id === id)));
  const [waktu, setWaktu] = useState(awal.waktuMaks);
  const [belanja, setBelanja] = useState(awal.bolehBelanja);
  const [budget, setBudget] = useState(awal.budget);
  const [cari, setCari] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [mengirim, setMengirim] = useState(false);

  const angka = (s: string) => Number(s.replace(",", "."));
  const galat = {
    umur: !(angka(umur) >= BATAS.umur.min && angka(umur) <= BATAS.umur.maks) ? `Umur ${BATAS.umur.min}–${BATAS.umur.maks} tahun` : null,
    bb: !(angka(bb) >= BATAS.bb.min && angka(bb) <= BATAS.bb.maks) ? `Berat ${BATAS.bb.min}–${BATAS.bb.maks} kg` : null,
    tb: !(angka(tb) >= BATAS.tb.min && angka(tb) <= BATAS.tb.maks) ? `Tinggi ${BATAS.tb.min}–${BATAS.tb.maks} cm` : null,
  };
  const profilValid = !galat.umur && !galat.bb && !galat.tb;
  const imt = !galat.bb && !galat.tb ? hitungImt(angka(bb), angka(tb)) : null;

  const tampil = bahan.filter(
    (b) => (kategori === "Semua" || b.kategori === kategori) && b.nama.toLowerCase().includes(cari.trim().toLowerCase()),
  );
  const pilihan = dipilih.map((id) => bahan.find((b) => b.id === id)!).filter(Boolean);
  const toggle = (id: number) => setDipilih((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));

  const input = (): InputPengguna => ({
    profil: { jk, umur: Math.round(angka(umur)), bb: angka(bb), tb: angka(tb), aktivitas, tujuan },
    bahanTersedia: dipilih, bolehBelanja: belanja, budget, waktuMaks: waktu,
  });

  function ke(l: 1 | 2 | 3) {
    setLangkah(l);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function lanjutDariProfil() {
    setCobaLanjut(true);
    if (profilValid) ke(2);
  }
  function kirim() {
    setMengirim(true);
    router.push(`/hasil?${keQuery(input())}`);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 pt-6 pb-32 sm:px-6">
      <div className="mx-auto max-w-xl">
        <Stepper aktif={langkah} />
      </div>

      {/* ------------------ LANGKAH 1: PROFIL ------------------ */}
      {langkah === 1 && (
        <section className="mx-auto mt-8 max-w-xl animasi-naik" key="l1">
          <h1 className="text-[26px] font-extrabold tracking-tight sm:text-3xl">Kenalan dulu, yuk</h1>
          <p className="mt-1.5 leading-relaxed text-muted">Data ini dipakai untuk menghitung kebutuhan kalori dan protein harianmu.</p>

          <div className="mt-6 space-y-6">
            <fieldset>
              <legend className="label">Jenis kelamin</legend>
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-soft p-1">
                {(["L", "P"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={jk === v}
                    onClick={() => setJk(v)}
                    className={`h-11 rounded-lg text-[15px] transition ${jk === v ? "bg-white font-bold shadow-sm" : "text-muted hover:text-ink"}`}
                  >
                    {v === "L" ? "Laki-laki" : "Perempuan"}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="grid grid-cols-3 gap-3">
              <Angka label="Umur" satuan="th" nilai={umur} ubah={setUmur} galat={cobaLanjut ? galat.umur : null} />
              <Angka label="Berat" satuan="kg" nilai={bb} ubah={setBb} galat={cobaLanjut ? galat.bb : null} desimal />
              <Angka label="Tinggi" satuan="cm" nilai={tb} ubah={setTb} galat={cobaLanjut ? galat.tb : null} />
            </div>

            <KartuImt imt={imt} />

            <fieldset>
              <legend className="label">Tingkat aktivitas</legend>
              <div className="space-y-2">
                {AKTIVITAS.map((a) => (
                  <button
                    key={a.nilai}
                    type="button"
                    role="radio"
                    aria-checked={aktivitas === a.nilai}
                    onClick={() => setAktivitas(a.nilai)}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${aktivitas === a.nilai ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500" : "border-line bg-white hover:border-brand-200"}`}
                  >
                    <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 ${aktivitas === a.nilai ? "border-brand-600" : "border-line"}`}>
                      {aktivitas === a.nilai && <span className="size-2.5 rounded-full bg-brand-600" />}
                    </span>
                    <span>
                      <span className="block font-bold">{a.judul}</span>
                      <span className="block text-[13px] text-muted">{a.isi}</span>
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="label">Tujuanmu</legend>
              <div className="grid grid-cols-3 gap-2">
                {TUJUAN.map((t) => (
                  <button
                    key={t.nilai}
                    type="button"
                    role="radio"
                    aria-checked={tujuan === t.nilai}
                    onClick={() => setTujuan(t.nilai)}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl border px-1.5 py-4 transition ${tujuan === t.nilai ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500" : "border-line bg-white hover:border-brand-200"}`}
                  >
                    <t.ikon className="size-5 text-brand-600" strokeWidth={2.4} />
                    <span className="font-bold">{t.judul}</span>
                    <span className="text-[11px] text-muted">{t.isi}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="flex gap-2.5 rounded-2xl border border-sun-100 bg-sun-50 px-4 py-3 text-[13px] leading-relaxed text-sun-700">
              <Info className="mt-0.5 size-4 shrink-0" />
              <span>
                Rekomendasi bersifat umum dan bukan pengganti saran ahli gizi atau dokter. Tidak untuk ibu hamil/menyusui, penderita penyakit tertentu (diabetes, ginjal, jantung, dll.), atau usia di bawah 18 tahun.
              </span>
            </div>
          </div>
        </section>
      )}

      {/* ------------------ LANGKAH 2: BAHAN ------------------ */}
      {langkah === 2 && (
        <section className="mt-8 animasi-naik" key="l2">
          <div className="text-center">
            <h1 className="text-[26px] font-extrabold tracking-tight sm:text-3xl">Bahan yang ada di rumah</h1>
            <p className="mt-1.5 text-muted">Pilih semua yang kamu punya. Menu disusun dari bahan ini dulu.</p>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
              <input value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari bahan…" className="field h-12 pl-10" />
              {cari && (
                <button type="button" onClick={() => setCari("")} aria-label="Hapus pencarian" className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-soft">
                  <X className="size-4" />
                </button>
              )}
            </label>
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              {KATEGORI.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKategori(k)}
                  className={`h-10 shrink-0 rounded-full px-4 text-sm font-medium transition ${kategori === k ? "bg-ink text-white" : "bg-white text-muted ring-1 ring-line hover:text-ink"}`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {tampil.map((b) => {
              const aktif = dipilih.includes(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => toggle(b.id)}
                  className={`group relative flex flex-col items-center gap-2 rounded-2xl border px-2 pt-4 pb-3 text-center transition duration-150 active:scale-95 ${
                    aktif ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500" : "border-line bg-white hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card"
                  }`}
                >
                  {aktif && (
                    <span className="absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-brand-600 text-white animasi-muncul">
                      <Check className="size-3" strokeWidth={3.5} />
                    </span>
                  )}
                  <span className={`grid size-14 place-items-center rounded-full transition ${aktif ? "bg-white" : "bg-soft group-hover:bg-brand-50"}`}>
                    <span className="emoji text-[30px]">{b.ikon}</span>
                  </span>
                  <span className="text-sm leading-tight font-semibold">{b.nama}</span>
                  <span className="text-[11px] text-muted">{b.kategori}</span>
                </button>
              );
            })}
          </div>
          {tampil.length === 0 && <p className="py-16 text-center text-muted">Bahan &ldquo;{cari}&rdquo; tidak ditemukan.</p>}

          <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-muted">
            <Info className="size-4 shrink-0" /> Bumbu dasar seperti garam, gula, minyak, dan merica dianggap sudah ada.
          </p>
        </section>
      )}

      {/* ------------------ LANGKAH 3: PREFERENSI ------------------ */}
      {langkah === 3 && (
        <section className="mx-auto mt-8 max-w-xl animasi-naik" key="l3">
          <h1 className="text-[26px] font-extrabold tracking-tight sm:text-3xl">Budget &amp; waktu</h1>
          <p className="mt-1.5 text-muted">Kalau bahanmu kurang, MealMate bisa sarankan belanja sesuai budget.</p>

          <div className="mt-6 space-y-6">
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
              <span className="flex-1">
                <span className="block font-bold">Boleh belanja bahan</span>
                <span className="block text-[13px] text-muted">Matikan kalau mau masak dari yang ada saja</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={belanja}
                aria-label="Boleh belanja bahan"
                onClick={() => setBelanja(!belanja)}
                className={`relative h-8 w-[52px] shrink-0 rounded-full transition ${belanja ? "bg-brand-600" : "bg-line"}`}
              >
                <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${belanja ? "left-[24px]" : "left-1"}`} />
              </button>
            </div>

            <fieldset className={`transition ${belanja ? "" : "pointer-events-none opacity-50"}`} disabled={!belanja}>
              <legend className="label mb-0.5">Budget belanja per menu</legend>
              <p className="mb-3 text-[13px] text-muted">Batas uang untuk beli bahan yang belum kamu punya.</p>
              <div className="grid grid-cols-3 gap-2">
                {BUDGET.map((b) => {
                  const aktif = budget === b.nilai;
                  return (
                    <button
                      key={b.nilai}
                      type="button"
                      role="radio"
                      aria-checked={aktif}
                      onClick={() => setBudget(b.nilai)}
                      className={`flex flex-col items-center gap-0.5 rounded-2xl border px-1 py-3.5 transition ${aktif ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500" : "border-line bg-white hover:border-brand-200"}`}
                    >
                      <span className="text-[11px] text-muted">s.d.</span>
                      <span className="text-lg font-extrabold tabular-nums">Rp{b.nilai / 1000}rb</span>
                      <span className={`text-[11px] ${aktif ? "font-bold text-brand-700" : "text-muted"}`}>{LABEL_BUDGET[b.nilai].nama}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 flex gap-2 rounded-xl bg-brand-50 px-3.5 py-2.5 text-[13px] leading-relaxed text-brand-800">
                <Info className="mt-0.5 size-4 shrink-0" />
                Dengan Rp{budget / 1000}rb kamu bisa beli {LABEL_BUDGET[budget].contoh}.
              </p>
            </fieldset>

            <fieldset>
              <legend className="label">Waktu masak maksimal</legend>
              <div className="grid grid-cols-4 gap-1 rounded-xl bg-soft p-1">
                {WAKTU.map((w) => (
                  <button
                    key={w.menit}
                    type="button"
                    role="radio"
                    aria-checked={waktu === w.menit}
                    onClick={() => setWaktu(w.menit)}
                    className={`h-11 rounded-lg text-sm transition ${waktu === w.menit ? "bg-white font-bold shadow-sm" : "text-muted hover:text-ink"}`}
                  >
                    {w.menit} mnt
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-muted">Ringkasan pilihanmu</h2>
                <button type="button" onClick={() => ke(1)} className="text-sm font-semibold text-brand-700">Ubah profil</button>
              </div>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                <dt className="text-muted">Tujuan</dt>
                <dd className="font-bold">{TUJUAN.find((t) => t.nilai === tujuan)!.judul} · IMT {imt?.toLocaleString("id-ID")}</dd>
                <dt className="text-muted">Bahan</dt>
                <dd className="font-bold">{pilihan.map((b) => b.nama).join(", ")}</dd>
                <dt className="text-muted">Belanja</dt>
                <dd className="font-bold">{belanja ? `Boleh, s.d. Rp${budget.toLocaleString("id-ID")}` : "Tidak belanja"}</dd>
                <dt className="text-muted">Waktu</dt>
                <dd className="font-bold">Maks. {waktu} menit</dd>
              </dl>
            </div>
          </div>
        </section>
      )}

      {/* ------------------ Bar aksi ------------------ */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          {langkah === 1 && (
            <>
              <Link href="/" aria-label="Kembali ke beranda" className="btn-secondary btn-lg px-4">
                <ArrowLeft className="size-4" />
              </Link>
              {cobaLanjut && !profilValid && (
                <p className="flex min-w-0 flex-1 items-center gap-1.5 text-sm text-danger-600">
                  <TriangleAlert className="size-4 shrink-0" /> Periksa umur, berat, atau tinggi.
                </p>
              )}
              <button type="button" onClick={lanjutDariProfil} className="btn-primary btn-lg ml-auto flex-1 sm:flex-none">
                Lanjut pilih bahan <ArrowRight className="size-4" />
              </button>
            </>
          )}
          {langkah === 2 && (
            <>
              <button type="button" onClick={() => ke(1)} aria-label="Kembali" className="btn-secondary btn-lg px-4">
                <ArrowLeft className="size-4" />
              </button>
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div className="hidden -space-x-2 sm:flex">
                  {pilihan.slice(0, 4).map((b) => (
                    <span key={b.id} className="grid size-9 place-items-center rounded-full bg-brand-50 ring-2 ring-white">
                      <span className="emoji text-lg">{b.ikon}</span>
                    </span>
                  ))}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold">{dipilih.length ? `${dipilih.length} bahan dipilih` : "Belum ada bahan"}</p>
                  <p className="truncate text-xs text-muted">{pilihan.map((b) => b.nama).join(", ") || "Pilih minimal satu bahan"}</p>
                </div>
              </div>
              <button type="button" disabled={dipilih.length === 0} onClick={() => ke(3)} className="btn-primary btn-lg">
                Lanjut <ArrowRight className="size-4" />
              </button>
            </>
          )}
          {langkah === 3 && (
            <>
              <button type="button" onClick={() => ke(2)} aria-label="Kembali" className="btn-secondary btn-lg px-4">
                <ArrowLeft className="size-4" />
              </button>
              <button type="button" onClick={kirim} disabled={mengirim || dipilih.length === 0} className="btn-primary btn-lg flex-1 sm:ml-auto sm:flex-none">
                {mengirim ? "Menghitung…" : "Lihat rencana makan"} <ArrowRight className="size-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

function Angka({ label, satuan, nilai, ubah, galat, desimal }: { label: string; satuan: string; nilai: string; ubah: (v: string) => void; galat: string | null; desimal?: boolean }) {
  return (
    <label className="block">
      <span className="label mb-1.5">{label}</span>
      <span className={`flex h-12 items-center rounded-xl border bg-white px-3 transition focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-500/10 ${galat ? "border-danger-500" : "border-line"}`}>
        <input
          value={nilai}
          onChange={(e) => ubah(e.target.value.replace(desimal ? /[^\d.,]/g : /\D/g, ""))}
          inputMode={desimal ? "decimal" : "numeric"}
          aria-invalid={!!galat}
          className="w-full min-w-0 bg-transparent text-[17px] font-bold outline-none"
        />
        <span className="text-xs text-muted">{satuan}</span>
      </span>
      {galat && <span className="mt-1 block text-[11px] text-danger-600">{galat}</span>}
    </label>
  );
}

function KartuImt({ imt }: { imt: number | null }) {
  const kat = imt ? kategoriImt(imt) : null;
  // posisi penanda pada skala 15–30
  const posisi = imt ? Math.min(100, Math.max(0, ((imt - 15) / 15) * 100)) : 0;
  const warna = !kat ? "text-muted" : kat.kode === "I2" ? "text-brand-700" : kat.kode === "I1" ? "text-sun-700" : "text-danger-600";
  return (
    <div className="rounded-2xl border border-line bg-white p-4" aria-live="polite">
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] text-muted">Indeks Massa Tubuh</span>
        <span className={`text-[13px] font-bold ${warna}`}>{kat?.label ?? "–"}</span>
      </div>
      <p className="mt-0.5 text-[28px] font-extrabold tabular-nums">{imt ? imt.toLocaleString("id-ID") : "–"}</p>
      <div className="relative mt-2">
        <div className="grid h-2 grid-cols-[3.5fr_6.5fr_5fr] overflow-hidden rounded-full">
          <span className="bg-sun-100" />
          <span className="bg-brand-300" />
          <span className="bg-danger-50" />
        </div>
        {imt && <span className="absolute -top-1 h-4 w-1 -translate-x-1/2 rounded-full bg-ink transition-all" style={{ left: `${posisi}%` }} />}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-muted">
        <span>Kurus &lt; 18,5</span>
        <span>Normal</span>
        <span>&gt; 25,0</span>
      </div>
    </div>
  );
}
