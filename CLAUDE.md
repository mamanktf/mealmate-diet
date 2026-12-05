# Kepalin – konteks project untuk Claude

Sistem pakar besar porsi tiap kali makan (ukuran tangan / takaran rumahan / gram) untuk diet / jaga berat / bulking,
plus rekomendasi olahraga (tanpa akun pengguna). Tugas kelompok mata kuliah Sistem Berbasis Pengetahuan (kelas S7G).
Anggota: Fami (programmer/integrasi), Feby (UI/UX), Bagas (database).
Bahasa UI, komentar kode, dan nama variabel: Bahasa Indonesia.
Nama di tampilan "Kepalin". Folder, nama package, dan database TETAP `mealmate` (jangan di-rename).

## Stack
- Next.js 15 (App Router) + TypeScript, Tailwind CSS 4 (token warna di `app/globals.css`: hutan #0f3d2a, lime #c8f169, cream #f7f5ee;
  `@utility` untuk btn/card/field/tag), font Plus Jakarta Sans
- Prisma 6 + MySQL (XAMPP, database `mealmate`)
- Tanpa `DATABASE_URL` → mode demo (data dari `prisma/data.ts`, hanya baca). Versi Vercel memakai mode ini.

## Perintah
- `npm run dev` – jalankan aplikasi (http://localhost:3000, admin di /admin, password `ADMIN_PASSWORD` di .env)
- `npm run test:engine` – 40 pengujian (contoh slide, contoh penelusuran P/20/58/158/rendah/diet/4x/X0 → P2, skenario), wajib lulus setelah mengubah `lib/engine`
- `npm run audit:engine` – 162 kombinasi premis + 25.920 kombinasi input (Queue Q vs closure, tepat satu P, konsistensi strategi)
- `npm run build` – cek type & build
- `npm run setup` (= db:push + db:seed) – setelah mengubah `prisma/schema.prisma` atau `prisma/data.ts`
- `npm run sql` – buat ulang `database/mealmate.sql` (struktur + data contoh, untuk impor phpMyAdmin)
- `npm run cek` – periksa .env, koneksi database, isi tabel, data gizi

## Metode: forward chaining versi materi dosen (SBP Pertemuan 9)
Harus tetap mengikuti format slide dosen, karena yang dinilai "ketepatan proses algoritma":
0. Perhitungan pendukung sebelum inferensi (`lib/engine/gizi.ts`, rumus JANGAN diubah): IMT, BMR Mifflin-St Jeor × PAL = TDEE,
   target kalori (defisit −500 min 1.200 P / 1.500 L, pemeliharaan, surplus ×1,1), protein 1,8/1,4/1,8 g/kg.
   `strategiPerhitungan` meniru R1–R7 supaya kelas target E bisa jadi fakta (audit mengecek sama dengan konklusi D).
1. Pengkodean fakta. Premis: G1–G3 (program diet/jaga/bulking), I1–I3 (IMT, dihitung), L1–L3 (aktivitas; tidak dipakai rule),
   E1–E3 (target < 1.800 / 1.800–2.500 / > 2.500 kkal, dihitung), M1–M3 (makan 3/4/5x), X0–X1 (belum/rutin latihan beban).
   Subgoal: Z1–Z2 (pengaman), D1–D3 (defisit/pemeliharaan/surplus), KB1–KB4 (nasi ½/1/1½/2 kepalan), PR1–PR2 (lauk 1 / 1½–2 telapak),
   SY1 (sayur), BH1 (buah), LM1–LM2 (minyak 1/2 sdt), O1–O3 (program olahraga), O4–O5 (level), P1–P24 (paket porsi).
2. Urutan rule (49): Strategi R1–R7, Karbohidrat R8–R12, Protein R13–R16, Sayur & buah R17–R18, Minyak R19–R20,
   Olahraga R21–R25, Paket porsi R26–R49 (dibuat otomatis hanya untuk kombinasi KB×PR×LM yang tercapai, × M), contoh
   `R27 = if KB1 and PR1 and LM1 and M2 then P2`. Tiap rule punya kelompok, alasan (bahasa sehari-hari), dan sumber (`lib/engine/sumber.ts`).
   Daftar lengkap + contoh tabel No|Q|R|K: `docs/ringkasan-rule.md`.
3. Algoritma antrian di `lib/engine/forward-chaining.ts` (JANGAN diubah): catat fakta user → rule yang premisnya memakai fakta masuk Queue Q
   → analisis rule pertama; jika terpenuhi catat konklusi dan masukkan rule yang memakai konklusi itu ke Q (jika belum ada) → hapus rule
   dari Q → sampai Q kosong. Setiap input menghasilkan tepat satu P.
4. Setelah inferensi (bukan rule, `lib/engine/porsi.ts`): konversi paket ke 3 satuan, isi piring (4 kartu), jadwal makan 3–5x
   (giliran lauk/sayur per hari, tukar lauk lewat `?hari=&lauk=`; tidak mengubah fakta/iterasi, dicek tes J1–J5),
   total vs target + camilan (jenis dari strategi, `camilan.ts`) bila kurang > 10%, lalu porsi tambahan (+½ kepalan nasi / +½ lauk,
   maks. +2 kepalan & +1 lauk per makan, mulai makan siang) bila kurang > 10%, atau pengurangan nasi −½ kepalan
   (mulai makan malam, maks. −1 kepalan, sisa ≥ ½ kepalan) bila > 110% target; keduanya berhenti saat total paling dekat ke target (≥ 90%); porsi dasar KB/PR tidak berubah.
   Saran protein bila < 90%, program olahraga (`olahraga.ts`).
Jangan ganti engine ke pendekatan lain (filter biasa, skor, dsb.) tanpa diminta.

## Struktur penting
- `lib/engine/konsultasi.ts` – input {profil, makan, beban} → fakta → forward chaining → ringkasan, paket, piring, rencana, alasan, olahraga
- `lib/data.ts` – akses data; `lib/query.ts` – input di URL (?jk=&umur=&bb=&tb=&akt=&program=&makan=&beban=) + validasi
- Publik: `app/page.tsx` (beranda, piring animasi), `app/cari` (wizard Profil → Kebiasaan), `app/hasil` (tab Porsi / Prinsip / Olahraga,
  toggle Tangan/Rumahan/Gram), `app/alasan` (pilihan lauk & Kenapa ini?), `app/latihan`, `app/sumber`
- Tidak ada akun pengguna (sudah dihapus atas keputusan kelompok; kodenya ada di commit `1b9a236` jika perlu dikembalikan).
- Admin (login terpisah, cookie `mm_admin`): dashboard, menu, bahan (gizi per 100 g), aturan (kode, rule, sumber, tree), simulasi inferensi (tabel No|Q|R|K)
- Detail teknis inferensi hanya di admin; halaman publik memakai bahasa sehari-hari.
- Schema: `bahan`, `menu`, `menu_bahan` (data gizi & ide masakan). Rule tidak disimpan di DB.
- Komponen: `Logo.tsx` (kepalan beranimasi), `IkonMakanan.tsx`, `IkonTangan.tsx`, `PiringAnimasi.tsx`, `Ilustrasi.tsx` (gerakan olahraga).
  Semua animasi mati saat `prefers-reduced-motion`.

## Catatan
- Gizi bahan dari TKPI 2017 (45 bahan, dicek ke PDF TKPI 2017; JANGAN mengarang angka gizi, lele/nila/brokoli/oat/roti tidak
  terbaca di TKPI jadi tidak dipakai); dada ayam dari USDA, mi instan dari label. Pilihan karbo/lauk/sayur/buah di `lib/engine/porsi.ts`
  (SUMBER_KARBO setara 175 kkal per kepalan, LAUK, SAYUR, BUAH). 1 kepalan nasi = 100 g = 175 kkal (Permenkes 41/2014).
- Sumber pakar: dr. Fiastuti Witjaksono, Ade Rai, dr. Igus Ulfa Yaze; studi Helms 2014, Morton 2018, Jäger 2017, Gibson 2016, Iraki 2019;
  pedoman Permenkes 41/2014, TKPI 2017, WHO 2020. JANGAN mengarang link; video "Dunia Ade Rai" masih "[link video menyusul]".
- Jangan tulis nilai rahasia asli (password, dsb.) ke file mana pun.
- Yang belum: link video Ade Rai, cek ulang DOI, harga masih perkiraan, dokumen konsep (.docx) belum versi Kepalin.
  Riwayat perubahan & keputusan: `docs/perubahan.md`.
