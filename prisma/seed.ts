// Mengisi database dengan data contoh dari prisma/data.ts (bahan + gizi TKPI, ide masakan).
// Jalankan: npm run db:seed
// Tabel akun (user, konsultasi, catatan_bb) TIDAK dikosongkan dan tidak diisi akun contoh,
// supaya seed ulang tidak menghapus akun pengguna dan tidak ada password contoh di kode.
import { PrismaClient } from "@prisma/client";
import { dataBahan, dataMenu } from "./data";

const prisma = new PrismaClient();

async function main() {
  // Kosongkan tabel agar seed bisa dijalankan berulang kali
  await prisma.menuBahan.deleteMany();
  await prisma.menu.deleteMany();
  await prisma.bahan.deleteMany();

  const idBahan = new Map<string, number>();
  for (const b of dataBahan) {
    const { gizi, ...lain } = b;
    const row = await prisma.bahan.create({ data: { ...lain, ...gizi } });
    idBahan.set(b.nama, row.id);
  }

  for (const m of dataMenu) {
    await prisma.menu.create({
      data: {
        nama: m.nama,
        deskripsi: m.deskripsi,
        ikon: m.ikon,
        waktuMasak: m.waktuMasak,
        minyakGram: m.minyakGram,
        langkah: m.langkah.join("\n"),
        sumberResep: m.sumber,
        bahan: {
          create: m.bahan.map((b) => {
            const bahanId = idBahan.get(b.nama);
            if (!bahanId) throw new Error(`Bahan "${b.nama}" pada menu "${m.nama}" tidak ada di dataBahan`);
            return { bahanId, jumlah: b.jumlah, peran: b.peran ?? "utama" };
          }),
        },
      },
    });
  }

  const tanpaGizi = await prisma.bahan.count({ where: { energi: { lte: 0 } } });
  const nUser = await prisma.user.count();
  console.log(`Seed selesai: ${dataBahan.length} bahan, ${dataMenu.length} menu, ${dataBahan.length - tanpaGizi} bahan dengan data gizi. Akun pengguna tidak diubah (${nUser} akun).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
