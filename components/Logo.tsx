import Link from "next/link";

/** Logo topi koki + tulisan MealMate (seperti mockup). */
export function Logo({ href = "/", kecil = false, terang = false }: { href?: string; kecil?: boolean; terang?: boolean }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2">
      <svg viewBox="0 0 32 32" className={kecil ? "size-7" : "size-8"} aria-hidden>
        <path
          d="M9 25v-6.2A6 6 0 0 1 8.4 7.3a7.5 7.5 0 0 1 15.2 0A6 6 0 0 1 23 18.8V25Z"
          fill={terang ? "#d6eedd" : "#eef8f1"}
          stroke={terang ? "#7fc497" : "#237a49"}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M9 21.5h14M13 25v-3.5M19 25v-3.5" stroke={terang ? "#7fc497" : "#237a49"} strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <span className={`${kecil ? "text-[17px]" : "text-xl"} font-extrabold tracking-tight ${terang ? "text-white" : "text-ink"}`}>
        Meal<span className={terang ? "text-brand-300" : "text-brand-600"}>Mate</span>
      </span>
    </Link>
  );
}
