# Malikah Beauty

Malikah Beauty adalah aplikasi web untuk membantu pengguna mengenali tone kulit dan menemukan rekomendasi cushion serta produk bibir yang sesuai. Analisis dilakukan di browser melalui model ONNX, sedangkan deteksi posisi wajah dan kualitas pencahayaan menggunakan Human/WebGL.

## Fitur Utama

- **Dashboard** - Ringkasan dan pintasan untuk membuka halaman Face Scan.
- **Face Scan** - Mengambil foto wajah melalui kamera browser.
- **Validasi wajah** - Memeriksa posisi wajah di dalam oval, jarak wajah ke kamera, serta pencahayaan.
- **Analisis tone kulit** - Mengklasifikasikan wajah ke dalam enam kelas: `brown`, `dark`, `light`, `medium`, `pale`, dan `tan`.
- **Penilaian keyakinan** - Menampilkan hasil tunggal atau tiga kemungkinan teratas ketika skor model belum cukup meyakinkan.
- **Rekomendasi produk** - Memfilter cushion berdasarkan kategori tone, jenis kulit, dan coverage; serta mengelompokkan produk bibir berdasarkan finish.
- **Riwayat analisis** - Menyimpan dan menampilkan hasil prediksi serta skor keyakinan melalui Supabase.

## Cara Kerja

1. Pengguna memilih jenis kulit dan preferensi cushion atau kondisi bibir secara opsional.
2. Human mendeteksi wajah, memeriksa posisi, dan menilai kualitas cahaya secara real-time.
3. Foto yang diambil diproses menjadi tensor berukuran `224 x 224`.
4. Model ONNX MobileNetV2 memprediksi probabilitas untuk enam kelas tone kulit.
5. Aplikasi memetakan kelas tone ke kategori katalog produk.
6. Cushion dan produk bibir direkomendasikan dari data katalog lokal berdasarkan kriteria yang tersedia.

> Hasil aplikasi adalah perkiraan AI, bukan diagnosis medis atau jaminan kecocokan shade. Pengguna tetap disarankan melakukan swatch pada area rahang dan memperhatikan oksidasi serta pencahayaan.

## Teknologi

- React 19
- Vite
- JavaScript
- ONNX Runtime Web/WASM
- MobileNetV2 ONNX
- Human.js dan MediaPipe Face Mesh
- TensorFlow.js/TFJS
- React Webcam
- Supabase
- ESLint

## Struktur Proyek

```text
malikah-beauty-main/
├── public/
│   └── models/
│       ├── mobilenetv2_trueskin.onnx
│       └── mobilenetv2_trueskin.onnx.data
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── CameraScanner.jsx
│   │   ├── HistoryList.jsx
│   │   └── SkinQuiz.jsx
│   ├── utils/
│   │   └── supabaseClient.js
│   ├── App.jsx
│   ├── App.css
│   └── katalog_produk.json
├── .env.local
└── package.json
```

## Persyaratan

- Node.js versi LTS yang mendukung Vite 8
- npm
- Kamera perangkat
- Browser modern dengan dukungan WebGL dan kamera
- Proyek Supabase dengan tabel `skin_tone_logs`

## Instalasi dan Menjalankan

```bash
npm install
npm run dev
```

Buka alamat yang ditampilkan Vite, biasanya `http://localhost:5173`.

Izin kamera akan diminta saat pengguna membuka Face Scan. Untuk akses kamera pada perangkat lain atau deployment, gunakan HTTPS atau localhost.

## Konfigurasi Supabase

Buat file `.env.local` di root proyek:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable-or-anon-key>
```

Jangan menulis service-role key atau credential rahasia apa pun di variabel `VITE_*`. Kunci tersebut dapat terlihat oleh pengguna browser.

Riwayat membaca dan menulis tabel Supabase `skin_tone_logs`. Struktur minimum yang digunakan aplikasi adalah:

| Kolom | Tipe yang sesuai | Keterangan |
| --- | --- | --- |
| `id` | UUID atau tipe primary key | Pengidentifikasi riwayat |
| `created_at` | timestamp | Waktu penyimpanan |
| `predicted_tone` | text | Label tone hasil model |
| `confidence_score` | numeric/double | Nilai keyakinan model |
| `skin_type` | text | Pilihan pengguna, bukan hasil AI |

Pastikan Row Level Security dan kebijakan Supabase mengizinkan operasi yang dibutuhkan aplikasi.

## Perintah Pengembangan

```bash
npm run dev      # Menjalankan server pengembangan
npm run build    # Membuat build produksi ke folder dist
npm run preview  # Meninjau build produksi secara lokal
npm run lint     # Memeriksa kode dengan ESLint
```

## Catatan Model dan Rekomendasi

- Model memuat berkas bobot utama dan berkas bobot eksternal dari `/models`.
- Terdapat ambang ketidakpastian untuk meningkatkan transparansi: jika keyakinan teratas terlalu rendah atau terlalu berdekatan dengan pilihan kedua, aplikasi menampilkan tiga kandidat.
- AI hanya memprediksi tone kulit. AI tidak menilai jenis kulit, undertone, coverage, kondisi bibir, atau masalah kulit lain.
- Jenis kulit, coverage, dan keadaan bibir berasal dari pilihan pengguna.
- Rekomendasi didasarkan pada data `src/katalog_produk.json` dan tidak menjamin kecocokan shade atau hasil akhir pada semua orang.
- Untuk bibir kering atau pecah-pecah, finish non-matte diprioritaskan hanya sebagai perkiraan dari data finish, bukan penilaian formula produk.

## Build Produksi

```bash
npm run build
npm run preview
```

Pastikan berkas model dalam folder `public/models` tersedia pada server produksi. Tanpa berkas model dan bobot eksternalnya, proses Face Scan tidak dapat dijalankan.
