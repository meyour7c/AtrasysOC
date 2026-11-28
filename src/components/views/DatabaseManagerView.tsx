import React, { useState, useEffect } from 'react';
import { Database, Download, Upload, CheckCircle2, Server, Save, Play, RefreshCw, AlertTriangle, Wifi, AlertCircle, Check, XCircle, Copy, CheckCheck, Loader2, RotateCcw } from 'lucide-react';
import { getDatabaseConfig, saveDatabaseConfig, DatabaseConfig } from '../../services/db-config';
import { STORAGE_KEYS, getDefaultValueForKey, sanitizePayloadForSupabase, pushAllToSupabase, pullAllFromActiveDatabase, SUPABASE_TABLE_CONFIG, syncStandardAccountsAndMapping } from '../../services/store';
import { resetSupabaseClient } from '../../lib/supabase';
import { saveOrderMockup } from '../../utils/imageStorage';

interface MigrationLogItem {
  table: string;
  count: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  message?: string;
}

interface DatabaseManagerViewProps {
  onNavigateToView?: (view: string) => void;
}

export const DatabaseManagerView: React.FC<DatabaseManagerViewProps> = ({ onNavigateToView }) => {
  const [config, setConfig] = useState<DatabaseConfig>({
    provider: 'firestore',
    supabaseUrl: '',
    supabaseAnonKey: ''
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [copiedSchema, setCopiedSchema] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [testResult, setTestResult] = useState<{ loading: boolean; success?: boolean; message?: string }>({ loading: false });
  const [migrationLogs, setMigrationLogs] = useState<MigrationLogItem[]>([]);
  const [migrationSummary, setMigrationSummary] = useState<{ total: number; success: number; failed: number } | null>(null);
  const [isNotConfigured, setIsNotConfigured] = useState(false);
  const [isSyncingCoa, setIsSyncingCoa] = useState(false);
  const [coaSyncResult, setCoaSyncResult] = useState<{ status: string; message: string; addedAccounts: string[] } | null>(null);

  const handleSyncStandardCoa = async () => {
    setIsSyncingCoa(true);
    try {
      const res = await syncStandardAccountsAndMapping();
      setCoaSyncResult({
        status: res.status,
        message: res.message,
        addedAccounts: res.addedAccounts
      });
      showNotification('success', res.message);
    } catch (err: any) {
      showNotification('error', `Gagal sinkronisasi akun: ${err?.message || String(err)}`);
    } finally {
      setIsSyncingCoa(false);
    }
  };
  
  useEffect(() => {
    getDatabaseConfig().then(c => {
      setConfig(c);
      if (c.provider === 'supabase' && (!c.supabaseUrl || !c.supabaseAnonKey)) {
        setIsNotConfigured(true);
      } else if (c.provider === 'firestore') {
        // Check if local_db_config exists at all
        const raw = localStorage.getItem('local_db_config');
        if (!raw) setIsNotConfigured(true);
      }
    });
  }, []);

  const showNotification = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(prev => prev?.message === message ? null : prev);
    }, 6000);
  };

  const handleTestSupabaseConnection = async () => {
    const url = config.supabaseUrl.trim();
    const key = config.supabaseAnonKey.trim();

    if (!url || !key) {
      setTestResult({
        loading: false,
        success: false,
        message: 'Harap masukkan Supabase URL dan Supabase Anon Key terlebih dahulu.'
      });
      return;
    }

    setTestResult({ loading: true });
    try {
      const { createClient } = await import('@supabase/supabase-js');
      const client = createClient(url, key);
      
      // Test query ke tabel akun
      const { data, error } = await client.from('akun').select('kode').limit(1);
      
      if (error) {
        if (error.code === '42P01' || error.message?.toLowerCase().includes('does not exist')) {
          setTestResult({
            loading: false,
            success: true,
            message: `✓ Terhubung ke project Supabase! (Catatan: Tabel 'akun' belum dibuat di Supabase. Silakan salin dan jalankan Skema SQL di bawah ini pada menu SQL Editor Supabase).`
          });
        } else if (error.message?.includes('JWT') || error.message?.includes('apikey') || error.code === 'PGRST301') {
          setTestResult({
            loading: false,
            success: false,
            message: `✗ Kunci API / URL tidak valid (${error.message}). Periksa kembali Supabase Anon Key & URL Anda.`
          });
        } else if (error.code === '42501' || error.message?.toLowerCase().includes('row-level security') || error.message?.toLowerCase().includes('permission denied')) {
          setTestResult({
            loading: false,
            success: false,
            message: `✗ Terhubung, namun terblokir RLS (Row Level Security): ${error.message}. Silakan jalankan Skema SQL di bawah untuk mengaktifkan Kebijakan Akses (RLS Policy).`
          });
        } else {
          setTestResult({
            loading: false,
            success: false,
            message: `✗ Respon Supabase: ${error.message} (Kode: ${error.code || '-'})`
          });
        }
      } else {
        setTestResult({
          loading: false,
          success: true,
          message: '✓ Koneksi ke Supabase BERHASIL & Siap Digunakan!'
        });
      }
    } catch (err: any) {
      setTestResult({
        loading: false,
        success: false,
        message: `✗ Gagal menghubungkan ke Supabase: ${err?.message || String(err)}`
      });
    }
  };

  const handleSaveConfig = async () => {
    setIsSaving(true);
    try {
      const { cleanupDatabaseSync, initFirestoreSync } = await import('../../services/store');
      await cleanupDatabaseSync();
      await saveDatabaseConfig(config);
      resetSupabaseClient();
      await initFirestoreSync(undefined, true);
      setIsNotConfigured(false);
      showNotification('success', 'Konfigurasi database berhasil disimpan & diterapkan!');

      // Jika Supabase terkonfigurasi, langsung tarik semua data dari cloud
      if (config.provider === 'supabase' && config.supabaseUrl && config.supabaseAnonKey) {
        setIsPulling(true);
        showNotification('info', 'Menarik semua data dari Supabase Cloud... harap tunggu.');
        try {
          const pullRes = await pullAllFromActiveDatabase();
          if (pullRes.success) {
            showNotification('success', `✓ Berhasil! ${pullRes.count} modul data ditarik dari Supabase. Semua data tersedia.`);
          } else if (pullRes.count > 0) {
            // Partial success — some tables skipped
            showNotification('info', `✓ ${pullRes.count} modul berhasil. ${pullRes.message}`);
            window.dispatchEvent(new Event('store_updated'));
          } else {
            showNotification('error', `Konfigurasi tersimpan, tapi gagal tarik data: ${pullRes.message}`);
          }
        } catch (pullErr: any) {
          showNotification('error', `Konfigurasi tersimpan. Pull data manual diperlukan: ${pullErr?.message}`);
        } finally {
          setIsPulling(false);
        }
      }
    } catch (e: any) {
      showNotification('error', `Gagal menyimpan konfigurasi: ${e?.message || String(e)}`);
    }
    setIsSaving(false);
  };

  const handlePullAllData = async () => {
    if (isPulling) return;
    setIsPulling(true);
    showNotification('info', 'Sedang menarik semua data dari Supabase Cloud...');
    try {
      const res = await pullAllFromActiveDatabase();
      if (res.success) {
        showNotification('success', `✓ Berhasil! ${res.count} modul ditarik dari Supabase. Data sudah tersinkronisasi.`);
        window.dispatchEvent(new Event('store_updated'));
      } else if (res.count > 0) {
        showNotification('info', `✓ ${res.count} modul berhasil. ${res.message}`);
        window.dispatchEvent(new Event('store_updated'));
      } else {
        showNotification('error', `Gagal tarik data: ${res.message}`);
      }
    } catch (e: any) {
      showNotification('error', `Error saat tarik data: ${e?.message || String(e)}`);
    } finally {
      setIsPulling(false);
    }
  };

  const sqlSchema = `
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
    "bebanPenyusutanKantor" VARCHAR(50),
    "pendapatanSatuanNonCustom" VARCHAR(50),
    "biayaBahanUtama" VARCHAR(50),
    "biayaPrint" VARCHAR(50),
    "biayaJahit" VARCHAR(50),
    "biayaAksesoris" VARCHAR(50)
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
`.trim();

  const handleBackup = async () => {
    setIsBackingUp(true);
    try {
      const currentConfig = await getDatabaseConfig();
      if (currentConfig.provider === 'supabase' && currentConfig.supabaseUrl) {
        try {
          showNotification('info', 'Menyiapkan cadangan lengkap dari Supabase Cloud...');
          await pullAllFromActiveDatabase();
        } catch (pullErr) {
          console.warn('Backup auto-pull warning:', pullErr);
        }
      }

      const fullState: Record<string, any> = {
        _metadata: {
          appName: 'ERP ATRA Konveksi & Tailor',
          exportedAt: new Date().toISOString(),
          provider: currentConfig.provider,
          version: '2.0'
        }
      };

      Object.values(STORAGE_KEYS).forEach(key => {
        const raw = localStorage.getItem(key);
        if (raw) {
          try {
            fullState[key] = JSON.parse(raw);
          } catch {
            fullState[key] = getDefaultValueForKey(key);
          }
        } else {
          fullState[key] = getDefaultValueForKey(key);
        }
      });
      
      const blob = new Blob([JSON.stringify(fullState, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup_erp_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showNotification('success', 'File cadangan JSON berhasil diunduh lengkap dengan seluruh data modul ERP!');
    } catch (e: any) {
      showNotification('error', `Gagal membuat file cadangan: ${e.message}`);
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const result = event.target?.result;
        if (typeof result !== 'string') return;
        
        const data = JSON.parse(result);
        if (!data || typeof data !== 'object') {
          throw new Error('Format file cadangan tidak valid (harus JSON objek).');
        }

        setIsMigrating(true);
        setMigrationSummary(null);

        const TABLE_MAP: Record<string, string> = {
          orders: STORAGE_KEYS.ORDER,
          order: STORAGE_KEYS.ORDER,
          akun: STORAGE_KEYS.AKUN,
          parameter: STORAGE_KEYS.PARAMETER,
          pengadaan: STORAGE_KEYS.PENGADAAN,
          cutting: STORAGE_KEYS.CUTTING,
          jurnal: STORAGE_KEYS.JURNAL,
          users: STORAGE_KEYS.USERS,
          roles: STORAGE_KEYS.ROLES,
          approvals: STORAGE_KEYS.APPROVALS,
          security: STORAGE_KEYS.SECURITY,
          company: STORAGE_KEYS.COMPANY,
          account_mapping: STORAGE_KEYS.ACCOUNT_MAPPING,
          barang_jadi: STORAGE_KEYS.BARANG_JADI,
          pos_transaksi: STORAGE_KEYS.POS_TRANSAKSI,
          riwayat_stok_bj: STORAGE_KEYS.RIWAYAT_STOK_BJ,
          activity_log: STORAGE_KEYS.ACTIVITY_LOG,
          invoices: STORAGE_KEYS.INVOICES,
          bills: STORAGE_KEYS.BILLS,
          cicilan: STORAGE_KEYS.CICILAN,
          period_lock: STORAGE_KEYS.PERIOD_LOCK,
          period_closing: STORAGE_KEYS.PERIOD_CLOSING,
          fixed_assets: STORAGE_KEYS.FIXED_ASSETS,
          asset_depreciation_runs: STORAGE_KEYS.ASSET_DEPRECIATION_RUNS,
          faktur_pajak: STORAGE_KEYS.FAKTUR_PAJAK,
          bank_recon_sessions: STORAGE_KEYS.BANK_RECON_SESSIONS,
          managerial_budget: STORAGE_KEYS.MANAGERIAL_BUDGET,
          batch_print: STORAGE_KEYS.BATCH_PRINT,
          batch_jahit: STORAGE_KEYS.BATCH_JAHIT,
          marketplace_incoming: STORAGE_KEYS.MARKETPLACE_INCOMING,
          mockups: STORAGE_KEYS.MOCKUPS,
          marketplace_api_config: STORAGE_KEYS.MARKETPLACE_API_CONFIG
        };

        // 1. Simpan semua data yang ada di file backup ke localStorage
        let restoredKeysCount = 0;
        for (const [key, val] of Object.entries(data)) {
          if (key === '_metadata') continue;
          
          let targetKey: string | null = null;
          if (Object.values(STORAGE_KEYS).includes(key)) {
            targetKey = key;
          } else if (TABLE_MAP[key.toLowerCase()]) {
            targetKey = TABLE_MAP[key.toLowerCase()];
          }

          if (targetKey && val !== null && val !== undefined) {
            let cleanVal = val;
            if (typeof val === 'object' && !Array.isArray(val) && (val as any).items !== undefined) {
              cleanVal = (val as any).items;
            }
            localStorage.setItem(targetKey, JSON.stringify(cleanVal));
            restoredKeysCount++;

            // Jika ada order dengan base64 image, pulihkan ke IndexedDB
            if (targetKey === STORAGE_KEYS.ORDER && Array.isArray(cleanVal)) {
              for (const o of cleanVal) {
                if (o && o.Kode_Order && o.Link_Desain && o.Link_Desain.startsWith('data:image')) {
                  saveOrderMockup(o.Kode_Order, o.Link_Desain).catch(() => {});
                }
              }
            }
          }
        }

        if (restoredKeysCount === 0) {
          throw new Error('Tidak ada tabel data ERP yang ditemukan dalam file cadangan ini.');
        }

        // 2. Siapkan log migrasi di UI
        const keys = Object.values(STORAGE_KEYS);
        const initialLogs: MigrationLogItem[] = keys.map(k => {
          const raw = localStorage.getItem(k);
          let count = 0;
          if (raw) {
            try {
              const parsed = JSON.parse(raw);
              count = Array.isArray(parsed) ? parsed.length : 1;
            } catch {}
          }
          return {
            table: SUPABASE_TABLE_CONFIG[k]?.table || k,
            count,
            status: 'pending'
          };
        });
        setMigrationLogs(initialLogs);

        // 3. Sinkronkan ke database aktif
        const currentConfig = await getDatabaseConfig();
        if (currentConfig.provider === 'supabase' && currentConfig.supabaseUrl && currentConfig.supabaseAnonKey) {
          const { getSupabase } = await import('../../lib/supabase');
          const supabase = getSupabase();
          
          const result = await pushAllToSupabase(supabase, (item) => {
            setMigrationLogs(prev => prev.map(l => l.table === item.table ? {
              ...l,
              status: item.status,
              count: item.count > 0 ? item.count : l.count,
              message: item.message
            } : l));
          });

          setMigrationSummary({
            total: keys.length,
            success: keys.length - result.failedTables.length,
            failed: result.failedTables.length
          });

          if (result.success) {
            showNotification('success', `Cadangan berhasil dipulihkan! Total ${result.totalUploaded} baris data disinkronkan ke Supabase.`);
          } else {
            showNotification('error', `Cadangan dipulihkan ke lokal, namun tabel [${result.failedTables.join(', ')}] gagal diunggah ke Supabase. Periksa izin RLS dan skema tabel.`);
          }
        } else if (currentConfig.provider === 'firestore') {
          const { pushAllToFirestore } = await import('../../services/store');
          await pushAllToFirestore();
          showNotification('success', 'Cadangan berhasil dipulihkan dan disinkronkan ke Firestore!');
        } else {
          showNotification('success', 'Cadangan berhasil dipulihkan ke penyimpanan lokal!');
        }

        window.dispatchEvent(new Event('store_updated'));
      } catch (err: any) {
        console.error('Error saat restore backup:', err);
        showNotification('error', `Gagal memulihkan cadangan: ${err.message || String(err)}`);
      } finally {
        setIsMigrating(false);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleMigrasiKeSupabase = async () => {
    const url = config.supabaseUrl.trim();
    const key = config.supabaseAnonKey.trim();

    if (!url || !key) {
      showNotification('error', 'Harap isi Supabase URL dan Supabase Anon Key pada form di atas terlebih dahulu!');
      return;
    }

    setIsMigrating(true);
    setMigrationSummary(null);

    const keys = Object.values(STORAGE_KEYS);
    const initialLogs: MigrationLogItem[] = keys.map(k => {
      const raw = localStorage.getItem(k);
      let count = 0;
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          count = Array.isArray(parsed) ? parsed.length : 1;
        } catch {}
      }
      return {
        table: SUPABASE_TABLE_CONFIG[k]?.table || k,
        count,
        status: 'pending'
      };
    });
    setMigrationLogs(initialLogs);

    try {
      const { createClient } = await import('@supabase/supabase-js');
      const supabase = createClient(url, key);

      // Simpan konfigurasi ke local storage agar aktif
      await saveDatabaseConfig({
        provider: 'supabase',
        supabaseUrl: url,
        supabaseAnonKey: key
      });
      resetSupabaseClient();

      const result = await pushAllToSupabase(supabase, (item) => {
        setMigrationLogs(prev => prev.map(l => l.table === item.table ? {
          ...l,
          status: item.status,
          count: item.count > 0 ? item.count : l.count,
          message: item.message
        } : l));
      });

      setMigrationSummary({
        total: keys.length,
        success: keys.length - result.failedTables.length,
        failed: result.failedTables.length
      });

      if (result.success) {
        showNotification('success', `Sukses 100%! Seluruh data (${result.totalUploaded} baris di ${keys.length} modul) berhasil disinkronkan ke Supabase.`);
      } else {
        showNotification('error', `Migrasi selesai: ${keys.length - result.failedTables.length} modul berhasil, ${result.failedTables.length} modul gagal (${result.failedTables.join(', ')}). Periksa izin RLS dan skema tabel di Supabase.`);
      }

      // Re-initialize clean subscriptions and prime signatures
      try {
        const { cleanupDatabaseSync, initFirestoreSync } = await import('../../services/store');
        await cleanupDatabaseSync();
        await initFirestoreSync(undefined, true);
      } catch (syncErr) {
        console.warn('Sync re-init after migration:', syncErr);
      }
    } catch (e: any) {
      showNotification('error', `Gagal menjalankan migrasi: ${e.message}`);
    } finally {
      setIsMigrating(false);
    }
  };

  const handleCopySchema = () => {
    navigator.clipboard.writeText(sqlSchema);
    setCopiedSchema(true);
    showNotification('success', 'Skema SQL berhasil disalin ke clipboard! Silakan paste di SQL Editor Supabase.');
    setTimeout(() => setCopiedSchema(false), 3000);
  };

  const handleDownloadSchema = () => {
    const blob = new Blob([sqlSchema], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `schema_erp_supabase.sql`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification('success', 'File schema_erp_supabase.sql berhasil diunduh!');
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className={`p-4 rounded-2xl flex items-start justify-between gap-3 shadow-lg border transition-all animate-in fade-in slide-in-from-top-2 ${
          notification.type === 'success' ? 'bg-emerald-600 text-white border-emerald-500' :
          notification.type === 'error' ? 'bg-rose-600 text-white border-rose-500' :
          'bg-indigo-600 text-white border-indigo-500'
        }`}>
          <div className="flex items-center gap-2.5">
            {notification.type === 'success' && <CheckCircle2 className="w-5 h-5 shrink-0" />}
            {notification.type === 'error' && <AlertCircle className="w-5 h-5 shrink-0" />}
            {notification.type === 'info' && <RefreshCw className="w-5 h-5 shrink-0" />}
            <span className="text-sm font-semibold">{notification.message}</span>
          </div>
          <button 
            onClick={() => setNotification(null)}
            className="text-white/80 hover:text-white text-xs font-bold px-2 py-0.5 rounded bg-black/20"
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Server className="w-6 h-6 text-indigo-600" />
            Database &amp; Backup Manager
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Konfigurasi koneksi database, skema SQL, dan backup / restore data.
          </p>
        </div>
        {/* Pull All Button - shown when Supabase configured */}
        {config.provider === 'supabase' && config.supabaseUrl && (
          <button
            id="btn-pull-all-supabase"
            onClick={handlePullAllData}
            disabled={isPulling}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white rounded-xl text-sm font-bold transition shadow-sm shrink-0"
          >
            {isPulling ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {isPulling ? 'Menarik Data...' : 'Tarik Semua Data dari Supabase'}
          </button>
        )}
      </div>

      {/* WARNING BANNER: Supabase not configured */}
      {isNotConfigured && (
        <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-5 flex gap-4 items-start shadow-sm">
          <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-amber-900 text-base">⚠️ Database belum terkonfigurasi di browser ini!</p>
            <p className="text-amber-800 text-sm mt-1">
              Aplikasi ini menggunakan <strong>Supabase Cloud</strong> sebagai database utama.
              Karena setiap browser/device memiliki penyimpanan lokal yang terpisah,
              Anda perlu memasukkan <strong>Supabase URL</strong> dan <strong>Anon Key</strong> di form di bawah.
              Setelah klik <em>"Simpan Konfigurasi"</em>, semua data (1011 jurnal, order, dll) akan otomatis ditarik dari Supabase.
            </p>
            <p className="text-amber-700 text-xs mt-2 font-mono bg-amber-100 px-2 py-1 rounded inline-block">
              📌 Langkah: Pilih "Supabase (PostgreSQL)" → isi URL & Key → klik "Simpan Konfigurasi"
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* DATABASE CONFIGURATION */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-600" />
            Pilih Provider Database
          </h3>
          
          <div className="space-y-4">
            <div className="flex gap-4">
              <label className={`flex-1 border rounded-xl p-4 cursor-pointer transition ${config.provider === 'firestore' ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 hover:border-slate-300'}`}>
                <input 
                  type="radio" 
                  name="db_provider" 
                  checked={config.provider === 'firestore'} 
                  onChange={() => setConfig({...config, provider: 'firestore'})}
                  className="hidden"
                />
                <div className="font-bold text-slate-800 flex justify-between items-center">
                  Google Firestore
                  {config.provider === 'firestore' && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                </div>
                <div className="text-xs text-slate-500 mt-1">Default bawaan sistem, berbasis NoSQL dokumen.</div>
              </label>

              <label className={`flex-1 border rounded-xl p-4 cursor-pointer transition ${config.provider === 'supabase' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'}`}>
                <input 
                  type="radio" 
                  name="db_provider" 
                  checked={config.provider === 'supabase'} 
                  onChange={() => setConfig({...config, provider: 'supabase'})}
                  className="hidden"
                />
                <div className="font-bold text-slate-800 flex justify-between items-center">
                  Supabase (PostgreSQL)
                  {config.provider === 'supabase' && <CheckCircle2 className="w-5 h-5 text-indigo-600" />}
                </div>
                <div className="text-xs text-slate-500 mt-1">Koneksi via Supabase REST (PostgreSQL Bebas Kuota).</div>
              </label>
            </div>

            {config.provider === 'supabase' && (
              <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-200 mt-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Supabase URL</label>
                  <input
                    type="url"
                    value={config.supabaseUrl}
                    onChange={(e) => setConfig({...config, supabaseUrl: e.target.value})}
                    placeholder="https://xyzcompany.supabase.co"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Supabase Anon Key</label>
                  <input
                    type="password"
                    value={config.supabaseAnonKey}
                    onChange={(e) => setConfig({...config, supabaseAnonKey: e.target.value})}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Uji Koneksi Button */}
                <div className="pt-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTestSupabaseConnection}
                    disabled={testResult.loading}
                    className="py-1.5 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    {testResult.loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Wifi className="w-3.5 h-3.5" />}
                    <span>Test Koneksi Supabase</span>
                  </button>
                </div>

                {testResult.message && (
                  <div className={`p-3 rounded-lg text-xs font-semibold flex items-start gap-2 border ${
                    testResult.success ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-rose-50 border-rose-300 text-rose-800'
                  }`}>
                    {testResult.success ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />}
                    <div className="leading-relaxed">{testResult.message}</div>
                  </div>
                )}
              </div>
            )}

            <button 
              onClick={handleSaveConfig}
              disabled={isSaving}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition shadow-sm cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Menyimpan...' : 'Simpan & Terapkan Konfigurasi Database'}
            </button>
            <p className="text-xs text-slate-500 text-center">Konfigurasi akan diterapkan secara instan ke seluruh sistem ERP.</p>
          </div>
        </div>

        {/* BACKUP & RESTORE */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-blue-600" />
            Backup & Restore Database
          </h3>
          
          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-blue-100 bg-blue-50/50">
              <h4 className="font-bold text-sm text-slate-800 mb-2">Export / Backup</h4>
              <p className="text-xs text-slate-600 mb-3">Unduh seluruh data ERP (order, jurnal, user, parameter) dalam 1 file JSON aman.</p>
              <button 
                onClick={handleBackup}
                disabled={isBackingUp || isMigrating}
                className="py-2 px-4 bg-white border border-blue-200 hover:bg-blue-50 text-blue-700 rounded-lg font-bold text-xs flex items-center gap-2 transition shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isBackingUp ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                {isBackingUp ? 'Menyiapkan Cadangan...' : 'Unduh Backup Database (.json)'}
              </button>
            </div>

            <div className="p-4 rounded-xl border border-rose-100 bg-rose-50/50">
              <h4 className="font-bold text-sm text-slate-800 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                Import / Restore
              </h4>
              <p className="text-xs text-slate-600 mb-3">Pulihkan data dari file JSON. <strong>Peringatan:</strong> Ini akan memperbarui data saat ini.</p>
              <label className={`py-2 px-4 bg-white border border-rose-200 hover:bg-rose-50 text-rose-700 rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer max-w-fit shadow-sm ${isMigrating ? 'opacity-50 pointer-events-none' : ''}`}>
                {isMigrating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {isMigrating ? 'Sedang Memulihkan & Mengunggah...' : 'Upload File Backup (.json)'}
                <input type="file" accept=".json" onChange={handleRestore} disabled={isMigrating} className="hidden" />
              </label>
            </div>

            {onNavigateToView && (
              <div className="p-4 rounded-xl border border-rose-300 bg-gradient-to-r from-rose-50 to-orange-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-sm text-rose-950 flex items-center gap-2">
                    <RotateCcw className="w-4 h-4 text-rose-600" />
                    Reset Data Aplikasi (Go-Live Cleansing)
                  </h4>
                  <p className="text-xs text-rose-800/80 mt-0.5">
                    Bersihkan data simulasi/testing pasca-uji coba (Master data tetap utuh) atau lakukan Full Factory Reset.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateToView('view-reset-system')}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-xs shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Buka Menu Reset</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SINKRONISASI PARALEL & COA MANAGER */}
      <div className="bg-gradient-to-r from-emerald-900 to-teal-900 text-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Transisi Versi Paralel & SAK EMKM
            </div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              Sinkronisasi Akun COA Standar (BDP, BJ &amp; Marketplace)
            </h3>
            <p className="text-xs text-emerald-100/90 leading-relaxed">
              Memastikan seluruh akun standar baru (<strong>1105.03 Persediaan BDP</strong>, <strong>1105.04 Persediaan Barang Jadi</strong>, <strong>2107 Escrow</strong>, serta sub-piutang marketplace) terdaftar dan terpetakan di Database Cloud Supabase. Akun-akun yang telah dibuat sebelumnya <strong>tidak akan terhapus atau tertimpa</strong>.
            </p>
          </div>

          <button
            id="btn-sync-standard-coa"
            onClick={handleSyncStandardCoa}
            disabled={isSyncingCoa}
            className="flex items-center gap-2 px-5 py-3 bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-700 text-slate-950 font-bold rounded-xl text-sm transition shadow-lg shrink-0 cursor-pointer"
          >
            {isSyncingCoa ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4 text-slate-900" />}
            {isSyncingCoa ? 'Memvalidasi Akun Cloud...' : 'Sinkronkan Akun Standar ke Cloud'}
          </button>
        </div>

        {coaSyncResult && (
          <div className="mt-4 p-3.5 rounded-xl bg-emerald-800/60 border border-emerald-400/40 text-xs">
            <p className="font-bold text-emerald-200">{coaSyncResult.message}</p>
            {coaSyncResult.addedAccounts.length > 0 && (
              <div className="mt-2">
                <p className="text-emerald-300 font-semibold mb-1">Daftar Akun Baru yang Didaftarkan:</p>
                <div className="flex flex-wrap gap-1.5">
                  {coaSyncResult.addedAccounts.map((acc, idx) => (
                    <span key={idx} className="bg-emerald-950/60 text-emerald-200 px-2 py-0.5 rounded border border-emerald-600/40 font-mono">
                      {acc}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MIGRATION & PROGRESS SECTION */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Play className="w-5 h-5 text-indigo-600" />
              Migrasi & Sinkronisasi Data ke Supabase
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Push seluruh data transaksi lokal ke 15 tabel di Supabase. Anda dapat memantau prosesnya secara real-time di bawah.
            </p>
          </div>

          <button 
            onClick={handleMigrasiKeSupabase}
            disabled={isMigrating}
            className={`py-2.5 px-6 rounded-xl font-bold flex items-center justify-center gap-2 transition text-sm shadow-md cursor-pointer ${
              isMigrating 
                ? 'bg-indigo-400 text-white cursor-wait' 
                : 'bg-indigo-600 hover:bg-indigo-700 text-white active:scale-95'
            }`}
          >
            {isMigrating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {isMigrating ? 'Sedang Memproses Migrasi...' : 'Mulai Push Data Ke Supabase'}
          </button>
        </div>

        {/* Live Migration Progress Log */}
        {migrationLogs.length > 0 && (
          <div className="mt-4 p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 pb-2 border-b border-slate-200">
              <span>Progres Migrasi Tabel ({migrationLogs.filter(l => l.status === 'success').length} / {migrationLogs.length} Selesai)</span>
              {migrationSummary && (
                <span className={migrationSummary.failed > 0 ? 'text-rose-600 font-bold' : 'text-emerald-600 font-bold'}>
                  {migrationSummary.failed > 0 
                    ? `⚠️ ${migrationSummary.success} Sukses, ${migrationSummary.failed} Gagal` 
                    : `✓ 100% Sukses (${migrationSummary.success} Tabel)`}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
              {migrationLogs.map((log, idx) => (
                <div 
                  key={idx} 
                  className={`p-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                    log.status === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-900' :
                    log.status === 'error' ? 'bg-rose-50 border-rose-300 text-rose-900' :
                    log.status === 'uploading' ? 'bg-indigo-50 border-indigo-300 text-indigo-900 animate-pulse' :
                    'bg-white border-slate-200 text-slate-500'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    {log.status === 'success' && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                    {log.status === 'error' && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                    {log.status === 'uploading' && <RefreshCw className="w-4 h-4 text-indigo-600 animate-spin shrink-0" />}
                    {log.status === 'pending' && <span className="w-2 h-2 rounded-full bg-slate-300 shrink-0"></span>}
                    <span className="font-mono font-bold">{log.table}</span>
                  </div>
                  <span className="text-[11px] font-medium shrink-0 truncate max-w-[120px]">
                    {log.message || `${log.count} data`}
                  </span>
                </div>
              ))}
            </div>

            {migrationSummary && migrationSummary.failed > 0 && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 leading-relaxed font-medium">
                ⚠️ <strong>Ada {migrationSummary.failed} tabel yang gagal di-push:</strong> Penyebab tersering adalah fitur <em>Row Level Security (RLS)</em> masih aktif di Supabase atau tabel belum dibuat. Silakan salin & jalankan Schema SQL di bawah ini pada SQL Editor Supabase (sudah menyertakan perintah otomatis menonaktifkan RLS).
              </div>
            )}
          </div>
        )}
      </div>

      {/* SQL SCHEMA */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-2">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Skema SQL Lengkap (Supabase / PostgreSQL)</h3>
            <p className="text-xs text-slate-500">
              Salin seluruh skrip SQL di bawah ini dan jalankan di menu <strong>SQL Editor</strong> pada Dashboard Supabase Anda.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={handleDownloadSchema}
              className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1.5 transition border border-slate-200 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download .sql
            </button>
            <button 
              onClick={handleCopySchema}
              className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition shadow-sm cursor-pointer ${
                copiedSchema ? 'bg-emerald-600 text-white' : 'bg-slate-800 hover:bg-slate-900 text-white'
              }`}
            >
              {copiedSchema ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedSchema ? 'Tersalin!' : 'Copy SQL Schema'}
            </button>
          </div>
        </div>

        <div className="relative mt-3">
          <pre className="bg-slate-900 text-emerald-400 p-4 rounded-xl text-xs overflow-x-auto whitespace-pre-wrap font-mono max-h-96">
            {sqlSchema}
          </pre>
        </div>
      </div>
    </div>
  );
};

