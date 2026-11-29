# MealMate – konteks project untuk Claude

Sistem pakar menu harian + olahraga untuk cutting / bulking / jaga berat. Tugas kelompok mata kuliah
Sistem Berbasis Pengetahuan (kelas S7G). Anggota: Fami (programmer/integrasi), Feby (UI/UX), Bagas (database).
Bahasa UI, komentar kode, dan nama variabel: Bahasa Indonesia.

## Stack
- Next.js 15 (App Router) + TypeScript, Tailwind CSS 4 (token warna di `app/globals.css`, `@utility` untuk btn/card/field/tag)
- Prisma 6 + MySQL (XAMPP, database `mealmate`), font Plus Jakarta Sans
- Tanpa `DATABASE_URL` → mode demo (data dari `prisma/data.ts`, hanya baca)

## Perintah
- `npm run dev` – jalankan aplikasi (http://localhost:3000, admin di /admin, password `ADMIN_PASSWORD` di .env)
- `npm run test:engine` – uji mesin inferensi (contoh slide + skenario menu, gizi, olahraga), wajib lulus setelah mengubah `lib/engine`
- `npm run audit:engine` – audit ±45.000 kombinasi input (Queue Q vs closure biasa, syarat rekomendasi, budget)
- `npm run build` – cek type & build
- `npm run setup` (= db:push + db:seed) – setelah mengubah `prisma/schema.prisma` atau `prisma/data.ts`
- `npm run cek` – periksa .env, koneksi database, isi tabel, data gizi (banner merah muncul di admin/hasil jika gizi bahan 0)

## Metode: forward chaining versi materi dosen (SBP Pertemuan 9)
Harus tetap mengikuti format slide dosen, karena yang dinilai "ketepatan proses algoritma":
1. Pengkodean fakta. Premis dari user: G1–G3 (tujuan cutting/jaga/bulking), I1–I3 (IMT kurus/normal/di atas normal, dihitung),
   L1–L3 (aktivitas rendah/sedang/tinggi), A1..An (bahan tersedia, urut id bahan), B1 (boleh belanja),
   B2–B4 (budget s.d. Rp5.000/10.000/20.000), W1–W4 (waktu 15/30/45/60 menit).
   Subgoal: Z1–Z2 (rule pengaman), D1–D3 (strategi defisit/pemeliharaan/surplus), H1–H3 (kelas energi menu sesuai),
   O1–O3 (program olahraga cutting/jaga/bulking), O4–O5 (level pemula/reguler), C1–C3 (camilan ringan/seimbang/padat energi),
   S1–S3, T1–T4, K1..Kn, P1..Pm (menu aktif).
2. Urutan rule: Strategi R1–R8, Olahraga R9–R13, Camilan R14–R16, Waktu, Belanja, Bahan, Menu (dengan data contoh P1 = R46).
   Rule bahan & menu dibuat otomatis dari data di `lib/engine/basis-pengetahuan.ts`, contoh
   `R46 = if (A1 or A4 or A9) and K1 and K4 and K9 and T2 and H2 then P1`. Relevansi menu hanya dari bahan inti (bukan Bumbu).
3. Algoritma antrian di `lib/engine/forward-chaining.ts`: catat fakta user → rule yang premisnya memakai fakta masuk Queue Q
   → analisis rule pertama; jika terpenuhi catat konklusi dan masukkan rule yang memakai konklusi itu ke Q (jika belum ada dan
   konklusinya belum jadi fakta) → hapus rule dari Q → sampai Q kosong.
4. Setelah inferensi (bukan rule): target harian (`lib/engine/gizi.ts`), pengurutan menu (bahan milik user terbanyak,
   belanja tersedikit, kecocokan gizi, biaya, waktu), rencana makan 3x sehari (porsi 1/1½/2) + camilan dari konklusi C (`lib/engine/camilan.ts`), pemeriksaan total biaya ≤ budget,
   program olahraga (`lib/engine/olahraga.ts`).
Jangan ganti engine ke pendekatan lain (filter biasa, skor, dsb.) tanpa diminta.

## Struktur penting
- `lib/engine/konsultasi.ts` – input → fakta → forward chaining → ringkasan gizi, rekomendasi, tidak lolos (bahan/budget/waktu/gizi), saran, rencana, olahraga
- `lib/data.ts` – akses data; `lib/query.ts` – input di URL (?jk=&umur=&bb=&tb=&akt=&tujuan=&b=&belanja=&budget=&waktu=) + validasi
- Publik: `app/page.tsx` (beranda), `app/cari` (wizard Profil → Bahan → Preferensi), `app/hasil` (tab Rencana / Menu / Belum cocok / Olahraga),
  `app/latihan` (mode latihan), `app/menu/[id]` (gizi, Resep / Daftar Belanja / Kenapa ini?), `app/sumber`
- Admin: dashboard, menu (minyak & gizi otomatis), bahan (gram per satuan + gizi per 100 g), aturan (kode, rule, tree), simulasi inferensi (tabel No|Q|R|K)
- Detail teknis inferensi hanya di admin; halaman publik memakai bahasa sehari-hari.
- Schema: `menu` (+ `minyak_gram`), `bahan` (+ `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`),
  `menu_bahan` (`jumlah` per porsi, `peran` utama/pelengkap). Rule tidak disimpan di DB.

## Catatan
- Gizi bahan dari TKPI 2017 (kode di kolom `sumberGizi`); dada ayam dari USDA, mi instan dari label. Porsi mengikuti Permenkes 41/2014
  (1 piring nasi = 100 g). 15 menu sehat untuk mahasiswa (rebus/kukus/teflon/tumis 1 sdt minyak). Harga masih PERKIRAAN, ganti dengan survei.
- Budget berlaku per menu. Bumbu dasar (garam, gula, minyak, merica) dianggap selalu ada. Waktu masak menu maksimal 60 menit.
- Sumber rumus & pedoman ada di `app/sumber/page.tsx` dan komentar `lib/engine/gizi.ts` / `olahraga.ts`.
- Desain mengikuti mockup kelompok: tema hijau, ikon emoji untuk bahan/menu, ilustrasi garis SVG untuk gerakan (`components/Ilustrasi.tsx`).
- Yang belum: dokumen konsep (.docx) masih versi menu hemat, perlu disesuaikan dengan versi diet + olahraga + camilan.
