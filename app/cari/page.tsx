import { CariWizard } from "./CariWizard";
import { Navbar } from "@/components/Navbar";
import { bacaInputSebagian, bacaProfil } from "@/lib/query";

export const dynamic = "force-dynamic";
export const metadata = { title: "Hitung Porsi – Kepalin" };

export default async function CariPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const awal = bacaInputSebagian(sp);
  // langkah 2 hanya bisa dibuka langsung jika profil di URL sudah valid
  const langkah = bacaProfil(sp) && sp.langkah === "2" ? 2 : 1;

  return (
    <>
      <Navbar cta={false} />
      <CariWizard awal={awal} langkahAwal={langkah} />
    </>
  );
}
