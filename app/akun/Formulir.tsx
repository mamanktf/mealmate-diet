"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Bookmark, Check } from "lucide-react";
import { catatBerat, simpanKonsultasi } from "./actions";

export function FormCatatBerat({ hariIni, beratAwal }: { hariIni: string; beratAwal: number | null }) {
  const [st, aksi, proses] = useActionState(catatBerat, undefined);
  return (
    <form action={aksi} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
      <label className="min-w-0">
        <span className="label mb-1 text-xs">Tanggal</span>
        <input name="tanggal" type="date" defaultValue={hariIni} max={hariIni} required className="field h-11 px-2.5 text-sm" />
      </label>
      <label className="min-w-0">
        <span className="label mb-1 text-xs">Berat (kg)</span>
        <input name="berat" inputMode="decimal" defaultValue={beratAwal ?? ""} required className="field h-11 text-sm" />
      </label>
      <button disabled={proses} className="btn-primary btn-md h-11">{proses ? "…" : "Catat"}</button>
      {(st?.error || st?.pesan) && (
        <p className={`col-span-3 text-xs font-medium ${st.error ? "text-danger-600" : "text-brand-600"}`}>{st.error ?? st.pesan}</p>
      )}
    </form>
  );
}

/** Tombol "Simpan rencanaku" di halaman hasil. */
export function TombolSimpan({ q, masuk }: { q: string; masuk: boolean }) {
  const [st, aksi, proses] = useActionState(simpanKonsultasi, undefined);
  if (!masuk)
    return (
      <Link href={`/masuk?lanjut=${encodeURIComponent(`/hasil?${q}`)}`} className="btn-secondary btn-md">
        <Bookmark className="size-4" /> Simpan rencanaku
      </Link>
    );
  if (st?.pesan)
    return (
      <Link href="/akun" className="btn btn-md rounded-lg bg-lime-soft text-hutan">
        <Check className="size-4" /> Tersimpan · lihat akun
      </Link>
    );
  return (
    <form action={aksi} className="flex items-center gap-2">
      <input type="hidden" name="q" value={q} />
      {st?.error && <span className="text-xs text-danger-600">{st.error}</span>}
      <button disabled={proses} className="btn-primary btn-md">
        <Bookmark className="size-4" /> {proses ? "Menyimpan…" : "Simpan rencanaku"}
      </button>
    </form>
  );
}
