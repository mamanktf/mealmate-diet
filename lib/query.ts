// Konversi input pengguna <-> query string URL.
// Contoh: /hasil?jk=L&umur=21&bb=60&tb=175&akt=sedang&tujuan=bulking&b=1,15&belanja=1&budget=10000&waktu=30
// Input disimpan di URL supaya tombol kembali, refresh, dan berbagi link tetap berfungsi.

import { BUDGET, WAKTU } from "./engine/basis-pengetahuan";
import type { InputPengguna } from "./engine/konsultasi";
import type { Aktivitas, Profil, Tujuan } from "./engine/gizi";

export const BATAS = {
  umur: { min: 18, maks: 65 },
  bb: { min: 30, maks: 200 },
  tb: { min: 130, maks: 220 },
} as const;

export const PROFIL_DEFAULT: Profil = { jk: "L", umur: 21, bb: 60, tb: 170, aktivitas: "sedang", tujuan: "jaga" };
export const INPUT_DEFAULT: InputPengguna = { profil: PROFIL_DEFAULT, bahanTersedia: [], bolehBelanja: true, budget: 10000, waktuMaks: 30 };

type Params = Record<string, string | string[] | undefined>;
const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const dalam = (n: number, b: { min: number; maks: number }) => Number.isFinite(n) && n >= b.min && n <= b.maks;

/** Membaca profil dari query string. Mengembalikan null jika ada yang tidak valid. */
export function bacaProfil(sp: Params): Profil | null {
  const jk = satu(sp.jk);
  const umur = Number(satu(sp.umur));
  const bb = Number(satu(sp.bb));
  const tb = Number(satu(sp.tb));
  const aktivitas = satu(sp.akt) as Aktivitas;
  const tujuan = satu(sp.tujuan) as Tujuan;
  if (jk !== "L" && jk !== "P") return null;
  if (!dalam(umur, BATAS.umur) || !dalam(bb, BATAS.bb) || !dalam(tb, BATAS.tb)) return null;
  if (!["rendah", "sedang", "tinggi"].includes(aktivitas)) return null;
  if (!["cutting", "jaga", "bulking"].includes(tujuan)) return null;
  return { jk, umur: Math.round(umur), bb, tb, aktivitas, tujuan };
}

/** Membaca seluruh input dari query string. Mengembalikan null jika tidak valid. */
export function bacaInput(sp: Params): InputPengguna | null {
  const profil = bacaProfil(sp);
  const bahan = (satu(sp.b) ?? "").split(",").map(Number).filter((x) => Number.isInteger(x) && x > 0);
  const budget = Number(satu(sp.budget));
  const waktu = Number(satu(sp.waktu));
  if (!profil || bahan.length === 0) return null;
  if (!WAKTU.some((w) => w.menit === waktu)) return null;
  return {
    profil,
    bahanTersedia: [...new Set(bahan)],
    bolehBelanja: satu(sp.belanja) !== "0",
    budget: BUDGET.some((b) => b.nilai === budget) ? budget : INPUT_DEFAULT.budget,
    waktuMaks: waktu,
  };
}

/** Membaca input sebanyak mungkin (untuk mengisi ulang wizard), memakai default untuk yang kosong. */
export function bacaInputSebagian(sp: Params): InputPengguna {
  const bahan = (satu(sp.b) ?? "").split(",").map(Number).filter((x) => Number.isInteger(x) && x > 0);
  const budget = Number(satu(sp.budget));
  const waktu = Number(satu(sp.waktu));
  const tujuan = satu(sp.tujuan) as Tujuan;
  return {
    profil: bacaProfil(sp) ?? { ...PROFIL_DEFAULT, tujuan: ["cutting", "jaga", "bulking"].includes(tujuan) ? tujuan : PROFIL_DEFAULT.tujuan },
    bahanTersedia: [...new Set(bahan)],
    bolehBelanja: satu(sp.belanja) !== "0",
    budget: BUDGET.some((b) => b.nilai === budget) ? budget : INPUT_DEFAULT.budget,
    waktuMaks: WAKTU.some((w) => w.menit === waktu) ? waktu : INPUT_DEFAULT.waktuMaks,
  };
}

export function keQuery(i: InputPengguna, tambahan: Record<string, string> = {}) {
  return new URLSearchParams({
    jk: i.profil.jk,
    umur: String(i.profil.umur),
    bb: String(i.profil.bb),
    tb: String(i.profil.tb),
    akt: i.profil.aktivitas,
    tujuan: i.profil.tujuan,
    b: i.bahanTersedia.join(","),
    belanja: i.bolehBelanja ? "1" : "0",
    budget: String(i.budget),
    waktu: String(i.waktuMaks),
    ...tambahan,
  }).toString();
}
