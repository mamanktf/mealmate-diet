// Sesi login pengguna (fitur akun opsional). Terpisah dari login admin (lib/auth.ts).
//
// Cookie berisi { uid, nama, exp } yang ditandatangani HMAC-SHA256 dengan SESSION_SECRET,
// sehingga tidak bisa dipalsukan dari browser. Cookie: httpOnly, sameSite=lax, secure di production.
// Tanpa DATABASE_URL (mode demo) atau tanpa SESSION_SECRET, fitur akun dimatikan dengan pesan yang jelas.

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { MODE_DEMO } from "./data";

export const COOKIE_SESI = "kepalin_sesi";
const UMUR_SESI = 60 * 60 * 24 * 30; // 30 hari

export type Sesi = { uid: number; nama: string; exp: number };

function rahasia(): string | null {
  const s = process.env.SESSION_SECRET ?? "";
  return s.length >= 32 ? s : null;
}

/** Status fitur akun: "aktif", atau alasan kenapa belum bisa dipakai. */
export function statusAkun(): "aktif" | "demo" | "tanpa-secret" {
  if (MODE_DEMO) return "demo";
  if (!rahasia()) return "tanpa-secret";
  return "aktif";
}

const b64 = (s: string) => Buffer.from(s).toString("base64url");
const tanda = (data: string, kunci: string) => createHmac("sha256", kunci).update(data).digest("base64url");

export function buatToken(uid: number, nama: string): string {
  const kunci = rahasia();
  if (!kunci) throw new Error("SESSION_SECRET belum diisi (minimal 32 karakter).");
  const data = b64(JSON.stringify({ uid, nama, exp: Math.floor(Date.now() / 1000) + UMUR_SESI } satisfies Sesi));
  return `${data}.${tanda(data, kunci)}`;
}

export function bacaToken(token: string | undefined): Sesi | null {
  const kunci = rahasia();
  if (!token || !kunci) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const harap = Buffer.from(tanda(data, kunci));
  const dapat = Buffer.from(sig);
  if (harap.length !== dapat.length || !timingSafeEqual(harap, dapat)) return null;
  try {
    const s = JSON.parse(Buffer.from(data, "base64url").toString()) as Sesi;
    if (!Number.isInteger(s.uid) || typeof s.nama !== "string" || s.exp < Date.now() / 1000) return null;
    return s;
  } catch {
    return null;
  }
}

/** Sesi pengguna yang sedang login, atau null. */
export async function ambilSesi(): Promise<Sesi | null> {
  if (statusAkun() !== "aktif") return null;
  return bacaToken((await cookies()).get(COOKIE_SESI)?.value);
}

export async function pasangSesi(uid: number, nama: string) {
  (await cookies()).set(COOKIE_SESI, buatToken(uid, nama), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: UMUR_SESI,
  });
}

export async function hapusSesi() {
  (await cookies()).delete(COOKIE_SESI);
}
