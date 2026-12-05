// Membuat database/mealmate.sql: struktur tabel (dari prisma/schema.prisma) + data contoh (dari prisma/data.ts).
// Jalankan: npm run sql
// Berguna untuk impor manual lewat phpMyAdmin. Tabel akun dibuat kosong (tanpa akun contoh).

import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dataBahan, dataMenu } from "../prisma/data";

const ddl = execSync("npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script", { encoding: "utf8" });

const BACKSLASH = String.fromCharCode(92);
const kutip = (t: string) => "'" + t.split(BACKSLASH).join(BACKSLASH + BACKSLASH).split("'").join("''").split(String.fromCharCode(10)).join(BACKSLASH + "n") + "'";
const sql = (v: unknown) =>
  v === null || v === undefined ? "NULL" : typeof v === "number" ? String(v) : typeof v === "boolean" ? (v ? "1" : "0") : kutip(String(v));

const baris: string[] = [];
dataBahan.forEach((b, i) => {
  baris.push(
    `INSERT INTO \`bahan\` (\`id\`, \`nama\`, \`kategori\`, \`satuan\`, \`harga_satuan\`, \`kelas_harga\`, \`ikon\`, \`gram_per_satuan\`, \`energi\`, \`protein\`, \`lemak\`, \`karbo\`, \`sumber_gizi\`) VALUES (${[
      i + 1, b.nama, b.kategori, b.satuan, b.hargaSatuan, b.kelasHarga, b.ikon, b.gramPerSatuan, b.gizi.energi, b.gizi.protein, b.gizi.lemak, b.gizi.karbo, b.sumberGizi,
    ].map(sql).join(", ")});`,
  );
});
let idRelasi = 1;
dataMenu.forEach((m, i) => {
  baris.push(
    `INSERT INTO \`menu\` (\`id\`, \`nama\`, \`deskripsi\`, \`waktu_masak\`, \`minyak_gram\`, \`langkah\`, \`ikon\`, \`gambar\`, \`sumber_resep\`, \`aktif\`) VALUES (${[
      i + 1, m.nama, m.deskripsi, m.waktuMasak, m.minyakGram, m.langkah.join("\n"), m.ikon, null, m.sumber, true,
    ].map(sql).join(", ")});`,
  );
  for (const x of m.bahan) {
    const idBahan = dataBahan.findIndex((b) => b.nama === x.nama) + 1;
    if (!idBahan) throw new Error(`Bahan ${x.nama} tidak ada`);
    baris.push(`INSERT INTO \`menu_bahan\` (\`id\`, \`menu_id\`, \`bahan_id\`, \`jumlah\`, \`peran\`) VALUES (${[idRelasi++, i + 1, idBahan, x.jumlah, x.peran ?? "utama"].map(sql).join(", ")});`);
  }
});

const isi = `-- Database Kepalin (nama database: mealmate)
-- Dibuat otomatis oleh: npm run sql  (jangan diedit manual; ubah prisma/schema.prisma atau prisma/data.ts lalu jalankan ulang)
-- Impor: buat database kosong \`mealmate\` di phpMyAdmin, lalu impor file ini. Alternatif: npm run setup.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS \`catatan_bb\`, \`konsultasi\`, \`user\`, \`menu_bahan\`, \`menu\`, \`bahan\`;
SET FOREIGN_KEY_CHECKS = 1;

${ddl.trim()}

-- Data contoh: ${dataBahan.length} bahan (gizi TKPI 2017), ${dataMenu.length} menu (ide masakan)
${baris.join("\n")}
`;
mkdirSync("database", { recursive: true });
writeFileSync("database/mealmate.sql", isi);
console.log(`database/mealmate.sql dibuat (${dataBahan.length} bahan, ${dataMenu.length} menu, ${idRelasi - 1} relasi).`);
