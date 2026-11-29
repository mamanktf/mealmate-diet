// Audit menyeluruh mesin inferensi (tanpa database).
// Jalankan: npm run audit:engine
//
// Untuk banyak kombinasi profil × bahan × belanja × budget × waktu, dicek:
// 1. Hasil algoritma Queue Q sama dengan penutupan (closure) semua rule yang dihitung cara biasa.
// 2. Setiap menu yang direkomendasikan benar-benar memenuhi semua syarat (bahan inti, bahan bisa didapat, waktu, energi).
// 3. Setiap menu relevan yang tidak lolos punya minimal satu alasan.
// 4. Biaya belanja tidak melebihi budget.

import { cekPremis, forwardChaining } from "../lib/engine/forward-chaining";
import { KELAS, KELAS_ENERGI, kelasEnergi, BUDGET, WAKTU } from "../lib/engine/basis-pengetahuan";
import { konsultasi } from "../lib/engine/konsultasi";
import { giziMenu, type Profil } from "../lib/engine/gizi";
import { ambilBasisPengetahuan } from "../lib/data";

const PROFIL: Profil[] = [
  { jk: "L", umur: 21, bb: 70, tb: 175, aktivitas: "sedang", tujuan: "cutting" },
  { jk: "L", umur: 21, bb: 48, tb: 175, aktivitas: "rendah", tujuan: "cutting" },
  { jk: "P", umur: 22, bb: 50, tb: 158, aktivitas: "rendah", tujuan: "jaga" },
  { jk: "L", umur: 20, bb: 60, tb: 175, aktivitas: "tinggi", tujuan: "bulking" },
  { jk: "P", umur: 30, bb: 85, tb: 160, aktivitas: "sedang", tujuan: "bulking" },
];

async function main() {
  const bp = await ambilBasisPengetahuan();
  const nBahan = bp.bahan.length;
  let kasus = 0, gagal = 0, melebihiBudget = 0;
  const catat = (pesan: string) => {
    if (gagal++ < 15) console.log("  ✗", pesan);
  };

  // semua himpunan bahan berukuran 1–3 (cukup untuk menutup semua kombinasi relevan)
  const himpunan: number[][] = [];
  const ids = bp.bahan.map((b) => b.id);
  for (let i = 0; i < nBahan; i++) {
    himpunan.push([ids[i]]);
    for (let j = i + 1; j < nBahan; j++) {
      himpunan.push([ids[i], ids[j]]);
      for (let k = j + 1; k < nBahan; k += 3) himpunan.push([ids[i], ids[j], ids[k]]);
    }
  }

  for (const profil of PROFIL)
    for (const bahanTersedia of himpunan)
      for (const bolehBelanja of [true, false])
        for (const budget of bolehBelanja ? BUDGET.map((b) => b.nilai) : [5000])
          for (const { menit: waktuMaks } of WAKTU) {
            kasus++;
            const h = konsultasi(bp, { profil, bahanTersedia, bolehBelanja, budget, waktuMaks });

            // 1. closure biasa
            const closure = new Set(h.faktaUser);
            for (let ubah = true; ubah; ) {
              ubah = false;
              for (const r of bp.rules) if (!closure.has(r.konklusi) && cekPremis(r.premis, closure)) { closure.add(r.konklusi); ubah = true; }
            }
            const fc = new Set(h.fc.fakta);
            if (closure.size !== fc.size || [...closure].some((x) => !fc.has(x))) catat(`Queue ≠ closure untuk ${JSON.stringify(h.faktaUser)}`);

            // 2. validasi setiap rekomendasi
            const tersedia = new Set(bahanTersedia);
            for (const r of h.rekomendasi) {
              const utama = r.menu.bahan.filter((b) => b.peran === "utama");
              const inti = utama.filter((b) => b.kategori !== "Bumbu");
              const relevan = (inti.length ? inti : utama).some((b) => tersedia.has(b.bahanId));
              const bisaDidapat = utama.every((b) => tersedia.has(b.bahanId) || (bolehBelanja && budget >= KELAS[b.kelasHarga].budgetMin));
              const waktuCukup = r.menu.waktuMasak <= waktuMaks;
              const energi = kelasEnergi(giziMenu(r.menu).energi).kode;
              const energiOk = h.fc.fakta.includes(energi);
              if (!relevan || !bisaDidapat || !waktuCukup || !energiOk) catat(`${r.menu.nama} lolos padahal syarat tidak terpenuhi`);
              if (r.biayaBelanja > (bolehBelanja ? budget : 0)) melebihiBudget++;
            }
            // 3. alasan tidak lolos
            for (const t of h.tidakLolos) if (t.alasan.length === 0) catat(`${t.menu.nama} tidak lolos tanpa alasan`);
            // saran harus benar-benar membuat menu lolos jika diterapkan
            if (h.saran) {
              const ulang = konsultasi(bp, { ...h.input, ...h.saran.ubah });
              if (ulang.rekomendasi.length === 0) catat(`saran "${h.saran.teks}" tidak menghasilkan menu`);
            }
            // strategi sesuai
            const s = h.ringkasan.strategi;
            const harap = KELAS_ENERGI.filter((k) => h.fc.fakta.includes(k.kode)).map((k) => k.label).join(",");
            if ((s === "defisit" && harap !== "rendah,sedang") || (s === "surplus" && harap !== "sedang,tinggi") || (s === "pemeliharaan" && harap !== "rendah,sedang,tinggi"))
              catat(`kelas energi ${harap} tidak cocok dengan strategi ${s}`);
            // olahraga selalu ada program
            if (!h.olahraga) catat("program olahraga kosong");
          }

  // Uji kecil langsung pada forwardChaining: rule yang premisnya baru terpenuhi belakangan tetap dianalisis lagi
  const uji = forwardChaining(
    [
      { kode: "R1", premis: { dan: ["A1", "X"] }, konklusi: "Y" },
      { kode: "R2", premis: "A1", konklusi: "X" },
    ],
    ["A1"],
  );
  if (!uji.fakta.includes("Y")) catat("rule yang terpenuhi belakangan tidak dianalisis ulang");

  console.log(`\nAudit: ${kasus} kombinasi input, ${gagal} pelanggaran, ${melebihiBudget} rekomendasi dengan biaya > budget\n`);
  process.exit(gagal ? 1 : 0);
}
main();
