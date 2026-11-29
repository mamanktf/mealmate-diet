// Progres latihan mingguan, disimpan di browser pengguna (localStorage).
// Hanya kenyamanan per pengguna: bisa kosong (mode privat, data dihapus) dan aplikasi tetap berjalan.

export type Progres = Record<string, boolean>; // kode hari ("Sen") -> selesai

const HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export function kodeHariIni() {
  return HARI[new Date().getDay()];
}

/** Kunci per minggu (Senin sebagai awal minggu), supaya progres otomatis mulai dari nol tiap minggu. */
function kunciMinggu() {
  const d = new Date();
  const senin = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
  return `mealmate-latihan-${senin.getFullYear()}-${senin.getMonth() + 1}-${senin.getDate()}`;
}

export function bacaProgres(): Progres {
  try {
    return JSON.parse(localStorage.getItem(kunciMinggu()) ?? "{}");
  } catch {
    return {};
  }
}

export function simpanProgres(p: Progres) {
  try {
    localStorage.setItem(kunciMinggu(), JSON.stringify(p));
  } catch {
    // penyimpanan tidak tersedia: progres hanya bertahan selama halaman terbuka
  }
}
