import Link from "next/link";

/** Kepalan tangan Kepalin (dipakai di logo). Animasi "ketuk" ada di globals.css (.logo-ketuk). */
export function Kepalan({ className = "size-8", latar = "#0f3d2a", isi = "#c8f169", animasi = true }: { className?: string; latar?: string; isi?: string; animasi?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="12" fill={latar} />
      <g className={animasi ? "logo-ketuk" : undefined}>
        {/* telapak */}
        <rect x="10" y="16.5" width="21.5" height="15.5" rx="6" fill={isi} />
        {/* empat jari terlipat */}
        {[10, 15.4, 20.8, 26.2].map((x) => (
          <rect key={x} x={x} y="9.5" width="5.4" height="12" rx="2.7" fill={isi} stroke={latar} strokeWidth="1.3" />
        ))}
        {/* jempol melintang */}
        <rect x="7.5" y="20" width="15" height="6" rx="3" fill={isi} stroke={latar} strokeWidth="1.4" />
      </g>
    </svg>
  );
}

/** Logo kepalan tangan + tulisan Kepalin. */
export function Logo({ href = "/", kecil = false, terang = false }: { href?: string; kecil?: boolean; terang?: boolean }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2" aria-label="Kepalin, ke beranda">
      <Kepalan className={kecil ? "size-8" : "size-9"} latar={terang ? "#c8f169" : "#0f3d2a"} isi={terang ? "#0f3d2a" : "#c8f169"} />
      <span className={`${kecil ? "text-[19px]" : "text-[22px]"} font-extrabold tracking-tight ${terang ? "text-white" : "text-hutan"}`}>
        Kepa<span className={terang ? "text-lime" : "text-brand-500"}>lin</span>
      </span>
    </Link>
  );
}
