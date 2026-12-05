// Data akun pengguna (hanya dipanggil di server, setelah sesi diperiksa).

import type { InputPengguna } from "./engine/konsultasi";
import { validasiInput } from "./query";

const db = async () => (await import("./prisma")).prisma;

export type RingkasKonsultasi = {
  strategi: string; imt: number; targetKalori: number; targetProtein: number; paket: string | null; paketLabel: string | null;
};

const bacaJson = <T,>(s: string): T | null => {
  try { return JSON.parse(s) as T; } catch { return null; }
};

/** Input konsultasi terakhir (profil tersimpan) untuk mengisi wizard otomatis. */
export async function profilTersimpan(uid: number): Promise<InputPengguna | null> {
  try {
    const k = await (await db()).konsultasi.findFirst({ where: { userId: uid }, orderBy: { tanggal: "desc" }, select: { input: true } });
    return k ? validasiInput(bacaJson(k.input)) : null;
  } catch {
    return null;
  }
}

export async function dataAkun(uid: number) {
  const prisma = await db();
  const [user, konsultasi, catatan] = await Promise.all([
    prisma.user.findUnique({ where: { id: uid }, select: { nama: true, email: true, dibuat: true } }),
    prisma.konsultasi.findMany({ where: { userId: uid }, orderBy: { tanggal: "desc" }, take: 20 }),
    prisma.catatanBb.findMany({ where: { userId: uid }, orderBy: { tanggal: "desc" }, take: 52 }),
  ]);
  return {
    user,
    riwayat: konsultasi
      .map((k) => ({ id: k.id, tanggal: k.tanggal, input: validasiInput(bacaJson(k.input)), hasil: bacaJson<RingkasKonsultasi>(k.hasil) }))
      .filter((k) => k.input && k.hasil) as { id: number; tanggal: Date; input: InputPengguna; hasil: RingkasKonsultasi }[],
    catatan: catatan.reverse().map((c) => ({ id: c.id, tanggal: c.tanggal.toISOString().slice(0, 10), berat: c.berat })),
  };
}
