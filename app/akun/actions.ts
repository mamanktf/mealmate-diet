"use server";

// Aksi fitur akun (opsional). Semua input divalidasi ulang di server.

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ambilSesi, hapusSesi, pasangSesi, statusAkun } from "@/lib/sesi";
import { catatBerhasil, catatGagal, sisaTunggu } from "@/lib/batas-percobaan";
import { cariRekomendasi } from "@/lib/rekomendasi";
import { BATAS, bacaInput, keQuery } from "@/lib/query";

const db = async () => (await import("@/lib/prisma")).prisma;

export type StatusAkun = { error?: string; pesan?: string } | undefined;

const POLA_EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
// Hash palsu untuk menyamakan waktu proses saat email tidak terdaftar (mencegah tebak email lewat waktu respons).
let hashPalsu: string | null = null;
const HASH_PALSU = () => (hashPalsu ??= bcrypt.hashSync("bukan-password-siapa-pun", 12));

function tidakAktif(): StatusAkun | null {
  const s = statusAkun();
  if (s === "demo") return { error: "Fitur akun butuh database. Versi ini berjalan dalam mode demo." };
  if (s === "tanpa-secret") return { error: "Fitur akun belum dikonfigurasi: isi SESSION_SECRET (minimal 32 karakter) di file .env." };
  return null;
}

/** Tujuan setelah login: hanya path di situs ini (mencegah open redirect). */
function tujuanAman(x: FormDataEntryValue | null) {
  const s = String(x ?? "");
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : "/akun";
}

async function alamatIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "lokal").trim();
}

// ---------- Daftar ----------
export async function daftar(_: StatusAkun, form: FormData): Promise<StatusAkun> {
  const mati = tidakAktif();
  if (mati) return mati;
  const nama = String(form.get("nama") ?? "").trim().replace(/\s+/g, " ");
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (nama.length < 2 || nama.length > 60) return { error: "Nama 2–60 karakter." };
  if (email.length > 120 || !POLA_EMAIL.test(email)) return { error: "Format email tidak valid." };
  if (password.length < 8 || Buffer.byteLength(password) > 72) return { error: "Password minimal 8 karakter (maksimal 72)." };

  const kunciIp = [`daftar-ip:${await alamatIp()}`];
  const tunggu = sisaTunggu(kunciIp);
  if (tunggu > 0) return { error: `Terlalu banyak percobaan. Coba lagi dalam ${Math.ceil(tunggu / 60)} menit.` };

  const prisma = await db();
  let user;
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    user = await prisma.user.create({ data: { nama, email, passwordHash } });
  } catch {
    // Email sudah dipakai (atau gangguan database). Pesan dibuat umum supaya tidak memastikan email terdaftar.
    catatGagal(kunciIp);
    return { error: "Pendaftaran tidak bisa diproses. Kalau sudah punya akun, silakan masuk." };
  }
  await pasangSesi(user.id, user.nama);
  redirect(tujuanAman(form.get("lanjut")));
}

// ---------- Masuk ----------
export async function masuk(_: StatusAkun, form: FormData): Promise<StatusAkun> {
  const mati = tidakAktif();
  if (mati) return mati;
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 120);
  const password = String(form.get("password") ?? "").slice(0, 200);
  const kunci = [`masuk-email:${email}`, `masuk-ip:${await alamatIp()}`];

  const tunggu = sisaTunggu(kunci);
  if (tunggu > 0) return { error: `Terlalu banyak percobaan gagal. Coba lagi dalam ${Math.ceil(tunggu / 60)} menit.` };

  let user: { id: number; nama: string; passwordHash: string } | null = null;
  try {
    user = await (await db()).user.findUnique({ where: { email }, select: { id: true, nama: true, passwordHash: true } });
  } catch {
    return { error: "Database tidak bisa dihubungi. Coba lagi nanti." };
  }
  const cocok = await bcrypt.compare(password, user?.passwordHash ?? HASH_PALSU());
  if (!user || !cocok) {
    catatGagal(kunci);
    return { error: "Email atau password salah." };
  }
  catatBerhasil(kunci);
  await pasangSesi(user.id, user.nama);
  redirect(tujuanAman(form.get("lanjut")));
}

export async function keluar() {
  await hapusSesi();
  redirect("/");
}

// ---------- Simpan konsultasi ----------
export async function simpanKonsultasi(_: StatusAkun, form: FormData): Promise<StatusAkun> {
  const mati = tidakAktif();
  if (mati) return mati;
  const q = String(form.get("q") ?? "").slice(0, 500);
  const input = bacaInput(Object.fromEntries(new URLSearchParams(q)));
  if (!input) return { error: "Data konsultasi tidak valid." };
  const sesi = await ambilSesi();
  if (!sesi) redirect(`/masuk?lanjut=${encodeURIComponent(`/hasil?${keQuery(input)}`)}`);

  // hasil dihitung ulang di server, bukan diambil dari browser
  const { bp, hasil } = await cariRekomendasi(input);
  const ringkas = {
    strategi: hasil.ringkasan.strategi,
    imt: hasil.ringkasan.imt,
    targetKalori: hasil.ringkasan.targetKalori,
    targetProtein: hasil.ringkasan.targetProtein,
    paket: hasil.paket?.kode ?? null,
    paketLabel: hasil.paket ? bp.label.get(hasil.paket.kode)?.replace("Paket porsi: ", "") : null,
  };
  try {
    const prisma = await db();
    await prisma.konsultasi.create({ data: { userId: sesi.uid, input: JSON.stringify(input), hasil: JSON.stringify(ringkas) } });
    // catat juga berat badan hari ini, supaya grafik progres langsung terisi
    const hariIni = new Date(new Date().toISOString().slice(0, 10));
    await prisma.catatanBb.upsert({
      where: { userId_tanggal: { userId: sesi.uid, tanggal: hariIni } },
      create: { userId: sesi.uid, tanggal: hariIni, berat: input.profil.bb },
      update: { berat: input.profil.bb },
    });
  } catch {
    return { error: "Gagal menyimpan. Coba masuk ulang." };
  }
  revalidatePath("/akun");
  return { pesan: "Tersimpan di akunmu." };
}

// ---------- Catatan berat badan ----------
export async function catatBerat(_: StatusAkun, form: FormData): Promise<StatusAkun> {
  const mati = tidakAktif();
  if (mati) return mati;
  const sesi = await ambilSesi();
  if (!sesi) redirect("/masuk?lanjut=/akun");
  const berat = Number(String(form.get("berat") ?? "").replace(",", "."));
  const tanggalTeks = String(form.get("tanggal") ?? "");
  if (!(berat >= BATAS.bb.min && berat <= BATAS.bb.maks)) return { error: `Berat ${BATAS.bb.min}–${BATAS.bb.maks} kg.` };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggalTeks)) return { error: "Tanggal tidak valid." };
  const tanggal = new Date(tanggalTeks);
  const besok = Date.now() + 24 * 3600 * 1000;
  if (Number.isNaN(tanggal.getTime()) || tanggal.getTime() > besok || tanggal.getFullYear() < 2000) return { error: "Tanggal tidak valid." };
  try {
    await (await db()).catatanBb.upsert({
      where: { userId_tanggal: { userId: sesi.uid, tanggal } },
      create: { userId: sesi.uid, tanggal, berat: Math.round(berat * 10) / 10 },
      update: { berat: Math.round(berat * 10) / 10 },
    });
  } catch {
    return { error: "Gagal menyimpan catatan." };
  }
  revalidatePath("/akun");
  return { pesan: "Catatan berat tersimpan." };
}

export async function hapusCatatan(form: FormData) {
  if (tidakAktif()) return;
  const sesi = await ambilSesi();
  if (!sesi) return;
  const id = Number(form.get("id"));
  if (!Number.isInteger(id)) return;
  // deleteMany dengan userId: pengguna hanya bisa menghapus catatannya sendiri
  await (await db()).catatanBb.deleteMany({ where: { id, userId: sesi.uid } });
  revalidatePath("/akun");
}

export async function hapusKonsultasi(form: FormData) {
  if (tidakAktif()) return;
  const sesi = await ambilSesi();
  if (!sesi) return;
  const id = Number(form.get("id"));
  if (!Number.isInteger(id)) return;
  await (await db()).konsultasi.deleteMany({ where: { id, userId: sesi.uid } });
  revalidatePath("/akun");
}
