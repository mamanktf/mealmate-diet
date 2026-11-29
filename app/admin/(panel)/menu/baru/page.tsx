import { MenuForm } from "@/components/admin/MenuForm";
import { JudulHalaman } from "@/components/admin/ui";
import { ambilSemuaBahan } from "@/lib/data";

export default async function MenuBaru() {
  const bahan = await ambilSemuaBahan();
  return (
    <>
      <JudulHalaman judul="Tambah menu" />
      <MenuForm daftarBahan={bahan} awal={{ nama: "", deskripsi: "", ikon: "🍽️", gambar: "", waktuMasak: "", minyakGram: 0, langkah: "", sumberResep: "", aktif: true, bahan: [] }} />
    </>
  );
}
