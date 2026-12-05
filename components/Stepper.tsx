import { Check } from "lucide-react";

const LANGKAH = ["Profil", "Kebiasaan", "Porsimu"];

/** Indikator langkah wizard: Profil → Kebiasaan → Porsimu. */
export function Stepper({ aktif }: { aktif: 1 | 2 | 3 }) {
  return (
    <ol className="flex items-center">
      {LANGKAH.map((l, i) => {
        const n = i + 1;
        const selesai = n < aktif;
        const sekarang = n === aktif;
        return (
          <li key={l} className="flex flex-1 items-center last:flex-none">
            <div className="flex items-center gap-2">
              <span
                className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition ${
                  selesai ? "bg-hutan text-lime" : sekarang ? "bg-hutan text-white ring-4 ring-lime/60" : "bg-white text-muted ring-1 ring-line"
                }`}
              >
                {selesai ? <Check className="size-3.5" strokeWidth={3} /> : n}
              </span>
              <span className={`text-sm ${sekarang ? "font-semibold text-ink" : "hidden text-muted sm:inline"}`}>{l}</span>
            </div>
            {n < LANGKAH.length && <span className={`mx-2 h-0.5 flex-1 rounded-full sm:mx-3 ${selesai ? "bg-hutan" : "bg-line"}`} />}
          </li>
        );
      })}
    </ol>
  );
}
