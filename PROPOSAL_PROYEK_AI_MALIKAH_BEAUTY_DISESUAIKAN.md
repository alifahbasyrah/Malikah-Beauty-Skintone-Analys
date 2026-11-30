# BAGIAN I — IDENTITAS PROYEK

## A. Identitas Proyek

### A.1. Informasi Umum Proyek

| Item | Keterangan |
| --- | --- |
| Nama Proyek | Implementasi Artificial Intelligence untuk Personal Color Analysis Berbasis Citra Wajah pada Malikah Beauty Care |
| Judul Proyek | Implementasi Artificial Intelligence untuk Personal Color Analysis Berbasis Citra Wajah pada Malikah Beauty Care |
| Program Studi | Teknik Informatika |
| Fakultas | Sains dan Teknologi |
| Mata Kuliah | Proyek Informatika |
| Semester | 6 |
| Tahun Akademik | 2026-2027 |
| Dosen Pengampu/Pembimbing | (isi sesuai penetapan dosen) |
| Jenis Proyek | Kelompok |
| Konsentrasi | Artificial Intelligence |
| Jenis Pengembangan | Aplikasi web + integrasi model AI (ONNX inference di browser) |
| Status | Proposal / implementasi awal aplikasi |

### A.2. Identitas Tim Proyek

| No | NIM | Nama Lengkap | Status | Peran | Tugas Utama |
| --- | --- | --- | --- | --- | --- |
| 1 | 452024618 | Alifah Basyrah Marsani | Ketua | Project Leader | Koordinasi proyek, integrasi kebutuhan dan pengembangan |
| 2 | 452024618 | Nada Lahfah Diha | Anggota | (isi) | (isi) |
| 3 | 452024618100 | Siti Adelia Saharani | Anggota | (isi) | (isi) |
| 4 | (isi) | Zharifah Zahra Salsabila | Anggota | (isi) | (isi) |

> Catatan: lengkapi NIM/peran/tugas yang belum terisi sesuai data tim sebenarnya.

### A.2.1. Pembagian Tugas (ringkasan)

| Nama | Analisis | Data | UI/UX | Backend/Integrasi | AI/ML | Testing | Dokumentasi |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Alifah Basyrah Marsani | ☐ | ☒ | ☐ | ☒ | ☐ | ☐ | ☐ |
| Nada Lahfah Diha | (isi) | (isi) | (isi) | (isi) | (isi) | (isi) | (isi) |
| Siti Adelia Saharani | (isi) | (isi) | (isi) | (isi) | (isi) | (isi) | (isi) |
| Zharifah Zahra Salsabila | (isi) | (isi) | (isi) | (isi) | (isi) | (isi) | (isi) |

### B. Informasi Mitra

| Item | Keterangan |
| --- | --- |
| Website | (isi jika ada) |
| Stakeholder Utama | Unida Entrepreneur Center / Malikah Beauty Care (sesuaikan) |

### C.2. Peran Mitra

| Peran | Keterangan |
| --- | --- |
| Penyedia kebutuhan | Malikah Beauty Care memberikan kebutuhan rekomendasi produk makeup |
| Pengguna sistem | Staf/calon konsumen Malikah Beauty Care |
| Validator | (isi) |
| Penyedia fasilitas | Malikah Beauty Care menyediakan tempat/akses observasi dan informasi katalog produk |
| Calon pengguna produk | Mahasiswi Unida Gontor Putri dan calon konsumen Malikah Beauty Care |

---

# BAGIAN II — DESKRIPSI PROYEK

## Judul Proyek
Implementasi Artificial Intelligence untuk Personal Color Analysis Berbasis Citra Wajah pada Malikah Beauty Care

## Ringkasan
Pemilihan produk makeup, khususnya cushion dan produk bibir, sering kali masih dilakukan berdasarkan perkiraan visual sehingga pengguna kesulitan menentukan pilihan shade yang sesuai dengan warna kulit. Proyek ini mengembangkan aplikasi web **Malikah Beauty** yang memanfaatkan teknologi **computer vision** dan **inference model AI berbasis citra** untuk membantu mengidentifikasi kategori *skin tone* dari foto wajah dan menghubungkannya dengan rekomendasi produk makeup.

Pada implementasi saat ini, sistem melakukan deteksi dan panduan posisi wajah secara real-time di browser menggunakan **@vladmandic/human (WebGL)** melalui kamera, memeriksa kualitas pencahayaan pada area wajah, lalu menjalankan inferensi model **ONNX MobileNetV2 TrueSkin** (`mobilenetv2_trueskin.onnx`) menggunakan **onnxruntime-web (WASM)** langsung di sisi klien. Model memprediksi 6 kelas tone kulit (*pale, light, tan, medium, brown, dark*) beserta skor keyakinan (softmax) dan menampilkan kandidat teratas bila hasil belum cukup meyakinkan.

Hasil prediksi dipetakan ke kategori katalog (Fair, Light, Light to Medium, Medium, Medium to Deep) dan dicocokkan dengan **katalog produk lokal (JSON)** untuk memberikan rekomendasi cushion dan produk bibir berdasarkan tone, *finish*, pilihan *coverage*, serta informasi jenis kulit/keadaan bibir yang diisi pengguna (bukan hasil deteksi AI). Aplikasi menyediakan fitur dashboard, pemindaian wajah, kuis/preferensi pengguna, hasil analisis beserta transparansi keterbatasan, dan riwayat analisis yang disimpan ke **Supabase** (`skin_tone_logs`). Luaran proyek berupa aplikasi web, integrasi model inference, logika rekomendasi produk, dan dokumentasi/pengujian.

## Pendahuluan
Perkembangan teknologi Artificial Intelligence (AI), khususnya computer vision dan pemrosesan citra, membuka peluang untuk membantu pengguna mengenali karakteristik visual dari citra wajah. Dalam konteks kecantikan, salah satu tantangan umum adalah menentukan shade produk *complexion* (misalnya cushion) yang mendekati warna kulit pengguna. Penilaian manual mudah dipengaruhi pencahayaan, kamera, dan persepsi individu sehingga hasil pencocokan sering kurang konsisten.

Proyek ini mengusulkan pengembangan sistem berbasis AI pada Malikah Beauty Care untuk mengklasifikasikan *skin tone* dari citra wajah dan menyajikan rekomendasi produk makeup yang relevan. Sistem memandu pengguna mengambil foto wajah dengan posisi dan pencahayaan yang lebih layak, melakukan pra-pemrosesan citra, menjalankan inferensi model klasifikasi citra di browser, lalu menampilkan hasil prediksi beserta catatan keterbatasan dan rekomendasi produk.

Solusi yang dikembangkan berfokus pada integrasi hasil klasifikasi tone dengan katalog produk Malikah Beauty Care serta preferensi pengguna (jenis kulit, coverage, kondisi bibir) sebagai pertimbangan tambahan. Dengan demikian, aplikasi tidak hanya menampilkan label prediksi, tetapi juga membantu pengguna menelusuri pilihan produk secara lebih terarah dan transparan.

## C.1. Latar Belakang
Pemilihan produk makeup yang sesuai dengan warna kulit merupakan tantangan bagi konsumen. Ketidaksesuaian shade dapat membuat hasil riasan kurang sesuai harapan. Pada Malikah Beauty Care, proses pencocokan warna produk masih dapat bergantung pada perkiraan manual, sementara tampilan warna pada foto dipengaruhi kondisi pencahayaan dan perangkat kamera.

Berdasarkan kondisi tersebut, diperlukan solusi informatika yang membantu mengidentifikasi kategori *skin tone* secara lebih terstruktur dari citra wajah. Teknologi AI/computer vision dipilih karena mampu mempelajari pola visual pada citra untuk tugas klasifikasi. Pada implementasi saat ini, deteksi wajah dan panduan pengambilan gambar dilakukan di browser, diikuti inferensi model ONNX untuk memprediksi kategori tone. Hasil prediksi kemudian dicocokkan dengan data katalog produk, sementara jenis kulit dan preferensi produk diperoleh dari input pengguna.

Proyek dikembangkan dalam bentuk aplikasi web agar mudah diakses calon konsumen melalui browser yang mendukung kamera. Pengembangan mencakup integrasi model, logika rekomendasi, penyimpanan riwayat hasil, serta pengujian dan evaluasi untuk mengetahui kemampuan dan keterbatasan sistem.

## D. Identifikasi Masalah
1. Konsumen kesulitan menentukan kategori *skin tone* dan memilih shade produk makeup (terutama cushion/produk bibir) secara objektif.
2. Pencocokan manual rentan dipengaruhi persepsi, pencahayaan, dan keterbatasan informasi produk.
3. Belum tersedia aplikasi yang mengintegrasikan panduan pemindaian wajah, klasifikasi *skin tone* berbasis citra, dan rekomendasi produk berdasarkan katalog Malikah Beauty Care dalam satu alur yang mudah digunakan.
4. Hasil prediksi AI memiliki ketidakpastian (misalnya skor keyakinan rendah atau selisih antar kelas kecil) sehingga perlu ditampilkan secara transparan beserta saran verifikasi (uji shade).

## F. Rumusan Masalah
1. Bagaimana merancang dan mengimplementasikan aplikasi web yang dapat memandu pengambilan citra wajah dan mengklasifikasikan kategori *skin tone* menggunakan model AI secara langsung di browser?
2. Bagaimana mengintegrasikan hasil klasifikasi *skin tone* dengan katalog produk Malikah Beauty Care serta preferensi pengguna untuk menghasilkan rekomendasi produk makeup yang relevan?
3. Bagaimana menyajikan hasil prediksi, tingkat keyakinan, dan keterbatasan model secara transparan kepada pengguna?
4. Bagaimana menguji dan mengevaluasi fungsionalitas serta kinerja model/sistem klasifikasi *skin tone* pada aplikasi?

## G. Tujuan Proyek

### G.1. Tujuan Umum
Mengembangkan aplikasi web berbasis Artificial Intelligence untuk mengklasifikasikan *skin tone* dari citra wajah dan memberikan rekomendasi produk makeup pada Malikah Beauty Care.

### G.2. Tujuan Khusus
1. Menganalisis kebutuhan sistem, alur pengguna, dan data (model, katalog produk, penyimpanan riwayat) untuk fitur klasifikasi *skin tone* dan rekomendasi.
2. Menerapkan computer vision di browser untuk deteksi wajah, panduan posisi (oval/frame), dan pemeriksaan kualitas pencahayaan sebelum pengambilan foto.
3. Mengintegrasikan model klasifikasi *skin tone* format ONNX (MobileNetV2 TrueSkin, 6 kelas) menggunakan onnxruntime-web untuk inferensi di sisi klien.
4. Mengimplementasikan logika pemetaan hasil prediksi ke kategori katalog dan pencocokan produk (cushion/lip) berdasarkan tone, finish, coverage, dan preferensi pengguna.
5. Menyediakan antarmuka hasil analisis yang transparan (skor keyakinan, kondisi tidak yakin, batasan AI, saran swatch/oksidasi) serta penyimpanan riwayat analisis ke Supabase.
6. Melakukan pengujian fungsional, pengujian performa dasar, dan evaluasi perilaku/keluaran model sesuai metrik dan skenario yang ditetapkan.

## H. Manfaat Proyek

### H.1. Manfaat bagi Pengguna
- Membantu pengguna memperoleh perkiraan kategori *skin tone* dari citra wajah.
- Mempermudah eksplorasi rekomendasi produk makeup berdasarkan hasil prediksi dan preferensi.
- Mengurangi ketergantungan pada tebakan semata melalui panduan pemindaian dan informasi transparansi hasil.
- Memberikan pengalaman pemilihan produk yang lebih praktis melalui aplikasi web.

### H.2. Manfaat bagi Mitra
- Mendukung Malikah Beauty Care dalam menyediakan layanan bantuan pemilihan produk berbasis digital.
- Memanfaatkan katalog produk secara lebih terstruktur dalam sistem rekomendasi.
- Menjadi dasar pengembangan layanan digital lanjutan.

### H.3. Manfaat Akademik
- Penerapan AI/computer vision dan integrasi model inference di aplikasi web.
- Pengalaman pengembangan sistem end-to-end: UI, pemrosesan citra, inferensi, rekomendasi, penyimpanan data, dan pengujian.
- Referensi proyek informatika pada domain beauty-tech.

### H.4. Manfaat bagi Institusi
- Mendukung penerapan teknologi AI dalam proyek mahasiswa Teknik Informatika.
- Menambah portofolio inovasi digital kolaboratif dengan mitra.

## I. Ruang Lingkup dan Batasan

### I.1. Ruang Lingkup
- **Objek:** Citra wajah pengguna yang diambil melalui kamera browser untuk klasifikasi *skin tone*.
- **Pengguna:** Calon konsumen/pengguna yang ingin mengetahui perkiraan kategori *skin tone* dan rekomendasi produk makeup.
- **Proses:** Akses kamera, deteksi/panduan posisi wajah, pemeriksaan kualitas pencahayaan, pengambilan foto, pra-pemrosesan citra (resize 224×224, normalisasi ImageNet, format NCHW), inferensi model ONNX, perhitungan probabilitas softmax, penentuan keyakinan/ketidakpastian, pemetaan ke kategori katalog, pencocokan rekomendasi produk, dan penyimpanan riwayat.
- **Data:** (1) Berkas model `mobilenetv2_trueskin.onnx` dan bobot eksternal `.onnx.data`; (2) katalog produk `katalog_produk.json`; (3) input preferensi pengguna (jenis kulit, coverage cushion, kondisi bibir); (4) log hasil analisis di Supabase.
- **Fitur utama (saat ini):** Dashboard, Face Scan dengan panduan oval/mesh dan validasi pencahayaan, analisis *skin tone* (6 kelas) beserta confidence dan kandidat alternatif saat tidak yakin, kuis jenis kulit & preferensi produk (opsional), rekomendasi cushion dan produk bibir dari katalog, riwayat analisis (baca/simpan ke Supabase).
- **Metode:** Computer vision untuk deteksi wajah/panduan, deep learning image classification (MobileNetV2 TrueSkin, ONNX) untuk prediksi tone, rule/heuristic matching untuk rekomendasi produk.
- **Teknologi:** React 19, Vite 8, JavaScript, react-webcam, @vladmandic/human, onnxruntime-web (WASM), Supabase JS client, katalog JSON lokal.
- **Hasil pengembangan:** Aplikasi web Malikah Beauty, integrasi inferensi model ONNX, modul rekomendasi berbasis katalog dan preferensi, serta dokumentasi pengujian/evaluasi.

### I.2. Batasan Proyek
| No. | Aspek | Batasan |
| --- | --- | --- |
| 1 | Pengguna | Ditujukan untuk calon konsumen/pengguna aplikasi Malikah Beauty Care; bukan alat diagnosis medis/dermatologi. |
| 2 | Data & model | Menggunakan model ONNX `mobilenetv2_trueskin` (6 kelas tone) yang telah tersedia di proyek; detail dataset pelatihan, proses training, dan metrik validasi awal tidak sepenuhnya terdokumentasi dalam repositori saat ini (perlu dilengkapi tim bila tersedia). Katalog produk menggunakan data JSON yang tersedia. |
| 3 | Fitur AI | AI hanya memprediksi label *skin tone* dari citra. Tidak mencakup analisis undertone, seasonal color, deteksi jerawat/kerutan/kemerahan/masalah kulit, atau penilaian jenis kulit secara otomatis. Jenis kulit dan preferensi produk berasal dari input pengguna. |
| 4 | Rekomendasi | Rekomendasi bersifat berbasis pencocokan data katalog (tone/finish/coverage/heuristik) dan bukan jaminan kecocokan shade; pengguna tetap disarankan melakukan swatch/uji langsung. |
| 5 | Platform | Aplikasi web berbasis browser dengan akses kamera; performa dan ketersediaan bergantung pada perangkat, browser, dan izin kamera. |
| 6 | Penyimpanan & privasi | Riwayat hasil analisis disimpan ke Supabase (`skin_tone_logs`: tone, confidence, jenis kulit, waktu). Pengelolaan kebijakan akses, retensi, dan perlindungan data lanjutan mengikuti konfigurasi Supabase/pengelola sistem. |
| 7 | Waktu | Pengembangan mengikuti periode Proyek Informatika Tahun Akademik 2026–2027 Semester 6 (sesuai jadwal program studi). |

---

# BAGIAN III — KAJIAN DAN ANALISIS SOLUSI

## K. Kajian Teknologi/Solusi Terdahulu
> Lengkapi tabel berikut dengan referensi/produk pembanding yang relevan (penelitian skin tone classification, aplikasi shade finder, dsb.).

| No. | Referensi/Produk | Pendekatan | Teknologi | Hasil | Keterbatasan |
| --- | --- | --- | --- | --- | --- |
| 1 | (isi: jurnal/aplikasi sejenis) | (mis. CNN klasifikasi citra wajah/skin tone) | (mis. TensorFlow/PyTorch/mobile/web) | (ringkasan capaian) | (dataset bias, butuh pencahayaan terkontrol, tidak terintegrasi katalog lokal, dll.) |
| 2 | (isi) | (isi) | (isi) | (isi) | (isi) |
| 3 | (isi) | (isi) | (isi) | (isi) | (isi) |

## L. Gap Analysis
Solusi yang ada umumnya: (1) hanya memberikan estimasi tone/undertone tanpa integrasi katalog produk spesifik mitra, (2) bergantung pada backend/cloud inference, atau (3) kurang memberikan transparansi ketidakpastian hasil. Proyek Malikah Beauty mengisi celah dengan: inferensi *client-side* (ONNX di browser) untuk kemudahan akses, panduan pengambilan gambar (deteksi wajah + kualitas cahaya), penanganan hasil tidak yakin (top-1/top-2 relatif), serta integrasi langsung ke katalog produk Malikah Beauty Care dengan preferensi pengguna. Kesenjangan yang masih perlu ditangani meliputi validasi akurasi model pada data pengguna nyata, dokumentasi dataset/training, dan perluasan cakupan shade/katalog.

## M. Inovasi dan Kontribusi Proyek
- **Teknis:** Integrasi deteksi wajah/panduan + *lighting quality check* + inferensi ONNX MobileNetV2 di browser + rekomendasi berbasis katalog dalam satu alur web.
- **Pengguna:** Menampilkan skor keyakinan, kondisi *uncertain*, batasan AI, dan saran verifikasi (swatch/oksidasi) untuk mendukung keputusan yang lebih bertanggung jawab.
- **Mitra/institusi:** Prototipe layanan digital rekomendasi produk yang dapat dikembangkan dan dievaluasi lebih lanjut sesuai kebutuhan Malikah Beauty Care.

---

# BAGIAN IV — ANALISIS KEBUTUHAN

## N. Identifikasi Stakeholder

| No. | Stakeholder | Peran | Kebutuhan |
| --- | --- | --- | --- |
| 1 | Calon konsumen Malikah Beauty Care | Pengguna utama (scan, lihat hasil, rekomendasi, riwayat) | Informasi perkiraan skin tone dan rekomendasi produk yang relevan, mudah digunakan |
| 2 | Malikah Beauty Care | Mitra penyedia kebutuhan/katalog produk | Layanan digital bantu pemilihan produk, pemanfaatan katalog terstruktur |
| 3 | Tim pengembang | Analisis, pengembangan, integrasi, pengujian | Spesifikasi jelas, model & data katalog terintegrasi, sistem dapat diuji |
| 4 | Dosen pembimbing/penguji | Evaluasi akademik | Dokumentasi, bukti implementasi, hasil pengujian dan evaluasi |

## O. Kebutuhan Fungsional

| ID | Fitur | Deskripsi | Aktor | Prioritas |
| --- | --- | --- | --- | --- |
| FR-01 | Akses & Panduan Kamera | Sistem mengakses kamera browser dan menampilkan panduan posisi wajah (oval/mesh) secara real-time. | Pengguna/Sistem | Must Have |
| FR-02 | Deteksi Wajah & Validasi Kualitas | Sistem mendeteksi wajah, memvalidasi posisi/jarak, dan memeriksa kualitas pencahayaan area wajah sebelum foto dinyatakan siap dianalisis. | Sistem | Must Have |
| FR-03 | Pengambilan Foto & Pra-pemrosesan | Sistem mengambil foto wajah dan melakukan pra-pemrosesan (resize 224×224, normalisasi) untuk input model. | Sistem | Must Have |
| FR-04 | Klasifikasi Skin Tone | Sistem menjalankan inferensi model ONNX (6 kelas) dan menghasilkan label tone, probabilitas/confidence, serta kandidat alternatif bila tidak yakin. | Sistem | Must Have |
| FR-05 | Tampilan Hasil & Transparansi | Sistem menampilkan hasil prediksi, kategori katalog terpetakan, confidence, status keyakinan, dan informasi keterbatasan AI. | Pengguna/Sistem | Must Have |
| FR-06 | Kuis Jenis Kulit & Preferensi | Sistem menyediakan input jenis kulit (wajib sebelum mulai scan sesuai alur saat ini) dan preferensi opsional (coverage cushion, kondisi bibir). | Pengguna | Must Have |
| FR-07 | Rekomendasi Produk | Sistem merekomendasikan produk cushion dan lip dari katalog berdasarkan tone terpetakan, finish, coverage, jenis kulit, dan kondisi bibir (heuristik). | Sistem | Must Have |
| FR-08 | Penyimpanan Riwayat Analisis | Sistem menyimpan hasil prediksi (tone, confidence score, jenis kulit) ke database Supabase. | Sistem | Should Have |
| FR-09 | Riwayat Analisis | Sistem menampilkan daftar riwayat analisis dari Supabase (tanggal, tone, skor keyakinan) dan mendukung muat ulang. | Pengguna | Should Have |

## P. Kebutuhan Nonfungsional

| ID | Aspek | Kebutuhan | Indikator (target/perlu diuji) |
| --- | --- | --- | --- |
| NFR-01 | Performance | Proses inferensi dan tampilan hasil berjalan dalam waktu wajar pada perangkat yang memadai. | Waktu dari foto diambil hingga hasil tampil ditargetkan < ±5 detik (ukur pada perangkat uji). |
| NFR-02 | Security/Privacy | Akses data riwayat mengikuti kebijakan database; penggunaan kamera dengan izin pengguna. | Konfigurasi akses Supabase sesuai kebijakan; tidak ada penyimpanan data sensitif di klien tanpa tujuan. |
| NFR-03 | Usability | Antarmuka mudah dipahami, panduan scan jelas, status/error informatif. | ≥80% responden uji menyatakan mudah digunakan (SUS/kuisioner) — target evaluasi. |
| NFR-04 | Reliability | Fitur utama (scan, analisis, rekomendasi, riwayat) berjalan sesuai skenario uji tanpa kegagalan berulang. | Lulus skenario test case utama. |
| NFR-05 | Compatibility | Dapat digunakan di browser modern yang mendukung kamera, WebGL/WASM. | Berjalan pada browser/perangkat uji yang ditentukan (desktop/mobile). |
| NFR-06 | Transparency | Menyampaikan keterbatasan prediksi dan status ketidakpastian secara jelas. | UI menampilkan confidence, kondisi uncertain, dan catatan batasan/saran verifikasi. |

## Q. User Requirement / User Story

| ID | User Story | Acceptance Criteria |
| --- | --- | --- |
| US-01 | Sebagai pengguna, saya ingin melakukan pemindaian wajah dengan panduan agar foto yang dianalisis layak diproses. | Kamera aktif, wajah terdeteksi dan berada di area panduan, kualitas cahaya memadai, tombol ambil foto aktif saat valid. |
| US-02 | Sebagai pengguna, saya ingin melihat hasil klasifikasi skin tone beserta tingkat keyakinannya. | Sistem menampilkan label tone (dan kandidat alternatif bila tidak yakin), confidence/indikator keyakinan, serta pemetaan kategori katalog. |
| US-03 | Sebagai pengguna, saya ingin mengisi jenis kulit dan preferensi agar rekomendasi lebih relevan. | Sistem menerima input jenis kulit dan preferensi opsional (coverage, kondisi bibir) dan menggunakannya dalam logika rekomendasi (bukan prediksi AI). |
| US-04 | Sebagai pengguna, saya ingin mendapatkan rekomendasi produk makeup berdasarkan hasil analisis dan preferensi. | Sistem menampilkan rekomendasi cushion/lip dari katalog dengan informasi finish/kriteria dan fallback yang transparan bila data tidak cocok. |
| US-05 | Sebagai pengguna, saya ingin melihat riwayat analisis yang tersimpan. | Sistem menampilkan daftar riwayat (tanggal, tone, skor keyakinan) dari penyimpanan dan menangani kondisi kosong/error. |

---

# BAGIAN V — METODOLOGI PROYEK *(fokus penyesuaian)*

## R. Metodologi Umum

**Metodologi yang digunakan:** Waterfall (dengan penyesuaian iteratif pada pengujian dan perbaikan integrasi).

**Alasan pemilihan metodologi:**  
Metodologi Waterfall dipilih karena tahapan pengembangan dapat disusun secara sistematis dan berurutan: analisis kebutuhan, perancangan, implementasi, pengujian, dan evaluasi/pemeliharaan. Karakteristik proyek Malikah Beauty saat ini memiliki kebutuhan dan fitur inti yang dapat didefinisikan sejak awal, yaitu panduan pemindaian wajah, klasifikasi *skin tone* berbasis citra, pencocokan hasil ke katalog produk, preferensi pengguna, dan penyimpanan riwayat analisis.

Pendekatan bertahap memudahkan dokumentasi dan verifikasi setiap komponen (UI/UX pemindaian, modul deteksi & kualitas cahaya, pipeline inferensi ONNX, logika rekomendasi, integrasi Supabase) sebelum digabungkan dan diuji sebagai alur end-to-end. Meskipun berurutan, perbaikan tetap dilakukan secara iteratif ketika ditemukan isu pada akurasi persepsi pengguna, performa inferensi, atau kesesuaian rekomendasi.

**Tahapan pelaksanaan (disesuaikan proyek saat ini):**
1. **Analisis kebutuhan & studi solusi:** identifikasi masalah pemilihan shade, kebutuhan pengguna/mitra, batasan AI, dan sumber data (model, katalog, riwayat).
2. **Perancangan:** arsitektur aplikasi web client-side, alur scan→inference→rekomendasi, skema data log (Supabase), struktur katalog, dan rancangan antarmuka.
3. **Implementasi:** pengembangan UI React/Vite, integrasi kamera dan deteksi wajah, modul *lighting quality*, integrasi model ONNX (onnxruntime-web), logika rekomendasi, dan integrasi Supabase.
4. **Pengujian:** pengujian fungsional, kompatibilitas browser/perangkat, performa inferensi, dan validasi keluaran model pada skenario uji.
5. **Evaluasi & dokumentasi:** analisis hasil uji, keterbatasan, perbaikan, dan penyusunan laporan/luaran.

## S. Metodologi Pengembangan Aplikasi/Integrasi (selaras implementasi saat ini)

Karena proyek ini merupakan aplikasi web dengan komponen AI inference di sisi klien, metodologi implementasi mencakup:
- **Frontend SPA:** React + Vite, komponen terpisah untuk pemindaian (`CameraScanner`), kuis/preferensi (`SkinQuiz`), dan riwayat (`HistoryList`).
- **Computer vision di browser:** deteksi wajah/mesh dan umpan balik posisi menggunakan Human; validasi kualitas pencahayaan pada ROI wajah sebelum capture.
- **Pipeline inference:** pra-pemrosesan citra (canvas 224×224, normalisasi ImageNet, tensor NCHW float32) → inferensi `InferenceSession.run` pada model ONNX → softmax → penentuan *uncertain* (threshold/margin) → pemetaan label ke kategori katalog.
- **Business logic rekomendasi:** pencocokan katalog JSON berdasarkan kategori tone, filter/prioritas coverage dan jenis kulit, pengelompokan per finish, serta heuristik kondisi bibir (prioritas non-matte untuk bibir kering) dengan fallback transparan.
- **Persistensi:** penyimpanan hasil analisis ke Supabase (`skin_tone_logs`) dan pembacaan riwayat.
- **Pengujian:** pengujian fungsional alur utama, pengujian utilitas (mis. `lightingQuality.test.js` bila dijalankan), serta evaluasi manual/skenario terhadap keluaran model.

## B2. Data Understanding (konteks proyek saat ini)

| Komponen | Keterangan |
| --- | --- |
| Nama data/model utama | Model klasifikasi skin tone **MobileNetV2 TrueSkin** (format ONNX) + bobot eksternal: `public/models/mobilenetv2_trueskin.onnx`, `public/models/mobilenetv2_trueskin.onnx.data` (juga tersedia di `dist/models/` pada build). |
| Sumber data pelatihan | **Belum terdokumentasi dalam repositori**. Model digunakan sebagai artefak inference siap pakai; sumber dataset, proses kurasi, dan pelatihan perlu dicatat oleh tim/pemilik model. |
| Periode data | Tidak diketahui dari repositori. |
| Jumlah record (pelatihan/uji) | Tidak diketahui dari repositori. |
| Jumlah atribut/fitur input model | Citra wajah hasil capture yang dipra-proses menjadi tensor gambar **1×3×224×224** (RGB, ternormalisasi mean/std ImageNet). |
| Target variable (output model) | 6 kelas *skin tone*: `brown`, `dark`, `light`, `medium`, `pale`, `tan` (probabilitas softmax). |
| Format data | Model: ONNX + external data; input runtime: citra kamera (JPEG screenshot) diproses ke tensor float32; katalog: JSON (`src/katalog_produk.json`); riwayat: record tabel Supabase `skin_tone_logs`. |
| Data katalog produk | Katalog lokal berisi produk makeup (mis. cushion dan lip, contoh data Wardah) dengan atribut antara lain kategori, nama/brand, shade, `skintone_category`, `undertone_category` (bila ada), `finish_look`, `coverage`, rekomendasi jenis kulit, dan metadata sumber pada sebagian entri. |
| Hak penggunaan data | Model/dataset pelatihan: lisensi/sumber **perlu diverifikasi dan dicantumkan**. Data katalog: mengacu pada informasi produk/sumber yang tercatat di katalog; penggunaan untuk tujuan akademik/proyek harus sesuai ketentuan yang berlaku. Data pengguna (foto/hasil) harus dikelola sesuai prinsip privasi dan kebijakan penyimpanan. |

## V. Metodologi Artificial Intelligence
*Bagian ini disesuaikan dengan implementasi AI yang ada pada proyek saat ini (inference & integrasi aplikasi), serta mencantumkan aspek training/evaluasi model yang perlu dilengkapi bila dilakukan/tersedia.*

### V.1. Jenis Permasalahan AI
- ☑ **Classification** — klasifikasi kategori *skin tone* dari citra wajah (6 kelas).
- ☑ **Computer Vision** — deteksi wajah/panduan pemindaian dan pemrosesan citra sebagai input model.
- ☐ Regression
- ☐ Clustering
- ☑ **Recommendation (rule/heuristic, non-ML)** — rekomendasi produk berbasis pencocokan katalog dan preferensi pengguna *(bukan model rekomendasi ML terlatih)*.
- ☐ NLP
- ☐ Time Series
- ☐ Generative AI
- ☐ Expert System

### V.2. Dataset

| Parameter | Keterangan |
| --- | --- |
| Dataset (pelatihan model) | Tidak tercantum dalam repositori aplikasi. Model yang digunakan: MobileNetV2 TrueSkin (ONNX) untuk 6 kelas tone. |
| Sumber | Tidak diketahui dari repositori (**perlu dilengkapi**: sumber dataset/pemilik model). |
| Jumlah data | Tidak diketahui (**perlu dilengkapi**). |
| Jumlah fitur | Input citra 224×224×3 (setelah pra-pemrosesan). |
| Target | Label kelas skin tone: `pale`, `light`, `tan`, `medium`, `brown`, `dark`. |
| Format | Artefak model: `.onnx` + `.onnx.data`. Data operasional aplikasi: gambar capture (browser), JSON katalog, record riwayat Supabase. |
| Pembagian data | Tidak diketahui dari repositori (**perlu dilengkapi** jika tersedia dokumentasi training: train/val/test split). |

### V.3. Data Preprocessing
Pra-pemrosesan yang **diimplementasikan pada aplikasi (saat inferensi)**:
- **Akuisisi citra:** pengambilan gambar dari webcam (react-webcam) setelah wajah terdeteksi dan memenuhi validasi posisi/jarak serta kualitas pencahayaan.
- **Deteksi & validasi ROI wajah (pra-capture):** deteksi wajah/mesh dengan Human, pemeriksaan posisi relatif terhadap frame oval, dan penilaian kualitas pencahayaan pada area wajah (`assessLighting`).
- **Resize:** gambar di-*draw* ke canvas berukuran **224×224** piksel sesuai input model.
- **Normalisasi:** konversi nilai piksel ke rentang [0,1] lalu normalisasi kanal RGB menggunakan mean/std ImageNet (`[0.485,0.456,0.406]`, `[0.229,0.224,0.225]`).
- **Pembentukan tensor:** penyusunan data ke format **NCHW** (`[1, 3, 224, 224]`, `float32`) untuk input onnxruntime-web.
- **Validasi output:** pengecekan jumlah logit sesuai 6 kelas dan validitas probabilitas (softmax).

Pra-pemrosesan **pada tahap pelatihan model** (cleaning, balancing, augmentation, dsb.) **tidak terdokumentasi** dalam repositori dan perlu dituliskan oleh tim jika informasi tersedia.

### V.4. Feature Engineering

| Feature / Representasi | Metode | Alasan |
| --- | --- | --- |
| Representasi citra wajah | Resize 224×224 + normalisasi ImageNet + tensor NCHW | Menyesuaikan format input yang umum untuk backbone MobileNetV2 dan kompatibel dengan model ONNX yang digunakan. |
| Fitur visual (dipelajari model) | Ekstraksi fitur otomatis oleh CNN MobileNetV2 (di dalam model ONNX) | Klasifikasi citra kulit/tone memanfaatkan pola warna dan tekstur yang dipelajari jaringan; tidak menggunakan fitur manual terpisah di aplikasi. |
| Skor probabilitas kelas | Softmax atas logit output (6 kelas) | Menghasilkan tingkat keyakinan relatif per kelas untuk pemilihan prediksi dan deteksi ketidakpastian. |
| Indikator ketidakpastian | Aturan ambang: confidence top-1 < 0,60 **atau** selisih top-1 dan top-2 < 0,12 | Meningkatkan transparansi saat prediksi tidak dominan; UI menampilkan 1–2 kandidat teratas. |
| Fitur rekomendasi (non-model) | Pemetaan tone→kategori katalog, filter coverage/jenis kulit, pengelompokan finish, heuristik kondisi bibir | Menghubungkan hasil AI dengan kebutuhan produk pengguna secara dapat dijelaskan (*explainable rule-based matching*). |

### V.5. Model AI

| Model | Arsitektur / Parameter (diketahui dari implementasi) | Alasan Pemilihan |
| --- | --- | --- |
| MobileNetV2 TrueSkin (ONNX) | Klasifikasi citra 6 kelas (`pale, light, tan, medium, brown, dark`); input 224×224 RGB; inference via **onnxruntime-web (WASM)**; model + external data dimuat dari `/models/`; probe inference saat load untuk validasi I/O. | MobileNetV2 efisien untuk inferensi di browser/perangkat terbatas; format ONNX memudahkan deployment *client-side* tanpa server inference khusus; sesuai kebutuhan klasifikasi tone dari foto. |
| Human (face detection/mesh) | Library @vladmandic/human, backend WebGL, deteksi wajah & mesh aktif (konfigurasi di `CameraScanner`). | Membantu panduan posisi wajah dan kualitas capture sebelum inferensi, meningkatkan konsistensi input. |
| Logika rekomendasi (rule-based) | Pencocokan `skintone_category`, `finish_look`, `coverage`, rekomendasi jenis kulit, dan heuristik kondisi bibir dari `katalog_produk.json`. | Deterministik, mudah dijelaskan, dan selaras dengan atribut katalog yang tersedia; melengkapi output klasifikasi tone. |

> Catatan: hiperparameter arsitektur detail (jumlah layer, pretrained weights asal, dsb.) mengikuti model ONNX yang digunakan; dokumentasi pelatihan perlu dilampirkan terpisah jika tersedia.

### V.6. Training

| Parameter | Nilai / Keterangan |
| --- | --- |
| Train set | Tidak tersedia di repositori (model digunakan sebagai artefak inference). **Isi jika tim memiliki data pelatihan.** |
| Validation set | Tidak tersedia di repositori. **Isi jika tersedia.** |
| Test set | Tidak tersedia di repositori. **Isi jika tersedia.** |
| Epoch | Tidak tersedia. |
| Batch size | Tidak tersedia. |
| Learning rate | Tidak tersedia. |
| Optimizer | Tidak tersedia. |
| Loss function | Tidak tersedia (umum untuk klasifikasi multi-kelas: cross-entropy; **konfirmasi dari dokumen training jika ada**). |
| Lingkungan training | Tidak terdokumentasi di repositori. |
| Catatan implementasi saat ini | Aplikasi melakukan **inference** model ONNX di browser; tidak melakukan pelatihan ulang (*retraining*) di sisi klien. |

### V.7. Evaluasi Model

#### V.7.1 Evaluasi yang relevan untuk klasifikasi (target)

| Model/Metode | Accuracy | Precision | Recall | F1-Score | Catatan |
| --- | ---: | ---: | ---: | ---: | --- |
| MobileNetV2 TrueSkin (ONNX, 6 kelas) | (isi) | (isi) | (isi) | (isi) | Hitung pada dataset uji/validasi yang representatif; laporkan *confusion matrix* dan performa per kelas bila memungkinkan. |
| Baseline/alternatif (opsional) | (isi) | (isi) | (isi) | (isi) | Bandingkan dengan metode lain jika dilakukan eksperimen. |

#### V.7.2 Evaluasi perilaku sistem pada implementasi saat ini (black-box/inference)

| Aspek | Metode pengamatan | Hasil/target |
| --- | --- | --- |
| Validitas output | Probe tensor saat load model; cek jumlah kelas output = 6; cek softmax valid | Sistem menolak model/output tidak valid (sesuai implementasi). |
| Keyakinan prediksi | Skor softmax top-1; selisih top-1 vs top-2 | Threshold *uncertain* 0,60 dan margin 0,12; tampilkan 1–2 kandidat saat tidak yakin. |
| Kualitas input | Deteksi wajah, posisi/jarak, dan pemeriksaan pencahayaan ROI wajah | Foto hanya dianjurkan/diizinkan saat kondisi panduan terpenuhi (sesuai UI). |
| Evaluasi fungsional end-to-end | Skenario uji scan → prediksi → rekomendasi → simpan/baca riwayat | (isi hasil pengujian tim). |
| Evaluasi performa | Waktu muat model dan waktu inferensi pada perangkat/browser uji | (isi hasil pengukuran). |

#### V.7.3 Batasan evaluasi
- Akurasi *ground truth* tone kulit bersifat sensitif terhadap anotasi, pencahayaan, perangkat kamera, dan keragaman subjek; diperlukan protokol evaluasi yang jelas.
- Skor softmax adalah keluaran model, **bukan** jaminan kebenaran absolut; aplikasi telah menyertakan mekanisme ketidakpastian dan pesan transparansi.
- Rekomendasi produk dievaluasi terpisah dari akurasi model (kesesuaian aturan/katalog dan kepuasan pengguna).

---

# BAGIAN VI — PERANCANGAN PROYEK (ringkasan penyesuaian)

## Arsitektur Sistem (deskripsi)
Aplikasi bersifat **client-side web app** (React/Vite):
1. **UI Layer:** Dashboard, Face Scan, Riwayat.
2. **Camera & CV Layer:** react-webcam + Human (deteksi wajah/mesh) + util kualitas pencahayaan.
3. **AI Inference Layer:** onnxruntime-web (WASM) memuat model ONNX dan menjalankan inferensi pada citra terpra-proses.
4. **Recommendation Layer:** logika JavaScript mencocokkan hasil tone + preferensi dengan `katalog_produk.json`.
5. **Data/Persistence Layer:** Supabase (`skin_tone_logs`) untuk simpan/baca riwayat; env `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.

> Lampirkan diagram arsitektur sesuai format laporan (Gambar W.1).

## Perancangan Proses / Pipeline AI (aktual)
`Kamera` → `Deteksi wajah & validasi posisi/cahaya` → `Capture foto` → `Preprocessing (224×224, normalisasi, NCHW)` → `ONNX inference (MobileNetV2 TrueSkin)` → `Softmax & analisis keyakinan (uncertain/top-k)` → `Pemetaan tone katalog` → `Pencocokan rekomendasi (katalog + preferensi)` → `Tampil hasil` → `Simpan riwayat (Supabase)`.

## Perancangan Data (Supabase, sesuai penggunaan kode)
**Tabel: `skin_tone_logs`** (berdasarkan operasi aplikasi)
| Kolom (teridentifikasi) | Tipe (perkiraan, verifikasi di Supabase) | Keterangan |
| --- | --- | --- |
| `id` | uuid/int (auto) | Primary key |
| `created_at` | timestamptz | Waktu penyimpanan |
| `predicted_tone` | text/varchar | Label tone hasil prediksi (top-1) |
| `confidence_score` | numeric/float | Skor keyakinan top-1 |
| `skin_type` | text/varchar | Jenis kulit pilihan pengguna saat scan |

> Lengkapi ERD/struktur final sesuai skema aktual di Supabase.

## Perancangan UI (aktual)
- Halaman/tab **Dashboard**: pengantar fitur.
- Halaman/tab **Face Scan**: pemilihan jenis kulit & preferensi, panduan kamera, status deteksi/cahaya, hasil analisis, rekomendasi produk.
- Halaman/tab **Riwayat Analisis**: tabel riwayat dari Supabase dengan muat ulang dan penanganan loading/error/kosong.

---

# BAGIAN VII — TEKNOLOGI DAN IMPLEMENTASI (penyesuaian)

## AC. Technology Stack

| Komponen | Teknologi | Versi (sesuai `package.json`) | Alasan |
| --- | --- | --- | --- |
| Programming Language | JavaScript (ES Modules), JSX | - | Pengembangan cepat untuk SPA React. |
| Framework/Build Tool | React, Vite | React ^19.2.8, Vite ^8.3.0 | UI komponen dan dev/build modern. |
| Frontend | React, CSS | - | Antarmuka interaktif pemindaian dan rekomendasi. |
| Kamera/Webcam | react-webcam | ^7.2.0 | Akses kamera dan capture gambar di browser. |
| Computer Vision (deteksi wajah) | @vladmandic/human | ^3.3.6 | Deteksi wajah/mesh dan panduan posisi real-time di browser. |
| AI/ML Inference Runtime | onnxruntime-web | ^1.31.1 | Menjalankan model ONNX (MobileNetV2 TrueSkin) di browser (WASM). |
| Model AI | MobileNetV2 TrueSkin (ONNX) | artefak proyek (`.onnx` + `.data`) | Klasifikasi 6 kelas skin tone secara client-side. |
| Database/BaaS | Supabase (`@supabase/supabase-js`) | ^2.119.0 | Penyimpanan dan pembacaan riwayat analisis. |
| Data katalog | JSON lokal | - | Sumber rekomendasi produk yang mudah dikelola pada tahap ini. |
| Linting | ESLint | ^10.10.0 | Kualitas kode dasar. |
| Version Control | Git (disarankan) | - | Manajemen kode dan kolaborasi tim. |

> Catatan: `@tensorflow/tfjs` tercantum di dependencies namun inferensi klasifikasi skin tone pada implementasi saat ini menggunakan **onnxruntime-web**; dokumentasikan penggunaan dependency aktual sesuai keputusan tim.

## AD. Implementasi (ringkasan aktual)
- **Preprocessing:** resize 224×224, normalisasi ImageNet, tensor NCHW float32.
- **Feature extraction:** dilakukan internal oleh model CNN (ONNX).
- **Training:** tidak dilakukan di aplikasi (menggunakan model siap pakai).
- **Model selection/loading:** load `mobilenetv2_trueskin.onnx` + external data, probe inference untuk validasi.
- **Inference:** `session.run` pada input hasil preprocessing, softmax, penanganan *uncertain*.
- **Integration:** hasil dipetakan ke katalog, digabung preferensi pengguna, ditampilkan di UI, dan disimpan ke Supabase.
- **Deployment:** aplikasi web (dev: Vite; build: bundle statis) — detail hosting mengikuti lingkungan deployment tim.

---

# BAGIAN VIII — INTEGRASI ISLAMISASI, ETIKA, DAN TANGGUNG JAWAB DIGITAL (tetap relevan, selaras proyek)

## AE. Integrasi Nilai Islam (ringkasan)
- **Amanah:** menjaga kepercayaan pengguna dalam penggunaan citra/kamera dan data hasil analisis sesuai tujuan aplikasi.
- **Keadilan (Al-'Adl):** menyadari potensi bias model terhadap variasi warna kulit; perlu pengujian pada beragam kondisi/subjek dan penyampaian hasil yang tidak diskriminatif.
- **Tanggung jawab (Mas'uliyyah):** menyajikan hasil sebagai bantuan/estimasi berbasis AI dengan transparansi keterbatasan, bukan klaim kebenaran mutlak.

## AF. Etika dan Tanggung Jawab Digital
Perhatikan privasi & perlindungan data (citra wajah, riwayat), keamanan akses data (Supabase), hak cipta/lisensi model, dataset, dan aset katalog, potensi bias & fairness, transparansi hasil (*confidence*, *uncertain*, batasan AI), *responsible AI*, serta integritas akademik dalam dokumentasi dan sitasi.

---

# BAGIAN IX — TINGKAT KESIAPTERAPAN TEKNOLOGI (TKT)

## AG. TKT
- **TKT Awal (perkiraan):** **Level 4** — komponen teknologi tervalidasi dalam lingkungan pengembangan/laboratorium (aplikasi web dapat menjalankan alur scan, inferensi ONNX, rekomendasi, dan penyimpanan riwayat pada implementasi awal).
- **Target TKT:** **Level 5** — validasi komponen/subsistem dalam lingkungan yang relevan (pengujian terintegrasi dengan skenario pengguna, perangkat/browser, dan data/kondisi yang lebih representatif).
- **Justifikasi:** implementasi inti telah berjalan, namun masih memerlukan evaluasi akurasi model yang terdokumentasi, pengujian pengguna/perangkat yang lebih luas, serta penanganan variasi kondisi nyata (pencahayaan, kamera, keragaman kulit).

---

# BAGIAN X — PENGUJIAN DAN EVALUASI (kerangka, isi hasil aktual)

## AH. Test Case (contoh yang relevan dengan fitur saat ini)

| ID | Fitur | Input | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- | --- |
| TC-01 | Akses kamera & deteksi wajah | Izin kamera diberikan, wajah di depan kamera | Video tampil, sistem mendeteksi wajah dan memberi panduan posisi | (isi) | (isi) |
| TC-02 | Validasi kualitas cahaya | Wajah terdeteksi dengan cahaya kurang/baik | Sistem menolak/tidak siap saat cahaya tidak memadai dan siap saat memadai | (isi) | (isi) |
| TC-03 | Inferensi skin tone | Foto wajah valid, model termuat | Sistem menampilkan label tone, confidence, dan pemetaan kategori | (isi) | (isi) |
| TC-04 | Kondisi tidak yakin | Prediksi ambigu (confidence/margin rendah) | Sistem menampilkan 1–2 kandidat teratas dan pesan transparansi | (isi) | (isi) |
| TC-05 | Rekomendasi produk | Hasil tone + preferensi pengguna | Sistem menampilkan rekomendasi cushion/lip sesuai aturan & fallback yang jelas | (isi) | (isi) |
| TC-06 | Simpan & tampil riwayat | Analisis berhasil, Supabase tersedia | Data tersimpan di `skin_tone_logs` dan tampil di Riwayat Analisis | (isi) | (isi) |

## AI. Pengujian Fungsional, AJ. Performa, AK. Usability
Gunakan tabel uji pada template dan isi dengan hasil pengukuran/observasi aktual (waktu muat model, waktu inferensi, respons UI, hasil SUS/kuisioner, dsb.).

## AL. Evaluasi Data Science/AI
Isi metrik klasifikasi (Accuracy/Precision/Recall/F1, confusion matrix) berdasarkan pengujian model pada dataset uji yang valid. Jika evaluasi training tidak tersedia, dokumentasikan evaluasi inferensi terkontrol dan batasannya secara jujur.

## AM. Analisis Hasil
Jelaskan hasil pengujian, keberhasilan, kekurangan (mis. sensitivitas cahaya/kamera, cakupan katalog, bias dataset model), penyebab, perbandingan dengan target, dan perbaikan yang dilakukan/direncanakan.

---

# BAGIAN XI — LUARAN PROYEK (penyesuaian status awal)

| No. | Luaran | Target | Status/Bukti (sesuaikan) |
| --- | --- | --- | --- |
| 1 | Produk/Sistem/Model (integrasi) | 1 aplikasi web + model inference terintegrasi | Aplikasi React/Vite dengan inferensi ONNX & rekomendasi (prototipe/implementasi awal) |
| 2 | Source Code | Tersedia | Repositori/kode proyek |
| 3 | Dokumentasi | Tersedia | Dokumen proposal/laporan (perlu pembaruan sesuai implementasi) |
| 4 | Laporan Pengujian | Tersedia | (isi setelah pengujian formal) |
| 5 | Presentasi & Video Demo | 1 | (siapkan) |

**Luaran khusus AI (relevan):** artefak model ONNX, pipeline preprocessing-inference di aplikasi, (opsional) training/evaluation report jika tersedia, dokumentasi integrasi dan keterbatasan model.

---

# BAGIAN XII — ROADMAP (disesuaikan kondisi saat ini)

| Tahap | Kondisi | Kegiatan | Output |
| --- | --- | --- | --- |
| 1 | Existing | Aplikasi web dasar dengan scan wajah, inferensi ONNX, rekomendasi katalog, dan riwayat Supabase | Prototipe fungsional awal |
| 2 | Analysis | Finalisasi kebutuhan, verifikasi sumber/lisensi model & katalog, definisi skenario uji | Spesifikasi & rencana uji diperbarui |
| 3 | Design | Penyempurnaan arsitektur, skema data, UI/UX, dan strategi evaluasi model | Dokumen desain & diagram final |
| 4 | Development | Perbaikan akurasi pengalaman scan, perluasan katalog/aturan rekomendasi, hardening integrasi Supabase | Fitur stabil & terdokumentasi |
| 5 | Testing & Evaluation | Uji fungsional, performa, usability, dan evaluasi model (metrik klasifikasi bila data uji tersedia) | Laporan pengujian & evaluasi |
| 6 | Deployment & Lanjutan | Deployment, pengumpulan umpan balik, perbaikan model/data, perluasan fitur (mis. undertone) bila disepakati | Rilis & rencana pengembangan lanjut |

---

## Catatan Penyesuaian terhadap Proyek Saat Ini
- Teknologi inferensi pada implementasi **bukan TensorFlow.js**, melainkan **onnxruntime-web (WASM)** dengan model **ONNX MobileNetV2 TrueSkin**.
- Deteksi/panduan wajah menggunakan **@vladmandic/human** dan validasi kualitas cahaya kustom, bukan sekadar deteksi generik.
- Jenis kulit, coverage, dan kondisi bibir adalah **input pengguna** (preferensi/kuis), bukan hasil prediksi AI.
- Rekomendasi produk bersifat **rule/heuristic berbasis katalog JSON** (tone, finish, coverage, kecocokan jenis kulit) dengan fallback transparan.
- Detail **dataset, training, dan metrik evaluasi model** belum tersedia di repositori; bagian terkait ditandai untuk **dilengkapi** oleh tim agar proposal/laporan akurat secara akademik.
- Riwayat analisis disimpan ke Supabase tabel **`skin_tone_logs`** (tone, confidence, skin type, timestamp).

*Dokumen ini disusun sebagai versi proposal yang disesuaikan dengan kondisi implementasi proyek saat ini (berdasarkan isi repositori) dan perlu ditinjau kembali oleh tim untuk melengkapi data identitas, referensi kajian, dataset/training, serta hasil pengujian aktual.*
