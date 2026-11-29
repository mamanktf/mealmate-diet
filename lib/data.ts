// Lapisan akses data.
// Jika DATABASE_URL diisi, data diambil dari MySQL lewat Prisma.
// Jika kosong, aplikasi berjalan dalam MODE DEMO memakai data contoh di prisma/data.ts
// (hanya baca; halaman admin tidak bisa menyimpan perubahan).

import { dataBahan, dataMenu } from "@/prisma/data";
import { bangunBasisPengetahuan, type BahanKB, type KelasHarga, type MenuKB } from "./engine/basis-pengetahuan";

export const MODE_DEMO = !process.env.DATABASE_URL;

export type BahanRow = BahanKB & { kategori: string; dipakai: number };
export type MenuRow = MenuKB & { langkah: string[]; sumberResep: string | null; aktif: boolean };

async function db() {
  const { prisma } = await import("./prisma");
  return prisma;
}

const kelas = (k: string): KelasHarga => (k === "murah" || k === "mahal" ? k : "sedang");

// ---------- data demo ----------
const demoBahan: BahanRow[] = dataBahan.map((b, i) => ({
  id: i + 1,
  ...b,
  dipakai: dataMenu.filter((m) => m.bahan.some((x) => x.nama === b.nama)).length,
}));
const demoMenu: MenuRow[] = dataMenu.map((m, i) => ({
  id: i + 1,
  nama: m.nama,
  deskripsi: m.deskripsi,
  ikon: m.ikon,
  gambar: null,
  waktuMasak: m.waktuMasak,
  minyakGram: m.minyakGram,
  langkah: m.langkah,
  sumberResep: m.sumber,
  aktif: true,
  bahan: m.bahan.map((x) => {
    const b = demoBahan.find((d) => d.nama === x.nama)!;
    return { ...b, bahanId: b.id, jumlah: x.jumlah, peran: x.peran ?? "utama" };
  }),
}));

// ---------- query ----------
type BahanDb = {
  id: number; nama: string; kategori: string; satuan: string; hargaSatuan: number; kelasHarga: string; ikon: string;
  gramPerSatuan: number; energi: number; protein: number; lemak: number; karbo: number; sumberGizi: string | null;
};
const keBahan = (b: BahanDb, dipakai = 0): BahanRow => ({
  id: b.id, nama: b.nama, kategori: b.kategori, satuan: b.satuan, hargaSatuan: b.hargaSatuan, ikon: b.ikon,
  kelasHarga: kelas(b.kelasHarga), gramPerSatuan: b.gramPerSatuan, sumberGizi: b.sumberGizi,
  gizi: { energi: b.energi, protein: b.protein, lemak: b.lemak, karbo: b.karbo },
  dipakai,
});

export async function ambilSemuaBahan(): Promise<BahanRow[]> {
  if (MODE_DEMO) return demoBahan;
  const rows = await (await db()).bahan.findMany({ orderBy: { id: "asc" }, include: { _count: { select: { menu: true } } } });
  return rows.map((b) => keBahan(b, b._count.menu));
}

export async function ambilBahan(id: number): Promise<BahanRow | null> {
  if (MODE_DEMO) return demoBahan.find((b) => b.id === id) ?? null;
  const b = await (await db()).bahan.findUnique({ where: { id }, include: { _count: { select: { menu: true } } } });
  return b ? keBahan(b, b._count.menu) : null;
}

export async function ambilSemuaMenu(opsi: { hanyaAktif?: boolean } = {}): Promise<MenuRow[]> {
  if (MODE_DEMO) return opsi.hanyaAktif ? demoMenu.filter((m) => m.aktif) : demoMenu;
  const rows = await (await db()).menu.findMany({
    where: opsi.hanyaAktif ? { aktif: true } : undefined,
    orderBy: { id: "asc" },
    include: { bahan: { include: { bahan: true } } },
  });
  return rows.map(keMenu);
}

export async function ambilMenu(id: number): Promise<MenuRow | null> {
  if (MODE_DEMO) return demoMenu.find((m) => m.id === id) ?? null;
  const row = await (await db()).menu.findUnique({ where: { id }, include: { bahan: { include: { bahan: true } } } });
  return row ? keMenu(row) : null;
}

/** Basis pengetahuan berkode (fakta + rule) dari menu aktif dan semua bahan. */
export async function ambilBasisPengetahuan() {
  const [bahan, menus] = await Promise.all([ambilSemuaBahan(), ambilSemuaMenu({ hanyaAktif: true })]);
  return bangunBasisPengetahuan(bahan, menus);
}

type MenuDb = {
  id: number; nama: string; deskripsi: string | null; waktuMasak: number; minyakGram: number; langkah: string; ikon: string; gambar: string | null;
  sumberResep: string | null; aktif: boolean;
  bahan: { bahanId: number; jumlah: number; peran: string; bahan: BahanDb }[];
};

function keMenu(m: MenuDb): MenuRow {
  return {
    id: m.id,
    nama: m.nama,
    deskripsi: m.deskripsi,
    ikon: m.ikon,
    gambar: m.gambar,
    waktuMasak: m.waktuMasak,
    minyakGram: m.minyakGram,
    langkah: m.langkah.split("\n").map((s) => s.trim()).filter(Boolean),
    sumberResep: m.sumberResep,
    aktif: m.aktif,
    bahan: m.bahan.map((x) => ({
      ...keBahan(x.bahan),
      bahanId: x.bahanId,
      jumlah: x.jumlah,
      peran: x.peran === "pelengkap" ? "pelengkap" : "utama",
    })),
  };
}

/**
 * Pemeriksaan data: bahan yang belum punya data gizi (energi 0).
 * Biasanya terjadi jika database versi lama di-update dengan `db:push` tanpa `db:seed`,
 * sehingga kolom gizi baru terisi nilai default 0 dan semua menu terbaca 0 kkal.
 */
export async function cekDataGizi() {
  const bahan = await ambilSemuaBahan();
  const kosong = bahan.filter((b) => !(b.gizi.energi > 0) || !(b.gramPerSatuan > 0));
  return { kosong: kosong.map((b) => b.nama), total: bahan.length };
}
