import type { JenisIlustrasi } from "@/lib/engine/olahraga";

// Ilustrasi gerakan olahraga berupa figur garis sederhana (SVG), supaya seragam dengan tema
// dan tidak bergantung pada foto. Ganti dengan foto/GIF milik kelompok jika ingin.

const GAMBAR: Record<JenisIlustrasi, React.ReactNode> = {
  pushup: (
    <>
      <circle cx="15" cy="24" r="4.5" />
      <path d="M20 27L68 46M24 29V49M68 46L73 49" />
    </>
  ),
  squat: (
    <>
      <circle cx="36" cy="10" r="4.5" />
      <path d="M36 15L31 31L47 33L45 49M34 20L54 22" />
    </>
  ),
  plank: (
    <>
      <circle cx="15" cy="30" r="4.5" />
      <path d="M20 33L68 46M22 36V48H33" />
    </>
  ),
  bridge: (
    <>
      <circle cx="12" cy="45" r="4.5" />
      <path d="M17 46L40 34L54 34L58 49M20 47H32" />
    </>
  ),
  lunge: (
    <>
      <circle cx="40" cy="8" r="4.5" />
      <path d="M40 13V30L54 32V49M40 30L30 40L19 48M40 17L46 26" />
    </>
  ),
  dips: (
    <>
      <path d="M50 26H72M54 26V49M70 26V49" className="alat" />
      <circle cx="40" cy="16" r="4.5" />
      <path d="M40 21L42 36M41 24L52 26M42 36H24L22 49" />
    </>
  ),
  curl: (
    <>
      <circle cx="36" cy="8" r="4.5" />
      <path d="M36 13V32L30 49M36 32L42 49M36 18L44 26V17" />
      <rect x="41" y="6" width="7" height="12" rx="2" className="isi" />
    </>
  ),
  jack: (
    <>
      <circle cx="40" cy="8" r="4.5" />
      <path d="M40 13V32L28 49M40 32L52 49M40 18L26 6M40 18L54 6" />
    </>
  ),
  jalan: (
    <>
      <circle cx="40" cy="8" r="4.5" />
      <path d="M40 13L38 31L28 48M38 31L48 40L50 49M39 18L30 26M39 18L48 25" />
    </>
  ),
  tangga: (
    <>
      <path d="M8 50H24V42H40V34H56V26H72" className="alat" />
      <circle cx="40" cy="6" r="4.5" />
      <path d="M40 11L39 26L34 34M39 26L47 26L48 34M39 15L32 21M39 15L46 21" />
    </>
  ),
  jogging: (
    <>
      <circle cx="42" cy="8" r="4.5" />
      <path d="M41 13L37 29L24 40M37 29L49 35L46 47M40 17L31 22L28 15M40 17L50 23L56 17" />
    </>
  ),
  tali: (
    <>
      <path d="M24 22C14 44 28 54 40 54C52 54 66 44 56 22" className="alat tipis" />
      <circle cx="40" cy="8" r="4.5" />
      <path d="M40 13V32L34 46M40 32L46 46M40 18L28 24M40 18L52 24" />
    </>
  ),
  ransel: (
    <>
      <rect x="22" y="16" width="9" height="13" rx="3" className="isi" />
      <circle cx="36" cy="10" r="4.5" />
      <path d="M36 15L31 31L47 33L45 49M34 20L54 22" />
    </>
  ),
};

const LANTAI = new Set<JenisIlustrasi>(["pushup", "squat", "plank", "bridge", "lunge", "dips", "curl", "jalan", "jogging", "ransel"]);

export function Ilustrasi({ jenis, label, className = "" }: { jenis: JenisIlustrasi; label?: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 80 56"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`ilustrasi ${className}`}
    >
      {LANTAI.has(jenis) && <path d="M4 50H76" className="lantai" />}
      {GAMBAR[jenis]}
    </svg>
  );
}
