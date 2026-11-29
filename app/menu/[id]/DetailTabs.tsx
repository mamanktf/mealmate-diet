"use client";

import { useState } from "react";
import { Check, ClipboardCheck, Copy, Info, ShoppingBasket, X } from "lucide-react";
import type { GiziPorsi } from "@/lib/engine/gizi";
import type { ItemBelanja } from "@/lib/engine/konsultasi";
import { jumlah, rupiah } from "@/lib/format";

type BahanDetail = { id: number; nama: string; ikon: string; jumlah: number; satuan: string; peran: string; ada: boolean; biaya: number; kelas: string };
export type Alasan = { ok: boolean; teks: string };

type Props = {
  tabAwal: string;
  adaInput: boolean;
  porsiAwal: number;
  gizi: GiziPorsi;
  targetKalori: number | null;
  bahan: BahanDetail[];
  langkah: string[];
  belanja: ItemBelanja[] | null;
  alasan: Alasan[];
  lolos: boolean;
  sumber: string | null;
};

const PORSI = [1, 1.5, 2];

export function DetailTabs(p: Props) {
  const [tab, setTab] = useState(["resep", "belanja", "kenapa"].includes(p.tabAwal) ? p.tabAwal : "resep");
  const [porsi, setPorsi] = useState(PORSI.includes(p.porsiAwal) ? p.porsiAwal : 1);
  const TABS = [
    { id: "resep", label: "Resep" },
    { id: "belanja", label: "Daftar Belanja" },
    { id: "kenapa", label: "Kenapa ini?" },
  ];
  const e = Math.round(p.gizi.energi * porsi);

  return (
    <>
      {/* ---------- Gizi ---------- */}
      <section className="rounded-[18px] border border-line bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-extrabold">Gizi {porsi === 1 ? "per porsi" : `${jumlah(porsi)} porsi`}</h2>
          <div className="grid grid-cols-3 gap-0.5 rounded-lg bg-soft p-0.5" role="radiogroup" aria-label="Jumlah porsi">
            {PORSI.map((x) => (
              <button
                key={x}
                role="radio"
                aria-checked={porsi === x}
                onClick={() => setPorsi(x)}
                className={`h-8 rounded-md px-2.5 text-xs transition ${porsi === x ? "bg-white font-bold shadow-sm" : "text-muted"}`}
              >
                {jumlah(x)} porsi
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="text-[34px] leading-none font-extrabold tabular-nums">{e.toLocaleString("id-ID")}</span>
          <span className="text-sm text-muted">kkal</span>
          {p.targetKalori && <span className="tag ml-auto bg-brand-50 py-1 text-brand-700">{Math.round((e / p.targetKalori) * 100)}% target harian</span>}
        </div>
        <div className="mt-3.5 grid grid-cols-3 gap-2">
          <Makro label="Protein" nilai={p.gizi.protein * porsi} warna="bg-sky-50 text-sky-600" />
          <Makro label="Karbo" nilai={p.gizi.karbo * porsi} warna="bg-sun-50 text-sun-700" />
          <Makro label="Lemak" nilai={p.gizi.lemak * porsi} warna="bg-rose-50 text-rose-600" />
        </div>
        <p className="mt-2.5 text-[11px] text-muted">Perkiraan berdasarkan Tabel Komposisi Pangan Indonesia (TKPI), dari bahan utama dan minyak masak.</p>
      </section>

      {/* ---------- Tab ---------- */}
      <section className="mt-5">
        <div role="tablist" className="grid grid-cols-3 gap-1 rounded-xl bg-soft p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`h-10 rounded-lg text-[13px] transition sm:text-sm ${tab === t.id ? "bg-white font-bold text-ink shadow-sm" : "text-muted hover:text-ink"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="pt-5 animasi-naik" key={tab}>
          {tab === "resep" && <Resep {...p} porsi={porsi} />}
          {tab === "belanja" && <Belanja {...p} porsi={porsi} />}
          {tab === "kenapa" && <Kenapa {...p} />}
        </div>
      </section>
    </>
  );
}

function Makro({ label, nilai, warna }: { label: string; nilai: number; warna: string }) {
  return (
    <div className={`rounded-xl p-2.5 ${warna}`}>
      <p className="text-[11px] font-bold">{label}</p>
      <p className="mt-0.5 text-[17px] font-extrabold text-ink tabular-nums">{(Math.round(nilai * 10) / 10).toLocaleString("id-ID")} g</p>
    </div>
  );
}

function Resep({ bahan, langkah, adaInput, sumber, porsi }: Props & { porsi: number }) {
  const utama = bahan.filter((b) => b.peran === "utama");
  const pelengkap = bahan.filter((b) => b.peran === "pelengkap");
  return (
    <div className="grid gap-7 md:grid-cols-[minmax(0,360px)_1fr]">
      <div>
        <h2 className="font-extrabold">Bahan ({jumlah(porsi)} porsi)</h2>
        <ul className="mt-2.5 divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
          {utama.map((b) => (
            <li key={b.id} className="flex items-center gap-3 px-4 py-3">
              <span className="emoji text-xl">{b.ikon}</span>
              <span className="flex-1 font-semibold">{b.nama}</span>
              <span className="text-sm text-muted">{jumlah(b.jumlah * porsi)} {b.satuan}</span>
              {adaInput && (b.ada ? <span className="tag bg-brand-50 text-brand-700">Ada</span> : <span className="tag bg-sun-50 text-sun-700">Beli</span>)}
            </li>
          ))}
        </ul>
        {pelengkap.length > 0 && (
          <div className="mt-3">
            <p className="text-sm font-semibold text-muted">Pelengkap (opsional)</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {pelengkap.map((b) => (
                <span key={b.id} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm ring-1 ring-line">
                  <span className="emoji">{b.ikon}</span> {b.nama} · {jumlah(b.jumlah * porsi)} {b.satuan}
                </span>
              ))}
            </div>
          </div>
        )}
        <p className="mt-3 text-xs text-muted">Bumbu dasar (garam, gula, minyak, merica) tidak dicantumkan.</p>
      </div>

      <div>
        <h2 className="font-extrabold">Cara membuat</h2>
        <ol className="mt-2.5">
          {langkah.map((l, i) => (
            <li key={i} className="relative flex gap-3.5 pb-5 last:pb-0">
              {i < langkah.length - 1 && <span className="absolute top-8 left-[13px] h-[calc(100%-2rem)] w-0.5 bg-line" />}
              <span className="relative grid size-7 shrink-0 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white">{i + 1}</span>
              <p className="pt-0.5 text-[15px] leading-relaxed">{l}</p>
            </li>
          ))}
        </ol>
        {sumber && <p className="mt-5 text-xs break-words text-muted">Sumber resep: {sumber}</p>}
      </div>
    </div>
  );
}

function Belanja({ belanja, bahan, adaInput, porsi }: Props & { porsi: number }) {
  const [dicentang, setDicentang] = useState<number[]>([]);
  const [tersalin, setTersalin] = useState(false);

  if (!belanja) {
    const utama = bahan.filter((b) => b.peran === "utama");
    return (
      <div className="max-w-xl">
        <p className="flex items-start gap-2 rounded-2xl bg-white p-4 text-sm text-muted ring-1 ring-line">
          <Info className="mt-0.5 size-4 shrink-0" />
          {adaInput ? "Menu ini belum cocok untuk pilihanmu." : "Buka menu ini dari hasil rencana untuk melihat daftar belanja sesuai bahanmu."} Berikut perkiraan harga semua bahan utamanya.
        </p>
        <ul className="mt-3 divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
          {utama.map((b) => (
            <li key={b.id} className="flex items-center gap-3 px-4 py-3">
              <span className="emoji text-xl">{b.ikon}</span>
              <span className="flex-1">{b.nama} <span className="text-sm text-muted">· {jumlah(b.jumlah * porsi)} {b.satuan}</span></span>
              <span className="font-semibold tabular-nums">{rupiah(b.biaya * porsi)}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (belanja.length === 0) {
    return (
      <div className="max-w-xl rounded-2xl bg-brand-50 p-5 text-brand-800">
        <p className="flex items-center gap-2 font-bold"><Check className="size-5" strokeWidth={3} /> Tidak perlu belanja</p>
        <p className="mt-1 text-sm">Semua bahan utama menu ini sudah kamu punya.</p>
      </div>
    );
  }

  const total = belanja.reduce((t, b) => t + b.biaya * porsi, 0);
  const salin = async () => {
    const teks = `Belanja ${jumlah(porsi)} porsi:\n` + belanja.map((b) => `- ${b.nama} ${jumlah(b.jumlah * porsi)} ${b.satuan} (${rupiah(b.biaya * porsi)})`).join("\n") + `\nTotal: ${rupiah(total)}`;
    try {
      await navigator.clipboard.writeText(teks);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2000);
    } catch {
      // clipboard tidak tersedia
    }
  };

  return (
    <div className="max-w-xl">
      <div className="flex items-center justify-between">
        <h2 className="font-extrabold">Yang perlu dibeli</h2>
        <button onClick={salin} className="btn-ghost btn-md">
          {tersalin ? <ClipboardCheck className="size-4" /> : <Copy className="size-4" />} {tersalin ? "Tersalin" : "Salin daftar"}
        </button>
      </div>
      <ul className="mt-2.5 divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
        {belanja.map((b) => {
          const ok = dicentang.includes(b.bahanId);
          return (
            <li key={b.bahanId}>
              <label className="flex cursor-pointer items-center gap-3 px-4 py-3.5">
                <input type="checkbox" checked={ok} onChange={() => setDicentang((d) => (ok ? d.filter((x) => x !== b.bahanId) : [...d, b.bahanId]))} className="sr-only" />
                <span className={`grid size-6 place-items-center rounded-md border-2 transition ${ok ? "border-brand-600 bg-brand-600 text-white" : "border-line"}`}>
                  {ok && <Check className="size-3.5" strokeWidth={3} />}
                </span>
                <span className="emoji text-xl">{b.ikon}</span>
                <span className={`flex-1 transition ${ok ? "text-muted line-through" : ""}`}>
                  {b.nama} <span className="text-sm text-muted">· {jumlah(b.jumlah * porsi)} {b.satuan}</span>
                </span>
                <span className="font-semibold tabular-nums">{rupiah(b.biaya * porsi)}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="mt-3 flex items-center justify-between rounded-2xl bg-brand-600 px-5 py-4 text-white">
        <span className="flex items-center gap-2 font-semibold"><ShoppingBasket className="size-5" /> Total estimasi</span>
        <span className="text-xl font-extrabold tabular-nums">{rupiah(total)}</span>
      </div>
      <p className="mt-2.5 text-xs text-muted">Harga perkiraan dari takaran {jumlah(porsi)} porsi. Harga di toko bisa berbeda.</p>
    </div>
  );
}

function Kenapa({ alasan, lolos, adaInput }: Props) {
  if (!adaInput) {
    return (
      <p className="flex max-w-xl items-start gap-2 rounded-2xl bg-white p-4 text-sm text-muted ring-1 ring-line">
        <Info className="mt-0.5 size-4 shrink-0" /> Buka menu ini dari hasil rencana untuk melihat kenapa menu ini cocok atau tidak untukmu.
      </p>
    );
  }
  return (
    <div className="max-w-xl">
      <h2 className="font-extrabold">{lolos ? "Kenapa menu ini cocok untukmu" : "Kenapa menu ini belum cocok"}</h2>
      <ul className="mt-3 space-y-2">
        {alasan.map((a) => (
          <li key={a.teks} className={`flex items-start gap-3 rounded-2xl p-3.5 text-[15px] leading-snug ${a.ok ? "bg-white ring-1 ring-line" : "bg-rose-50 text-rose-600"}`}>
            <span className={`grid size-6 shrink-0 place-items-center rounded-full ${a.ok ? "bg-brand-600 text-white" : "bg-rose-600 text-white"}`}>
              {a.ok ? <Check className="size-3.5" strokeWidth={3} /> : <X className="size-3.5" strokeWidth={3} />}
            </span>
            {a.teks}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs leading-relaxed text-muted">Kesimpulan ini diambil sistem pakar dengan forward chaining dari data profil, bahan, budget, dan waktu yang kamu isi.</p>
    </div>
  );
}
