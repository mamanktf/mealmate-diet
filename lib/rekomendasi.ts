import { ambilBasisPengetahuan } from "./data";
import { konsultasi, type InputPengguna } from "./engine/konsultasi";

/** Bangun basis pengetahuan dari database lalu jalankan forward chaining. */
export async function cariRekomendasi(input: InputPengguna) {
  const bp = await ambilBasisPengetahuan();
  return { bp, hasil: konsultasi(bp, input) };
}
