export function rupiah(n: number) {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}

/** 0.5 -> "½", 1.5 -> "1½", 100 -> "100" */
export function jumlah(n: number) {
  const bulat = Math.floor(n);
  const sisa = n - bulat;
  if (Math.abs(sisa - 0.5) < 1e-9) return bulat === 0 ? "½" : `${bulat}½`;
  if (sisa === 0) return String(bulat);
  return n.toLocaleString("id-ID", { maximumFractionDigits: 2 });
}

/** Nama program & strategi dalam bahasa sehari-hari. */
export const PROGRAM_LABEL = {
  defisit: { judul: "Diet", strategi: "defisit kalori" },
  pemeliharaan: { judul: "Jaga berat", strategi: "kalori seimbang" },
  surplus: { judul: "Bulking", strategi: "surplus kalori" },
} as const;
