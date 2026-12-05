"use client";

import { useActionState, useState } from "react";
import { daftar, masuk } from "../akun/actions";

export function FormMasuk({ lanjut, modeAwal }: { lanjut: string; modeAwal: "masuk" | "daftar" }) {
  const [mode, setMode] = useState(modeAwal);
  const [stMasuk, aksiMasuk, prosesMasuk] = useActionState(masuk, undefined);
  const [stDaftar, aksiDaftar, prosesDaftar] = useActionState(daftar, undefined);
  const daftarMode = mode === "daftar";
  const st = daftarMode ? stDaftar : stMasuk;
  const proses = daftarMode ? prosesDaftar : prosesMasuk;

  return (
    <div className="mt-8">
      <div role="tablist" className="grid grid-cols-2 gap-1 rounded-xl bg-soft p-1">
        {(["masuk", "daftar"] as const).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`h-10 rounded-lg text-sm transition ${mode === m ? "bg-white font-bold shadow-sm" : "text-muted hover:text-ink"}`}
          >
            {m === "masuk" ? "Masuk" : "Daftar"}
          </button>
        ))}
      </div>

      <form key={mode} action={daftarMode ? aksiDaftar : aksiMasuk} className="mt-5 space-y-4 rounded-2xl border border-line bg-white p-5">
        <input type="hidden" name="lanjut" value={lanjut} />
        {daftarMode && (
          <label className="block">
            <span className="label">Nama</span>
            <input name="nama" required minLength={2} maxLength={60} autoComplete="name" className="field h-12" />
          </label>
        )}
        <label className="block">
          <span className="label">Email</span>
          <input name="email" type="email" required maxLength={120} autoComplete="email" className="field h-12" />
        </label>
        <label className="block">
          <span className="label">Password</span>
          <input
            name="password"
            type="password"
            required
            minLength={daftarMode ? 8 : 1}
            maxLength={72}
            autoComplete={daftarMode ? "new-password" : "current-password"}
            className="field h-12"
          />
          {daftarMode && <span className="mt-1 block text-xs text-muted">Minimal 8 karakter.</span>}
        </label>
        {st?.error && <p role="alert" className="rounded-xl bg-danger-50 px-3 py-2 text-sm font-medium text-danger-600">{st.error}</p>}
        <button disabled={proses} className="btn-primary btn-lg w-full">
          {proses ? "Memproses…" : daftarMode ? "Buat akun" : "Masuk"}
        </button>
      </form>
      <p className="mt-4 text-center text-xs text-muted">Password disimpan dalam bentuk hash (bcrypt), tidak pernah dalam teks asli.</p>
    </div>
  );
}
