// Pembatas percobaan login: 5 kali gagal → harus menunggu 5 menit.
// Disimpan di memori server (cukup untuk satu server / tugas kuliah). Jika server di-restart, hitungan mulai dari nol.
// Kunci per email (melindungi akun dari tebak password) dan per alamat IP (membatasi satu penyerang mencoba banyak email).

const MAKS_GAGAL = 5;
const JEDA_MS = 5 * 60 * 1000;

type Catatan = { gagal: number; kunciSampai: number; terakhir: number };
const peta = new Map<string, Catatan>();

function bersihkan(sekarang: number) {
  if (peta.size < 5000) return;
  for (const [k, v] of peta) if (sekarang - v.terakhir > JEDA_MS && v.kunciSampai < sekarang) peta.delete(k);
}

/** Sisa detik tunggu jika salah satu kunci sedang terkunci, atau 0. */
export function sisaTunggu(kunci: string[]): number {
  const sekarang = Date.now();
  const sisa = Math.max(0, ...kunci.map((k) => (peta.get(k)?.kunciSampai ?? 0) - sekarang));
  return Math.ceil(sisa / 1000);
}

export function catatGagal(kunci: string[]) {
  const sekarang = Date.now();
  bersihkan(sekarang);
  for (const k of kunci) {
    const c = peta.get(k) ?? { gagal: 0, kunciSampai: 0, terakhir: 0 };
    // hitungan gagal lama (lebih dari 5 menit lalu) tidak dihitung lagi
    if (sekarang - c.terakhir > JEDA_MS) c.gagal = 0;
    c.gagal++;
    c.terakhir = sekarang;
    if (c.gagal >= MAKS_GAGAL) {
      c.kunciSampai = sekarang + JEDA_MS;
      c.gagal = 0;
    }
    peta.set(k, c);
  }
}

export function catatBerhasil(kunci: string[]) {
  for (const k of kunci) peta.delete(k);
}
