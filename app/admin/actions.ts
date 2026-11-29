"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { COOKIE_ADMIN, tokenAdmin } from "@/lib/auth";
import { MODE_DEMO } from "@/lib/data";

// Prisma dimuat saat dibutuhkan saja, supaya mode demo (tanpa database) tetap berjalan
const db = async () => (await import("@/lib/prisma")).prisma;

export type StatusForm = { error?: string } | undefined;

const PESAN_DEMO = "Mode demo: data tidak bisa disimpan. Isi DATABASE_URL di file .env untuk memakai database.";

// ---------- Login ----------
export async function login(_: StatusForm, form: FormData): Promise<StatusForm> {
  const password = String(form.get("password") ?? "");
  if (password !== (process.env.ADMIN_PASSWORD || "admin123")) return { error: "Password salah." };

  (await cookies()).set(COOKIE_ADMIN, await tokenAdmin(), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 8,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(COOKIE_ADMIN);
  redirect("/admin/login");
}

// ---------- Menu ----------
type BahanInput = { bahanId: number; jumlah: number; peran: "utama" | "pelengkap" };

export async function simpanMenu(_: StatusForm, form: FormData): Promise<StatusForm> {
  if (MODE_DEMO) return { error: PESAN_DEMO };
  const prisma = await db();

  const id = Number(form.get("id")) || null;
  const nama = String(form.get("nama") ?? "").trim();
  const waktuMasak = Number(form.get("waktuMasak"));
  const langkah = String(form.get("langkah") ?? "").split("\n").map((s) => s.trim()).filter(Boolean).join("\n");
  const sumberResep = String(form.get("sumberResep") ?? "").trim() || null;
  const deskripsi = String(form.get("deskripsi") ?? "").trim() || null;
  const ikon = String(form.get("ikon") ?? "").trim() || "🍽️";
  const gambar = String(form.get("gambar") ?? "").trim() || null;
  const aktif = form.get("aktif") === "on";
  const minyakGram = Number(String(form.get("minyakGram") ?? "0").replace(",", "."));
  let bahan: BahanInput[] = [];
  try {
    bahan = JSON.parse(String(form.get("bahan") ?? "[]"));
  } catch {
    return { error: "Data bahan tidak valid." };
  }
  bahan = bahan.filter((b) => b.bahanId > 0);

  if (!nama) return { error: "Nama menu wajib diisi." };
  if (!Number.isInteger(waktuMasak) || waktuMasak <= 0 || waktuMasak > 60) return { error: "Waktu masak harus 1–60 menit (pilihan waktu terlama di aplikasi 60 menit)." };
  if (!bahan.some((b) => b.peran === "utama")) return { error: "Menu harus punya minimal satu bahan utama." };
  if (bahan.some((b) => !(b.jumlah > 0))) return { error: "Takaran setiap bahan harus lebih dari 0." };
  if (new Set(bahan.map((b) => b.bahanId)).size !== bahan.length) return { error: "Ada bahan yang dipilih lebih dari sekali." };
  if (!langkah) return { error: "Langkah memasak wajib diisi." };
  if (!Number.isFinite(minyakGram) || minyakGram < 0 || minyakGram > 50) return { error: "Minyak terserap harus 0–50 gram." };

  const data = { nama, deskripsi, ikon, gambar, waktuMasak, minyakGram, langkah, sumberResep, aktif };
  const relasi = bahan.map((b) => ({ bahanId: b.bahanId, jumlah: b.jumlah, peran: b.peran }));

  if (id) {
    await prisma.$transaction([
      prisma.menu.update({ where: { id }, data }),
      prisma.menuBahan.deleteMany({ where: { menuId: id } }),
      prisma.menuBahan.createMany({ data: relasi.map((r) => ({ ...r, menuId: id })) }),
    ]);
  } else {
    await prisma.menu.create({ data: { ...data, bahan: { create: relasi } } });
  }

  revalidatePath("/", "layout");
  redirect(`/admin/menu?pesan=${encodeURIComponent(id ? "Menu diperbarui. Rule menu otomatis ikut berubah." : "Menu ditambahkan. Rule baru otomatis dibuat.")}`);
}

export async function hapusMenu(form: FormData) {
  if (MODE_DEMO) redirect(`/admin/menu?error=${encodeURIComponent(PESAN_DEMO)}`);
  const prisma = await db();
  await prisma.menu.delete({ where: { id: Number(form.get("id")) } });
  revalidatePath("/", "layout");
  redirect(`/admin/menu?pesan=${encodeURIComponent("Menu dihapus.")}`);
}

// ---------- Bahan ----------
export async function simpanBahan(_: StatusForm, form: FormData): Promise<StatusForm> {
  if (MODE_DEMO) return { error: PESAN_DEMO };
  const prisma = await db();

  const id = Number(form.get("id")) || null;
  const nama = String(form.get("nama") ?? "").trim();
  const kategori = String(form.get("kategori") ?? "").trim();
  const satuan = String(form.get("satuan") ?? "").trim();
  const hargaSatuan = Number(String(form.get("hargaSatuan") ?? "").replace(/\D/g, ""));
  const kelasHarga = String(form.get("kelasHarga") ?? "");
  const ikon = String(form.get("ikon") ?? "").trim() || "🥣";
  const angka = (k: string) => Number(String(form.get(k) ?? "").replace(",", "."));
  const gramPerSatuan = angka("gramPerSatuan");
  const gizi = { energi: angka("energi"), protein: angka("protein"), lemak: angka("lemak"), karbo: angka("karbo") };
  const sumberGizi = String(form.get("sumberGizi") ?? "").trim().slice(0, 255) || null;

  if (!nama || !kategori || !satuan) return { error: "Nama, kategori, dan satuan wajib diisi." };
  if (!Number.isFinite(hargaSatuan) || hargaSatuan < 0) return { error: "Harga tidak valid." };
  if (!["murah", "sedang", "mahal"].includes(kelasHarga)) return { error: "Pilih kelas harga bahan." };
  if (!(gramPerSatuan > 0)) return { error: "Berat per satuan harus lebih dari 0 gram." };
  if (Object.values(gizi).some((v) => !Number.isFinite(v) || v < 0)) return { error: "Nilai gizi tidak valid (isi 0 jika tidak ada)." };
  if (gizi.energi > 900 || gizi.protein > 100 || gizi.lemak > 100 || gizi.karbo > 100) return { error: "Nilai gizi per 100 g terlalu besar. Periksa lagi dengan TKPI." };

  const kembar = await prisma.bahan.findFirst({ where: { nama, NOT: id ? { id } : undefined } });
  if (kembar) return { error: `Bahan "${nama}" sudah ada.` };

  const data = { nama, kategori, satuan, hargaSatuan, kelasHarga, ikon, gramPerSatuan, sumberGizi, ...gizi };
  if (id) await prisma.bahan.update({ where: { id }, data });
  else await prisma.bahan.create({ data });

  revalidatePath("/", "layout");
  redirect(`/admin/bahan?pesan=${encodeURIComponent(id ? "Bahan diperbarui." : "Bahan ditambahkan.")}`);
}

export async function hapusBahan(form: FormData) {
  if (MODE_DEMO) redirect(`/admin/bahan?error=${encodeURIComponent(PESAN_DEMO)}`);
  const prisma = await db();
  const id = Number(form.get("id"));
  const dipakai = await prisma.menuBahan.count({ where: { bahanId: id } });
  if (dipakai > 0) {
    redirect(`/admin/bahan?error=${encodeURIComponent(`Bahan masih dipakai di ${dipakai} menu. Hapus dari menu tersebut dulu.`)}`);
  }
  await prisma.bahan.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect(`/admin/bahan?pesan=${encodeURIComponent("Bahan dihapus.")}`);
}
