// Memeriksa kesiapan aplikasi: file .env, koneksi database, isi tabel, dan data gizi.
// Jalankan: npm run cek

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ok = (t: string) => console.log(`  ✓ ${t}`);
const gagal = (t: string, solusi: string) => {
  console.log(`  ✗ ${t}\n    → ${solusi}`);
  process.exitCode = 1;
};

async function main() {
  console.log("\nPemeriksaan Kepalin\n");

  // 1. File .env
  const lokasi = join(process.cwd(), ".env");
  if (!existsSync(lokasi)) {
    if (existsSync(lokasi + ".txt")) return gagal("Ditemukan .env.txt, bukan .env", "Ganti nama file menjadi .env (tanpa .txt).");
    return gagal("File .env tidak ada di folder project", "Jalankan: copy .env.example .env");
  }
  const isi = readFileSync(lokasi);
  if (isi[0] === 0xff || isi[0] === 0xfe || isi.includes(0)) {
    return gagal("File .env tersimpan dalam format UTF-16, tidak bisa dibaca Prisma", "Buat ulang .env dengan Notepad/VS Code (encoding UTF-8), atau: copy .env.example .env");
  }
  for (const baris of isi.toString("utf8").split(/\r?\n/)) {
    const m = baris.match(/^\s*([A-Z_]+)\s*=\s*"?([^"]*)"?\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
  if (!process.env.DATABASE_URL) return gagal("DATABASE_URL kosong di .env", 'Isi: DATABASE_URL="mysql://root:@localhost:3306/mealmate"');
  ok(".env terbaca");

  // 2. Koneksi & tabel
  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient();
  try {
    const [nBahan, nMenu, nRelasi] = await Promise.all([prisma.bahan.count(), prisma.menu.count(), prisma.menuBahan.count()]);
    ok(`Terhubung ke database (${nBahan} bahan, ${nMenu} menu, ${nRelasi} relasi menu–bahan)`);
    if (nBahan === 0 || nMenu === 0) return gagal("Tabel masih kosong", "Jalankan: npm run db:seed");

    // 3. Data gizi
    const tanpaGizi = await prisma.bahan.findMany({ where: { OR: [{ energi: { lte: 0 } }, { gramPerSatuan: { lte: 0 } }] }, select: { nama: true } });
    if (tanpaGizi.length) {
      return gagal(
        `${tanpaGizi.length} bahan belum punya data gizi (${tanpaGizi.map((b) => b.nama).slice(0, 5).join(", ")}${tanpaGizi.length > 5 ? ", …" : ""})`,
        "Jalankan: npm run db:seed  (mengisi ulang data contoh), atau isi gizi lewat /admin → Data Bahan",
      );
    }
    ok("Semua bahan punya data gizi");
    const menuTanpaBahan = await prisma.menu.count({ where: { bahan: { none: {} } } });
    if (menuTanpaBahan) gagal(`${menuTanpaBahan} menu tidak punya bahan`, "Lengkapi bahan menu lewat /admin → Data Menu");
    else ok("Semua menu punya bahan");

    // 4. Fitur akun (opsional)
    const nUser = await prisma.user.count();
    ok(`Tabel akun siap (${nUser} pengguna)`);
    const rahasia = process.env.SESSION_SECRET ?? "";
    if (rahasia.length >= 32) ok("SESSION_SECRET terisi");
    else console.log("  ! SESSION_SECRET kosong/kurang dari 32 karakter: fitur akun nonaktif (hitung porsi tetap jalan).\n    → Isi di .env, contoh: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\"");

    if (!process.exitCode) console.log("\nSemua siap. Jalankan: npm run dev\n");
  } catch (e) {
    const pesan = String((e as Error).message);
    if (/Can't reach database|ECONNREFUSED|P1001/.test(pesan)) gagal("MySQL tidak bisa dihubungi", "Nyalakan MySQL di XAMPP Control Panel (tombol Start).");
    else if (/Unknown database|P1003/.test(pesan)) gagal("Database 'mealmate' belum ada", "Buat database kosong 'mealmate' di phpMyAdmin, lalu: npm run setup");
    else if (/does not exist|Unknown column|P2021|P2022/.test(pesan)) gagal("Struktur tabel belum versi terbaru", "Jalankan: npm run setup");
    else gagal("Gagal membaca database", pesan.split("\n").slice(-3).join(" "));
  } finally {
    await prisma.$disconnect().catch(() => {});
  }
}
main();
