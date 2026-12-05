# Ringkasan Rule Kepalin

Dokumen ini merangkum basis pengetahuan Kepalin: kode fakta, seluruh rule beserta sumbernya, dan satu contoh
penelusuran forward chaining lengkap (tabel No | Q | R | K) sesuai format materi SBP Pertemuan 9.

Isi tabel diambil langsung dari kode (`lib/engine/basis-pengetahuan.ts`, `lib/engine/sumber.ts`) dan hasil
`npm run test:engine`. Kalau rule diubah, perbarui dokumen ini. Halaman admin **Data Aturan** dan **Simulasi
Inferensi** selalu menampilkan versi terbaru.

Jumlah: **49 rule** (R1–R25 ditulis manual, R26–R49 dibuat otomatis untuk 24 paket porsi P1–P24).

---

## 1. Perhitungan pendukung (sebelum inferensi, bukan rule)

| Langkah | Rumus | Sumber |
|---|---|---|
| IMT | BB (kg) / TB (m)² → kurus < 18,5; normal 18,5–25,0; di atas normal > 25,0 | Kemenkes RI |
| BMR | Mifflin-St Jeor: 10·BB + 6,25·TB − 5·umur + 5 (L) / −161 (P) | Mifflin-St Jeor |
| TDEE | BMR × PAL (rendah 1,55 · sedang 1,85 · tinggi 2,2) | FAO/WHO/UNU 2004 |
| Target kalori | defisit: TDEE − 500 (minimal 1.200 kkal P / 1.500 kkal L) · pemeliharaan: TDEE · surplus: TDEE × 1,1 | AHA/ACC/TOS 2013; Iraki dkk. 2019 |
| Target protein | defisit 1,8 · pemeliharaan 1,4 · surplus 1,8 g/kg BB | Helms dkk. 2014; Morton dkk. 2018; Jäger dkk. 2017 |
| Kelas target (E) | < 1.800 → E1 · 1.800–2.500 → E2 · > 2.500 → E3 | dihitung, seperti kategori IMT |

Kategori IMT (I) dan kelas target energi (E) dihitung dari angka, lalu dicatat sebagai **fakta**. Untuk
menghitung E, strategi awal dihitung dengan logika yang sama seperti R1–R7. Audit memastikan strategi ini
selalu sama dengan konklusi D hasil inferensi.

---

## 2. Kode fakta

### Premis dari pengguna

| Kode | Arti |
|---|---|
| G1 | Program diet (menurunkan berat badan) |
| G2 | Program menjaga berat badan |
| G3 | Program bulking (menambah massa otot) |
| I1 | IMT kurus (< 18,5), *dihitung* |
| I2 | IMT normal (18,5–25,0), *dihitung* |
| I3 | IMT di atas normal (> 25,0), *dihitung* |
| L1 | Aktivitas rendah (banyak duduk, jarang olahraga) |
| L2 | Aktivitas sedang (olahraga 3–5 kali seminggu) |
| L3 | Aktivitas tinggi (latihan berat hampir tiap hari) |
| E1 | Target energi < 1.800 kkal/hari, *dihitung* |
| E2 | Target energi 1.800–2.500 kkal/hari, *dihitung* |
| E3 | Target energi > 2.500 kkal/hari, *dihitung* |
| M1 | Makan 3x sehari |
| M2 | Makan 4x sehari |
| M3 | Makan 5x sehari |
| X0 | Belum rutin latihan beban |
| X1 | Rutin latihan beban |

Catatan: fakta L dipakai untuk menghitung TDEE (lewat E) dan tetap dicatat sebagai fakta, tetapi tidak menjadi
premis langsung rule mana pun.

### Subgoal dan konklusi

| Kode | Arti | Takaran (tangan · rumahan · gram) |
|---|---|---|
| Z1 | Pengaman: diet tidak disarankan karena IMT kurus | |
| Z2 | Pengaman: bulking tidak disarankan karena IMT di atas normal | |
| D1 | Strategi defisit kalori | |
| D2 | Strategi pemeliharaan (kalori seimbang) | |
| D3 | Strategi surplus kalori | |
| KB1 | Karbohidrat ½ kepalan per makan | ½ kepalan · ½ sendok nasi · 50 g |
| KB2 | Karbohidrat 1 kepalan per makan | 1 kepalan · 1 sendok nasi · 100 g |
| KB3 | Karbohidrat 1½ kepalan per makan | 1½ kepalan · 1½ sendok nasi · 150 g |
| KB4 | Karbohidrat 2 kepalan per makan | 2 kepalan · 2 sendok nasi · 200 g |
| PR1 | Protein (lauk) 1 telapak tangan per makan | 1 telapak · 2 butir telur / 1 potong ayam · 100 g |
| PR2 | Protein (lauk) 1½–2 telapak tangan per makan | 1½–2 telapak · 3 butir telur · 150–200 g |
| SY1 | Sayur minimal 2 telapak tangan terbuka per makan | 2 telapak terbuka · 1 mangkuk kecil · 100 g |
| BH1 | Buah minimal 1 kepalan per hari | 1 kepalan · 1 buah sedang · ±100 g |
| LM1 | Minyak maksimal 1 sdt per makan | 1 ruas jempol · 1 sdt · 5 g |
| LM2 | Minyak maksimal 2 sdt per makan | 2 ruas jempol · 2 sdt · 10 g |
| O1 | Program olahraga diet: kardio + latihan otot | |
| O2 | Program olahraga jaga berat: pola dasar WHO | |
| O3 | Program olahraga bulking: fokus latihan otot | |
| O4 | Level latihan pemula | |
| O5 | Level latihan reguler | |
| P1–P24 | Paket porsi = KB × PR × LM × M (lihat R26–R49) | |

Setiap input menghasilkan **tepat satu** paket P. Hal ini dicek audit untuk 25.920 kombinasi input.

---

## 3. Daftar rule

Urutan: Strategi (R1–R7), Karbohidrat (R8–R12), Protein (R13–R16), Sayur & buah (R17–R18), Minyak (R19–R20),
Olahraga (R21–R25), Paket porsi (R26–R49).

| Kode | Kelompok | Rule | Sumber |
|---|---|---|---|
| R1 | Strategi | R1 = if G1 and (I2 or I3) then D1 | Helms dkk. 2014; AHA/ACC/TOS 2013 |
| R2 | Strategi | R2 = if G1 and I1 then Z1 | Kemenkes RI – kategori IMT |
| R3 | Strategi | R3 = if Z1 then D2 | Kemenkes RI – kategori IMT |
| R4 | Strategi | R4 = if G2 then D2 | dr. Fiastuti Witjaksono, SpGK(K) |
| R5 | Strategi | R5 = if G3 and (I1 or I2) then D3 | Iraki dkk. 2019 |
| R6 | Strategi | R6 = if G3 and I3 then Z2 | Kemenkes RI – kategori IMT |
| R7 | Strategi | R7 = if Z2 then D2 | Kemenkes RI – kategori IMT |
| R8 | Karbohidrat | R8 = if D1 and E1 then KB1 | Ade Rai |
| R9 | Karbohidrat | R9 = if D1 and (E2 or E3) then KB2 | dr. Fiastuti Witjaksono, SpGK(K) |
| R10 | Karbohidrat | R10 = if D2 then KB2 | dr. Fiastuti Witjaksono, SpGK(K) |
| R11 | Karbohidrat | R11 = if D3 and (E1 or E2) then KB3 | Ade Rai |
| R12 | Karbohidrat | R12 = if D3 and E3 then KB4 | Ade Rai |
| R13 | Protein | R13 = if (D1 or D2 or D3) and (E1 or E2) and X0 then PR1 | dr. Fiastuti Witjaksono, SpGK(K); Ade Rai |
| R14 | Protein | R14 = if (D1 or D2) and (E1 or E2) and X1 then PR1 | Ade Rai; Helms dkk. 2014 |
| R15 | Protein | R15 = if E3 then PR2 | Morton dkk. 2018; Ade Rai |
| R16 | Protein | R16 = if D3 and X1 then PR2 | Morton dkk. 2018; Jäger dkk. 2017 (ISSN) |
| R17 | Sayur & buah | R17 = if D1 or D2 or D3 then SY1 | dr. Fiastuti Witjaksono, SpGK(K); Ade Rai |
| R18 | Sayur & buah | R18 = if D1 or D2 or D3 then BH1 | dr. Fiastuti Witjaksono, SpGK(K) |
| R19 | Minyak | R19 = if D1 then LM1 | Ade Rai (detikHealth); dr. Fiastuti Witjaksono, SpGK(K) |
| R20 | Minyak | R20 = if D2 or D3 then LM2 | Permenkes 41/2014 |
| R21 | Olahraga | R21 = if D1 then O1 | WHO 2020 |
| R22 | Olahraga | R22 = if D2 then O2 | WHO 2020 |
| R23 | Olahraga | R23 = if D3 then O3 | WHO 2020 |
| R24 | Olahraga | R24 = if X0 then O4 | WHO 2020 |
| R25 | Olahraga | R25 = if X1 then O5 | WHO 2020 |
| R26 | Paket porsi | R26 = if KB1 and PR1 and LM1 and M1 then P1 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R27 | Paket porsi | R27 = if KB1 and PR1 and LM1 and M2 then P2 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R28 | Paket porsi | R28 = if KB1 and PR1 and LM1 and M3 then P3 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R29 | Paket porsi | R29 = if KB2 and PR1 and LM1 and M1 then P4 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R30 | Paket porsi | R30 = if KB2 and PR1 and LM1 and M2 then P5 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R31 | Paket porsi | R31 = if KB2 and PR1 and LM1 and M3 then P6 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R32 | Paket porsi | R32 = if KB2 and PR1 and LM2 and M1 then P7 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R33 | Paket porsi | R33 = if KB2 and PR1 and LM2 and M2 then P8 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R34 | Paket porsi | R34 = if KB2 and PR1 and LM2 and M3 then P9 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R35 | Paket porsi | R35 = if KB2 and PR2 and LM1 and M1 then P10 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R36 | Paket porsi | R36 = if KB2 and PR2 and LM1 and M2 then P11 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R37 | Paket porsi | R37 = if KB2 and PR2 and LM1 and M3 then P12 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R38 | Paket porsi | R38 = if KB2 and PR2 and LM2 and M1 then P13 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R39 | Paket porsi | R39 = if KB2 and PR2 and LM2 and M2 then P14 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R40 | Paket porsi | R40 = if KB2 and PR2 and LM2 and M3 then P15 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R41 | Paket porsi | R41 = if KB3 and PR1 and LM2 and M1 then P16 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R42 | Paket porsi | R42 = if KB3 and PR1 and LM2 and M2 then P17 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R43 | Paket porsi | R43 = if KB3 and PR1 and LM2 and M3 then P18 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R44 | Paket porsi | R44 = if KB3 and PR2 and LM2 and M1 then P19 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R45 | Paket porsi | R45 = if KB3 and PR2 and LM2 and M2 then P20 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R46 | Paket porsi | R46 = if KB3 and PR2 and LM2 and M3 then P21 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R47 | Paket porsi | R47 = if KB4 and PR2 and LM2 and M1 then P22 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R48 | Paket porsi | R48 = if KB4 and PR2 and LM2 and M2 then P23 | Fiastuti; Ade Rai; Igus Ulfa Yaze |
| R49 | Paket porsi | R49 = if KB4 and PR2 and LM2 and M3 then P24 | Fiastuti; Ade Rai; Igus Ulfa Yaze |

Rule paket hanya dibuat untuk kombinasi KB × PR × LM yang **bisa tercapai** dari semua 162 kombinasi premis.
Kombinasi yang mustahil, misalnya KB1 dengan LM2 (KB1 hanya dari D1 dan D1 selalu LM1), tidak dibuatkan rule.
Dari 4 × 2 × 2 × 3 = 48 kemungkinan, ada 8 kombinasi KB × PR × LM yang tercapai, sehingga terbentuk 8 × 3 = 24 paket.

### Sumber lengkap

| Singkatan | Sumber |
|---|---|
| dr. Fiastuti Witjaksono, SpGK(K) | detikHealth, https://health.detik.com/diet/d-3500353/cara-mudah-tentukan-porsi-makan-yang-sehat-dengan-menggunakan-tangan |
| Ade Rai | Program diet Ade Rai, http://web.archive.org/web/20260315085730/https://binaraga.net/aderai/program-diet-ade-rai.html (arsip; situs asli sedang tidak bisa dibuka) |
| Ade Rai (detikHealth) | https://health.detik.com/diet/d-7029266/bukan-nasi-putih-ini-musuh-nomor-satu-orang-diet-kata-ade-rai |
| dr. Igus Ulfa Yaze, SpGK | detikHealth, https://health.detik.com/diet/d-8703936/harus-selalu-timbang-makanan-saat-diet-begini-kata-dokter-gizi |
| Helms dkk. 2014 | JISSN, doi:10.1186/1550-2783-11-20 |
| Morton dkk. 2018 | Br J Sports Med, doi:10.1136/bjsports-2017-097608 |
| Jäger dkk. 2017 (ISSN) | JISSN, doi:10.1186/s12970-017-0177-8 |
| Gibson dkk. 2016 | J Nutr Sci, doi:10.1017/jns.2016.22 (dipakai di bagian keterbatasan metode tangan) |
| Iraki dkk. 2019 | Sports 7(7):154 |
| Permenkes 41/2014 | Pedoman Gizi Seimbang |
| TKPI 2017 | Tabel Komposisi Pangan Indonesia (panganku.org) |
| WHO 2020 | Guidelines on physical activity and sedentary behaviour |
| Video | Kanal YouTube "Dunia Ade Rai": [link video menyusul] |

DOI di atas perlu dicek ulang oleh kelompok sebelum dikumpulkan.

---

## 4. Contoh penelusuran lengkap

**Kasus:** perempuan, 20 tahun, 58 kg, 158 cm, aktivitas rendah, program diet, makan 4x sehari, belum latihan beban.

### Perhitungan pendukung

| Besaran | Nilai |
|---|---|
| IMT | 58 / 1,58² = **23,2** → normal → **I2** |
| BMR | 10·58 + 6,25·158 − 5·20 − 161 = 1.306,5 ≈ 1.307 kkal |
| TDEE | 1.307 × 1,55 (aktivitas rendah) ≈ **2.026 kkal** |
| Strategi awal | diet + IMT normal → defisit |
| Target kalori | 2.026 − 500 = 1.526, dibulatkan ke puluhan = **1.530 kkal** (di atas batas minimal 1.200 kkal) → < 1.800 → **E1** |
| Target protein | 1,8 × 58 ≈ **104 g** |

### Fakta awal

G1 (diet), I2 (IMT normal), L1 (aktivitas rendah), E1 (target < 1.800 kkal), M2 (makan 4x), X0 (belum latihan beban).

### Queue Q awal

Ini adalah rule yang premisnya memakai salah satu fakta awal:

R1, R2, R5, R8, R11, R13, R14, R24, R27, R30, R33, R36, R39, R42, R45, R48

### Tabel iterasi

K = konklusi baru, dan "-" berarti premis tidak terpenuhi. Kolom terakhir berisi rule yang ditambahkan ke ujung
Q karena memakai konklusi tersebut dan belum ada di Q.

| No | Q | R | K | Ditambahkan ke Q |
|---|---|---|---|---|
| 1 | R1, R2, R5, R8, R11, R13, R14, R24, R27, R30, R33, R36, R39, R42, R45, R48 | R1 | D1 | R9, R17, R18, R19, R21 |
| 2 | R2, R5, R8, R11, R13, R14, R24, R27, R30, R33, R36, R39, R42, R45, R48, R9, R17, R18, R19, R21 | R2 | - | |
| 3 | R5, R8, R11, R13, R14, R24, R27, R30, R33, R36, R39, R42, R45, R48, R9, R17, R18, R19, R21 | R5 | - | |
| 4 | R8, R11, R13, R14, R24, R27, R30, R33, R36, R39, R42, R45, R48, R9, R17, R18, R19, R21 | R8 | KB1 | R26, R28 |
| 5 | R11, R13, R14, R24, R27, R30, R33, R36, R39, R42, R45, R48, R9, R17, R18, R19, R21, R26, R28 | R11 | - | |
| 6 | R13, R14, R24, R27, R30, R33, R36, R39, R42, R45, R48, R9, R17, R18, R19, R21, R26, R28 | R13 | PR1 | R29, R31, R32, R34, R41, R43 |
| 7 | R14, R24, R27, R30, R33, R36, R39, R42, R45, R48, R9, R17, R18, R19, R21, R26, R28, R29, R31, R32, R34, R41, R43 | R14 | - | |
| 8 | R24, R27, R30, R33, R36, R39, R42, R45, R48, R9, R17, R18, R19, R21, R26, R28, R29, R31, R32, R34, R41, R43 | R24 | O4 | |
| 9 | R27, R30, R33, R36, R39, R42, R45, R48, R9, R17, R18, R19, R21, R26, R28, R29, R31, R32, R34, R41, R43 | R27 | - | |
| 10 | R30, R33, R36, R39, R42, R45, R48, R9, R17, R18, R19, R21, R26, R28, R29, R31, R32, R34, R41, R43 | R30 | - | |
| 11 | R33, R36, R39, R42, R45, R48, R9, R17, R18, R19, R21, R26, R28, R29, R31, R32, R34, R41, R43 | R33 | - | |
| 12 | R36, R39, R42, R45, R48, R9, R17, R18, R19, R21, R26, R28, R29, R31, R32, R34, R41, R43 | R36 | - | |
| 13 | R39, R42, R45, R48, R9, R17, R18, R19, R21, R26, R28, R29, R31, R32, R34, R41, R43 | R39 | - | |
| 14 | R42, R45, R48, R9, R17, R18, R19, R21, R26, R28, R29, R31, R32, R34, R41, R43 | R42 | - | |
| 15 | R45, R48, R9, R17, R18, R19, R21, R26, R28, R29, R31, R32, R34, R41, R43 | R45 | - | |
| 16 | R48, R9, R17, R18, R19, R21, R26, R28, R29, R31, R32, R34, R41, R43 | R48 | - | |
| 17 | R9, R17, R18, R19, R21, R26, R28, R29, R31, R32, R34, R41, R43 | R9 | - | |
| 18 | R17, R18, R19, R21, R26, R28, R29, R31, R32, R34, R41, R43 | R17 | SY1 | |
| 19 | R18, R19, R21, R26, R28, R29, R31, R32, R34, R41, R43 | R18 | BH1 | |
| 20 | R19, R21, R26, R28, R29, R31, R32, R34, R41, R43 | R19 | LM1 | R27, R30, R35, R36, R37 |
| 21 | R21, R26, R28, R29, R31, R32, R34, R41, R43, R27, R30, R35, R36, R37 | R21 | O1 | |
| 22 | R26, R28, R29, R31, R32, R34, R41, R43, R27, R30, R35, R36, R37 | R26 | - | |
| 23 | R28, R29, R31, R32, R34, R41, R43, R27, R30, R35, R36, R37 | R28 | - | |
| 24 | R29, R31, R32, R34, R41, R43, R27, R30, R35, R36, R37 | R29 | - | |
| 25 | R31, R32, R34, R41, R43, R27, R30, R35, R36, R37 | R31 | - | |
| 26 | R32, R34, R41, R43, R27, R30, R35, R36, R37 | R32 | - | |
| 27 | R34, R41, R43, R27, R30, R35, R36, R37 | R34 | - | |
| 28 | R41, R43, R27, R30, R35, R36, R37 | R41 | - | |
| 29 | R43, R27, R30, R35, R36, R37 | R43 | - | |
| 30 | R27, R30, R35, R36, R37 | R27 | P2 | |
| 31 | R30, R35, R36, R37 | R30 | - | |
| 32 | R35, R36, R37 | R35 | - | |
| 33 | R36, R37 | R36 | - | |
| 34 | R37 | R37 | - | |

Q kosong setelah 34 iterasi.

Catatan iterasi 9 dan 30: R27 sudah dianalisis di iterasi 9 dan gagal karena LM1 belum ada. Setelah LM1
ditemukan di iterasi 20, R27 dimasukkan lagi ke Q karena saat itu tidak sedang berada di Q (langkah 3c-3 algoritma).
Di iterasi 30, premisnya terpenuhi.

### Hasil

- **Fakta akhir:** G1, I2, L1, E1, M2, X0, D1, KB1, PR1, O4, SY1, BH1, LM1, O1, P2
- **Konklusi baru:** D1, KB1, PR1, O4, SY1, BH1, LM1, O1, **P2**

| Konklusi | Arti untuk pengguna |
|---|---|
| D1 | Strategi defisit kalori (diet) |
| KB1 | Nasi ½ kepalan (½ sendok nasi, 50 g) tiap makan |
| PR1 | Lauk 1 telapak tangan (100 g, mis. 2 butir telur) tiap makan |
| SY1 | Sayur 2 telapak tangan terbuka tiap makan |
| BH1 | Buah 1 kepalan per hari |
| LM1 | Minyak maksimal 1 sdt tiap makan |
| O1 + O4 | Program olahraga diet (kardio + latihan otot), level pemula |
| **P2** | Paket: nasi ½ kepalan, lauk 1 telapak, minyak maks. 1 sdt, makan 4x sehari |

### Setelah inferensi (bukan rule)

Paket P2 diubah ke tiga satuan (tangan, takaran rumahan, gram) dan disusun menjadi jadwal 4x makan. Total 4x
makan + buah sekitar 1.344 kkal, kurang ±186 kkal dari target 1.530 kkal (lebih dari 10%). Karena itu aplikasi
menambahkan 1 camilan, yaitu susu kedelai (1 gelas, 200 ml), sehingga total harian menjadi ±1.426 kkal dan ±99 g
protein. Program olahraga disusun dari O1 + O4.
