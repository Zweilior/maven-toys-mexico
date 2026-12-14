# Data Transformation

Notebook: `notebooks/03_data_transformation.ipynb`

## 1. Tujuan
Menggabungkan dataset hasil cleaning dan menyiapkan tabel yang ringan untuk dashboard. Data sales aslinya 829 ribu baris (sekitar 21 MB), sedangkan dashboard D3 sebaiknya memakai file maksimal 10 MB. Jadi data diringkas dulu.

## 2. Data yang dipakai
Folder `data/processed/`: `sales_clean`, `products_clean`, `stores_clean`, `inventory_clean`.

## 3. Langkah
1. **Gabungkan tabel.** Sales digabung dengan products lewat `Product_ID`, dan dengan stores lewat `Store_ID`. Semua baris sales menemukan pasangannya (cocok 100%), dan jumlah barisnya tetap 829.262, jadi tidak ada baris yang berlipat.
2. **Hitung kolom baru.** Revenue = Units x harga jual. Cost = Units x biaya produk. Gross Profit = Revenue - Cost.
3. **Ringkas per bulan.** Transaksi dijumlahkan per toko, produk, dan bulan, menjadi `fact_sales_monthly` (22.931 baris, sekitar 0,9 MB). Kunci waktu, toko, dan produk (`Date_Key`, `Store_ID`, `Product_ID`) tetap dipertahankan agar dashboard dapat memfilter per waktu, toko, kota, tipe lokasi, dan kategori setelah dihubungkan dengan tabel dimensi.
4. **Siapkan tabel stok.** Inventory digabung dengan biaya/harga produk dan penjualan 91 hari terakhir, menjadi `fact_inventory_snapshot`. Di sini dihitung nilai persediaan, penanda stok nol, rata-rata penjualan harian, dan Stock Cover.
5. **Cocokkan dengan data mentah.** Total dihitung ulang dari data mentah lalu dibandingkan dengan tabel ringkasan. Hasilnya sama persis.


## 4. Rumus KPI

| KPI | Rumus |
|---|---|
| Revenue | Jumlah Revenue |
| Gross Profit | Jumlah Gross_Profit |
| Gross Profit Margin | Total Gross_Profit dibagi total Revenue |
| Units Sold | Jumlah Units |
| Zero Stock Rate | Jumlah baris stok nol dibagi jumlah baris inventory |
| Stock Cover (hari) | Total Stock_On_Hand dibagi total Avg_Daily_Units_91d |
| Inventory Value | Jumlah dari Stock_On_Hand x biaya produk |

Catatan:
- Gross Profit Margin dihitung dari total profit dibagi total revenue, bukan rata-rata margin per baris.
- Stock Cover agregat dihitung dari total stok seluruh record inventory dibagi total rata-rata penjualan harian selama 91 hari.
- Untuk Stock Cover per toko, hitung total stok seluruh produk pada toko tersebut dibagi total rata-rata penjualan harian seluruh produk pada toko tersebut.
- Seluruh record inventory tetap dimasukkan dalam perhitungan Stock Cover agregat, termasuk pasangan toko-produk tanpa penjualan selama 91 hari terakhir.
- Pada tingkat pasangan toko-produk, Stock Cover hanya dihitung jika `Units_91d > 0`. Pasangan tanpa penjualan diberi nilai kosong (`NaN`) karena Stock Cover individual tidak dapat dihitung.
- Jangan menghitung Stock Cover agregat dengan merata-ratakan nilai Stock Cover setiap pasangan toko-produk.


## 5. Asumsi

- Data inventory dianggap sebagai kondisi persediaan per 30 September 2018.
- Penjualan yang dipakai untuk Stock Cover adalah 91 hari terakhir, yaitu 2 Juli sampai 30 September 2018 (inklusif).
- Kombinasi toko dan produk yang tidak ada di inventory (157 kombinasi) dibiarkan kosong dan tidak diasumsikan memiliki stok nol.
- Kombinasi toko-produk tanpa penjualan selama 91 hari tetap dimasukkan dalam total stok untuk perhitungan Stock Cover agregat, tetapi Stock Cover pada tingkat pasangan tersebut tidak dihitung karena tidak memiliki rata-rata penjualan harian yang dapat digunakan sebagai pembagi.
- Filter waktu pada dashboard hanya memengaruhi data penjualan. Stock Cover tetap menggunakan snapshot persediaan per 30 September 2018.

## 6. Angka acuan
Angka ini bisa dipakai untuk mengecek apakah dashboard sudah benar.

| Ukuran | Nilai |
|---|---:|
| Transaksi | 829.262 |
| Units Sold | 1.090.565 |
| Revenue | USD 14.444.572,35 |
| Cost | USD 10.430.543,35 |
| Gross Profit | USD 4.014.029,00 |
| Gross Profit Margin | 27,79% |
| Zero Stock Rate | 4,83% (77 dari 1.593) |
| Inventory Value | USD 300.209,58 |
| Stock Cover agregat | 16,53 hari |
| Toko memenuhi target Stock Cover minimal 14 hari | 36 dari 50 toko |
| Median Stock Cover pasangan dengan penjualan (statistik deskriptif) | 17,8 hari |

## 7. Hasil
Disimpan di `data/final/`: `fact_sales_monthly.csv` dan `fact_inventory_snapshot.csv`. Tabel dimensinya dibuat di notebook 04. Total seluruh file final sekitar 1 MB.

Catatan penggunaan di dashboard (`docs/visualization_plan.md`): kolom `Stock_On_Hand` dan `Stock_Cover_Days` pada `fact_inventory_snapshot.csv` juga digunakan di lapisan visualisasi untuk mengelompokkan status kesehatan stok (`Zero Stock`, `Kritis <7h`, `Waspada 7–14h`, `Sehat 14–60h`, `Overstock >60h`, dan `Tanpa Penjualan 91h`) serta memantau kepatuhan target per toko (`≥14 hari`: 36 toko memenuhi, 14 toko belum).

## 8. Responsibility

Mas Ferin bertanggung jawab melakukan Data Transformation dan integrasi dataset agar siap digunakan untuk Data Modeling dan pengembangan dashboard.

Arif membantu memvalidasi hasil transformasi agar sesuai dengan definisi KPI dan kebutuhan analisis.
