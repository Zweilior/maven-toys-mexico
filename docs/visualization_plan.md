# Visualization Plan

## 1. Objective
Merancang visualisasi dan arsitektur dashboard interaktif berbasis **React + D3.js v7** yang menyampaikan informasi bisnis secara akurat, terstruktur, dan dapat ditelusuri langsung ke tujuan strategis, persona pengguna, 4 *Business Questions*, serta keputusan operasional Maven Toys Mexico pada `docs/business_understanding.md`.

---

## 2. Business Focus & Pemetaan Persona

### Fokus Masalah Bisnis
- **Problem 1 — Profitability Analysis:** Pertumbuhan *revenue* Jan–Sep 2018 (+30,9% YoY) belum diikuti pertumbuhan *gross profit* yang sepadan (+16,0% YoY), sehingga *Gross Profit Margin* turun dari `29,5%` menjadi `26,2%` (estimasi peluang laba hilang `~USD 230 ribu`).
- **Problem 2 — Stock Availability Analysis:** Per 30 September 2018 terdapat `77 / 1.593` (`4,83%`) pasangan toko–produk *zero stock* yang seluruhnya masih memiliki permintaan aktif (`~82 unit/hari`), *Stock Cover* agregat `16,53 hari` (di bawah target `≥20 hari`), tipe lokasi *Airport* hanya `12,7 hari` (`29,0%` pasangan di bawah 7 hari), dan `14 dari 50 toko` di bawah target `14 hari`.

### Pemetaan Persona ke Struktur Dashboard
| Persona (`docs/business_understanding.md`) | Tab Utama | Keputusan yang Didukung |
|---|---|---|
| **Regional / Operations Manager** | Tab 1 (*Executive Overview*) & Tab 2 (*Analytical View*) | Memantau pencapaian target strategis, membandingkan performa antar-toko, kota, dan tipe lokasi, serta memprioritaskan pemerataan stok. |
| **Inventory / Merchandising Manager** | Tab 2 (*Scatter Produk & Treemap*) & Tab 3 (*Detail & Diagnostic*) | Menentukan prioritas *restock* pasangan *zero stock* / *low cover*, mengendalikan modal *inventory value*, dan mengevaluasi produk bermargin rendah. |

---

## 3. KPI Mapping (7 KPI & Target Strategis)

| No | KPI | Jenis | Sumber Fakta | Rumus Agregat | Acuan Penuh (`data/final/`) | Target Strategis | Representasi Utama |
|---:|---|---|---|---|---:|---|---|
| 1 | Revenue | Hasil | `fact_sales_monthly` | `SUM(Revenue)` | `USD 14.444.572,35` | `≥ USD 773.600/bulan` (stabilitas Jan–Sep 2018) | KPI Card (Total + rata-rata/bln) + Line Chart |
| 2 | Gross Profit | Hasil | `fact_sales_monthly` | `SUM(Gross_Profit)` | `USD 4.014.029,00` | Tumbuh sebanding Revenue | KPI Card + Line Chart + Bar Chart |
| 3 | Gross Profit Margin | Hasil | `fact_sales_monthly` | `SUM(Gross_Profit) / SUM(Revenue)` | `27,79%` (`26,20%` Jan–Sep 2018) | `≥ 29,5%` (acuan Jan–Sep 2017) | KPI Card + Line Chart Toggle + Scatter Plot (Y-axis) |
| 4 | Units Sold | Pendorong | `fact_sales_monthly` | `SUM(Units)` | `1.090.565` | Menopang stabilitas Revenue | KPI Card + Line/Bar Toggle + Bubble Size |
| 5 | Zero Stock Rate | Hasil | `fact_inventory_snapshot` | `SUM(Is_Zero_Stock) / COUNT(*)` | `4,83%` (`77 / 1.593`, `~82 unit/hari`) | `≤ 2,7%` | KPI Card + Distribution Bar + Tabel Diagnostik |
| 6 | Stock Cover (Agregat) | Pendorong | `fact_inventory_snapshot` | `SUM(Stock_On_Hand) / SUM(Avg_Daily_Units_91d)` | `16,53 hari` (`36/50` toko `≥14h`) | `≥ 20 hari` agregat; `≥ 14 hari` tiap toko | KPI Card + Treemap Color + Lollipop Target Chart |
| 7 | Inventory Value | Pendorong | `fact_inventory_snapshot` | `SUM(Inventory_Value)` | `USD 300.209,58` | Alokasi modal sehat & terkendali | KPI Card + Treemap Area |

---

## 4. Arsitektur Dashboard 3 Tab & 6 Jenis Visual (Opsi A)

Struktur dashboard terdiri atas **3 tab terintegrasi** dengan **1 *single state* global**, mencakup **6 jenis visual D3.js berbeda (7 grafik) + 1 tabel prioritas diagnostik**. Rancangan wireframe mengacu pada `visualizations/wireframes/dashboard_wireframe.html` (disinkronkan pada Tahap 2).

### Kerangka Persisten (Tampil di Semua Tab)
- **Header & Navigasi 3 Tab:**
  1. `Executive Overview`
  2. `Analytical View`
  3. `Detail & Diagnostic`
- **Global Filter Bar (5 Filter + Reset):**
  - Periode (`Year_Month` awal – akhir; default `2017-01` s.d. `2018-09`) — dilengkapi penanda jelas bahwa filter periode **hanya memengaruhi komponen Profitability** (`fact_sales_monthly`), sedangkan *Stock Availability* tetap menggunakan **Snapshot 30 Sep 2018** (`fact_inventory_snapshot`).
  - Kota (`Store_City`, 29 kota).
  - Tipe Lokasi (`Store_Location`, 4 tipe: `Downtown`, `Commercial`, `Residential`, `Airport`).
  - Toko (`Store_Name`, 50 toko — daftar opsi menyempit otomatis mengikuti Kota/Tipe Lokasi).
  - Kategori (`Product_Category`, 5 kategori).
  - Tombol **Reset Filter** + *chip* indikator filter aktif (termasuk hasil *cross-filtering* dan *drill-down*).

### Tab 1 — Executive Overview (*KPI Strategis & Tren Utama*)
1. **7 KPI Summary Cards (2 Kelompok dengan Pembanding Target):**
   - *Profitability:*
     - **Revenue** (total + sublabel rata-rata bulanan vs target `≥ USD 773,6K/bln`)
     - **Gross Profit** (total + label `KPI Hasil`)
     - **Gross Profit Margin** (nilai aktual + indikator status vs target `≥ 29,5%`)
     - **Units Sold** (total unit + jumlah transaksi)
   - *Stock Availability (`Snapshot 30 Sep 2018`):*
     - **Zero Stock Rate** (`4,83%` vs target `≤ 2,7%`, sublabel `77/1.593 pasangan · ~82 unit/hari`)
     - **Stock Cover Agregat** (`16,53 hari` vs target `≥ 20 hari`, sublabel `36/50 toko ≥ 14 hari`)
     - **Inventory Value** (`USD 300,21K` *at cost*)
2. **Visual 1 — Multi-Series Line Chart + Brush (`Tren` — menjawab BQ #3, Target 1 & Target 3):**
   - Dilengkapi **toggle 3 mode tampilan** untuk menjawab seluruh tren metrik pada BQ #3:
     - **Revenue & Gross Profit (USD):** garis penuh = Revenue, garis putus = Gross Profit, serta garis referensi target bulanan `USD 773.600`.
     - **Gross Profit Margin (%):** menampilkan tren penurunan margin 2017 vs 2018 dengan garis referensi target strategis `29,5%`.
     - **Units Sold:** tren volume penjualan bulanan (periode puncak & sepi).
   - Dilengkapi **D3 Brush** pada sumbu waktu untuk memilih rentang periode langsung dari grafik + tooltip detail (Revenue, Profit, Margin %, Units).
3. **Visual 2 — Horizontal Bar Chart (`Perbandingan` — menjawab BQ #1 & BQ #2):**
   - Menampilkan performa per `Product_Category` dengan toggle metrik (`Gross Profit` / `Revenue` / `Units Sold` / `Margin %`), diurutkan menurun (*descending*).
   - Mendukung klik bar untuk **cross-filtering** kategori ke seluruh dashboard.

### Tab 2 — Analytical View (*Perbandingan, Segmentasi & Drill-Down*)
4. **Visual 3 — Drill-Down Bar Chart (`Perbandingan & Hirarki` — menjawab BQ #2):**
   - **Selector dimensi Level 1:** `Tipe Lokasi` | `Kota (Top 10)` | `Toko (Top/Bottom 10)`.
   - **Selector metrik:** `Gross Profit` | `Revenue` | `Gross Profit Margin %` | `Units Sold` (khusus mode `Tipe Lokasi` tersedia toggle **Total** vs **Rata-rata per Toko** yang menonjolkan produktivitas `Airport`).
   - **Drill-Down:**
     - Klik `Tipe Lokasi` atau `Kota` → turun ke daftar **Toko** di segmen tersebut dengan navigasi *breadcrumb* (`Semua Lokasi > Airport` atau `Semua Kota > Ciudad de Mexico`).
     - Klik nama **Toko** → lompat ke rincian SKU toko tersebut pada Tab 3.
5. **Visual 4 — Scatter / Bubble Quadrant Chart (`Hubungan` — menjawab BQ #1 & Target 1):**
   - Sumbu X = `Revenue`, Sumbu Y = `Gross Profit Margin %`, ukuran titik = `Units Sold`, warna & label = `Product_Category` untuk seluruh 35 produk.
   - Garis kuadran putus-putus menggunakan **target strategis margin `29,5%`** (dengan opsi pembanding rata-rata) dan rata-rata Revenue, sehingga produk *star* (misal *Colorbuds*) serta produk beromzet besar namun bermargin rendah (misal *Lego Bricks*) langsung terlihat jelas.
6. **Visual 5 — Treemap (`Komposisi` — `d3.treemap`, menjawab BQ #4):**
   - Luas blok = `Inventory_Value` (`USD 300,21K`), warna blok = kesehatan `Stock_Cover` (Kritis `<14 hari`, Sehat `14–60 hari`, Overstock `>60 hari`).
   - Mendukung **drill-down** `Kategori → Produk` serta toggle tampilan `Kota → Toko`.

### Tab 3 — Detail & Diagnostic (*Distribusi Risiko Stok & Aksi Operasional*)
7. **Visual 6 — Stock Health Distribution Bar (`Distribusi` — menjawab BQ #4 & Target 2):**
   - Mengelompokkan seluruh **1.593 kombinasi toko–produk** ke dalam 6 status kesehatan stok sesuai `docs/data_transformation.md`:
     - `Zero Stock` (`Stock_On_Hand = 0`, 77 kombinasi — seluruhnya memiliki penjualan 91h, total `~82 unit/hari`)
     - `Kritis (<7 hari)` (290 kombinasi)
     - `Waspada (7–14 hari)` (266 kombinasi)
     - `Sehat (14–60 hari)` (660 kombinasi)
     - `Overstock (>60 hari)` (209 kombinasi)
     - `Tanpa Penjualan 91h` (`Stock_Cover_Days` kosong, 91 kombinasi)
   - Klik salah satu segmen status memfilter tabel diagnostik di bawahnya (**cross-filtering**).
8. **Visual 7 — Lollipop Target Compliance Chart (`Diagnostik Target` — menjawab BQ #4 & Problem 2):**
   - Dilengkapi **toggle dimensi**:
     - **`Per Toko (15 Terendah)`:** menyorot **14 dari 50 toko** yang berada di bawah target minimal **14 hari** (termasuk garis referensi `14 hari` dan `20 hari`).
     - **`Per Tipe Lokasi`:** membandingkan kecukupan stok `Airport (12,7 hari)`, `Downtown (16,4 hari)`, `Residential (17,3 hari)`, dan `Commercial (18,0 hari)` terhadap target `14 hari` dan `20 hari`.
   - Klik toko atau tipe lokasi menyaring tabel diagnostik di bawahnya.
9. **Tabel Prioritas Diagnostik (Interaktif — menjawab BQ #4):**
   - Kolom: `Toko`, `Kota`, `Produk`, `Kategori`, `Stok`, `Units 91d`, `Avg/Hari`, `Stock Cover (hari)`, `Inventory Value`, dan badge `Status`.
   - Default menampilkan prioritas **Zero Stock & Kritis (<7 hari)** diurutkan dari `Units_91d` terbesar (potensi *lost sales* tertinggi), dilengkapi pencarian, *sorting*, filter status, serta *empty state* + tombol **Reset Filter**.

---

## 5. Matriks Uji Keterlacakan (Traceability Matrix)

Setiap visual diturunkan langsung dari masalah bisnis, *Business Questions* (`BQ 1–4`), target strategis, dan bukti data aktual (`data/final/`):

| Visual | Masalah & BQ | Target Terkait | Bukti Data Aktual (`data/final/`) | Keputusan Bisnis |
|---|---|---|---|---|
| 1. Line Chart + Brush (3 mode) | Problem 1 · **BQ #3** | Target 1 (`Margin ≥29,5%`) & Target 3 (`Rev ≥773,6K/bln`) | Revenue Jan–Sep 2018 naik `+30,9%` (rata-rata `USD 773,6K/bln`, puncak Mar 2018 `USD 883,5K`), namun Margin turun `29,5% → 26,2%` | Jadwalkan kesiapan stok pra-puncak (Des & Mar) & evaluasi pemicu turunnya margin 2018 |
| 2. Horizontal Bar Kategori | Problem 1 · **BQ #1, #2** | Target 1 (`Margin ≥29,5%`) | Toys #1 Revenue (`USD 5,09M`, margin `21,2%`), Electronics hampir menyamai profit (`USD 1,00M`, margin `44,6%`), Art & Crafts #1 volume (`325K` unit) | Prioritaskan promosi kategori margin tinggi & jaga stok kategori volume tinggi |
| 3. Drill-Down Bar (Lokasi / Kota → Toko) | Problem 1 · **BQ #2** | Target 1 & Target 3 | Airport (`3` toko) tertinggi rata-rata profit/toko (`USD 126,0K` vs `~USD 77K` di tipe lokasi lain); terlihat sebaran kinerja 29 kota & 50 toko | Prioritas ekspansi gerai tipe Airport & evaluasi toko/kota berkinerja rendah |
| 4. Scatter Plot 35 Produk | Problem 1 · **BQ #1** | Target 1 (`Margin ≥29,5%`) | *Colorbuds* menyumbang `21%` laba total (`USD 834,9K`, margin `53,4%`); *Lego Bricks* omzet #1 (`USD 2,39M`) tapi margin hanya `12,5%` | Lindungi stok produk *star* & tinjau ulang struktur harga/biaya produk margin rendah |
| 5. Treemap Inventory Value | Problem 2 · **BQ #4** | Target 2 (`Stock Cover ≥20h`) | Toys menahan `USD 99,9K` (`33%` modal, *Lego Bricks* `USD 39,1K`); Art & Crafts (`USD 65,1K`) memiliki Stock Cover terendah (`12,98 hari`) | Realokasi modal persediaan dari produk *overstock* ke kategori cepat habis |
| 6. Distribution Bar 6 Status | Problem 2 · **BQ #4** | Target 2 (`Zero Stock ≤2,7%`) | `77` Zero Stock (`4,83%`, seluruhnya aktif `~82 unit/hari`), `290` kritis `<7h`, `209` overstock `>60h`, `91` tanpa penjualan 91h | Tentukan porsi belanja restock darurat vs pengurangan barang lambat laku |
| 7. Lollipop Target Chart (Toko / Lokasi) | Problem 2 · **BQ #4** | Target 2 (`≥20h` agregat; `≥14h` toko) | `14 dari 50 toko` di bawah target `14 hari` (termasuk seluruh Top 5 toko paling untung); tipe lokasi Airport terendah di `12,7 hari` (`29,0%` pasangan `<7h`) | Prioritaskan pengiriman ulang ke 14 toko kritis & lokasi Airport untuk mencegah *lost sales* |
| 8. Tabel Prioritas Diagnostik | Problem 2 · **BQ #4** | Target 2 (`Zero Stock ≤2,7%`) | Daftar operasional `77` Zero Stock & `290` Kritis urut *demand* 91 hari (*Playfoam* kosong di 13 toko, *Hot Wheels 5-Pack* di 12 toko) | Eksekusi daftar order *restock* harian oleh tim Inventory / Merchandising |

---

## 6. Aturan Interaksi & Manajemen State

- **Single Global State:** Seluruh filter global, status tab aktif, pilihan *cross-filter*, level *drill-down*, mode toggle grafik, dan filter status tabel dikelola dalam satu *state* terpusat di React (`App.jsx`), sehingga setiap perubahan menyinkronkan semua KPI dan grafik secara konsisten.
- **Filter Waktu (`Year_Month` / D3 Brush):** Hanya memengaruhi data penjualan (`fact_sales_monthly` / bagian *Profitability*). Bagian *Stock Availability* menggunakan `fact_inventory_snapshot` per **30 September 2018**, sehingga tetap konsisten dan selalu menampilkan penanda `Snapshot 30 Sep 2018`.
- **Filter Dimensi Bersama (`Store_City`, `Store_Location`, `Store_Name`, `Product_Category`):** Memengaruhi seluruh KPI dan visualisasi di ketiga tab secara serentak.
- **Cross-Filtering & Brushing:**
  - *Brush* pada Line Chart memperbarui rentang filter `Periode`.
  - Klik bar Kategori / blok Treemap / titik Scatter memperbarui filter `Kategori` (klik ulang untuk membatalkan).
  - Klik segmen status pada Distribution Bar atau titik toko/lokasi pada Lollipop Chart menyaring Tabel Prioritas Diagnostik.
- **Drill-Down:**
  - Jalur 1: `Tipe Lokasi / Kota → Daftar Toko → Detail SKU Toko (Tab 3)` dengan navigasi *breadcrumb*.
  - Jalur 2: `Kategori → Produk` pada Treemap (serta mode `Kota → Toko`).
- **Tooltip:** Menampilkan nilai absolut (`USD` / unit), persentase margin atau hari stock cover, perbandingan terhadap target bila relevan, serta konteks entitas yang disorot.
- **Reset & Empty State:** Tombol **Reset Filter** mengembalikan seluruh filter ke kondisi awal. Jika kombinasi filter menghasilkan nol baris, tampilkan pesan *empty state* yang informatif beserta tombol **Reset Filter** tanpa error konsol.

---

## 7. Design Considerations

- **Hierarki visual & judul insight:** Ringkasan 7 KPI (lengkap dengan pembanding target strategis) ditempatkan paling atas di Tab 1 agar pertanyaan bisnis terjawab dalam sekali lihat. Setiap grafik memakai **judul berbentuk kalimat insight** diikuti subjudul nama metrik/sumbu.
- **Konsistensi rumus agregat:**
  - `Gross Profit Margin = Total Gross_Profit / Total Revenue` (bukan rata-rata margin per baris).
  - `Stock Cover = Total Stock_On_Hand / Total Avg_Daily_Units_91d` menggunakan **seluruh** record persediaan yang sesuai filter aktif, termasuk pasangan toko–produk tanpa penjualan selama 91 hari terakhir. Pasangan tanpa penjualan tetap menyumbang stok pada pembilang, tetapi memiliki `Stock_Cover_Days = null` pada level individual.
- **Format angka & label:** Nilai uang memakai format seragam (`USD`, 2 desimal penuh pada tooltip/sublabel dan ringkas `M`/`K` pada KPI card); persentase 2 desimal; Stock Cover 1 desimal pada tabel/tooltip dan 2 desimal pada KPI agregat (`16,53 hari`). Bar chart kategori memakai orientasi horizontal agar nama panjang terbaca utuh.
- **Aksesibilitas dasar:** Palet warna konsisten dengan kontras memadai dan aman buta warna; status risiko & pencapaian target tidak hanya mengandalkan warna tetapi diperkuat dengan label/badge teks, pola garis penuh vs putus-putus pada Line Chart, dan garis referensi berlabel pada Line, Scatter, dan Lollipop Chart.

---

## 8. Responsibility

- **Clara** bertanggung jawab mengimplementasikan visualisasi, arsitektur 3 tab, filter, dan interaksi dashboard menggunakan React + D3.js v7.
- **Elsya** bertanggung jawab memperbarui wireframe, menyelaraskan pengalaman pengguna (UX), dan menjalankan pengujian sesuai `docs/testing.md`.
- **Arif** bertanggung jawab memvalidasi kesesuaian visualisasi, judul insight, target strategis, dan angka KPI dengan masalah bisnis.
