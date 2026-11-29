"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, Clock, Info, Pencil, SearchX, ShoppingBasket, Sparkles, TriangleAlert, Wallet } from "lucide-react";
import { MenuVisual } from "@/components/MenuVisual";
import type { HasilKonsultasi, JenisTolak, Rekomendasi } from "@/lib/engine/konsultasi";
import { jumlah, rupiah } from "@/lib/format";
import { keQuery } from "@/lib/query";
import { OlahragaTab } from "./OlahragaTab";

type Props = { hasil: HasilKonsultasi; tabAwal: string; bahan: { id: number; nama: string; ikon: string }[]; dataGiziKosong: number };

const LABEL_TOLAK: Record<JenisTolak, { teks: string; warna: string }> = {
  bahan: { teks: "Bahan", warna: "bg-sky-50 text-sky-600" },
  budget: { teks: "Budget", warna: "bg-sun-50 text-sun-700" },
  waktu: { teks: "Waktu", warna: "bg-sun-50 text-sun-700" },
  gizi: { teks: "Gizi", warna: "bg-rose-50 text-rose-600" },
};
const STRATEGI = {
  defisit: { tujuan: "Cutting", nama: "defisit kalori" },
  pemeliharaan: { tujuan: "Jaga berat", nama: "pemeliharaan" },
  surplus: { tujuan: "Bulking", nama: "surplus kalori" },
};
const TABS = [
  { id: "rencana", label: "Rencana" },
  { id: "rekomendasi", label: "Menu" },
  { id: "alternatif", label: "Belum cocok" },
  { id: "olahraga", label: "Olahraga" },
];

export function HasilView({ hasil, tabAwal, bahan, dataGiziKosong }: Props) {
  const { input, ringkasan: r, rekomendasi, tidakLolos, rencana } = hasil;
  const [tab, setTab] = useState(TABS.some((t) => t.id === tabAwal) ? tabAwal : "rencana");
  const q = keQuery(input);
  const s = STRATEGI[r.strategi];

  function pilihTab(id: string) {
    setTab(id);
    // simpan tab di URL supaya tombol kembali dari detail menu membuka tab yang sama
    const url = new URL(window.location.href);
    url.searchParams.set("tab", id);
    window.history.replaceState(null, "", url);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 pt-5 pb-20 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <Link href={`/cari?${keQuery(input, { langkah: "3" })}`} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
          <ChevronLeft className="size-4" /> Ubah data
        </Link>
        <div className="hidden flex-wrap justify-end gap-1.5 sm:flex">
          {bahan.slice(0, 5).map((b) => (
            <span key={b.id} className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs ring-1 ring-line"><span className="emoji">{b.ikon}</span>{b.nama}</span>
          ))}
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs ring-1 ring-line"><Clock className="size-3" />≤ {input.waktuMaks} mnt</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs ring-1 ring-line"><Wallet className="size-3" />{input.bolehBelanja ? rupiah(input.budget) : "tanpa belanja"}</span>
        </div>
      </div>

      {dataGiziKosong > 0 && (
        <div role="alert" className="mt-4 flex gap-3 rounded-2xl border border-danger-500/20 bg-danger-50 p-4 text-[13px] leading-relaxed text-danger-600">
          <TriangleAlert className="mt-0.5 size-5 shrink-0" />
          <p>
            <b className="block">Data gizi {dataGiziKosong} bahan belum diisi</b>
            Kalori menu belum bisa dihitung dengan benar. Admin perlu menjalankan <code className="font-mono font-semibold">npm run db:seed</code> atau mengisi gizi bahan di halaman admin.
          </p>
        </div>
      )}

      {/* ---------- Peringatan rule pengaman ---------- */}
      {r.peringatan.map((p) => (
        <div key={p} role="alert" className="mt-4 flex gap-3 rounded-2xl border border-sun-100 bg-sun-50 p-4 animasi-naik">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sun-100"><TriangleAlert className="size-5 text-sun-700" /></span>
          <div>
            <p className="font-extrabold text-sun-700">{input.profil.tujuan === "cutting" ? "Cutting belum disarankan" : "Bulking belum disarankan"}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-sun-700">{p} Konsultasikan ke ahli gizi kalau ingin membentuk badan.</p>
          </div>
        </div>
      ))}

      {/* ---------- Ringkasan gizi ---------- */}
      <section className="mt-4 rounded-[22px] bg-brand-700 p-5 text-white animasi-naik sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-wider text-brand-200 uppercase">Ringkasan gizi</span>
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-bold">{s.tujuan} · {s.nama}</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <p className="text-xs text-brand-200">Target energi / hari</p>
            <p className="mt-0.5 text-[28px] font-extrabold tabular-nums">{r.targetKalori.toLocaleString("id-ID")}<span className="text-sm font-semibold"> kkal</span></p>
          </div>
          <div>
            <p className="text-xs text-brand-200">Target protein / hari</p>
            <p className="mt-0.5 text-[28px] font-extrabold tabular-nums">{r.targetProtein}<span className="text-sm font-semibold"> g</span></p>
          </div>
          <div className="hidden sm:block">
            <p className="text-xs text-brand-200">IMT</p>
            <p className="mt-0.5 text-[28px] font-extrabold tabular-nums">{r.imt.toLocaleString("id-ID")}<span className="text-sm font-semibold"> {r.kategoriImt.toLowerCase()}</span></p>
          </div>
          <div className="hidden sm:block">
            <p className="text-xs text-brand-200">Kebutuhan harian</p>
            <p className="mt-0.5 text-[28px] font-extrabold tabular-nums">{r.tdee.toLocaleString("id-ID")}<span className="text-sm font-semibold"> kkal</span></p>
          </div>
        </div>
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-white/15 pt-3 text-xs text-brand-100 sm:hidden">
          <span>IMT <b className="text-white">{r.imt.toLocaleString("id-ID")}</b> ({r.kategoriImt.toLowerCase()})</span>
          <span>Kebutuhan harian <b className="text-white">{r.tdee.toLocaleString("id-ID")}</b> kkal</span>
        </p>
        {r.kaloriDibatasi && (
          <p className="mt-3 flex gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs leading-relaxed text-brand-50">
            <Info className="mt-px size-3.5 shrink-0" /> Target dinaikkan ke batas aman minimum ({r.targetKalori.toLocaleString("id-ID")} kkal). Defisit lebih besar tidak disarankan tanpa pengawasan.
          </p>
        )}
      </section>

      {/* ---------- Tab ---------- */}
      <div role="tablist" className="sticky top-16 z-20 -mx-4 mt-4 bg-cream/90 px-4 py-2 backdrop-blur-md sm:mx-0 sm:px-0">
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-soft p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => pilihTab(t.id)}
              className={`h-10 rounded-lg text-[13px] transition sm:text-sm ${tab === t.id ? "bg-white font-bold text-ink shadow-sm" : "text-muted hover:text-ink"}`}
            >
              {t.label}
              {t.id === "alternatif" && tidakLolos.length > 0 && <span className="ml-1 hidden text-xs text-muted sm:inline">({tidakLolos.length})</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4" key={tab}>
        {tab === "rencana" && (rencana ? <TabRencana hasil={hasil} q={q} /> : <KosongView hasil={hasil} q={q} />)}
        {tab === "rekomendasi" && (rekomendasi.length ? <TabRekomendasi rek={rekomendasi} q={q} strategi={r.strategi} /> : <KosongView hasil={hasil} q={q} />)}
        {tab === "alternatif" && <TabAlternatif hasil={hasil} q={q} />}
        {tab === "olahraga" && <OlahragaTab program={hasil.olahraga} q={q} />}
      </div>
    </main>
  );
}

// ------------------------------------------------------------------ Rencana makan
const GAYA_WAKTU = {
  Sarapan: "text-sun-700",
  "Makan siang": "text-brand-700",
  "Makan malam": "text-sky-600",
} as const;

function TabRencana({ hasil, q }: { hasil: HasilKonsultasi; q: string }) {
  const { rencana, ringkasan: r } = hasil;
  if (!rencana) return null;
  const persen = (n: number, t: number) => Math.min(100, Math.round((n / t) * 100));
  const selisih = rencana.totalEnergi - r.targetKalori;

  // Daftar belanja gabungan untuk 3 menu (takaran dikali porsi)
  const belanja = new Map<number, { nama: string; ikon: string; jumlah: number; satuan: string; biaya: number }>();
  for (const m of rencana.menu)
    for (const b of m.menu.daftarBelanja) {
      const ada = belanja.get(b.bahanId);
      if (ada) {
        ada.jumlah += b.jumlah * m.porsi;
        ada.biaya += b.biaya * m.porsi;
      } else belanja.set(b.bahanId, { nama: b.nama, ikon: b.ikon, jumlah: b.jumlah * m.porsi, satuan: b.satuan, biaya: b.biaya * m.porsi });
    }
  const totalBelanja = [...belanja.values()].reduce((t, b) => t + b.biaya, 0) + rencana.camilan.reduce((t, c) => t + c.harga, 0);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 animasi-naik lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <h2 className="text-lg font-extrabold">Menu hari ini</h2>
        <p className="text-[13px] text-muted">Dari bahan yang kamu punya, porsi sudah disesuaikan dengan target.</p>
        <ol className="mt-3 space-y-2.5">
          {rencana.menu.map((m) => (
            <li key={m.waktu}>
              <Link href={`/menu/${m.menu.menu.id}?${q}&porsi=${m.porsi}`} className="group flex items-center gap-3 rounded-2xl border border-line bg-white p-3 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card">
                <MenuVisual ikon={m.menu.menu.ikon} gambar={m.menu.menu.gambar} nama={m.menu.menu.nama} id={m.menu.menu.id} ukuran="sm" className="size-16 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className={`text-[11px] font-bold tracking-wide uppercase ${GAYA_WAKTU[m.waktu]}`}>{m.waktu}</p>
                  <p className="truncate font-bold group-hover:text-brand-700">{m.menu.menu.nama}</p>
                  <p className="text-xs text-muted">{jumlah(m.porsi)} porsi · {m.menu.menu.waktuMasak} menit{m.menu.daftarBelanja.length ? ` · beli ${m.menu.daftarBelanja.length} bahan` : ""}</p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-extrabold">{m.energi.toLocaleString("id-ID")}</p>
                  <p className="text-[11px] text-muted">kkal · {m.protein} g</p>
                </div>
              </Link>
            </li>
          ))}
        </ol>

        {rencana.camilan.length > 0 && (
          <section className="mt-4">
            <h3 className="font-extrabold">Camilan</h3>
            <p className="text-[13px] text-muted">
              {rencana.jenisCamilan === "C3" ? "Untuk menutup target kalori bulking." : rencana.jenisCamilan === "C1" ? "Camilan ringan supaya tidak kelaparan." : "Pelengkap supaya kebutuhan harian terpenuhi."} Cukup beli di warung atau minimarket.
            </p>
            <ul className="mt-2.5 grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2">
              {rencana.camilan.map((c) => (
                <li key={c.id} className="flex min-w-0 items-center gap-3 rounded-2xl border border-line bg-white p-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sun-50"><span className="emoji text-2xl">{c.ikon}</span></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{c.nama}</span>
                    <span className="block truncate text-xs text-muted">{c.takaran}</span>
                  </span>
                  <span className="text-right tabular-nums">
                    <span className="block font-extrabold">{c.energi}</span>
                    <span className="block text-[11px] text-muted">kkal · {c.protein.toLocaleString("id-ID")} g</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <aside className="space-y-3 lg:pt-12">
        <section className="rounded-2xl border border-line bg-white p-4">
          <h3 className="font-extrabold">Total vs target</h3>
          <Bar label="Energi" nilai={`${rencana.totalEnergi.toLocaleString("id-ID")} / ${r.targetKalori.toLocaleString("id-ID")} kkal`} persen={persen(rencana.totalEnergi, r.targetKalori)} warna="bg-brand-600" />
          <Bar label="Protein" nilai={`${rencana.totalProtein} / ${r.targetProtein} g`} persen={persen(rencana.totalProtein, r.targetProtein)} warna="bg-sky-600" />
          {!rencana.saranTambahan && (
            <p className="mt-3 flex items-center gap-1.5 text-[13px] font-semibold text-brand-700">
              <Check className="size-4" strokeWidth={3} /> Target tercapai{Math.abs(selisih) > 0 ? `, selisih ${Math.abs(selisih)} kkal` : ""}
            </p>
          )}
        </section>
        {rencana.saranTambahan && (
          <p className="rounded-2xl bg-brand-50 px-4 py-3 text-[13px] leading-relaxed text-brand-800">
            <b className="block">Saran tambahan</b>
            {rencana.saranTambahan}
          </p>
        )}
        {rencana.totalProtein < r.targetProtein && (
          <p className="rounded-2xl bg-sky-50 px-4 py-3 text-[13px] leading-relaxed text-sky-600">
            <b className="block">Protein masih kurang {r.targetProtein - rencana.totalProtein} g</b>
            Tambah lauk tinggi protein seperti telur, tempe, atau tahu, atau pilih bahan ayam/ikan di langkah bahan.
          </p>
        )}
        <section className="rounded-2xl border border-line bg-white p-4">
          <div className="flex items-baseline justify-between">
            <h3 className="font-extrabold">Belanja hari ini</h3>
            <span className="font-extrabold tabular-nums">{rupiah(totalBelanja)}</span>
          </div>
          {belanja.size ? (
            <ul className="mt-2 space-y-1.5 text-sm">
              {[...belanja.values()].map((b) => (
                <li key={b.nama} className="flex items-center gap-2">
                  <span className="emoji">{b.ikon}</span>
                  <span className="flex-1">{b.nama} <span className="text-muted">{jumlah(b.jumlah)} {b.satuan}</span></span>
                  <span className="tabular-nums">{rupiah(b.biaya)}</span>
                </li>
              ))}
              {rencana.camilan.map((c) => (
                <li key={c.id} className="flex items-center gap-2">
                  <span className="emoji">{c.ikon}</span>
                  <span className="flex-1">{c.nama} <span className="text-muted">(camilan)</span></span>
                  <span className="tabular-nums">{rupiah(c.harga)}</span>
                </li>
              ))}
            </ul>
          ) : rencana.camilan.length ? (
            <ul className="mt-2 space-y-1.5 text-sm">
              {rencana.camilan.map((c) => (
                <li key={c.id} className="flex items-center gap-2">
                  <span className="emoji">{c.ikon}</span>
                  <span className="flex-1">{c.nama} <span className="text-muted">(camilan)</span></span>
                  <span className="tabular-nums">{rupiah(c.harga)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-muted">Tidak perlu belanja, semua bahan sudah ada.</p>
          )}
          <p className="mt-2 text-[11px] text-muted">Budget berlaku per menu. Harga masih perkiraan.</p>
        </section>
      </aside>
    </div>
  );
}

function Bar({ label, nilai, persen, warna }: { label: string; nilai: string; persen: number; warna: string }) {
  return (
    <div className="mt-3">
      <div className="flex justify-between text-[13px]"><span>{label}</span><span className="font-bold tabular-nums">{nilai}</span></div>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-soft">
        <div className={`h-full rounded-full ${warna} transition-all duration-700`} style={{ width: `${persen}%` }} />
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Rekomendasi
function TabRekomendasi({ rek, q: qDasar, strategi }: { rek: Rekomendasi[]; q: string; strategi: keyof typeof STRATEGI }) {
  const q = `${qDasar}&tab=rekomendasi`;
  const [utama, ...lain] = rek;
  const alasanUtama =
    strategi === "defisit" ? "Protein tinggi untuk energinya, pas untuk defisit kalori." : strategi === "surplus" ? "Protein paling tinggi, mendukung pembentukan otot." : "Paling banyak memakai bahan yang kamu punya.";
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 animasi-naik md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <Link href={`/menu/${utama.menu.id}?${q}`} className="group block overflow-hidden rounded-[22px] border border-brand-500 bg-white shadow-[0_6px_20px_rgba(35,122,73,0.12)] md:self-start">
        <div className="relative">
          <MenuVisual ikon={utama.menu.ikon} gambar={utama.menu.gambar} nama={utama.menu.nama} id={utama.menu.id} ukuran="xl" className="aspect-[16/9] w-full" />
          <span className="tag absolute top-3 left-3 bg-brand-600 py-1 text-white"><Sparkles className="size-3" /> Paling cocok</span>
        </div>
        <div className="p-4 sm:p-5">
          <h2 className="text-xl font-extrabold group-hover:text-brand-700">{utama.menu.nama}</h2>
          <Chips r={utama} />
          <p className="mt-2.5 text-[13px] text-muted">{alasanUtama}</p>
        </div>
      </Link>
      <div>
        <h2 className="font-extrabold">Pilihan lain</h2>
        <ul className="mt-2 space-y-2">
          {lain.map((r) => (
            <li key={r.menu.id}>
              <Link href={`/menu/${r.menu.id}?${q}`} className="group flex items-center gap-3 rounded-2xl border border-line bg-white p-3 transition hover:border-brand-200 hover:shadow-card">
                <MenuVisual ikon={r.menu.ikon} gambar={r.menu.gambar} nama={r.menu.nama} id={r.menu.id} ukuran="sm" className="size-12 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold group-hover:text-brand-700">{r.menu.nama}</p>
                  <p className="text-xs text-muted">{r.menu.waktuMasak} menit · {r.daftarBelanja.length ? `belanja ${rupiah(r.biayaBelanja)}` : "tanpa belanja"}</p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-extrabold">{r.gizi.energi}</p>
                  <p className="text-[11px] text-muted">kkal · {r.gizi.protein.toLocaleString("id-ID")} g</p>
                </div>
              </Link>
            </li>
          ))}
          {lain.length === 0 && <p className="text-sm text-muted">Tidak ada pilihan lain untuk bahan dan batasanmu.</p>}
        </ul>
      </div>
    </div>
  );
}

function Chips({ r }: { r: Rekomendasi }) {
  return (
    <div className="mt-2.5 flex flex-wrap gap-1.5">
      <span className="tag bg-brand-50 py-1 text-brand-700 tabular-nums">{r.gizi.energi} kkal</span>
      <span className="tag bg-sky-50 py-1 text-sky-600 tabular-nums">{r.gizi.protein.toLocaleString("id-ID")} g protein</span>
      <span className="tag bg-soft py-1 font-medium text-muted"><Clock className="size-3" />{r.menu.waktuMasak} menit</span>
      <span className="tag bg-soft py-1 font-medium text-muted"><ShoppingBasket className="size-3" />{r.daftarBelanja.length ? `Belanja ${rupiah(r.biayaBelanja)}` : "Tanpa belanja"}</span>
    </div>
  );
}

// ------------------------------------------------------------------ Belum cocok
function TabAlternatif({ hasil, q: qDasar }: { hasil: HasilKonsultasi; q: string }) {
  const q = `${qDasar}&tab=alternatif`;
  const { tidakLolos } = hasil;
  if (tidakLolos.length === 0)
    return <p className="rounded-2xl border border-line bg-white p-5 text-center text-sm text-muted animasi-naik">Semua menu yang memakai bahanmu sudah masuk rekomendasi.</p>;
  return (
    <div className="animasi-naik">
      <p className="text-[13px] text-muted">Menu ini memakai bahanmu, tetapi ada syarat yang belum terpenuhi.</p>
      <DaftarTidakLolos hasil={hasil} q={q} />
      <SaranGizi hasil={hasil} />
      {hasil.saran && <SaranBox hasil={hasil} />}
      <p className="mt-4 text-center text-xs text-muted"><Link href={`/cari?${qDasar}&langkah=2`} className="font-semibold text-brand-700">Tambah bahan</Link> untuk membuka menu lain.</p>
    </div>
  );
}

function DaftarTidakLolos({ hasil, q }: { hasil: HasilKonsultasi; q: string }) {
  return (
    <ul className="mt-3 grid gap-2.5 text-left md:grid-cols-2">
      {hasil.tidakLolos.map((t) => (
        <li key={t.menu.id}>
          <Link href={`/menu/${t.menu.id}?${q}&bagian=kenapa`} className="flex gap-3 rounded-2xl border border-dashed border-[#d4dbd6] bg-[#f8f9f7] p-3 transition hover:bg-white">
            <MenuVisual ikon={t.menu.ikon} gambar={t.menu.gambar} nama={t.menu.nama} id={t.menu.id} ukuran="sm" className="size-12 shrink-0 rounded-xl opacity-70 grayscale-[40%]" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="font-bold">{t.menu.nama}</p>
                <span className={`tag shrink-0 ${LABEL_TOLAK[t.jenis].warna}`}>{LABEL_TOLAK[t.jenis].teks}</span>
              </div>
              <ul className="mt-0.5 space-y-0.5 text-xs leading-relaxed text-muted">
                {t.alasan.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Saran jika menu ditolak karena energinya tidak sesuai strategi (tujuan tidak disarankan untuk diganti). */
function SaranGizi({ hasil }: { hasil: HasilKonsultasi }) {
  const gizi = hasil.tidakLolos.filter((t) => t.jenis === "gizi");
  if (gizi.length === 0) return null;
  const s = hasil.ringkasan.strategi;
  const teks =
    s === "surplus"
      ? "Untuk bulking, menu di bawah 250 kkal per porsi (umumnya sayur saja) tidak dipakai karena terlalu ringan. Tambahkan bahan pokok atau lauk seperti nasi, mi, kentang, telur, tempe, tahu, atau ayam."
      : s === "defisit"
        ? "Untuk cutting, menu di atas 500 kkal per porsi tidak dipakai karena terlalu berat. Tambahkan lauk atau sayur seperti telur, tahu, ikan, kangkung, atau bayam supaya ada pilihan yang lebih ringan."
        : "Beberapa menu tidak sesuai dengan kebutuhan energimu.";
  return (
    <div className="mt-4 flex gap-3 rounded-2xl bg-rose-50 p-4 text-left text-[13px] leading-relaxed text-rose-600">
      <Info className="mt-0.5 size-4 shrink-0" />
      <p><b className="block">{gizi.length} menu tertahan karena kalorinya</b>{teks}</p>
    </div>
  );
}

function SaranBox({ hasil }: { hasil: HasilKonsultasi }) {
  const { saran, input } = hasil;
  if (!saran) return null;
  return (
    <div className="mt-4 rounded-2xl border border-line bg-white p-4 text-left">
      <p className="flex items-center gap-2 text-sm font-bold text-brand-700"><Sparkles className="size-4" /> Saran sistem</p>
      <p className="mt-1.5 text-[15px] leading-relaxed">{saran.teks}</p>
      <Link
        href={`/hasil?${keQuery({
          ...input,
          bolehBelanja: saran.ubah.bolehBelanja ?? input.bolehBelanja,
          budget: saran.ubah.budget ?? input.budget,
          waktuMaks: saran.ubah.waktuMaks ?? input.waktuMaks,
        })}`}
        className="btn-primary btn-lg mt-4 w-full"
      >
        Terapkan saran
      </Link>
    </div>
  );
}

function KosongView({ hasil, q }: { hasil: HasilKonsultasi; q: string }) {
  const adaRelevan = hasil.tidakLolos.length > 0;
  return (
    <div className="mx-auto max-w-2xl py-4 text-center animasi-naik">
      <div className="mx-auto grid size-16 place-items-center rounded-3xl bg-white ring-1 ring-line">
        <SearchX className="size-7 text-muted" />
      </div>
      <h2 className="mt-4 text-2xl font-extrabold">Belum ada menu yang cocok</h2>
      <p className="mx-auto mt-2 max-w-md text-muted">
        {adaRelevan
          ? "Ada menu yang memakai bahanmu, tetapi masih tertahan syarat di bawah ini."
          : "Belum ada menu yang memakai bahan pilihanmu. Coba tambah bahan pokok atau lauk."}
      </p>
      <SaranGizi hasil={hasil} />
      <SaranBox hasil={hasil} />
      {adaRelevan && <DaftarTidakLolos hasil={hasil} q={`${q}&tab=alternatif`} />}
      <Link href={`/cari?${q}&langkah=2`} className="btn-secondary btn-lg mt-5">
        <Pencil className="size-4" /> Ubah bahan
      </Link>
      <p className="mt-5 text-sm text-muted">
        Saran olahraga tetap tersedia di tab <b>Olahraga</b>. <ChevronRight className="inline size-3.5" />
      </p>
    </div>
  );
}
