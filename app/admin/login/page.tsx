"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Logo } from "@/components/Logo";
import { login } from "../actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, undefined);

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-[#14211a] p-12 text-white lg:flex lg:flex-col">
        <Logo terang />
        <div className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-brand-600/40 blur-3xl" />
        <div className="relative mt-auto">
          <p className="emoji text-5xl">🍳 🥕 🧅</p>
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight">Kelola basis pengetahuan Kepalin</h2>
          <p className="mt-3 max-w-md text-white/60">Lihat kode fakta, rule IF–THEN porsi, tree, dan simulasi forward chaining. Data bahan &amp; menu dipakai sebagai sumber gizi dan contoh lauk.</p>
        </div>
      </div>

      <div className="grid place-items-center px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden"><Logo /></div>
          <form action={action} className="mt-8 lg:mt-0">
            <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Lock className="size-5" /></span>
            <h1 className="mt-5 text-2xl font-extrabold">Masuk sebagai admin</h1>
            <p className="mt-1 text-muted">Masukkan password admin untuk melanjutkan.</p>
            <label htmlFor="password" className="label mt-8">Password</label>
            <input id="password" name="password" type="password" required autoFocus className="field h-12" />
            {state?.error && <p className="mt-2 text-sm font-medium text-danger-600">{state.error}</p>}
            <button disabled={pending} className="btn-primary btn-lg mt-6 w-full">{pending ? "Memeriksa…" : "Masuk"}</button>
          </form>
          <Link href="/" className="mt-8 block text-center text-sm text-muted hover:text-ink">← Kembali ke aplikasi</Link>
        </div>
      </div>
    </main>
  );
}
