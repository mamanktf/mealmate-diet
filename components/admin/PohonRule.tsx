"use client";

import { useState } from "react";
import type { SimpulRule } from "@/lib/engine/basis-pengetahuan";

type Data = { nama: string; kode: string; pohon: SimpulRule }[];

const PREMIS = ["G", "I", "L", "E", "M", "X"];

export function PohonRule({ data }: { data: Data }) {
  const [pilih, setPilih] = useState(data[0]?.kode);
  const aktif = data.find((d) => d.kode === pilih);

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
      <div className="flex gap-2 overflow-x-auto pb-1 lg:max-h-[560px] lg:flex-col lg:overflow-y-auto lg:pr-2 lg:pb-0">
        {data.map((d) => (
          <button
            key={d.kode}
            onClick={() => setPilih(d.kode)}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition ${pilih === d.kode ? "bg-hutan font-semibold text-white" : "bg-white ring-1 ring-line hover:bg-brand-50"}`}
          >
            <span className="font-mono text-xs opacity-80">{d.kode}</span> <span className="lg:line-clamp-2">{d.nama}</span>
          </button>
        ))}
      </div>
      <div className="card overflow-x-auto p-5">
        {aktif && <Simpul s={aktif.pohon} akar />}
        <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
          Kuning = premis dari user · Hijau = subgoal · Gelap = konklusi · ← nomor rule yang menghasilkan subgoal ·
          kotak garis putus = salah satu rule alternatif (atau) · (lihat di atas) = subgoal yang sama sudah dijabarkan.
        </p>
      </div>
    </div>
  );
}

function Simpul({ s, akar = false }: { s: SimpulRule; akar?: boolean }) {
  const awalan = s.kode.replace(/\d+$/, "");
  const warna =
    s.jenis === "rule" ? "border border-dashed border-brand-400 bg-white text-brand-700"
    : PREMIS.includes(awalan) ? "bg-sun-100 text-sun-700"
    : ["P", "O", "SY", "BH"].includes(awalan) ? "bg-hutan text-lime"
    : "bg-brand-50 text-brand-800";
  return (
    <div className={akar ? "" : "relative pl-5 before:absolute before:top-[15px] before:left-0 before:w-4 before:border-t-2 before:border-line"}>
      <div className="flex flex-wrap items-center gap-2 py-1">
        <span className={`rounded-md px-1.5 py-0.5 font-mono text-xs font-bold ${warna}`}>{s.jenis === "rule" ? `atau ${s.kode}` : s.kode}</span>
        <span className={`text-sm ${s.jenis === "rule" ? "text-muted" : ""}`}>{s.label}</span>
        {s.rule && <span className="rounded bg-soft px-1.5 font-mono text-[11px] text-muted">← {s.rule}</span>}
        {s.ulang && <span className="text-[11px] text-muted">(lihat di atas)</span>}
      </div>
      {s.anak.length > 0 && (
        <div className="ml-3 border-l-2 border-line">
          {s.anak.map((a, i) => <Simpul key={`${a.kode}-${i}`} s={a} />)}
        </div>
      )}
    </div>
  );
}
