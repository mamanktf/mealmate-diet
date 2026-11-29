import { BahanForm } from "@/components/admin/BahanForm";
import { JudulHalaman } from "@/components/admin/ui";

export default function BahanBaru() {
  return (
    <>
      <JudulHalaman judul="Tambah bahan" />
      <BahanForm awal={{ nama: "", kategori: "", satuan: "", hargaSatuan: "", kelasHarga: "sedang", ikon: "🥣", gramPerSatuan: "", gizi: { energi: "", protein: "", lemak: "", karbo: "" } }} />
    </>
  );
}
