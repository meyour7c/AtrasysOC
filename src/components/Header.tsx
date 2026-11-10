import React, { useState, useEffect } from 'react';
import { ViewType } from './Sidebar';
import { Menu, RefreshCw, CheckCircle, Wifi, WifiOff, AlertCircle } from 'lucide-react';
import { pullAllFromActiveDatabase } from '../services/store';
import { getDatabaseConfig, DatabaseProvider } from '../services/db-config';

interface HeaderProps {
  currentView: ViewType;
  userName: string;
  onToggleMobileMenu?: () => void;
}

const TITLE_MAP: Record<ViewType, string> = {
  'view-dashboard': 'Dashboard Utama',
  'view-analytics-manajerial': 'Analitik Eksekutif & Rasio Keuangan (KPI)',
  'view-parameter': 'Master Data & Konfigurasi COA',
  'view-migrasi': 'Import & Migrasi Data Excel',
  'view-db-manager': 'Pusat Database & Backup Cloud',
  'view-users': 'Manajemen Pengguna & Hak Akses Role',
  'view-pengadaan': 'Pembelian (Bahan Baku & Barang Jadi)',
  'view-cutting': 'SPK & Hasil Cutting Pola',
  'view-mockup': 'Katalog Mockup & Desain Sablon',
  'view-order': 'Pesanan Penjualan (Sales Order & Marketplace)',
  'view-batch-print': 'SPK Sablon, Print & Jahit',
  'view-hpp': 'Kalkulasi HPP & Biaya Produksi',
  'view-laporan-produksi': 'Laporan Produksi & Manufaktur',
  'view-barang-jadi': 'Katalog & Stok Barang Jadi',
  'view-pos': 'Kasir POS (Point of Sale Retail)',
  'view-laporan-bj': 'Laporan Penjualan & Kasir POS',
  'view-pembayaran': 'Kas & Bank (Penerimaan / Pengeluaran)',
  'view-hutang-piutang': 'Buku Hutang & Piutang (AP / AR)',
  'view-aset-tetap': 'Aset Tetap & Penyusutan',
  'view-pajak': 'Perpajakan & Faktur Pajak DJP',
  'view-rekonsiliasi-bank': 'Rekonsiliasi Rekening Bank',
  'view-jurnal': 'Buku Jurnal Umum (General Ledger)',
  'view-activity-log': 'Audit Trail & Log Aktivitas Sistem',
  'view-reset-system': 'Reset & Bersihkan Data Sistem',
  'view-laporan': 'Laporan Keuangan (SAK EMKM)',
  'view-code': 'Kode Apps Script Sync',
  'view-panduan': 'Panduan Penggunaan Aplikasi (User Manual & SOP)'
};

export const Header: React.FC<HeaderProps> = ({ currentView, userName, onToggleMobileMenu }) => {
  const [provider, setProvider] = useState<DatabaseProvider>('firestore');
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('Realtime Aktif');
  const [syncSuccess, setSyncSuccess] = useState(false);
  const [syncError, setSyncError] = useState(false);

  useEffect(() => {
    // Initial fetch of DB config
    getDatabaseConfig().then(c => {
      if (c && c.provider) setProvider(c.provider);
    });

    const handleProviderChanged = (e: any) => {
      if (e?.detail?.provider) {
        setProvider(e.detail.provider);
      } else {
        getDatabaseConfig().then(c => {
          if (c && c.provider) setProvider(c.provider);
        });
      }
    };

    const handleSyncStarted = (e: any) => {
      setIsSyncing(true);
      setSyncError(false);
    };

    const handleSyncCompleted = (e: any) => {
      setIsSyncing(false);
      setSyncError(false);
      const now = new Date();
      const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setLastSyncTime(`${timeStr}`);
      if (e?.detail?.provider) {
        setProvider(e.detail.provider);
      }
    };

    const handleSyncError = (e: any) => {
      setIsSyncing(false);
      setSyncError(true);
      setTimeout(() => setSyncError(false), 5000);
    };

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('db_provider_changed', handleProviderChanged);
    window.addEventListener('store_sync_started', handleSyncStarted);
    window.addEventListener('store_sync_completed', handleSyncCompleted);
    window.addEventListener('store_sync_error', handleSyncError);
    window.addEventListener('store_updated', handleSyncCompleted);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('db_provider_changed', handleProviderChanged);
      window.removeEventListener('store_sync_started', handleSyncStarted);
      window.removeEventListener('store_sync_completed', handleSyncCompleted);
      window.removeEventListener('store_sync_error', handleSyncError);
      window.removeEventListener('store_updated', handleSyncCompleted);
    };
  }, []);

  const handleManualSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncError(false);
    try {
      const res = await pullAllFromActiveDatabase();
      if (res.success) {
        setSyncSuccess(true);
        const now = new Date();
        const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setLastSyncTime(`${timeStr}`);
        setTimeout(() => setSyncSuccess(false), 3000);
      } else {
        setSyncError(true);
        setTimeout(() => setSyncError(false), 4000);
      }
    } catch (e) {
      console.warn('Manual sync failed:', e);
      setSyncError(true);
      setTimeout(() => setSyncError(false), 4000);
    } finally {
      setIsSyncing(false);
    }
  };

  const providerLabel = provider === 'supabase' ? 'Supabase Realtime' : 'Firestore Realtime';

  return (
    <header className="bg-white shadow-sm border-b px-4 sm:px-6 py-3 flex justify-between items-center z-10 shrink-0">
      <div className="flex items-center gap-3">
        {onToggleMobileMenu && (
          <button
            id="btn-toggle-mobile-menu"
            onClick={onToggleMobileMenu}
            className="md:hidden text-slate-600 hover:text-slate-900 p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition shrink-0"
            aria-label="Buka Menu Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <h3 className="text-base sm:text-xl font-bold text-slate-800 truncate max-w-[180px] sm:max-w-none">
          {TITLE_MAP[currentView] || 'ATRA sys'}
        </h3>
      </div>

      <div className="flex items-center space-x-2 sm:space-x-4">
        {/* Realtime Database Sync Status & Refresh Button */}
        <div className="flex items-center gap-1.5">
          {!isOnline ? (
            <button
              id="btn-manual-sync-header"
              onClick={handleManualSync}
              title={`Koneksi terputus. Sistem berjalan dalam mode ${provider === 'supabase' ? 'Supabase' : 'Firestore'} Offline (Lokal Backup).`}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 transition shadow-xs cursor-pointer active:scale-95"
            >
              <WifiOff className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span className="font-bold">{provider === 'supabase' ? 'Supabase' : 'Firestore'} Offline</span>
              <span className="text-[11px] text-amber-700 opacity-90 hidden md:inline">(Lokal Backup)</span>
            </button>
          ) : isSyncing ? (
            <button
              id="btn-manual-sync-header"
              disabled={true}
              title={`Sedang menyinkronkan data dengan database ${provider === 'supabase' ? 'Supabase Cloud (PostgreSQL)' : 'Google Firestore Cloud'}...`}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-900 border border-blue-200 transition shadow-xs cursor-wait"
            >
              <RefreshCw className="w-3.5 h-3.5 text-blue-600 animate-spin shrink-0" />
              <span className="font-bold">{provider === 'supabase' ? 'Supabase' : 'Firestore'} Sync...</span>
            </button>
          ) : syncError ? (
            <button
              id="btn-manual-sync-header"
              onClick={handleManualSync}
              title="Terjadi kendala saat menyinkronkan data. Klik untuk mencoba kembali."
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100 transition shadow-xs cursor-pointer active:scale-95"
            >
              <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span className="font-bold">{provider === 'supabase' ? 'Supabase' : 'Firestore'}</span>
              <span className="text-[11px] text-rose-700 font-normal hidden md:inline">(Coba Sync Lagi)</span>
            </button>
          ) : (
            <button
              id="btn-manual-sync-header"
              onClick={handleManualSync}
              disabled={isSyncing}
              title={`Database aktif: ${provider === 'supabase' ? 'Supabase Cloud (PostgreSQL)' : 'Google Firestore Cloud'}. Klik untuk menyegarkan data.`}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold border transition shadow-xs cursor-pointer active:scale-95 ${
                provider === 'supabase' 
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100' 
                  : 'bg-indigo-50 text-indigo-900 border-indigo-300 hover:bg-indigo-100'
              }`}
            >
              <Wifi className={`w-3.5 h-3.5 shrink-0 ${provider === 'supabase' ? 'text-emerald-600' : 'text-indigo-600'}`} />
              <span className="font-bold">{provider === 'supabase' ? 'Supabase Realtime' : 'Firestore Realtime'}</span>
              <span className={`text-[11px] opacity-90 hidden md:inline ${provider === 'supabase' ? 'text-emerald-700' : 'text-indigo-700'}`} title="Waktu jam sinkronisasi terakhir browser ini">(Sync: {lastSyncTime})</span>
              {syncSuccess ? (
                <CheckCircle className={`w-3 h-3 ml-0.5 ${provider === 'supabase' ? 'text-emerald-600' : 'text-indigo-600'}`} />
              ) : (
                <RefreshCw className={`w-3 h-3 ml-0.5 hover:rotate-180 transition-transform duration-300 ${provider === 'supabase' ? 'text-emerald-600' : 'text-indigo-600'}`} />
              )}
            </button>
          )}
        </div>

        <div className="flex items-center space-x-2 sm:space-x-3 border-l pl-3 sm:pl-4 border-slate-200">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-slate-700">{userName}</p>
            <p className={`text-xs font-medium flex items-center justify-end gap-1 ${isOnline ? 'text-emerald-600' : 'text-amber-600'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
              {isOnline ? 'Online' : 'Offline'}
            </p>
          </div>
          <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold border-2 border-white shadow-sm shrink-0">
            {userName ? userName.charAt(0).toUpperCase() : 'A'}
          </div>
        </div>
      </div>
    </header>
  );
};

