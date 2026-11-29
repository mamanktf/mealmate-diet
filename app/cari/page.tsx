import { CariWizard } from "./CariWizard";
import { Navbar } from "@/components/Navbar";
import { ambilSemuaBahan } from "@/lib/data";
import { bacaInputSebagian, bacaProfil } from "@/lib/query";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mulai Program – MealMate" };

export default async function CariPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const bahan = await ambilSemuaBahan();
  const awal = bacaInputSebagian(sp);
  const profilValid = !!bacaProfil(sp);
  const diminta = Number(sp.langkah);
  // langkah 2/3 hanya bisa dibuka langsung jika profil di URL sudah valid
  const langkah = profilValid && (diminta === 2 || (diminta === 3 && awal.bahanTersedia.length > 0)) ? (diminta as 2 | 3) : 1;

  return (
    <>
      <Navbar cta={false} />
      <CariWizard
        bahan={bahan.map((b) => ({ id: b.id, nama: b.nama, kategori: b.kategori, ikon: b.ikon }))}
        awal={awal}
        langkahAwal={langkah}
      />
    </>
  );
}
