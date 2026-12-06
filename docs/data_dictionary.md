# Data Dictionary

Penjelasan kolom di setiap dataset. Tipe data yang ditulis adalah tipe setelah cleaning (folder `data/processed/`).

## 1. Sales (829.262 baris)

| Column | Data Type | Description |
|---|---|---|
| Sale_ID | Integer | ID transaksi, unik |
| Date | Date | Tanggal transaksi (2017-01-01 sampai 2018-09-30) |
| Store_ID | Integer | ID toko, mengacu ke Stores |
| Product_ID | Integer | ID produk, mengacu ke Products |
| Units | Integer | Jumlah unit yang terjual (1 sampai 30) |

## 2. Products (35 baris)

| Column | Data Type | Description |
|---|---|---|
| Product_ID | Integer | ID produk, unik |
| Product_Name | String | Nama produk |
| Product_Category | String | Kategori: Toys, Art & Crafts, Games, Electronics, Sports & Outdoors |
| Product_Cost | Decimal | Biaya per unit (USD). Di data mentah berupa teks "$9.99", sudah diubah jadi angka |
| Product_Price | Decimal | Harga jual per unit (USD). Sama seperti di atas |

## 3. Stores (50 baris)

| Column | Data Type | Description |
|---|---|---|
| Store_ID | Integer | ID toko, unik |
| Store_Name | String | Nama toko |
| Store_City | String | Kota lokasi toko |
| Store_Location | String | Jenis lokasi: Downtown, Commercial, Residential, Airport |
| Store_Open_Date | Date | Tanggal toko mulai buka |

## 4. Inventory (1.593 baris)

| Column | Data Type | Description |
|---|---|---|
| Store_ID | Integer | ID toko |
| Product_ID | Integer | ID produk |
| Stock_On_Hand | Integer | Jumlah stok. Datanya foto stok pada satu waktu (tanpa tanggal), dianggap per 2018-09-30 |

Satu baris inventory dikenali dari pasangan `Store_ID` dan `Product_ID`.

## 5. Dataset final (folder `data/final/`)

### fact_sales_monthly (22.931 baris)
Satu baris = satu toko, satu produk, satu bulan.

| Column | Description |
|---|---|
| Date_Key | Tanggal 1 pada bulan itu, format YYYYMMDD (contoh 20170101). Mengacu ke dim_date |
| Store_ID | Mengacu ke dim_store |
| Product_ID | Mengacu ke dim_product |
| Transactions | Jumlah transaksi |
| Units | Total unit terjual |
| Revenue | Total pendapatan = Units x harga jual (USD) |
| Cost | Total biaya = Units x biaya produk (USD) |
| Gross_Profit | Revenue - Cost (USD) |

### fact_inventory_snapshot (1.593 baris)
Satu baris = satu toko, satu produk, kondisi stok per 30 September 2018.

| Column | Description |
|---|---|
| Snapshot_Date_Key | 20180930. Mengacu ke dim_date |
| Store_ID, Product_ID | Mengacu ke dimensi |
| Stock_On_Hand | Jumlah stok |
| Is_Zero_Stock | 1 kalau stok 0, selain itu 0 |
| Inventory_Value | Stock_On_Hand x biaya produk (USD) |
| Retail_Value | Stock_On_Hand x harga jual (USD) |
| Units_90d | Unit terjual dalam 90 hari terakhir (3 Juli sampai 30 September 2018) |
| Avg_Daily_Units_90d | Units_90d dibagi 90 |
| Stock_Cover_Days | Stock_On_Hand dibagi Avg_Daily_Units_90d, artinya stok cukup untuk berapa hari. Kosong kalau tidak ada penjualan 90 hari terakhir (93 baris) |

### Tabel dimensi

| Tabel | Baris | Kolom |
|---|---:|---|
| dim_product | 35 | Product_ID, Product_Name, Product_Category, Unit_Cost, Unit_Price, Unit_Margin, Unit_Margin_Pct |
| dim_store | 50 | Store_ID, Store_Name, Store_City, Store_Location, Store_Open_Date, Store_Open_Year, Store_Age_Years |
| dim_date | 638 | Date_Key, Date, Year, Quarter, Year_Quarter, Month_Num, Month_Name, Year_Month, Day_Of_Week, Day_Name, Is_Weekend |

`Store_Age_Years` dihitung sampai 30 September 2018. `Day_Of_Week` bernilai 1 untuk Senin sampai 7 untuk Minggu.
