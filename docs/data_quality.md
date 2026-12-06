# Data Quality Assessment

Notebook: `notebooks/02_data_cleaning.ipynb`

## 1. Tujuan
Memeriksa kualitas keempat dataset (sales, products, stores, inventory) sebelum dibersihkan, supaya kita tahu apa saja yang perlu diperbaiki.

## 2. Yang diperiksa
- Kelengkapan: ada nilai kosong atau tidak
- Keunikan: ada baris atau ID kembar atau tidak
- Validitas: nilai masuk akal atau tidak (misalnya unit tidak boleh nol atau negatif)
- Konsistensi: format dan penulisan seragam atau tidak
- Integritas relasi: ID di sales dan inventory ada di tabel products dan stores atau tidak

## 3. Hasil

Yang sudah baik:
- Tidak ada nilai kosong di keempat dataset.
- Tidak ada baris kembar, dan semua ID (`Sale_ID`, `Product_ID`, `Store_ID`) unik.
- Semua `Store_ID` dan `Product_ID` di sales dan inventory ada di tabel pasangannya.
- Tidak ada `Units` nol atau negatif, dan tidak ada stok negatif.

Yang perlu ditangani:

| Temuan | Jumlah | Penanganan |
|---|---|---|
| Harga dan biaya produk berupa teks (`"$9.99 "`) | 35 produk | Tanda `$` dan spasi dihapus, diubah jadi angka |
| Tanggal (`Date`, `Store_Open_Date`) berupa teks | semua baris | Diubah jadi tipe tanggal |
| Kota "Cuidad de Mexico" salah ketik (nama tokonya "Ciudad") | 4 toko (ID 9, 31, 37, 45) | Diperbaiki jadi "Ciudad de Mexico" |
| Stok bernilai 0 | 77 baris | Tidak dihapus, karena dipakai untuk KPI Zero Stock Rate |

Hal lain yang dicatat:
- `Units` per transaksi paling besar 30. Ada 140.239 baris dengan `Units` lebih dari 1. Nilainya masuk akal, jadi dibiarkan.
- Satu toko bisa punya banyak transaksi untuk produk yang sama di hari yang sama. Ini bukan duplikat karena `Sale_ID`-nya berbeda.
- Rentang data penjualan: 1 Januari 2017 sampai 30 September 2018 (21 bulan).

## 4. Hal yang belum pasti
1. Data inventory tidak punya tanggal. Kita anggap kondisinya per 30 September 2018 (akhir data penjualan). Perlu dikonfirmasi ke Arif.
2. Inventory hanya berisi 1.593 dari 1.750 kombinasi toko dan produk (50 toko x 35 produk). Ada 41 kombinasi yang pernah terjual tapi tidak punya catatan stok. Kombinasi ini tidak diisi 0, karena belum tentu stoknya kosong. Akibatnya Zero Stock Rate dihitung dari 1.593 baris yang ada (77 / 1.593 = 4,83%).
3. Dari 77 baris stok nol, semuanya masih punya penjualan dalam 90 hari terakhir. Artinya produk itu laku tapi stoknya habis, dan ini bisa dibahas di bagian insight.

## 5. Kesimpulan
Kualitas data sudah baik. Tidak ada baris yang dihapus. Yang dilakukan hanya mengubah tipe data dan memperbaiki satu typo. Setelah cleaning, jumlah baris, total `Units`, dan total stok sama persis dengan data mentah.

## 6. Responsibility

Mas Ferin bertanggung jawab melakukan Data Quality Assessment dan menentukan tindakan Data Cleaning berdasarkan hasil pemeriksaan kualitas data.

Arif membantu memvalidasi temuan agar tindakan pengolahan data tetap sesuai dengan kebutuhan bisnis.
