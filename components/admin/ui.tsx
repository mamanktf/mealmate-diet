"use client";

import { Check, TriangleAlert } from "lucide-react";

export function JudulHalaman({ judul, sub, aksi }: { judul: string; sub?: string; aksi?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{judul}</h1>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {aksi}
    </div>
  );
}

export function Pesan({ pesan, error }: { pesan?: string; error?: string }) {
  if (!pesan && !error) return null;
  return (
    <div className={`mb-5 flex items-start gap-2 rounded-xl px-4 py-3 text-sm ${error ? "bg-danger-50 text-danger-600" : "bg-brand-50 text-brand-700"}`}>
      {error ? <TriangleAlert className="mt-px size-4 shrink-0" /> : <Check className="mt-px size-4 shrink-0" />}
      {error ?? pesan}
    </div>
  );
}

/** Tombol hapus dengan konfirmasi. */
export function TombolHapus({ id, nama, action }: { id: number; nama: string; action: (f: FormData) => void }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Hapus "${nama}"? Tindakan ini tidak bisa dibatalkan.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="rounded-md px-2 py-1 text-[13px] font-medium text-danger-600 hover:bg-danger-50">Hapus</button>
    </form>
  );
}
