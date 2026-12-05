// Perhitungan gizi dan kebutuhan energi (bagian prosedural SEBELUM inferensi, bukan rule IF–THEN).
// Hasilnya diubah menjadi kode fakta: kategori IMT (I1–I3) dan kelas target energi (E1–E3).
//
// Sumber:
// - Kategori IMT: Kementerian Kesehatan RI (sangat kurus < 17,0; kurus 17,0–18,4; normal 18,5–25,0; gemuk 25,1–27,0; obesitas > 27,0).
// - Energi basal: persamaan Mifflin-St Jeor (paling akurat di antara persamaan yang diuji, Frankenfield 2013).
// - Faktor aktivitas (PAL): FAO/WHO/UNU 2004 – sedentari/ringan 1,40–1,69; aktif 1,70–1,99; sangat aktif 2,00–2,40 (dipakai nilai tengah).
// - Diet: defisit 500 kkal/hari, minimum 1.200 kkal (perempuan) / 1.500 kkal (laki-laki) (AHA/ACC/TOS 2013).
// - Bulking: surplus 10% dari kebutuhan (batas bawah rentang 10–20%, Iraki dkk. 2019).
// - Protein: 1,4–2,0 g/kg untuk orang yang berolahraga (Jäger dkk. 2017); 1,6–2,2 g/kg (Morton dkk. 2018).

import type { BahanMenu, MenuKB } from "./basis-pengetahuan";

export type JenisKelamin = "L" | "P";
export type Aktivitas = "rendah" | "sedang" | "tinggi";
export type Program = "diet" | "jaga" | "bulking";
export type Profil = { jk: JenisKelamin; umur: number; bb: number; tb: number; aktivitas: Aktivitas; program: Program };
export type Strategi = "defisit" | "pemeliharaan" | "surplus";

export const PAL: Record<Aktivitas, number> = { rendah: 1.55, sedang: 1.85, tinggi: 2.2 };
export const PROTEIN_PER_KG: Record<Strategi, number> = { defisit: 1.8, pemeliharaan: 1.4, surplus: 1.8 };
export const MIN_KALORI: Record<JenisKelamin, number> = { P: 1200, L: 1500 };
export const MINYAK_PER_100G = { energi: 884, lemak: 100 };

export function hitungImt(bb: number, tbCm: number) {
  const m = tbCm / 100;
  return Math.round((bb / (m * m)) * 10) / 10;
}

export function kategoriImt(imt: number): { kode: "I1" | "I2" | "I3"; label: string } {
  if (imt < 17) return { kode: "I1", label: "Sangat kurus" };
  if (imt < 18.5) return { kode: "I1", label: "Kurus" };
  if (imt <= 25) return { kode: "I2", label: "Normal" };
  if (imt <= 27) return { kode: "I3", label: "Gemuk" };
  return { kode: "I3", label: "Obesitas" };
}

export function hitungBmr(p: Profil) {
  const dasar = 10 * p.bb + 6.25 * p.tb - 5 * p.umur;
  return Math.round(p.jk === "L" ? dasar + 5 : dasar - 161);
}

export function hitungTdee(p: Profil) {
  return Math.round(hitungBmr(p) * PAL[p.aktivitas]);
}

/**
 * Strategi yang dipakai untuk MENGHITUNG target sebelum inferensi (supaya kelas target E1–E3 bisa jadi fakta).
 * Logikanya sama dengan rule strategi + rule pengaman (R1–R7): diet saat kurus dan bulking saat IMT di atas normal
 * dihitung sebagai pemeliharaan. Audit (scripts/audit-engine.ts) memastikan hasilnya selalu sama dengan D1–D3 hasil inferensi.
 */
export function strategiPerhitungan(p: Profil): Strategi {
  const imt = kategoriImt(hitungImt(p.bb, p.tb)).kode;
  if (p.program === "diet") return imt === "I1" ? "pemeliharaan" : "defisit";
  if (p.program === "bulking") return imt === "I3" ? "pemeliharaan" : "surplus";
  return "pemeliharaan";
}

/** Target harian berdasarkan strategi. */
export function targetHarian(p: Profil, strategi: Strategi) {
  const tdee = hitungTdee(p);
  let kalori = tdee;
  let dibatasi = false;
  if (strategi === "defisit") {
    kalori = tdee - 500;
    if (kalori < MIN_KALORI[p.jk]) {
      kalori = MIN_KALORI[p.jk];
      dibatasi = true;
    }
  }
  if (strategi === "surplus") kalori = Math.round(tdee * 1.1);
  return {
    tdee,
    kalori: Math.round(kalori / 10) * 10,
    protein: Math.round(p.bb * PROTEIN_PER_KG[strategi]),
    dibatasi,
  };
}

/** Kelas target energi harian → kode fakta E1–E3 (dihitung, seperti kategori IMT). */
export const KELAS_TARGET = [
  { kode: "E1", label: "Target energi < 1.800 kkal/hari", ket: "< 1.800 kkal" },
  { kode: "E2", label: "Target energi 1.800–2.500 kkal/hari", ket: "1.800–2.500 kkal" },
  { kode: "E3", label: "Target energi > 2.500 kkal/hari", ket: "> 2.500 kkal" },
] as const;
export function kelasTarget(kalori: number): (typeof KELAS_TARGET)[number] {
  if (kalori < 1800) return KELAS_TARGET[0];
  if (kalori <= 2500) return KELAS_TARGET[1];
  return KELAS_TARGET[2];
}

export type GiziPorsi = { energi: number; protein: number; lemak: number; karbo: number };

/** Gizi 1 porsi menu dari bahan utama + perkiraan minyak masak (dipakai di halaman admin menu). */
export function giziMenu(menu: Pick<MenuKB, "bahan" | "minyakGram">): GiziPorsi {
  const total = { energi: 0, protein: 0, lemak: 0, karbo: 0 };
  const tambah = (b: BahanMenu) => {
    const gram = b.jumlah * b.gramPerSatuan;
    total.energi += (b.gizi.energi * gram) / 100;
    total.protein += (b.gizi.protein * gram) / 100;
    total.lemak += (b.gizi.lemak * gram) / 100;
    total.karbo += (b.gizi.karbo * gram) / 100;
  };
  menu.bahan.filter((b) => b.peran === "utama").forEach(tambah);
  total.energi += (MINYAK_PER_100G.energi * menu.minyakGram) / 100;
  total.lemak += (MINYAK_PER_100G.lemak * menu.minyakGram) / 100;
  return {
    energi: Math.round(total.energi),
    protein: Math.round(total.protein * 10) / 10,
    lemak: Math.round(total.lemak * 10) / 10,
    karbo: Math.round(total.karbo * 10) / 10,
  };
}
