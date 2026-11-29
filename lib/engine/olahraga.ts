// Data latihan dan penyusunan program olahraga mingguan (tahap setelah inferensi, bukan rule).
// Program dipilih dari konklusi forward chaining:
//   O1 program cutting, O2 program jaga berat, O3 program bulking (dari strategi D1–D3)
//   O4 level pemula, O5 level reguler (dari tingkat aktivitas L1–L3)
// Semua latihan bisa dilakukan di rumah tanpa alat atau dengan barang sehari-hari.
//
// Sumber:
// - WHO Guidelines on Physical Activity and Sedentary Behaviour (2020): dewasa 150–300 menit aktivitas aerobik
//   intensitas sedang per minggu (atau 75–150 menit intensitas berat) + latihan penguatan otot ≥ 2 hari per minggu.
//   Tidak ada lagi batas minimal 10 menit per sesi: gerak sebentar pun dihitung.
// - Perkiraan kalori: kkal = MET × 3,5 × BB(kg) / 200 × menit, nilai MET dari Compendium of Physical Activities
//   (Ainsworth dkk. 2011). Hasilnya perkiraan kasar.

export type JenisIlustrasi =
  | "pushup" | "squat" | "plank" | "bridge" | "lunge" | "dips" | "curl" | "jack" | "jalan" | "tangga" | "jogging" | "tali" | "ransel";

export type Gerakan = {
  id: string;
  nama: string;
  otot: string;
  ilustrasi: JenisIlustrasi;
  alat: string | null; // null = tanpa alat
  rep: string; // per set, versi reguler
  pemula: { nama: string; rep: string };
  langkah: string[];
  met: number;
};

export type Kardio = { id: string; nama: string; ilustrasi: JenisIlustrasi; met: number; contoh: string };

export const GERAKAN: Record<string, Gerakan> = {
  pushup: {
    id: "pushup", nama: "Push-up", otot: "Dada, lengan", ilustrasi: "pushup", alat: null, rep: "10", met: 3.8,
    pemula: { nama: "Push-up lutut", rep: "8" },
    langkah: ["Tangan di lantai selebar bahu, badan lurus dari kepala sampai kaki.", "Turunkan dada sampai hampir menyentuh lantai.", "Dorong lantai sampai lengan lurus kembali."],
  },
  squat: {
    id: "squat", nama: "Squat", otot: "Paha, bokong", ilustrasi: "squat", alat: null, rep: "15", met: 3.8,
    pemula: { nama: "Squat ke kursi", rep: "10" },
    langkah: ["Kaki selebar bahu, punggung tetap lurus.", "Turunkan pinggul seperti mau duduk di kursi.", "Tekan tumit, naik lagi ke posisi berdiri."],
  },
  plank: {
    id: "plank", nama: "Plank", otot: "Perut, punggung", ilustrasi: "plank", alat: null, rep: "30 dtk", met: 3.8,
    pemula: { nama: "Plank lutut", rep: "20 dtk" },
    langkah: ["Tumpukan badan pada siku dan ujung kaki.", "Kencangkan perut, badan lurus seperti papan.", "Tahan, napas tetap teratur."],
  },
  bridge: {
    id: "bridge", nama: "Glute bridge", otot: "Bokong, paha belakang", ilustrasi: "bridge", alat: null, rep: "15", met: 3.8,
    pemula: { nama: "Glute bridge", rep: "10" },
    langkah: ["Berbaring, lutut ditekuk, telapak kaki di lantai.", "Angkat pinggul sampai badan lurus dari bahu ke lutut.", "Tahan 1 detik, turunkan perlahan."],
  },
  lunge: {
    id: "lunge", nama: "Lunges", otot: "Kaki", ilustrasi: "lunge", alat: null, rep: "10/kaki", met: 3.8,
    pemula: { nama: "Lunges sambil berpegangan kursi", rep: "6/kaki" },
    langkah: ["Berdiri tegak, langkahkan satu kaki ke depan.", "Turunkan badan sampai kedua lutut membentuk sudut siku.", "Dorong kembali ke posisi awal, ganti kaki."],
  },
  dips: {
    id: "dips", nama: "Dips kursi", otot: "Lengan belakang", ilustrasi: "dips", alat: "Kursi", rep: "10", met: 3.8,
    pemula: { nama: "Dips kursi, lutut ditekuk", rep: "6" },
    langkah: ["Duduk di tepi kursi yang kokoh, tangan di samping pinggul.", "Geser pinggul ke depan, turunkan badan dengan menekuk siku.", "Dorong kembali sampai lengan lurus."],
  },
  curl: {
    id: "curl", nama: "Curl botol air", otot: "Lengan depan", ilustrasi: "curl", alat: "Botol air 1,5 L", rep: "12", met: 3.5,
    pemula: { nama: "Curl botol air 600 ml", rep: "10" },
    langkah: ["Pegang botol di kedua tangan, siku menempel di badan.", "Angkat botol ke arah bahu dengan menekuk siku.", "Turunkan perlahan sampai lengan lurus."],
  },
  jack: {
    id: "jack", nama: "Jumping jack", otot: "Seluruh badan", ilustrasi: "jack", alat: null, rep: "30 dtk", met: 8.0,
    pemula: { nama: "Step jack (tanpa lompat)", rep: "20 dtk" },
    langkah: ["Berdiri, tangan di samping badan.", "Lompat sambil membuka kaki dan mengangkat tangan ke atas.", "Lompat kembali ke posisi awal, ulangi dengan ritme stabil."],
  },
};

export const KARDIO: Record<string, Kardio> = {
  jalan: { id: "jalan", nama: "Jalan cepat", ilustrasi: "jalan", met: 4.3, contoh: "keliling komplek atau lapangan" },
  tangga: { id: "tangga", nama: "Naik-turun tangga", ilustrasi: "tangga", met: 4.0, contoh: "tangga rumah/kos atau step-up di anak tangga" },
  jogging: { id: "jogging", nama: "Jogging", ilustrasi: "jogging", met: 7.0, contoh: "lari pelan, masih bisa bicara" },
};

/** Barang sehari-hari untuk membuat latihan lebih berat. */
export const ALAT_RUMAH = [
  { nama: "Kursi", pakai: "Dips trisep, step-up, squat ke kursi", ilustrasi: "dips" as JenisIlustrasi },
  { nama: "Botol air 1,5 L", pakai: "Pengganti dumbel untuk curl lengan", ilustrasi: "curl" as JenisIlustrasi },
  { nama: "Tas ransel isi buku", pakai: "Tambah beban saat squat dan push-up", ilustrasi: "ransel" as JenisIlustrasi },
  { nama: "Tali skipping (±Rp15 ribu)", pakai: "Kardio intens 5 × 1 menit", ilustrasi: "tali" as JenisIlustrasi },
];

export const SESI: Record<"A" | "B", string[]> = {
  A: ["pushup", "squat", "plank", "bridge"],
  B: ["lunge", "dips", "curl", "jack"],
};

type Rencana = ({ k: string; m: number } | { o: "A" | "B" })[];
const HARI = [
  ["Sen", "Senin"], ["Sel", "Selasa"], ["Rab", "Rabu"], ["Kam", "Kamis"], ["Jum", "Jumat"], ["Sab", "Sabtu"], ["Min", "Minggu"],
] as const;

/** Jadwal mingguan versi reguler. Semua memenuhi WHO: kardio 150 menit + latihan otot ≥ 2 hari. */
const JADWAL: Record<"O1" | "O2" | "O3", Rencana[]> = {
  // cutting: kardio tersebar 4 hari + otot 2 hari supaya otot tidak ikut turun
  O1: [[{ k: "jalan", m: 35 }], [{ o: "A" }], [{ k: "tangga", m: 35 }], [{ k: "jalan", m: 35 }], [{ o: "B" }], [{ k: "jogging", m: 45 }], []],
  // jaga berat: pola dasar WHO
  O2: [[{ k: "jalan", m: 30 }], [{ o: "A" }], [{ k: "jalan", m: 40 }], [{ o: "B" }], [{ k: "tangga", m: 40 }], [{ k: "jogging", m: 40 }], []],
  // bulking: otot 4 hari, kardio ringan (jalan) supaya surplus kalori tidak habis
  O3: [[{ o: "A" }, { k: "jalan", m: 15 }], [{ k: "jalan", m: 45 }], [{ o: "B" }, { k: "jalan", m: 15 }], [], [{ o: "A" }, { k: "jalan", m: 15 }], [{ o: "B" }, { k: "jalan", m: 15 }], [{ k: "jalan", m: 45 }]],
};

const INFO_PROGRAM = {
  O1: { judul: "Kardio + latihan otot", tujuan: "Cutting", deskripsi: "Kardio membantu membakar kalori, latihan otot menjaga supaya yang turun lemak, bukan otot." },
  O2: { judul: "Pola dasar WHO", tujuan: "Jaga berat", deskripsi: "Kombinasi kardio dan latihan otot untuk menjaga kebugaran dan berat badan." },
  O3: { judul: "Fokus latihan otot", tujuan: "Bulking", deskripsi: "Latihan otot 4 hari supaya surplus kalori dipakai membentuk otot. Kardio cukup jalan kaki." },
} as const;

export type GerakanSesi = Gerakan & { namaTampil: string; set: number; repTampil: string; istirahat: number };
export type Kegiatan =
  | { jenis: "kardio"; id: string; nama: string; ilustrasi: JenisIlustrasi; menit: number; kkal: number; contoh: string }
  | { jenis: "otot"; sesi: "A" | "B"; nama: string; menit: number; kkal: number };
export type HariLatihan = { kode: string; nama: string; kegiatan: Kegiatan[] };

export type ProgramLatihan = {
  program: "O1" | "O2" | "O3";
  level: "O4" | "O5";
  tujuan: string;
  judul: string;
  deskripsi: string;
  targetKardio: number; // menit per minggu (WHO)
  menitKardio: number; // total kardio di jadwal
  hariOtot: number;
  jadwal: HariLatihan[];
  sesi: Record<"A" | "B", GerakanSesi[]>;
  catatan: string[];
};

const kkal = (met: number, bb: number, menit: number) => Math.round(((met * 3.5 * bb) / 200) * menit);
const bulat5 = (n: number) => Math.max(10, Math.round(n / 5) * 5);

export function susunProgram(program: "O1" | "O2" | "O3", level: "O4" | "O5", bb: number): ProgramLatihan {
  const pemula = level === "O4";
  const setDasar = program === "O3" ? 4 : 3;
  const set = pemula ? setDasar - 1 : setDasar;

  const sesi = Object.fromEntries(
    (["A", "B"] as const).map((s) => [
      s,
      SESI[s].map((id): GerakanSesi => {
        const g = GERAKAN[id];
        return { ...g, namaTampil: pemula ? g.pemula.nama : g.nama, set, repTampil: pemula ? g.pemula.rep : g.rep, istirahat: pemula ? 60 : 45 };
      }),
    ]),
  ) as Record<"A" | "B", GerakanSesi[]>;

  // durasi sesi otot: pemanasan 3 menit + tiap set ±45 detik kerja + istirahat
  const durasiSesi = (s: "A" | "B") => Math.round(3 + sesi[s].reduce((t, g) => t + (g.set * (45 + g.istirahat)) / 60, 0));

  const jadwal: HariLatihan[] = JADWAL[program].map((isi, i) => ({
    kode: HARI[i][0],
    nama: HARI[i][1],
    kegiatan: isi.map((x): Kegiatan => {
      if ("o" in x) {
        const menit = durasiSesi(x.o);
        return { jenis: "otot", sesi: x.o, nama: `Latihan otot ${x.o}`, menit, kkal: kkal(3.8, bb, menit) };
      }
      const k = KARDIO[x.k];
      const menit = pemula ? bulat5(x.m * 0.6) : x.m;
      return { jenis: "kardio", id: k.id, nama: k.nama, ilustrasi: k.ilustrasi, menit, kkal: kkal(k.met, bb, menit), contoh: k.contoh };
    }),
  }));

  const menitKardio = jadwal.flatMap((h) => h.kegiatan).filter((k) => k.jenis === "kardio").reduce((t, k) => t + k.menit, 0);
  const hariOtot = jadwal.filter((h) => h.kegiatan.some((k) => k.jenis === "otot")).length;

  const catatan = [
    ...(pemula
      ? [`Kamu mulai dari versi pemula (${menitKardio} menit kardio). Tambah ±5 menit per sesi tiap minggu sampai 150 menit.`]
      : []),
    ...(program === "O3" ? ["Kalau gerakan sudah terasa ringan, tambah beban pakai tas ransel isi buku atau tambah repetisi."] : []),
    "Mulai pelan kalau jarang olahraga. Berhenti kalau pusing atau nyeri dada, dan tanya dokter dulu kalau punya kondisi kesehatan tertentu.",
  ];

  return { program, level, ...INFO_PROGRAM[program], targetKardio: 150, menitKardio, hariOtot, jadwal, sesi, catatan };
}
