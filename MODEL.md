# Model Documentation

## Model Utama

| Item | Detail |
| --- | --- |
| Nama berkas | `mobilenetv2_trueskin.onnx` |
| Bobot eksternal | `mobilenetv2_trueskin.onnx.data` |
| Lokasi publik | `/models/` |
| Arsitektur | MobileNetV2 |
| Framework inferensi | ONNX Runtime Web |
| Execution provider | `wasm` |
| Jumlah kelas | 6 |

Model digunakan untuk mengklasifikasikan tone kulit dari foto wajah yang diambil pengguna.

## Kelas Keluaran

Urutan output logit pada implementasi saat ini adalah:

```text
0  brown
1  dark
2  light
3  medium
4  pale
5  tan
```

Urutan ini bersifat penting dan tidak boleh diubah tanpa menyesuaikan kode pemetaan.

## Mapping ke Katalog

| Label model | Kategori katalog |
| --- | --- |
| `pale` | Fair |
| `light` | Light |
| `tan` | Light to Medium |
| `medium` | Medium |
| `brown` | Medium to Deep |
| `dark` | Medium to Deep |

Mapping ini bukan skala warna kulit universal; mapping hanya digunakan untuk pencocokan data produk lokal.

## Input Model

Input ONNX yang dipakai aplikasi:

```text
shape  : [1, 3, 224, 224]
dtype  : float32
layout : NCHW
```

Artinya:

- batch = 1;
- kanal = RGB;
- tinggi = 224 piksel;
- lebar = 224 piksel.

Foto JPEG diproses menjadi canvas 224 x 224, lalu RGB dinormalisasi menggunakan parameter ImageNet:

| Kanal | Mean | Standard deviation |
| --- | --- | --- |
| R | 0.485 | 0.229 |
| G | 0.456 | 0.224 |
| B | 0.406 | 0.225 |

## Output dan Softmax

Model mengeluarkan enam logit. Kode aplikasi menerapkan softmax stabil:

```text
e_i = exp(logit_i - max(logits))
probability_i = e_i / sum(e)
```

Kelas dengan probabilitas tertinggi menjadi hasil utama. Kelas diurutkan dari probabilitas tertinggi ke terendah.

Contoh:

```json
[
  { "tone": "medium", "confidence": 0.74 },
  { "tone": "tan", "confidence": 0.13 },
  { "tone": "light", "confidence": 0.07 },
  { "tone": "brown", "confidence": 0.03 },
  { "tone": "pale", "confidence": 0.02 },
  { "tone": "dark", "confidence": 0.01 }
]
```

Nilai pada contoh bersifat ilustratif dan bukan hasil model nyata.

## Ambang Ketidakpastian

Implementasi menandai hasil tidak pasti jika:

```text
topConfidence < 0.60
atau
topConfidence - secondConfidence < 0.12
```

Jika tidak pasti, aplikasi menampilkan tiga kandidat teratas. Jika pasti, aplikasi menampilkan satu kandidat.

Skor ini adalah probabilitas prediksi model, bukan akurasi pengujian, confidence interval, atau kepastian medis.

## Preprocessing dan Deteksi Wajah

Pipeline deteksi menggunakan Human.js:

- deteksi wajah aktif;
- face mesh aktif;
- rotasi deteksi aktif;
- iris dan body/hand detector tidak aktif.

Validasi kamera memeriksa:

- keberadaan wajah;
- posisi tengah wajah;
- lebar kotak wajah;
- kualitas pencahayaan pada sampel wajah.

Namun, foto yang dikirim ke model saat ini adalah screenshot penuh yang setelah itu diresize menjadi 224 x 224. Repository tidak memiliki bukti implementasi crop wajah khusus atau tahap CLAHE pada input model.

## Bobot Eksternal

Model terdiri atas dua berkas:

```text
mobilenetv2_trueskin.onnx
mobilenetv2_trueskin.onnx.data
```

Bobot eksternal harus dimuat secara eksplisit dan diberikan ke ONNX Runtime melalui opsi `externalData`:

```js
externalData: [
  {
    path: "mobilenetv2_trueskin.onnx.data",
    data: externalWeights,
  },
]
```

Jika salah satu berkas hilang atau tidak cocok, inferensi tidak dapat dijalankan dengan benar.

## Validasi Muat dan Probe

Pada startup:

1. Berkas bobot eksternal di-fetch.
2. Berkas harus memiliki isi.
3. Sesi ONNX dibuat.
4. Nama input/output diperiksa.
5. Tensor probe `float32` berukuran `1 x 3 x 224 x 224` dijalankan.
6. Output probe wajib memiliki enam nilai.
7. Softmax diuji agar tidak menghasilkan NaN/Infinity.

Jika validasi gagal, sesi dilepas dan UI menampilkan opsi muat ulang.

## Dataset dan Akurasi

Nama berkas dan label kode menunjukkan model dilatih untuk dataset TrueSkin, tetapi repository saat ini **tidak menyertakan**:

- dataset asli;
- train/validation/test split;
- script pelatihan;
- notebook pelatihan;
- confusion matrix;
- metrik precision/recall/F1 per kelas;
- prosedur evaluasi independen.

Tampilan proyek pada referensi desain menyebutkan kisaran akurasi sekitar 66-67%. Angka tersebut tidak dapat diverifikasi dari berkas source di repository dan sebaiknya tidak dipresentasikan sebagai benchmark resmi.

## Pengaruh pada Rekomendasi

Model hanya memprediksi label tone. Jenis kulit, undertone, coverage, dan kondisi bibir tidak diprediksi oleh model:

- jenis kulit berasal dari pilihan pengguna;
- coverage berasal dari pilihan pengguna;
- kondisi bibir berasal dari pilihan pengguna;
- undertone bukan hasil model.

Pemetaan hasil tone digunakan untuk memfilter katalog cushion dan lip.

## Catatan Penggunaan Aman

Model dapat dipengaruhi oleh:

- pencahayaan terlalu gelap atau terlalu terang;
- cahaya tidak merata;
- makeup tebal atau filter;
- jarak dan sudut wajah;
- kualitas kamera;
- warna render browser.

Aplikasi menampilkan hasil sebagai perkiraan dan tetap menyarankan swatch langsung pada area rahang serta pengecekan setelah oksidasi.
