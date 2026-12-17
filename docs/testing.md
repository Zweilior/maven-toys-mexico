# Testing Documentation

## 1. Objective
Mendokumentasikan proses pengujian untuk memastikan hasil pengolahan data dan dashboard berjalan sesuai kebutuhan proyek.

## 2. Testing Scope

### Data Validation
- Memeriksa jumlah baris dan kolom.
- Memeriksa missing values dan duplikasi.
- Memvalidasi hubungan antartabel.
- Memastikan hasil perhitungan KPI benar.

### Dashboard Testing
- Memastikan seluruh visualisasi ditampilkan.
- Memeriksa fungsi filter.
- Memeriksa interaksi dashboard.
- Memastikan nilai KPI sesuai dataset final.

## 3. Testing Results

### 3.1 Data Validation (`data/final/`)
Pengujian dijalankan menggunakan `node dashboard/tests/validate_final_data.js` terhadap lima file dataset final di `data/final/`.

#### Pemeriksaan Struktur & Integritas Data
| Tabel | Jumlah Baris Aktual | Target (`data_model.md`) | Primary Key & Foreign Key | Status |
|---|---:|---|---|---|
| `dim_date.csv` | 638 | 638 | `Date_Key` unik | Pass |
| `dim_product.csv` | 35 | 35 | `Product_ID` unik | Pass |
| `dim_store.csv` | 50 | 50 | `Store_ID` unik | Pass |
| `fact_sales_monthly.csv` | 22.931 | 22.931 | Seluruh kunci cocok ke dimensi, grain unik | Pass |
| `fact_inventory_snapshot.csv` | 1.593 | 1.593 | Seluruh kunci cocok ke dimensi, grain unik | Pass |

#### Verifikasi Angka Acuan KPI (`docs/data_transformation.md`)
| KPI / Ukuran | Hasil Aktual (`data/final/`) | Angka Acuan | Status |
|---|---:|---:|---|
| Transactions | 829.262 | 829.262 | Pass |
| Units Sold | 1.090.565 | 1.090.565 | Pass |
| Revenue | USD 14.444.572,35 | USD 14.444.572,35 | Pass |
| Cost | USD 10.430.543,35 | USD 10.430.543,35 | Pass |
| Gross Profit | USD 4.014.029,00 | USD 4.014.029,00 | Pass |
| Gross Profit Margin | 27,79% | 27,79% | Pass |
| Zero Stock Rate | 4,83% (77 / 1.593) | 4,83% (77 / 1.593) | Pass |
| Inventory Value | USD 300.209,58 | USD 300.209,58 | Pass |
| Stock Cover (Agregat) | 16,53 hari | 16,53 hari | Pass |
| Stock Cover (Median) | 17,8 hari (1.502 baris non-kosong) | 17,8 hari | Pass |

### 3.2 Verifikasi Sinkronisasi Data, Kode & Logika Analitik (`dashboard/`)
Pengujian otomatis dijalankan setelah implementasi React + D3.js selesai di `dashboard/src/`:

| Pemeriksaan | Perintah Uji | Hasil Aktual | Status |
|---|---|---|---|
| Sinkronisasi CSV `public/data/` vs `data/final/` | Perbandingan hash SHA-256 5 file CSV | 5/5 file identik (`sameHash=True`) | Pass |
| Logika KPI & skenario filter (`TC-01`–`TC-05`, `TC-08`, `TC-11`) | `node dashboard/tests/validate_analytics.mjs` | `ALL ANALYTICS & TEST SCENARIO CHECKS PASSED (TC-01..TC-05, TC-08, TC-11)` | Pass |
| Linting kode frontend | `npm run lint` (`eslint .`) | Selesai tanpa error (`exit code 0`) | Pass |
| Production build Vite + React + D3 | `npm run build` (`vite build`) | `2.263` modul terkompilasi dalam `2,76s` (`dist/` terbentuk) | Pass |

### 3.3 Dashboard UI & UX Testing Scenarios (3 Tab)
Skenario uji interaksi dan tampilan untuk 3 tab dashboard (`Executive Overview`, `Analytical View`, `Detail & Diagnostic`) di browser (`http://localhost:5173`), dilengkapi pemeriksaan screenshot pada `visualizations/screenshots/`:

| ID | Skenario Uji | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|
| TC-01 | Muat awal Tab 1 (*Executive Overview*) tanpa filter | 7 KPI card, Line Chart + Brush, dan Bar Chart Kategori tampil sesuai angka acuan | Logika lolos di `validate_analytics.mjs`; visual Tab 1 tampil bersih pada `tab1_overview.jpg` (diuji dengan filter `2018-01..2018-09`: `USD 6,96M`, Margin `26,20%`, `541.073` unit) | Pass |
| TC-02 | Validasi agregasi Margin saat difilter | `Gross Profit Margin` dihitung dari `SUM(Gross_Profit) / SUM(Revenue)` (mis. `Electronics` = `44,6%`) | Logika lolos di `validate_analytics.mjs`; agregat `26,20%` tampil konsisten pada `tab1_overview.jpg` | Pass |
| TC-03 | Validasi agregasi Stock Cover saat difilter | `Stock Cover` dihitung dari `SUM(Stock_On_Hand) / SUM(Avg_Daily_Units_91d)` (mis. `Art & Crafts` = `12,98h`, `Airport` = `12,7h`) | Logika lolos di `validate_analytics.mjs`; angka `16,53 hari` dan rincian `Airport 12,7h` tampil pada `tab1_overview.jpg` & `tab2_analytical.jpg` | Pass |
| TC-04 | Filter Periode (`Year_Month`) & D3 Brush | Profitability berubah (mis. Jan–Sep 2018 Margin `26,20%`); KPI Stock Availability tetap Snapshot 30 Sep 2018 | Terverifikasi pada `tab1_overview.jpg` (`2018-01..2018-09`) dan `tab3_diagnostic.jpg` (`2017-02..2017-09`): Profitability & Brush berubah, KPI stok tetap `4,83%`, `16,53 hari`, `USD 300,21K` | Pass |
| TC-05 | Filter Global (Kota, Tipe Lokasi, Toko, Kategori) & Tab 2/3 | Dropdown Toko menyempit otomatis; Drill-Down Lokasi/Kota, Scatter 35 produk, Treemap, Distribution Bar (6 status), Lollipop (14 toko `<14h`), dan Tabel Diagnostik sinkron | Logika lolos di `validate_analytics.mjs`; seluruh visual Tab 2 & Tab 3 tampil lengkap pada `tab2_analytical.jpg` & `tab3_diagnostic.jpg` | Pass |
| TC-06 | Interaksi Cross-Filter, Drill-Down & Tooltip | Hover menampilkan tooltip detail; klik bar kategori/status/treemap menyaring view terkait & breadcrumb drill-down berfungsi | Tooltip terbukti tampil rapi pada `tab3_diagnostic.jpg` (`Sehat 14–60h`: `660`, `USD 160.010,98`); aksi klik drill-down & cross-filter belum diuji terpisah | Partial (Tooltip Pass) |
| TC-07 | Tombol Reset Filter & Chip Filter Aktif | Seluruh filter global, cross-filter, dan drill-down kembali ke kondisi awal (`ALL`) | Chip filter aktif (`Periode: 2018-01 s.d. 2018-09`) & tombol `Reset Filter` tampil pada 3 screenshot; aksi klik reset belum didokumentasikan | Pending (UI) |
| TC-08 | Empty State Filter (`Saltillo` + `Airport`) | Tidak terjadi `NaN`/error; komponen `EmptyState` & tombol Reset Filter tampil | Logika aman (`null`) lolos di `validate_analytics.mjs`; tampilan visual `EmptyState` di browser belum dicek | Pending (UI) |
| TC-09 | Keterbacaan, Aksesibilitas & Judul Insight | Judul insight, label sumbu, legenda, badge `Snapshot 30 Sep 2018`, dan kontras warna terbaca tanpa tumpang tindih | Kontras, hierarki, dan badge `Snapshot 30 Sep 2018` jelas; **temuan UX minor:** label `Magic Sand` dan `Lego Bricks (12,5%)` bertumpuk di Scatter Plot Tab 2, dan label `Electro...` terpotong di Treemap | Pass (dengan catatan UX) |
| TC-10 | Responsivitas Layar (Desktop & Layar Kecil) | Grid filter, KPI, dan grafik SVG tersusun rapi pada 1440px, 1280px, hingga tablet tanpa *overflow* horizontal | Tampilan desktop (`tab1`–`tab3`) rapi tanpa overflow; tampilan layar sempit/tablet belum dicek | Pending (UI) |
| TC-11 | Kesesuaian target KPI dengan Tugas 1 dan perbandingan target berbasis rata-rata per bulan | `TARGETS` berisi 8 nilai sesuai Tugas 1 (Revenue `773.600`; Gross Profit `228.200`; Margin `29,5%`; Units `60.119`; Zero Stock `2,7%`; Stock Cover `20` dan `14` hari; Inventory Value `313.000`). Baseline Jan–Sep 2018 menghasilkan Revenue `773.564`/bln, Gross Profit `202.694`/bln, Units `60.119`/bln, dan Margin `26,2%`. Inventory Value saat ini (`USD 300.209,58`) tidak melebihi batas | Seluruh pernyataan `assert` lulus di `validate_analytics.mjs`. Kartu KPI 2, 4, dan 7 menampilkan target; status target disembunyikan saat filter toko, kota, atau kategori aktif | Pass |
| TC-12 | Teks insight batang kategori dinamis mengikuti metrik dan filter | Kalimat berubah pada metrik Gross Profit, Revenue, Units, dan Margin %; data kosong menghasilkan teks kosong | validate_analytics.mjs lulus. Pengecekan visual di Tab 1 sesuai harapan | Pass |
| TC-13 | Label scatter yang berdekatan (Lego Bricks dan Magic Sand) tidak saling menimpa; label treemap tidak terpotong | Tidak ada kotak label yang beririsan; nama blok treemap utuh atau disembunyikan dengan tooltip | validate_analytics.mjs lulus. Pengecekan visual di Tab 2 sesuai harapan | Pass |

### 3.4 Audit Kesesuaian Dashboard terhadap Tugas 1 (KPI & Target)

Audit membandingkan kode dashboard dengan Kamus KPI dan target pada Tugas 1.

| Temuan | Dampak | Tindak Lanjut | Status |
|---|---|---|---|
| Target KPI 2 (Gross Profit `USD 228.200`/bln), KPI 4 (Units Sold `60.119`/bln), dan KPI 7 (Inventory Value `≤ USD 313.000`) belum ada di `TARGETS` dan belum tampil di kartu | Tiga dari tujuh KPI tidak dapat dibandingkan dengan targetnya | Lengkapi `TARGETS` di `analytics.js`; tambahkan rata-rata bulanan Gross Profit dan Units pada `computeKpis`; tampilkan target di `KpiSection.jsx` | Selesai, diuji di `TC-11` |
| Jenis KPI (Hasil atau Pendorong) tidak terlihat di antarmuka | Pembaca tidak dapat membedakan KPI hasil dan pendorong | Tambahkan label jenis KPI pada setiap kartu | Selesai |
| Rata-rata Revenue baseline (`USD 773.564`) tampil "belum tercapai" terhadap target `USD 773.600` | Baseline sendiri terbaca gagal | Bandingkan Revenue yang dibulatkan ke ratusan terdekat | Selesai |
| Periode bawaan 21 bulan dibandingkan dengan target berbasis baseline Jan–Sep 2018 | Status target pada tampilan awal dapat menyesatkan | Tambahkan keterangan baseline di bawah judul Profitability; pengguna dapat menyaring periode ke Jan–Sep 2018 | Selesai |
| Ambang status stok treemap Tab 2 (`Kritis < 14 hari`) berbeda dengan Tab 3 (`Kritis < 7 hari`) | Istilah "Kritis" tidak seragam antar-tab | Ubah label treemap dari "Kritis" menjadi "Di bawah target (<14 hari)" pada legenda dan tooltip; ambang 14 hari tetap karena sesuai target Stock Cover per toko | Selesai |

## 4. Evaluasi Tampilan & Pengalaman Pengguna (UX)
Hasil pemeriksaan tampilan dari 3 screenshot (`visualizations/screenshots/`):

- [x] **Tab 1 — Executive Overview** (`visualizations/screenshots/tab1_overview.jpg`): Hierarki 7 KPI, garis target, D3 Brush, dan penanda `Snapshot 30 Sep 2018` sangat jelas. *Catatan:* teks insight statis di bawah Bar Chart Kategori masih menyebut *"Toys memimpin omzet..."* meskipun saat filter `2018-01..2018-09` mode `Gross Profit` batang teratas adalah `Art & Crafts` (`$480,41K`).
- [x] **Tab 2 — Analytical View** (`visualizations/screenshots/tab2_analytical.jpg`): Drill-down Tipe Lokasi dan Treemap mudah dibaca. *Temuan untuk perbaikan:* pada Scatter Plot (*Portofolio Produk*), label **`Magic Sand`** dan **`Lego Bricks (12,5%)`** saling menimpa; blok sempit `Electronics` pada Treemap terpotong menjadi `Electro...` (masih terbantu tooltip).
- [x] **Tab 3 — Detail & Diagnostic** (`visualizations/screenshots/tab3_diagnostic.jpg`): Distribution Bar (6 status) beserta tooltip hover, Lollipop Chart (15 toko terendah + garis batas `14h` dan `20h`), dan Tabel Prioritas Restock tampil sangat rapi dan mudah dipindai.

## 5. Conclusion

- **Kesiapan Data, Logika & Build (`Pass`):** Dataset final `data/final/` (sinkron 100% ke `dashboard/public/data/`), seluruh perhitungan analitik 3 tab (`validate_analytics.mjs`), `eslint`, dan `vite build` telah lolos tanpa error.
- **Kesiapan UI/UX (`Mayoritas Pass / Catatan Minor`):** Tiga tab utama telah diverifikasi melalui screenshot (`tab1_overview.jpg`, `tab2_analytical.jpg`, `tab3_diagnostic.jpg`) dan berfungsi baik. Masih ada temuan UX minor pada penempatan label Scatter Plot (`Magic Sand` vs `Lego Bricks`) untuk ditindaklanjuti Clara, serta uji visual `EmptyState` (`TC-08`), klik Reset/Drill-down (`TC-06`–`TC-07`), dan layar kecil (`TC-10`) yang perlu dicek jika diperlukan sebelum finalisasi laporan.

## 6. Responsibility

Elsya bertanggung jawab menyusun skenario pengujian dan melakukan evaluasi terhadap fungsi serta tampilan dashboard.

Clara membantu memperbaiki permasalahan teknis yang ditemukan.

Arif dan Mas Ferin membantu memvalidasi kesesuaian hasil KPI dan data yang ditampilkan.