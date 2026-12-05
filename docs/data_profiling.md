# Data Profiling — Maven Toys Mexico

**Proyek:** Business Intelligence Maven Toys Mexico  
**Tahap:** Data Understanding dan Data Profiling  
**Sumber Data:** Maven Toys Mexico Dataset

---

## 1. Pendahuluan

Data profiling merupakan proses pemeriksaan awal terhadap dataset untuk memahami struktur, karakteristik, kualitas, dan kondisi data sebelum dilakukan proses data cleaning, data transformation, dan data modeling.

Pada proyek Business Intelligence Maven Toys Mexico, data profiling dilakukan terhadap empat dataset utama, yaitu Sales, Products, Stores, dan Inventory.

Pemeriksaan ini bertujuan untuk mengetahui kelengkapan data, mengidentifikasi duplikasi, memeriksa tipe data, mengevaluasi validitas nilai, serta memastikan konsistensi hubungan antar-dataset.

Hasil profiling akan digunakan sebagai dasar dalam menentukan langkah pengolahan data agar dataset dapat dimanfaatkan untuk menjawab permasalahan bisnis dan menghasilkan KPI yang telah ditentukan pada tahap Business Understanding.

## 2. Dataset yang Digunakan

Terdapat empat dataset yang digunakan dalam proyek ini.

| Dataset | Jumlah Baris | Jumlah Kolom | Deskripsi |
|---|---:|---:|---|
| Sales | 829.262 | 5 | Data transaksi penjualan produk |
| Products | 35 | 5 | Informasi produk, kategori, biaya, dan harga |
| Stores | 50 | 5 | Informasi toko dan lokasi operasional |
| Inventory | 1.593 | 3 | Informasi jumlah persediaan produk pada setiap toko |

### 2.1 Sales

Dataset Sales berisi catatan transaksi penjualan dengan atribut:

- `Sale_ID`: Identitas unik transaksi.
- `Date`: Tanggal transaksi.
- `Store_ID`: Identitas toko tempat transaksi berlangsung.
- `Product_ID`: Identitas produk yang terjual.
- `Units`: Jumlah unit produk yang terjual.

### 2.2 Products

Dataset Products berisi informasi produk dengan atribut:

- `Product_ID`: Identitas produk.
- `Product_Name`: Nama produk.
- `Product_Category`: Kategori produk.
- `Product_Cost`: Biaya atau harga pokok produk.
- `Product_Price`: Harga jual produk.

### 2.3 Stores

Dataset Stores berisi informasi lokasi toko dengan atribut:

- `Store_ID`: Identitas toko.
- `Store_Name`: Nama toko.
- `Store_City`: Kota tempat toko berada.
- `Store_Location`: Kategori lokasi toko.
- `Store_Open_Date`: Tanggal toko mulai beroperasi.

### 2.4 Inventory

Dataset Inventory berisi informasi persediaan produk dengan atribut:

- `Store_ID`: Identitas toko.
- `Product_ID`: Identitas produk.
- `Stock_On_Hand`: Jumlah stok produk yang tersedia.

## 3. Metodologi Data Profiling

Proses data profiling dilakukan menggunakan Python dengan library Pandas dan NumPy melalui Jupyter Notebook.

Beberapa pemeriksaan yang dilakukan meliputi:

1. Pemeriksaan struktur dan dimensi dataset menggunakan `shape`.
2. Pemeriksaan isi data menggunakan `head()`.
3. Pemeriksaan tipe data menggunakan `info()`.
4. Pemeriksaan missing values menggunakan `isnull().sum()`.
5. Pemeriksaan duplikasi menggunakan `duplicated()`.
6. Pemeriksaan statistik deskriptif menggunakan `describe()`.
7. Pemeriksaan keunikan primary key.
8. Pemeriksaan konsistensi foreign key antar-dataset.
9. Pemeriksaan validitas nilai numerik.
10. Pemeriksaan validitas dan rentang tanggal.

## 4. Hasil Data Profiling

### 4.1 Pemeriksaan Struktur Dataset

Berdasarkan hasil pemeriksaan, diperoleh ukuran masing-masing dataset sebagai berikut:

| Dataset | Baris | Kolom |
|---|---:|---:|
| Sales | 829.262 | 5 |
| Products | 35 | 5 |
| Stores | 50 | 5 |
| Inventory | 1.593 | 3 |
| **Total** | **830.940** | **18** |

Dataset Sales merupakan dataset dengan jumlah record terbesar, yaitu 829.262 baris. Dataset ini menjadi sumber utama informasi transaksi penjualan.

### 4.2 Pemeriksaan Missing Values

Pemeriksaan missing values dilakukan untuk mengetahui keberadaan nilai kosong pada setiap kolom.

Hasil pemeriksaan menunjukkan bahwa seluruh kolom pada keempat dataset memiliki nilai kosong sebanyak nol.

| Dataset | Missing Values |
|---|---:|
| Sales | 0 |
| Products | 0 |
| Stores | 0 |
| Inventory | 0 |

**Kesimpulan:** Tidak ditemukan missing values pada seluruh dataset sehingga tidak diperlukan proses imputasi atau penghapusan baris akibat nilai kosong berdasarkan pemeriksaan ini.

### 4.3 Pemeriksaan Duplikasi Data

Pemeriksaan duplikasi dilakukan menggunakan fungsi `duplicated()` untuk mengidentifikasi baris yang memiliki isi identik.

| Dataset | Jumlah Baris Duplikat |
|---|---:|
| Sales | 0 |
| Products | 0 |
| Stores | 0 |
| Inventory | 0 |

**Kesimpulan:** Tidak ditemukan duplikasi baris secara keseluruhan pada keempat dataset.

### 4.4 Pemeriksaan Tipe Data

Berdasarkan pemeriksaan menggunakan `info()`, ditemukan beberapa atribut yang masih menggunakan tipe data teks meskipun secara fungsional lebih sesuai menggunakan tipe data numerik atau datetime.

| Dataset | Kolom | Tipe Data Awal | Tipe Data yang Diperlukan |
|---|---|---|---|
| Sales | Date | String | Datetime |
| Products | Product_Cost | String | Numeric |
| Products | Product_Price | String | Numeric |
| Stores | Store_Open_Date | String | Datetime |

Kolom harga produk menggunakan format mata uang dengan simbol `$`, sehingga perlu dilakukan penghapusan simbol mata uang dan konversi menjadi numerik.

### 4.5 Statistik Deskriptif

Pemeriksaan statistik deskriptif dilakukan untuk memahami distribusi nilai dan karakteristik setiap dataset.

**A. Sales**

| Atribut | Minimum | Rata-rata | Maksimum |
|---|---:|---:|---:|
| Sale_ID | 1 | 414.631,5 | 829.262 |
| Store_ID | 1 | 25,28 | 50 |
| Product_ID | 1 | 15,01 | 35 |
| Units | 1 | 1,32 | 30 |

Dari hasil tersebut, diketahui bahwa jumlah unit penjualan memiliki nilai minimum satu unit, rata-rata sekitar 1,32 unit, dan maksimum 30 unit.

**B. Products**

| Atribut | Minimum | Rata-rata | Maksimum |
|---|---:|---:|---:|
| Product_ID | 1 | 18 | 35 |
| Product_Cost | $1,99 | $10,25 | $34,99 |
| Product_Price | $2,99 | $14,76 | $39,99 |

Dataset Products memiliki 35 produk dengan lima kategori produk yang berbeda.

**C. Stores**

| Atribut | Hasil |
|---|---:|
| Jumlah toko | 50 |
| Jumlah kota berbeda | 29 |
| Jumlah kategori lokasi | 4 |
| Jumlah nama toko unik | 50 |

Dataset Stores mencakup 50 toko yang tersebar di 29 kota dengan empat kategori lokasi.

**D. Inventory**

| Atribut | Minimum | Rata-rata | Maksimum |
|---|---:|---:|---:|
| Store_ID | 1 | 25,33 | 50 |
| Product_ID | 1 | 18,07 | 35 |
| Stock_On_Hand | 0 | 18,67 | 139 |

Rata-rata persediaan produk pada setiap kombinasi toko dan produk adalah sekitar 18,67 unit.

### 4.6 Pemeriksaan Keunikan Primary Key

Pemeriksaan dilakukan untuk memastikan bahwa atribut identitas utama tidak memiliki nilai duplikat.

| Dataset | Primary Key | Jumlah Duplikat |
|---|---|---:|
| Sales | Sale_ID | 0 |
| Products | Product_ID | 0 |
| Stores | Store_ID | 0 |

Pada dataset Inventory, pemeriksaan dilakukan menggunakan kombinasi `Store_ID` dan `Product_ID`.

| Dataset | Kombinasi Atribut | Jumlah Duplikat |
|---|---|---:|
| Inventory | Store_ID + Product_ID | 0 |

**Kesimpulan:** Seluruh primary key bersifat unik dan kombinasi identitas toko serta produk pada Inventory tidak ditemukan berulang.

### 4.7 Pemeriksaan Konsistensi Foreign Key

Pemeriksaan foreign key dilakukan untuk memastikan bahwa setiap referensi ID pada dataset transaksi dan persediaan memiliki pasangan pada dataset referensi.

| Relasi | ID Tidak Ditemukan |
|---|---:|
| Sales.Store_ID → Stores.Store_ID | 0 |
| Sales.Product_ID → Products.Product_ID | 0 |
| Inventory.Store_ID → Stores.Store_ID | 0 |
| Inventory.Product_ID → Products.Product_ID | 0 |

**Kesimpulan:** Seluruh ID toko dan produk pada dataset Sales dan Inventory memiliki referensi yang sesuai dengan dataset Stores dan Products. Tidak ditemukan foreign key yang tidak valid.

### 4.8 Pemeriksaan Validitas Nilai Numerik

Pemeriksaan dilakukan terhadap kolom jumlah penjualan dan persediaan.

**A. Sales**

| Kondisi | Jumlah |
|---|---:|
| Units kurang dari atau sama dengan 0 | 0 |
| Units lebih dari 1 | 140.239 |

Terdapat 140.239 transaksi dengan jumlah pembelian lebih dari satu unit. Nilai tersebut dipertahankan karena menunjukkan jumlah unit dalam transaksi dan tidak otomatis merupakan kesalahan data.

**B. Inventory**

| Kondisi | Jumlah |
|---|---:|
| Stock_On_Hand = 0 | 77 |
| Stock_On_Hand kurang dari 0 | 0 |

Ditemukan 77 catatan persediaan dengan nilai stok nol. Kondisi ini berpotensi menunjukkan stockout atau ketersediaan produk yang habis pada toko tertentu.

Nilai stok nol tidak dihapus karena merupakan informasi yang relevan untuk analisis ketersediaan barang.

### 4.9 Pemeriksaan Validitas Harga Produk

Kolom `Product_Cost` dan `Product_Price` diperiksa dengan menghilangkan simbol mata uang `$` dan mengonversi nilainya menjadi numerik.

Hasil konversi:

| Kolom | Jumlah Data Gagal Konversi |
|---|---:|
| Product_Cost | 0 |
| Product_Price | 0 |

Seluruh 35 data harga berhasil dikonversi tanpa menghasilkan nilai yang gagal diproses.

### 4.10 Pemeriksaan Validitas Tanggal

Pemeriksaan tanggal dilakukan pada kolom `Date` dalam Sales dan `Store_Open_Date` dalam Stores.

| Kolom | Jumlah Gagal Konversi |
|---|---:|
| Sales.Date | 0 |
| Stores.Store_Open_Date | 0 |

Periode transaksi penjualan yang ditemukan adalah:

- Tanggal awal: 1 Januari 2017.
- Tanggal akhir: 30 September 2018.

Seluruh tanggal berhasil dikonversi menjadi format datetime tanpa kegagalan.

## 5. Ringkasan Temuan Data Profiling

Berdasarkan seluruh pemeriksaan, diperoleh ringkasan sebagai berikut:

| Aspek Pemeriksaan | Hasil | Keterangan |
|---|---|---|
| Struktur dataset | 4 dataset | Berhasil dibaca |
| Missing values | 0 | Tidak ditemukan |
| Duplikasi baris | 0 | Tidak ditemukan |
| Duplikasi primary key | 0 | Tidak ditemukan |
| Duplikasi pasangan ID Inventory | 0 | Tidak ditemukan |
| Foreign key tidak valid | 0 | Seluruh relasi sesuai |
| Units ≤ 0 | 0 | Tidak ditemukan |
| Units > 1 | 140.239 | Dipertahankan |
| Stok nol | 77 | Dipertahankan |
| Stok negatif | 0 | Tidak ditemukan |
| Harga gagal dikonversi | 0 | Tidak ditemukan |
| Tanggal gagal dikonversi | 0 | Tidak ditemukan |

## 6. Identifikasi Kebutuhan Data Cleaning

Berdasarkan hasil profiling, tidak ditemukan masalah berupa missing values, duplikasi, atau ketidaksesuaian referensi ID yang memerlukan penghapusan maupun perbaikan data.

Namun, terdapat beberapa kebutuhan standardisasi tipe data untuk mendukung proses analisis lebih lanjut.

| Dataset | Kolom | Tindakan yang Diperlukan | Alasan |
|---|---|---|---|
| Sales | Date | Konversi ke datetime | Mendukung analisis berdasarkan waktu |
| Products | Product_Cost | Konversi ke numerik | Mendukung perhitungan biaya dan laba |
| Products | Product_Price | Konversi ke numerik | Mendukung perhitungan pendapatan |
| Stores | Store_Open_Date | Konversi ke datetime | Mendukung analisis informasi toko |
| Inventory | Stock_On_Hand | Dipertahankan | Nilai stok nol merupakan informasi bisnis |

Selain itu, diperlukan proses integrasi antara Sales, Products, Stores, dan Inventory agar data dapat digunakan untuk analisis KPI, seperti Revenue, Gross Profit, Gross Profit Margin, Units Sold, Zero Stock Rate, Stock Cover, dan Inventory Value.

## 7. Kesimpulan

Berdasarkan hasil data profiling terhadap empat dataset Maven Toys Mexico, dapat disimpulkan bahwa dataset memiliki kondisi awal yang baik dari aspek kelengkapan data, keunikan identitas, dan konsistensi hubungan antar-dataset.

Tidak ditemukan missing values, duplikasi baris, duplikasi primary key, maupun foreign key yang tidak valid.

Beberapa kolom masih memerlukan standardisasi tipe data, khususnya atribut tanggal dan harga produk. Selain itu, ditemukan 77 catatan persediaan dengan nilai stok nol yang perlu dipertahankan sebagai informasi penting untuk analisis ketersediaan produk.

Dengan demikian, keempat dataset dapat dilanjutkan ke tahap Data Cleaning dan Data Transformation tanpa memerlukan penghapusan data secara besar-besaran. Proses berikutnya akan difokuskan pada standardisasi tipe data, integrasi dataset, serta pembentukan struktur data yang mendukung perhitungan KPI dan pengembangan dashboard Business Intelligence.

## 8. Responsibility

Data Profiling awal dikerjakan oleh Arif sebagai BI Analyst untuk memahami struktur, karakteristik, dan kondisi awal dataset.

Hasil profiling digunakan sebagai dasar bagi Mas Ferin dalam melanjutkan Data Quality Assessment dan Data Cleaning.