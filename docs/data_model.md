# Data Model

Notebook: `notebooks/04_data_modeling.ipynb`

## Tujuan
Menyusun model data berbentuk star schema supaya 7 KPI mudah dihitung dan dashboard mudah dibuat. Pada star schema, ada tabel fakta di tengah yang berisi angka, dan tabel dimensi di sekelilingnya yang berisi keterangan.

## Business Process
Ada dua proses yang dimodelkan:
1. Penjualan toko. KPI-nya Revenue, Gross Profit, Gross Profit Margin, dan Units Sold.
2. Persediaan toko. KPI-nya Zero Stock Rate, Stock Cover, dan Inventory Value.

## Grain
Grain artinya satu baris di tabel itu mewakili apa.

| Tabel fakta | Satu baris mewakili |
|---|---|
| fact_sales_monthly | 1 toko, 1 produk, 1 bulan |
| fact_inventory_snapshot | 1 toko, 1 produk, stok per 30 September 2018 |

Data transaksi asli (satu baris per `Sale_ID`) tidak dimasukkan ke dashboard karena terlalu besar. Dengan grain bulanan, ukuran file kecil dan tren per bulan tetap bisa ditampilkan.

## Fact Tables

**fact_sales_monthly** (22.931 baris). Kolom angka: Transactions, Units, Revenue, Cost, Gross_Profit. Semuanya bisa dijumlahkan.

**fact_inventory_snapshot** (1.593 baris). Kolom angka: Stock_On_Hand, Is_Zero_Stock, Inventory_Value, Retail_Value, Units_90d, Avg_Daily_Units_90d, Stock_Cover_Days. Stok bisa dijumlahkan antar toko atau produk, tapi tidak antar waktu karena hanya ada satu foto stok. Stock_Cover_Days adalah rasio, jadi kalau ingin hasil per kota atau kategori, hitung ulang dari totalnya.

## Dimension Tables

| Tabel | Baris | Kunci | Isi |
|---|---:|---|---|
| dim_product | 35 | Product_ID | Nama, kategori, biaya, harga, margin per unit |
| dim_store | 50 | Store_ID | Nama toko, kota, jenis lokasi, tanggal buka, umur toko |
| dim_date | 638 | Date_Key | Tahun, kuartal, bulan, nama hari, penanda akhir pekan |

Ketiga dimensi dipakai bersama oleh kedua tabel fakta. Karena itu penjualan dan stok bisa dibandingkan per toko atau per produk yang sama.

## Relationships

```mermaid
erDiagram
    dim_date    ||--o{ fact_sales_monthly : Date_Key
    dim_store   ||--o{ fact_sales_monthly : Store_ID
    dim_product ||--o{ fact_sales_monthly : Product_ID
    dim_date    ||--o{ fact_inventory_snapshot : "Snapshot_Date_Key"
    dim_store   ||--o{ fact_inventory_snapshot : Store_ID
    dim_product ||--o{ fact_inventory_snapshot : Product_ID
```

Semua relasinya satu ke banyak: satu baris dimensi bisa dipakai banyak baris fakta.

## Hasil pengecekan model
- Kunci utama tidak ada yang kembar di kelima tabel.
- Semua `Store_ID`, `Product_ID`, dan `Date_Key` di tabel fakta ada di tabel dimensinya.
- Fakta digabung dengan ketiga dimensi, jumlah barisnya tetap (tidak ada baris berlipat).
- Revenue, Cost, dan Gross Profit cocok dengan harga dan biaya di dim_product.

## Catatan untuk Clara
- File dibaca dari `data/final/` memakai `d3.csv(...)`, lalu disambung lewat `Store_ID`, `Product_ID`, dan `Date_Key`.
- `Date_Key` di fakta penjualan selalu tanggal 1 tiap bulan. Untuk label bulan, pakai kolom `Year_Month` dari dim_date.
- Margin dan Stock Cover jangan dirata-ratakan antar baris. Hitung dari total (lihat `data_transformation.md`).

## Responsibility

Mas Ferin bertanggung jawab merancang dan mengimplementasikan Data Model, termasuk menentukan Fact Table, Dimension Table, grain, dan hubungan antartabel.

Arif membantu memvalidasi model berdasarkan kebutuhan analisis dan KPI yang telah disepakati.
