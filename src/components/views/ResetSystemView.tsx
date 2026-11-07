import React, { useState, useEffect } from 'react';
import {
  RotateCcw,
  AlertTriangle,
  Download,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Database,
  Layers,
  FileText,
  Users,
  Building2,
  DollarSign,
  ShoppingCart,
  Lock,
  ArrowRight,
  Info,
  Loader2,
  Archive,
  RefreshCw
} from 'lucide-react';
import {
  hasPermission,
  getResetSystemStats,
  ResetSystemStats,
  downloadSystemBackup,
  executeSystemReset
} from '../../services/store';

interface ResetSystemViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  currentUserRole?: string;
  currentUserName?: string;
  onNavigateToView?: (view: string) => void;
}

export const ResetSystemView: React.FC<ResetSystemViewProps> = ({
  showToast,
  currentUserRole,
  currentUserName = 'Super Admin',
  onNavigateToView
}) => {
  const [stats, setStats] = useState<ResetSystemStats | null>(null);
  const [autoBackup, setAutoBackup] = useState<boolean>(true);
  const [isBackingUpNow, setIsBackingUpNow] = useState<boolean>(false);
  const [isProcessingReset, setIsProcessingReset] = useState<boolean>(false);

  // Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    mode: 'TRANSACTIONS_ONLY' | 'FULL_RESET' | null;
    typedText: string;
  }>({
    isOpen: false,
    mode: null,
    typedText: ''
  });

  const isSuperAdmin = hasPermission(currentUserRole, 'ALL');

  const loadStats = () => {
    try {
      const s = getResetSystemStats();
      setStats(s);
    } catch (e) {
      console.warn('Failed to load reset stats:', e);
    }
  };

  useEffect(() => {
    loadStats();
    window.addEventListener('store_updated', loadStats);
    return () => window.removeEventListener('store_updated', loadStats);
  }, []);

  // Handle Manual Backup Download
  const handleManualBackup = () => {
    setIsBackingUpNow(true);
    try {
      const ok = downloadSystemBackup('manual_backup_erp_atra');
      if (ok) {
        showToast('File arsip cadangan (JSON) berhasil dibuat dan diunduh ke komputer Anda.', 'success');
      } else {
        showToast('Gagal membuat file cadangan.', 'error');
      }
    } finally {
      setIsBackingUpNow(false);
    }
  };

  // Open Modal Confirmation
  const openConfirmModal = (mode: 'TRANSACTIONS_ONLY' | 'FULL_RESET') => {
    setConfirmModal({
      isOpen: true,
      mode,
      typedText: ''
    });
  };

  // Execute Reset
  const handleExecuteReset = async () => {
    if (!confirmModal.mode) return;

    const expectedPhrase = confirmModal.mode === 'TRANSACTIONS_ONLY' ? 'RESET TRANSAKSI' : 'RESET TOTAL SEMUA DATA';
    if (confirmModal.typedText.trim() !== expectedPhrase) {
      showToast(`Frasa konfirmasi tidak sesuai. Harap ketik persis: "${expectedPhrase}"`, 'error');
      return;
    }

    setIsProcessingReset(true);
    try {
      const res = await executeSystemReset({
        mode: confirmModal.mode,
        adminUser: currentUserName,
        createBackupBeforeReset: autoBackup
      });

      if (res.status === 'success') {
        showToast(res.message, 'success');
        if (res.backupDownloaded) {
          showToast('Arsip cadangan darurat pra-reset otomatis diunduh ke perangkat Anda.', 'info');
        }
        setConfirmModal({ isOpen: false, mode: null, typedText: '' });
        loadStats();
      } else {
        showToast(res.message, 'error');
      }
    } catch (err: any) {
      showToast(`Gagal mereset: ${err?.message || 'Terjadi kesalahan sistem'}`, 'error');
    } finally {
      setIsProcessingReset(false);
    }
  };

  // Guard: If not super admin, show access denied
  if (!isSuperAdmin) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center shadow-xs">
          <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-rose-900 mb-2">Akses Terbatas (Khusus Administrator)</h2>
          <p className="text-sm text-rose-700 max-w-md mx-auto mb-6">
            Halaman pengaturan reset sistem hanya dapat diakses oleh akun dengan Role <strong>Administrator / Super Admin</strong> untuk mencegah risiko kehilangan data.
          </p>
          {onNavigateToView && (
            <button
              onClick={() => onNavigateToView('view-dashboard')}
              className="px-5 py-2.5 bg-slate-900 text-white font-semibold rounded-xl text-xs hover:bg-slate-800 transition"
            >
              Kembali ke Dashboard Utama
            </button>
          )}
        </div>
      </div>
    );
  }

  const expectedText = confirmModal.mode === 'TRANSACTIONS_ONLY' ? 'RESET TRANSAKSI' : 'RESET TOTAL SEMUA DATA';
  const isTypeValid = confirmModal.typedText.trim() === expectedText;

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white p-6 rounded-2xl shadow-lg border border-rose-900/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-rose-400" />
                Super Admin Privilege
              </span>
              <span className="text-slate-400 text-xs">• SAK EMKM Standard</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <RotateCcw className="w-6 h-6 text-rose-400" />
              Reset Data Aplikasi & Go-Live Cut-Off
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Pembersihan data transaksi simulasi/testing pasca-uji coba tanpa menghapus master data, atau pembersihan total ke kondisi pabrik murni.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleManualBackup}
              disabled={isBackingUpNow}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl transition border border-white/15 flex items-center gap-2 shadow-xs backdrop-blur-xs disabled:opacity-50"
              title="Unduh cadangan seluruh data sistem sebelum melakukan tindakan apa pun"
            >
              {isBackingUpNow ? (
                <Loader2 className="w-4 h-4 animate-spin text-rose-300" />
              ) : (
                <Download className="w-4 h-4 text-rose-300" />
              )}
              <span>{isBackingUpNow ? 'Menyiapkan...' : 'Cadangkan Data (JSON)'}</span>
            </button>
            <button
              type="button"
              onClick={loadStats}
              className="p-2.5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl transition border border-white/10"
              title="Perbarui Statistik Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Live Data Footprint Bar */}
      {stats && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-indigo-600" />
              Jejak Data Aktif di Sistem Saat Ini
            </h3>
            <span className="text-[11px] text-slate-400">Total data tercatat di database lokal & cloud</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <div className="text-[10.5px] text-slate-500 font-medium">Pesanan Penjualan</div>
              <div className="text-base font-black text-slate-800 font-mono mt-0.5">{stats.ordersCount} <span className="text-[10px] font-normal text-slate-400">order</span></div>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <div className="text-[10.5px] text-slate-500 font-medium">Pengadaan & Cutting</div>
              <div className="text-base font-black text-slate-800 font-mono mt-0.5">{stats.pengadaanCount + stats.cuttingCount} <span className="text-[10px] font-normal text-slate-400">item</span></div>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <div className="text-[10.5px] text-slate-500 font-medium">SPK Sablon & Jahit</div>
              <div className="text-base font-black text-slate-800 font-mono mt-0.5">{stats.batchPrintCount + stats.batchJahitCount} <span className="text-[10px] font-normal text-slate-400">batch</span></div>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <div className="text-[10.5px] text-slate-500 font-medium">Jurnal Umum & Ledger</div>
              <div className="text-base font-black text-slate-800 font-mono mt-0.5">{stats.jurnalCount} <span className="text-[10px] font-normal text-slate-400">entri</span></div>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <div className="text-[10.5px] text-slate-500 font-medium">Hutang & Piutang</div>
              <div className="text-base font-black text-slate-800 font-mono mt-0.5">{stats.invoicesCount + stats.billsCount} <span className="text-[10px] font-normal text-slate-400">faktur</span></div>
            </div>
            <div className="bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200">
              <div className="text-[10.5px] text-emerald-800 font-medium">Master COA & User</div>
              <div className="text-base font-black text-emerald-900 font-mono mt-0.5">{stats.akunCount} / {stats.usersCount} <span className="text-[10px] font-normal text-emerald-700">akun</span></div>
            </div>
          </div>
        </div>
      )}

      {/* Global Safety Switch */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs text-amber-900">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Jaminan Keamanan:</strong> Fitur <em>Auto-Backup</em> otomatis membuat salinan data sebelum reset dieksekusi.
          </span>
        </div>
        <label className="flex items-center gap-2 cursor-pointer select-none font-bold text-amber-950 shrink-0">
          <input
            type="checkbox"
            checked={autoBackup}
            onChange={e => setAutoBackup(e.target.checked)}
            className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500"
          />
          <span>Auto-Backup Sebelum Reset</span>
        </label>
      </div>

      {/* Dua Pilihan Reset (Side-by-Side Cards) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* KARTU 1: RESET SEBAGIAN (TRANSAKSI SAJA) */}
        <div className="bg-white rounded-2xl border-2 border-emerald-200/80 shadow-sm hover:shadow-md transition p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 px-3.5 py-1 bg-emerald-500 text-white font-bold text-[10px] rounded-bl-xl uppercase tracking-wider shadow-2xs">
            ⭐ Sangat Direkomendasikan Sebelum Go-Live
          </div>

          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Archive className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-800">1. Reset Sebagian (Transaksi Saja)</h2>
                <p className="text-xs text-slate-500">Go-Live Cut-Off / Pembersihan Data Simulasi & Uji Coba</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed mt-3 mb-4">
              Menghapus seluruh transaksi penjualan, antrean marketplace, SPK sablon & jahit, pemotongan bahan, jurnal akuntansi, dan mutasi stok uji coba. 
              <strong> Master Data yang telah diinput matang tetap 100% aman dan dipertahankan.</strong>
            </p>

            {/* Checklist Comparison */}
            <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs mb-6">
              <div>
                <div className="font-bold text-emerald-800 flex items-center gap-1.5 mb-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>DATA YANG TETAP AMAN DIPERTAHANKAN:</span>
                </div>
                <ul className="space-y-1 text-slate-600 pl-5 list-disc text-[11.5px] leading-relaxed">
                  <li><strong>Master Bagan Akun (COA):</strong> Semua akun dan saldo awal master.</li>
                  <li><strong>Account Mapping:</strong> Pemetaan otomatis BDP, HPP, Kas, Escrow.</li>
                  <li><strong>Master Parameter:</strong> Jenis pakaian, kain, harga, vendor.</li>
                  <li><strong>Manajemen Pengguna & Role:</strong> Seluruh user dan hak akses.</li>
                  <li><strong>Profil Perusahaan:</strong> Nama konveksi, logo, no. rekening.</li>
                  <li><strong>Koneksi API & Database:</strong> Supabase, Firebase, Open Platform.</li>
                </ul>
              </div>

              <div className="border-t border-slate-200 pt-2.5">
                <div className="font-bold text-rose-800 flex items-center gap-1.5 mb-1.5">
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>DATA TRANSAKSI YANG DIBERSIHKAN (MENJADI KOSONG):</span>
                </div>
                <ul className="space-y-1 text-slate-600 pl-5 list-disc text-[11.5px] leading-relaxed">
                  <li>Pesanan Penjualan (Orders) & Antrean Masuk Marketplace.</li>
                  <li>SPK Cutting, SPK Sablon/Print, dan SPK Jahit.</li>
                  <li>Pengadaan Bahan Baku Kain & Pembelian Barang Jadi.</li>
                  <li>Buku Jurnal Umum, Mutasi Buku Besar, Laba Rugi, & Neraca (Reset Rp 0).</li>
                  <li>Tagihan Invoices (AR), Bills (AP), dan Riwayat Pembayaran.</li>
                  <li>Stok Bergerak Hasil Cutting, Barang Jadi, & Transaksi POS.</li>
                </ul>
              </div>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => openConfirmModal('TRANSACTIONS_ONLY')}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition shadow-xs flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Eksekusi Reset Transaksi Saja</span>
            </button>
            <p className="text-[10.5px] text-slate-400 text-center mt-2">
              Buku besar akan balance bersih di Rp 0, siap menerima saldo awal operasional riil.
            </p>
          </div>
        </div>

        {/* KARTU 2: FULL FACTORY RESET */}
        <div className="bg-white rounded-2xl border-2 border-rose-200/90 shadow-sm hover:shadow-md transition p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 px-3.5 py-1 bg-rose-600 text-white font-bold text-[10px] rounded-bl-xl uppercase tracking-wider shadow-2xs">
            ⚠️ Tindakan Kritis / Destruktif
          </div>

          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-slate-800">2. Full Reset (Setelan Pabrik Total)</h2>
                <p className="text-xs text-slate-500">Factory Reset / Instalasi Ulang Bersih Total</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed mt-3 mb-4">
              Menghapus <strong>SELURUH</strong> data aplikasi tanpa terkecuali, termasuk modifikasi COA kustom dan staf pengguna tambahan, lalu mengembalikan sistem ke seeder standar pabrik bawaan.
            </p>

            {/* Checklist Comparison */}
            <div className="space-y-3 bg-rose-50/40 p-4 rounded-xl border border-rose-200 text-xs mb-6">
              <div>
                <div className="font-bold text-rose-900 flex items-center gap-1.5 mb-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>KONDISI PASCA-FULL RESET:</span>
                </div>
                <ul className="space-y-1 text-slate-700 pl-5 list-disc text-[11.5px] leading-relaxed">
                  <li>Seluruh data transaksi operasional, produksi, dan akuntansi dibersihkan.</li>
                  <li>Seluruh staf pengguna kustom dihapus; akun login dipulihkan ke default: <strong>admin / admin123</strong>.</li>
                  <li>Seluruh modifikasi akun COA dikembalikan ke Bagan Akun Standar SAK EMKM.</li>
                  <li>Parameter dikembalikan ke daftar bawaan standar pabrik.</li>
                  <li>Profil perusahaan dan pengaturan mapping akun di-reset ke nilai default.</li>
                  <li>Tabel Supabase (jika terhubung) akan di-purge dan di-seed ulang secara simultan.</li>
                </ul>
              </div>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => openConfirmModal('FULL_RESET')}
              className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition shadow-xs flex items-center justify-center gap-2"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Eksekusi Full Factory Reset</span>
            </button>
            <p className="text-[10.5px] text-slate-400 text-center mt-2">
              Gunakan opsi ini hanya jika ingin memulai sistem dari nol murni seperti aplikasi baru.
            </p>
          </div>
        </div>
      </div>

      {/* Confirmation Modal with Type-to-Confirm */}
      {confirmModal.isOpen && confirmModal.mode && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${
                confirmModal.mode === 'TRANSACTIONS_ONLY' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
              }`}>
                {confirmModal.mode === 'TRANSACTIONS_ONLY' ? <RotateCcw className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
              </div>
              <div>
                <h3 className="font-black text-slate-900 text-base">
                  {confirmModal.mode === 'TRANSACTIONS_ONLY' ? 'Konfirmasi Reset Data Transaksi Saja' : 'Konfirmasi Full Factory Reset'}
                </h3>
                <p className="text-xs text-slate-500">Tindakan ini permanen dan akan menghapus data terpilih.</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs text-slate-700 mb-4 space-y-2">
              <p>
                {confirmModal.mode === 'TRANSACTIONS_ONLY'
                  ? 'Seluruh order, SPK produksi, jurnal umum, hutang/piutang, dan stok bergerak akan dihapus bersih. Master data (COA, Parameter, User) tetap aman.'
                  : 'Seluruh data transaksi dan modifikasi master data akan dihapus. Akun login akan kembali ke default (admin / admin123).'}
              </p>
              {autoBackup && (
                <div className="text-emerald-700 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>File cadangan darurat (JSON) akan otomatis diunduh sebelum penghapusan.</span>
                </div>
              )}
            </div>

            {/* Type-to-confirm Box */}
            <div className="space-y-1.5 mb-5">
              <label className="block text-xs font-bold text-slate-800">
                Untuk konfirmasi, silakan ketik teks berikut di bawah:
              </label>
              <div className="p-2 rounded bg-slate-100 font-mono text-center text-xs font-bold text-rose-700 select-all border border-slate-200">
                {expectedText}
              </div>
              <input
                type="text"
                autoFocus
                placeholder={`Ketik "${expectedText}" di sini...`}
                value={confirmModal.typedText}
                onChange={e => setConfirmModal({ ...confirmModal, typedText: e.target.value })}
                className="w-full text-xs font-mono p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={isProcessingReset}
                onClick={() => setConfirmModal({ isOpen: false, mode: null, typedText: '' })}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={!isTypeValid || isProcessingReset}
                onClick={handleExecuteReset}
                className={`px-5 py-2 text-xs font-bold text-white rounded-xl transition flex items-center gap-1.5 shadow-xs disabled:opacity-40 disabled:cursor-not-allowed ${
                  confirmModal.mode === 'TRANSACTIONS_ONLY'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {isProcessingReset ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sedang Membersihkan...</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-4 h-4" />
                    <span>Konfirmasi & Eksekusi Reset</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

