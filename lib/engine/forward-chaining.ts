// Mesin inferensi FORWARD CHAINING dengan antrian (Queue Q),
// mengikuti algoritma pada materi SBP Pertemuan 9:
//
// 1. Catat semua fakta yang diinput oleh user.
// 2. Catat semua rule yang bagian premisnya menggunakan fakta tersebut ke dalam Queue Q.
// 3. Sampai tidak ada rule pada Q:
//    a) Analisis rule pertama pada Q.
//    b) Jika premis tidak terpenuhi, hapus rule dari Q dan kembali ke a.
//    c) Jika premis terpenuhi:
//       1) Eksekusi rule, catat konklusi dari rule (sebagai fakta baru).
//       2) Cari rule yang menggunakan konklusi tersebut sebagai premis.
//       3) Jika rule belum ada pada Q, catat rule tersebut meskipun premisnya belum sepenuhnya terpenuhi.
//       4) Hapus rule awal dari Q.
// 4. Konklusi akhir diperoleh.
//
// Modul ini tidak tahu apa-apa tentang menu atau bahan: ia hanya bekerja dengan
// kode fakta (A1, P1, ...) dan rule. Karena itu contoh di slide (kasus mata) juga
// bisa dijalankan di sini, lihat scripts/test-engine.ts.

/** Premis rule: kode fakta, atau gabungan AND / OR. */
export type Premis = string | { dan: Premis[] } | { atau: Premis[] };

export type Rule = {
  kode: string; // "R1"
  premis: Premis;
  konklusi: string; // kode fakta, mis. "P1"
};

export type Iterasi = {
  no: number;
  q: string[]; // isi Queue sebelum rule dianalisis
  r: string; // rule yang dianalisis (rule pertama pada Q)
  terpenuhi: boolean;
  k: string | null; // konklusi baru, null jika premis tidak terpenuhi ("-")
  ditambahkan: string[]; // rule yang dimasukkan ke Q karena memakai konklusi tsb
};

export type HasilFC = {
  faktaAwal: string[];
  qAwal: string[];
  iterasi: Iterasi[];
  fakta: string[]; // fakta akhir (fakta awal + konklusi baru, urut sesuai ditemukan)
  konklusiBaru: string[];
  ruleTerpicu: string[];
};

const BATAS_ITERASI = 10_000;

export function atomPremis(p: Premis): string[] {
  if (typeof p === "string") return [p];
  const anak = "dan" in p ? p.dan : p.atau;
  return [...new Set(anak.flatMap(atomPremis))];
}

export function cekPremis(p: Premis, fakta: Set<string>): boolean {
  if (typeof p === "string") return fakta.has(p);
  if ("dan" in p) return p.dan.every((x) => cekPremis(x, fakta));
  return p.atau.some((x) => cekPremis(x, fakta));
}

/** Menulis premis dalam bentuk seperti di slide: (A2 or A6) and A7 */
export function tulisPremis(p: Premis, luar = true): string {
  if (typeof p === "string") return p;
  const [isi, op] = "dan" in p ? [p.dan, " and "] : [p.atau, " or "];
  const teks = isi.map((x) => tulisPremis(x, false)).join(op);
  return luar || isi.length === 1 ? teks : `(${teks})`;
}

export function tulisRule(r: Rule) {
  return `${r.kode} = if ${tulisPremis(r.premis)} then ${r.konklusi}`;
}

export function forwardChaining(rules: Rule[], faktaInput: string[]): HasilFC {
  // Langkah 1: catat fakta dari user
  const faktaAwal = [...new Set(faktaInput)];
  const fakta = new Set(faktaAwal);
  const urutanFakta = [...faktaAwal];

  const penggunaFakta = (f: string) => rules.filter((r) => atomPremis(r.premis).includes(f));

  // Langkah 2: rule yang premisnya memakai fakta user masuk ke Q (urut nomor rule)
  const Q: Rule[] = rules.filter((r) => atomPremis(r.premis).some((a) => fakta.has(a)));
  const qAwal = Q.map((r) => r.kode);

  const iterasi: Iterasi[] = [];
  const ruleTerpicu: string[] = [];
  const konklusiBaru: string[] = [];

  // Langkah 3: proses Q sampai kosong
  while (Q.length > 0 && iterasi.length < BATAS_ITERASI) {
    const snapshot = Q.map((r) => r.kode);
    const rule = Q[0]; // a) rule pertama pada Q

    if (!cekPremis(rule.premis, fakta)) {
      // b) premis tidak terpenuhi → hapus dari Q
      Q.shift();
      iterasi.push({ no: iterasi.length + 1, q: snapshot, r: rule.kode, terpenuhi: false, k: null, ditambahkan: [] });
      continue;
    }

    // c1) eksekusi rule, catat konklusi
    ruleTerpicu.push(rule.kode);
    const baru = !fakta.has(rule.konklusi);
    const ditambahkan: string[] = [];
    if (baru) {
      fakta.add(rule.konklusi);
      urutanFakta.push(rule.konklusi);
      konklusiBaru.push(rule.konklusi);

      // c2–c3) rule yang memakai konklusi ini dimasukkan ke Q jika belum ada.
      // Rule yang konklusinya sudah menjadi fakta tidak dimasukkan lagi (mencegah perulangan).
      for (const r of penggunaFakta(rule.konklusi)) {
        if (!Q.includes(r) && !fakta.has(r.konklusi)) {
          Q.push(r);
          ditambahkan.push(r.kode);
        }
      }
    }
    // c4) hapus rule dari Q
    Q.splice(Q.indexOf(rule), 1);
    iterasi.push({ no: iterasi.length + 1, q: snapshot, r: rule.kode, terpenuhi: true, k: baru ? rule.konklusi : null, ditambahkan });
  }

  // Langkah 4: konklusi akhir
  return { faktaAwal, qAwal, iterasi, fakta: urutanFakta, konklusiBaru, ruleTerpicu };
}
