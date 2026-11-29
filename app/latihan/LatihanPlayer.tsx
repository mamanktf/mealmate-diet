"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, Pause, Play, PartyPopper, Timer, X } from "lucide-react";
import { Ilustrasi } from "@/components/Ilustrasi";
import type { GerakanSesi } from "@/lib/engine/olahraga";
import { bacaProgres, simpanProgres } from "@/lib/progres";

type Fase = "kerja" | "istirahat" | "selesai";

export function LatihanPlayer({ gerakan, judul, hari, kembali }: { gerakan: GerakanSesi[]; judul: string; hari: string; kembali: string }) {
  const [idx, setIdx] = useState(0);
  const [set, setSet] = useState(1);
  const [fase, setFase] = useState<Fase>("kerja");
  const [detik, setDetik] = useState(0); // sisa detik untuk istirahat / gerakan berwaktu
  const [jalan, setJalan] = useState(false);

  const g = gerakan[idx];
  const berwaktu = g.repTampil.includes("dtk");
  const durasiKerja = berwaktu ? parseInt(g.repTampil) : 0;
  // yang dikerjakan setelah set ini (untuk info "Berikutnya" saat fase kerja)
  const setelahIni: { gerakan: GerakanSesi; set: number } | null =
    set < g.set ? { gerakan: g, set: set + 1 } : gerakan[idx + 1] ? { gerakan: gerakan[idx + 1], set: 1 } : null;

  // hitung mundur
  useEffect(() => {
    if (!jalan) return;
    if (detik <= 0) {
      setJalan(false);
      if (fase === "istirahat") selesaiIstirahat();
      return;
    }
    const t = setTimeout(() => setDetik((d) => d - 1), 1000);
    return () => clearTimeout(t);
  }, [jalan, detik, fase]);

  function selesaiSet() {
    setJalan(false);
    const terakhirSet = set >= g.set;
    const terakhirGerakan = idx >= gerakan.length - 1;
    if (terakhirSet && terakhirGerakan) {
      setFase("selesai");
      if (hari) simpanProgres({ ...bacaProgres(), [hari]: true });
      return;
    }
    if (terakhirSet) {
      setIdx(idx + 1);
      setSet(1);
    } else setSet(set + 1);
    setFase("istirahat");
    setDetik(g.istirahat);
    setJalan(true);
  }
  function selesaiIstirahat() {
    setJalan(false);
    setDetik(0);
    setFase("kerja");
  }
  function pindah(arah: 1 | -1) {
    const baru = Math.min(gerakan.length - 1, Math.max(0, idx + arah));
    setIdx(baru);
    setSet(1);
    setFase("kerja");
    setJalan(false);
    setDetik(0);
  }
  function mulaiTimerGerakan() {
    if (detik <= 0) setDetik(durasiKerja);
    setJalan(!jalan);
  }

  if (fase === "selesai") {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center animasi-naik">
        <span className="grid size-20 place-items-center rounded-full bg-brand-600 text-white"><PartyPopper className="size-9" /></span>
        <h1 className="mt-5 text-3xl font-extrabold">Latihan selesai!</h1>
        <p className="mt-2 text-muted">{judul}: {gerakan.length} gerakan, {gerakan.reduce((t, x) => t + x.set, 0)} set. Hari ini sudah ditandai selesai.</p>
        <p className="mt-4 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-800">Jangan lupa minum air dan makan sesuai rencana supaya otot pulih.</p>
        <Link href={kembali} className="btn-primary btn-lg mt-8 w-full">Kembali ke program</Link>
      </main>
    );
  }

  const totalSet = gerakan.reduce((t, x) => t + x.set, 0);
  const setSelesai = gerakan.slice(0, idx).reduce((t, x) => t + x.set, 0) + (set - 1);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-cream">
      <header className="flex h-16 shrink-0 items-center gap-3 px-4">
        <Link href={kembali} aria-label="Tutup latihan" className="grid size-10 place-items-center rounded-full border border-line bg-white"><X className="size-[18px]" /></Link>
        <div className="flex-1">
          <p className="text-xs text-muted">Gerakan {idx + 1} dari {gerakan.length}</p>
          <div className="mt-1.5 grid gap-1" style={{ gridTemplateColumns: `repeat(${gerakan.length}, minmax(0, 1fr))` }}>
            {gerakan.map((x, i) => (
              <span key={x.id} className="h-[5px] overflow-hidden rounded-full bg-[#dbe5de]">
                <span
                  className="block h-full rounded-full bg-brand-600 transition-all"
                  style={{ width: i < idx ? "100%" : i > idx ? "0%" : `${((set - 1) / x.set) * 100}%` }}
                />
              </span>
            ))}
          </div>
        </div>
        <span className="text-xs font-semibold text-muted tabular-nums">{setSelesai}/{totalSet}</span>
      </header>

      {fase === "istirahat" ? (
        <section className="mx-4 flex flex-1 flex-col items-center justify-center rounded-3xl bg-brand-700 p-6 text-center text-white animasi-naik">
          <p className="text-sm font-semibold text-brand-200">Istirahat</p>
          <p className="mt-2 text-7xl font-extrabold tabular-nums">{detik}</p>
          <p className="text-sm text-brand-200">detik</p>
          <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 text-left">
            <Ilustrasi jenis={g.ilustrasi} className="w-16 shrink-0 [&_circle]:fill-white [&_path]:stroke-white [&_.lantai]:stroke-white/30" />
            <span>
              <span className="block text-xs text-brand-200">Berikutnya</span>
              <span className="block font-bold">{g.namaTampil} · set {set} dari {g.set}</span>
            </span>
          </div>
          <div className="mt-6 flex gap-2">
            <button onClick={() => setDetik((d) => d + 15)} className="btn btn-md bg-white/10 text-white hover:bg-white/15">+15 dtk</button>
            <button onClick={selesaiIstirahat} className="btn btn-md bg-white text-brand-800">Lewati istirahat</button>
          </div>
        </section>
      ) : (
        <>
          <div className="relative mx-4 grid h-[260px] shrink-0 place-items-center rounded-3xl bg-brand-50 animasi-naik" key={g.id}>
            <Ilustrasi jenis={g.ilustrasi} label={g.nama} className="w-[280px]" />
            <span className="absolute top-3.5 left-3.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-brand-700">{g.otot}</span>
            {g.alat && <span className="absolute top-3.5 right-3.5 rounded-full bg-sun-50 px-2.5 py-1 text-[11px] font-bold text-sun-700">{g.alat}</span>}
          </div>

          <div className="px-5 pt-5 text-center">
            <h1 className="text-[28px] font-extrabold tracking-tight">{g.namaTampil}</h1>
            <p className="mt-0.5 text-sm text-muted">Set {set} dari {g.set}</p>
            {berwaktu ? (
              <button onClick={mulaiTimerGerakan} className="mx-auto mt-3 flex items-center gap-3 rounded-2xl px-4 py-1 hover:bg-white">
                <span className="text-[56px] leading-none font-extrabold text-brand-600 tabular-nums">{detik > 0 ? detik : durasiKerja}</span>
                <span className="flex items-center gap-1 text-sm font-bold">{jalan ? <Pause className="size-4" /> : <Timer className="size-4" />}{jalan ? "jeda" : "detik, mulai"}</span>
              </button>
            ) : (
              <p className="mt-3 text-[56px] leading-none font-extrabold text-brand-600 tabular-nums">
                {g.repTampil.replace("/kaki", "")}
                <span className="text-lg font-bold text-ink"> repetisi{g.repTampil.includes("/kaki") ? " per kaki" : ""}</span>
              </p>
            )}
          </div>

          <ol className="mx-5 mt-5 space-y-2 rounded-2xl border border-line bg-white px-4 py-3 text-[13px] leading-snug">
            {g.langkah.map((l, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand-50 text-[11px] font-extrabold text-brand-700">{i + 1}</span>
                {l}
              </li>
            ))}
          </ol>
        </>
      )}

      <div className="mt-auto space-y-2.5 px-5 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {fase === "kerja" && setelahIni && (
          <div className="flex items-center justify-between rounded-2xl bg-soft px-4 py-2.5 text-[13px]">
            <span className="truncate text-muted">Berikutnya: <b className="text-ink">{setelahIni.gerakan === g ? `set ${setelahIni.set}` : setelahIni.gerakan.namaTampil}</b></span>
            <span className="shrink-0 font-bold text-brand-700">Istirahat {g.istirahat} dtk</span>
          </div>
        )}
        <div className="grid grid-cols-[54px_1fr_54px] gap-2">
          <button onClick={() => pindah(-1)} disabled={idx === 0} aria-label="Gerakan sebelumnya" className="btn h-[54px] rounded-2xl border border-line bg-white"><ChevronLeft className="size-5" /></button>
          {fase === "kerja" ? (
            <button onClick={selesaiSet} className="btn-primary h-[54px] rounded-2xl text-base">
              <Check className="size-5" strokeWidth={3} /> Selesai set
            </button>
          ) : (
            <button onClick={selesaiIstirahat} className="btn-primary h-[54px] rounded-2xl text-base">
              <Play className="size-4 fill-current" /> Lanjut
            </button>
          )}
          <button onClick={() => pindah(1)} disabled={idx === gerakan.length - 1} aria-label="Lewati gerakan" className="btn h-[54px] rounded-2xl border border-line bg-white"><ChevronRight className="size-5" /></button>
        </div>
      </div>
    </main>
  );
}
