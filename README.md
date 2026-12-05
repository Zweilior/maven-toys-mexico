# Maven Toys Mexico — Business Intelligence Project

Repository ini merupakan proyek Tugas Besar mata kuliah **Business Intelligence**. Proyek berfokus pada analisis data penjualan dan persediaan produk Maven Toys Mexico untuk menghasilkan informasi bisnis yang dapat membantu proses pengambilan keputusan.

Pengembangan proyek mencakup tahapan Business Understanding, Data Understanding, Data Preparation, Data Modeling, Exploratory Data Analysis, hingga pembangunan dashboard interaktif menggunakan D3.js.

---

## 1. Project Overview

### Latar Belakang

Data penjualan dan persediaan memiliki informasi penting untuk memahami performa bisnis. Namun, data tersebut perlu diolah dan dianalisis agar dapat menghasilkan informasi yang berguna.

Melalui proyek ini, tim akan mengintegrasikan data penjualan, produk, toko, dan inventaris untuk menganalisis performa penjualan serta kondisi persediaan produk.

### Business Problems

Proyek ini berfokus pada dua permasalahan bisnis utama:

1. **Profitability Analysis** — Bagaimana performa pendapatan dan keuntungan yang dihasilkan dari penjualan produk?
2. **Stock Availability Analysis** — Bagaimana kondisi ketersediaan stok produk di setiap toko dan bagaimana potensi risiko kehabisan stok?

### Key Performance Indicators (KPIs)

| No. | KPI | Deskripsi |
|---|---|---|
| 1 | Revenue | Total pendapatan penjualan |
| 2 | Gross Profit | Total keuntungan kotor |
| 3 | Gross Profit Margin | Persentase keuntungan kotor terhadap pendapatan |
| 4 | Units Sold | Total unit produk yang terjual |
| 5 | Zero Stock Rate | Persentase kombinasi produk dan toko dengan stok nol |
| 6 | Stock Cover | Estimasi kemampuan stok memenuhi permintaan berdasarkan tingkat penjualan |
| 7 | Inventory Value | Nilai persediaan berdasarkan jumlah stok dan biaya produk |

**Catatan:** Definisi operasional dan rumus setiap KPI harus disepakati sebelum implementasi. Perhitungan Stock Cover perlu mempertimbangkan bahwa dataset inventory merupakan snapshot, bukan riwayat stok harian.

---

## 2. Dataset

Proyek menggunakan empat dataset utama:

| Dataset | Jumlah Baris | Jumlah Kolom | Keterangan |
|---|---:|---:|---|
| sales.csv | 829.262 | 5 | Data transaksi penjualan |
| products.csv | 35 | 5 | Informasi produk dan harga |
| stores.csv | 50 | 5 | Informasi toko |
| inventory.csv | 1.593 | 3 | Data persediaan produk per toko |

### Dataset Relationships

- `sales.Store_ID` berhubungan dengan `stores.Store_ID`.
- `sales.Product_ID` berhubungan dengan `products.Product_ID`.
- `inventory.Store_ID` berhubungan dengan `stores.Store_ID`.
- `inventory.Product_ID` berhubungan dengan `products.Product_ID`.

Dataset asli disimpan di `data/raw/` dan tidak boleh diubah secara langsung. Seluruh proses cleaning dan transformation dilakukan pada salinan atau hasil pemrosesan data.

---

## 3. Project Structure

```text
maven-toys-mexico/
│
├── data/
│   ├── raw/                    # Dataset asli
│   ├── processed/              # Dataset setelah cleaning
│   └── final/                  # Dataset final untuk analisis/dashboard
│
├── notebooks/
│   ├── 01_data_profiling.ipynb
│   ├── 02_data_cleaning.ipynb
│   ├── 03_data_transformation.ipynb
│   ├── 04_data_modeling.ipynb
│   └── 05_exploratory_data_analysis.ipynb
│
├── docs/
│   ├── business_understanding.md
│   ├── data_profiling.md
│   ├── data_quality.md
│   ├── data_dictionary.md
│   ├── data_transformation.md
│   ├── data_model.md
│   ├── visualization_plan.md
│   ├── dashboard_documentation.md
│   └── testing.md
│
├── dashboard/
│   ├── src/                    # Source code D3.js
│   ├── assets/                 # Asset dashboard
│   └── tests/                  # Pengujian dashboard
│
├── visualizations/
│   ├── charts/                 # Hasil visualisasi
│   ├── wireframes/             # Rancangan antarmuka
│   └── screenshots/            # Dokumentasi hasil dashboard
│
├── reports/                    # Laporan akhir proyek
│
├── .gitignore
├── README.md
└── requirements.txt
```

Setiap folder memiliki fungsi tersendiri. Simpan file sesuai tahapan pengerjaan agar repository tetap terorganisasi.

---

## 4. Development Environment Setup

Panduan berikut menggunakan Windows, Git Bash, Visual Studio Code, Python, dan Jupyter Notebook.

### Prerequisites

Pastikan perangkat sudah memiliki:

- Git
- Python 3.10 atau versi lebih baru
- Visual Studio Code
- VS Code Extension: Python
- VS Code Extension: Jupyter
- Node.js dan npm untuk pengembangan dashboard D3.js

Periksa instalasi melalui terminal:

```bash
git --version
python --version
node --version
npm --version
```

Jika perintah `python` tidak dikenali, coba:

```bash
py --version
```

Node.js diperlukan ketika mulai mengerjakan dashboard, sedangkan Python dan Jupyter digunakan untuk pengolahan data.

### Step 1 — Clone Repository

```bash
git clone https://github.com/Zweilior/maven-toys-mexico.git

cd maven-toys-mexico
```

### Step 2 — Create Python Virtual Environment

Buat virtual environment agar dependency proyek terpisah dari instalasi Python global.

```bash
python -m venv .venv
```

Jika menggunakan Windows dan perintah `python` tidak tersedia:

```bash
py -m venv .venv
```

### Step 3 — Activate Virtual Environment

Untuk Git Bash:

```bash
source .venv/Scripts/activate
```

Untuk PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Jika berhasil, terminal akan menampilkan prefix:

```text
(.venv)
```

### Step 4 — Install Dependencies

Pastikan virtual environment sudah aktif, kemudian jalankan:

```bash
python -m pip install --upgrade pip

pip install -r requirements.txt
```

Jika file `requirements.txt` belum memiliki dependency lengkap, install paket dasar berikut:

```bash
pip install pandas numpy matplotlib seaborn jupyter ipykernel
```

Kemudian simpan dependency:

```bash
pip freeze > requirements.txt
```

### Step 5 — Register Jupyter Kernel

Daftarkan virtual environment agar dapat dipilih di VS Code:

```bash
python -m ipykernel install --user --name maven-toys-mexico --display-name "Python (.venv) Maven Toys"
```

Jika `ipykernel` belum tersedia:

```bash
python -m pip install ipykernel
```

### Step 6 — Open Jupyter Notebook

1. Buka repository menggunakan Visual Studio Code.
2. Buka folder `notebooks/`.
3. Pilih salah satu file `.ipynb`.
4. Klik pilihan kernel di bagian kanan atas notebook.
5. Pilih **Python (.venv) Maven Toys**.
6. Jalankan cell untuk memastikan environment berfungsi.

Jika kernel tidak muncul:

- Tekan `Ctrl + Shift + P`.
- Pilih `Python: Select Interpreter`.
- Pilih interpreter dari `.venv/Scripts/python.exe`.
- Buka kembali notebook dan pilih kernel yang sesuai.

**Penting:** Jangan menggunakan kernel dari environment lain apabila dependency proyek belum terpasang di environment tersebut.

---

## 5. Project Workflow

Pengerjaan proyek mengikuti tahapan berikut:

| Tahap | Aktivitas | Output |
|---|---|---|
| 1. Business Understanding | Identifikasi masalah bisnis dan KPI | Business Understanding |
| 2. Data Understanding | Memahami struktur dan karakteristik dataset | Data Profiling |
| 3. Data Preparation | Data Quality Assessment, Cleaning, dan Transformation | Cleaned Dataset |
| 4. Data Modeling | Merancang Fact Table dan Dimension Table | Data Model |
| 5. Exploratory Data Analysis | Menganalisis pola dan informasi bisnis | Hasil Analisis |
| 6. Visualization | Menentukan grafik dan rancangan dashboard | Wireframe dan Chart |
| 7. Dashboard Development | Implementasi dashboard menggunakan D3.js | Interactive Dashboard |
| 8. Testing & Evaluation | Menguji perhitungan KPI dan fungsionalitas dashboard | Testing Documentation |

Tahapan tersebut saling berkaitan. Perubahan pada data model atau definisi KPI perlu dikomunikasikan kepada anggota yang mengembangkan dashboard.

---

## 6. Team Responsibilities

Pembagian tanggung jawab awal:

| Anggota | Tanggung Jawab |
|---|---|
| Arif | Project coordination, repository setup, initial data profiling, dan KPI validation |
| Mas Ferin | Data quality assessment, data cleaning, data transformation, data integration, dan data modeling |
| Clara | Data visualization dan dashboard development menggunakan D3.js |
| Elsya | UI/UX design, wireframe, dan quality testing |

Setiap anggota bertanggung jawab mendokumentasikan hasil pengerjaan sesuai bagian masing-masing. Detail jobdesk ada di [Team Work Assignment](docs/team_work_assignment.md)

---

## 7. Git Workflow & Branch Convention

Untuk menghindari konflik perubahan, seluruh pengembangan dilakukan menggunakan branch terpisah. Jangan mengerjakan fitur secara langsung pada branch `main`.

### Branch Structure

- `main` — Branch utama berisi hasil pekerjaan yang telah disetujui.
- `feat/` — Pengembangan fitur atau tahapan proyek.
- `docs/` — Perubahan dokumentasi.
- `fix/` — Perbaikan kesalahan.
- `chore/` — Konfigurasi dan pengaturan proyek.

Contoh nama branch:

```text
chore/setup-bi-project
feat/data-cleaning
feat/data-transformation
feat/data-modeling
feat/dashboard
docs/data-dictionary
fix/dashboard-kpi
```

### Starting New Work

Sebelum memulai pekerjaan:

```bash
git switch main
git pull --ff-only origin main
git switch -c feat/nama-pekerjaan
```

Gunakan nama branch sesuai tugas yang sedang dikerjakan.

### Commit Changes

Gunakan pesan commit yang jelas:

```bash
git add .
git status
git commit -m "feat: add data cleaning process"
```

Contoh prefix commit:

- `feat:` penambahan fitur atau proses baru.
- `fix:` perbaikan kesalahan.
- `docs:` perubahan dokumentasi.
- `chore:` konfigurasi atau pemeliharaan proyek.
- `refactor:` perbaikan struktur kode tanpa mengubah fungsionalitas.

### Push Branch

```bash
git push -u origin feat/nama-pekerjaan
```

### Pull Request

Setelah pekerjaan selesai:

1. Buka repository GitHub.
2. Buat Pull Request dari branch pekerjaan menuju `main`.
3. Jelaskan perubahan dan hasil pengujian.
4. Minta anggota lain melakukan pemeriksaan.
5. Merge hanya setelah perubahan disetujui.

Jangan melakukan push langsung ke `main`.

---

## 8. Documentation Guidelines

Dokumentasi merupakan bagian dari hasil pengerjaan proyek, bukan sekadar pelengkap.

Setiap anggota perlu memperbarui dokumentasi yang berkaitan dengan pekerjaannya.

| Dokumentasi | Isi |
|---|---|
| `business_understanding.md` | Masalah bisnis, tujuan, dan KPI |
| `data_profiling.md` | Struktur dan karakteristik data |
| `data_quality.md` | Temuan kualitas data dan penanganannya |
| `data_dictionary.md` | Definisi setiap kolom |
| `data_transformation.md` | Proses transformasi data |
| `data_model.md` | Fact, Dimension, grain, dan relasi |
| `visualization_plan.md` | Rencana visualisasi KPI |
| `dashboard_documentation.md` | Penjelasan implementasi dashboard |
| `testing.md` | Skenario dan hasil pengujian |

Jika terdapat perubahan keputusan teknis, sertakan alasan dan dampaknya terhadap proses analisis.

---

## 9. Instructions for AI Coding Assistants

Bagian ini menjadi panduan bagi AI coding assistant yang digunakan untuk membantu pengembangan proyek.

Sebelum melakukan perubahan pada repository, AI wajib mengikuti ketentuan berikut:

### A. Understand the Project First

1. Baca README ini secara menyeluruh.
2. Periksa struktur folder repository.
3. Baca dokumentasi yang relevan di folder `docs/`.
4. Periksa notebook dan kode yang sudah tersedia sebelum membuat implementasi baru.
5. Pahami tahapan pengerjaan yang sedang berlangsung.

Jangan langsung mengubah kode tanpa memahami konteks proyek.

### B. Respect Existing Work

- Jangan menghapus atau menimpa pekerjaan anggota lain tanpa persetujuan.
- Jangan mengubah dataset asli di `data/raw/`.
- Jangan membuat file duplikat apabila file yang dibutuhkan sudah tersedia.
- Jangan mengubah definisi KPI atau struktur data tanpa menjelaskan alasannya.
- Jangan mengarang hasil analisis, data, atau hasil pengujian.
- Jangan menghapus dokumentasi yang sudah dibuat anggota lain.

### C. Follow the Project Workflow

- Kerjakan sesuai tahapan Business Intelligence yang sedang berlangsung.
- Jangan melompati tahapan tanpa alasan yang jelas.
- Pastikan hasil Data Modeling sesuai dengan kebutuhan KPI dan dashboard.
- Pastikan dashboard menggunakan dataset final yang telah disepakati.
- Dokumentasikan setiap proses dan keputusan penting.

### D. Follow Git Workflow

- Periksa branch aktif sebelum melakukan perubahan.
- Jangan melakukan commit langsung ke `main`.
- Gunakan branch sesuai jenis pekerjaan.
- Jangan mengubah pekerjaan anggota lain secara sepihak.
- Berikan ringkasan perubahan dan rekomendasi commit setelah menyelesaikan tugas.

### E. Explain Before Making Major Changes

Untuk perubahan yang berdampak pada struktur data, relasi tabel, perhitungan KPI, atau arsitektur dashboard:

1. Jelaskan masalah yang ditemukan.
2. Jelaskan solusi yang disarankan.
3. Jelaskan dampak perubahan.
4. Tunggu persetujuan jika perubahan mengubah keputusan yang sudah disepakati tim.

AI berperan sebagai asisten pengembangan, bukan pengganti keputusan tim.

---

## 10. Important Notes

- Dataset asli disimpan di `data/raw/` dan harus dipertahankan.
- Simpan hasil cleaning di `data/processed/`.
- Simpan dataset terintegrasi dan siap analisis di `data/final/`.
- Gunakan virtual environment `.venv` untuk pengembangan Python.
- Jangan mengunggah folder `.venv/`, file `.env`, atau kredensial ke GitHub.
- Pastikan seluruh notebook dapat dijalankan menggunakan environment proyek.
- Dokumentasikan proses agar hasil proyek dapat direproduksi oleh anggota lain.

---

## 11. Project Status

Status berikut merupakan gambaran progres awal repository dan perlu diperbarui seiring perkembangan proyek.

| Komponen | Status |
|---|---|
| Repository setup | Completed |
| Dataset collection | Completed |
| Initial data profiling | Completed |
| Data quality assessment | In Progress |
| Data cleaning | Pending |
| Data transformation | Pending |
| Data modeling | Pending |
| Exploratory Data Analysis | Pending |
| Dashboard wireframe | Pending |
| Dashboard development | Pending |
| Testing & evaluation | Pending |
| Final report | Pending |

---

**Project:** Maven Toys Mexico — Business Intelligence  
**Repository:** https://github.com/Zweilior/maven-toys-mexico  
**Team:** Kelompok 1 Business Intelligence