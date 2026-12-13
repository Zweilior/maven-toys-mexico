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

### 3.2 Dashboard Testing Scenarios (Rencana Uji Implementasi D3.js)
Pengujian UI dan fungsionalitas dashboard menunggu selesainya implementasi source code pada `dashboard/src/` oleh Clara.

| ID | Skenario Uji | Hasil yang Diharapkan | Hasil Aktual | Status |
|---|---|---|---|---|
| TC-01 | Muat halaman awal tanpa filter | Seluruh 7 KPI card, grafik Profitability, dan grafik Stock Availability tampil sesuai angka acuan | Belum diuji (`dashboard/src/` belum tersedia) | Pending |
| TC-02 | Validasi agregasi Margin saat difilter | `Gross Profit Margin` dihitung dari `Total Gross_Profit / Total Revenue`, bukan rata-rata per baris | Belum diuji | Pending |
| TC-03 | Validasi agregasi Stock Cover saat difilter | `Stock Cover` per kategori/kota dihitung dari `Total Stock_On_Hand / Total Avg_Daily_Units_91d` | Belum diuji | Pending |
| TC-04 | Filter Periode (`Year_Month`) | Grafik & KPI penjualan berubah sesuai rentang bulan; KPI stok tetap menampilkan snapshot 30 Sep 2018 | Belum diuji | Pending |
| TC-05 | Filter Kategori & Toko/Kota/Lokasi | Seluruh KPI card, grafik penjualan, grafik stok, dan tabel risiko berubah serentak | Belum diuji | Pending |
| TC-06 | Interaksi Cross-Filter & Tooltip | Hover menampilkan detail angka + satuan yang benar; klik bar memfilter visualisasi lain | Belum diuji | Pending |
| TC-07 | Tombol Reset Filter | Seluruh filter kembali ke kondisi awal (`Semua`) dan angka kembali ke total penuh | Belum diuji | Pending |
| TC-08 | Empty State Filter | Kombinasi filter tanpa data menampilkan pesan informatif dan tombol reset tanpa error console | Belum diuji | Pending |
| TC-09 | Keterbacaan & UX Visual | Judul, label sumbu, legenda, dan badge `Snapshot 30 Sep 2018` terbaca jelas tanpa tumpang tindih | Belum diuji | Pending |
| TC-10 | Responsivitas Layar (Desktop & Laptop) | Layout grid tersusun rapi di lebar 1366px–1920px maupun layar lebih sempit | Belum diuji | Pending |

## 4. Conclusion

- **Kesiapan Data (`Pass`):** Dataset final di `data/final/` telah tervalidasi 100% sesuai jumlah baris, integritas relasi star schema, dan angka acuan 7 KPI pada `docs/data_transformation.md`.
- **Kesiapan Dashboard (`Pending`):** Wireframe UX (`visualizations/wireframes/dashboard_wireframe.html`) dan skenario pengujian (`TC-01` s.d. `TC-10`) telah siap. Eksekusi pengujian fungsional, evaluasi UX, dan pengambilan screenshot ke `visualizations/screenshots/` akan dilakukan setelah implementasi D3.js di `dashboard/src/` selesai.

## 5. Responsibility

Elsya bertanggung jawab menyusun skenario pengujian dan melakukan evaluasi terhadap fungsi serta tampilan dashboard.

Clara membantu memperbaiki permasalahan teknis yang ditemukan.

Arif dan Mas Ferin membantu memvalidasi kesesuaian hasil KPI dan data yang ditampilkan.