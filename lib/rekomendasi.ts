import { ambilBasisPengetahuan } from "./data";
import { konsultasi, type InputPengguna } from "./engine/konsultasi";
import type { PilihanJadwal } from "./engine/porsi";

/** Bangun basis pengetahuan dari database lalu jalankan forward chaining. */
export async function cariRekomendasi(input: InputPengguna, pilih: PilihanJadwal = {}) {
  const bp = await ambilBasisPengetahuan();
  return { bp, hasil: konsultasi(bp, input, pilih) };
}
