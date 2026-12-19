# API Documentation

## Ringkasan

Proyek ini saat ini **tidak menyediakan endpoint HTTP backend khusus** seperti `/api/predict` atau `/api/products`. Seluruh proses analisis AI dijalankan di browser.

Komunikasi aplikasi terhadap layanan eksternal menggunakan:

1. **Supabase REST API** dari Supabase JavaScript Client.
2. **Pemuatan berkas statis** melalui Vite untuk model ONNX dan bobot eksternal.
3. **Aplikasi katalog lokal** dari `src/katalog_produk.json`.
4. **CDN Human.js** untuk memuat model deteksi wajah Human.js.

## Konfigurasi Supabase

Konfigurasi dibuat melalui `src/utils/supabaseClient.js`:

```js
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
```

Variabel lingkungan yang diperlukan:

```env
VITE_SUPABASE_URL=<supabase-project-url>
VITE_SUPABASE_ANON_KEY=<publishable-or-anon-key>
```

Gunakan publishable/anon key saja. Jangan menaruh service-role key atau credential rahasia pada variabel `VITE_*`.

## Tabel Riwayat

### Membaca Riwayat

Operasi sumber:

```js
supabase
  .from("skin_tone_logs")
  .select("*")
  .order("created_at", { ascending: false });
```

Respons Supabase berisi objek baris tabel `skin_tone_logs`. UI menampilkan:

- `created_at`
- `predicted_tone`
- `confidence_score`

### Menyimpan Hasil Prediksi

Operasi sumber:

```js
supabase.from("skin_tone_logs").insert({
  predicted_tone: result.tone,
  confidence_score: result.confidence,
  skin_type: skinType,
});
```

Contoh payload:

```json
{
  "predicted_tone": "medium",
  "confidence_score": 0.74,
  "skin_type": "Normal"
}
```

## Form Data Inferensi

Aplikasi tidak menerima data JSON melalui endpoint. Berikut adalah alur input yang digunakan pada inferensi lokal:

| Nama | Sumber | Bentuk |
| --- | --- | --- |
| Foto wajah | React Webcam | JPEG data URL |
| Jenis kulit | Pemilihan pengguna | `Kering`, `Berminyak`, `Normal`, atau `Combination` |
| Coverage cushion | Pemilihan pengguna | `light`, `medium`, `full`, atau kosong |
| Kondisi bibir | Pemilihan pengguna | `normal`, `dry`, `dry_cracked`, atau kosong |

## Operasi Model Lokal

Model dimuat dengan:

```http
GET /models/mobilenetv2_trueskin.onnx
GET /models/mobilenetv2_trueskin.onnx.data
```

Model dijalankan ONNX Runtime Web menggunakan execution provider `wasm`.

### Tensor Input

```json
{
  "shape": [1, 3, 224, 224],
  "dtype": "float32",
  "layout": "NCHW",
  "normalization": "ImageNet mean/std"
}
```

### Tensor Output

Output memiliki enam nilai logit. Urutan label adalah:

```text
["brown", "dark", "light", "medium", "pale", "tan"]
```

Contoh hasil analisis JavaScript:

```json
{
  "tone": "medium",
  "confidence": 0.74,
  "isUncertain": false,
  "candidateTones": [
    {
      "tone": "medium",
      "confidence": 0.74,
      "mappedTone": "Medium"
    }
  ],
  "classScores": [
    { "tone": "medium", "confidence": 0.74 }
  ]
}
```

Nilai output menjadi probabilitas setelah softmax. Output bukan respons HTTP.

## Antarmuka Katalog Produk

Katalog dibaca sebagai modul JSON lokal, bukan API:

```js
import katalogProduk from "./katalog_produk.json";
```

Dokumen katalog berisi 76 catatan: 26 cushion dan 50 lip. Setiap catatan dapat memiliki field:

- `brand`
- `category`
- `product_name`
- `shade_number`
- `shade_code_name`
- `skintone_category`
- `undertone_category`
- `color_family`
- `skin_type_recommendation`
- `finish_look`
- `hex_code`
- `lab_L`
- `lab_A`
- `lab_B`
- `coverage`
- `data_source`
- `source_url`
- `notes`

## Penanganan Kesalahan

Kesalahan umum yang ditangani UI:

| Kondisi | Perilaku |
| --- | --- |
| Model tidak dapat dimuat | Menampilkan pesan model ONNX tidak dapat digunakan dan tombol muat ulang |
| Gagal mengambil foto | Menampilkan pesan foto gagal dimuat |
| Output model tidak sesuai enam kelas | Menolak analisis dan menampilkan pesan kesalahan |
| Gagal menyimpan Supabase setelah prediksi berhasil | Menampilkan bahwa hasil tersedia tetapi gagal disimpan |
| Gagal mengambil riwayat | Menampilkan pesan riwayat tidak dapat dimuat |
| Kamera atau wajah tidak valid | Memblokir tombol ambil foto |

Tidak ada autentikasi pengguna, JWT, atau API key aplikasi di lapisan backend pada implementasi saat ini. Keamanan akses Supabase bergantung pada policy dan konfigurasi Row Level Security proyek.
