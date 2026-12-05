// Audit menyeluruh mesin inferensi (tanpa database).
// Jalankan: npm run audit:engine
//
// Untuk semua kombinasi profil (jenis kelamin × umur × berat × tinggi × aktivitas × program) × makan 3/4/5x × latihan beban, dicek:
// 1. Hasil algoritma Queue Q sama dengan penutupan (closure) semua rule yang dihitung cara biasa.
// 2. Setiap input menghasilkan tepat satu paket porsi P.
// 3. PR1 dan PR2 tidak muncul bersamaan; tepat satu D, satu KB, satu LM, satu program O1–O3, satu level O4–O5.
// 4. Strategi untuk menghitung target sebelum inferensi sama dengan strategi D1–D3 hasil inferensi.
// 5. Jadwal makan sesuai M1–M3, kartu porsi lengkap, total energi masuk akal.
// Selain itu, semua kombinasi premis (G × I × E × M × X) diuji langsung pada rule.

import { forwardChaining } from "../lib/engine/forward-chaining";
import { closure, semuaKombinasiPremis } from "../lib/engine/basis-pengetahuan";
import { konsultasi, hitungRingkasan } from "../lib/engine/konsultasi";
import { MIN_KALORI, type Aktivitas, type JenisKelamin, type Profil, type Program } from "../lib/engine/gizi";
import { ambilBasisPengetahuan } from "../lib/data";

async function main() {
  const bp = await ambilBasisPengetahuan();
  let kasus = 0, gagal = 0;
  const catat = (pesan: string) => {
    if (gagal++ < 15) console.log("  ✗", pesan);
  };
  const tepatSatu = (fakta: Set<string>, daftar: string[]) => daftar.filter((x) => fakta.has(x)).length === 1;
  const KODE_P = [...bp.paket.keys()];
  const terpakai = new Set<string>();

  // ---------- A. Semua kombinasi premis langsung pada rule ----------
  for (const premis of semuaKombinasiPremis()) {
    const fc = forwardChaining(bp.rules, premis);
    const fk = new Set(fc.fakta);
    const cl = closure(bp.rules, premis);
    if (cl.size !== fk.size || [...cl].some((x) => !fk.has(x))) catat(`Queue ≠ closure untuk ${premis.join(",")}`);
    if (!tepatSatu(fk, KODE_P)) catat(`${premis.join(",")} menghasilkan ${KODE_P.filter((p) => fk.has(p)).length} paket P`);
    if (fk.has("PR1") && fk.has("PR2")) catat(`PR1 dan PR2 bentrok untuk ${premis.join(",")}`);
    for (const grup of [["D1", "D2", "D3"], ["KB1", "KB2", "KB3", "KB4"], ["PR1", "PR2"], ["LM1", "LM2"], ["O1", "O2", "O3"], ["O4", "O5"], ["SY1"], ["BH1"]])
      if (!tepatSatu(fk, grup)) catat(`${premis.join(",")} tidak menghasilkan tepat satu dari ${grup.join("/")}`);
    KODE_P.filter((p) => fk.has(p)).forEach((p) => terpakai.add(p));
  }
  const tidakTerpakai = KODE_P.filter((p) => !terpakai.has(p));
  if (tidakTerpakai.length) catat(`paket tidak pernah tercapai: ${tidakTerpakai.join(", ")}`);
  const nPremis = semuaKombinasiPremis().length;

  // ---------- B. Kombinasi input pengguna ----------
  const JK: JenisKelamin[] = ["L", "P"];
  const UMUR = [18, 25, 35, 50, 65];
  const BB = [35, 45, 55, 65, 75, 90, 110, 140];
  const TB = [140, 150, 160, 170, 180, 195];
  const AKT: Aktivitas[] = ["rendah", "sedang", "tinggi"];
  const PROG: Program[] = ["diet", "jaga", "bulking"];
  const kelasTercapai = new Set<string>();

  for (const jk of JK) for (const umur of UMUR) for (const bb of BB) for (const tb of TB) for (const aktivitas of AKT) for (const program of PROG)
    for (const makan of [3, 4, 5] as const) for (const beban of [false, true]) {
      kasus++;
      const profil: Profil = { jk, umur, bb, tb, aktivitas, program };
      const h = konsultasi(bp, { profil, makan, beban });
      const fk = new Set(h.fc.fakta);
      const label = `${jk}/${umur}/${bb}/${tb}/${aktivitas}/${program}/${makan}x/${beban ? "beban" : "-"}`;

      // 1. closure biasa
      const cl = closure(bp.rules, h.faktaUser);
      if (cl.size !== fk.size || [...cl].some((x) => !fk.has(x))) catat(`Queue ≠ closure untuk ${label}`);
      // 2. tepat satu paket
      if (!h.paket || !tepatSatu(fk, KODE_P)) catat(`${label} tidak menghasilkan tepat satu paket P`);
      // 3. tidak bentrok
      if (fk.has("PR1") && fk.has("PR2")) catat(`PR1 dan PR2 bentrok untuk ${label}`);
      // 4. strategi perhitungan = strategi hasil inferensi
      if (hitungRingkasan(h.input).strategi !== h.ringkasan.strategi) catat(`strategi perhitungan ≠ inferensi untuk ${label}`);
      // 5. rencana
      const r = h.rencana;
      if (!r || r.jadwal.length !== makan) catat(`jadwal makan tidak sesuai untuk ${label}`);
      if (h.piring.length !== 4 || h.piring.some((p) => !(p.energi >= 0) || !p.takaran.gram)) catat(`kartu porsi tidak lengkap untuk ${label}`);
      if (r) {
        // total = porsi dasar + buah + camilan + tambahan − pengurangan
        const hitungUlang = r.totalPiring.energi + r.camilan.reduce((t, c) => t + c.energi, 0) + r.tambahan.energi - r.pengurangan.energi;
        if (r.total.energi <= 0 || Math.abs(r.total.energi - hitungUlang) > 1) catat(`total energi tidak masuk akal untuk ${label}`);
        // pengurangan tidak boleh membuat total di bawah batas aman, dan tidak bersamaan dengan tambahan
        if (r.pengurangan.energi > 0 && (r.total.energi < Math.max(h.ringkasan.targetKalori * 0.9, MIN_KALORI[profil.jk]) - 1 || r.tambahan.energi > 0))
          catat(`pengurangan porsi berlebihan untuk ${label}`);
        // nasi per makan (dasar + penyesuaian) tidak kurang dari ½ kepalan
        if (r.jadwal.some((m) => m.isi[0].energi + m.tambahan.filter((x) => x.bagian === "karbo").reduce((t, x) => t + x.energi, 0) < 87))
          catat(`nasi kurang dari ½ kepalan untuk ${label}`);
      }
      if (h.ringkasan.targetKalori < (jk === "P" ? 1200 : 1500) && h.ringkasan.strategi === "defisit") catat(`target di bawah batas minimal untuk ${label}`);
      if (h.olahraga.program !== (fk.has("O1") ? "O1" : fk.has("O3") ? "O3" : "O2")) catat(`program olahraga tidak sesuai untuk ${label}`);
      kelasTercapai.add(h.ringkasan.kelasTarget);
    }
  if (kelasTercapai.size !== 3) catat(`tidak semua kelas target E1–E3 teruji (${[...kelasTercapai].join(",")})`);

  // Uji kecil langsung pada forwardChaining: rule yang premisnya baru terpenuhi belakangan tetap dianalisis lagi
  const uji = forwardChaining(
    [
      { kode: "R1", premis: { dan: ["A1", "X"] }, konklusi: "Y" },
      { kode: "R2", premis: "A1", konklusi: "X" },
    ],
    ["A1"],
  );
  if (!uji.fakta.includes("Y")) catat("rule yang terpenuhi belakangan tidak dianalisis ulang");

  console.log(`\nAudit: ${nPremis} kombinasi premis langsung + ${kasus} kombinasi input pengguna, ${bp.rules.length} rule, ${KODE_P.length} paket, ${gagal} pelanggaran\n`);
  process.exit(gagal ? 1 : 0);
}
main();
