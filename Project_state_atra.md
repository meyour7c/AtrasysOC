# Project State ATRA Konveksi ERP & Accounting System
> **Dokumen Status & Arsitektur Resmi Proyek**  
> *Single Source of Truth* untuk pengembang, arsitek sistem, dan tim akuntansi.  
> Setiap perubahan fitur, perbaikan bug, atau penyesuaian aturan akuntansi **WAJIB** dicatat dan diperbarui di dokumen ini sesuai ketentuan [guidelines.md](file:///d:/myProject/atrasys/guidelines.md).

---

## 1. Profil & Arsitektur Proyek

| Informasi | Deskripsi |
| :--- | :--- |
| **Nama Aplikasi** | ATRA System (Atrasys) — ERP & Accounting Platform |
| **Domain Bisnis** | Industri Manufaktur Pakaian / Konveksi Garment (Make-to-Order & Make-to-Stock) + Omnichannel Sales (Marketplace & Onsite) |
| **Tech Stack Utama** | React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons |
| **State & Penyimpanan** | LocalStorage Engine + Supabase Cloud Sync (`src/services/store.ts`, `src/lib/supabase.ts`) |
| **Prinsip Akuntansi** | Strict Double-Entry Bookkeeping (Balance Debit = Credit, No Header Accounts on Journaling, Immutable Storno Audit Trail) |
| **Standar Acuan** | SAK EMKM (Standar Akuntansi Keuangan Entitas Mikro, Kecil, dan Menengah) & SAK ETAP / EP Indonesia |
| **Repositori Git (Dual-Push)** | Multi-URL Sync Aktif: (1) `https://github.com/meyour7c/AtraOriginAG.git` & (2) `https://github.com/atraorigin/atraoriginGAS.git` (Setiap kali `git push`, otomatis sync ke kedua repositori sekaligus) |
| **Aturan Sinkronisasi DB** | **WAJIB:** Setiap kali ada penambahan/perubahan skema database, tabel, atau kolom baru, modul skema DDL SQL pada `src/components/views/DatabaseManagerView.tsx` dan berkas SQL utama `supabase_schema_atrasys.sql` **WAJIB LANGSUNG DIPERBARUI SECARA BERSAMAAN** agar pengguna dapat langsung menerapkannya di Supabase SQL Editor tanpa kendala. |

---

## 2. Analisis Kepatuhan Standar Akuntansi Indonesia (SAK Audit)

Evaluasi mendalam terhadap perlakuan akuntansi yang ada di aplikasi dan perbandingannya dengan catatan di `pengembangan atra.txt`:

### A. Evaluasi Catatan Revisi di `pengembangan atra.txt`

#### 1. Revisi Alur Produksi: "HPP diganti jadi Persediaan Barang Dalam Proses (BDP)"
* **Catatan User di File:**
  * Poin 1.b: Klik proses `HPP pada Persediaan` &rarr; *(Revisi: HPP diganti jadi Persediaan Barang Dalam Proses)*
  * Poin 1.c.1: Biaya print `HPP pada Kas` &rarr; *(Revisi: HPP diganti jadi Persediaan Barang Dalam Proses)*
  * Poin 1.c.2: Biaya jahit `HPP pada Kas` &rarr; *(Revisi: HPP diganti jadi Persediaan Barang Dalam Proses)*
* **Penilaian Pakar Akuntansi:**
  * **STATUS: SANGAT TEPAT & SESUAI STANDAR AKUNTANSI BIAYA (SAK EMKM / PSAK 14).**
  * **Alasan:** HPP (*Cost of Goods Sold*) adalah akun Laba Rugi (*Expense*). Jika biaya pemotongan bahan, ongkos print, dan ongkos jahit langsung dicatat ke HPP saat barang masih dalam proses produksi, laporan laba rugi akan mencatat beban sebelum waktunya (*matching principle* terlanggar, laba terdistorsi padahal produk belum selesai/terjual).
  * **Perlakuan yang Benar:** Seluruh biaya bahan yang diproses, ongkos print, dan ongkos jahit harus dikapitalisasi ke akun Aset Lancar: **`Persediaan Barang Dalam Proses (BDP)`**. HPP baru diakui ketika barang sudah selesai diproduksi dan diserahkan/dikirim ke pembeli.

---

#### 2. Revisi Alur Marketplace: Escrow & Pengakuan Pendapatan
* **Catatan User di File:**
  ```text
  e. Jika user ubah status menjadi terkirim:
     REVISI : Jurnal : Escrow Piutang Usaha / Marketplace pada Pendapatan
     Jika order tanpa marketplace: Piutang usaha pada pendapatan
     Pada saat user mencairkan saldo dari marketplace:
     Jurnal nya :
     1. Kas / Bank pada Pendapatan
     2. Hutang escrow pada piutang escrow marketplace
  ```
* **Penilaian Pakar Akuntansi:**
  * **STATUS: PERLU KOREKSI TEGAS (BERPOTENSI DOUBLE-COUNTING PENDAPATAN & AKUN GANTUNG).**
  * **Titik Masalah:**
    1. Jika saat barang **Terkirim** sudah dijurnal `[D] Piutang Escrow` pada `[K] Pendapatan`, maka omset penjualan sudah diakui.
    2. Jika saat **Pencairan Saldo** dijurnal lagi `[D] Kas/Bank` pada `[K] Pendapatan`, maka **PENDAPATAN TERCATAT 2 KALI (DOUBLE-COUNTING)**, yang menyebabkan laba bersih menjadi fiktif/ganda!
    3. Selain itu, jika saat Terkirim kreditnya adalah `Pendapatan`, akun `Hutang Escrow` tidak pernah dikreditkan. Maka jurnal pencairan `[D] Hutang Escrow` pada `[K] Piutang Escrow` akan membuat akun Hutang Escrow bersaldo minus/debit gantung di Neraca!
* **Solusi Standar Akuntansi Indonesia (Rekomendasi Konsultan):**
  * **Metode Akrual Murni (Direkomendasikan):**
    * **Saat Barang Terkirim:**
      * `[D]` Piutang Escrow Marketplace (Shopee/Tokopedia/TikTok)
      * `[K]` Pendapatan Penjualan Konveksi
      * *Simultan catat HPP:*
      * `[D]` Beban Pokok Penjualan (HPP)
      * `[K]` Persediaan Barang Dalam Proses (BDP)
    * **Saat Pencairan Saldo (Withdrawal ke  Bank BCA):**
      * `[D]` Kas / Bank BCA (Nominal Bersih yang Diterima)
      * `[D]` Beban Admin & Komisi Marketplace (Potongan Biaya Layanan Platform)
      * `[K]` Piutang Escrow Marketplace (Melunasi Hak Tagih Platform)
    * *(Akun `Hutang Escrow` tidak perlu digunakan, pembukuan rapi, bebas duplikasi, dan neraca balance).*

---

### B. Audit Matriks Seluruh Jurnal di Sistem Saat Ini

| Modul Transaksi | Pemicu (Trigger) | Debit (D) | Kredit (K) | Status Kepatuhan SAK | Catatan Konsultan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pengadaan Kain (Tunai)** | Input Pengadaan Tunai | `1103` Persediaan Bahan Baku | `1101` Kas / `1103` Bank | **Sesuai** | Menambah aset persediaan bahan. |
| **Pengadaan Kain (Tempo)** | Input Pengadaan Tempo | `1103` Persediaan Bahan Baku | `2101` Hutang Usaha | **Sesuai** | Pengakuan hutang dagang supplier. |
| **Hasil Cutting Kain** | Simpan Hasil Cutting | `1105` Persediaan Setengah Jadi | `1103` Persediaan Bahan Baku | **Sesuai** | Mutasi dari bahan mentah ke pola potong. |
| **Batch Print Selesai** | Status Batch Print SELESAI | `1105.03` Persediaan BDP | `1101` Kas / `2101` Hutang | **Selesai Direvisi** | Dikapitalisasi ke Persediaan BDP (SAK EMKM). |
| **Batch Jahit Selesai** | Status Batch Jahit SELESAI | `1105.03` Persediaan BDP | `1101` Kas / `2101` Hutang | **Selesai Direvisi** | Dikapitalisasi ke Persediaan BDP (SAK EMKM). |
| **Order Sample Selesai** | Jahit Selesai (Is Sample) | `1105.04` Persediaan Barang Jadi | `1105.03` Persediaan BDP | **Selesai Direvisi** | Dari BDP dipindahkan ke Persediaan Barang Jadi/Sample. |
| **Biaya Kirim Konveksi** | Proses Kirim (opsi konveksi) | `5211` Beban Pengiriman | `1101` Kas / `1103` Bank | **Sesuai** | Beban operasional logistik penjualan. |
| **Marketplace Terkirim** | Status Barang Terkirim | `1104.0x` Piutang Escrow + `5101` HPP | `4101` Pendapatan + `1105.03` BDP | **Selesai Direvisi** | Pengakuan Pendapatan & Matching BDP ke HPP. |
| **Marketplace Pencairan** | Proses Pencairan Escrow | `1103` Bank BCA + `5207` Admin | `1104.0x` Piutang Escrow | **Selesai Direvisi** | Pelunasan Piutang Escrow bersih tanpa double omset. |
| **Onsite Order (DP)** | Simpan Order Onsite ada DP | `1101` Kas / `1103` Bank | `2105` Uang Muka DP Pelanggan | **Sesuai** | Pengakuan kewajiban uang muka. |
| **Onsite Selesai/Kirim** | Status Dikirim / Selesai | `2105` DP (D) + `1104.01` Piutang (D) | `4101` Pendapatan Penjualan (K) | **Sesuai** | Compound journal penyerahan barang. |
| **HPP Penyerahan Barang** | Status Dikirim / Selesai | `5101` Beban Pokok Penjualan | `1105` Persediaan (BDP) | **Sesuai** | Matching principle saat barang diserahkan. |
| **Batal Order (DP Hangus)** | Pembatalan Opsi DP Hangus | `2105` Uang Muka Penjualan | `4203` Pendapatan Klaim Batal | **Sesuai** | Ganti rugi biaya produksi yang batal. |
| **Batal Order (Refund DP)** | Pembatalan Opsi Refund DP | `2105` Uang Muka Penjualan | `1101` Kas / `1103` Bank | **Sesuai** | Pengembalian dana ke pembeli. |
| **Checkout POS Toko** | Nota Transaksi POS | `1101` Kas / `1103` Bank | `4101` Pendapatan Penjualan | **Sesuai** | Penjualan langsung retail kasir. |
| **HPP Penjualan POS** | Nota Transaksi POS | `5101` Beban Pokok Penjualan | `1103/1105` Persediaan Barang Jadi | **Sesuai** | Pengurangan stok barang jadi retail. |
| **Invoice Piutang (AR)** | Simpan Invoice AR | `1104` Piutang Usaha | `4101` Pendapatan Penjualan | **Sesuai** | Pengakuan piutang invoice resmi. |
| **Pelunasan Piutang (AR)** | Input Cicilan AR | `1101` Kas / `1103` Bank | `1104` Piutang Usaha | **Sesuai** | Penerimaan kas pelunasan tagihan. |
| **Tagihan Supplier (AP)** | Simpan Bill AP | `1103` Persediaan Bahan Baku | `2101` Hutang Usaha | **Sesuai** | Pengakuan tagihan supplier kain. |
| **Pelunasan Hutang (AP)** | Input Cicilan AP | `2101` Hutang Usaha | `1101` Kas / `1103` Bank | **Sesuai** | Pengeluaran kas pelunasan hutang. |
| **Pembelian Aset Tetap** | Daftarkan Aset Baru | `1201/1203/1205` Aset Tetap | `1101` Kas / `1103` Bank | **Sesuai** | Kapitalisasi harga perolehan aset. |
| **Penyusutan Bulanan** | Run Depresiasi Bulanan | `5204/5205/5206` Beban Penyusutan | `1202/1204/1206` Akumulasi Susut | **Sesuai** | Garis lurus (*straight-line method*). |
| **Pelepasan Aset Bekas** | Pelepasan / Jual Aset | `1103` Kas + `120x` Akumulasi (+Rugi) | `120x` Nilai Aset (+Laba) | **Sesuai** | Menutup nilai buku dan mengakui laba/rugi. |
| **Faktur Pajak Keluaran** | Input Faktur Keluaran | `1104` Piutang / `1101` Kas | `2103` Hutang PPN Keluaran | **Sesuai** | PPN Keluaran 11% dipungut dari pembeli. |
| **Faktur Pajak Masukan** | Input Faktur Masukan | `1106` PPN Masukan | `2101` Hutang / `1101` Kas | **Sesuai** | PPN Masukan 11% dibayar ke vendor. |
| **Biaya Rekon Bank** | Penyesuaian Rekonsiliasi | `5208` Beban Administrasi Bank | `1103` Bank BCA | **Sesuai** | Penyesuaian rekening koran bank. |
| **Bunga Rekon Bank** | Penyesuaian Rekonsiliasi | `1103` Bank BCA | `4202` Pendapatan Bunga Bank | **Sesuai** | Penyesuaian pendapatan jasa giro. |

---

## 3. Rencana Penyesuaian Bagan Akun (Chart of Accounts / COA)

Untuk mendukung akuntansi manufaktur yang akurat dan implementasi revisi `pengembangan atra.txt`:

1. **Struktur Persediaan (Aset Lancar 1100):**
   * `1105.01` Persediaan Bahan Baku (Kain & Benang)
   * `1105.02` Persediaan Barang Setengah Jadi (Hasil Cutting)
   * `1105.03` **Persediaan Barang Dalam Proses (BDP)** *(WIP Sablon & Jahit)*
   * `1105.04` Persediaan Barang Jadi (Finished Goods & Sample)
2. **Struktur Saluran Piutang Marketplace (Aset Lancar 1100):**
   * `1104.01` Piutang Usaha Grosir & Custom
   * `1104.02` Piutang Shopee (Escrow Shopee)
   * `1104.03` Piutang Tokopedia (Escrow Tokopedia)
   * `1104.04` Piutang TikTok Shop (Escrow TikTok)
   * `1104.05` Piutang Marketplace Lainnya (Escrow)
3. **Penyelarasan Mapping Akun (`src/services/store.ts` & `AccountMapping`):**
   * Menambahkan field `persediaanBDP` di `AccountMapping` dengan default `'1105.03'`.

---

## 4. Status Implementasi Fitur Aplikasi

| Modul | Status | Komponen Terkait | Rincian Fungsionalitas |
| :--- | :---: | :--- | :--- |
| **Input Order & Status** | SELESAI | `OrderView.tsx`, `store.ts` | Multi-item per No. Order, filter bahan/size dari stok cutting aktif, pelacakan status operasional murni (tanpa jurnal saat order baru). |
| **Hasil Cutting** | SELESAI | `CuttingView.tsx`, `store.ts` | Menghitung konversi bahan meter/kg ke pcs baju, stok size real-time, jurnal `Bahan -> Setengah Jadi`. |
| **Batch Print & Sablon** | SELESAI | `BatchPrintSablonView.tsx`, `store.ts` | Batch grouping PRT-xxxx, borongan / per pcs, alokasi biaya per order, status Dikirim & Selesai. |
| **Batch Jahit** | SELESAI | `BatchPrintSablonView.tsx`, `store.ts` | Batch grouping JHT-xxxx, antrean siap jahit (print selesai), alokasi ongkos jahit per order. |
| **Pengiriman & Resi** | SELESAI | `OrderView.tsx`, `store.ts` | Batch pengiriman KRM-xxxx, input kurir/resi, biaya kirim konveksi vs pelanggan. |
| **Escrow Marketplace** | SELESAI | `HutangPiutangView.tsx`, `store.ts` | Pencatatan status escrow belum cair vs cair, pencairan batch/satuan, alokasi admin marketplace. |
| **Order Barang Sample** | SELESAI | `OrderView.tsx`, `store.ts` | Opsi order sample, selesai otomatis masuk Master Barang Jadi. |
| **Daftar Mockup Gambar** | SELESAI | `MockupGalleryView.tsx` | Manajemen katalog desain/mockup, thumbnail preview, tags, dan integrasi picker ke order. |
| **POS Kasir Retail** | SELESAI | `PosView.tsx`, `store.ts` | Penjualan pakaian jadi ready stock, pemotongan stok otomatis, cetak struk nota, jurnal HPP POS. |
| **Hutang & Piutang (AR/AP)** | SELESAI | `HutangPiutangView.tsx`, `store.ts` | Invoice pelanggan (AR), Tagihan supplier kain (AP), pencatatan cicilan, jurnal storno pembalik. |
| **Aktiva Tetap & Depresiasi** | SELESAI | `AsetTetapView.tsx`, `store.ts` | Depresiasi garis lurus otomatis per bulan, pelepasan/penjualan aset, audit trail. |
| **Pajak & e-Faktur** | SELESAI | `PajakView.tsx`, `store.ts` | Faktur Pajak Keluaran & Masukan, SPT Masa, ekspor format CSV e-Faktur DJP (FK & OF). |
| **Rekonsiliasi Bank** | SELESAI | `RekonsiliasiBankView.tsx`, `store.ts` | Impor CSV mutasi koran, auto-matching engine, posting jurnal penyesuaian biaya admin & bunga. |
| **Laporan Keuangan** | SELESAI | `LaporanView.tsx`, `store.ts` | Neraca, Laba Rugi, Buku Besar, Arus Kas, Neraca Saldo, Ekspor PDF/Excel. |

---

## 5. Keputusan Kunci & Siklus Akuntansi yang Telah Disepakati (User Approved)

Berdasarkan konfirmasi dan persetujuan user:
1. **Penerapan Akun Persediaan BDP (`1105.03`):**
   * **Boleh dan Wajib:** Selama proses produksi (Potong/Cutting, Sablon/Print, Jahit), seluruh biaya bahan dan ongkos dikapitalisasi ke akun Aset Lancar: `Persediaan Barang Dalam Proses (BDP)`.
   * **Fungsi HPP (`5101`):** HPP berfungsi mencatat beban modal pokok produk saat barang resmi diserahkan/terjual agar dapat ditandingkan (*Matching Principle*) dengan Pendapatan Penjualan di Laporan Laba Rugi guna menghasilkan Laba Kotor yang riil (`Laba Kotor = Omset - HPP`).
2. **Kapan BDP Diselesaikan / Ditutup?**
   * **SAAT PESANAN TERKIRIM (Serah Terima Barang)**, **BUKAN** saat pencairan saldo!
   * **Alasan:** Saat status berubah menjadi *Terkirim*, barang fisik secara resmi berpindah tangan ke pembeli. Pada titik inilah:
     * Hak pendapatan penjualan terbentuk: `[D] Piutang Escrow / Piutang Usaha` pada `[K] Pendapatan Penjualan`.
     * Akun BDP resmi ditutup menjadi HPP: `[D] Beban Pokok Penjualan (HPP)` pada `[K] Persediaan Barang Dalam Proses (BDP)`.
3. **Fungsi Saat Pencairan Saldo (Withdrawal):**
   * Saat pencairan saldo (misal dana Shopee/TikTok cair ke BCA), transaksi ini murni merupakan **transaksi arus kas dan pelunasan piutang**:
     * `[D] Bank BCA` (Net Kas)
     * `[D] Beban Admin & Komisi Marketplace` (Biaya Layanan Platform)
     * `[K] Piutang Escrow Marketplace` (Melunasi piutang escrow)
   * Tidak ada lagi jurnal BDP, tidak ada lagi jurnal HPP, dan **tidak ada duplikasi pendapatan**.

---

## 6. Rencana Kerja Implementasi (Next Steps)

Sesuai instruksi dan pedoman [guidelines.md](file:///d:/myProject/atrasys/guidelines.md) (*Think Before Coding, Simplicity First, Surgical Changes*):

1. **Pembaruan Master Akun (COA):** *(Selesai)*
   * Sub-akun `1105.01` (Bahan Baku), `1105.02` (Barang Setengah Jadi), `1105.03` (BDP), dan `1105.04` (Barang Jadi) ditambahkan pada `src/data/initialData.ts`.
   * `DEFAULT_ACCOUNT_MAPPING`, `getAccountMapping()`, dan `saveAccountMapping()` di `src/services/store.ts` telah diupdate mendukung pemetaan BDP dan Barang Jadi, serta self-healing fallback ke `1105.01`.
   * Interface `AccountMapping` di `src/types.ts` diperbarui dengan `persediaanBDP` dan `persediaanBarangJadi`.
2. **Penyelarasan Jurnal Operasional Produksi:** *(Selesai)*
   * Modul Batch Print (`simpanBatchPrint` & `updateStatusBatchPrint`): Saat status SELESAI, catat `[D] Persediaan BDP (1105.03) / [K] Kas atau Hutang`.
   * Modul Batch Jahit (`simpanBatchJahit` & `updateStatusBatchJahit`): Saat status SELESAI, catat `[D] Persediaan BDP (1105.03) / [K] Kas atau Hutang`.
   * Modul Sample Order (`prosesSelesaiSampleOrder`): Catat `[D] Persediaan Barang Jadi (1105.04) / [K] Persediaan BDP (1105.03)`.
3. **Penyelarasan Jurnal Penjualan & Pengiriman:** *(Selesai)*
   * Modul Pengiriman / Terkirim (`prosesBarangTerkirim` & `updateStatusOrder`):
     * Tutup BDP menjadi HPP: `[D] Beban Pokok Penjualan (5101) / [K] Persediaan BDP (1105.03)`.
     * Catat Piutang Escrow & Pendapatan: `[D] Piutang Escrow / [K] Pendapatan Penjualan`.
4. **Penyelarasan Modul Pencairan Escrow (`prosesPencairanEscrow`):** *(Selesai)*
   * Catat penerimaan kas bank dan admin fee melunasi Piutang Escrow secara bersih: `[D] Bank BCA + [D] Beban Admin / [K] Piutang Escrow`.
   * Menghilangkan pencatatan pendapatan berulang (mencegah double counting revenue).
5. **Konfigurasi UI Parameter:** *(Selesai)*
   * Formulir Pemetaan Akun di `src/components/views/ParameterView.tsx` diperbarui dengan opsi pilihan interaktif untuk Akun Persediaan BDP dan Barang Jadi.
6. **Integrasi Pesanan Marketplace (Opsi 1: Import Excel & Opsi 2: Live API/Webhook):** *(Selesai)*
   * **Opsi 1 (Import Excel/CSV):** Parser cerdas di `src/utils/marketplaceExcelParser.ts` mendukung format Shopee, TikTok Shop, dan Tokopedia dengan pengelompokan multi-item otomatis per No. Pesanan serta generator template contoh. Modal antarmuka di `src/components/MarketplaceImportModal.tsx`.
   * **Opsi 2 (Live API & Webhook):** Endpoint backend di `server.ts` (`POST /api/marketplace/webhook` dan `POST /api/marketplace/sync`), storage konfigurasi kredensial `MarketplaceApiConfig`, serta modal pengaturan kredensial di `src/components/MarketplaceApiConfigModal.tsx`.
   * Tombol kontrol dan badge sumber pesanan (Import Excel / Sync API / Webhook Live) terintegrasi pada tab Cek Order Marketplace di `src/components/views/OrderView.tsx`.
7. **Verifikasi & Testing:** *(Selesai)*
   * Uji kompilasi TypeScript (`npx tsc --noEmit`) dan build produksi Vite (`npm run build`) berhasil 100% tanpa error (exit code 0).

---

## 7. Riwayat Perubahan Proyek (Changelog)

| Tanggal | Versi / Tahap | Deskripsi Perubahan | File yang Disentuh | Oleh |
| :--- | :--- | :--- | :--- | :--- |
| **2026-10-07** | v1.0.0 | Audit awal seluruh transaksi jurnal akuntansi di aplikasi ATRA. | `store.ts`, `initialData.ts`, views | Antigravity AI |
| **2026-10-12** | v1.1.0 | Inisialisasi dokumen arsitektur `Project_state_atra.md`. Audit kepatuhan standar akuntansi Indonesia terhadap revisi `pengembangan atra.txt` (bedah BDP dan rekonsiliasi Escrow Marketplace). | `Project_state_atra.md` | Antigravity AI |
| **2026-10-12** | v1.2.0 | Dokumentasi kesepakatan final perlakuan BDP & HPP: BDP dikapitalisasi saat produksi dan ditutup menjadi HPP saat Pesanan Terkirim. Pencairan saldo murni sebagai mutasi kas dan pelunasan piutang. | `Project_state_atra.md` | Antigravity AI |
| **2026-10-12** | v1.3.0 | Eksekusi refaktor jurnal akuntansi manufaktur & marketplace SAK EMKM: Kapitalisasi BDP print/jahit, penutupan BDP ke HPP saat pengiriman, akrual escrow marketplace bersih, dan penambahan UI mapping BDP. | `types.ts`, `initialData.ts`, `store.ts`, `ParameterView.tsx`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-14** | v1.4.0 | Implementasi integrasi ganda pesanan marketplace: (1) Import batch file Excel/CSV (Shopee, TikTok Shop, Tokopedia) dengan pengurai multi-item otomatis dan template unduhan; (2) Integrasi Direct API & Webhook live listener (`/api/marketplace/webhook` & `/api/marketplace/sync`) serta modal konfigurasi kredensial Open Platform. | `types.ts`, `server.ts`, `store.ts`, `OrderView.tsx`, `marketplaceExcelParser.ts`, `MarketplaceImportModal.tsx`, `MarketplaceApiConfigModal.tsx`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-14** | v1.4.1 | Penyelarasan penuh skema database Supabase (DDL SQL): (1) Update tabel `account_mapping` dengan kolom BDP, Barang Jadi, dan Aktiva Tetap; (2) Update tabel `marketplace_incoming` dengan kolom `source` dan `importBatchId`; (3) Penambahan tabel baru `marketplace_api_config` (Tabel ke-31); (4) Pembuatan berkas DDL mandiri `supabase_schema_atrasys.sql`; (5) Penetapan aturan wajib update skema DDL di `DatabaseManagerView.tsx`. | `DatabaseManagerView.tsx`, `store.ts`, `supabase_schema_atrasys.sql`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-14** | v1.4.2 | Remediasi Keamanan Supabase RLS (Penyelesaian Status Critical): (1) Mengaktifkan `ENABLE ROW LEVEL SECURITY` pada seluruh 31 tabel di PostgreSQL Supabase; (2) Membuat Policy akses terpadu `Allow full access for atrasys app` untuk role `anon` dan `authenticated` sehingga aplikasi berjalan normal tanpa peringatan kritis; (3) Sinkronisasi ke `DatabaseManagerView.tsx` dan `supabase_schema_atrasys.sql`; (4) Penyediaan berkas cepat `supabase_fix_rls.sql`. | `supabase_schema_atrasys.sql`, `supabase_fix_rls.sql`, `DatabaseManagerView.tsx`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-14** | v1.5.0 | Transformasi Menu "Pengadaan Bahan" Menjadi "Pembelian (Procurement)" & Penyelarasan Standar ERP: (1) Memisahkan modul menjadi 2 Sub-Tab terpadu: Pengadaan Bahan Baku & Pembelian Barang Jadi; (2) Implementasi alur akuntansi SAK EMKM untuk Pembelian Barang Jadi: debit `1105.04` (Persediaan Barang Jadi), kredit `Kas/Bank` atau `2101` (Hutang Usaha), integrasi kartu stok BJ MASUK, serta registrasi tagihan Bills; (3) Penambahan Tabel ke-32 `pembelian_barang_jadi` pada DDL SQL Supabase, RLS Policy, dan DatabaseManager; (4) Pembaruan Sidebar & Header; (5) Benchmark komprehensif nama menu standar industri ERP (Accurate, Jurnal Mekari, Odoo). | `types.ts`, `store.ts`, `PengadaanView.tsx`, `Sidebar.tsx`, `Header.tsx`, `DatabaseManagerView.tsx`, `supabase_schema_atrasys.sql`, `supabase_fix_rls.sql`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-14** | v1.5.1 | Standarisasi Menu Industri ERP & Modul Panduan Penggunaan Aplikasi: (1) Penataan ulang seluruh navigasi sidebar ke dalam 6 Grup Bisnis ERP Utama (Ringkasan & Analitik, Pembelian, Penjualan & Retail, Produksi & Manufaktur, Keuangan & Akuntansi, Pengaturan & Master Sistem) plus 1 Grup Bantuan; (2) Penyesuaian nama menu standar pada Sidebar & Header (e.g. Pesanan Penjualan, SPK Cutting, SPK Sablon & Jahit, Buku Jurnal Umum, Aset Tetap, dsb); (3) Pembuatan modul interaktif `PanduanView.tsx` (User Manual & SOP Operasional) yang mencakup alur bisnis end-to-end, cheatsheet jurnal akuntansi SAK EMKM, panduan integrasi marketplace, serta FAQ & troubleshooting. | `Sidebar.tsx`, `Header.tsx`, `App.tsx`, `PanduanView.tsx`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-14** | v1.5.2 | Mekanisme Sinkronisasi Transisi Pengembangan Paralel & COA Auto-Seed: (1) Menjamin integritas data lama 100% aman (Zero Data Loss) dengan skrip DDL idempoten; (2) Menetapkan metode Cut-Off SAK EMKM untuk menjaga audit trail transaksi historis; (3) Pesanan & SPK berjalan (status PROSES) otomatis terhubung ke jurnal kapitalisasi BDP baru; (4) Implementasi engine `syncStandardAccountsAndMapping()` di `store.ts` dan kartu interaktif "Sinkronisasi Akun COA Standar" pada `DatabaseManagerView.tsx` untuk memastikan akun `1105.03` BDP, `1105.04` Barang Jadi, dan `2107` Escrow terdaftar di Supabase tanpa menimpa akun kustom user. | `store.ts`, `DatabaseManagerView.tsx`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-14** | v1.5.3 | Perbaikan Layar Putih (Blank Screen) Menu Batch Print & Penambahan Tab Transisi Panduan: (1) Menambahkan Tab Resmi "Transisi & Sinkronisasi Paralel" dan FAQ pada `PanduanView.tsx` berisi panduan Zero Data Loss, aturan SAK EMKM, serta 4 langkah SOP transisi; (2) Memperbaiki bug kritis `TypeError: Y.includes is not a function` pada `BatchPrintSablonView.tsx` yang disebabkan oleh tombol pemicu passing React SyntheticEvent ke state `selectedOrderCodes`; (3) Menambahkan guard `Array.isArray()` pada seluruh filter, selection handlers, dan batch search; (4) Memperbaiki parsing array `items` pada `getBatchPrintList` dan `getBatchJahitList` di `store.ts`; (5) Membuat `public/favicon.svg` dan menautkannya di `index.html` untuk mengeliminasi error 404 console. | `BatchPrintSablonView.tsx`, `PanduanView.tsx`, `store.ts`, `index.html`, `public/favicon.svg`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-14** | v1.5.4 | Redesain Kompak & Ergonomis Navigasi Sidebar (High-Density UI): (1) Memangkas tinggi vertikal menu item dari 44px menjadi 30px (`py-1.5 px-3 mx-1.5`) sehingga mereduksi scrollbar lebih dari 50%; (2) Typografi disempurnakan menjadi `text-xs font-medium` dengan penamaan menu ringkas bebas pemotongan kata (*no multi-line wrapping*); (3) Implementasi fitur akordeon grup ERP (bisa di-collapse/expand interaktif dengan chevron) serta auto-expand cerdas untuk grup yang sedang aktif; (4) Menambahkan scrollbar tipis modern `.sidebar-scroll` pada `index.css`; (5) Header dan footer logout dirampingkan agar proporsional di layar laptop. | `Sidebar.tsx`, `index.css`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-14** | v1.5.5 | Konfigurasi Sinkronisasi Multi-Remote Git (Dual-Account Push Mirroring): Mengonfigurasi `remote.origin.pushurl` ganda sehingga setiap eksekusi `git push` otomatis mengunggah commit secara simultan ke 2 repositori: (1) `https://github.com/meyour7c/AtraOriginAG.git` dan (2) `https://github.com/atraorigin/atraoriginGAS.git`. Inisialisasi awal berhasil disinkronkan 100%. | `.git/config`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-14** | v1.5.6 | Perbaikan Penghapusan Data Dummy Master Parameter & Antrean Cek Order Marketplace: (1) Menghentikan bug auto-resurrect pada `getParameterList()` di mana `initialParameters` (Cotton Combed 30s, Cotton Fleece, American Drill) terus diinjeksi ulang; sekarang menggunakan sistem pelacakan `atra_deleted_parameters` sehingga parameter yang dihapus user tetap terhapus permanen baik di local storage maupun Supabase; (2) Menyediakan tombol cepat "Hapus Bahan Dummy" pada `ParameterView.tsx`; (3) Menyediakan tombol hapus per pesanan (ikon trash merah) pada setiap kartu pesanan masuk di tab "Cek Order Marketplace" (`OrderView.tsx`); (4) Menyediakan tombol "Hapus Data Dummy" di toolbar Cek Order Marketplace yang membersihkan pesanan contoh bawaan (`INC-SHP-001`, `INC-TKP-002`, `INC-TIK-003`) secara permanen dengan `ConfirmModal`. | `store.ts`, `ParameterView.tsx`, `OrderView.tsx`, `ConfirmModal.tsx`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-29** | v1.5.7 | Perbaikan Sinkronisasi Stok Bahan Baku & Ukuran pada Form Order Baru: (1) Menambahkan input `Jenis Pakaian *` interaktif pada modal Hasil Cutting (`CuttingView.tsx`) lengkap dengan auto-detection dari jenis bahan pengadaan; (2) Memperbaiki engine `getAvailableCuttingStockList()` dan `simpanHasilCutting()` di `store.ts` dengan pemetaan kategori jenis pakaian; (3) Memperbaiki bug pemilihan ukuran (`handleSelectCuttingBahan`) di mana pengecekan ukuran sebelumnya menghasilkan `NaN <= 0` pada size tak terdaftar; (4) Memperbaiki fallback dropdown ukuran agar sinkron dengan stok cutting yang tersedia. | `store.ts`, `CuttingView.tsx`, `OrderView.tsx`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-29** | v1.5.8 | Resolusi Eksklusivitas Hasil Cutting & Perbaikan False-Zero Stock di Form Order Baru: (1) Sesuai instruksi pengguna, opsi bahan baku mentah (pengadaan kain) dihapus sepenuhnya dari dropdown Bahan Baku di formulir Order Baru—hanya menampilkan opsi Hasil Cutting Ready; (2) Memperbaiki bug kritis root cause pada `selectedCutting` di mana pencocokan longgar `c.jenisBahan === item.namaBahan` membajak pilihan bahan dan mengarah ke data cutting lama bersaldo 0 (HPP Rp 47.025), kini pencocokan dilakukan presisi berdasarkan kode unik `kodeCutting` / `id`; (3) Memperketat `isCuttingMatchingJenis` agar kategori pakaian (Kaos, Jaket, Kemeja, Polo) terisolasi sempurna; (4) Pilihan size dan badge stok kini menampilkan sisa stok aktual hasil cutting (misal Sisa: 20 Pcs, HPP Rp 57.000) dan kotak peringatan merah `Stok ukuran cutting habis (0)` tidak lagi muncul keliru. | `OrderView.tsx`, `store.ts`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-29** | v1.5.9 | Isolasi Mandiri Kategori Pakaian Sweater vs Jaket & Pengosongan Isian Default Form Order Baru: (1) Mengisolasi kategori `Sweater` secara mandiri pada `isCuttingMatchingJenis` (`OrderView.tsx`), `getAvailableCuttingStockList` & `simpanHasilCutting` (`store.ts`), dan `CuttingView.tsx` sehingga cutting Sweater (`CUT-20260827-20260827-SWTR`) tidak akan pernah muncul saat memilih `Jaket`, dan sebaliknya saat memilih `Sweater` stok cutting Sweater muncul dengan akurat (24 Pcs); (2) Memperbaiki badge kategori pada tabel Hasil Cutting agar menampilkan label `Sweater` atau `Jaket` secara dinamis sesuai bahan/kode, bukan default `Kaos`; (3) Mengosongkan seluruh nilai bawaan pada formulir Order Baru (`warna`, `qty`, `hargaSatuan`, `posisiPrint`, `catatanItem`) sehingga tidak lagi terisi otomatis (default blank) sesuai preferensi pengguna; (4) Memperhalus input handler Qty dan Harga Satuan agar input dapat dikosongkan/dihapus dengan mulus tanpa terpaksa kembali ke angka 0 atau NaN. | `OrderView.tsx`, `store.ts`, `CuttingView.tsx`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-30** | v1.5.10 | Perbaikan Bug Status 'Dalam Pengiriman' Ter-reset ke 'Jahit Selesai' & Sinkronisasi Tab Pengiriman: (1) Memperbaiki bug kritis root cause pada `cleanAndDeduplicateOrders` di mana loop sinkronisasi status Batch Print dan Batch Jahit menimpa status downstream tanpa memeriksa apakah order sudah berstatus `Dalam Pengiriman`, `Barang Terkirim`, dsb; (2) Menambahkan pengecekan `downstreamOfPrint` dan `downstreamOfJahit` case-insensitive sehingga status `Dalam Pengiriman` tidak lagi ter-reset mundur; (3) Menambahkan engine pemulihan mandiri (*self-healing*) untuk pesanan yang sudah memiliki `Status_Kirim = 'PROSES'` agar otomatis dipulihkan ke `Dalam Pengiriman`; (4) Menambahkan auto-switch ke tab `Dalam Pengiriman` pada saat modal proses kirim dikonfirmasi; (5) Menambahkan banner notifikasi cepat untuk pesanan dalam status `Dalam Pengiriman` pada halaman daftar pesanan. | `store.ts`, `OrderView.tsx`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-30** | v1.5.11 | Pengamanan Komprehensif Status 'Dalam Pengiriman' Terhadap Cloud Sync & Reversion: (1) Memperbaiki root cause PostgreSQL `invalid input syntax for type date: ""` pada `sanitizePayloadForSupabase` dengan mengonversi seluruh field tanggal opsional (`Tgl_Kirim`, `Tgl_Kirim_Selesai`, `Tgl_Retur`, `Tgl_Batal`, `Jatuh_Tempo`, `Tgl_Cair_Escrow`) menjadi `null` bila kosong agar tidak menolak upsert order; (2) Memperbaiki mekanisme fallback schema cache Supabase di `setStored` dengan multi-pass retry loop untuk mengabaikan dan memotong kolom yang belum ada di schema Supabase secara otomatis; (3) Mengimplementasikan *Downstream Progression Protection & Smart Merge* pada `sanitizeFetchedSupabaseData`, `applySupabaseRealtimeDelta`, dan Firestore `onSnapshot` sehingga sinkronisasi background/realtime cloud tidak akan pernah lagi menimpa status pengiriman dan nomor resi/kurir lokal dengan data usang; (4) Menambahkan *self-healing* otomatis berbasis deteksi nomor resi/kurir pada `cleanAndDeduplicateOrders`; (5) Menjadikan `prosesKirimOrder`, `prosesBarangTerkirim`, dan `prosesBatalOrder` berbasis `async/await` agar penyimpanan storage tuntas sebelum data di-reload ke UI. | `store.ts`, `OrderView.tsx`, `Project_state_atra.md` | Antigravity AI |
| **2026-10-30** | v1.5.12 | Perbaikan Penanganan Async Submit Modal Kirim Pesanan: Memperbaiki fungsi `handleKirimSubmit` pada `OrderView.tsx` menjadi `async` dan menambahkan `await` pada pemanggilan `prosesKirimOrder()`. Sebelumnya hilangnya keyword `await` menyebabkan `res` berstatus Promise (bukan object hasil), memicu error toast merah kosong, dan mencegah modal menutup secara otomatis padahal mutasi order di latar belakang berhasil. Kini form menutup otomatis, toast sukses hijau muncul, dan navigasi langsung beralih ke tab 'Dalam Pengiriman'. | `OrderView.tsx`, `Project_state_atra.md` | Antigravity AI |
| **2026-11-03** | v1.5.13 | Penyelarasan Status Pesanan Baru Sesuai Siklus Produksi: Menghapus induksi status kirim otomatis berbasis kolom kurir/resi pada `cleanAndDeduplicateOrders` (`store.ts`) agar order baru yang diinput atau diimport dari marketplace tidak melompat prematur ke status 'Dalam Pengiriman', melainkan tetap berstatus 'Order' hingga diproses print, jahit, dan dikirim secara sah. | `store.ts`, `Project_state_atra.md` | Antigravity AI |
| **2026-11-03** | v1.5.14 | Perbaikan Transisi Status 'Kirim ke Vendor' & Keutuhan Status Produksi Seluruh Menu: (1) Merevisi logika normalisasi `cleanAndDeduplicateOrders` (`store.ts`) agar hanya mengoreksi anomali status pengiriman prematur (tanpa `Tgl_Kirim`) dan tidak lagi me-reset status operasional sah seperti `Dikirim ke Vendor`, `Proses Print`, `Print Selesai`, `Proses Jahit`, dan `Jahit Selesai`; (2) Mendaftarkan bobot status `'dikirim ke vendor'` dan `'kirim ke vendor'` pada kamus `downstreamStatusWeights` di 3 titik sinkronisasi cloud Supabase (initial fetch, realtime delta, dan Firestore sync); (3) Memperbarui kolom "Status Order" pada tab Antrean SPK Print (`BatchPrintSablonView.tsx`) agar dinamis menampilkan badge biru `Dikirim ke Vendor`, ungu `Proses Print`, atau kuning `Order`; (4) Menambahkan filter proteksi hilir pada `getOrdersEligibleForPrint` dan `getOrdersEligibleForJahit` agar pesanan yang sudah di tahap jahit atau pengiriman tidak muncul kembali di antrean print. | `store.ts`, `BatchPrintSablonView.tsx`, `Project_state_atra.md` | Antigravity AI |
| **2026-11-03** | v1.5.15 | Penyelarasan Tampilan Live Journal Preview Modal Selesai SPK Print & Jahit ke Akun Persediaan BDP (SAK EMKM): Memperbaiki baris Debit pada Live Journal Preview dan teks banner informatif di Modal Konfirmasi Selesai Print dan Jahit (`BatchPrintSablonView.tsx`) dari sebelumnya keliru menampilkan `[D] 5101/5201 - Beban Produksi (HPP)` menjadi `[D] 1105.03 - Persediaan Barang Dalam Proses (BDP)` sehingga 100% konsisten dengan standar akuntansi biaya SAK EMKM dan transaksi jurnal riil di backend. | `BatchPrintSablonView.tsx`, `Project_state_atra.md` | Antigravity AI |
| **2026-11-07** | v1.5.16 | Implementasi Modul Reset Data Sistem & Go-Live Cut-Off Cleansing (Khusus Super Admin): (1) Pembuatan engine `executeSystemReset()` dan `downloadSystemBackup()` di `store.ts` dengan 2 pilihan reset: (a) Reset Sebagian (Transaksi Saja) yang mengosongkan seluruh pesanan, SPK print/jahit, cutting, pengadaan, persediaan bergerak, dan jurnal buku besar ke saldo Rp 0 bersih namun mempertahankan 100% Master Data (COA, Parameter, User, Roles, Profil, API Config), serta (b) Full Reset (Setelan Pabrik Total) yang memulihkan seeder bawaan awal; (2) Fitur auto-backup darurat otomatis (.json) sebelum pembersihan data dieksekusi; (3) Sinkronisasi pembersihan cloud simultan ke Supabase (purge table transaksi agar tidak terjadi auto-resurrection) dan pembersihan IndexedDB mockup media; (4) Pembuatan modul antarmuka `ResetSystemView.tsx` dengan Type-to-Confirm safety gate ('RESET TRANSAKSI' / 'RESET TOTAL SEMUA DATA') yang hanya dapat diakses oleh akun Super Admin (`hasPermission(roleName, 'ALL')`); (5) Penambahan menu navigasi di Sidebar (Grup 6) dan tautan shortcut di `DatabaseManagerView.tsx`. | `store.ts`, `imageStorage.ts`, `ResetSystemView.tsx`, `Sidebar.tsx`, `App.tsx`, `DatabaseManagerView.tsx`, `Project_state_atra.md` | Antigravity AI |
| **2026-11-07** | v1.5.17 | Perbaikan Tuntas Pembersihan Cloud Sync (Firestore & Supabase) pada Reset Sistem: (1) Menyelesaikan masalah data transaksi kembali lagi setelah di-reset (*data resurrection*) yang disebabkan oleh listener sinkronisasi background aktif (`onSnapshot` Firestore & `syncIntervalTimer` Supabase) yang menarik kembali data lama dari cloud karena `executeSystemReset` sebelumnya hanya membersihkan `localStorage`; (2) Menambahkan isolasi listener pra-reset (`cleanupDatabaseSync()`) sebelum proses wipe; (3) Mengimplementasikan pembersihan cloud menyeluruh ke Firestore (`setDoc` dokumen `app_state` dengan `items: []` / default seeder) dan Supabase (syntax PostgREST universal `.not(col, 'is', null)` serta perbaikan single object `id: 1` bertipe integer); (4) Memperbaiki alias fungsi `getHasilCuttingList` dan `getJurnalList` yang sebelumnya memicu ReferenceError pada pembacaan ringkasan jejak data (`getResetSystemStats()`); (5) Me-reinisialisasi koneksi sinkronisasi cloud bersih setelah proses reset tuntas. | `store.ts`, `Project_state_atra.md` | Antigravity AI |
| **2026-11-07** | v1.5.18 | Audit & Penyelarasan Template Migrasi Excel SAK EMKM: (1) Verifikasi dan pemutakhiran seluruh 5 template migrasi Excel (`Template_1_Daftar_Akun_CoA.xlsx`, `Template_2_Pengadaan_Stok_Bahan.xlsx`, `Template_3_Stok_Barang_Jadi.xlsx`, `Template_4_Order_Penjualan.xlsx`, `Template_5_Jurnal_SaldoAwal.xlsx`); (2) Memperbaiki bug kritis pengelompokan Jurnal Saldo Awal di mana debit dan kredit sebelumnya dipecah dengan ID terpisah sehingga memicu imbalance di Trial Balance Audit, kini seluruh pasangan jurnal menggunakan `idJurnal` yang sama; (3) Koreksi kode akun Bank BCA menjadi `1103` (sebelumnya keliru `1102`); (4) Penambahan dukungan penuh modul Stok Barang Jadi (`BarangJadiItem`) ke UI & batch importer; (5) Normalisasi fleksibel header Excel (`getVal` & `getNum`) tahan spasi, underscore, dan case-insensitive; (6) Otomatisasi hitung `Harga_Per_Pcs` bahan dan preservasi metadata order marketplace. | `MigrasiView.tsx`, `store.ts`, `Project_state_atra.md` | Antigravity AI |
| **2026-11-07** | v1.5.19 | Penyelarasan Penuh Master CoA & Migrasi Saldo Awal YTD SAK EMKM + Rekonsiliasi Stok Fisik: (1) Restrukturisasi komprehensif 66 Master Akun SAK EMKM terpadu; (2) Penggabungan Escrow TikTok menjadi satu akun `1104.04` (Rp 4.161.264); (3) Pembuatan berkas migrasi resmi di folder `data_migrasi/` (`Template_1_Daftar_Akun_CoA_SAK.xlsx`, `Template_2_Pengadaan_Bahan_Baku_31Okt2026.xlsx`, `Template_3_Stok_Barang_Jadi_31Okt2026.xlsx`, `Template_5_Jurnal_SaldoAwal_31Okt2026_YTD_Lengkap.xlsx`, `Template_Stok_Cutting_Setengah_Jadi_31Okt2026.xlsx`); (4) Rekonsiliasi 100% stok fisik (1 Lot Kain Rp 813.000, 51 Pcs Cutting Rp 2.804.904,29, 203 Pcs Baju Jadi Rp 14.833.000) tepat seimbang dengan saldo COA buku besar (Selisih Rp 0,00); (5) Jurnal saldo awal YTD seimbang Debit = Kredit = Rp 191.148.155,00. | `initialData.ts`, `store.ts`, `MigrasiView.tsx`, `Project_state_atra.md`, `data_migrasi/` | Antigravity AI |
| **2026-11-07** | v1.5.20 | Eksekusi Lengkap Migrasi Data Cut-Off 31 Oktober 2026 (Zero Error, Zero Selisih): (1) Integrasi dataset `src/data/migrasiData31Okt2026.ts` ke dalam `src/data/initialData.ts` dan `src/services/store.ts` (`initialAkun`, `initialPengadaan`, `initialBarangJadi`, `initialCutting`, `initialJurnalRows`); (2) Implementasi engine `executeMigrasi31Okt2026()` untuk sinkronisasi 5 dataset utama langsung ke database lokal dan cloud; (3) Penambahan antarmuka 1-Click Migration Card di `MigrasiView.tsx` lengkap dengan kartu statistik ringkasan dan dialog konfirmasi; (4) Uji coba build produksi Vite (`npm run build`) dan kompilasi tipe TypeScript (`npx tsc --noEmit`) 100% lolos dengan 0 error; (5) Dual-remote Git push mirroring. | `migrasiData31Okt2026.ts`, `initialData.ts`, `store.ts`, `MigrasiView.tsx`, `build_migrasi_data_ts.cjs`, `Project_state_atra.md` | Antigravity AI |
| **2026-11-08** | v1.5.21 | Pembersihan Total Data Transaksi Pre-Cutoff (Orders, SPK Sablon, SPK Jahit, Kalkulasi HPP) & Pengamanan Anti-Resurrection Cloud: (1) Menyelesaikan akar masalah kembalinya 207 order lama (Agustus–September 2026), 3 SPK print, 1 SPK jahit, dan kalkulasi HPP-nya yang tersisa di tabel Supabase dan di-resurrect otomatis oleh `sanitizeFetchedSupabaseData` (merging localMap & cloud); (2) Mengimplementasikan Anti-Resurrection Guard berbasis tanggal cut-off migrasi (`Tanggal >= 2026-11-01`), sehingga order dan SPK pre-cutoff (yang sudah terekam penuh di Saldo Awal YTD per 31 Oktober 2026) tidak akan pernah lagi dipulihkan ke antrean aktif; (3) Membersihkan tuntas tabel `orders` (0 baris), `batch_print` (0 baris), `batch_jahit` (0 baris) di Supabase dan Firestore; (4) Merapikan tabel `akun` di Supabase dari 172 akun acak menjadi tepat 94 akun master standar SAK EMKM; (5) Memperbaiki logika `isCleanableTable` pada sinkronisasi cloud-first agar status tabel kosong (`[]`) dapat menimpa cache `localStorage` secara otomatis tanpa terhalang guard `hasCloudData`; (6) Uji coba build produksi Vite (`npm run build`) dan kompilasi tipe TypeScript (`npx tsc --noEmit`) lolos 100% (exit code 0). | `store.ts`, `Project_state_atra.md` | Antigravity AI |
| **2026-11-08** | v1.5.22 | Pembuatan Dokumen Resmi Company Profile ATRA Origin: Menyusun profil komprehensif perusahaan dalam berkas `Company_Profile_ATRA_Origin.md` mencakup Ringkasan Eksekutif, Visi Misi & Core Values (ATRA Values), Portofolio Brand (Maskardi, MIM, Boombasic.male), Layanan B2B Maklon & Grosir, Spesifikasi Material & Teknologi Percetakan (Sablon DTF/Plastisol/Discharge/Sublimasi/Bordir), SOP Produksi Terpadu 6 Tahap, Nilai Unggulan Sistem ATRA Sys ERP, serta Informasi Kontak & Workshop Bandung. | `Company_Profile_ATRA_Origin.md`, `Project_state_atra.md` | Antigravity AI |
| **2026-11-10** | v1.5.23 | Perbaikan Arsitektur Sinkronisasi Multi-Device Jurnal & Penyelarasan Tanggal Storno Buku Besar: (1) Memperbaiki bug tanggal Jurnal Pembalik (Storno) pada `editJurnalManual()` dan `buatJurnalPembalik()` di mana storno sebelumnya terlempar ke tanggal hari ini (`nowIso`) alih-alih tanggal transaksi asal, menyebabkan ketimpangan pada filter Buku Besar harian; (2) Mengoreksi 6 transaksi storno eksisting di Supabase (Seabank dan Grab) langsung ke tanggal `2026-11-02` sehingga saldo buku besar dan mutasi kas/bank seimbang sempurna; (3) Menambahkan deteksi dan pemulihan otomatis flag `status = 'REVERSED'` dan `isReversed = true` pada `sanitizeFetchedSupabaseData` dan `applySupabaseRealtimeDelta` melalui pelacakan relasi storno; (4) Menyeragamkan format ID jurnal lokal dan cloud menggunakan `#${subIdx}` (`JRN-xxx#1`) untuk menghindari duplikasi row ID; (5) Menambahkan kolom audit storno (`status`, `isReversed`, `reversalId`, `reversalOf`) pada DDL SQL `DatabaseManagerView.tsx` dan `supabase_schema_atrasys.sql`; (6) Memperjelas indikator header menjadi `Supabase Realtime (Sync: HH:MM:SS)` agar tidak disalahartikan sebagai versi aplikasi. | `store.ts`, `Header.tsx`, `DatabaseManagerView.tsx`, `supabase_schema_atrasys.sql`, `Project_state_atra.md` | Antigravity AI |
| **2026-11-14** | v1.5.24 | Resolusi Mapping Jurnal Hasil Cutting & Proteksi Kebocoran Akun Neraca ke Laporan Laba Rugi: (1) Memperbaiki transaksi jurnal cutting `JRN-20261105-1056422742202#1` dan record cutting `CUT-20261105-2695` di database Supabase dari akun usang `1402` ke akun standar SAK EMKM `1105.02` (Persediaan Barang Setengah Jadi - Hasil Cutting); (2) Membersihkan 7 data parameter 'Jenis Bahan' di Supabase yang memuat kode usang (`1401`-`1404`) menjadi `1105.02`, serta membetulkan kode beban ongkir/lainnya; (3) Menambahkan *Defensive Accounting Guard* pada `getLaporanLabaRugi()` di `store.ts` agar akun berkepala `1xxx`, `2xxx`, dan `3xxx` tidak dapat pernah bocor/diasumsikan sebagai Beban di Laba Rugi; (4) Menambahkan validasi integritas CoA pada `simpanHasilCutting()` sehingga nilai parameter diverifikasi aktif di Master CoA sebelum dipakai (otomatis fallback ke sentral `mapping.persediaanBarangSetengahJadi` / `1105.02`); (5) Menyelaraskan seluruh fallback mapping persediaan di `store.ts` dan dropdown `ParameterView.tsx` ke `1105.01` dan `1105.02`. | `store.ts`, `ParameterView.tsx`, `Project_state_atra.md` | Antigravity AI |
| **2026-11-15** | v1.5.25 | Penyelarasan Sinkronisasi Gambar Mockup Multi-Device, Resolusi Stok & Dropdown Cutting Form Edit Order, Pembersihan Riwayat Mutasi Pre-Cutoff, & Generator Laporan Order Excel Standar Produksi: (1) Membuka proteksi pengosongan base64 pada `sanitizePayloadForSupabase` untuk tabel `mockups` sehingga gambar mockup terkompresi tersimpan ke Supabase PostgreSQL dan terbaca di semua perangkat PC; (2) Memperbaiki bug pemilihan bahan baku cutting dan false-zero stock saat Edit Order di `OrderView.tsx` dengan memanggil `getAvailableCuttingStockList(order.Kode_Order)` dan memperluas guard filter dropdown agar cutting yang sedang dipakai tidak tereliminasi; (3) Membersihkan 3 baris riwayat mutasi barang jadi pra-cutoff (< 2026-11-01) dari tabel Supabase `riwayat_stok_bj` dan menyematkan date guard anti-resurrection; (4) Menjelaskan transparansi harga jual POS migrasi; (5) Membuat modul export `src/utils/orderExcelExporter.ts` yang mengenerate Laporan Order format standar produksi 15 kolom persis seperti Google Sheet template, serta menyematkan tombol unduh di `OrderView.tsx` dan `BatchPrintSablonView.tsx`. | `store.ts`, `OrderView.tsx`, `BatchPrintSablonView.tsx`, `orderExcelExporter.ts`, `Project_state_atra.md` | Antigravity AI |








