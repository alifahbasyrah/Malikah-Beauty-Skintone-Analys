# Technical Documentation

## Gambaran Arsitektur

Malikah Beauty adalah aplikasi web React/Vite dengan pemrosesan AI sisi klien. Alur utamanya adalah:

```text
React UI
  -> React Webcam
  -> Human.js / Face Mesh
  -> Validasi posisi wajah dan pencahayaan
  -> Resize 224 x 224
  -> Normalisasi RGB ImageNet
  -> ONNX Runtime Web (WASM)
  -> Softmax dan pemilihan kelas tone
  -> Katalog produk lokal
  -> Supabase (riwayat prediksi)
```

Tidak ada server aplikasi atau API backend khusus dalam repository saat ini.

## Stack Teknologi

| Lapisan | Teknologi |
| --- | --- |
| UI | React 19 |
| Build/dev server | Vite 8 |
| Bahasa | JavaScript ES Modules |
| Styling | CSS |
| Kamera | react-webcam |
| Deteksi wajah | Human.js 3 dan MediaPipe Face Mesh |
| Inferensi ML | ONNX Runtime Web/WASM |
| Model klasifikasi | MobileNetV2 ONNX |
| Database | Supabase/PostgreSQL |
| Tes utilitas | Node.js `node:test` |
| Lint | ESLint |

## Struktur Direktori Utama

```text
public/
  models/
    mobilenetv2_trueskin.onnx
    mobilenetv2_trueskin.onnx.data

src/
  assets/                 Gambar logo dan dashboard
  components/
    CameraScanner.jsx     Kamera, Face Mesh, validasi wajah/cahaya
    HistoryList.jsx       Pembacaan riwayat Supabase
    SkinQuiz.jsx          Jenis kulit dan preferensi pengguna
  utils/
    lightingQuality.js    Penilaian kualitas pencahayaan
    supabaseClient.js     Inisialisasi klien Supabase
  App.jsx                 State, inferensi, rekomendasi, navigasi
  katalog_produk.json     Katalog cushion dan lip
```

## Alur Face Scan

1. Pengguna membuka tab **Face Scan**.
2. Aplikasi memuat model ONNX MobileNetV2 dari `/models`.
3. `CameraScanner` memuat Human.js dari CDN dan melakukan deteksi wajah real-time melalui WebGL.
4. Frame ditentukan valid jika:
   - wajah terdeteksi;
   - pusat wajah tidak menyimpang lebih dari 65 piksel dari pusat canvas pada sumbu X maupun Y;
   - lebar kotak wajah berada antara 230 dan 380 piksel;
   - pencahayaan memenuhi batas yang ditentukan.
5. Tombol kamera aktif hanya setelah posisi dan pencahayaan valid.
6. Setelah penundaan scanning 1,2 detik, aplikasi mengambil screenshot JPEG.
7. Gambar diproses menjadi tensor `1 x 3 x 224 x 224`.
8. Model mengembalikan enam logit, lalu softmax mengubahnya menjadi probabilitas.
9. Hasil terbaik dipilih dan disimpan ke Supabase.
10. Hasil serta rekomendasi ditampilkan di UI.

## Preprocessing

Implementasi pada `src/App.jsx`:

- Foto digambar ke canvas berukuran 224 x 224.
- Piksel RGB dibaca dalam rentang 0-255.
- Setiap kanal dinormalisasi:

```text
R = (R / 255 - 0.485) / 0.229
G = (G / 255 - 0.456) / 0.224
B = (B / 255 - 0.406) / 0.225
```

- Tensor disusun layout NCHW:

```text
[1, 3, 224, 224]
```

Repository tidak membuktikan adanya tahap CLAHE atau pemotongan wajah khusus pada preprocessing. Crop yang tersedia adalah ukuran wajah yang digunakan untuk pemeriksaan pencahayaan, bukan crop yang digunakan sebagai input model.

## Validasi Pencahayaan

`lightingQuality.js` mengambil area wajah berukuran sekitar 60% lebar dan 64% tinggi kotak deteksi. Sampel dicuplik ke canvas 32 x 32 lalu dihitung:

- rata-rata luminance;
- rasio piksel gelap;
- rasio piksel terang;
- perbedaan maksimum antarempat kuadran.

Ambang saat ini:

| Kriteria | Ambang |
| --- | --- |
| Rata-rata luminance minimum | 35 |
| Rata-rata luminance maksimum | 230 |
| Rasio piksel gelap maksimum | 0.45 |
| Rasio piksel terang maksimum | 0.18 |
| Perbedaan antar kuadran maksimum | 55 |

## Rekomendasi Produk

Proses rekomendasi dilakukan sepenuhnya lokal.

### Mapping Tone

| Label model | Kategori katalog |
| --- | --- |
| `pale` | Fair |
| `light` | Light |
| `tan` | Light to Medium |
| `medium` | Medium |
| `brown` | Medium to Deep |
| `dark` | Medium to Deep |

### Cushion

Urutan pemfilteran:

1. Filter kategori `cushion`.
2. Cocokkan `skintone_category` dengan kategori hasil mapping.
3. Gunakan seluruh cushion sebagai fallback jika kategori tone tidak ditemukan.
4. Prioritaskan coverage yang dipilih pengguna, jika tersedia.
5. Cocokkan kata kunci jenis kulit pada `skin_type_recommendation`.
6. Pilih satu contoh per `finish_look`.

Jenis kulit yang dikenali:

- `Kering` -> `dry`
- `Berminyak` -> `oily`
- `Normal` -> `normal`
- `Combination` -> `combination`

Jika tidak ada kecocokan jenis kulit, aplikasi tetap memakai kandidat tone/coverage sebagai fallback.

### Produk Bibir

Urutan pemfilteran:

1. Filter kategori `lip`.
2. Cocokkan `skintone_category` dengan kategori hasil mapping.
3. Gunakan seluruh lip sebagai fallback jika kategori tone tidak ditemukan.
4. Pilih satu contoh per `finish_look`.

Untuk kondisi bibir `dry` atau `dry_cracked`, finish non-matte diurutkan lebih dulu sebagai heuristic. Ini bukan penilaian formula atau verifikasi dermatologis.

## Ketidakpastian Prediksi

Prediksi dianggap tidak pasti jika salah satu kondisi terpenuhi:

- probabilitas teratas kurang dari `0.60`;
- selisih probabilitas teratas dan kedua kurang dari `0.12`.

Jika tidak pasti, UI menampilkan tiga kandidat dengan probabilitas tertinggi. Jika pasti, UI menampilkan satu kandidat utama.

## Model Loading

Sebelum sesi inferensi diterima:

1. Berkas `.onnx.data` diambil melalui fetch.
2. Respons harus HTTP sukses dan memiliki panjang lebih dari nol.
3. ONNX session dibuat dengan data eksternal dan execution provider WASM.
4. Nama input dan output harus tersedia.
5. Tensor probe dijalankan dengan enam kelas yang diharapkan.

Sesi dilepas saat komponen aplikasi tidak lagi aktif atau saat percobaan muat ulang mengganti sesi lama.

## Deployment

Build produksi:

```bash
npm run build
npm run preview
```

Server produksi harus mengirim berkas:

```text
/models/mobilenetv2_trueskin.onnx
/models/mobilenetv2_trueskin.onnx.data
```

Kamera memerlukan `localhost` atau HTTPS pada deployment non-local.

## Konfigurasi Lingkungan

```env
VITE_SUPABASE_URL=<supabase-project-url>
VITE_SUPABASE_ANON_KEY=<publishable-or-anon-key>
```

## Keterbatasan Teknis

- Tidak ada backend untuk autentikasi atau otorisasi pengguna.
- Tidak ada endpoint REST prediksi.
- Riwayat Supabase saat ini tidak dikaitkan dengan identitas pengguna.
- Human.js dimuat dari CDN sehingga butuh koneksi internet.
- ONNX runtime dan bobot model harus tersedia dari server statis.
- Kualitas prediksi dipengaruhi pencahayaan, kamera, makeup, dan filter.
- Hasil model bukan diagnosis medis atau jaminan kecocokan shade.
