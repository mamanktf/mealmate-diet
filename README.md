# Kepalin

Sistem pakar **besar porsi tiap kali makan** untuk program **diet, jaga berat, dan bulking**, ditambah rekomendasi
olahraga dan login opsional. Metodenya **forward chaining** (algoritma Queue Q sesuai materi SBP Pertemuan 9).
Tugas mata kuliah Sistem Berbasis Pengetahuan, kelas S7G.

Pengguna mengisi profil (jenis kelamin, umur, berat, tinggi, aktivitas, program) dan kebiasaan (makan 3/4/5x sehari,
sudah rutin latihan beban atau belum). Sistem memberi:

- porsi nasi, lauk, sayur, minyak, dan buah tiap makan, dalam ukuran tangan, takaran rumahan, atau gram;
- jadwal makan;
- total harian dibanding target, dengan saran camilan atau protein;
- program olahraga mingguan.

Nama folder, package, dan database tetap `mealmate`. Yang berubah hanya nama di tampilan.

Stack: Next.js 15 (App Router) + TypeScript, Tailwind CSS 4, Prisma 6, MySQL/MariaDB, bcryptjs.

## Menjalankan

Butuh Node.js 20 atau lebih baru, dan MySQL (bisa dari XAMPP/Laragon).

```bash
npm install
copy .env.example .env      # lalu isi DATABASE_URL, ADMIN_PASSWORD, dan SESSION_SECRET
```

Nyalakan MySQL di XAMPP dan buat database kosong bernama `mealmate`. Lalu jalankan:

```bash
npm run setup       # = db:push (membuat/memperbarui 6 tabel) + db:seed (bahan & menu contoh, gizi TKPI)
npm run cek         # memeriksa .env, koneksi database, isi tabel, data gizi, tabel akun, SESSION_SECRET
npm run dev         # buka http://localhost:3000
```

- Halaman admin: `http://localhost:3000/admin` (password sesuai `ADMIN_PASSWORD`).
- Alternatif tanpa Prisma: impor `database/mealmate.sql` lewat phpMyAdmin. File ini dibuat ulang dengan `npm run sql`.

### Variabel `.env`

| Nama | Fungsi |
|---|---|
| `DATABASE_URL` | Koneksi MySQL. Kosong/dihapus = **mode demo** (data contoh, admin hanya baca, fitur akun nonaktif). |
| `ADMIN_PASSWORD` | Password halaman admin. |
| `SESSION_SECRET` | Kunci tanda tangan cookie login pengguna, **minimal 32 karakter acak**. Kosong = fitur akun nonaktif, hitung porsi tetap jalan. Buat dengan `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Jangan di-commit. |

### Login pengguna (opsional)

Tombol **Masuk** ada di header, dan tombol **Simpan rencanaku** ada di halaman hasil. Setelah masuk, pengguna bisa:

- menyimpan profil (wizard otomatis terisi);
- melihat riwayat konsultasi;
- mencatat berat badan mingguan, lengkap dengan grafiknya.

Keamanan:

- password di-hash bcrypt (cost 12);
- cookie `kepalin_sesi` httpOnly, sameSite=lax, dan secure di production;
- semua input divalidasi di server;
- 5x gagal login → tunggu 5 menit;
- pesan error tidak membocorkan apakah email terdaftar.

Dalam mode demo, halaman Masuk menjelaskan bahwa akun butuh database. Login admin terpisah dan tidak berubah.

### Sudah pernah menjalankan versi MealMate?

Jalankan `npm run setup` untuk menambah tabel `user`, `konsultasi`, dan `catatan_bb`. Seed mengisi ulang bahan dan menu
contoh, tetapi **tidak** menghapus akun.

### Masalah yang sering muncul

| Pesan / gejala | Penyebab & solusi |
|---|---|
| `Environment variable not found: DATABASE_URL` | File `.env` belum ada, bernama `.env.txt`, atau tersimpan UTF-16. Jalankan `copy .env.example .env`, lalu `npm run cek`. |
| `Can't reach database server` | MySQL di XAMPP belum di-Start. |
| `Unknown database 'mealmate'` | Buat database kosong `mealmate` di phpMyAdmin. |
| "Struktur tabel belum versi terbaru" | Jalankan `npm run setup`. |
| Halaman Masuk berkata fitur akun belum aktif | `SESSION_SECRET` kosong atau kurang dari 32 karakter. Isi di `.env`, lalu restart. |
| Banner kuning "Mode demo" di admin | `.env` tidak terbaca. Cek dengan `npm run cek`, lalu restart `npm run dev`. |

### Menguji mesin inferensi

```bash
npm run test:engine    # 33 pengujian: contoh slide, contoh penelusuran lengkap, skenario porsi, rencana, jadwal, olahraga
npm run audit:engine   # 162 kombinasi premis + 25.920 kombinasi input: Queue Q vs closure, tepat satu paket P, dll.
npm run build          # cek type & build
```

## Struktur folder

```
lib/engine/
  forward-chaining.ts    Algoritma forward chaining dengan antrian (Queue Q) sesuai materi Pertemuan 9
  basis-pengetahuan.ts   Kode fakta dan 49 rule IF–THEN (dengan kelompok, alasan, sumber)
  gizi.ts                IMT, BMR Mifflin-St Jeor × PAL, target kalori & protein, kelas target E1–E3
  porsi.ts               Konversi paket porsi ke tangan/rumahan/gram, jadwal makan, total vs target, saran
  camilan.ts             Daftar camilan per jenis (ringan/seimbang/padat)
  olahraga.ts            Gerakan latihan, jadwal mingguan sesuai WHO 2020
  sumber.ts              Daftar sumber pakar, jurnal, pedoman
  konsultasi.ts          Input → fakta → forward chaining → paket porsi, rencana, alasan, olahraga
lib/data.ts              Akses data (Prisma, atau data contoh di mode demo)
lib/query.ts             Input di URL (?jk=&umur=&bb=&tb=&akt=&program=&makan=&beban=) + validasi
lib/sesi.ts, batas-percobaan.ts, akun.ts   Login pengguna
prisma/schema.prisma     6 tabel: bahan, menu, menu_bahan, user, konsultasi, catatan_bb
prisma/data.ts           DATA CONTOH: bahan (gizi TKPI), menu (ide masakan)
database/mealmate.sql    Dump struktur + data contoh (npm run sql)
app/
  page.tsx               Beranda
  cari/                  Wizard: Profil → Kebiasaan
  hasil/                 Tab Porsi, Prinsip, Olahraga
  alasan/                Pilihan lauk & "Kenapa porsinya begini?"
  latihan/               Mode latihan (panduan gerakan + timer)
  sumber/                Sumber pakar, studi, pedoman, keterbatasan
  masuk/, akun/          Login opsional, profil, riwayat, grafik berat
  api/rekomendasi        POST input → hasil konsultasi (JSON)
  admin/                 Dashboard, data menu, data bahan, data aturan (kode, rule, tree), simulasi inferensi
docs/
  ringkasan-rule.md      Kode fakta, semua rule + sumber, contoh tabel No | Q | R | K
  perubahan.md           Daftar perubahan dari MealMate dan keputusan desain
```

Proses inferensi teknis (kode fakta, rule, tabel iterasi No | Q | R | K, tree) hanya tampil di halaman admin
(**Data Aturan** dan **Simulasi Inferensi**). Pengguna biasa melihat penjelasan dalam bahasa sehari-hari.

## Cara kerja singkat

1. **Perhitungan pendukung** (bukan rule):
   - IMT → kategori I1–I3;
   - BMR Mifflin-St Jeor × PAL → TDEE;
   - target kalori: defisit −500 kkal (minimal 1.200 P / 1.500 L), pemeliharaan, atau surplus ×1,1;
   - target protein;
   - kelas target E1 (< 1.800), E2 (1.800–2.500), E3 (> 2.500).
2. **Pengkodean fakta.**
   - Premis: G1–G3 (program), I1–I3 (IMT), L1–L3 (aktivitas), E1–E3 (kelas target), M1–M3 (makan 3/4/5x),
     X0–X1 (latihan beban).
   - Subgoal: Z1–Z2 (pengaman), D1–D3 (strategi), KB1–KB4 (karbo), PR1–PR2 (protein), SY1, BH1, LM1–LM2 (minyak),
     O1–O5 (olahraga), P1–P24 (paket porsi).
3. **Rule** (49), urut: Strategi R1–R7, Karbohidrat R8–R12, Protein R13–R16, Sayur & buah R17–R18, Minyak R19–R20,
   Olahraga R21–R25, Paket porsi R26–R49. Contoh:
   ```
   R1  = if G1 and (I2 or I3) then D1         diet + IMT normal/di atas → defisit
   R2  = if G1 and I1 then Z1                 diet saat kurus tidak disarankan (pengaman) → R3 → D2
   R8  = if D1 and E1 then KB1                nasi ½ kepalan
   R13 = if (D1 or D2 or D3) and (E1 or E2) and X0 then PR1
   R27 = if KB1 and PR1 and LM1 and M2 then P2
   ```
4. **Algoritma** (`lib/engine/forward-chaining.ts`): catat fakta user → rule yang premisnya memakai fakta masuk Queue Q →
   analisis rule pertama di Q; jika terpenuhi catat konklusi dan masukkan rule yang memakai konklusi itu ke Q →
   hapus rule dari Q → ulangi sampai Q kosong. Setiap input menghasilkan tepat satu paket P.
5. **Setelah inferensi:**
   - paket P diubah ke 3 satuan dan disusun jadwal makan (lauk & sayur bergiliran per hari Senin–Minggu, lauk bisa ditukar
     lewat `?hari=1..7&lauk=telur,,tempe`; hanya jenis lauk yang berubah, ukurannya tetap hasil inferensi);
   - total harian dibandingkan target, lalu ditambah camilan bila kurang > 10% dan saran protein bila kurang > 10%;
   - program olahraga disusun dari O.

Contoh penelusuran lengkap ada di [docs/ringkasan-rule.md](docs/ringkasan-rule.md).

## Sumber

Pakar:

- dr. Fiastuti Witjaksono, SpGK(K) (detikHealth);
- Ade Rai (binaraga.net, detikHealth);
- dr. Igus Ulfa Yaze, SpGK (detikHealth).

Studi dan pedoman:

- Helms 2014, Morton 2018, Jäger 2017, Gibson 2016 (keterbatasan metode tangan), Iraki 2019;
- Permenkes 41/2014, TKPI 2017, WHO 2020.

Daftar lengkap ada di halaman `/sumber` dan `lib/engine/sumber.ts`. Setiap rule menyimpan sumbernya.

## Catatan data

- Nilai gizi bahan dari **TKPI 2017**, kecuali dada ayam (USDA) dan mi instan (label kemasan).
- 1 kepalan nasi = 100 g = 175 kkal (Permenkes 41/2014).
- Ukuran tangan adalah perkiraan: tiap orang ukuran tangannya berbeda (lihat bagian Keterbatasan di `/sumber`).
- **Harga masih perkiraan.**
