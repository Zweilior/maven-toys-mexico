# Business Understanding

## 1. Project Objective & Context
Proyek ini bertujuan merancang solusi *Business Intelligence* (BI) dan *dashboard* interaktif untuk menganalisis data penjualan serta persediaan **Maven Toys Mexico** guna mendukung pengambilan keputusan operasional dan strategis berbasis data.

**Asumsi Skenario Organisasi:** Maven Toys adalah rantai toko mainan fiktif di Meksiko (berdasarkan dataset Kaggle *Mexico Toy Sales*) yang mengoperasikan **50 toko** di **29 kota** pada **4 tipe lokasi** (`Downtown`, `Commercial`, `Residential`, `Airport`) dengan **35 produk** dalam **5 kategori**. Data mencakup **829.262 transaksi** penjualan periode **1 Januari 2017 – 30 September 2018** serta potret (*snapshot*) persediaan per **30 September 2018**.

## 2. Business Problems

### Problem 1: Profitability Analysis
Pertumbuhan pendapatan belum diikuti peningkatan laba yang sepadan. Pada periode Januari–September 2018 dibandingkan Januari–September 2017, pendapatan (*revenue*) tumbuh **30,9%**, tetapi laba kotor (*gross profit*) hanya naik **16,0%**, sehingga *gross profit margin* turun dari **29,5%** menjadi **26,2%** (berpotensi menyebabkan hilangnya peluang laba sekitar **USD 230 ribu**). Manajemen perlu mengidentifikasi produk, kategori, toko, kota, tipe lokasi, serta pola tren bulanan untuk memperbaiki margin sambil menjaga stabilitas pendapatan dan volume penjualan.

### Problem 2: Stock Availability Analysis
Pengelolaan persediaan masih menghadapi risiko kehabisan stok dan ketidakmerataan kecukupan stok antar-lokasi. Per 30 September 2018, terdapat **77 dari 1.593 pasangan toko–produk (4,83%)** yang mengalami stok kosong (*zero stock*), padahal seluruhnya masih mencatat penjualan aktif dalam 91 hari terakhir (gabungan sekitar **82 unit/hari**). Selain itu, **Stock Cover agregat** seluruh toko berada di **16,53 hari**, sementara lokasi *Airport* hanya **12,7 hari** (29,0% atau 27 dari 93 pasangan di bawah 7 hari) dan **14 dari 50 toko** masih berada di bawah batas minimal 14 hari.

## 3. Target Users (Personas)

| Persona | Frekuensi Pakai | Keputusan Utama |
|---|---|---|
| Regional / Operations Manager | Mingguan & bulanan | Menentukan toko, kota, dan tipe lokasi prioritas untuk peningkatan profitabilitas, program promosi, serta pemerataan alokasi stok. |
| Inventory / Merchandising Manager | Mingguan & sesuai kebutuhan restock | Menentukan prioritas *restock* untuk produk *zero stock* atau *Stock Cover* rendah, mengendalikan nilai persediaan, serta mengevaluasi produk bermargin rendah. |

## 4. Strategic Objectives

| No | Tujuan Strategis | Baseline | Target | Batas Waktu |
|---:|---|---|---|---|
| 1 | Memperbaiki profitabilitas dengan meningkatkan *Gross Profit Margin*. | 26,2% (Jan–Sep 2018) | ≥ 29,5% (acuan Jan–Sep 2017) | 12 bulan |
| 2 | Meningkatkan ketersediaan dan kecukupan stok dengan menekan *Zero Stock Rate* dan menaikkan *Stock Cover*. | *Zero Stock*: 4,83% (77/1.593); *Stock Cover* agregat: 16,53 hari (*Airport* 12,7 hari) | *Zero Stock* ≤ 2,7%; *Stock Cover* agregat ≥ 20 hari dan setiap toko ≥ 14 hari | 6 bulan |
| 3 | Menjaga kinerja pendapatan bulanan agar tidak turun selama perbaikan margin dijalankan. | ~USD 773.600/bulan (Jan–Sep 2018) | ≥ USD 773.600/bulan | 12 bulan |

## 5. Business Questions
1. Kategori dan produk mana yang menyumbang *gross profit* terbesar, serta produk mana yang memiliki *profit margin* rendah?
2. Bagaimana perbandingan *revenue*, *gross profit*, dan *gross profit margin* antar-toko, kota, tipe lokasi, dan kategori produk?
3. Bagaimana tren bulanan *revenue*, *gross profit*, *gross profit margin*, dan *units sold* dari waktu ke waktu, serta kapan periode puncak dan sepi penjualan terjadi?
4. Produk apa saja yang mengalami *zero stock* di toko tertentu, berapa estimasi *Stock Cover* dan perbandingan kecukupan stok antar-toko/tipe lokasi, serta berapa *Inventory Value* saat ini?

## 6. Key Performance Indicators (KPIs)

| No | KPI | Jenis | Fokus Masalah |
|---:|---|---|---|
| 1 | Revenue | Hasil | Profitability Analysis |
| 2 | Gross Profit | Hasil | Profitability Analysis |
| 3 | Gross Profit Margin | Hasil | Profitability Analysis |
| 4 | Units Sold | Pendorong | Profitability Analysis |
| 5 | Zero Stock Rate | Hasil | Stock Availability Analysis |
| 6 | Stock Cover (Agregat) | Pendorong | Stock Availability Analysis |
| 7 | Inventory Value | Pendorong | Stock Availability Analysis |

## 7. Scope & Notes
- **Dalam ruang lingkup:** Analisis deskriptif dan diagnostik atas penjualan (*revenue*, *gross profit*, *gross profit margin*, *units sold*) serta kondisi persediaan *snapshot* per 30 September 2018 (*zero stock*, *Stock Cover* berbasis penjualan 91 hari terakhir, status kesehatan stok, dan *inventory value*).
- **Di luar ruang lingkup:** Peramalan (*forecasting*) permintaan, segmentasi pelanggan, biaya operasional toko (sewa/gaji), negosiasi pemasok, riwayat perubahan stok historis, dan otomasi pemesanan (*auto-replenishment*).
- **Referensi rumus & validasi:** Definisi operasional, rumus agregat (termasuk perhitungan *Stock Cover agregat* = total stok ÷ total rata-rata penjualan harian 91 hari), asumsi data, dan angka acuan lengkap mengacu pada `docs/data_transformation.md`.
