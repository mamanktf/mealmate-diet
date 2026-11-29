"use client";

import { useActionState } from "react";
import Link from "next/link";
import { simpanBahan } from "@/app/admin/actions";
import { Pesan } from "./ui";

export type BahanAwal = {
  id?: number; nama: string; kategori: string; satuan: string; hargaSatuan: number | ""; kelasHarga: string; ikon: string;
  gramPerSatuan: number | ""; gizi: { energi: number | ""; protein: number | ""; lemak: number | ""; karbo: number | "" };
  sumberGizi?: string | null;
};
const KATEGORI = ["Pokok", "Lauk", "Sayur", "Buah & Susu", "Bumbu"];

export function BahanForm({ awal }: { awal: BahanAwal }) {
  const [state, action, pending] = useActionState(simpanBahan, undefined);

  return (
    <form action={action} className="max-w-xl space-y-5">
      <Pesan error={state?.error} />
      {awal.id && <input type="hidden" name="id" value={awal.id} />}

      <div className="grid grid-cols-[96px_1fr] gap-4">
        <div>
          <label htmlFor="ikon" className="label">Ikon</label>
          <input id="ikon" name="ikon" defaultValue={awal.ikon} maxLength={8} className="field emoji text-center text-2xl" />
        </div>
        <div>
          <label htmlFor="nama" className="label">Nama bahan</label>
          <input id="nama" name="nama" defaultValue={awal.nama} required className="field" placeholder="cth. Telur" />
        </div>
      </div>

      <fieldset>
        <legend className="label">Kategori</legend>
        <div className="flex flex-wrap gap-2">
          {KATEGORI.map((k) => (
            <label key={k} className="cursor-pointer">
              <input type="radio" name="kategori" value={k} defaultChecked={awal.kategori === k} required className="peer sr-only" />
              <span className="inline-flex h-10 items-center rounded-full border border-line px-4 text-sm transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500">
                {k}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="harga" className="label">Harga</label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted">Rp</span>
            <input id="harga" name="hargaSatuan" inputMode="numeric" defaultValue={awal.hargaSatuan} required className="field pl-10" />
          </div>
        </div>
        <div>
          <label htmlFor="satuan" className="label">Per satuan</label>
          <input id="satuan" name="satuan" defaultValue={awal.satuan} required className="field" placeholder="butir, gram, ikat" list="satuan-umum" />
          <datalist id="satuan-umum">
            {["butir", "gram", "ikat", "siung", "buah", "potong", "bungkus", "sdm", "piring", "batang"].map((s) => <option key={s} value={s} />)}
          </datalist>
        </div>
      </div>
      <fieldset>
        <legend className="label">Kelas harga</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            ["murah", "Murah", "Bisa dibeli dengan budget s.d. Rp5.000 (S1)"],
            ["sedang", "Sedang", "Butuh budget s.d. Rp10.000 (S2)"],
            ["mahal", "Mahal", "Butuh budget s.d. Rp20.000 (S3)"],
          ].map(([v, l, k]) => (
            <label key={v} className="cursor-pointer">
              <input type="radio" name="kelasHarga" value={v} defaultChecked={awal.kelasHarga === v} required className="peer sr-only" />
              <span className="block h-full rounded-xl border border-line p-3 transition peer-checked:border-brand-500 peer-checked:bg-brand-50 peer-checked:ring-1 peer-checked:ring-brand-500 peer-focus-visible:ring-2">
                <span className="block text-sm font-bold">{l}</span>
                <span className="block text-xs text-muted">{k}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-xs text-muted">Contoh: ayam Rp50 per gram, telur Rp2.500 per butir. Takaran di menu memakai satuan yang sama.</p>

      <fieldset className="rounded-xl border border-line p-4">
        <legend className="px-1 text-sm font-semibold">Gizi</legend>
        <div>
          <label htmlFor="gram" className="label">Berat 1 satuan</label>
          <div className="relative max-w-48">
            <input id="gram" name="gramPerSatuan" inputMode="decimal" defaultValue={awal.gramPerSatuan} required className="field pr-12" placeholder="cth. 55" />
            <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-muted">gram</span>
          </div>
          <p className="mt-1.5 text-xs text-muted">Berat bersih yang dimakan untuk 1 satuan (1 butir telur ±55 g). Isi 1 jika satuannya gram.</p>
        </div>
        <p className="mt-4 mb-2 text-sm font-semibold">Kandungan per 100 g</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {([
            ["energi", "Energi", "kkal"],
            ["protein", "Protein", "g"],
            ["lemak", "Lemak", "g"],
            ["karbo", "Karbohidrat", "g"],
          ] as const).map(([k, l, s]) => (
            <label key={k}>
              <span className="mb-1 block text-xs text-muted">{l}</span>
              <span className="relative block">
                <input name={k} inputMode="decimal" defaultValue={awal.gizi[k]} required className="field pr-11" />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-muted">{s}</span>
              </span>
            </label>
          ))}
        </div>
        <label className="mt-3 block">
          <span className="mb-1 block text-xs text-muted">Sumber data gizi</span>
          <input name="sumberGizi" defaultValue={awal.sumberGizi ?? ""} maxLength={255} className="field" placeholder="cth. TKPI HR002 Telur ayam ras, segar" />
        </label>
        <p className="mt-2 text-xs text-muted">
          Ambil dari Tabel Komposisi Pangan Indonesia: <a href="https://www.panganku.org" target="_blank" rel="noreferrer" className="font-semibold text-brand-700">panganku.org</a>.
          Gizi menu dihitung otomatis dari nilai ini.
        </p>
      </fieldset>

      <div className="flex gap-3 border-t border-line pt-6">
        <button disabled={pending} className="btn-primary btn-lg">{pending ? "Menyimpan…" : "Simpan bahan"}</button>
        <Link href="/admin/bahan" className="btn-secondary btn-lg">Batal</Link>
      </div>
      {state?.error && <p className="text-sm text-danger-600">{state.error}</p>}
    </form>
  );
}
