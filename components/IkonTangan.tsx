// Ikon takaran tangan: kepalan (karbohidrat & buah), telapak (lauk), telapak terbuka (sayur), ruas jempol (minyak).

export type JenisTangan = "kepalan" | "telapak" | "terbuka" | "jempol";

export const TANGAN_UNTUK: Record<string, JenisTangan> = { karbo: "kepalan", buah: "kepalan", protein: "telapak", sayur: "terbuka", minyak: "jempol" };

export function IkonTangan({ jenis, className = "size-10", warna = "#0f3d2a", isi = "#eef9d4" }: { jenis: JenisTangan; className?: string; warna?: string; isi?: string }) {
  const garis = { fill: isi, stroke: warna, strokeWidth: 2.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      {jenis === "kepalan" && (
        <g {...garis}>
          <rect x="12" y="20" width="25" height="18" rx="7" />
          {[12, 18.3, 24.6, 30.9].map((x) => <rect key={x} x={x} y="11" width="6.3" height="14" rx="3.1" />)}
          <rect x="9" y="24" width="17" height="7" rx="3.5" />
        </g>
      )}
      {jenis === "telapak" && (
        <g {...garis}>
          <path d="M14 14h20a4 4 0 0 1 4 4v14a10 10 0 0 1-10 10h-8a10 10 0 0 1-10-10V18a4 4 0 0 1 4-4Z" />
          <path d="M10 26c-3-1-5 1-4 4l3 5" fill="none" />
          <path d="M18 22c4 2 8 2 12 0" fill="none" strokeWidth="1.6" />
        </g>
      )}
      {jenis === "terbuka" && (
        <g {...garis}>
          <path d="M15 40c-3-3-5-7-5-11v-7a2.5 2.5 0 0 1 5 0v4V11a2.5 2.5 0 0 1 5 0v12V8.5a2.5 2.5 0 0 1 5 0V23V11a2.5 2.5 0 0 1 5 0v14V16a2.5 2.5 0 0 1 5 0v14c0 6-4 10-10 10Z" />
        </g>
      )}
      {jenis === "jempol" && (
        <g {...garis}>
          <path d="M20 42V22c0-3 1-6 2-9l1.5-5a3 3 0 0 1 5.8 1.5L28 18h8a4 4 0 0 1 4 4.5l-2 14A5 5 0 0 1 33 41Z" />
          <rect x="8" y="22" width="9" height="20" rx="2.5" />
          <path d="M22.5 13.5h6" fill="none" strokeWidth="1.6" />
        </g>
      )}
    </svg>
  );
}
