# Perubahan MealMate → Kepalin

Branch `kepalin`, dibuat dari `main` (commit `76e6d45 MealMate`). Ada empat commit:

1. `kepalin: basis pengetahuan porsi + engine`
2. `kepalin: tampilan baru`
3. `kepalin: login opsional + riwayat` (kemudian dihapus, lihat bagian akhir)
4. `kepalin: dokumentasi`

Yang **tidak** berubah:
- nama folder, nama package (`mealmate`), dan nama database (`mealmate`);
- algoritma forward chaining Queue Q (`lib/engine/forward-chaining.ts`);
- rumus IMT, Mifflin-St Jeor, PAL, dan target kalori/protein di `lib/engine/gizi.ts`;
- mode demo tanpa `DATABASE_URL`;
- login admin yang lama.

## File baru

| File | Isi |
|---|---|
| `lib/engine/sumber.ts` | Daftar sumber (pakar, jurnal, pedoman, perhitungan) + placeholder video "Dunia Ade Rai" |
| `lib/engine/porsi.ts` | Konversi paket porsi ke 3 satuan (tangan/rumahan/gram), pilihan lauk, jadwal makan 3–5x, total vs target, saran camilan & protein |
| `components/IkonMakanan.tsx` | Ikon SVG makanan (ayam, telur, tempe, ikan, tahu, nasi, kentang, ubi, sayur, minyak, pisang, susu) |
| `components/IkonTangan.tsx` | Ikon SVG takaran tangan (kepalan, telapak, telapak terbuka, jempol) |
| `components/PiringAnimasi.tsx` | Piring beranimasi di beranda (mati otomatis jika `prefers-reduced-motion`) |
| `components/TombolAkun.tsx` | Tombol "Masuk" / nama pengguna di header |
| `app/hasil/PrinsipTab.tsx` | Tab Prinsip di halaman hasil |
| `app/alasan/page.tsx` | Halaman "Pilihan lauk & Kenapa ini?" |
| `app/masuk/page.tsx`, `app/masuk/FormMasuk.tsx` | Halaman masuk/daftar (dengan penjelasan saat mode demo) |
| `app/akun/page.tsx`, `actions.ts`, `Formulir.tsx`, `GrafikBerat.tsx` | Halaman akun: grafik berat, catat berat mingguan, profil tersimpan, riwayat konsultasi |
| `lib/sesi.ts` | Cookie sesi bertanda tangan HMAC-SHA256 (`kepalin_sesi`, httpOnly, sameSite=lax, secure di production) |
| `lib/batas-percobaan.ts` | Pembatas percobaan login (5x gagal → tunggu 5 menit) |
| `lib/akun.ts` | Baca profil tersimpan & data akun |
| `scripts/buat-sql.ts` | `npm run sql`: membuat `database/mealmate.sql` |
| `database/mealmate.sql` | Struktur 6 tabel + data contoh, untuk impor lewat phpMyAdmin |
| `docs/ringkasan-rule.md` | Kode fakta, seluruh rule + sumber, contoh penelusuran lengkap |
| `docs/perubahan.md` | Dokumen ini |

## File diubah

| File | Perubahan |
|---|---|
| `lib/engine/basis-pengetahuan.ts` | Ditulis ulang: fakta G/I/L/E/M/X, subgoal Z/D/KB/PR/SY/BH/LM/O, paket P; 49 rule dengan kelompok, alasan, dan sumber; tree rule |
| `lib/engine/konsultasi.ts` | Input baru (profil + makan + beban) → fakta → forward chaining → paket, isi piring, rencana harian, alasan, olahraga |
| `lib/engine/gizi.ts` | Tambah `strategiPerhitungan` dan kelas target E1–E3; rumus lama tidak diubah |
| `lib/engine/camilan.ts` | Jenis camilan dipilih dari strategi (kode C dihapus) |
| `lib/engine/olahraga.ts` | Label "Cutting" → "Diet"; level O4/O5 dari fakta X |
| `lib/query.ts` | Parameter URL baru: `jk, umur, bb, tb, akt, program, makan, beban` + validasi |
| `lib/format.ts` | `PROGRAM_LABEL` |
| `lib/progres.ts` | Kunci localStorage `kepalin-latihan-` |
| `app/globals.css` | Warna Kepalin (#0f3d2a, #c8f169, #f7f5ee), `btn-lime`, animasi (ketuk logo, isi piring, asap, label porsi) |
| `app/layout.tsx`, `app/page.tsx` | Nama & metadata Kepalin, beranda baru |
| `app/cari/*` | Wizard 2 langkah (Profil → Kebiasaan), isi otomatis dari profil tersimpan |
| `app/hasil/*` | Tab Porsi / Prinsip / Olahraga, pilihan satuan Tangan/Rumahan/Gram, 4 kartu piring, jadwal per hari (Sen–Min) dengan tombol "Tukar lauk", total, tombol "Simpan rencanaku" |
| `app/sumber/page.tsx` | Sumber per kelompok, placeholder video, bagian Keterbatasan |
| `app/latihan/page.tsx` | Menyesuaikan input baru |
| `app/api/rekomendasi/route.ts` | Memakai `validasiInput` |
| `components/Logo.tsx`, `Navbar.tsx`, `Stepper.tsx` | Logo kepalan beranimasi, tombol akun, 3 langkah |
| `app/admin/**`, `components/admin/*` | Dashboard, Data Aturan (kolom sumber), Simulasi Inferensi (input baru), tree rule untuk konklusi dengan beberapa rule |
| `prisma/schema.prisma` | Tabel baru `user`, `konsultasi`, `catatan_bb` |
| `prisma/seed.ts` | Tidak menyentuh tabel akun |
| `scripts/test-engine.ts` | 33 pengujian (contoh slide, contoh penelusuran, skenario porsi, rencana, jadwal, olahraga) |
| `scripts/audit-engine.ts` | 162 kombinasi premis + 25.920 kombinasi input |
| `scripts/cek-data.ts` | Cek tabel akun dan `SESSION_SECRET` |
| `.env.example` | Tambah `SESSION_SECRET=""` (kosong) |
| `package.json` | Dependensi `bcryptjs`, script `sql` |
| `CLAUDE.md`, `README.md` | Disesuaikan dengan Kepalin |

## File dihapus

| File | Alasan |
|---|---|
| `app/menu/[id]/page.tsx`, `DetailTabs.tsx` | Detail menu tidak dipakai lagi; diganti halaman `/alasan` |
| `app/api/bahan/route.ts` | Tidak ada lagi langkah memilih bahan |

Tabel `menu`, `bahan`, `menu_bahan` dan halaman admin Data Menu/Data Bahan tetap ada. Data gizi bahan dipakai untuk
menghitung kalori porsi, dan menu menjadi ide masakan.

## Keputusan yang diambil sendiri

1. **Kelas target energi (E1–E3) sebagai fakta.** Target kalori dihitung sebelum inferensi. Strateginya memakai
   logika yang sama dengan R1–R7 (`strategiPerhitungan`). Audit memastikan hasilnya selalu sama dengan konklusi D.
2. **Hanya paket yang bisa tercapai yang dibuatkan rule.** Ada 24 paket (R26–R49), bukan 48. Kombinasi yang
   mustahil (mis. KB1 + LM2) tidak dibuat.
3. **PR2 dihitung 150 g** untuk kalori, tetapi ditampilkan "150–200 g / 1½–2 telapak".
4. **Nasi 1 kepalan = 100 g = 175 kkal** (1 penukar Permenkes 41/2014). ½ kepalan = ½ sendok nasi (centong). Awalnya ditulis dalam sdm (3 sdm), lalu diganti
   ke sendok nasi karena lebih lazim dipakai di rumah (1 centong ≈ 100 g nasi, perkiraan Halodoc).
5. **Kode camilan C1–C3 dihapus dari rule.** Jenis camilan dipilih setelah inferensi dari strategi D.
   Camilan hanya ditambahkan jika total kurang dari 90% target atau di bawah batas minimal kalori.
6. **Saran protein muncul jika protein < 90% target.** Batas ini sama dengan batas "sudah pas" pada bar total.
7. **Fakta L tetap dicatat** (dipakai menghitung TDEE), tetapi tidak menjadi premis rule.
8. **Ikon tahu ditambahkan** ke daftar lauk.
9. **Data akun:** kolom `input`/`hasil` di tabel `konsultasi` disimpan sebagai teks JSON (MySQL lama di XAMPP).
   Hasil dihitung ulang di server, bukan dipercaya dari browser.
10. **Pesan daftar dibuat umum** ("Pendaftaran tidak bisa diproses. Kalau sudah punya akun, silakan masuk.") supaya
    tidak membocorkan email yang sudah terdaftar. Saat login, pesan salah email dan salah password sama.
11. **Batas percobaan login disimpan di memori server.** Batas ini hilang saat server restart dan tidak berbagi
    antar-instance (mis. Vercel). Batas per IP membaca `X-Forwarded-For` yang bisa dipalsukan, tetapi batas per email
    tetap berlaku.
12. **Sesi tanpa tabel sesi:** token bertanda tangan HMAC, berlaku 30 hari. Fitur akun nonaktif jika
    `SESSION_SECRET` kosong atau kurang dari 32 karakter.
13. **Seed tidak menghapus akun.** `database/mealmate.sql` membuat tabel akun kosong.
14. **Cookie admin tetap memakai salt `mealmate:`** supaya login admin lama tidak berubah.
15. **File desain `docs/desain-kepalin` tidak ada di repo.** Tampilan disusun dari spesifikasi tertulis di tugas:
    warna, logo kepalan, piring beranimasi, wizard 2 langkah, dan tab hasil.

## Tambahan setelah dokumentasi

- **Jadwal per hari & tukar lauk.** Giliran lauk dan sayur bergeser satu langkah per hari. Bawaannya hari ini (WIB),
  dan hari lain bisa dipilih lewat `?hari=1..7`. Lauk tiap waktu makan bisa ditukar lewat `?lauk=` (id dipisah koma,
  kosong = bawaan). Total, camilan, dan saran dihitung ulang di server dengan fungsi yang sama.
  Yang berubah hanya jenis lauk; ukuran (PR1/PR2), fakta, iterasi Queue Q, dan paket P tidak berubah (tes J1–J5).
- **Porsi tambahan setelah camilan.** Paket porsi hasil rule berukuran tetap (tangan), sedangkan target kalori
  dihitung per orang, sehingga sebelumnya 46–71% kombinasi input berakhir kurang > 10% dari target. Sekarang, jika
  setelah camilan total masih kurang, ditambahkan +½ kepalan nasi (atau +½ porsi lauk jika protein juga kurang)
  bergiliran mulai makan siang, maksimal +2 kepalan nasi dan +1 porsi lauk per makan. Hasilnya, kasus kurang tinggal
  0–12%, semuanya target sangat tinggi (±2.900–4.000 kkal) dengan makan 3x; untuk itu aplikasi menyarankan makan
  4x/5x. Rule, fakta, tabel Q, dan paket P tidak berubah (tes G7–G8).
- **Pengurangan nasi bila total berlebih.** Kebalikan dari porsi tambahan: jika total > 110% target, nasi dikurangi
  ½ kepalan bergiliran mulai makan malam (maks. −1 kepalan per makan, nasi tersisa minimal ½ kepalan, total tidak
  turun di bawah 90% target/batas minimal). Kasus "lebih" pada bulking nasi 1½ kepalan turun dari 39% ke 1,5%, dan
  pada bulking nasi 2 kepalan dari 18% ke 0%. Sisa kasus lebih (paling banyak diet nasi ½ kepalan, 6,8%) terjadi
  karena nasi sudah minimal ½ kepalan; kelebihannya dari lauk/minyak, jadi saran yang muncul adalah memilih lauk
  rendah lemak dan mengurangi minyak (tes G9, audit memeriksa total = dasar + camilan + tambahan − pengurangan).
- **Data bahan diperkaya (22 → 45 bahan).** Semua angka gizi baru diambil dari PDF TKPI 2017 Kemenkes (repository.kemkes.go.id/book/777)
  dan dicek dengan baris kontrol (Nasi AP001, Telur HR002, Tempe CP077 cocok dengan data lama). Tambahan:
  karbo nasi merah AP005, ubi jalar BR028, singkong BR017, jagung rebus AP012, bihun AP006; lauk ikan tongkol GR070,
  bandeng GR007, patin GR053, udang galah GR082, daging sapi kurus FR025; sayur buncis DR013, kacang panjang DR097,
  labu siam DR123, terong DR154, taoge DR148, daun singkong DR071; buah pepaya ER073, jeruk manis ER039, apel ER004,
  semangka ER105, melon ER067, mangga harumanis ER058, jambu biji ER031. Lele, nila, brokoli, havermout tidak ada di
  TKPI 2017, dan nilai roti putih/mi kering tidak terbaca jelas di PDF, jadi tidak dipakai.
  Di aplikasi: karbo bisa ditukar per waktu makan (berat setara 175 kkal per kepalan), 10 lauk, 11 sayur, 8 buah
  bergiliran per hari, ikon SVG baru. Takaran rumahan pengganti nasi (kentang 105 g, ubi 135 g, singkong 80 g per
  satuan) adalah perkiraan; yang tidak punya satuan lazim (jagung, bihun) disebut beratnya. Rule tidak berubah (tes J6–J8).
- **Fitur akun dihapus** (keputusan kelompok): tidak menambah nilai pada proses inferensi yang dinilai, tidak bisa
  dipakai di versi Vercel (mode demo), dan menambah setup (`SESSION_SECRET`, tabel baru) serta pertanyaan keamanan.
  Dihapus: `app/masuk`, `app/akun`, `lib/sesi.ts`, `lib/batas-percobaan.ts`, `lib/akun.ts`, `components/TombolAkun.tsx`,
  tombol "Simpan rencanaku", tabel `user`/`konsultasi`/`catatan_bb`, `SESSION_SECRET`, dependensi `bcryptjs`.
  Keputusan 9–13 di atas tidak berlaku lagi. Kode lengkapnya tetap ada di commit `1b9a236`.
- **Porsi tambahan & pengurangan mengejar target.** Sebelumnya tambahan berhenti begitu total ≥ 90% target, sehingga
  median total hanya 92% (surplus bulking hilang, jaga berat jadi defisit kecil). Sekarang (masih hanya jika selisih
  > 10%) tiap langkah ½ kepalan / ½ lauk diambil selama hasilnya lebih dekat ke target, tanpa turun di bawah batas aman.
  Hasil pada 25.920 kombinasi input: median 99% target untuk ketiga program; ±10% target 89–94%. Label "sudah pas"
  tetap ±10%. Tes G10.
- **Link sumber dicek ulang (Desember 2026).** 5 DOI jurnal (Helms, Morton, Jäger, Gibson, Iraki) cocok dengan
  data Crossref (judul, penulis, jurnal, volume, halaman). Link detikHealth sebelumnya tanpa judul artikel sehingga
  404; sekarang memakai URL lengkap. binaraga.net tidak bisa dibuka, jadi memakai arsip Wayback Machine
  (15 Maret 2026) yang isinya sudah dicek (½ kepal untuk turun berat, 1–2 kepal untuk menambah otot).

## Yang belum

- Link video kanal YouTube "Dunia Ade Rai" masih "[link video menyusul]".
- Harga bahan masih perkiraan.
- Dokumen konsep (.docx) belum disesuaikan dengan Kepalin.
