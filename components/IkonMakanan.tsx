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
  udang: (
    <g strokeLinecap="round">
      <path d="M36 14c-9-4-22 0-24 11-1.5 8 4.5 13.5 11 13 4-.3 6.5-3 5.5-6" fill="none" stroke="#f08a5d" strokeWidth="8" />
      <path d="M33 13.5c-3 3.5-3.5 8-1 11M24 13c-1.5 4.5-.5 9 2.5 12M17 17c.5 4.5 3 8 7 9.5" fill="none" stroke="#f6b393" strokeWidth="1.6" />
      <path d="M28.5 32.5 33 37l-6 .5" fill="#f08a5d" stroke="#e0703f" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="35" cy="13" r="1.6" fill="#5a2a14" />
      <path d="M37 12c3-3 5-3.5 7-3M37.5 14.5c3.5-1 5.5-.5 6.5.5" fill="none" stroke="#e0703f" strokeWidth="1.2" />
    </g>
  ),
  daging: (
    <g>
      <path d="M8 22c0-7 8-12 17-12s16 5 16 12c0 9-8 16-18 16S8 31 8 22Z" fill="#c4505a" />
      <path d="M8 22c0-7 8-12 17-12s16 5 16 12c0 9-8 16-18 16S8 31 8 22Z" fill="none" stroke="#f3d9cf" strokeWidth="2.4" />
      <path d="M15 21c4-4 12-5 17-1M18 28c4 2 9 2 12-1" fill="none" stroke="#e7a3a3" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="31" cy="25" r="3" fill="#f7ebe3" />
    </g>
  ),
  singkong: (
    <g>
      <path d="M8 30c6-10 18-17 31-18 2.5 0 3.5 2.5 2 4.5C33 26 21 33 11 35c-3 .5-4.5-2.5-3-5Z" fill="#8a5a3b" />
      <ellipse cx="40.5" cy="14.5" rx="2.8" ry="3.4" fill="#f6efe1" stroke="#8a5a3b" strokeWidth="1.2" transform="rotate(35 40.5 14.5)" />
      <path d="M13 31c6-3 14-8 21-14" fill="none" stroke="#a87455" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),
  jagung: (
    <g>
      <path d="M24 7c6 0 9 7 9 16s-3 17-9 17-9-8-9-17 3-16 9-16Z" fill="#f5c542" />
      {[13, 18, 23, 28, 33].map((y) => (
        <path key={y} d={`M17 ${y}h14`} stroke="#e0a91f" strokeWidth="1.2" />
      ))}
      <path d="M24 8v31" stroke="#e0a91f" strokeWidth="1.2" />
      <path d="M15 22c-6 4-7 12-4 19 4-3 8-7 11-13ZM33 22c6 4 7 12 4 19-4-3-8-7-11-13Z" fill="#6cb36c" />
    </g>
  ),
  bihun: (
    <g>
      <path d="M8 24h32c0 8-7 14-16 14S8 32 8 24Z" fill="#e9e3d2" stroke="#c9bfa6" strokeWidth="1.4" />
      <path d="M12 24c2-6 4-9 6-9s1 6 4 6 2-8 5-8 2 7 5 7 2-4 4-4" fill="none" stroke="#f4efe2" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 24c2-6 4-9 6-9s1 6 4 6 2-8 5-8 2 7 5 7 2-4 4-4" fill="none" stroke="#d8cfb7" strokeWidth="0.8" strokeLinecap="round" />
      <path d="M30 8l6 12M34 7l3 13" stroke="#8a6a3b" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  ),
  jeruk: (
    <g>
      <circle cx="24" cy="26" r="14" fill="#f39a2d" />
      <circle cx="19" cy="21" r="3.5" fill="#f7bb6a" opacity="0.7" />
      <path d="M24 12c1-3 3-4.5 6-4.5-.5 3-2.5 4.5-6 4.5Z" fill="#4caf63" />
      <path d="M24 12.5v-3" stroke="#7a5a1d" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),
  apel: (
    <g>
      <path d="M24 15c-4-3-14-3-14 9 0 9 6 16 10 16 2 0 3-1 4-1s2 1 4 1c4 0 10-7 10-16 0-12-10-12-14-9Z" fill="#d9463b" />
      <path d="M16 20c-1.5 2-2 4.5-1.5 7" fill="none" stroke="#ef8a80" strokeWidth="2" strokeLinecap="round" />
      <path d="M24 15c0-3 1-5.5 3-7" stroke="#7a5a1d" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M26 11c3-3 6-3 8-2-2 3-5 3.5-8 2Z" fill="#4caf63" />
    </g>
  ),
  semangka: (
    <g>
      <path d="M5 18h38c0 11-8.5 20-19 20S5 29 5 18Z" fill="#3e9a55" />
      <path d="M8 18h32c0 9-7 16.5-16 16.5S8 27 8 18Z" fill="#f05a5a" />
      <path d="M8 18h32" stroke="#ffd6d0" strokeWidth="1.4" />
      {[[16, 23], [24, 27], [32, 23], [20, 29], [28, 29]].map(([cx, cy]) => (
        <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx="1" ry="1.6" fill="#3a2a2a" />
      ))}
    </g>
  ),
  pepaya: (
    <g>
      <path d="M24 6c8 0 14 9 14 19s-6 16-14 16-14-6-14-16S16 6 24 6Z" fill="#7cb342" />
      <path d="M24 9c6.5 0 11 7.5 11 16s-4.5 13-11 13-11-4.5-11-13 4.5-16 11-16Z" fill="#f6893b" />
      <ellipse cx="24" cy="27" rx="5" ry="8" fill="#fbb57a" />
      {[[22, 23], [26, 23], [24, 27], [22, 31], [26, 31]].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.3" fill="#2b2b2b" />
      ))}
    </g>
  ),
  mangga: (
    <g>
      <path d="M12 26c0-10 8-17 17-15 8 2 11 10 8 18-3 7-11 11-18 9-5-1.5-7-6-7-12Z" fill="#f7b733" />
      <path d="M30 11c3 2 7 3 10 1.5-1.5 3.5-5 4.5-9 3" fill="#e9862c" />
      <path d="M17 22c1-4 4-7 8-8" fill="none" stroke="#fbd77d" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M29 11c1-2.5 3-4 5.5-4.5-.5 3-2.5 4.5-5.5 4.5Z" fill="#4caf63" />
    </g>
  ),
  melon: (
    <g>
      <circle cx="24" cy="25" r="15" fill="#c9df8a" />
      <path d="M13 17c6 3 16 3 22 0M10 25c8 3 20 3 28 0M13 33c6 3 16 3 22 0M24 10v30M17 11.5c-3 8-3 19 0 27M31 11.5c3 8 3 19 0 27" fill="none" stroke="#a9c46a" strokeWidth="1.2" />
    </g>
  ),
  jambu: (
    <g>
      <path d="M24 10c9 0 15 7 15 15s-6 15-15 15-15-6-15-15 6-15 15-15Z" fill="#9ccc65" />
      <path d="M24 16c6 0 10 4.5 10 9.5S30 35 24 35s-10-4-10-9.5S18 16 24 16Z" fill="#f48fb1" />
      {[[21, 23], [27, 23], [24, 27], [20, 30], [28, 30]].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1" fill="#fce4ec" />
      ))}
      <path d="M24 10V7" stroke="#7a5a1d" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),
};
