"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { simpanMenu } from "@/app/admin/actions";
import { giziMenu } from "@/lib/engine/gizi";
import { kelasEnergi, type BahanKB } from "@/lib/engine/basis-pengetahuan";
import { rupiah } from "@/lib/format";
import { Pesan } from "./ui";

type Bahan = BahanKB;
type Baris = { key: number; bahanId: number; jumlah: string; peran: "utama" | "pelengkap" };
export type MenuAwal = {
  id?: number;
  nama: string;
  deskripsi: string;
  ikon: string;
  gambar: string;
  waktuMasak: number | "";
  minyakGram: number | "";
  langkah: string;
  sumberResep: string;
  aktif: boolean;
  bahan: { bahanId: number; jumlah: number; peran: "utama" | "pelengkap" }[];
};

let kunci = 1;

export function MenuForm({ awal, daftarBahan }: { awal: MenuAwal; daftarBahan: Bahan[] }) {
  const [state, action, pending] = useActionState(simpanMenu, undefined);
  const [minyak, setMinyak] = useState(String(awal.minyakGram));
  const [baris, setBaris] = useState<Baris[]>(
    awal.bahan.length
      ? awal.bahan.map((b) => ({ key: kunci++, bahanId: b.bahanId, jumlah: String(b.jumlah), peran: b.peran }))
      : [{ key: kunci++, bahanId: 0, jumlah: "", peran: "utama" }],
  );

  const ubah = (key: number, data: Partial<Baris>) => setBaris((bs) => bs.map((b) => (b.key === key ? { ...b, ...data } : b)));
  const bahanJson = JSON.stringify(baris.map((b) => ({ bahanId: b.bahanId, jumlah: Number(b.jumlah.replace(",", ".")), peran: b.peran })));
  const estimasi = baris
    .filter((b) => b.peran === "utama")
    .reduce((t, b) => t + (Number(b.jumlah.replace(",", ".")) || 0) * (daftarBahan.find((d) => d.id === b.bahanId)?.hargaSatuan ?? 0), 0);

  const gizi = giziMenu({
    minyakGram: Number(minyak.replace(",", ".")) || 0,
    bahan: baris.flatMap((b) => {
      const d = daftarBahan.find((x) => x.id === b.bahanId);
      return d ? [{ ...d, bahanId: d.id, jumlah: Number(b.jumlah.replace(",", ".")) || 0, peran: b.peran }] : [];
    }),
  });
  const kelas = kelasEnergi(gizi.energi);

  return (
    <form action={action} className="space-y-8">
      <Pesan error={state?.error} />
      {awal.id && <input type="hidden" name="id" value={awal.id} />}
      <input type="hidden" name="bahan" value={bahanJson} />

      <section className="grid gap-5 sm:grid-cols-[96px_1fr_160px]">
        <div>
          <label htmlFor="ikon" className="label">Ikon</label>
          <input id="ikon" name="ikon" defaultValue={awal.ikon} maxLength={8} className="field emoji h-11 text-center text-2xl" />
        </div>
        <div>
          <label htmlFor="nama" className="label">Nama menu</label>
          <input id="nama" name="nama" defaultValue={awal.nama} required className="field" placeholder="cth. Nasi Telur Kecap" />
        </div>
        <div>
          <label htmlFor="waktu" className="label">Waktu masak</label>
          <div className="relative">
            <input id="waktu" name="waktuMasak" type="number" min={1} max={60} defaultValue={awal.waktuMasak} required className="field pr-14" />
            <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-muted">menit</span>
          </div>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="deskripsi" className="label">Deskripsi singkat</label>
          <input id="deskripsi" name="deskripsi" defaultValue={awal.deskripsi} maxLength={255} className="field" placeholder="cth. Menu sederhana, cepat, dan hemat." />
        </div>
        <div>
          <label htmlFor="gambar" className="label">Gambar (opsional)</label>
          <input id="gambar" name="gambar" defaultValue={awal.gambar} className="field" placeholder="/menu/nasi-telur-kecap.jpg" />
          <p className="mt-1.5 text-xs text-muted">Simpan foto di folder public/menu, lalu tulis path-nya. Kosongkan untuk memakai ikon.</p>
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-end justify-between">
          <div>
            <h2 className="text-sm font-semibold">Bahan untuk 1 porsi</h2>
            <p className="text-xs text-muted">Bahan utama dipakai dalam aturan. Pelengkap hanya ditampilkan di resep.</p>
          </div>
          <span className="text-xs text-muted">Est. bahan utama: <b className="text-ink">{rupiah(estimasi)}</b></span>
        </div>
        <div className="divide-y divide-line rounded-xl border border-line">
          {baris.map((b) => {
            const info = daftarBahan.find((d) => d.id === b.bahanId);
            return (
              <div key={b.key} className="grid grid-cols-[1fr_auto] gap-2 p-3 sm:grid-cols-[1fr_150px_150px_auto] sm:items-center">
                <select
                  aria-label="Bahan"
                  value={b.bahanId}
                  onChange={(e) => ubah(b.key, { bahanId: Number(e.target.value) })}
                  className="field h-10 text-sm"
                >
                  <option value={0}>Pilih bahan…</option>
                  {daftarBahan.map((d) => (
                    <option key={d.id} value={d.id}>{d.nama}</option>
                  ))}
                </select>
                <button
                  type="button"
                  aria-label="Hapus baris"
                  onClick={() => setBaris((bs) => bs.filter((x) => x.key !== b.key))}
                  disabled={baris.length === 1}
                  className="grid size-10 place-items-center rounded-lg text-muted hover:bg-danger-50 hover:text-danger-600 disabled:opacity-30 sm:order-last"
                >
                  <Trash2 className="size-4" />
                </button>
                <div className="relative">
                  <input
                    aria-label="Takaran"
                    inputMode="decimal"
                    value={b.jumlah}
                    onChange={(e) => ubah(b.key, { jumlah: e.target.value })}
                    placeholder="Takaran"
                    className="field h-10 pr-16 text-sm"
                  />
                  <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-muted">{info?.satuan ?? ""}</span>
                </div>
                <div className="grid grid-cols-2 rounded-lg bg-soft p-0.5 text-xs">
                  {(["utama", "pelengkap"] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => ubah(b.key, { peran: p })}
                      className={`h-9 rounded-md capitalize transition ${b.peran === p ? "bg-white font-semibold shadow-sm" : "text-muted"}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setBaris((bs) => [...bs, { key: kunci++, bahanId: 0, jumlah: "", peran: "utama" }])}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600"
        >
          <Plus className="size-4" /> Tambah bahan
        </button>
      </section>

      <section className="grid gap-4 rounded-xl border border-line p-4 sm:grid-cols-[200px_1fr] sm:items-center">
        <div>
          <label htmlFor="minyak" className="label">Minyak terserap</label>
          <div className="relative">
            <input id="minyak" name="minyakGram" inputMode="decimal" value={minyak} onChange={(e) => setMinyak(e.target.value)} className="field pr-14" />
            <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-muted">gram</span>
          </div>
          <p className="mt-1.5 text-xs text-muted">Goreng ±10 g, tumis ±5 g, rebus 0.</p>
        </div>
        <div className="rounded-xl bg-soft p-3">
          <p className="text-xs text-muted">Perkiraan gizi 1 porsi (otomatis)</p>
          <p className="mt-1 text-sm">
            <b className="text-lg">{gizi.energi} kkal</b> · protein {gizi.protein} g · lemak {gizi.lemak} g · karbo {gizi.karbo} g
          </p>
          <p className="mt-1 text-xs text-muted">
            Kelas energi <b className="text-ink">{kelas.label}</b> ({kelas.kode}) → {kelas.kode === "H1" ? "cocok untuk cutting & jaga berat" : kelas.kode === "H2" ? "cocok untuk semua tujuan" : "cocok untuk bulking & jaga berat"}
          </p>
        </div>
      </section>

      <section>
        <label htmlFor="langkah" className="label">Langkah memasak</label>
        <textarea
          id="langkah"
          name="langkah"
          defaultValue={awal.langkah}
          required
          rows={6}
          className="field h-auto py-3 leading-relaxed"
          placeholder={"Satu langkah per baris, contoh:\nGoreng telur hingga matang.\nSiram dengan kecap."}
        />
        <p className="mt-1.5 text-xs text-muted">Tulis satu langkah per baris.</p>
      </section>

      <section className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <label htmlFor="sumber" className="label">Sumber resep</label>
          <input id="sumber" name="sumberResep" defaultValue={awal.sumberResep} className="field" placeholder="cth. Buku Resep Masakan Rumahan, hlm. 12" />
        </div>
        <label className="flex h-11 cursor-pointer items-center gap-2.5 text-sm">
          <input type="checkbox" name="aktif" defaultChecked={awal.aktif} className="size-4 accent-brand-600" />
          Menu aktif
        </label>
      </section>

      <div className="flex gap-3 border-t border-line pt-6">
        <button disabled={pending} className="btn-primary btn-lg">{pending ? "Menyimpan…" : "Simpan menu"}</button>
        <Link href="/admin/menu" className="btn-secondary btn-lg">Batal</Link>
        {state?.error && <p className="self-center text-sm text-danger-600">{state.error}</p>}
      </div>
    </form>
  );
}
