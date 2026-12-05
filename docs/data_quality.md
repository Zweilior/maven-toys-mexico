# Data Quality Assessment

## 1. Objective
Menilai kualitas dataset sebelum dilakukan proses Data Cleaning dan Transformation.

## 2. Quality Dimensions
- Completeness: memeriksa nilai kosong.
- Uniqueness: memeriksa data duplikat.
- Validity: memeriksa kesesuaian nilai dan tipe data.
- Consistency: memeriksa konsistensi format data.
- Referential Integrity: memeriksa hubungan antar-ID dataset.

## 3. Initial Findings
Berdasarkan Data Profiling awal:
- Tidak ditemukan missing values.
- Tidak ditemukan duplikasi baris.
- Primary key dan foreign key yang diperiksa memiliki integritas.
- Ditemukan 77 kombinasi toko dan produk dengan stok nol.
- Beberapa kolom tanggal dan harga memerlukan standardisasi tipe data.

## 4. Recommended Actions
- Melakukan standardisasi tipe data.
- Mempertahankan data stok nol sebagai informasi penting.
- Memvalidasi kembali hasil cleaning.
- Mendokumentasikan setiap perubahan data.

## 5. Conclusion
Hasil Data Quality Assessment akan menjadi dasar penentuan tindakan Data Cleaning.

## 6. Responsibility

Mas Ferin bertanggung jawab melakukan Data Quality Assessment dan menentukan tindakan Data Cleaning berdasarkan hasil pemeriksaan kualitas data.

Arif membantu memvalidasi temuan agar tindakan pengolahan data tetap sesuai dengan kebutuhan bisnis.