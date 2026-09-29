import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Building2,
  Upload,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  Trash2,
  ArrowRight,
  ArrowLeftRight,
  Search,
  Check,
  X,
  Plus,
  HelpCircle,
  TrendingDown,
  TrendingUp,
  Sliders,
  DollarSign
} from 'lucide-react';
import {
  BankStatementItem,
  BankReconSession,
  BankReconSummary,
  JenisPenyesuaianBank,
  AkunItem
} from '../../types';
import {
  getBankReconSessions,
  getBankReconSessionById,
  saveBankReconSession,
  deleteBankReconSession,
  parseBankCsv,
  executeAutoMatchBankRecon,
  matchBankStatementItem,
  unmatchBankStatementItem,
  createBankAdjustmentJournal,
  getBankReconSummary,
  getListAkun,
  getJurnalData,
  formatRupiah
} from '../../services/store';

export default function RekonsiliasiBankView() {
  const [sessions, setSessions] = useState<BankReconSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'semua' | 'unmatched' | 'matched'>('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<'BCA' | 'MANDIRI' | 'GENERIC'>('BCA');

  // New Session / Upload Modal State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [newSessionBankAcc, setNewSessionBankAcc] = useState('1103');
  const [newSessionBulan, setNewSessionBulan] = useState(new Date().getMonth() + 1);
  const [newSessionTahun, setNewSessionTahun] = useState(new Date().getFullYear());
  const [newSessionSaldoAwal, setNewSessionSaldoAwal] = useState<number>(0);
  const [newSessionSaldoAkhir, setNewSessionSaldoAkhir] = useState<number>(0);
  const [csvFileContent, setCsvFileContent] = useState<string>('');
  const [csvFileName, setCsvFileName] = useState<string>('');

  // Adjustment Modal State
  const [isAdjModalOpen, setIsAdjModalOpen] = useState(false);
  const [adjTargetItem, setAdjTargetItem] = useState<BankStatementItem | null>(null);
  const [adjJenis, setAdjJenis] = useState<JenisPenyesuaianBank>('BIAYA_ADMIN');
  const [adjAkunLawan, setAdjAkunLawan] = useState<string>('5208');
  const [adjKeterangan, setAdjKeterangan] = useState<string>('');

  // Toast
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const loadData = () => {
    const list = getBankReconSessions();
    setSessions(list);
    if (list.length > 0 && !activeSessionId) {
      setActiveSessionId(list[0].id);
    }
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('bank_recon_updated', handleUpdate);
    window.addEventListener('store_updated', handleUpdate);
    return () => {
      window.removeEventListener('bank_recon_updated', handleUpdate);
      window.removeEventListener('store_updated', handleUpdate);
    };
  }, []);

  const activeSession = useMemo(() => {
    return sessions.find(s => s.id === activeSessionId);
  }, [sessions, activeSessionId]);

  const reconSummary: BankReconSummary = useMemo(() => {
    if (!activeSessionId) {
      return {
        saldoRekeningKoran: 0,
        saldoBukuBesar: 0,
        totalMatchedDebit: 0,
        totalMatchedKredit: 0,
        totalUnmatchedKoran: 0,
        totalUnmatchedBuku: 0,
        selisihRekon: 0,
        status: 'BALANCE'
      };
    }
    return getBankReconSummary(activeSessionId);
  }, [activeSession, activeSessionId]);

  const bankAccounts = useMemo(() => {
    return getListAkun().filter(a => a.kategori === 'Aset' && a.headerDetail === 'Detail' && a.kode.startsWith('110'));
  }, []);

  const allAccounts = useMemo(() => {
    return getListAkun().filter(a => a.headerDetail === 'Detail');
  }, []);

  // Filtered Items in current session
  const filteredStatementItems = useMemo(() => {
    if (!activeSession) return [];
    return activeSession.items.filter(item => {
      if (activeTab === 'matched' && item.statusRekon === 'UNMATCHED') return false;
      if (activeTab === 'unmatched' && item.statusRekon !== 'UNMATCHED') return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchKet = item.keterangan.toLowerCase().includes(q);
        const matchRef = (item.matchedRef || '').toLowerCase().includes(q);
        if (!matchKet && !matchRef) return false;
      }
      return true;
    });
  }, [activeSession, activeTab, searchQuery]);

  // Handle CSV File Read
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = evt => {
      const content = evt.target?.result as string;
      setCsvFileContent(content);
    };
    reader.readAsText(file);
  };

  // Preload Sample BCA CSV for testing
  const handleLoadSampleBca = () => {
    const sample = `Tanggal,Keterangan,Cabang,Jumlah,Tipe,Saldo
2026-09-02,TRANSFER CR PEMBAYARAN KAIN INVOICE 001,0123,25000000,CR,75000000
2026-09-05,TARIKAN TUNAI OPERASIONAL,0123,5000000,DB,70000000
2026-09-10,TRANSFER CR DP PESANAN SERAGAM,0123,15000000,CR,85000000
2026-09-18,PEMBELIAN BAHAN BENANG SUPPLIER,0123,7500000,DB,77500000
2026-09-30,BIAYA ADM REKENING BULANAN,0123,17500,DB,77482500
2026-09-30,BUNGA JASA GIRO TABUNGAN,0123,65000,CR,77547500`;
    setCsvFileContent(sample);
    setCsvFileName('sample_mutasi_bca_september.csv');
    setNewSessionSaldoAwal(50000000);
    setNewSessionSaldoAkhir(77547500);
    showNotification('success', 'Sampel mutasi Bank BCA berhasil dimuat!');
  };

  // Submit New Session & Parse CSV
  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFileContent.trim()) {
      showNotification('error', 'Silakan pilih berkas CSV mutasi rekening koran atau muat data sampel.');
      return;
    }

    const parseRes = parseBankCsv(csvFileContent, selectedFormat);
    if (!parseRes.success || parseRes.items.length === 0) {
      showNotification('error', parseRes.message || 'Gagal mengekstrak data CSV.');
      return;
    }

    const bankAcc = bankAccounts.find(a => a.kode === newSessionBankAcc);
    const monthNames = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

    const sessionId = `RECON-${newSessionBankAcc}-${newSessionTahun}-${String(newSessionBulan).padStart(2, '0')}`;
    const newSession: BankReconSession = {
      id: sessionId,
      kodeAkunBank: newSessionBankAcc,
      namaBank: bankAcc?.nama || 'Bank',
      nomorRekening: 'BCA-8899-7721',
      periodeBulan: newSessionBulan,
      periodeTahun: newSessionTahun,
      periodeLabel: `${monthNames[newSessionBulan]} ${newSessionTahun}`,
      saldoAwalKoran: newSessionSaldoAwal,
      saldoAkhirKoran: newSessionSaldoAkhir,
      saldoBukuBesar: 0,
      items: parseRes.items,
      totalMutasiDebitKoran: parseRes.items.reduce((acc, i) => acc + i.debit, 0),
      totalMutasiKreditKoran: parseRes.items.reduce((acc, i) => acc + i.kredit, 0),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    saveBankReconSession(newSession);
    setActiveSessionId(sessionId);
    setIsUploadModalOpen(false);
    showNotification('success', `Sesi rekonsiliasi ${newSession.namaBank} berhasil dibuat dengan ${parseRes.items.length} mutasi.`);

    // Otomatis jalankan matching engine
    executeAutoMatchBankRecon(sessionId);
    loadData();
  };

  // Run Auto-Match Engine
  const handleRunAutoMatch = () => {
    if (!activeSessionId) return;
    const res = executeAutoMatchBankRecon(activeSessionId);
    if (res.status === 'success') {
      showNotification('success', res.message);
      loadData();
    } else {
      showNotification('error', res.message);
    }
  };

  // Open Adjustment Modal
  const handleOpenAdjModal = (item: BankStatementItem) => {
    setAdjTargetItem(item);
    if (item.debit > 0) {
      setAdjJenis('BIAYA_ADMIN');
      setAdjAkunLawan('5208'); // Beban Administrasi Bank
      setAdjKeterangan(`Biaya Administrasi Bank: ${item.keterangan}`);
    } else {
      setAdjJenis('BUNGA_BANK');
      setAdjAkunLawan('4202'); // Pendapatan Bunga Bank
      setAdjKeterangan(`Pendapatan Bunga Bank: ${item.keterangan}`);
    }
    setIsAdjModalOpen(true);
  };

  // Submit Adjustment
  const handleSubmitAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSessionId || !adjTargetItem) return;

    const res = createBankAdjustmentJournal(activeSessionId, adjTargetItem.id, {
      jenis: adjJenis,
      kodeAkunLawan: adjAkunLawan,
      keterangan: adjKeterangan,
      tanggal: adjTargetItem.tanggal
    });

    if (res.status === 'success') {
      showNotification('success', res.message);
      setIsAdjModalOpen(false);
      loadData();
    } else {
      showNotification('error', res.message);
    }
  };

  // Unmatch Item
  const handleUnmatch = (bankItemId: string) => {
    if (!activeSessionId) return;
    const res = unmatchBankStatementItem(activeSessionId, bankItemId);
    if (res.status === 'success') {
      showNotification('success', res.message);
      loadData();
    } else {
      showNotification('error', res.message);
    }
  };

  // Delete Session
  const handleDeleteSession = (id: string) => {
    if (window.confirm('Hapus sesi rekonsiliasi bank ini beserta riwayat pencocokannya?')) {
      const res = deleteBankReconSession(id);
      if (res.status === 'success') {
        showNotification('success', res.message);
        const rem = sessions.filter(s => s.id !== id);
        setActiveSessionId(rem.length > 0 ? rem[0].id : '');
        loadData();
      }
    }
  };

  return (
    <div className="space-y-6 p-4 max-w-7xl mx-auto">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border text-sm font-medium ${
            notification.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : 'bg-rose-50 text-rose-800 border-rose-300'
          }`}
        >
          {notification.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <AlertTriangle className="w-5 h-5 text-rose-600" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
              <Building2 className="w-6 h-6" />
            </span>
            <h1 className="text-2xl font-bold text-slate-800">Integrasi & Rekonsiliasi Bank</h1>
          </div>
          <p className="text-sm text-slate-500">
            Impor mutasi rekening koran (.CSV), pencocokan semi-otomatis dengan jurnal kas/bank, dan posting penyesuaian biaya administrasi & bunga bank.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeSession && (
            <button
              onClick={handleRunAutoMatch}
              className="flex items-center gap-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors shadow-xs"
              title="Jalankan algoritma pencocokan nominal dan tanggal"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Cocokkan Otomatis (Auto-Match)</span>
            </button>
          )}

          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-xs"
          >
            <Upload className="w-4 h-4" />
            <span>Impor Mutasi CSV Baru</span>
          </button>
        </div>
      </div>

      {/* Sesi Selection Bar */}
      {sessions.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Pilih Sesi Rekon:</span>
            <select
              value={activeSessionId}
              onChange={e => setActiveSessionId(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {sessions.map(s => (
                <option key={s.id} value={s.id}>
                  {s.namaBank} ({s.kodeAkunBank}) - Periode {s.periodeLabel}
                </option>
              ))}
            </select>
          </div>

          {activeSession && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleDeleteSession(activeSession.id)}
                className="px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg font-medium transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Sesi</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center space-y-4">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto">
            <Upload className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto">
            <h3 className="text-base font-bold text-slate-800">Belum Ada Sesi Rekonsiliasi Bank</h3>
            <p className="text-xs text-slate-500 mt-1">
              Impor berkas rekening koran (.CSV) dari internet banking BCA, Mandiri, atau format bank lainnya untuk mulai mencocokkan mutasi kas.
            </p>
          </div>
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold inline-flex items-center gap-2 shadow-xs"
          >
            <Upload className="w-4 h-4" />
            <span>Mulai Impor Mutasi Rekening Koran</span>
          </button>
        </div>
      )}

      {/* Summary Cards */}
      {activeSession && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Saldo Rekening Koran
            </div>
            <div className="text-xl font-bold text-slate-800">
              {formatRupiah(reconSummary.saldoRekeningKoran)}
            </div>
            <p className="text-xs text-slate-400 mt-1">Saldo akhir menurut cetakan mutasi bank</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Saldo Buku Kas Sistem
            </div>
            <div className="text-xl font-bold text-indigo-700">
              {formatRupiah(reconSummary.saldoBukuBesar)}
            </div>
            <p className="text-xs text-slate-400 mt-1">Saldo buku besar akun {activeSession.kodeAkunBank}</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Mutasi Terverifikasi (Matched)
            </div>
            <div className="text-xl font-bold text-emerald-600">
              {activeSession.items.filter(i => i.statusRekon === 'MATCHED' || i.statusRekon === 'ADJUSTED').length} / {activeSession.items.length} Baris
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {Math.round(
                (activeSession.items.filter(i => i.statusRekon === 'MATCHED' || i.statusRekon === 'ADJUSTED').length /
                  Math.max(1, activeSession.items.length)) *
                  100
              )}
              % transaksi klir
            </p>
          </div>

          <div
            className={`p-5 rounded-xl border shadow-xs ${
              reconSummary.status === 'BALANCE'
                ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                : 'bg-amber-50/70 border-amber-300 text-amber-950'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider">Status Rekonsiliasi</span>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  reconSummary.status === 'BALANCE'
                    ? 'bg-emerald-200 text-emerald-900'
                    : 'bg-amber-200 text-amber-900'
                }`}
              >
                {reconSummary.status}
              </span>
            </div>
            <div className="text-xl font-bold">
              {formatRupiah(reconSummary.selisihRekon)}
            </div>
            <p className="text-xs mt-1 opacity-80">
              {reconSummary.status === 'BALANCE'
                ? 'Sempurna! Selisih saldo bank dan buku kas Rp 0.'
                : 'Terdapat transaksi yang belum dicocokkan atau memerlukan penyesuaian.'}
            </p>
          </div>
        </div>
      )}

      {/* Main Reconciliation Table */}
      {activeSession && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          {/* Tabs & Search */}
          <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('semua')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === 'semua'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Semua Mutasi ({activeSession.items.length})
              </button>
              <button
                onClick={() => setActiveTab('unmatched')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  activeTab === 'unmatched'
                    ? 'bg-amber-600 text-white'
                    : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>Belum Klir (Unmatched)</span>
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-100 text-amber-900">
                  {activeSession.items.filter(i => i.statusRekon === 'UNMATCHED').length}
                </span>
              </button>
              <button
                onClick={() => setActiveTab('matched')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  activeTab === 'matched'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>Sudah Cocok (Matched)</span>
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 text-emerald-900">
                  {activeSession.items.filter(i => i.statusRekon === 'MATCHED' || i.statusRekon === 'ADJUSTED').length}
                </span>
              </button>
            </div>

            <div className="relative w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari keterangan mutasi bank..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4">Tanggal Bank</th>
                  <th className="py-3 px-4">Keterangan Mutasi Bank (.CSV)</th>
                  <th className="py-3 px-4 text-right">Uang Keluar / Debit (Rp)</th>
                  <th className="py-3 px-4 text-right">Uang Masuk / Kredit (Rp)</th>
                  <th className="py-3 px-4 text-center">Status Rekon</th>
                  <th className="py-3 px-4">Referensi Jurnal Kas Cocok</th>
                  <th className="py-3 px-4 text-center">Tindakan Penyesuaian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStatementItems.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Tidak ada mutasi yang cocok dengan filter.
                    </td>
                  </tr>
                ) : (
                  filteredStatementItems.map(item => (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50 transition-colors ${
                        item.statusRekon === 'UNMATCHED' ? 'bg-amber-50/20' : ''
                      }`}
                    >
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap font-medium">
                        {item.tanggal}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800">
                        {item.keterangan}
                        {item.catatanPenyesuaian && (
                          <div className="text-[10px] text-indigo-600 mt-0.5">
                            {item.catatanPenyesuaian}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-rose-600">
                        {item.debit > 0 ? formatRupiah(item.debit) : '-'}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-emerald-600">
                        {item.kredit > 0 ? formatRupiah(item.kredit) : '-'}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            item.statusRekon === 'MATCHED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : item.statusRekon === 'ADJUSTED'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {item.statusRekon}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                        {item.matchedRef ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-emerald-700 font-bold">{item.matchedRef}</span>
                            <button
                              onClick={() => handleUnmatch(item.id)}
                              className="text-slate-400 hover:text-rose-600 p-0.5"
                              title="Batalkan Cocok"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Belum terhubung</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {item.statusRekon === 'UNMATCHED' ? (
                          <button
                            onClick={() => handleOpenAdjModal(item)}
                            className="px-2.5 py-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-md transition-colors"
                          >
                            + Buat Jurnal Penyesuaian
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400 flex items-center justify-center gap-1">
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Tercatat</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Upload CSV Mutasi Bank Baru */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-600" />
                <span>Impor Berkas Rekening Koran (.CSV)</span>
              </h3>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Akun Bank di Sistem</label>
                  <select
                    value={newSessionBankAcc}
                    onChange={e => setNewSessionBankAcc(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-800"
                  >
                    {bankAccounts.map(a => (
                      <option key={a.kode} value={a.kode}>
                        {a.kode} - {a.nama}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Format Format Bank</label>
                  <select
                    value={selectedFormat}
                    onChange={e => setSelectedFormat(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-medium"
                  >
                    <option value="BCA">BCA (KlikBCA / myBCA CSV)</option>
                    <option value="MANDIRI">Bank Mandiri (MCM / Kopra)</option>
                    <option value="GENERIC">Format CSV Standar (Tgl, Ket, Debit, Kredit)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Masa Bulan</label>
                  <select
                    value={newSessionBulan}
                    onChange={e => setNewSessionBulan(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    {[
                      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
                    ].map((m, idx) => (
                      <option key={idx + 1} value={idx + 1}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tahun Periode</label>
                  <select
                    value={newSessionTahun}
                    onChange={e => setNewSessionTahun(Number(e.target.value))}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    {[2025, 2026, 2027].map(yr => (
                      <option key={yr} value={yr}>{yr}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Saldo Awal Koran (Rp)</label>
                  <input
                    type="number"
                    value={newSessionSaldoAwal || ''}
                    onChange={e => setNewSessionSaldoAwal(Number(e.target.value))}
                    placeholder="0"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Saldo Akhir Koran (Rp)</label>
                  <input
                    type="number"
                    value={newSessionSaldoAkhir || ''}
                    onChange={e => setNewSessionSaldoAkhir(Number(e.target.value))}
                    placeholder="0"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold"
                  />
                </div>
              </div>

              {/* Upload Zone */}
              <div className="space-y-2 pt-2">
                <label className="block font-semibold text-slate-700">Berkas Rekening Koran (.CSV)</label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-xl p-6 text-center cursor-pointer bg-slate-50/50 hover:bg-indigo-50/20 transition-colors"
                >
                  <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="font-semibold text-slate-700">
                    {csvFileName ? csvFileName : 'Pilih berkas CSV atau seret ke sini'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Mendukung berkas ekspor CSV dari internet banking BCA, Mandiri, BNI, BRI.
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Sampel Cepat */}
              <div className="flex items-center justify-between bg-indigo-50 p-3 rounded-lg border border-indigo-200">
                <span className="text-indigo-900 font-medium">Ingin mencoba langsung tanpa upload?</span>
                <button
                  type="button"
                  onClick={handleLoadSampleBca}
                  className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-semibold text-xs shadow-2xs"
                >
                  Muat Sampel BCA
                </button>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-100 rounded-lg font-medium text-slate-700 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold shadow-xs transition-colors"
                >
                  Proses & Rekonsiliasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Jurnal Penyesuaian Bank */}
      {isAdjModalOpen && adjTargetItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
            <div className="flex items-center justify-between p-5 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-800">
                Jurnal Penyesuaian Rekonsiliasi Bank
              </h3>
              <button
                onClick={() => setIsAdjModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitAdjustment} className="p-6 space-y-4 text-xs">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1">
                <div className="text-slate-500 font-medium">Transaksi Rekening Koran:</div>
                <div className="font-bold text-slate-800">{adjTargetItem.keterangan}</div>
                <div className="font-semibold text-indigo-700">
                  Nominal: {formatRupiah(adjTargetItem.debit > 0 ? adjTargetItem.debit : adjTargetItem.kredit)}
                  {' '}({adjTargetItem.debit > 0 ? 'Pengeluaran Bank' : 'Penerimaan Bank'})
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Jenis Penyesuaian</label>
                <select
                  value={adjJenis}
                  onChange={e => {
                    const val = e.target.value as JenisPenyesuaianBank;
                    setAdjJenis(val);
                    if (val === 'BIAYA_ADMIN') setAdjAkunLawan('5208');
                    else if (val === 'BUNGA_BANK') setAdjAkunLawan('4202');
                    else if (val === 'TRANSFER_MASUK') setAdjAkunLawan('1104');
                    else if (val === 'TRANSFER_KELUAR') setAdjAkunLawan('2101');
                  }}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-medium"
                >
                  <option value="BIAYA_ADMIN">Biaya Administrasi Bank (Beban Operasional)</option>
                  <option value="BUNGA_BANK">Pendapatan Bunga / Jasa Giro Bank</option>
                  <option value="TRANSFER_MASUK">Pelunasan Piutang / Transfer Masuk Tak Dikenal</option>
                  <option value="TRANSFER_KELUAR">Pembayaran Hutang / Pengeluaran Lain</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Akun Lawan Penyesuaian (COA)
                </label>
                <select
                  value={adjAkunLawan}
                  onChange={e => setAdjAkunLawan(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-medium"
                >
                  {allAccounts.map(a => (
                    <option key={a.kode} value={a.kode}>
                      {a.kode} - {a.nama} ({a.kategori})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Keterangan Jurnal</label>
                <input
                  type="text"
                  value={adjKeterangan}
                  onChange={e => setAdjKeterangan(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAdjModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-100 rounded-lg font-medium text-slate-700 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold shadow-xs transition-colors"
                >
                  Posting Jurnal & Cocokkan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
