"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Carrot, Cpu, GitBranch, LayoutDashboard, LogOut, UtensilsCrossed } from "lucide-react";
import { logout } from "@/app/admin/actions";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, tepat: true },
  { href: "/admin/menu", label: "Data Menu", icon: UtensilsCrossed },
  { href: "/admin/bahan", label: "Data Bahan", icon: Carrot },
  { href: "/admin/aturan", label: "Data Aturan", icon: GitBranch },
  { href: "/admin/simulasi", label: "Simulasi Inferensi", icon: Cpu },
];

export function NavAdmin() {
  const path = usePathname();
  return (
    <nav className="flex gap-1 md:flex-1 md:flex-col">
      {NAV.map(({ href, label, icon: Icon, tepat }) => {
        const aktif = tepat ? path === href : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm whitespace-nowrap transition ${aktif ? "bg-white/10 font-semibold text-white" : "text-white/60 hover:bg-white/5 hover:text-white"}`}
          >
            <Icon className={`size-[18px] ${aktif ? "text-brand-300" : ""}`} />
            {label}
          </Link>
        );
      })}
      <form action={logout} className="md:mt-auto md:pt-6">
        <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/60 hover:bg-white/5 hover:text-white">
          <LogOut className="size-[18px]" />
          <span className="hidden md:inline">Keluar</span>
        </button>
      </form>
    </nav>
  );
}
