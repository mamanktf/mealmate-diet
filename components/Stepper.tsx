import { Check } from "lucide-react";

const LANGKAH = ["Profil", "Bahan", "Preferensi", "Hasil"];

/** Indikator langkah 1–4. */
export function Stepper({ aktif }: { aktif: 1 | 2 | 3 | 4 }) {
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
                  selesai ? "bg-brand-600 text-white" : sekarang ? "bg-brand-600 text-white ring-4 ring-brand-100" : "bg-white text-muted ring-1 ring-line"
                }`}
              >
                {selesai ? <Check className="size-3.5" strokeWidth={3} /> : n}
              </span>
              <span className={`hidden text-sm sm:inline ${sekarang ? "font-semibold text-ink" : "text-muted"}`}>{l}</span>
            </div>
            {n < LANGKAH.length && <span className={`mx-2 h-0.5 flex-1 rounded-full sm:mx-3 ${selesai ? "bg-brand-500" : "bg-line"}`} />}
          </li>
        );
      })}
    </ol>
  );
}
