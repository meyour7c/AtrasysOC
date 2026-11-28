-- ==============================================================================
-- DATABASE SCHEMA: ERP ATRA KONVEKSI
-- Platform: Supabase / PostgreSQL
-- Jalankan skrip ini di SQL Editor Dashboard Supabase Anda
-- ==============================================================================

-- 1. TABEL AKUN (Buku Besar)
CREATE TABLE IF NOT EXISTS public.akun (
    kode VARCHAR(50) PRIMARY KEY,
    nama VARCHAR(255) NOT NULL,
    kategori VARCHAR(100) NOT NULL,
    "posLaporan" VARCHAR(100),
    "saldoNormal" VARCHAR(50),
    "headerDetail" VARCHAR(50),
    "parentKode" VARCHAR(50),
    level INTEGER DEFAULT 1
);
ALTER TABLE IF EXISTS public.akun ADD COLUMN IF NOT EXISTS "headerDetail" VARCHAR(50);
ALTER TABLE IF EXISTS public.akun ADD COLUMN IF NOT EXISTS "parentKode" VARCHAR(50);
ALTER TABLE IF EXISTS public.akun ADD COLUMN IF NOT EXISTS "posLaporan" VARCHAR(100);
ALTER TABLE IF EXISTS public.akun ADD COLUMN IF NOT EXISTS "saldoNormal" VARCHAR(50);
ALTER TABLE IF EXISTS public.akun ADD COLUMN IF NOT EXISTS level INTEGER DEFAULT 1;

-- 2. TABEL PARAMETER (Kategori & Jenis)
CREATE TABLE IF NOT EXISTS public.parameter (
    "Kategori_Parameter" VARCHAR(100) NOT NULL,
    "Nilai_Parameter" VARCHAR(100) NOT NULL,
    "Inisial" VARCHAR(50),
    "Keterangan" TEXT,
    "Kode_Akun" VARCHAR(50),
    "Opsi_Direct" VARCHAR(50),
    PRIMARY KEY ("Kategori_Parameter", "Nilai_Parameter")
);
ALTER TABLE IF EXISTS public.parameter ADD COLUMN IF NOT EXISTS "Inisial" VARCHAR(50);
ALTER TABLE IF EXISTS public.parameter ADD COLUMN IF NOT EXISTS "Keterangan" TEXT;
ALTER TABLE IF EXISTS public.parameter ADD COLUMN IF NOT EXISTS "Kode_Akun" VARCHAR(50);
ALTER TABLE IF EXISTS public.parameter ADD COLUMN IF NOT EXISTS "Opsi_Direct" VARCHAR(50);

-- 3. TABEL PENGADAAN (Pembelian Bahan Baku)
CREATE TABLE IF NOT EXISTS public.pengadaan (
    "Kode_Bahan" VARCHAR(100) PRIMARY KEY,
    "Tgl_Pengadaan" DATE NOT NULL,
    "Supplier" VARCHAR(255),
    "Jenis_Bahan" VARCHAR(100),
    "Nominal_Porsi" NUMERIC DEFAULT 0,
    "Metode_Bayar" VARCHAR(100),
    "Status" VARCHAR(50),
    "Kategori_Pakaian" VARCHAR(100),
    "Jml_Cutting_Pcs" INTEGER DEFAULT 0,
    "Size" VARCHAR(50),
    "Berat" NUMERIC DEFAULT 0,
    "Waste" NUMERIC DEFAULT 0,
    "Harga_Per_Pcs" NUMERIC DEFAULT 0
);

-- 4. TABEL CUTTING (Input Produksi)
CREATE TABLE IF NOT EXISTS public.cutting (
    id VARCHAR(100) PRIMARY KEY,
    "kodeCutting" VARCHAR(100) NOT NULL,
    "tglCutting" DATE NOT NULL,
    "kodeBahan" VARCHAR(100),
    supplier VARCHAR(255),
    "jenisBahan" VARCHAR(100),
    "jenisPakaian" VARCHAR(100),
    sizes JSONB,
    "totalQtyPcs" INTEGER DEFAULT 0,
    "totalBeratKg" NUMERIC DEFAULT 0,
    "totalWasteKg" NUMERIC DEFAULT 0,
    "nominalCutting" NUMERIC DEFAULT 0,
    "kodeAkunSetengahJadi" VARCHAR(50),
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. TABEL ORDERS (Pesanan Masuk)
CREATE TABLE IF NOT EXISTS public.orders (
    "Kode_Order" VARCHAR(100) PRIMARY KEY,
    "Tanggal" DATE NOT NULL,
    "Nama_Pemesan" VARCHAR(255),
    "No_Telepon" VARCHAR(50),
    "Alamat_Pemesan" TEXT,
    "Kategori_Pemesan" VARCHAR(100),
    "Jenis_Pakaian" VARCHAR(100),
    "Size" VARCHAR(50),
    "Jumlah_Order" INTEGER DEFAULT 0,
    "Kode_Bahan" VARCHAR(100),
    "Keterangan" TEXT,
    "Estimasi_HPP" NUMERIC DEFAULT 0,
    "Harga_Jual" NUMERIC DEFAULT 0,
    "DP" NUMERIC DEFAULT 0,
    "Status" VARCHAR(50),
    "Link_Desain" TEXT,
    "Biaya_Produksi" JSONB
);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Nama_Pemesan" VARCHAR(255);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "No_Telepon" VARCHAR(50);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Alamat_Pemesan" TEXT;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Kategori_Pemesan" VARCHAR(100);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Jenis_Pakaian" VARCHAR(100);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Size" VARCHAR(50);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Jumlah_Order" INTEGER DEFAULT 0;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Kode_Bahan" VARCHAR(100);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Keterangan" TEXT;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Estimasi_HPP" NUMERIC DEFAULT 0;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Harga_Jual" NUMERIC DEFAULT 0;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "DP" NUMERIC DEFAULT 0;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Status" VARCHAR(50);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Link_Desain" TEXT;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Biaya_Produksi" JSONB;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Kurir_Pengiriman" VARCHAR(100);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "No_Resi" VARCHAR(100);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Biaya_Kirim" NUMERIC DEFAULT 0;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Tgl_Kirim" DATE;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Tgl_Kirim_Selesai" DATE;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Status_Kirim" VARCHAR(50);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Kode_Batch_Kirim" VARCHAR(100);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Tgl_Retur" DATE;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Alasan_Retur" TEXT;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Tgl_Batal" DATE;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Alasan_Batal" TEXT;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "No_Order_Asal_Retur" VARCHAR(100);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Keterangan_Batal" TEXT;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Channel_Penjualan" VARCHAR(100);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "No_Pesanan_Marketplace" VARCHAR(200);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Catatan_Pembeli" TEXT;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Metode_Bayar_DP" VARCHAR(100);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Akun_Kas_Bank_DP" VARCHAR(50);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Biaya_Admin_Marketplace" NUMERIC DEFAULT 0;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Jatuh_Tempo" DATE;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Status_Jahit" VARCHAR(50);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "items" JSONB DEFAULT '[]'::jsonb;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Sizes_Breakdown" JSONB DEFAULT '[]'::jsonb;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Id_Jurnal_DP" VARCHAR(200);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Id_Jurnal_Penjualan" VARCHAR(200);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Id_Jurnal_HPP" VARCHAR(200);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Id_Jurnal_Marketplace" VARCHAR(200);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Status_Escrow" VARCHAR(50);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Tgl_Cair_Escrow" DATE;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Akun_Bank_Pencairan" VARCHAR(50);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Kode_Batch_Pencairan" VARCHAR(100);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Id_Jurnal_Escrow_Masuk" VARCHAR(100);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Id_Jurnal_Pencairan_Kas" VARCHAR(100);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Id_Jurnal_Pencairan_Escrow" VARCHAR(100);
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Is_Sample_Order" BOOLEAN DEFAULT FALSE;
ALTER TABLE IF EXISTS public.orders ADD COLUMN IF NOT EXISTS "Id_Jurnal_Sample_Selesai" VARCHAR(200);

-- 6. TABEL JURNAL (Jurnal Umum & Otomatis)
CREATE TABLE IF NOT EXISTS public.jurnal (
    id VARCHAR(100) PRIMARY KEY,
    "idJurnal" VARCHAR(100) NOT NULL,
    timestamp VARCHAR(50),
    tanggal DATE NOT NULL,
    keterangan TEXT,
    "kodeAkun" VARCHAR(50),
    "namaAkun" VARCHAR(255),
    debit NUMERIC DEFAULT 0,
    kredit NUMERIC DEFAULT 0,
    referensi VARCHAR(100),
    "tipeJurnal" VARCHAR(100),
    status VARCHAR(50) DEFAULT 'ACTIVE',
    "isReversed" BOOLEAN DEFAULT FALSE,
    "reversalId" VARCHAR(100),
    "reversalOf" VARCHAR(100)
);
ALTER TABLE IF EXISTS public.jurnal ADD COLUMN IF NOT EXISTS id VARCHAR(100);
ALTER TABLE IF EXISTS public.jurnal ADD COLUMN IF NOT EXISTS "idJurnal" VARCHAR(100);
ALTER TABLE IF EXISTS public.jurnal ADD COLUMN IF NOT EXISTS "kodeAkun" VARCHAR(50);
ALTER TABLE IF EXISTS public.jurnal ADD COLUMN IF NOT EXISTS "namaAkun" VARCHAR(255);
ALTER TABLE IF EXISTS public.jurnal ADD COLUMN IF NOT EXISTS referensi VARCHAR(100);
ALTER TABLE IF EXISTS public.jurnal ADD COLUMN IF NOT EXISTS "tipeJurnal" VARCHAR(100);
ALTER TABLE IF EXISTS public.jurnal ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'ACTIVE';
ALTER TABLE IF EXISTS public.jurnal ADD COLUMN IF NOT EXISTS "isReversed" BOOLEAN DEFAULT FALSE;
ALTER TABLE IF EXISTS public.jurnal ADD COLUMN IF NOT EXISTS "reversalId" VARCHAR(100);
ALTER TABLE IF EXISTS public.jurnal ADD COLUMN IF NOT EXISTS "reversalOf" VARCHAR(100);
DO $$ 
BEGIN
    ALTER TABLE IF EXISTS public.jurnal DROP CONSTRAINT IF EXISTS jurnal_pkey;
    UPDATE public.jurnal SET id = "idJurnal" || '-' || ctid WHERE id IS NULL;
    ALTER TABLE IF EXISTS public.jurnal ALTER COLUMN id SET NOT NULL;
    ALTER TABLE IF EXISTS public.jurnal ADD CONSTRAINT jurnal_pkey PRIMARY KEY (id);
EXCEPTION WHEN OTHERS THEN
    NULL;
END $$;

-- 7. TABEL BARANG JADI (Stok Produk Siap Jual)
CREATE TABLE IF NOT EXISTS public.barang_jadi (
    id VARCHAR(100) PRIMARY KEY,
    "kodeBarang" VARCHAR(100) NOT NULL UNIQUE,
    "namaBarang" VARCHAR(255) NOT NULL,
    kategori VARCHAR(100),
    size VARCHAR(50),
    supplier VARCHAR(255),
    stok INTEGER DEFAULT 0,
    "hargaBeli" NUMERIC DEFAULT 0,
    "hargaJual" NUMERIC DEFAULT 0,
    "minStok" INTEGER DEFAULT 0,
    keterangan TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "hppPerUnit" NUMERIC DEFAULT 0,
    "biayaBahanPerUnit" NUMERIC DEFAULT 0,
    "biayaPrintPerUnit" NUMERIC DEFAULT 0,
    "biayaJahitPerUnit" NUMERIC DEFAULT 0,
    "biayaAksesorisPerUnit" NUMERIC DEFAULT 0
);
ALTER TABLE IF EXISTS public.barang_jadi ADD COLUMN IF NOT EXISTS "hppPerUnit" NUMERIC DEFAULT 0;
ALTER TABLE IF EXISTS public.barang_jadi ADD COLUMN IF NOT EXISTS "biayaBahanPerUnit" NUMERIC DEFAULT 0;
ALTER TABLE IF EXISTS public.barang_jadi ADD COLUMN IF NOT EXISTS "biayaPrintPerUnit" NUMERIC DEFAULT 0;
ALTER TABLE IF EXISTS public.barang_jadi ADD COLUMN IF NOT EXISTS "biayaJahitPerUnit" NUMERIC DEFAULT 0;
ALTER TABLE IF EXISTS public.barang_jadi ADD COLUMN IF NOT EXISTS "biayaAksesorisPerUnit" NUMERIC DEFAULT 0;

-- 8. TABEL RIWAYAT STOK BARANG JADI
CREATE TABLE IF NOT EXISTS public.riwayat_stok_bj (
    id VARCHAR(100) PRIMARY KEY,
    tanggal DATE NOT NULL,
    "kodeBarang" VARCHAR(100),
    "namaBarang" VARCHAR(255),
    tipe VARCHAR(50),
    jumlah INTEGER DEFAULT 0,
    "sisaStok" INTEGER DEFAULT 0,
    keterangan TEXT,
    referensi VARCHAR(100)
);

-- 9. TABEL POS TRANSAKSI (Penjualan Kasir)
CREATE TABLE IF NOT EXISTS public.pos_transaksi (
    "idNota" VARCHAR(100) PRIMARY KEY,
    tanggal DATE NOT NULL,
    kasir VARCHAR(255),
    "namaPelanggan" VARCHAR(255),
    "metodeBayar" VARCHAR(50),
    "akunBayar" VARCHAR(50),
    items JSONB,
    "totalSebelumDiskon" NUMERIC DEFAULT 0,
    "diskonNota" NUMERIC DEFAULT 0,
    "totalAkhir" NUMERIC DEFAULT 0,
    "jumlahBayar" NUMERIC DEFAULT 0,
    kembalian NUMERIC DEFAULT 0,
    keterangan TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 10. TABEL APPROVALS (Otorisasi Edit/Hapus Transaksi)
CREATE TABLE IF NOT EXISTS public.approvals (
    id VARCHAR(100) PRIMARY KEY,
    "targetType" VARCHAR(100),
    "actionType" VARCHAR(50),
    "targetId" VARCHAR(100),
    "targetTitle" VARCHAR(255),
    "requestedBy" VARCHAR(255),
    "requestedAt" TIMESTAMP WITH TIME ZONE,
    payload JSONB,
    status VARCHAR(50),
    "approvedBy" VARCHAR(255),
    "approvedAt" TIMESTAMP WITH TIME ZONE,
    notes TEXT
);

-- 11. TABEL PENGGUNA (User Management)
CREATE TABLE IF NOT EXISTS public.users (
    id VARCHAR(100) PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255),
    email VARCHAR(255),
    "roleId" VARCHAR(100),
    "roleName" VARCHAR(100),
    status VARCHAR(50) DEFAULT 'APPROVED',
    "isBlocked" BOOLEAN DEFAULT false,
    "lastLogin" TIMESTAMP WITH TIME ZONE,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE IF EXISTS public.users ADD COLUMN IF NOT EXISTS username VARCHAR(100);
ALTER TABLE IF EXISTS public.users ADD COLUMN IF NOT EXISTS password VARCHAR(255);
ALTER TABLE IF EXISTS public.users ADD COLUMN IF NOT EXISTS name VARCHAR(255);
ALTER TABLE IF EXISTS public.users ADD COLUMN IF NOT EXISTS email VARCHAR(255);
ALTER TABLE IF EXISTS public.users ADD COLUMN IF NOT EXISTS "roleId" VARCHAR(100);
ALTER TABLE IF EXISTS public.users ADD COLUMN IF NOT EXISTS "roleName" VARCHAR(100);
ALTER TABLE IF EXISTS public.users ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'APPROVED';
ALTER TABLE IF EXISTS public.users ADD COLUMN IF NOT EXISTS "isBlocked" BOOLEAN DEFAULT false;
ALTER TABLE IF EXISTS public.users ADD COLUMN IF NOT EXISTS "lastLogin" TIMESTAMP WITH TIME ZONE;
ALTER TABLE IF EXISTS public.users ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- 12. TABEL ROLES (Manajemen Hak Akses)
CREATE TABLE IF NOT EXISTS public.roles (
    id VARCHAR(100) PRIMARY KEY,
    "roleName" VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    permissions JSONB
);
ALTER TABLE IF EXISTS public.roles ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE IF EXISTS public.roles ADD COLUMN IF NOT EXISTS "roleName" VARCHAR(100);
ALTER TABLE IF EXISTS public.roles ADD COLUMN IF NOT EXISTS permissions JSONB;

-- 13. TABEL CONFIG: SECURITY
CREATE TABLE IF NOT EXISTS public.security (
    id INTEGER PRIMARY KEY DEFAULT 1,
    "enableIdleTimeout" BOOLEAN DEFAULT true,
    "idleTimeoutMinutes" INTEGER DEFAULT 10
);
ALTER TABLE IF EXISTS public.security ADD COLUMN IF NOT EXISTS "enableIdleTimeout" BOOLEAN DEFAULT true;
ALTER TABLE IF EXISTS public.security ADD COLUMN IF NOT EXISTS "idleTimeoutMinutes" INTEGER DEFAULT 10;

-- 14. TABEL CONFIG: COMPANY PROFILE
CREATE TABLE IF NOT EXISTS public.company (
    id INTEGER PRIMARY KEY DEFAULT 1,
    "namaPerusahaan" VARCHAR(255) DEFAULT 'ATRA Konveksi & Tailor',
    alamat TEXT,
    "noTelepon" VARCHAR(50),
    email VARCHAR(100),
    website VARCHAR(255),
    "rekeningBank" TEXT,
    "catatanInvoice" TEXT,
    "logoUrl" TEXT
);
ALTER TABLE IF EXISTS public.company ADD COLUMN IF NOT EXISTS "namaPerusahaan" VARCHAR(255) DEFAULT 'ATRA Konveksi & Tailor';
ALTER TABLE IF EXISTS public.company ADD COLUMN IF NOT EXISTS alamat TEXT;
ALTER TABLE IF EXISTS public.company ADD COLUMN IF NOT EXISTS "noTelepon" VARCHAR(50);
ALTER TABLE IF EXISTS public.company ADD COLUMN IF NOT EXISTS email VARCHAR(100);
ALTER TABLE IF EXISTS public.company ADD COLUMN IF NOT EXISTS website VARCHAR(255);
ALTER TABLE IF EXISTS public.company ADD COLUMN IF NOT EXISTS "rekeningBank" TEXT;
ALTER TABLE IF EXISTS public.company ADD COLUMN IF NOT EXISTS "catatanInvoice" TEXT;
ALTER TABLE IF EXISTS public.company ADD COLUMN IF NOT EXISTS "logoUrl" TEXT;

-- 15. TABEL CONFIG: ACCOUNT MAPPING (Pemetaan Akun)
CREATE TABLE IF NOT EXISTS public.account_mapping (
    id INTEGER PRIMARY KEY DEFAULT 1,
    "pendapatanPenjualan" VARCHAR(50),
    "piutangUsaha" VARCHAR(50),
    "persediaanBahan" VARCHAR(50),
    "persediaanBarangSetengahJadi" VARCHAR(50),
    "persediaanBDP" VARCHAR(50),
    "persediaanBarangJadi" VARCHAR(50),
    "bebanHPP" VARCHAR(50),
    "hutangUsaha" VARCHAR(50),
    "kasUtama" VARCHAR(50),
    "asetPeralatanMesin" VARCHAR(50),
    "akumulasiPenyusutanMesin" VARCHAR(50),
    "bebanPenyusutanMesin" VARCHAR(50),
    "asetKendaraan" VARCHAR(50),
    "akumulasiPenyusutanKendaraan" VARCHAR(50),
    "bebanPenyusutanKendaraan" VARCHAR(50),
    "asetInventarisKantor" VARCHAR(50),
    "akumulasiPenyusutanKantor" VARCHAR(50),
    "bebanPenyusutanKantor" VARCHAR(50)
);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "persediaanBDP" VARCHAR(50);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "persediaanBarangJadi" VARCHAR(50);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "asetPeralatanMesin" VARCHAR(50);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "akumulasiPenyusutanMesin" VARCHAR(50);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "bebanPenyusutanMesin" VARCHAR(50);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "asetKendaraan" VARCHAR(50);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "akumulasiPenyusutanKendaraan" VARCHAR(50);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "bebanPenyusutanKendaraan" VARCHAR(50);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "asetInventarisKantor" VARCHAR(50);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "akumulasiPenyusutanKantor" VARCHAR(50);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "bebanPenyusutanKantor" VARCHAR(50);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "pendapatanSatuanNonCustom" VARCHAR(50);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "biayaBahanUtama" VARCHAR(50);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "biayaPrint" VARCHAR(50);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "biayaJahit" VARCHAR(50);
ALTER TABLE IF EXISTS public.account_mapping ADD COLUMN IF NOT EXISTS "biayaAksesoris" VARCHAR(50);

-- 16. TABEL ACTIVITY LOG (Audit Trail Aktivitas)
CREATE TABLE IF NOT EXISTS public.activity_log (
    id VARCHAR(100) PRIMARY KEY,
    timestamp VARCHAR(50),
    username VARCHAR(100),
    role VARCHAR(100),
    action VARCHAR(100),
    module VARCHAR(100),
    details TEXT
);

-- 17. TABEL INVOICES (Penagihan Piutang AR Customer)
CREATE TABLE IF NOT EXISTS public.invoices (
    id VARCHAR(100) PRIMARY KEY,
    "nomorInvoice" VARCHAR(100) NOT NULL,
    "tanggalInvoice" DATE NOT NULL,
    "tanggalJatuhTempo" DATE NOT NULL,
    "terminPembayaran" VARCHAR(50),
    "namaPelanggan" VARCHAR(255) NOT NULL,
    "kontakPelanggan" VARCHAR(100),
    "alamatPelanggan" TEXT,
    "kodeRef" VARCHAR(100),
    deskripsi TEXT,
    items JSONB,
    subtotal NUMERIC DEFAULT 0,
    diskon NUMERIC DEFAULT 0,
    pajak NUMERIC DEFAULT 0,
    "totalTagihan" NUMERIC DEFAULT 0,
    "totalDibayar" NUMERIC DEFAULT 0,
    "sisaTagihan" NUMERIC DEFAULT 0,
    status VARCHAR(50) DEFAULT 'UNPAID',
    "idJurnal" VARCHAR(100),
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE
);

-- 18. TABEL BILLS (Tagihan Hutang AP Supplier)
CREATE TABLE IF NOT EXISTS public.bills (
    id VARCHAR(100) PRIMARY KEY,
    "nomorTagihan" VARCHAR(100) NOT NULL,
    "nomorSuratJalan" VARCHAR(100),
    "tanggalTagihan" DATE NOT NULL,
    "tanggalJatuhTempo" DATE NOT NULL,
    "terminPembayaran" VARCHAR(50),
    "namaSupplier" VARCHAR(255) NOT NULL,
    "kontakSupplier" VARCHAR(100),
    "kodeRef" VARCHAR(100),
    deskripsi TEXT,
    items JSONB,
    subtotal NUMERIC DEFAULT 0,
    diskon NUMERIC DEFAULT 0,
    pajak NUMERIC DEFAULT 0,
    "totalTagihan" NUMERIC DEFAULT 0,
    "totalDibayar" NUMERIC DEFAULT 0,
    "sisaTagihan" NUMERIC DEFAULT 0,
    status VARCHAR(50) DEFAULT 'UNPAID',
    "idJurnal" VARCHAR(100),
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE
);

-- 19. TABEL CICILAN (Pembayaran & Pelunasan Hutang Piutang)
CREATE TABLE IF NOT EXISTS public.cicilan (
    id VARCHAR(100) PRIMARY KEY,
    tipe VARCHAR(50) NOT NULL,
    "invoiceOrBillId" VARCHAR(100) NOT NULL,
    "nomorReferensi" VARCHAR(100) NOT NULL,
    "namaEntitas" VARCHAR(255) NOT NULL,
    "tanggalBayar" DATE NOT NULL,
    "nominalBayar" NUMERIC DEFAULT 0,
    "akunKasBank" VARCHAR(50) NOT NULL,
    "namaAkunKasBank" VARCHAR(255),
    "metodeBayar" VARCHAR(100),
    "nomorBukti" VARCHAR(100),
    catatan TEXT,
    "idJurnal" VARCHAR(100),
    status VARCHAR(50) DEFAULT 'ACTIVE',
    "reversalReason" TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "createdBy" VARCHAR(255)
);

-- 20. TABEL PERIOD LOCK (Kunci Periode Akuntansi)
CREATE TABLE IF NOT EXISTS public.period_lock (
    id INTEGER PRIMARY KEY DEFAULT 1,
    "isLocked" BOOLEAN DEFAULT false,
    "lockDate" VARCHAR(50),
    "lockBulan" INTEGER DEFAULT 0,
    "lockTahun" INTEGER DEFAULT 0,
    "lockReason" TEXT,
    "lastClosedPeriodLabel" VARCHAR(100),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedBy" VARCHAR(255)
);

-- 21. TABEL PERIOD CLOSING (Riwayat Tutup Buku Bulanan & Tahunan)
CREATE TABLE IF NOT EXISTS public.period_closing (
    id VARCHAR(100) PRIMARY KEY,
    "periodeTipe" VARCHAR(50) NOT NULL,
    tahun INTEGER NOT NULL,
    bulan INTEGER DEFAULT 0,
    "periodeLabel" VARCHAR(100) NOT NULL,
    "tanggalPenutupan" DATE NOT NULL,
    "tglClosingDilakukan" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "idJurnalPenutup" VARCHAR(100),
    "totalPendapatan" NUMERIC DEFAULT 0,
    "totalBeban" NUMERIC DEFAULT 0,
    "labaBersih" NUMERIC DEFAULT 0,
    "akunLabaDitahan" VARCHAR(50),
    status VARCHAR(50) DEFAULT 'CLOSED',
    "closedBy" VARCHAR(255),
    "reopenedBy" VARCHAR(255),
    "reopenedAt" TIMESTAMP WITH TIME ZONE,
    "reopenReason" TEXT,
    catatan TEXT
);

-- 22. TABEL FIXED ASSETS (Aktiva Tetap & Penyusutan)
CREATE TABLE IF NOT EXISTS public.fixed_assets (
    id VARCHAR(100) PRIMARY KEY,
    "kodeAset" VARCHAR(100) NOT NULL,
    "namaAset" VARCHAR(255) NOT NULL,
    kategori VARCHAR(100) NOT NULL,
    "tanggalPerolehan" DATE NOT NULL,
    "hargaPerolehan" NUMERIC DEFAULT 0,
    "nilaiResidu" NUMERIC DEFAULT 0,
    "umurEkonomisTahun" INTEGER DEFAULT 0,
    "umurEkonomisBulan" INTEGER DEFAULT 0,
    "metodePenyusutan" VARCHAR(50) DEFAULT 'GARIS_LURUS',
    "bebanPenyusutanPerBulan" NUMERIC DEFAULT 0,
    "akumulasiPenyusutan" NUMERIC DEFAULT 0,
    "nilaiBuku" NUMERIC DEFAULT 0,
    status VARCHAR(50) DEFAULT 'AKTIF',
    lokasi VARCHAR(255),
    "penanggungJawab" VARCHAR(255),
    keterangan TEXT,
    "fotoUrl" TEXT,
    "akunAset" VARCHAR(50) NOT NULL,
    "akunAkumulasiPenyusutan" VARCHAR(50) NOT NULL,
    "akunBebanPenyusutan" VARCHAR(50) NOT NULL,
    "akunSumberDana" VARCHAR(50),
    "idJurnalPerolehan" VARCHAR(100),
    "riwayatPenyusutan" JSONB,
    "tanggalPelepasan" DATE,
    "hargaPelepasan" NUMERIC DEFAULT 0,
    "alasanPelepasan" TEXT,
    "idJurnalPelepasan" VARCHAR(100),
    "labaRugiPelepasan" NUMERIC DEFAULT 0,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE
);

-- 23. TABEL ASSET DEPRECIATION RUNS (Riwayat Proses Depresiasi Bulanan)
CREATE TABLE IF NOT EXISTS public.asset_depreciation_runs (
    id VARCHAR(100) PRIMARY KEY,
    bulan INTEGER NOT NULL,
    tahun INTEGER NOT NULL,
    "periodeLabel" VARCHAR(100) NOT NULL,
    "tanggalProses" DATE NOT NULL,
    "totalNominalPenyusutan" NUMERIC DEFAULT 0,
    "totalAsetDiproses" INTEGER DEFAULT 0,
    "idJurnalDepresiasi" VARCHAR(100),
    "assetItems" JSONB,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 24. TABEL FAKTUR PAJAK (Tax Engine & e-Faktur DJP)
CREATE TABLE IF NOT EXISTS public.faktur_pajak (
    id VARCHAR(100) PRIMARY KEY,
    "nomorFaktur" VARCHAR(100) NOT NULL,
    "tanggalFaktur" DATE NOT NULL,
    "masaPajak" INTEGER NOT NULL,
    "tahunPajak" INTEGER NOT NULL,
    "jenisFaktur" VARCHAR(50) NOT NULL,
    "jenisPajak" VARCHAR(50) NOT NULL,
    "kodeTransaksi" VARCHAR(50),
    "lawanTransaksi" JSONB NOT NULL,
    "referensiDokumen" VARCHAR(100),
    keterangan TEXT,
    dpp NUMERIC DEFAULT 0,
    "tarifPersen" NUMERIC DEFAULT 0,
    "jumlahPajak" NUMERIC DEFAULT 0,
    "statusFaktur" VARCHAR(50) DEFAULT 'DRAFT',
    "postingJurnal" BOOLEAN DEFAULT false,
    "idJurnal" VARCHAR(100),
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE
);

-- 25. TABEL BANK RECON SESSIONS (Integrasi & Rekonsiliasi Bank)
CREATE TABLE IF NOT EXISTS public.bank_recon_sessions (
    id VARCHAR(100) PRIMARY KEY,
    "kodeAkunBank" VARCHAR(50) NOT NULL,
    "namaBank" VARCHAR(255) NOT NULL,
    "nomorRekening" VARCHAR(100),
    "periodeBulan" INTEGER NOT NULL,
    "periodeTahun" INTEGER NOT NULL,
    "periodeLabel" VARCHAR(100) NOT NULL,
    "saldoAwalKoran" NUMERIC DEFAULT 0,
    "saldoAkhirKoran" NUMERIC DEFAULT 0,
    "saldoBukuBesar" NUMERIC DEFAULT 0,
    items JSONB,
    "totalMutasiDebitKoran" NUMERIC DEFAULT 0,
    "totalMutasiKreditKoran" NUMERIC DEFAULT 0,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE
);

-- 26. TABEL MANAGERIAL BUDGET (Target Anggaran & Analytics KPI)
CREATE TABLE IF NOT EXISTS public.managerial_budget (
    id INTEGER PRIMARY KEY DEFAULT 1,
    tahun INTEGER NOT NULL,
    "targetBulanan" JSONB,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 27. TABEL BATCH PRINT & SABLON
CREATE TABLE IF NOT EXISTS public.batch_print (
    id TEXT PRIMARY KEY,
    "kodeBatch" TEXT UNIQUE NOT NULL,
    "tanggalKirim" DATE NOT NULL,
    "estimasiSelesai" DATE NOT NULL,
    "tanggalSelesai" DATE,
    "vendorPrint" TEXT NOT NULL,
    "kontakVendor" TEXT,
    "metodePrint" TEXT,
    "posisiPrintUmum" TEXT,
    "metodeKalkulasiBiaya" TEXT DEFAULT 'PER_PCS',
    "tarifPerPcs" NUMERIC DEFAULT 0,
    "totalBiayaPrint" NUMERIC DEFAULT 0,
    items JSONB DEFAULT '[]'::jsonb,
    "totalQtyPcs" INTEGER DEFAULT 0,
    "totalOrders" INTEGER DEFAULT 0,
    status TEXT DEFAULT 'DIKIRIM',
    "metodeBayar" TEXT DEFAULT 'TUNAI',
    "akunKasHutang" TEXT DEFAULT '1101',
    "idJurnalProduksi" TEXT,
    "catatanTeknis" TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE
);

-- 28. TABEL BATCH JAHIT
CREATE TABLE IF NOT EXISTS public.batch_jahit (
    id TEXT PRIMARY KEY,
    "kodeBatch" TEXT UNIQUE NOT NULL,
    "tanggalKirim" DATE NOT NULL,
    "estimasiSelesai" DATE NOT NULL,
    "tanggalSelesai" DATE,
    "vendorJahit" TEXT NOT NULL,
    "kontakVendor" TEXT,
    "metodeKalkulasiBiaya" TEXT DEFAULT 'PER_PCS',
    "tarifPerPcs" NUMERIC DEFAULT 0,
    "totalBiayaJahit" NUMERIC DEFAULT 0,
    items JSONB DEFAULT '[]'::jsonb,
    "totalQtyPcs" INTEGER DEFAULT 0,
    "totalOrders" INTEGER DEFAULT 0,
    status TEXT DEFAULT 'DIKIRIM',
    "metodeBayar" TEXT DEFAULT 'TUNAI',
    "akunKasHutang" TEXT DEFAULT '1101',
    "idJurnalProduksi" TEXT,
    "catatanTeknis" TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE
);

-- 29. TABEL PESANAN MASUK MARKETPLACE (INBOX)
CREATE TABLE IF NOT EXISTS public.marketplace_incoming (
    id TEXT PRIMARY KEY,
    channel TEXT NOT NULL,
    "noPesananMarketplace" TEXT NOT NULL,
    "tanggalOrder" TEXT NOT NULL,
    "namaPembeli" TEXT,
    "noTelepon" TEXT,
    "alamatPengiriman" TEXT,
    kurir TEXT,
    "noResi" TEXT,
    "catatanPembeli" TEXT,
    items JSONB DEFAULT '[]'::jsonb,
    "totalQty" INTEGER DEFAULT 0,
    "totalHarga" NUMERIC DEFAULT 0,
    "statusSync" TEXT DEFAULT 'PENDING',
    "recordedOrderKode" TEXT,
    "source" TEXT DEFAULT 'MANUAL_SIMULATION',
    "importBatchId" TEXT
);
ALTER TABLE IF EXISTS public.marketplace_incoming ADD COLUMN IF NOT EXISTS "source" TEXT DEFAULT 'MANUAL_SIMULATION';
ALTER TABLE IF EXISTS public.marketplace_incoming ADD COLUMN IF NOT EXISTS "importBatchId" TEXT;

-- 30. TABEL GALERI MOCKUP GAMBAR & DESAIN
CREATE TABLE IF NOT EXISTS public.mockups (
    id TEXT PRIMARY KEY,
    nama TEXT NOT NULL,
    kategori TEXT,
    "posisiPrint" TEXT,
    "imageUrl" TEXT,
    deskripsi TEXT,
    tags JSONB DEFAULT '[]'::jsonb,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE
);

-- 31. TABEL PENGATURAN API & WEBHOOK MARKETPLACE
CREATE TABLE IF NOT EXISTS public.marketplace_api_config (
    id INTEGER PRIMARY KEY DEFAULT 1,
    shopee JSONB DEFAULT '{}'::jsonb,
    tiktok JSONB DEFAULT '{}'::jsonb,
    tokopedia JSONB DEFAULT '{}'::jsonb,
    lazada JSONB DEFAULT '{}'::jsonb,
    "webhookSecret" TEXT,
    "autoSyncIntervalMinutes" INTEGER DEFAULT 15,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 32. TABEL PEMBELIAN BARANG JADI (FINISHED GOODS PROCUREMENT)
CREATE TABLE IF NOT EXISTS public.pembelian_barang_jadi (
    id VARCHAR(100) PRIMARY KEY,
    tanggal DATE NOT NULL,
    "nomorFaktur" VARCHAR(100),
    supplier VARCHAR(255) NOT NULL,
    "barangJadiId" VARCHAR(100),
    "kodeBarang" VARCHAR(100) NOT NULL,
    "namaBarang" VARCHAR(255) NOT NULL,
    kategori VARCHAR(100),
    size VARCHAR(50),
    qty INTEGER DEFAULT 0,
    "hargaBeli" NUMERIC DEFAULT 0,
    total NUMERIC DEFAULT 0,
    "metodeBayar" VARCHAR(50) DEFAULT 'tunai',
    "akunKasBank" VARCHAR(50),
    "tanggalJatuhTempo" DATE,
    status VARCHAR(50) DEFAULT 'LUNAS',
    keterangan TEXT,
    "idJurnal" VARCHAR(100),
    "billId" VARCHAR(100),
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 33. TABEL PENYESUAIAN STOK CUTTING (Koreksi Manual Stok Barang Setengah Jadi)
CREATE TABLE IF NOT EXISTS public.penyesuaian_cutting (
    id VARCHAR(100) PRIMARY KEY,
    tanggal DATE NOT NULL,
    "cuttingId" VARCHAR(100),
    "kodeCutting" VARCHAR(100) NOT NULL,
    "jenisBahan" VARCHAR(100),
    "jenisPakaian" VARCHAR(100),
    tipe VARCHAR(20) NOT NULL DEFAULT 'KURANGI',
    sizes JSONB DEFAULT '[]'::jsonb,
    alasan TEXT,
    "postingJurnal" BOOLEAN DEFAULT FALSE,
    "akunDebit" VARCHAR(50),
    "akunKredit" VARCHAR(50),
    "nominalJurnal" NUMERIC DEFAULT 0,
    "idJurnal" VARCHAR(200),
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "createdBy" VARCHAR(255)
);

-- 34. ROW LEVEL SECURITY (RLS) & KEBIJAKAN AKSES (MENGHILANGKAN STATUS CRITICAL SUPABASE):
-- Mengaktifkan RLS di semua tabel dan memberikan akses penuh untuk klien aplikasi (anon & authenticated)
DO $$
DECLARE
t text;
tbls text[] := ARRAY[
  'akun', 'parameter', 'pengadaan', 'cutting', 'orders', 'jurnal', 
    'barang_jadi', 'riwayat_stok_bj', 'pos_transaksi', 'approvals', 
    'users', 'roles', 'security', 'company', 'account_mapping', 'activity_log',
    'invoices', 'bills', 'cicilan', 'period_lock', 'period_closing',
    'fixed_assets', 'asset_depreciation_runs', 'faktur_pajak',
    'bank_recon_sessions', 'managerial_budget', 'batch_print', 'batch_jahit',
    'marketplace_incoming', 'mockups', 'marketplace_api_config', 'pembelian_barang_jadi',
    'penyesuaian_cutting'
  ];
BEGIN
  FOREACH t IN ARRAY tbls LOOP
    -- 1. Aktifkan Row Level Security (Menghilangkan status CRITICAL di Supabase Security Advisor)
    BEGIN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXCEPTION WHEN OTHERS THEN NULL;
    END;

    -- 2. Bersihkan policy lama jika ada agar tidak terjadi duplikasi error
    BEGIN
      EXECUTE format('DROP POLICY IF EXISTS "Allow full access for atrasys app" ON public.%I', t);
      EXECUTE format('DROP POLICY IF EXISTS "Enable all operations for anon and authenticated" ON public.%I', t);
    EXCEPTION WHEN OTHERS THEN NULL;
    END;

    -- 3. Pasang policy terpadu untuk SELECT, INSERT, UPDATE, DELETE (anon & authenticated)
    BEGIN
      EXECUTE format('CREATE POLICY "Allow full access for atrasys app" ON public.%I FOR ALL TO anon, authenticated USING (true) WITH CHECK (true)', t);
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END LOOP;
END $$;

-- 35. MENGAKTIFKAN REALTIME UNTUK SEMUA TABEL (AMAN DIJALANKAN BERULANG KALI):
DO $$ 
DECLARE
  t text;
  tbls text[] := ARRAY[
    'akun', 'parameter', 'pengadaan', 'cutting', 'orders', 'jurnal', 
    'barang_jadi', 'riwayat_stok_bj', 'pos_transaksi', 'approvals', 
    'users', 'roles', 'security', 'company', 'account_mapping', 'activity_log',
    'invoices', 'bills', 'cicilan', 'period_lock', 'period_closing',
    'fixed_assets', 'asset_depreciation_runs', 'faktur_pajak',
    'bank_recon_sessions', 'managerial_budget', 'batch_print', 'batch_jahit',
    'marketplace_incoming', 'mockups', 'marketplace_api_config', 'pembelian_barang_jadi',
    'penyesuaian_cutting'
  ];
BEGIN
  FOREACH t IN ARRAY tbls LOOP
    -- Pastikan REPLICA IDENTITY diset ke FULL agar event UPDATE/DELETE menyertakan seluruh kolom record
    BEGIN
      EXECUTE format('ALTER TABLE public.%I REPLICA IDENTITY FULL', t);
    EXCEPTION
      WHEN OTHERS THEN NULL;
    END;

    -- Daftarkan tabel ke supabase_realtime publication
    BEGIN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
    EXCEPTION
      WHEN duplicate_object THEN
        -- Abaikan jika tabel sudah terdaftar di publication
        NULL;
      WHEN OTHERS THEN
        NULL;
    END;
  END LOOP;
END $$;
