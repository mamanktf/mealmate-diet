// Ikon makanan berbentuk SVG datar (tanpa emoji) untuk kartu porsi, jadwal makan, dan piring di beranda.
// Bisa dipakai sendiri atau di dalam <svg> lain (beri x, y, ukuran).

import type { JenisIkon } from "@/lib/engine/porsi";

type Props = { jenis: JenisIkon; className?: string; x?: number; y?: number; ukuran?: number; label?: string };

export function IkonMakanan({ jenis, className, x, y, ukuran, label }: Props) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      x={x}
      y={y}
      width={ukuran}
      height={ukuran}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {GAMBAR[jenis]}
    </svg>
  );
}

const GAMBAR: Record<JenisIkon, React.ReactNode> = {
  ayam: (
    <g transform="rotate(-35 24 24)">
      <ellipse cx="24" cy="17" rx="11.5" ry="12.5" fill="#d9893b" />
      <ellipse cx="20.5" cy="13" rx="4" ry="5" fill="#eeb06a" opacity="0.8" />
      <rect x="21.4" y="27" width="5.2" height="10.5" rx="2.2" fill="#f4ead8" />
      <circle cx="21" cy="39.5" r="3.3" fill="#f4ead8" />
      <circle cx="27" cy="39.5" r="3.3" fill="#f4ead8" />
    </g>
  ),
  telur: (
    <g>
      <ellipse cx="24" cy="25" rx="13.5" ry="16" fill="#fffaf0" stroke="#e6d8b8" strokeWidth="1.6" />
      <circle cx="24" cy="28" r="7.5" fill="#f6b73c" />
      <circle cx="21.5" cy="25.5" r="2.2" fill="#fbd583" />
    </g>
  ),
  tempe: (
    <g>
      <rect x="6" y="14" width="36" height="21" rx="4.5" fill="#ecd39f" stroke="#c9a668" strokeWidth="1.6" />
      {[[12, 19], [19, 24], [27, 19], [34, 25], [14, 29], [24, 30], [31, 30], [37, 19], [22, 18]].map(([cx, cy]) => (
        <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx="2.2" ry="1.5" fill="#f8ecd0" />
      ))}
      {[[16, 23], [29, 24], [36, 29], [10, 25], [25, 25]].map(([cx, cy]) => (
        <circle key={`d${cx}-${cy}`} cx={cx} cy={cy} r="0.9" fill="#a37a3e" />
      ))}
    </g>
  ),
  ikan: (
    <g>
      <path d="M5 24c6-9 18-12 27-5.5L41 12v24l-9-6.5C23 36 11 33 5 24Z" fill="#7fa7c9" />
      <path d="M5 24c6 6 15 9 24 6" fill="none" stroke="#a8c6df" strokeWidth="2" strokeLinecap="round" />
      <circle cx="13.5" cy="21.5" r="2" fill="#1f3a52" />
      <path d="M20 17.5c2.2 4 2.2 9 0 13" fill="none" stroke="#5c88ad" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),
  tahu: (
    <g strokeLinejoin="round">
      <path d="M9 18 24 11.5 39 18v14l-15 6.5L9 32Z" fill="#fbf3dc" stroke="#ddc992" strokeWidth="1.6" />
      <path d="M9 18l15 6.5L39 18M24 24.5v14" fill="none" stroke="#ddc992" strokeWidth="1.6" />
      <path d="M9 18 24 11.5 39 18l-15 6.5Z" fill="#fffaea" />
    </g>
  ),
  nasi: (
    <g>
      <path d="M11 25c0-8 6-13 13-13s13 5 13 13Z" fill="#ffffff" stroke="#e4e4da" strokeWidth="1.4" />
      {[[17, 19], [22, 16], [27, 18], [31, 22], [20, 22], [25, 21], [15, 23]].map(([cx, cy]) => (
        <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx="1.6" ry="0.9" fill="#ecebe1" transform={`rotate(-25 ${cx} ${cy})`} />
      ))}
      <path d="M5 25h38c0 9-8.5 15-19 15S5 34 5 25Z" fill="#2f8150" />
      <path d="M5 25h38" stroke="#1f6a40" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 31c3 3 7 4.5 12 4.5" fill="none" stroke="#7dba8b" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),
  kentang: (
    <g>
      <path d="M9 27c-1-9 6-16 15-16.5 8.5-.5 15 5 15 12.5 0 8-7 14.5-16 14.5-8 0-13.5-3.5-14-10.5Z" fill="#d6a865" />
      <path d="M14 17c3-3 7-4.5 11-4.5" fill="none" stroke="#e6c58f" strokeWidth="2" strokeLinecap="round" />
      {[[17, 23], [28, 19], [31, 29], [21, 31]].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.3" fill="#a8783f" />
      ))}
    </g>
  ),
  ubi: (
    <g>
      <path d="M6 30c4-11 17-19 29-18 6 .5 7 5.5 2.5 10C29 30 18 36 10 34.5c-3.5-.7-5-2.3-4-4.5Z" fill="#b4566f" />
      <path d="M35 12.5c2.5-1.5 4.5-1 6 0" fill="none" stroke="#7d3a4c" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M12 29c6-1 13-5 18-10" fill="none" stroke="#d08299" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  ),
  sayur: (
    <g>
      <path d="M24 42V21" stroke="#3b7d47" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M24 24c-10-1.5-15-9-13-17 9 0 14.5 7 13 17Z" fill="#4caf63" />
      <path d="M24 24c10-1.5 15-9 13-17-9 0-14.5 7-13 17Z" fill="#3e9a55" />
      <path d="M24 30c-7 0-12-4-13-10 6-.5 11 2.5 13 10ZM24 30c7 0 12-4 13-10-6-.5-11 2.5-13 10Z" fill="#6cc27e" />
      <path d="M24 22c-1.5-6-1-11 0-15 1 4 1.5 9 0 15Z" fill="#8fd49c" />
    </g>
  ),
  minyak: (
    <g>
      <path d="M24 5c6.5 9 11.5 15.5 11.5 23a11.5 11.5 0 0 1-23 0C12.5 20.5 17.5 14 24 5Z" fill="#f2c94c" />
      <path d="M24 5c6.5 9 11.5 15.5 11.5 23a11.5 11.5 0 0 1-23 0C12.5 20.5 17.5 14 24 5Z" fill="none" stroke="#d9a925" strokeWidth="1.4" />
      <path d="M18.5 29a6 6 0 0 0 4.5 5.5" fill="none" stroke="#fff3c4" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  ),
  pisang: (
    <g>
      <path d="M8 13c1.5 15 12 25.5 28.5 25.5 3 0 4-2.2 1.7-3.2C25.5 33 17.5 25 14 12.5c-.7-2.6-6.3-2.6-6 .5Z" fill="#f5d34a" stroke="#d9b22e" strokeWidth="1.4" />
      <path d="M11 15c2.5 10 9 17 18 20" fill="none" stroke="#fae58c" strokeWidth="2" strokeLinecap="round" />
      <path d="M7.5 12.5 9 9.5l2.5 1.2" fill="none" stroke="#7a5a1d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  susu: (
    <g>
      <path d="M14 9h20l-2.3 31H16.3Z" fill="#ffffff" stroke="#c9d3d6" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M15.2 18h17.6l-1.6 21h-14.4Z" fill="#eef3f6" />
      <path d="M15.2 18c3 1.5 5.5 1.5 8.8 0s5.8-1.5 8.8 0" fill="none" stroke="#d5dee2" strokeWidth="1.4" />
    </g>
  ),
};
