"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronLeft, ChevronRight, Info, Lightbulb, RefreshCw, RotateCcw, TriangleAlert } from "lucide-react";
import { IkonMakanan } from "@/components/IkonMakanan";
import { IkonTangan, TANGAN_UNTUK } from "@/components/IkonTangan";
import type { HasilKonsultasi } from "@/lib/engine/konsultasi";
import type { IsiPiring, JenisIkon, RencanaHarian, WaktuMakan } from "@/lib/engine/porsi";
import { keQuery } from "@/lib/query";
import { PROGRAM_LABEL } from "@/lib/format";
import { OlahragaTab } from "./OlahragaTab";
import { PrinsipTab } from "./PrinsipTab";

type Mode = "tangan" | "rumahan" | "gram";
type Props = { hasil: HasilKonsultasi; tabAwal: string };

const TABS = [
  { id: "porsi", label: "Porsi" },
  { id: "prinsip", label: "Prinsip" },
  { id: "olahraga", label: "Olahraga" },
];
const MODE: { id: Mode; label: string }[] = [
  { id: "tangan", label: "Tangan" },
  { id: "rumahan", label: "Rumahan" },
  { id: "gram", label: "Gram" },
];
const WARNA_BAGIAN: Record<string, string> = { karbo: "bg-sun-50", protein: "bg-rose-50", sayur: "bg-brand-50", minyak: "bg-lime-soft", buah: "bg-sun-50" };
const IKON_CAMILAN: Record<string, JenisIkon> = { pisang: "pisang", telur: "telur", susu: "susu", "susu-kedelai": "susu", ubi: "ubi", yoghurt: "susu" };

const angka = (n: number) => Math.round(n).toLocaleString("id-ID");
const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

/** Daftar id per waktu makan untuk URL (kosong = bawaan; koma di akhir dibuang), mis. "telur,,tempe". */
function daftarUrl(x: (string | null)[]) {
  const l = x.map((v) => v ?? "");
  while (l.length && !l[l.length - 1]) l.pop();
  return l.join(",");
}
/** URL halaman hasil dengan hari, lauk pengganti, dan karbo pengganti. */
function hrefJadwal(q: string, hari: number, lauk: (string | null)[] = [], karbo: (string | null)[] = []) {
  const l = daftarUrl(lauk);
  const k = daftarUrl(karbo);
  return `/hasil?${q}&hari=${hari + 1}${l ? `&lauk=${l}` : ""}${k ? `&karbo=${k}` : ""}`;
}

export function HasilView({ hasil, tabAwal }: Props) {
  const { input, ringkasan: r } = hasil;
  const [tab, setTab] = useState(TABS.some((t) => t.id === tabAwal) ? tabAwal : "porsi");
  const q = keQuery(input);
  const p = PROGRAM_LABEL[r.strategi];

  function pilihTab(id: string) {
    setTab(id);
    // simpan tab di URL supaya tombol kembali dari halaman lain membuka tab yang sama
    const url = new URL(window.location.href);
    url.searchParams.set("tab", id);
    window.history.replaceState(null, "", url);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 pt-5 pb-20 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <Link href={`/cari?${keQuery(input, { langkah: "2" })}`} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
          <ChevronLeft className="size-4" /> Ubah data
        </Link>
      </div>

      {/* ---------- Peringatan rule pengaman ---------- */}
      {r.peringatan.map((teks) => (
        <div key={teks} role="alert" className="mt-4 flex gap-3 rounded-2xl border border-sun-100 bg-sun-50 p-4 animasi-naik">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sun-100"><TriangleAlert className="size-5 text-sun-700" /></span>
          <div>
            <p className="font-extrabold text-sun-700">{input.profil.program === "diet" ? "Diet belum disarankan" : "Bulking belum disarankan"}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-sun-700">{teks} Konsultasikan ke ahli gizi kalau ingin membentuk badan.</p>
          </div>
        </div>
      ))}

      {/* ---------- Ringkasan target ---------- */}
      <section className="relative mt-4 overflow-hidden rounded-[24px] bg-hutan p-5 text-white animasi-naik sm:p-6">
        <div className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-hutan-2" />
        <div className="relative flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-wider text-brand-200 uppercase">Target harianmu</span>
          <span className="rounded-full bg-lime px-2.5 py-1 text-xs font-bold text-hutan">{p.judul} · {p.strategi}</span>
        </div>
        <div className="relative mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Angka label="Energi / hari" nilai={angka(r.targetKalori)} satuan="kkal" utama />
          <Angka label="Protein / hari" nilai={String(r.targetProtein)} satuan="g" utama />
          <Angka label="IMT" nilai={r.imt.toLocaleString("id-ID")} satuan={r.kategoriImt.toLowerCase()} />
          <Angka label="Kebutuhan harian" nilai={angka(r.tdee)} satuan="kkal" />
        </div>
        {r.kaloriDibatasi && (
          <p className="relative mt-3 flex gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs leading-relaxed text-brand-50">
            <Info className="mt-px size-3.5 shrink-0" /> Target dinaikkan ke batas aman minimum ({angka(r.targetKalori)} kkal). Defisit lebih besar tidak disarankan tanpa pengawasan.
          </p>
        )}
      </section>

      {/* ---------- Tab ---------- */}
      <div role="tablist" className="sticky top-16 z-20 -mx-4 mt-4 bg-cream/90 px-4 py-2 backdrop-blur-md sm:mx-0 sm:px-0">
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-soft p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => pilihTab(t.id)}
              className={`h-10 rounded-lg text-sm transition ${tab === t.id ? "bg-white font-bold text-ink shadow-sm" : "text-muted hover:text-ink"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4" key={tab}>
        {tab === "porsi" && <TabPorsi hasil={hasil} q={q} />}
        {tab === "prinsip" && <PrinsipTab hasil={hasil} />}
        {tab === "olahraga" && <OlahragaTab program={hasil.olahraga} q={q} />}
      </div>
    </main>
  );
}

function Angka({ label, nilai, satuan, utama }: { label: string; nilai: string; satuan: string; utama?: boolean }) {
  return (
    <div className={utama ? "" : "rounded-xl bg-white/8 px-3 py-2 sm:bg-transparent sm:p-0"}>
      <p className="text-xs text-brand-200">{label}</p>
      <p className={`mt-0.5 font-extrabold tabular-nums ${utama ? "text-[28px] text-lime sm:text-[32px]" : "text-lg sm:text-[28px]"}`}>
        {nilai}<span className="text-sm font-semibold text-white"> {satuan}</span>
      </p>
    </div>
  );
}

// ------------------------------------------------------------------ Tab Porsi
function TabPorsi({ hasil, q }: { hasil: HasilKonsultasi; q: string }) {
  const [mode, setMode] = useState<Mode>("tangan");
  const { rencana, piring, ringkasan: r, input } = hasil;

  // ingat pilihan satuan di perangkat ini
  useEffect(() => {
    const simpan = localStorage.getItem("kepalin-satuan");
    if (simpan === "tangan" || simpan === "rumahan" || simpan === "gram") setMode(simpan);
  }, []);
  const ganti = (m: Mode) => {
    setMode(m);
    try { localStorage.setItem("kepalin-satuan", m); } catch { /* penyimpanan tidak tersedia */ }
  };

  if (!rencana) return <p className="rounded-2xl bg-danger-50 p-4 text-sm text-danger-600">Paket porsi tidak ditemukan. Hubungi admin.</p>;
  const persenE = Math.min(100, Math.round((rencana.total.energi / r.targetKalori) * 100));
  const persenP = Math.min(100, Math.round((rencana.total.protein / r.targetProtein) * 100));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 animasi-naik lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-6">
        {/* Isi piring */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold">Isi piringmu tiap kali makan</h2>
              <p className="text-[13px] text-muted">Makan {input.makan}x sehari dengan porsi ini, ditambah buah 1 kepalan sehari.</p>
            </div>
            <div role="radiogroup" aria-label="Satuan takaran" className="grid grid-cols-3 gap-1 rounded-xl bg-soft p-1">
              {MODE.map((m) => (
                <button
                  key={m.id}
                  role="radio"
                  aria-checked={mode === m.id}
                  onClick={() => ganti(m.id)}
                  className={`h-9 rounded-lg px-3 text-[13px] transition ${mode === m.id ? "bg-hutan font-bold text-lime" : "text-muted hover:text-ink"}`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {piring.map((b) => <KartuPiring key={b.bagian} b={b} mode={mode} />)}
          </div>
          <div className="mt-2.5 flex items-center gap-3 rounded-2xl border border-dashed border-brand-200 bg-white p-3">
            <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${WARNA_BAGIAN.buah}`}><IkonMakanan jenis="pisang" className="size-9" /></span>
            <p className="min-w-0 flex-1 text-[13px] leading-snug">
              <b className="block text-sm">+ Buah {rencana.buah.takaran[mode]} sehari</b>
              <span className="text-muted">Hari ini {rencana.buah.isi.toLowerCase()}, atau buah lain sebesar kepalan. ±{rencana.buah.energi} kkal.</span>
            </p>
          </div>
        </section>

        {/* Jadwal */}
        <section>
          <h2 className="text-lg font-extrabold">Jadwal makan hari {HARI[rencana.hari]}</h2>
          <p className="text-[13px] text-muted">Lauk dan sayur bergiliran tiap hari. Ukuran lauk tetap sama, jadi lauknya boleh kamu tukar.</p>
          <nav aria-label="Pilih hari" className="mt-3 grid grid-cols-7 gap-1 rounded-xl bg-soft p-1">
            {HARI.map((h, i) => (
              <Link
                key={h}
                href={hrefJadwal(q, i, [])}
                scroll={false}
                aria-current={rencana.hari === i ? "date" : undefined}
                className={`grid h-9 place-items-center rounded-lg text-[13px] transition ${rencana.hari === i ? "bg-hutan font-bold text-lime" : "text-muted hover:text-ink"}`}
              >
                {h.slice(0, 3)}
              </Link>
            ))}
          </nav>
          <ol className="mt-3">
            {rencana.jadwal.map((m, i) => (
              <BarisJadwal
                key={m.waktu}
                m={m}
                mode={mode}
                garis={i < rencana.jadwal.length - 1 || rencana.camilan.length > 0}
                rencana={rencana}
                hrefTukar={(jenis, id) => {
                  const lauk = rencana.jadwal.map((x, j) => (jenis === "lauk" && j === i ? (id === x.laukAsal ? null : id) : x.ditukar ? x.lauk.id : null));
                  const karbo = rencana.jadwal.map((x, j) => (jenis === "karbo" && j === i ? (id === "nasi" ? null : id) : x.karbo.id === "nasi" ? null : x.karbo.id));
                  return hrefJadwal(q, rencana.hari, lauk, karbo);
                }}
              />
            ))}
            {rencana.camilan.length > 0 && (
              <li className="relative flex gap-3">
                <span className="w-11 shrink-0 pt-3 text-xs font-bold text-muted">Kapan saja</span>
                <div className="min-w-0 flex-1 rounded-2xl border border-dashed border-sun-500/50 bg-sun-50/60 p-3">
                  <p className="text-[11px] font-bold tracking-wide text-sun-700 uppercase">Camilan tambahan</p>
                  <ul className="mt-1.5 space-y-1.5">
                    {rencana.camilan.map((c) => (
                      <li key={c.id} className="flex items-center gap-2.5 text-[13px]">
                        {IKON_CAMILAN[c.id] ? <IkonMakanan jenis={IKON_CAMILAN[c.id]} className="size-7 shrink-0" /> : <span className="emoji grid size-7 shrink-0 place-items-center text-lg">{c.ikon}</span>}
                        <span className="min-w-0 flex-1"><b>{c.nama}</b> <span className="text-muted">{c.takaran}</span></span>
                        <span className="shrink-0 text-xs font-bold tabular-nums">{c.energi} kkal</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            )}
          </ol>
        </section>
      </div>

      <aside className="space-y-4">
        {/* Total vs target */}
        <section className="rounded-2xl border border-line bg-white p-4">
          <h3 className="font-extrabold">Total sehari vs target</h3>
          <Bar label="Energi" nilai={rencana.total.energi} target={r.targetKalori} satuan="kkal" persen={persenE} />
          <Bar label="Protein" nilai={rencana.total.protein} target={r.targetProtein} satuan="g" persen={persenP} />
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Porsi utama + buah: {angka(rencana.totalPiring.energi)} kkal, {angka(rencana.totalPiring.protein)} g protein
            {rencana.camilan.length > 0 && ` · camilan: +${angka(rencana.camilan.reduce((t, c) => t + c.energi, 0))} kkal`}
            {rencana.tambahan.energi > 0 && ` · porsi tambahan: +${angka(rencana.tambahan.energi)} kkal`}
            {rencana.pengurangan.energi > 0 && ` · nasi dikurangi: −${angka(rencana.pengurangan.energi)} kkal`}. Angka perkiraan karena takaran tangan tiap orang berbeda.
          </p>
        </section>

        {rencana.saran.length > 0 && (
          <section className="space-y-2">
            {rencana.saran.map((s) => (
              <p key={s.teks} className={`flex gap-2.5 rounded-2xl p-3.5 text-[13px] leading-relaxed ${s.jenis === "pas" ? "bg-brand-50 text-brand-800" : s.jenis === "tambahan" || s.jenis === "pengurangan" ? "bg-lime-soft text-hutan" : s.jenis === "lebih" ? "bg-sky-50 text-sky-600" : "bg-sun-50 text-sun-700"}`}>
                <Lightbulb className="mt-0.5 size-4 shrink-0" /> {s.teks}
              </p>
            ))}
          </section>
        )}

        {rencana.proteinTambahan.length > 0 && (
          <section className="rounded-2xl border border-line bg-white p-4">
            <h3 className="text-sm font-extrabold">Pilih salah satu sumber protein tambahan</h3>
            <ul className="mt-2 divide-y divide-line">
              {rencana.proteinTambahan.map((x) => (
                <li key={x.nama} className="flex items-center justify-between gap-2 py-2 text-[13px]">
                  <span className="min-w-0"><b>{x.jumlah}× {x.nama.toLowerCase()}</b> <span className="block text-xs text-muted">{x.takaran} · {x.protein} g protein</span></span>
                  <span className="shrink-0 text-xs font-bold text-brand-600">+{Math.round(x.jumlah * x.protein)} g</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Link href={`/alasan?${q}`} className="group flex items-center gap-3 rounded-2xl bg-hutan p-4 text-white transition hover:-translate-y-0.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-lime"><IkonMakanan jenis="ikan" className="size-8" /></span>
          <span className="min-w-0 flex-1">
            <b className="block">Pilihan lauk & Kenapa ini?</b>
            <span className="text-xs text-brand-200">Tukar lauk, pengganti nasi, dan alasan porsimu beserta sumbernya.</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-lime transition group-hover:translate-x-0.5" />
        </Link>
      </aside>
    </div>
  );
}

function KartuPiring({ b, mode }: { b: IsiPiring; mode: Mode }) {
  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-3 sm:p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className={`grid size-14 place-items-center rounded-2xl ${WARNA_BAGIAN[b.bagian]}`}><IkonMakanan jenis={b.ikon} className="size-11" /></span>
        <span className="grid size-10 place-items-center rounded-xl bg-cream" title="Takaran tangan"><IkonTangan jenis={TANGAN_UNTUK[b.bagian]} className="size-8" /></span>
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-bold tracking-wide text-muted uppercase">{b.judul}</p>
        <p className="mt-0.5 text-[15px] leading-snug font-extrabold sm:text-base">{b.takaran[mode]}</p>
        <p className="mt-0.5 truncate text-xs text-muted">{b.bagian === "protein" ? "telur, ayam, ikan, tempe, tahu, dll." : b.bagian === "karbo" ? "nasi, kentang, ubi, jagung, dll." : b.isi.toLowerCase()} · ±{b.energi} kkal</p>
      </div>
    </div>
  );
}

/** Teks singkat satu bagian piring sesuai satuan yang dipilih, mis. "½ kepalan nasi" / "½ sendok nasi" / "50 g nasi". */
function singkat(b: IsiPiring, mode: Mode, lauk: string) {
  const nama = b.bagian === "karbo" ? (b.isi === "Nasi putih" ? "nasi" : b.isi.toLowerCase()) : b.bagian === "protein" ? lauk : b.bagian === "sayur" ? b.isi.toLowerCase() : "minyak masak";
  const t = b.takaran[mode];
  if (mode === "tangan") return `${t.replace(" tangan", "").replace(" (tanpa jari)", "").replace(" terbuka", "")} ${nama}`;
  if (mode === "gram") return `${t.split(" ").slice(0, 2).join(" ")} ${nama}`;
  if (b.bagian === "sayur") return `${t} ${nama}`;
  if (b.bagian === "minyak") return `maks. ${t} minyak masak`;
  return t;
}

type BarisProps = {
  m: WaktuMakan; mode: Mode; garis: boolean;
  rencana: RencanaHarian;
  hrefTukar: (jenis: "lauk" | "karbo", id: string) => string;
};

function BarisJadwal({ m, mode, garis, rencana, hrefTukar }: BarisProps) {
  const asal = rencana.pilihanLauk.find((l) => l.id === m.laukAsal);
  const karboDitukar = m.karbo.id !== "nasi";
  return (
    <li className="relative flex gap-3 pb-3">
      {garis && <span className="absolute top-10 bottom-0 left-[21px] w-0.5 bg-line" />}
      <span className="w-11 shrink-0 pt-3 text-xs font-bold text-muted">{m.jam}</span>
      <div className="min-w-0 flex-1 rounded-2xl border border-line bg-white p-3">
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-rose-50"><IkonMakanan jenis={m.lauk.ikon} className="size-9" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold tracking-wide text-brand-600 uppercase">{m.waktu}</p>
          <p className="text-[13px] leading-snug">
            {m.isi.map((b, i) => (
              <span key={b.bagian}>{i > 0 && <span className="text-muted"> · </span>}<span className={b.bagian === "protein" || (b.bagian === "karbo" && karboDitukar) ? "font-bold" : ""}>{singkat(b, mode, m.lauk.nama.split(" (")[0].toLowerCase())}</span></span>
            ))}
          </p>
          {m.tambahan.length > 0 && (
            <p className="mt-1 flex flex-wrap gap-1">
              {m.tambahan.map((x) => (
                <span
                  key={x.bagian + x.kode}
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${x.kode === "-" ? "bg-sky-50 text-sky-600" : "bg-lime-soft text-lime-700"}`}
                  title={x.kode === "-" ? "Dikurangi agar total tidak melebihi targetmu" : "Porsi tambahan agar total sesuai targetmu"}
                >
                  {x.takaran[mode]} {x.kode === "-" ? "(dikurangi)" : "tambahan"}
                </span>
              ))}
            </p>
          )}
        </div>
        <div className="shrink-0 text-right tabular-nums">
          <p className="font-extrabold">{angka(m.energi + m.tambahan.reduce((t, x) => t + x.energi, 0))}</p>
          <p className="text-[11px] text-muted">kkal · {Math.round(m.protein + m.tambahan.reduce((t, x) => t + x.protein, 0))} g</p>
        </div>
      </div>
      <details className="group mt-2 border-t border-line pt-2">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-800 [&::-webkit-details-marker]:hidden">
          <RefreshCw className="size-3.5" /> Tukar nasi / lauk
          {(m.ditukar || karboDitukar) && <span className="rounded-full bg-lime-soft px-2 py-0.5 text-[11px] text-lime-700">ditukar</span>}
          <span className="ml-auto inline-flex items-center gap-0.5 font-normal text-muted">
            <span className="group-open:hidden">buka</span><span className="hidden group-open:inline">tutup</span>
            <ChevronDown className="size-3.5 transition group-open:rotate-180 motion-reduce:transition-none" />
          </span>
        </summary>
        <PilihanTukar judul="Karbohidrat (setara porsimu)" pilihan={rencana.pilihanKarbo} aktif={m.karbo.id} href={(id) => hrefTukar("karbo", id)} />
        <PilihanTukar judul="Lauk" pilihan={rencana.pilihanLauk} aktif={m.lauk.id} href={(id) => hrefTukar("lauk", id)} />
        {(m.ditukar || karboDitukar) && (
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
            {karboDitukar && (
              <Link href={hrefTukar("karbo", "nasi")} scroll={false} onClick={(e) => e.currentTarget.closest("details")?.removeAttribute("open")} className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink">
                <RotateCcw className="size-3" /> Kembali ke nasi putih
              </Link>
            )}
            {m.ditukar && asal && (
              <Link href={hrefTukar("lauk", asal.id)} scroll={false} onClick={(e) => e.currentTarget.closest("details")?.removeAttribute("open")} className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink">
                <RotateCcw className="size-3" /> Kembali ke {asal.nama.split(" (")[0].toLowerCase()}
              </Link>
            )}
          </p>
        )}
      </details>
      </div>
    </li>
  );
}

function PilihanTukar({ judul, pilihan, aktif, href }: { judul: string; pilihan: { id: string; nama: string; ikon: JenisIkon; energi: number }[]; aktif: string; href: (id: string) => string }) {
  return (
    <div className="mt-2">
      <p className="text-[11px] font-bold tracking-wide text-muted uppercase">{judul}</p>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {pilihan.map((l) => {
          const dipilih = l.id === aktif;
          return (
            <Link
              key={l.id}
              href={href(l.id)}
              scroll={false}
              // setelah memilih, panel tukar langsung ditutup lagi
              onClick={(e) => e.currentTarget.closest("details")?.removeAttribute("open")}
              aria-current={dipilih ? "true" : undefined}
              className={`inline-flex items-center gap-1.5 rounded-full border py-1 pr-2.5 pl-1 text-xs transition ${dipilih ? "border-hutan bg-hutan font-bold text-lime" : "border-line bg-cream hover:border-brand-300"}`}
            >
              <IkonMakanan jenis={l.ikon} className="size-6" />
              {l.nama.split(" (")[0]} <span className={dipilih ? "text-lime/80" : "text-muted"}>{l.energi} kkal</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function Bar({ label, nilai, target, satuan, persen }: { label: string; nilai: number; target: number; satuan: string; persen: number }) {
  const selisih = nilai - target;
  const pas = Math.abs(selisih) <= target * 0.1;
  return (
    <div className="mt-3">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-semibold">{label}</span>
        <span className="tabular-nums"><b>{angka(nilai)}</b> <span className="text-muted">/ {angka(target)} {satuan}</span></span>
      </div>
      <div className="mt-1.5 h-2.5 rounded-full bg-soft">
        <div className={`h-2.5 rounded-full transition-all ${pas ? "bg-brand-500" : selisih < 0 ? "bg-sun-500" : "bg-sky-600"}`} style={{ width: `${persen}%` }} />
      </div>
      <p className={`mt-1 text-[11px] font-semibold ${pas ? "text-brand-600" : "text-sun-700"}`}>
        {pas ? "Sudah pas (selisih < 10%)" : selisih < 0 ? `Kurang ${angka(-selisih)} ${satuan}` : `Lebih ${angka(selisih)} ${satuan}`}
      </p>
    </div>
  );
}
