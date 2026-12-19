# Database Documentation

## Platform

Database yang digunakan aplikasi adalah Supabase/PostgreSQL. Integrasi klien terdapat pada `src/utils/supabaseClient.js`.

Aplikasi menyimpan dan membaca riwayat melalui tabel:

```text
skin_tone_logs
```

Model dan katalog produk saat ini tidak disimpan di database; model tersimpan sebagai berkas ONNX pada `public/models`, sedangkan katalog tersimpan sebagai JSON pada `src/katalog_produk.json`.

## Tabel `skin_tone_logs`

### Kolom yang Digunakan Kode

| Kolom | Tipe yang Direkomendasikan | Wajib | Keterangan |
| --- | --- | --- | --- |
| `id` | `uuid` atau `bigint` | Ya | Primary key baris riwayat |
| `created_at` | `timestamptz` | Ya | Waktu riwayat dibuat |
| `predicted_tone` | `text` | Ya | Salah satu dari `brown`, `dark`, `light`, `medium`, `pale`, `tan` |
| `confidence_score` | `double precision`/`numeric` | Ya | Probabilitas softmax tertinggi, idealnya rentang `0` sampai `1` |
| `skin_type` | `text` | Tidak | Pilihan pengguna: `Kering`, `Berminyak`, `Normal`, atau `Combination` |

### SQL Contoh Pembuatan Tabel

```sql
create table public.skin_tone_logs (
  id uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  predicted_tone text not null,
  confidence_score double precision not null,
  skin_type text null,

  constraint skin_tone_logs_pkey primary key (id),
  constraint skin_tone_logs_predicted_tone_check
    check (predicted_tone in ('brown', 'dark', 'light', 'medium', 'pale', 'tan')),
  constraint skin_tone_logs_confidence_check
    check (confidence_score >= 0 and confidence_score <= 1)
);
```

Catatan: kode hanya mengasumsikan kolom minimum di atas. Jangan menambahkan constraint yang ketat secara tidak terencana jika database deployment sudah memiliki data lama dengan format skor persentase `0-100`.

## Operasi

### Insert

Dipanggil setelah prediksi selesai dan sebelum aplikasi menampilkan status akhir:

```sql
insert into public.skin_tone_logs (
  predicted_tone,
  confidence_score,
  skin_type
) values (
  'medium',
  0.74,
  'Normal'
);
```

### Select

Riwayat diurutkan dari yang terbaru:

```sql
select *
from public.skin_tone_logs
order by created_at desc;
```

UI saat ini tidak melakukan filter berdasarkan pengguna karena aplikasi belum memiliki identitas pengguna yang terhubung ke data.

## Row Level Security

Karena integrasi menggunakan anon/publishable key, setiap operasi harus memiliki policy RLS yang cocok pada tabel `skin_tone_logs`.

Contoh non-final untuk aplikasi demonstrasi:

```sql
alter table public.skin_tone_logs enable row level security;

create policy "Allow insert analysis results"
on public.skin_tone_logs
for insert
to anon, authenticated
with check (true);

create policy "Allow read analysis history"
on public.skin_tone_logs
for select
to anon, authenticated
using (true);
```

Policy `using (true)` membuat semua riwayat dapat dibaca oleh siapa pun yang memiliki anon key. Untuk produksi, lebih aman menambahkan kolom `user_id` dan membatasi baris berdasarkan `auth.uid()`. Tanpa autentikasi, riwayat bersifat publik atau bersama.

## ERD Ringkas

```text
┌──────────────────────────────────────────┐
│           skin_tone_logs                 │
├──────────────────────────────────────────┤
│ id                 UUID/PK               │
│ created_at          TIMESTAMPTZ          │
│ predicted_tone      TEXT                 │
│ confidence_score    DOUBLE PRECISION     │
│ skin_type           TEXT (nullable)      │
└──────────────────────────────────────────┘
```

Tidak ada relasi Foreign Key pada implementasi saat ini.

## Data Katalog Produk

Walaupun bukan tabel database, data `katalog_produk.json` memengaruhi rekomendasi dan perlu diperlakukan sebagai sumber referensi terstruktur.

Contoh shape:

```json
{
  "brand": "Wardah",
  "category": "cushion",
  "product_name": "Colorfit Perfect Glow Cushion",
  "shade_number": "42N",
  "shade_code_name": "42N Neutral Sand",
  "skintone_category": "Medium",
  "undertone_category": "Neutral",
  "skin_type_recommendation": "Normal to Dry",
  "finish_look": "Glow",
  "coverage": "medium",
  "lab_L": 75.51,
  "lab_A": 27.89,
  "lab_B": 31.5
}
```

Ringkasan katalog:

- Total: 76 catatan
- Kategori cushion: 26 catatan
- Kategori lip: 50 catatan
- Brand yang tercatat pada data saat ini: Wardah

## Konfigurasi Lingkungan

```env
VITE_SUPABASE_URL=<supabase-project-url>
VITE_SUPABASE_ANON_KEY=<publishable-or-anon-key>
```

Nilai anon/publishable dapat terbaca di browser. Jangan pernah memasukkan service-role key ke kode frontend atau berkas `.env.local`.
