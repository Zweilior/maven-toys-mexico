# Data Transformation

Notebook: `notebooks/03_data_transformation.ipynb`

## 1. Tujuan
Menggabungkan dataset hasil cleaning dan menyiapkan tabel yang ringan untuk dashboard. Data sales aslinya 829 ribu baris (sekitar 21 MB), sedangkan dashboard D3 sebaiknya memakai file maksimal 10 MB. Jadi data diringkas dulu.

## 2. Data yang dipakai
Folder `data/processed/`: `sales_clean`, `products_clean`, `stores_clean`, `inventory_clean`.

## 3. Langkah
1. **Gabungkan tabel.** Sales digabung dengan products lewat `Product_ID`, dan dengan stores lewat `Store_ID`. Semua baris sales menemukan pasangannya (cocok 100%), dan jumlah barisnya tetap 829.262, jadi tidak ada baris yang berlipat.
2. **Hitung kolom baru.** Revenue = Units x harga jual. Cost = Units x biaya produk. Gross Profit = Revenue - Cost.
3. **Ringkas per bulan.** Transaksi dijumlahkan per toko, produk, dan bulan, menjadi `fact_sales_monthly` (22.931 baris, sekitar 0,9 MB). Kolom toko dan produk tetap ada, jadi dashboard masih bisa difilter per toko, kota, dan kategori.
4. **Siapkan tabel stok.** Inventory digabung dengan biaya/harga produk dan penjualan 90 hari terakhir, menjadi `fact_inventory_snapshot`. Di sini dihitung nilai persediaan, penanda stok nol, dan Stock Cover.
5. **Cocokkan dengan data mentah.** Total dihitung ulang dari data mentah lalu dibandingkan dengan tabel ringkasan. Hasilnya sama persis.

## 4. Rumus KPI
Rumus ini usulan dan masih perlu disetujui Arif.

| KPI | Rumus |
|---|---|
| Revenue | Jumlah Revenue |
| Gross Profit | Jumlah Gross_Profit |
| Gross Profit Margin | Total Gross_Profit dibagi total Revenue |
| Units Sold | Jumlah Units |
| Zero Stock Rate | Jumlah baris stok nol dibagi jumlah baris inventory |
| Stock Cover (hari) | Stock_On_Hand dibagi rata-rata penjualan harian 90 hari terakhir |
| Inventory Value | Jumlah dari Stock_On_Hand x biaya produk |

Catatan: untuk margin, hitung dari total (total profit dibagi total revenue). Jangan merata-ratakan margin per baris, karena hasilnya akan berbeda. Begitu juga Stock Cover per kota atau kategori: jumlahkan stoknya, bagi dengan jumlah penjualan hariannya.

## 5. Asumsi
- Data inventory dianggap kondisi per 30 September 2018.
- Penjualan yang dipakai untuk Stock Cover adalah 90 hari terakhir (3 Juli sampai 30 September 2018). Angka 90 bisa diganti kalau tim punya pertimbangan lain.
- Kombinasi toko dan produk yang tidak ada di inventory (157 kombinasi) dibiarkan kosong.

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
| Stock Cover (median) | 17,7 hari |

## 7. Hasil
Disimpan di `data/final/`: `fact_sales_monthly.csv` dan `fact_inventory_snapshot.csv`. Tabel dimensinya dibuat di notebook 04. Total seluruh file final sekitar 1 MB.

## 8. Responsibility

Mas Ferin bertanggung jawab melakukan Data Transformation dan integrasi dataset agar siap digunakan untuk Data Modeling dan pengembangan dashboard.

Arif membantu memvalidasi hasil transformasi agar sesuai dengan definisi KPI dan kebutuhan analisis.
