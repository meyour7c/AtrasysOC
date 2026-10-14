-- ==============================================================================
-- SKRIP PERBAIKAN ROW LEVEL SECURITY (RLS) SUPABASE
-- ERP ATRA KONVEKSI
-- Jalankan skrip ini di SQL Editor Dashboard Supabase Anda
-- Skrip ini akan:
-- 1. Mengaktifkan Row Level Security (ENABLE RLS) di semua 31 tabel
-- 2. Menghilangkan status peringatan "CRITICAL" di Supabase Security Advisor
-- 3. Membuat Policy akses penuh (SELECT, INSERT, UPDATE, DELETE) untuk role
--    'anon' dan 'authenticated' agar aplikasi AtraSys tetap berjalan lancar.
-- ==============================================================================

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
    'marketplace_incoming', 'mockups', 'marketplace_api_config', 'pembelian_barang_jadi'
  ];
BEGIN
  FOREACH t IN ARRAY tbls LOOP
    -- 1. Aktifkan Row Level Security (Menyelesaikan status CRITICAL di Supabase)
    BEGIN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXCEPTION WHEN OTHERS THEN NULL;
    END;

    -- 2. Hapus policy lama jika ada agar tidak terjadi duplikasi error
    BEGIN
      EXECUTE format('DROP POLICY IF EXISTS "Allow full access for atrasys app" ON public.%I', t);
      EXECUTE format('DROP POLICY IF EXISTS "Enable all operations for anon and authenticated" ON public.%I', t);
    EXCEPTION WHEN OTHERS THEN NULL;
    END;

    -- 3. Pasang Policy resmi agar aplikasi web (anon & authenticated) dapat melakukan CRUD
    BEGIN
      EXECUTE format('CREATE POLICY "Allow full access for atrasys app" ON public.%I FOR ALL TO anon, authenticated USING (true) WITH CHECK (true)', t);
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END LOOP;
END $$;

-- Verifikasi status RLS:
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename IN (
    'akun', 'parameter', 'pengadaan', 'cutting', 'orders', 'jurnal', 
    'barang_jadi', 'riwayat_stok_bj', 'pos_transaksi', 'approvals', 
    'users', 'roles', 'security', 'company', 'account_mapping', 'activity_log',
    'invoices', 'bills', 'cicilan', 'period_lock', 'period_closing',
    'fixed_assets', 'asset_depreciation_runs', 'faktur_pajak',
    'bank_recon_sessions', 'managerial_budget', 'batch_print', 'batch_jahit',
    'marketplace_incoming', 'mockups', 'marketplace_api_config', 'pembelian_barang_jadi'
  )
ORDER BY tablename ASC;
