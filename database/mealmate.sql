-- Database Kepalin (nama database: mealmate)
-- Dibuat otomatis oleh: npm run sql  (jangan diedit manual; ubah prisma/schema.prisma atau prisma/data.ts lalu jalankan ulang)
-- Impor: buat database kosong `mealmate` di phpMyAdmin, lalu impor file ini. Alternatif: npm run setup.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `menu_bahan`, `menu`, `bahan`;
SET FOREIGN_KEY_CHECKS = 1;

-- CreateTable
CREATE TABLE `menu` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(100) NOT NULL,
    `deskripsi` VARCHAR(255) NULL,
    `waktu_masak` INTEGER NOT NULL,
    `minyak_gram` DOUBLE NOT NULL DEFAULT 0,
    `langkah` TEXT NOT NULL,
    `ikon` VARCHAR(16) NOT NULL DEFAULT '🍽️',
    `gambar` VARCHAR(255) NULL,
    `sumber_resep` VARCHAR(255) NULL,
    `aktif` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bahan` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(100) NOT NULL,
    `kategori` VARCHAR(30) NOT NULL,
    `satuan` VARCHAR(20) NOT NULL,
    `harga_satuan` INTEGER NOT NULL,
    `kelas_harga` VARCHAR(10) NOT NULL DEFAULT 'sedang',
    `ikon` VARCHAR(16) NOT NULL DEFAULT '🥣',
    `gram_per_satuan` DOUBLE NOT NULL DEFAULT 100,
    `energi` DOUBLE NOT NULL DEFAULT 0,
    `protein` DOUBLE NOT NULL DEFAULT 0,
    `lemak` DOUBLE NOT NULL DEFAULT 0,
    `karbo` DOUBLE NOT NULL DEFAULT 0,
    `sumber_gizi` VARCHAR(255) NULL,

    UNIQUE INDEX `bahan_nama_key`(`nama`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `menu_bahan` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `menu_id` INTEGER NOT NULL,
    `bahan_id` INTEGER NOT NULL,
    `jumlah` DOUBLE NOT NULL,
    `peran` VARCHAR(10) NOT NULL DEFAULT 'utama',

    UNIQUE INDEX `menu_bahan_menu_id_bahan_id_key`(`menu_id`, `bahan_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `menu_bahan` ADD CONSTRAINT `menu_bahan_menu_id_fkey` FOREIGN KEY (`menu_id`) REFERENCES `menu`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `menu_bahan` ADD CONSTRAINT `menu_bahan_bahan_id_fkey` FOREIGN KEY (`bahan_id`) REFERENCES `bahan`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- Data contoh: 45 bahan (gizi TKPI 2017), 15 menu (ide masakan)
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (1, 'Nasi', 'Pokok', 'piring', 1000, 'murah', '🍚', 100, 180, 3, 0.3, 39.8, 'TKPI AP001 Nasi (1 piring = 1 porsi = 100 g)');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (2, 'Mi instan', 'Pokok', 'bungkus', 3500, 'murah', '🍜', 75, 470, 9, 19, 63, 'Rata-rata label kemasan mi instan (tidak ada di TKPI)');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (3, 'Kentang', 'Pokok', 'gram', 20, 'murah', '🥔', 1, 62, 2.1, 0.2, 13.5, 'TKPI BR013 Kentang, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (4, 'Nasi merah', 'Pokok', 'piring', 1500, 'murah', '🍚', 100, 149, 2.8, 0.4, 32.5, 'TKPI AP005 Beras merah, nasi (1 piring = 100 g)');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (5, 'Ubi jalar', 'Pokok', 'gram', 15, 'murah', '🍠', 1, 119, 0.5, 0.4, 25.1, 'TKPI BR028 Ubi jalar, kuning, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (6, 'Singkong', 'Pokok', 'gram', 10, 'murah', '🥔', 1, 154, 1, 0.3, 36.8, 'TKPI BR017 Ketela pohon/singkong, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (7, 'Jagung', 'Pokok', 'gram', 15, 'murah', '🌽', 1, 154, 3.8, 3.5, 28.4, 'TKPI AP012 Jagung kuning pipil, rebus');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (8, 'Bihun', 'Pokok', 'gram', 40, 'murah', '🍜', 1, 348, 4.7, 0.1, 82.1, 'TKPI AP006 Bihun, mentah (kering)');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (9, 'Telur', 'Lauk', 'butir', 2000, 'murah', '🥚', 55, 154, 12.4, 10.8, 0.7, 'TKPI HR002 Telur ayam ras, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (10, 'Tempe', 'Lauk', 'potong', 500, 'murah', '🟫', 25, 201, 20.8, 8.8, 13.5, 'TKPI CP077 Tempe kedelai murni, mentah');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (11, 'Tahu', 'Lauk', 'potong', 1000, 'murah', '🧈', 50, 80, 10.9, 4.7, 0.8, 'TKPI CP061 Tahu, mentah');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (12, 'Ayam', 'Lauk', 'gram', 50, 'sedang', '🍗', 1, 120, 22.5, 2.6, 0, 'USDA FoodData Central, dada ayam tanpa kulit mentah (TKPI hanya memuat daging ayam berkulit, FR005: 298 kkal)');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (13, 'Ikan kembung', 'Lauk', 'gram', 45, 'sedang', '🐟', 1, 125, 21.3, 3.4, 2.2, 'TKPI GR050 Ikan oci/kembung, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (14, 'Ikan tongkol', 'Lauk', 'gram', 45, 'sedang', '🐟', 1, 100, 13.7, 1.5, 8, 'TKPI GR070 Ikan tongkol, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (15, 'Ikan bandeng', 'Lauk', 'gram', 40, 'sedang', '🐟', 1, 123, 20, 4.8, 0, 'TKPI GR007 Ikan bandeng, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (16, 'Ikan patin', 'Lauk', 'gram', 40, 'sedang', '🐟', 1, 132, 17, 6.6, 1.1, 'TKPI GR053 Ikan patin, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (17, 'Udang', 'Lauk', 'gram', 90, 'mahal', '🦐', 1, 91, 21, 0.2, 0.1, 'TKPI GR082 Udang galah, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (18, 'Daging sapi', 'Lauk', 'gram', 140, 'mahal', '🥩', 1, 174, 19.6, 10, 0, 'TKPI FR025 Sapi, daging, kurus, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (19, 'Kangkung', 'Sayur', 'gram', 15, 'murah', '🥬', 1, 28, 3.4, 0.7, 3.9, 'TKPI DR100 Kangkung, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (20, 'Bayam', 'Sayur', 'gram', 15, 'murah', '🍃', 1, 16, 0.9, 0.4, 2.9, 'TKPI DR008 Bayam, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (21, 'Sawi', 'Sayur', 'gram', 12, 'murah', '🌿', 1, 28, 2.3, 0.3, 4, 'TKPI DR141 Sawi, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (22, 'Wortel', 'Sayur', 'gram', 15, 'murah', '🥕', 1, 36, 1, 0.6, 7.9, 'TKPI DR166 Wortel, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (23, 'Kol', 'Sayur', 'gram', 10, 'murah', '🥗', 1, 29, 1.4, 0.2, 5.3, 'TKPI DR114 Kool merah/putih');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (24, 'Tomat', 'Sayur', 'gram', 15, 'murah', '🍅', 1, 24, 1.3, 0.5, 4.7, 'TKPI DR161 Tomat merah, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (25, 'Timun', 'Sayur', 'gram', 10, 'murah', '🥒', 1, 8, 0.2, 0.2, 1.4, 'TKPI DR109 Ketimun, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (26, 'Buncis', 'Sayur', 'gram', 20, 'murah', '🫛', 1, 34, 2.4, 0.3, 7.2, 'TKPI DR013 Buncis, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (27, 'Kacang panjang', 'Sayur', 'gram', 15, 'murah', '🫛', 1, 31, 2.3, 0.1, 5.3, 'TKPI DR097 Kacang panjang, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (28, 'Labu siam', 'Sayur', 'gram', 10, 'murah', '🥒', 1, 30, 0.6, 0.1, 6.7, 'TKPI DR123 Labu siam, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (29, 'Terong', 'Sayur', 'gram', 15, 'murah', '🍆', 1, 28, 1.1, 0.2, 5.5, 'TKPI DR154 Terong, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (30, 'Taoge', 'Sayur', 'gram', 15, 'murah', '🌱', 1, 34, 3.7, 1.2, 4.3, 'TKPI DR148 Taoge, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (31, 'Daun singkong', 'Sayur', 'gram', 10, 'murah', '🌿', 1, 50, 6.2, 1.1, 7.1, 'TKPI DR071 Daun singkong, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (32, 'Pisang', 'Buah & Susu', 'buah', 1500, 'murah', '🍌', 100, 108, 1, 0.8, 24.3, 'TKPI ER074 Pisang ambon, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (33, 'Pepaya', 'Buah & Susu', 'gram', 12, 'murah', '🍈', 1, 46, 0.5, 12, 12.2, 'TKPI ER073 Pepaya, segar (lemak 12,0 g tertulis demikian di TKPI)');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (34, 'Jeruk', 'Buah & Susu', 'gram', 25, 'murah', '🍊', 1, 45, 0.9, 0.2, 11.2, 'TKPI ER039 Jeruk manis, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (35, 'Apel', 'Buah & Susu', 'gram', 40, 'sedang', '🍎', 1, 58, 0.3, 0.4, 14.9, 'TKPI ER004 Apel, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (36, 'Semangka', 'Buah & Susu', 'gram', 10, 'murah', '🍉', 1, 28, 0.5, 0.2, 6.9, 'TKPI ER105 Semangka, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (37, 'Melon', 'Buah & Susu', 'gram', 15, 'murah', '🍈', 1, 37, 0.6, 0.4, 7.8, 'TKPI ER067 Melon, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (38, 'Mangga', 'Buah & Susu', 'gram', 25, 'murah', '🥭', 1, 46, 0.4, 0.2, 11.9, 'TKPI ER058 Mangga harumanis, segar');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (39, 'Jambu biji', 'Buah & Susu', 'gram', 20, 'murah', '🍐', 1, 49, 0.9, 0.3, 12.2, 'TKPI ER031 Jambu biji');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (40, 'Susu', 'Buah & Susu', 'gelas', 4000, 'sedang', '🥛', 200, 61, 3.2, 3.5, 4.3, 'TKPI JR006 Susu sapi, segar (1 gelas = 200 ml)');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (41, 'Kecap', 'Bumbu', 'sdm', 300, 'murah', '🥫', 15, 71, 5.7, 1.3, 9, 'TKPI NP005 Kecap (kecap manis kemasan bisa lebih tinggi; cek label, selisih ±20 kkal per sdm)');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (42, 'Bawang merah', 'Bumbu', 'siung', 200, 'murah', '🧅', 5, 46, 1.5, 0.3, 9.2, 'TKPI (perkiraan), dipakai sebagai pelengkap');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (43, 'Bawang putih', 'Bumbu', 'siung', 200, 'murah', '🧄', 4, 95, 4.5, 0.2, 23.1, 'TKPI (perkiraan), dipakai sebagai pelengkap');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (44, 'Cabai', 'Bumbu', 'buah', 200, 'murah', '🌶️', 5, 36, 1, 0.3, 7.3, 'TKPI (perkiraan), dipakai sebagai pelengkap');
INSERT INTO `bahan` (`id`, `nama`, `kategori`, `satuan`, `harga_satuan`, `kelas_harga`, `ikon`, `gram_per_satuan`, `energi`, `protein`, `lemak`, `karbo`, `sumber_gizi`) VALUES (45, 'Daun bawang', 'Bumbu', 'batang', 500, 'murah', '🌱', 10, 29, 1.8, 0.4, 6, 'TKPI (perkiraan), dipakai sebagai pelengkap');
INSERT INTO `menu` (`id`, `nama`, `deskripsi`, `waktu_masak`, `minyak_gram`, `langkah`, `ikon`, `gambar`, `sumber_resep`, `aktif`) VALUES (1, 'Nasi Telur Rebus & Tumis Kangkung', 'Dua telur rebus dengan tumis kangkung bawang putih. Murah, cepat, protein lumayan.', 20, 5, 'Rebus telur dalam air mendidih 10 menit, angkat, rendam air dingin, lalu kupas.\nPetik kangkung, cuci bersih, tiriskan. Iris tipis bawang putih dan cabai.\nPanaskan 1 sdt minyak di teflon, tumis bawang putih dan cabai sampai harum.\nMasukkan kangkung dan 2 sdm air, beri sejumput garam, aduk cepat dengan api besar sampai layu (±2 menit).\nSajikan nasi dengan telur rebus dan tumis kangkung.', '🥚', NULL, 'Resep Tumis Kangkung Bawang Putih Enak Gurih (Fimela): https://www.fimela.com/food/read/4908994/resep-tumis-kangkung-bawang-putih-enak-gurih', 1);
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (1, 1, 1, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (2, 1, 9, 2, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (3, 1, 19, 100, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (4, 1, 43, 3, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (5, 1, 44, 1, 'pelengkap');
INSERT INTO `menu` (`id`, `nama`, `deskripsi`, `waktu_masak`, `minyak_gram`, `langkah`, `ikon`, `gambar`, `sumber_resep`, `aktif`) VALUES (2, 'Nasi Telur Dadar Sayur', 'Telur dadar isi wortel dan kol tanpa tepung, dimasak dengan sedikit minyak.', 15, 5, 'Parut atau iris halus wortel, iris tipis kol, bawang merah, dan daun bawang.\nKocok telur dengan sejumput garam dan merica, lalu campurkan semua sayuran.\nPanaskan 1 sdt minyak di teflon dengan api kecil, tuang adonan dan ratakan.\nTutup teflon, masak ±3 menit sampai bagian atas set, balik dan masak sebentar lagi.\nPotong-potong dan sajikan dengan nasi.', '🍳', NULL, 'Resep Telur Dadar Sayur Tanpa Tepung yang Tetap Kokoh saat Digulung (Fimela): https://www.fimela.com/food/read/8291871/resep-telur-dadar-sayur-tanpa-tepung-yang-tetap-kokoh-saat-digulung-menu-sarapan-sehat', 1);
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (6, 2, 1, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (7, 2, 9, 2, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (8, 2, 22, 30, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (9, 2, 23, 30, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (10, 2, 42, 2, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (11, 2, 45, 1, 'pelengkap');
INSERT INTO `menu` (`id`, `nama`, `deskripsi`, `waktu_masak`, `minyak_gram`, `langkah`, `ikon`, `gambar`, `sumber_resep`, `aktif`) VALUES (3, 'Nasi Telur Orak-arik Tomat', 'Telur orak-arik lembut dengan tomat yang asam segar. Bisa jadi dalam 15 menit.', 15, 5, 'Potong tomat menjadi 6–8 bagian, cincang bawang putih, iris daun bawang.\nKocok telur dengan sejumput garam. Panaskan 1 sdt minyak, masak telur sambil diaduk sampai setengah matang, sisihkan.\nDi teflon yang sama, tumis bawang putih sampai harum, masukkan tomat dan 2 sdm air, masak sampai tomat agak layu.\nMasukkan kembali telur, beri sedikit gula dan garam, aduk rata lalu taburi daun bawang.\nSajikan dengan nasi.', '🍅', NULL, 'Resep Telur Tomat (IDN Times): https://www.idntimes.com/food/recipe/resep-telur-tomat-00-z5hk4-11qwh0', 1);
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (12, 3, 1, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (13, 3, 9, 2, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (14, 3, 24, 75, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (15, 3, 43, 2, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (16, 3, 45, 1, 'pelengkap');
INSERT INTO `menu` (`id`, `nama`, `deskripsi`, `waktu_masak`, `minyak_gram`, `langkah`, `ikon`, `gambar`, `sumber_resep`, `aktif`) VALUES (4, 'Telur Rebus, Pisang & Susu', 'Sarapan praktis tanpa ribet: cukup rebus telur, tinggal kupas pisang dan tuang susu.', 15, 0, 'Masukkan telur ke panci, tuang air sampai telur terendam ±2 cm.\nDidihkan, lalu kecilkan api dan rebus 10 menit untuk telur matang sempurna.\nAngkat, rendam di air dingin ±5 menit supaya mudah dikupas.\nSajikan bersama 1 buah pisang dan 1 gelas susu.', '🥛', NULL, 'Cara Merebus Telur yang Benar agar Matang Sempurna dan Mudah Dikupas (Alodokter): https://www.alodokter.com/cara-merebus-telur-yang-benar-agar-matang-sempurna-dan-mudah-dikupas', 1);
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (17, 4, 9, 2, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (18, 4, 32, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (19, 4, 40, 1, 'utama');
INSERT INTO `menu` (`id`, `nama`, `deskripsi`, `waktu_masak`, `minyak_gram`, `langkah`, `ikon`, `gambar`, `sumber_resep`, `aktif`) VALUES (5, 'Nasi Orek Tempe & Timun', 'Orek tempe kecap versi tumis (tanpa digoreng dulu), ditemani timun segar.', 20, 5, 'Potong tempe kotak kecil atau batang korek. Iris bawang merah, bawang putih, dan cabai.\nPanaskan 1 sdt minyak, tumis bumbu iris sampai harum.\nMasukkan tempe dan 3 sdm air, aduk dan masak sampai tempe agak kering (±5 menit), tidak perlu digoreng dulu.\nTambahkan kecap, sejumput garam dan gula, aduk sampai bumbu meresap.\nSajikan dengan nasi dan irisan timun.', '🍘', NULL, 'Resep Orak-arik Tempe Kecap (IDN Times): https://www.idntimes.com/food/recipe/prila-arofani/resep-orak-arik-tempe-kecap', 1);
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (20, 5, 1, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (21, 5, 10, 3, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (22, 5, 41, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (23, 5, 25, 50, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (24, 5, 42, 3, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (25, 5, 43, 2, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (26, 5, 44, 2, 'pelengkap');
INSERT INTO `menu` (`id`, `nama`, `deskripsi`, `waktu_masak`, `minyak_gram`, `langkah`, `ikon`, `gambar`, `sumber_resep`, `aktif`) VALUES (6, 'Nasi Tempe Teflon & Sayur Bening Bayam', 'Tempe dipanggang di teflon dengan olesan bumbu, ditemani sayur bening bayam yang segar.', 25, 3, 'Haluskan 1 siung bawang putih dengan garam dan sedikit air, lumuri potongan tempe, diamkan 5 menit.\nOlesi teflon dengan ½ sdt minyak, panggang tempe dengan api sedang sampai kecokelatan di kedua sisi.\nUntuk sayur bening: didihkan 300 ml air dengan irisan bawang merah dan 1 siung bawang putih.\nMasukkan bayam, beri garam dan sedikit gula, masak 1–2 menit saja lalu matikan api supaya bayam tidak terlalu layu.\nSajikan nasi, tempe panggang, dan sayur bening.', '🥬', NULL, 'Resep Tempe Panggang (IDN Times): https://www.idntimes.com/food/recipe/resep-tempe-panggang-00-p3rq2-v6xqkr ; Resep Sayur Bening (IDN Times): https://www.idntimes.com/food/recipe/resep-sayur-bening-1-00-cqkqh-p6xb5s', 1);
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (27, 6, 1, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (28, 6, 10, 3, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (29, 6, 20, 100, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (30, 6, 43, 2, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (31, 6, 42, 2, 'pelengkap');
INSERT INTO `menu` (`id`, `nama`, `deskripsi`, `waktu_masak`, `minyak_gram`, `langkah`, `ikon`, `gambar`, `sumber_resep`, `aktif`) VALUES (7, 'Nasi Tumis Tahu Tempe Sawi', 'Tumis tahu dan tempe dengan sawi hijau, bumbu sederhana, lauk nabati tinggi protein.', 20, 5, 'Potong dadu tahu dan tempe. Potong sawi 3 cm, pisahkan batang dan daunnya. Iris bumbu.\nPanaskan 1 sdt minyak, tumis bawang dan cabai sampai harum.\nMasukkan tahu dan tempe, aduk pelan dan masak 3 menit supaya agak kering.\nMasukkan batang sawi, lalu daunnya, tambahkan kecap, 3 sdm air, dan sejumput garam.\nMasak sampai sawi layu, sajikan dengan nasi.', '🥢', NULL, 'Resep Tumis Tahu dan Sawi Hijau (Fimela): https://www.fimela.com/lifestyle-relationship/read/4280736/resep-tumis-tahu-dan-sawi-hijau', 1);
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (32, 7, 1, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (33, 7, 11, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (34, 7, 10, 2, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (35, 7, 21, 100, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (36, 7, 41, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (37, 7, 42, 2, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (38, 7, 43, 2, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (39, 7, 44, 1, 'pelengkap');
INSERT INTO `menu` (`id`, `nama`, `deskripsi`, `waktu_masak`, `minyak_gram`, `langkah`, `ikon`, `gambar`, `sumber_resep`, `aktif`) VALUES (8, 'Sayur Sop Tahu + Nasi', 'Sop bening isi tahu, kentang, wortel, dan kol. Hangat, ringan, dan mengenyangkan.', 30, 0, 'Potong dadu kentang, wortel, dan tahu. Potong kol kasar. Geprek bawang putih.\nDidihkan 400 ml air dengan bawang putih, masukkan kentang dan wortel, masak 10 menit.\nMasukkan tahu dan kol, beri garam, merica, dan sedikit gula.\nMasak 5 menit lagi sampai sayur empuk, taburi irisan daun bawang.\nSajikan hangat dengan nasi.', '🍲', NULL, 'Resep Sop (IDN Times): https://www.idntimes.com/food/recipe/resep-sop-c1c2-01-9g5pc-4zj8v5', 1);
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (40, 8, 1, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (41, 8, 11, 2, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (42, 8, 3, 50, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (43, 8, 22, 50, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (44, 8, 23, 50, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (45, 8, 43, 2, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (46, 8, 45, 1, 'pelengkap');
INSERT INTO `menu` (`id`, `nama`, `deskripsi`, `waktu_masak`, `minyak_gram`, `langkah`, `ikon`, `gambar`, `sumber_resep`, `aktif`) VALUES (9, 'Sup Ayam Sayur + Nasi', 'Sup bening ayam dengan kentang, wortel, dan kol. Tinggi protein, rendah lemak.', 35, 0, 'Potong dadu ayam, kentang, dan wortel. Potong kol kasar. Iris bawang merah dan bawang putih.\nRebus ayam dalam 500 ml air bersama bawang sampai ayam matang (±15 menit), buang buih di permukaan.\nMasukkan kentang dan wortel, masak 10 menit sampai empuk.\nMasukkan kol, beri garam dan merica, masak 3 menit, lalu taburi daun bawang.\nSajikan dengan nasi.', '🍜', NULL, 'Resep Sup Bening Isi Ayam, Kentang, Wortel (Fimela): https://www.fimela.com/food/read/3734250/resep-sup-bening-isi-ayam-kentang-wortel', 1);
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (47, 9, 1, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (48, 9, 12, 75, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (49, 9, 3, 75, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (50, 9, 22, 50, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (51, 9, 23, 50, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (52, 9, 43, 2, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (53, 9, 42, 2, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (54, 9, 45, 1, 'pelengkap');
INSERT INTO `menu` (`id`, `nama`, `deskripsi`, `waktu_masak`, `minyak_gram`, `langkah`, `ikon`, `gambar`, `sumber_resep`, `aktif`) VALUES (10, 'Nasi Ayam Kecap Teflon & Timun', 'Dada ayam dimasak kecap langsung di teflon tanpa digoreng. Protein paling tinggi di daftar.', 30, 5, 'Iris dada ayam melebar setebal ±1 cm, lumuri bawang putih halus, garam, dan merica, diamkan 10 menit.\nPanaskan 1 sdt minyak di teflon, masak ayam dengan api sedang 4–5 menit per sisi sampai matang.\nTuang kecap dan 2 sdm air, bolak-balik ayam sampai kecap mengental dan melapisi ayam.\nSajikan dengan nasi dan irisan timun.', '🍗', NULL, 'Resep Ayam Bakar Kecap Lezat Pakai Teflon (Fimela): https://www.fimela.com/lifestyle/read/3757708/resep-ayam-bakar-kecap-lezat-pakai-teflon', 1);
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (55, 10, 1, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (56, 10, 12, 120, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (57, 10, 41, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (58, 10, 25, 50, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (59, 10, 43, 2, 'pelengkap');
INSERT INTO `menu` (`id`, `nama`, `deskripsi`, `waktu_masak`, `minyak_gram`, `langkah`, `ikon`, `gambar`, `sumber_resep`, `aktif`) VALUES (11, 'Capcay Ayam + Nasi', 'Tumis aneka sayur dengan potongan dada ayam. Banyak sayur, sedikit minyak.', 25, 5, 'Iris tipis dada ayam. Potong wortel serong tipis, kol dan sawi potong kasar. Cincang bawang putih.\nPanaskan 1 sdt minyak, tumis bawang putih, masukkan ayam dan masak sampai berubah warna.\nMasukkan wortel dan 50 ml air, masak 2 menit, lalu masukkan kol dan sawi.\nBeri garam, merica, dan sedikit gula (saus tiram jika ada), masak sampai sayur layu tapi masih renyah.\nSajikan dengan nasi.', '🥕', NULL, 'Resep Capjay Ayam (Fimela): https://www.fimela.com/lifestyle/read/3772272/resep-capjay-ayam', 1);
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (60, 11, 1, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (61, 11, 12, 50, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (62, 11, 23, 50, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (63, 11, 22, 40, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (64, 11, 21, 50, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (65, 11, 43, 2, 'pelengkap');
INSERT INTO `menu` (`id`, `nama`, `deskripsi`, `waktu_masak`, `minyak_gram`, `langkah`, `ikon`, `gambar`, `sumber_resep`, `aktif`) VALUES (12, 'Nasi Ikan Kembung Teflon & Sambal Tomat', 'Ikan kembung dipanggang di teflon dengan sambal tomat segar. Murah dan kaya omega-3.', 30, 3, 'Bersihkan ikan, kerat kedua sisinya, lumuri bawang putih halus, garam, dan perasan jeruk nipis jika ada. Diamkan 10 menit.\nOlesi teflon dengan ½ sdt minyak, panggang ikan dengan api sedang ±6 menit per sisi sampai matang.\nSambal tomat: iris kecil tomat, bawang merah, dan cabai, beri garam dan sedikit gula, aduk (bisa ditumis sebentar jika suka).\nSajikan ikan dengan nasi, sambal tomat, dan irisan timun.', '🐟', NULL, 'Hanya Pakai Teflon, Resep Ikan Kembung Bakar Sambal Colo-colo (JawaPos): https://www.jawapos.com/wisata-kuliner/015090679/hanya-pakai-teflon-resep-ikan-kembung-bakar-sambal-colo-colo-yang-enak', 1);
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (66, 12, 1, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (67, 12, 13, 100, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (68, 12, 24, 50, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (69, 12, 25, 50, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (70, 12, 44, 2, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (71, 12, 42, 2, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (72, 12, 43, 1, 'pelengkap');
INSERT INTO `menu` (`id`, `nama`, `deskripsi`, `waktu_masak`, `minyak_gram`, `langkah`, `ikon`, `gambar`, `sumber_resep`, `aktif`) VALUES (13, 'Semur Ayam Kentang', 'Semur ayam dengan kentang dan wortel. Sudah ada karbo dari kentang, jadi tidak perlu nasi.', 40, 5, 'Potong ayam, kentang, dan wortel ukuran sedang. Iris bawang merah dan bawang putih.\nPanaskan 1 sdt minyak, tumis bawang sampai harum, masukkan ayam dan aduk sampai berubah warna.\nTuang 300 ml air, masukkan kentang dan wortel, masak dengan api sedang ±20 menit.\nTambahkan kecap, garam, dan merica, masak sampai kuah agak menyusut dan kentang empuk.\nSajikan hangat.', '🥔', NULL, 'Resep Semur Ayam Kecap Kentang (Orami): https://www.orami.co.id/tools/resep/resep-semur-ayam-kecap-kentang', 1);
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (73, 13, 12, 100, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (74, 13, 3, 150, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (75, 13, 22, 50, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (76, 13, 41, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (77, 13, 42, 3, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (78, 13, 43, 2, 'pelengkap');
INSERT INTO `menu` (`id`, `nama`, `deskripsi`, `waktu_masak`, `minyak_gram`, `langkah`, `ikon`, `gambar`, `sumber_resep`, `aktif`) VALUES (14, 'Nasi Goreng Telur Sayur', 'Nasi goreng versi lebih sehat: minyak sedikit, banyak sayur. Enak buat sesekali.', 15, 7, 'Iris bawang merah, bawang putih, dan cabai. Iris tipis kol, sawi, dan wortel.\nPanaskan 1½ sdt minyak, tumis bumbu sampai harum, lalu orak-arik telur di dalamnya.\nMasukkan wortel dan kol, aduk 1 menit, lalu masukkan nasi.\nTambahkan kecap, garam, dan sawi, aduk rata dengan api besar sampai panas merata.\nSajikan.', '🍛', NULL, 'Resep Nasi Goreng dengan Sayur dan Telur (Fimela): https://www.fimela.com/food/read/4049937/resep-nasi-goreng-dengan-sayur-dan-telur', 1);
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (79, 14, 1, 1.5, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (80, 14, 9, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (81, 14, 23, 50, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (82, 14, 22, 30, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (83, 14, 21, 30, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (84, 14, 41, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (85, 14, 42, 3, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (86, 14, 43, 2, 'pelengkap');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (87, 14, 44, 1, 'pelengkap');
INSERT INTO `menu` (`id`, `nama`, `deskripsi`, `waktu_masak`, `minyak_gram`, `langkah`, `ikon`, `gambar`, `sumber_resep`, `aktif`) VALUES (15, 'Mi Rebus Telur Sayur', 'Mi instan kuah ditambah telur dan sawi. Pakai setengah bumbu supaya garamnya tidak berlebihan.', 10, 0, 'Didihkan 400 ml air, masukkan mi dan masak 2 menit.\nMasukkan sawi dan telur (langsung atau dikocok), masak 1–2 menit sampai telur matang.\nTuang ke mangkuk berisi setengah bumbu mi saja, aduk rata.\nTambahkan irisan cabai jika suka, sajikan.', '🍲', NULL, 'Resep Mie Rebus Kuah Spesial Telur (Fimela): https://www.fimela.com/food/read/4886304/resep-mie-rebus-kuah-spesial-telur', 1);
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (88, 15, 2, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (89, 15, 9, 1, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (90, 15, 21, 75, 'utama');
INSERT INTO `menu_bahan` (`id`, `menu_id`, `bahan_id`, `jumlah`, `peran`) VALUES (91, 15, 44, 1, 'pelengkap');
