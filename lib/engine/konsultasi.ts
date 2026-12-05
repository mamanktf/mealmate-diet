// Menjalankan konsultasi: input pengguna → perhitungan pendukung → fakta → forward chaining → hasil siap tampil.
//
// 1. Sebelum inferensi (prosedural): IMT, BMR Mifflin-St Jeor, TDEE (PAL), target kalori & protein (gizi.ts).
//    Kategori IMT → I1–I3, kelas target energi → E1–E3.
// 2. Inferensi: forward chaining Queue Q (forward-chaining.ts) dengan rule di basis-pengetahuan.ts.
// 3. Setelah inferensi (prosedural): konversi porsi, jadwal makan, total vs target, saran (porsi.ts),
//    program olahraga mingguan (olahraga.ts).

import { atomPremis, forwardChaining, type HasilFC } from "./forward-chaining";
import {
  AKTIVITAS, FREKUENSI_MAKAN, LATIHAN_BEBAN, PROGRAM,
  type BasisPengetahuan, type KodeKB, type KodeLM, type KodePR, type Paket, type RuleKB,
} from "./basis-pengetahuan";
import { hitungImt, kategoriImt, kelasTarget, strategiPerhitungan, targetHarian, type Profil, type Strategi } from "./gizi";
import { bagianBuah, isiPiring, rencanaHarian, type IsiPiring, type PilihanJadwal, type RencanaHarian } from "./porsi";
import { susunProgram, type ProgramLatihan } from "./olahraga";

export type FrekuensiMakan = 3 | 4 | 5;
export type InputPengguna = {
  profil: Profil;
  makan: FrekuensiMakan; // M1–M3
  beban: boolean; // rutin latihan beban (X1) atau belum (X0)
};

export type Ringkasan = {
  imt: number;
  kategoriImt: string;
  strategi: Strategi;
  peringatan: string[];
  tdee: number;
  targetKalori: number;
  targetProtein: number;
  kaloriDibatasi: boolean; // target dinaikkan ke batas minimum aman
  kelasTarget: string; // E1–E3
};

export type Alasan = { rule: string; kelompok: RuleKB["kelompok"]; konklusi: string; alasan: string; sumber: string[] };

export type HasilKonsultasi = {
  input: InputPengguna;
  ringkasan: Ringkasan;
  faktaUser: string[];
  fc: HasilFC;
  paket: Paket | null; // null hanya jika basis pengetahuan rusak (diuji di audit)
  piring: IsiPiring[]; // 4 kartu isi piring per kali makan
  buah: IsiPiring;
  rencana: RencanaHarian | null;
  alasan: Alasan[]; // rule yang menghasilkan konklusi, urut sesuai iterasi
  olahraga: ProgramLatihan;
};

const STRATEGI_DARI_D: Record<string, Strategi> = { D1: "defisit", D2: "pemeliharaan", D3: "surplus" };

/** Perhitungan pendukung sebelum inferensi: IMT, target kalori & protein. */
export function hitungRingkasan(input: InputPengguna) {
  const imt = hitungImt(input.profil.bb, input.profil.tb);
  const kategori = kategoriImt(imt);
  const strategi = strategiPerhitungan(input.profil);
  const target = targetHarian(input.profil, strategi);
  return { imt, kategori, strategi, target, kelas: kelasTarget(target.kalori) };
}

/** Mengubah input pengguna menjadi kode fakta (langkah 1 algoritma): G, I, L, E, M, X. */
export function faktaDariInput(input: InputPengguna): string[] {
  const { kategori, kelas } = hitungRingkasan(input);
  return [
    PROGRAM.find((p) => p.nilai === input.profil.program)!.kode,
    kategori.kode,
    AKTIVITAS.find((a) => a.nilai === input.profil.aktivitas)!.kode,
    kelas.kode,
    FREKUENSI_MAKAN.find((m) => m.kali === input.makan)!.kode,
    LATIHAN_BEBAN.find((x) => x.rutin === input.beban)!.kode,
  ];
}

/** `pilih` (hari & tukar lauk) hanya memengaruhi jadwal setelah inferensi, tidak memengaruhi fakta maupun rule. */
export function konsultasi(bp: BasisPengetahuan, input: InputPengguna, pilih: PilihanJadwal = {}): HasilKonsultasi {
  const pra = hitungRingkasan(input);
  const faktaUser = faktaDariInput(input);
  const fc = forwardChaining(bp.rules, faktaUser);
  const fakta = new Set(fc.fakta);

  // Strategi hasil inferensi (D1–D3) dan peringatan dari rule pengaman (Z1–Z2)
  const kodeD = ["D1", "D2", "D3"].find((d) => fakta.has(d)) ?? "D2";
  const strategi = STRATEGI_DARI_D[kodeD];
  const peringatan = [
    ...(fakta.has("Z1") ? ["Berat badanmu sudah termasuk kurus, jadi diet menurunkan berat tidak disarankan. Porsimu disusun untuk menjaga berat badan."] : []),
    ...(fakta.has("Z2") ? ["Berat badanmu sudah di atas normal, jadi bulking tidak disarankan. Porsimu disusun untuk menjaga berat badan, latihan beban tetap jalan."] : []),
  ];
  // Target dihitung dengan strategi hasil inferensi (sama dengan perhitungan awal, dicek di audit)
  const target = targetHarian(input.profil, strategi);
  const ringkasan: Ringkasan = {
    imt: pra.imt, kategoriImt: pra.kategori.label, strategi, peringatan,
    tdee: target.tdee, targetKalori: target.kalori, targetProtein: target.protein, kaloriDibatasi: target.dibatasi,
    kelasTarget: pra.kelas.kode,
  };

  // Paket porsi akhir (tepat satu P), lalu konversi porsi & rencana harian
  const kodeP = fc.konklusiBaru.find((k) => bp.paket.has(k));
  const paket = kodeP ? bp.paket.get(kodeP)! : null;
  const rencana = paket ? rencanaHarian(bp, paket, { strategi, targetKalori: target.kalori, targetProtein: target.protein, jk: input.profil.jk }, pilih) : null;

  // Alasan: rule yang menghasilkan konklusi baru, urut sesuai iterasi
  const alasan: Alasan[] = fc.iterasi
    .filter((it) => it.k)
    .map((it) => {
      const r = bp.rules.find((x) => x.kode === it.r)!;
      return { rule: r.kode, kelompok: r.kelompok, konklusi: it.k!, alasan: r.alasan, sumber: r.sumber };
    });

  return {
    input, ringkasan, faktaUser, fc, paket,
    piring: paket ? isiPiring(bp, paket) : [],
    buah: bagianBuah(bp.bahan),
    rencana,
    alasan,
    // Program olahraga dari konklusi O1–O3 (program) dan O4–O5 (level)
    olahraga: susunProgram(
      fakta.has("O1") ? "O1" : fakta.has("O3") ? "O3" : "O2",
      fakta.has("O4") ? "O4" : "O5",
      input.profil.bb,
    ),
  };
}

export type SimpulPohon = { kode: string; label: string; rule?: string; anak: SimpulPohon[] };

/** Pohon penalaran untuk satu hasil: kesimpulan → rule yang terpicu → fakta pendukung, sampai ke fakta dari user. */
export function pohonPenalaran(bp: BasisPengetahuan, hasil: HasilKonsultasi, kode: string): SimpulPohon {
  const fakta = new Set(hasil.fc.fakta);
  const ruleUntuk = new Map<string, string>();
  for (const it of hasil.fc.iterasi) if (it.k) ruleUntuk.set(it.k, it.r);

  function bangun(k: string, jalur: Set<string>): SimpulPohon {
    const r = ruleUntuk.get(k);
    const rule = r ? bp.rules.find((x) => x.kode === r) : undefined;
    const anak =
      rule && !jalur.has(k)
        ? atomPremis(rule.premis).filter((a) => fakta.has(a)).map((a) => bangun(a, new Set([...jalur, k])))
        : [];
    return { kode: k, label: bp.label.get(k) ?? k, rule: r, anak };
  }
  return bangun(kode, new Set());
}

export type { KodeKB, KodeLM, KodePR };
