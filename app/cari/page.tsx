import { CariWizard } from "./CariWizard";
import { Navbar } from "@/components/Navbar";
import { bacaInputSebagian, bacaProfil, INPUT_DEFAULT } from "@/lib/query";
import { ambilSesi } from "@/lib/sesi";
import { profilTersimpan } from "@/lib/akun";

export const dynamic = "force-dynamic";
export const metadata = { title: "Hitung Porsi – Kepalin" };

export default async function CariPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  // pengguna yang sudah masuk: wizard terisi otomatis dari profil tersimpan (konsultasi terakhir)
  const sesi = await ambilSesi();
  const dasar = (sesi && (await profilTersimpan(sesi.uid))) || INPUT_DEFAULT;
  const awal = bacaInputSebagian(sp, dasar);
  // langkah 2 hanya bisa dibuka langsung jika profil di URL sudah valid
  const langkah = bacaProfil(sp) && sp.langkah === "2" ? 2 : 1;

  return (
    <>
      <Navbar cta={false} />
      <CariWizard awal={awal} langkahAwal={langkah} />
    </>
  );
}
