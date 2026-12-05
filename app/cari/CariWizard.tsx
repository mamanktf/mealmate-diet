"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Dumbbell, Equal, Info, Sprout } from "lucide-react";
import { Stepper } from "@/components/Stepper";
import { hitungImt, kategoriImt, type Aktivitas, type JenisKelamin, type Program } from "@/lib/engine/gizi";
import type { FrekuensiMakan, InputPengguna } from "@/lib/engine/konsultasi";
import { BATAS, keQuery } from "@/lib/query";

const PROGRAM: { nilai: Program; judul: string; isi: string; ikon: typeof ArrowDown }[] = [
  { nilai: "diet", judul: "Diet", isi: "Turunkan berat", ikon: ArrowDown },
  { nilai: "jaga", judul: "Jaga berat", isi: "Pertahankan", ikon: Equal },
  { nilai: "bulking", judul: "Bulking", isi: "Tambah otot", ikon: ArrowUp },
];
const AKTIVITAS: { nilai: Aktivitas; judul: string; isi: string }[] = [
  { nilai: "rendah", judul: "Rendah", isi: "Kuliah/kerja banyak duduk, jarang olahraga" },
  { nilai: "sedang", judul: "Sedang", isi: "Olahraga 3–5 kali seminggu" },
  { nilai: "tinggi", judul: "Tinggi", isi: "Latihan berat hampir tiap hari atau kerja fisik" },
];
const MAKAN: { nilai: FrekuensiMakan; isi: string }[] = [
  { nilai: 3, isi: "Sarapan, siang, malam" },
  { nilai: 4, isi: "+ makan sore" },
  { nilai: 5, isi: "Porsi kecil, lebih sering" },
];

export function CariWizard({ awal, langkahAwal }: { awal: InputPengguna; langkahAwal: 1 | 2 }) {
  const router = useRouter();
  const [langkah, setLangkah] = useState<1 | 2>(langkahAwal);
  const [program, setProgram] = useState<Program>(awal.profil.program);
  const [jk, setJk] = useState<JenisKelamin>(awal.profil.jk);
  const [umur, setUmur] = useState(String(awal.profil.umur));
  const [bb, setBb] = useState(String(awal.profil.bb));
  const [tb, setTb] = useState(String(awal.profil.tb));
  const [aktivitas, setAktivitas] = useState<Aktivitas>(awal.profil.aktivitas);
  const [makan, setMakan] = useState<FrekuensiMakan>(awal.makan);
  const [beban, setBeban] = useState(awal.beban);
  const [cobaLanjut, setCobaLanjut] = useState(false);
  const [mengirim, setMengirim] = useState(false);

  const angka = (s: string) => Number(s.replace(",", "."));
  const galat = {
    umur: !(angka(umur) >= BATAS.umur.min && angka(umur) <= BATAS.umur.maks) ? `Umur ${BATAS.umur.min}–${BATAS.umur.maks} tahun` : null,
    bb: !(angka(bb) >= BATAS.bb.min && angka(bb) <= BATAS.bb.maks) ? `Berat ${BATAS.bb.min}–${BATAS.bb.maks} kg` : null,
    tb: !(angka(tb) >= BATAS.tb.min && angka(tb) <= BATAS.tb.maks) ? `Tinggi ${BATAS.tb.min}–${BATAS.tb.maks} cm` : null,
  };
  const profilValid = !galat.umur && !galat.bb && !galat.tb;
  const imt = !galat.bb && !galat.tb ? hitungImt(angka(bb), angka(tb)) : null;

  const input = (): InputPengguna => ({
    profil: { jk, umur: Math.round(angka(umur)), bb: angka(bb), tb: angka(tb), aktivitas, program },
    makan, beban,
  });

  function ke(l: 1 | 2) {
    setLangkah(l);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function lanjut() {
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
          <p className="mt-1.5 leading-relaxed text-muted">Dipakai untuk menghitung kebutuhan energi dan protein harianmu.</p>

          <div className="mt-6 space-y-6">
            <fieldset>
              <legend className="label">Programmu</legend>
              <div className="grid grid-cols-3 gap-2" role="radiogroup">
                {PROGRAM.map((t) => (
                  <button
                    key={t.nilai}
                    type="button"
                    role="radio"
                    aria-checked={program === t.nilai}
                    onClick={() => setProgram(t.nilai)}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl border px-1.5 py-4 transition ${program === t.nilai ? "border-hutan bg-lime-soft ring-1 ring-hutan" : "border-line bg-white hover:border-brand-200"}`}
                  >
                    <span className={`grid size-9 place-items-center rounded-xl ${program === t.nilai ? "bg-hutan text-lime" : "bg-soft text-brand-600"}`}>
                      <t.ikon className="size-5" strokeWidth={2.4} />
                    </span>
                    <span className="font-bold">{t.judul}</span>
                    <span className="text-[11px] text-muted">{t.isi}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="label">Jenis kelamin</legend>
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-soft p-1" role="radiogroup">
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

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <Angka label="Umur" satuan="th" nilai={umur} ubah={setUmur} galat={cobaLanjut ? galat.umur : null} />
              <Angka label="Berat" satuan="kg" nilai={bb} ubah={setBb} galat={cobaLanjut ? galat.bb : null} desimal />
              <Angka label="Tinggi" satuan="cm" nilai={tb} ubah={setTb} galat={cobaLanjut ? galat.tb : null} />
            </div>

            <KartuImt imt={imt} program={program} />

            <fieldset>
              <legend className="label">Tingkat aktivitas</legend>
              <div className="space-y-2" role="radiogroup">
                {AKTIVITAS.map((a) => (
                  <Pilihan key={a.nilai} aktif={aktivitas === a.nilai} onClick={() => setAktivitas(a.nilai)} judul={a.judul} isi={a.isi} />
                ))}
              </div>
            </fieldset>
          </div>
        </section>
      )}

      {/* ------------------ LANGKAH 2: KEBIASAAN ------------------ */}
      {langkah === 2 && (
        <section className="mx-auto mt-8 max-w-xl animasi-naik" key="l2">
          <h1 className="text-[26px] font-extrabold tracking-tight sm:text-3xl">Kebiasaanmu sehari-hari</h1>
          <p className="mt-1.5 leading-relaxed text-muted">Supaya porsi tiap kali makan dan program olahraganya pas.</p>

          <div className="mt-6 space-y-7">
            <fieldset>
              <legend className="label">Biasanya makan berapa kali sehari?</legend>
              <div className="grid grid-cols-3 gap-2" role="radiogroup">
                {MAKAN.map((m) => (
                  <button
                    key={m.nilai}
                    type="button"
                    role="radio"
                    aria-checked={makan === m.nilai}
                    onClick={() => setMakan(m.nilai)}
                    className={`flex flex-col items-center gap-2 rounded-2xl border px-1.5 py-4 transition ${makan === m.nilai ? "border-hutan bg-lime-soft ring-1 ring-hutan" : "border-line bg-white hover:border-brand-200"}`}
                  >
                    <span className="text-2xl font-extrabold">{m.nilai}x</span>
                    <span className="flex gap-1" aria-hidden>
                      {Array.from({ length: m.nilai }, (_, i) => (
                        <span key={i} className={`size-2 rounded-full ${makan === m.nilai ? "bg-hutan" : "bg-brand-200"}`} />
                      ))}
                    </span>
                    <span className="text-center text-[11px] leading-snug text-muted">{m.isi}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="label">Sudah rutin latihan beban?</legend>
              <p className="-mt-1 mb-2.5 text-[13px] text-muted">Latihan beban = angkat beban, push-up, squat, dan sejenisnya minimal 2x seminggu.</p>
              <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
                <Pilihan aktif={!beban} onClick={() => setBeban(false)} judul="Belum rutin" isi="Mulai dari gerakan versi mudah" ikon={<Sprout className="size-5" />} />
                <Pilihan aktif={beban} onClick={() => setBeban(true)} judul="Sudah rutin" isi="Minimal 2x seminggu" ikon={<Dumbbell className="size-5" />} />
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

      {/* ------------------ Tombol bawah ------------------ */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-cream/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-xl items-center gap-2.5 px-4 py-3 sm:px-0">
          {langkah === 1 ? (
            <>
              {cobaLanjut && !profilValid && <p className="flex-1 text-xs text-danger-600">Periksa lagi isian yang berwarna merah.</p>}
              <button type="button" onClick={lanjut} className="btn-primary btn-lg flex-1 sm:ml-auto sm:flex-none">
                Lanjut <ArrowRight className="size-4" />
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => ke(1)} className="btn-secondary btn-lg px-4" aria-label="Kembali ke profil">
                <ArrowLeft className="size-4" /> <span className="hidden sm:inline">Kembali</span>
              </button>
              <button type="button" onClick={kirim} disabled={mengirim} className="btn-primary btn-lg flex-1 sm:ml-auto sm:flex-none">
                {mengirim ? "Menghitung…" : "Lihat porsiku"} <ArrowRight className="size-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

function Pilihan({ aktif, onClick, judul, isi, ikon }: { aktif: boolean; onClick: () => void; judul: string; isi: string; ikon?: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={aktif}
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition ${aktif ? "border-hutan bg-lime-soft ring-1 ring-hutan" : "border-line bg-white hover:border-brand-200"}`}
    >
      {ikon ? (
        <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${aktif ? "bg-hutan text-lime" : "bg-soft text-brand-600"}`}>{ikon}</span>
      ) : (
        <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${aktif ? "border-hutan" : "border-line"}`}>
          {aktif && <span className="size-2.5 rounded-full bg-hutan" />}
        </span>
      )}
      <span className="min-w-0">
        <span className="block font-bold">{judul}</span>
        <span className="block text-[13px] text-muted">{isi}</span>
      </span>
    </button>
  );
}

function Angka({ label, satuan, nilai, ubah, galat, desimal }: { label: string; satuan: string; nilai: string; ubah: (v: string) => void; galat: string | null; desimal?: boolean }) {
  return (
    <label className="block min-w-0">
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

function KartuImt({ imt, program }: { imt: number | null; program: Program }) {
  const kat = imt ? kategoriImt(imt) : null;
  // posisi penanda pada skala 15–30
  const posisi = imt ? Math.min(100, Math.max(0, ((imt - 15) / 15) * 100)) : 0;
  const warna = !kat ? "text-muted" : kat.kode === "I2" ? "text-brand-600" : kat.kode === "I1" ? "text-sun-700" : "text-danger-600";
  const catatan =
    kat?.kode === "I1" && program === "diet" ? "IMT kurus: program diet akan dialihkan ke jaga berat demi keamanan."
    : kat?.kode === "I3" && program === "bulking" ? "IMT di atas normal: program bulking akan dialihkan ke jaga berat."
    : null;
  return (
    <div className="rounded-2xl border border-line bg-white p-4" aria-live="polite">
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] text-muted">Indeks Massa Tubuh (IMT)</span>
        <span className={`text-[13px] font-bold ${warna}`}>{kat?.label ?? "–"}</span>
      </div>
      <p className="mt-0.5 text-[28px] font-extrabold tabular-nums">{imt ? imt.toLocaleString("id-ID") : "–"}</p>
      <div className="relative mt-2">
        <div className="grid h-2 grid-cols-[3.5fr_6.5fr_5fr] overflow-hidden rounded-full">
          <span className="bg-sun-100" />
          <span className="bg-lime" />
          <span className="bg-danger-50" />
        </div>
        {imt && <span className="absolute -top-1 h-4 w-1 -translate-x-1/2 rounded-full bg-ink transition-all" style={{ left: `${posisi}%` }} />}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-muted">
        <span>Kurus &lt; 18,5</span>
        <span>Normal</span>
        <span>&gt; 25,0</span>
      </div>
      {catatan && <p className="mt-3 rounded-xl bg-sun-50 px-3 py-2 text-xs text-sun-700">{catatan}</p>}
    </div>
  );
}
