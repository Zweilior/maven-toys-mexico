# Visualization Plan

## 1. Objective
Merancang visualisasi yang mampu menyampaikan informasi bisnis berdasarkan hasil pengolahan dan analisis data.

## 2. Business Focus

### Profitability Analysis
Fokus pada pendapatan dan keuntungan penjualan.

### Stock Availability Analysis
Fokus pada kondisi persediaan dan potensi risiko kehabisan stok.

## 3. Planned Visualizations

| KPI | Planned Visualization |
|---|---|
| Revenue | Line Chart |
| Gross Profit | Bar Chart |
| Gross Profit Margin | KPI Card |
| Units Sold | Bar Chart |
| Zero Stock Rate | KPI Card |
| Stock Cover (Agregat) | KPI Card |
| Inventory Value | Bar Chart |

## 4. Dashboard Interaction & UX Layout

Rancangan wireframe tersedia pada `visualizations/wireframes/dashboard_wireframe.html`.

### Tata Letak (3 Zona Utama)
1. **Zona Atas — Header & Global Filter Bar:**
   - Filter Periode (`Year_Month`), Kota (`Store_City`), Tipe Lokasi (`Store_Location`), Toko (`Store_Name`), Kategori (`Product_Category`), serta tombol **Reset Filter**.
2. **Zona Tengah — 7 KPI Cards (2 Kelompok):**
   - *Profitability:* Revenue, Gross Profit, Gross Profit Margin, Units Sold.
   - *Stock Availability:* Zero Stock Rate, Stock Cover (Agregat), Inventory Value — diberi penanda **Snapshot 30 Sep 2018**.
3. **Zona Bawah — Grafik & Daftar Risiko Stok:**
   - *Profitability:* Line Chart tren bulanan Revenue (& Gross Profit), Bar Chart Gross Profit / Units Sold per Kategori, dan Bar Chart Top Toko.
   - *Stock Availability:* Bar Chart Inventory Value per Kategori/Kota dan tabel fokus kombinasi toko-produk berisiko, mencakup stok nol (`Is_Zero_Stock = 1`) serta Stock Cover rendah berdasarkan `Stock_Cover_Days` untuk pasangan yang memiliki penjualan.   - *Stock Availability:* Bar Chart Inventory Value per Kategori/Kota dan tabel fokus kombinasi toko-produk berisiko (`Is_Zero_Stock = 1` & `Stock_Cover_Days` rendah).

### Aturan Interaksi
- **Filter waktu (`Year_Month`):** Hanya memengaruhi bagian *Profitability* (`fact_sales_monthly`). Bagian *Stock Availability* menggunakan `fact_inventory_snapshot` (foto stok per 30 September 2018), sehingga tetap konsisten dan tidak ikut terfilter oleh bulan penjualan.
- **Filter toko, kota, lokasi, dan kategori:** Memengaruhi seluruh KPI dan visualisasi secara serentak. Pada Stock Cover, perhitungan agregat dilakukan ulang berdasarkan seluruh record inventory yang sesuai dengan filter aktif, termasuk pasangan toko-produk tanpa penjualan.
- **Cross-filtering:** Mengklik kategori pada Bar Chart akan menyorot kategori tersebut dan memfilter grafik lain; klik ulang atau tekan **Reset Filter** untuk mengembalikan tampilan awal.
- **Tooltip:** Menampilkan nilai absolut (USD / unit), persentase margin atau hari stock cover, serta label periode/kategori yang sedang disorot.

## 5. Design Considerations
- **Hierarki visual:** Ringkasan 7 KPI ditempatkan paling atas agar pertanyaan bisnis terjawab dalam sekali lihat sebelum masuk ke grafik detail.
- **Konsistensi rumus agregat:** Saat filter diterapkan, `Gross Profit Margin` dihitung dari `Total Gross_Profit / Total Revenue` dan `Stock Cover` dari `Total Stock_On_Hand / Total Avg_Daily_Units_91d`. Perhitungan Stock Cover menggunakan seluruh record persediaan yang sesuai dengan filter aktif, termasuk pasangan toko-produk tanpa penjualan dalam 91 hari terakhir. Pasangan tanpa penjualan tetap menyumbang stok pada pembilang, tetapi tidak memiliki Stock Cover individual. Filter waktu hanya memengaruhi data penjualan, sedangkan Stock Cover tetap menggunakan snapshot persediaan per 30 September 2018.
- **Format angka & label:** Nilai uang memakai format seragam (`USD`, 2 desimal penuh pada tooltip/sublabel dan ringkas `M`/`K` pada KPI card); bar chart kategori memakai orientasi horizontal agar nama kategori terbaca tanpa terpotong.
- **Kontras & status risiko:** Gunakan warna netral untuk data umum dan penanda warna berkontras aman buta warna untuk status `Zero Stock` / risiko stok rendah.
- **Empty state:** Jika kombinasi filter menghasilkan nol data, tampilkan pesan yang jelas beserta tombol **Reset Filter** alih-alih grafik kosong.

## 6. Notes
Jenis visualisasi dan interaksi dapat disesuaikan berdasarkan hasil Exploratory Data Analysis dan kebutuhan pengguna.

## 7. Responsibility

- Clara bertanggung jawab menentukan dan mengimplementasikan jenis visualisasi menggunakan D3.js.
- Elsya bertanggung jawab merancang wireframe, tata letak, dan pengalaman pengguna.
- Arif bertanggung jawab memvalidasi kesesuaian visualisasi dengan business problem dan KPI.