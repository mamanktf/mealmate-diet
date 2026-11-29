# MealMate

Sistem pakar menu harian dan olahraga untuk **cutting, bulking, dan jaga berat**, memakai metode **forward chaining**
(algoritma Queue Q sesuai materi SBP Pertemuan 9). Tugas mata kuliah Sistem Berbasis Pengetahuan, kelas S7G.

Pengguna mengisi profil (jenis kelamin, umur, berat, tinggi, aktivitas, tujuan), bahan yang ada di rumah, budget, dan waktu masak.
Sistem memberi: target kalori & protein harian, rencana makan 3x sehari dari bahan tersebut, dan program olahraga mingguan
yang bisa dilakukan di rumah tanpa alat.

Stack: Next.js 15 (App Router) + TypeScript, Tailwind CSS 4, Prisma 6, MySQL/MariaDB.

## Menjalankan

Butuh Node.js 20 atau lebih baru, dan MySQL (bisa dari XAMPP/Laragon).

```bash
npm install
cp .env.example .env        # lalu sesuaikan DATABASE_URL dan ADMIN_PASSWORD
```

Nyalakan MySQL di XAMPP, buat database kosong bernama `mealmate` (lewat phpMyAdmin atau `CREATE DATABASE mealmate;`), lalu:

```bash
npm run setup       # = db:push (membuat/memperbarui tabel) + db:seed (mengisi 20 menu & 19 bahan contoh, termasuk gizi)
npm run cek         # memeriksa .env, koneksi database, isi tabel, dan data gizi
npm run dev         # buka http://localhost:3000
```

Halaman admin ada di `http://localhost:3000/admin` (password sesuai `ADMIN_PASSWORD`).

### Sudah pernah menjalankan versi sebelumnya?

Versi ini menambah kolom gizi di tabel `bahan` dan `minyak_gram` di tabel `menu`. **Wajib** jalankan `npm run setup`
(bukan hanya `db:push`), karena kolom baru di data lama terisi 0 sehingga semua menu terbaca 0 kkal dan rekomendasi kosong.
Seed mengosongkan tabel lalu mengisi ulang data contoh.

### Masalah yang sering muncul

| Pesan / gejala | Penyebab & solusi |
|---|---|
| `Environment variable not found: DATABASE_URL` | File `.env` belum ada, bernama `.env.txt`, atau tersimpan UTF-16. Jalankan `copy .env.example .env`, lalu `npm run cek`. |
| `Can't reach database server` | MySQL di XAMPP belum di-Start. |
| `Unknown database 'mealmate'` | Buat database kosong `mealmate` di phpMyAdmin. |
| Gizi menu 0 kkal / banner merah "belum punya data gizi" | `npm run setup` belum dijalankan setelah update. |
| Banner kuning "Mode demo" di admin | `.env` tidak terbaca oleh aplikasi; cek dengan `npm run cek` lalu restart `npm run dev`. |

### Mode demo tanpa database

Hapus baris `DATABASE_URL` di `.env` lalu jalankan `npm run dev`. Aplikasi memakai data contoh dari `prisma/data.ts`.
Halaman admin bisa dibuka, tetapi perubahan tidak bisa disimpan.

### Menguji mesin inferensi

```bash
npm run test:engine    # contoh slide (A2, A4, A5 → P2, P4) + skenario menu, gizi, dan olahraga
npm run audit:engine   # ±45.000 kombinasi input: hasil Queue Q dibandingkan dengan perhitungan biasa
```

## Struktur folder

```
lib/engine/
  forward-chaining.ts    Algoritma forward chaining dengan antrian (Queue Q) sesuai materi Pertemuan 9
  basis-pengetahuan.ts   Kode fakta dan pembuatan rule IF–THEN dari data
  gizi.ts                IMT, kebutuhan energi (Mifflin-St Jeor × PAL), target harian, gizi per porsi menu
  olahraga.ts            Gerakan latihan, jadwal mingguan sesuai WHO 2020, perkiraan kalori latihan
  konsultasi.ts          Input → fakta → forward chaining → rekomendasi, rencana makan, program olahraga
lib/data.ts       Akses data (Prisma, atau data contoh di mode demo)
lib/query.ts      Konversi & validasi input <-> URL
lib/progres.ts    Progres latihan mingguan (disimpan di browser)
prisma/
  schema.prisma   Skema database (3 tabel)
  data.ts         DATA CONTOH: bahan, harga, gizi, takaran, waktu, resep + sumber
  seed.ts         Mengisi database dari data.ts
app/
  page.tsx        Beranda
  cari/           Wizard: Profil → Bahan → Preferensi
  hasil/          Ringkasan gizi + tab Rencana, Menu, Belum cocok, Olahraga
  latihan/        Mode latihan (panduan gerakan per set + timer istirahat)
  menu/[id]/      Detail menu: gizi per porsi, resep, daftar belanja, "Kenapa ini?"
  sumber/         Daftar sumber rumus, pedoman, dan resep
  api/            /api/rekomendasi (POST) dan /api/bahan (GET)
  admin/          Login, dashboard, data menu, data bahan, data aturan (kode, rule, tree), simulasi inferensi
scripts/
  test-engine.ts  Pengujian skenario
  audit-engine.ts Audit menyeluruh semua kombinasi input
```

Proses inferensi teknis (kode fakta, rule, tabel iterasi No | Q | R | K, tree) hanya tampil di halaman admin
(**Data Aturan** dan **Simulasi Inferensi**). Pengguna biasa melihat penjelasan dalam bahasa sehari-hari.

## Cara kerja singkat

1. **Pengkodean fakta.**
   Premis dari user: G1–G3 (tujuan), I1–I3 (kategori IMT, dihitung dari BB & TB), L1–L3 (aktivitas),
   A1..An (bahan tersedia), B1 (boleh belanja), B2–B4 (budget), W1–W4 (waktu).
   Subgoal: Z1–Z2 (rule pengaman), D1–D3 (strategi defisit/pemeliharaan/surplus), H1–H3 (kelas energi menu yang sesuai,
   < 300 / 300–450 / > 450 kkal per piring), O1–O5 (program & level olahraga), C1–C3 (jenis camilan), S1–S3, T1–T4, K1..Kn, dan P1..Pm (menu).
2. **Rule** (60 rule dengan data contoh; rule bahan dan menu dibuat otomatis dari data), contoh:
   ```
   R1  = if G1 and (I2 or I3) then D1        cutting + IMT normal/di atas → defisit
   R2  = if G1 and I1 then Z1                cutting saat kurus tidak disarankan (pengaman)
   R5  = if G2 or Z1 or Z2 then D2           → pemeliharaan
   R9  = if D1 then O1                       → program kardio + latihan otot
   R12 = if L1 then O4                       → level pemula
   R16 = if D3 then C3                       → camilan padat energi untuk bulking
   R46 = if (A1 or A4 or A9) and K1 and K4 and K9 and T2 and H2 then P1
   ```
3. **Algoritma** (`lib/engine/forward-chaining.ts`): catat fakta user → rule yang premisnya memakai fakta masuk Queue Q →
   analisis rule pertama di Q; jika terpenuhi catat konklusi dan masukkan rule yang memakai konklusi itu ke Q → hapus rule dari Q →
   ulangi sampai Q kosong.
4. **Setelah inferensi** (bukan rule): menu P yang tercapai diurutkan (bahan milik user terbanyak, belanja tersedikit,
   kecocokan gizi, biaya, waktu). Menu yang total belanjanya melebihi budget dicoret. Lalu disusun rencana makan 3x sehari
   (porsi 1 / 1½ / 2, lauk bervariasi) ditambah camilan dari konklusi C sampai mendekati target. Program olahraga dari konklusi O.

## Catatan data

Nilai gizi bahan diambil dari **TKPI 2017** (kode TKPI tersimpan di kolom `sumber_gizi`), kecuali dada ayam (USDA) dan mi instan
(label kemasan). Porsi mengikuti Pedoman Gizi Seimbang (1 piring nasi = 100 g = 175 kkal). **Harga masih perkiraan**: ganti dengan
hasil survei, lalu jalankan ulang `npm run setup`, atau ubah lewat halaman admin.
Budget berlaku **per menu** (batas belanja untuk satu kali masak).
