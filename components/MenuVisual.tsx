/* eslint-disable @next/next/no-img-element */

// Gambar menu. Jika kolom "gambar" diisi (mis. /menu/nasi-telur-kecap.jpg di folder public),
// foto yang ditampilkan. Jika kosong, tampil ikon menu di atas latar warna.

const PALET = [
  ["#fff3d6", "#ffd98a"],
  ["#e5f4e8", "#b5dfbf"],
  ["#ffe6d9", "#ffbe9c"],
  ["#fdeaea", "#f7bdbd"],
  ["#eaf1fb", "#bcd3f2"],
  ["#f3ecfb", "#d6c4f1"],
];

export function MenuVisual({
  ikon, gambar, nama, id, ukuran = "md", className = "",
}: { ikon: string; gambar?: string | null; nama: string; id: number; ukuran?: "sm" | "md" | "lg" | "xl"; className?: string }) {
  const [a, b] = PALET[id % PALET.length];
  const teks = { sm: "text-2xl", md: "text-4xl", lg: "text-6xl", xl: "text-7xl sm:text-8xl" }[ukuran];

  if (gambar) {
    return <img src={gambar} alt={nama} className={`object-cover ${className}`} />;
  }
  return (
    <div
      role="img"
      aria-label={nama}
      className={`relative grid place-items-center overflow-hidden ${className}`}
      style={{ background: `radial-gradient(120% 90% at 30% 20%, ${a} 0%, ${b} 100%)` }}
    >
      <div className="absolute -right-4 -bottom-6 size-2/3 rounded-full bg-white/25" />
      <div className="absolute -top-6 -left-6 size-1/2 rounded-full bg-white/30" />
      <span className={`emoji relative drop-shadow-[0_6px_8px_rgba(0,0,0,0.18)] ${teks}`}>{ikon}</span>
    </div>
  );
}
