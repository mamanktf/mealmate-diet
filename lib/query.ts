// Konversi input pengguna <-> query string URL.
// Contoh: /hasil?jk=P&umur=20&bb=58&tb=158&akt=rendah&program=diet&makan=4&beban=0
// Input disimpan di URL supaya tombol kembali, refresh, dan berbagi link tetap berfungsi.
// Validasi yang sama dipakai di server (halaman hasil, API, simpan konsultasi), jadi input dari URL tidak dipercaya begitu saja.

import type { FrekuensiMakan, InputPengguna } from "./engine/konsultasi";
import type { Aktivitas, Profil, Program } from "./engine/gizi";

export const BATAS = {
  umur: { min: 18, maks: 65 },
  bb: { min: 30, maks: 200 },
  tb: { min: 130, maks: 220 },
} as const;

export const PROGRAM_VALID: Program[] = ["diet", "jaga", "bulking"];
export const AKTIVITAS_VALID: Aktivitas[] = ["rendah", "sedang", "tinggi"];
export const MAKAN_VALID: FrekuensiMakan[] = [3, 4, 5];

export const PROFIL_DEFAULT: Profil = { jk: "L", umur: 21, bb: 60, tb: 170, aktivitas: "sedang", program: "jaga" };
export const INPUT_DEFAULT: InputPengguna = { profil: PROFIL_DEFAULT, makan: 3, beban: false };

type Params = Record<string, string | string[] | undefined>;
const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const dalam = (n: number, b: { min: number; maks: number }) => Number.isFinite(n) && n >= b.min && n <= b.maks;
const angka = (v: string | undefined) => (v === undefined || v.trim() === "" ? NaN : Number(v.replace(",", ".")));

/** Membaca profil dari query string. Mengembalikan null jika ada yang tidak valid. */
export function bacaProfil(sp: Params): Profil | null {
  const jk = satu(sp.jk);
  const umur = angka(satu(sp.umur));
  const bb = angka(satu(sp.bb));
  const tb = angka(satu(sp.tb));
  const aktivitas = satu(sp.akt) as Aktivitas;
  const program = satu(sp.program) as Program;
  if (jk !== "L" && jk !== "P") return null;
  if (!dalam(umur, BATAS.umur) || !dalam(bb, BATAS.bb) || !dalam(tb, BATAS.tb)) return null;
  if (!AKTIVITAS_VALID.includes(aktivitas)) return null;
  if (!PROGRAM_VALID.includes(program)) return null;
  return { jk, umur: Math.round(umur), bb: Math.round(bb * 10) / 10, tb: Math.round(tb), aktivitas, program };
}

/** Membaca seluruh input dari query string. Mengembalikan null jika tidak valid. */
export function bacaInput(sp: Params): InputPengguna | null {
  const profil = bacaProfil(sp);
  const makan = Number(satu(sp.makan)) as FrekuensiMakan;
  const beban = satu(sp.beban);
  if (!profil || !MAKAN_VALID.includes(makan) || (beban !== "0" && beban !== "1")) return null;
  return { profil, makan, beban: beban === "1" };
}

/** Membaca input sebanyak mungkin (untuk mengisi ulang wizard), memakai default untuk yang kosong. */
export function bacaInputSebagian(sp: Params, dasar: InputPengguna = INPUT_DEFAULT): InputPengguna {
  const program = satu(sp.program) as Program;
  const makan = Number(satu(sp.makan)) as FrekuensiMakan;
  const beban = satu(sp.beban);
  return {
    profil: bacaProfil(sp) ?? { ...dasar.profil, program: PROGRAM_VALID.includes(program) ? program : dasar.profil.program },
    makan: MAKAN_VALID.includes(makan) ? makan : dasar.makan,
    beban: beban === "1" ? true : beban === "0" ? false : dasar.beban,
  };
}

/** Validasi objek input (mis. dari JSON yang tersimpan atau body API) dengan aturan yang sama. */
export function validasiInput(x: unknown): InputPengguna | null {
  if (!x || typeof x !== "object") return null;
  const o = x as { profil?: Record<string, unknown>; makan?: unknown; beban?: unknown };
  const p = o.profil ?? {};
  return bacaInput({
    jk: String(p.jk ?? ""), umur: String(p.umur ?? ""), bb: String(p.bb ?? ""), tb: String(p.tb ?? ""),
    akt: String(p.aktivitas ?? ""), program: String(p.program ?? ""),
    makan: String(o.makan ?? ""), beban: o.beban === true ? "1" : o.beban === false ? "0" : "",
  });
}

export function keQuery(i: InputPengguna, tambahan: Record<string, string> = {}) {
  return new URLSearchParams({
    jk: i.profil.jk,
    umur: String(i.profil.umur),
    bb: String(i.profil.bb),
    tb: String(i.profil.tb),
    akt: i.profil.aktivitas,
    program: i.profil.program,
    makan: String(i.makan),
    beban: i.beban ? "1" : "0",
    ...tambahan,
  }).toString();
}
