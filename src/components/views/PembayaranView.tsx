import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  simpanPembayaran,
  getOrderList,
  getPengadaanList,
  getListAkun,
  getJurnalListForUI,
  editJurnalManual,
  hapusJurnalManual,
  hasPermission,
  createApprovalRequest,
  getAccountMapping
} from '../../services/store';
import {
  CreditCard,
  ArrowRightLeft,
  Search,
  CheckCircle,
  ChevronDown,
  Filter,
  Plus,
  Edit3,
  Trash2,
  ArrowLeft,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  ListFilter,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Lock,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Info
} from 'lucide-react';
import { OrderItem, PengadaanItem, AkunItem, JurnalGrouped } from '../../types';
import { ConfirmModal } from '../ConfirmModal';

interface PembayaranViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  initialKodeRef?: string;
  currentUserRole?: string;
  currentUserName?: string;
}

interface OpenRefOption {
  code: string;
  title: string;
  subtitle: string;
  type: 'terima' | 'bayar';
  sisaNominal: number;
  statusTag: string;
}

export const PembayaranView: React.FC<PembayaranViewProps> = ({
  showToast,
  initialKodeRef,
  currentUserRole,
  currentUserName
}) => {
  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [selectedJurnalId, setSelectedJurnalId] = useState<string>('');

  const [tipe, setTipe] = useState<'terima' | 'bayar'>('terima');
  const [kodeRef, setKodeRef] = useState<string>(initialKodeRef || '');
  const [akunTarget, setAkunTarget] = useState<string>('1102');
  const [nominal, setNominal] = useState<string>('');
  const [keterangan, setKeterangan] = useState<string>('');
  const [tanggal, setTanggal] = useState<string>(new Date().toISOString().slice(0, 10));
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Filter & Pagination States
  const [tableSearchTerm, setTableSearchTerm] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [pageSize, setPageSize] = useState<'25' | '50' | '100' | 'all'>('25');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Search & Dropdown State in Form
  const [searchQuery, setSearchQuery] = useState<string>(initialKodeRef || '');
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Table list state
  const [jurnalList, setJurnalList] = useState<JurnalGrouped[]>([]);

  // Data lists for form references
  const [openRefs, setOpenRefs] = useState<OpenRefOption[]>([]);
  const [kasAccounts, setKasAccounts] = useState<AkunItem[]>([]);

  // Delete Modal State
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; idJurnal: string | null }>({
    isOpen: false,
    idJurnal: null
  });

  const loadData = () => {
    // Load Kas & Pembayaran entries from Jurnal
    const allJurnals = getJurnalListForUI();
    // Filter for Kas / Pembayaran entries (PELUNASAN, BAYAR_HUTANG, or transactions touching 1101/1102/1104/2101)
    const kasEntries = allJurnals.filter(
      j =>
        j.tipeJurnal === 'PELUNASAN' ||
        j.tipeJurnal === 'BAYAR_HUTANG' ||
        j.tipeJurnal === 'KAS' ||
        (j.akunDebit && ['1101', '1102'].includes(j.akunDebit.kode)) ||
        (j.akunKredit && ['1101', '1102'].includes(j.akunKredit.kode))
    );
    setJurnalList(kasEntries);

    // Load Open / Unpaid Orders
    const orders: OrderItem[] = getOrderList();
    const openOrdersList: OpenRefOption[] = orders
      .filter(o => o.Status !== 'SELESAI' || (o.Harga_Jual || 0) - (o.DP || 0) > 0)
      .map(o => {
        const total = o.Harga_Jual || 0;
        const dp = o.DP || 0;
        const sisa = Math.max(0, total - dp);
        return {
          code: o.Kode_Order,
          title: `Order #${o.Kode_Order} - ${o.Jenis_Pakaian} (${o.Kategori_Pemesan})`,
          subtitle: `Total Jual: Rp ${total.toLocaleString('id-ID')} | Terbayar: Rp ${dp.toLocaleString('id-ID')}`,
          type: 'terima',
          sisaNominal: sisa > 0 ? sisa : total,
          statusTag: o.Status || 'PROSES / BELUM LUNAS'
        };
      });

    // Load Open / Unpaid Material Acquisitions (Pengadaan)
    const pengadaan: PengadaanItem[] = getPengadaanList();
    const openPengadaanList: OpenRefOption[] = pengadaan
      .filter(b => b.Status !== 'LUNAS')
      .map(b => {
        const estTotal = b.Nominal_Porsi || b.Jml_Cutting_Pcs * b.Harga_Per_Pcs || 0;
        return {
          code: b.Kode_Bahan,
          title: `Bahan ${b.Kode_Bahan} - ${b.Jenis_Bahan} (${b.Supplier})`,
          subtitle: `Tagihan Supplier: Rp ${estTotal.toLocaleString('id-ID')}`,
          type: 'bayar',
          sisaNominal: estTotal,
          statusTag: b.Status || 'PROSES / BELUM LUNAS'
        };
      });

    const combined = [...openOrdersList, ...openPengadaanList];
    setOpenRefs(combined);

    // Load Kas / Bank accounts
    const akuns = getListAkun();
    const kasBank = akuns.filter(
      a => (a.kategori === 'Aset' || ['1101', '1102', '1103', '1104', '1105'].includes(a.kode)) && a.headerDetail !== 'Header'
    );
    setKasAccounts(kasBank.length > 0 ? kasBank : akuns.filter(a => a.headerDetail !== 'Header'));

    if (kasBank.length > 0 && !akunTarget) {
      setAkunTarget(kasBank[0].kode);
    }
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('store_updated', handleUpdate);
    return () => window.removeEventListener('store_updated', handleUpdate);
  }, []);

  useEffect(() => {
    if (initialKodeRef) {
      setKodeRef(initialKodeRef);
      setSearchQuery(initialKodeRef);
      const match = openRefs.find(r => r.code.toLowerCase() === initialKodeRef.toLowerCase());
      if (match) {
        setTipe(match.type);
        setNominal(String(match.sisaNominal));
      }
      setMode('form');
    }
  }, [initialKodeRef, openRefs]);

  // Click outside listener for dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpenAdd = () => {
    setIsEdit(false);
    setSelectedJurnalId('');
    setTipe('terima');
    setKodeRef('');
    setSearchQuery('');
    setNominal('');
    setKeterangan('');
    setTanggal(new Date().toISOString().slice(0, 10));
    setMode('form');
  };

  const handleOpenEdit = (j: JurnalGrouped) => {
    setIsEdit(true);
    setSelectedJurnalId(j.idJurnal);
    setTanggal(j.tanggal || new Date().toISOString().slice(0, 10));
    setKodeRef(j.referensi || '');
    setSearchQuery(j.referensi || '');
    setKeterangan(j.keterangan || '');
    setNominal(String(j.nominal || 0));

    // Determine type and target account
    const mapConfig = getAccountMapping();
    const piutangCode = mapConfig.piutangUsaha || '1104';
    if (j.tipeJurnal === 'PELUNASAN' || j.akunKredit?.kode === piutangCode) {
      setTipe('terima');
      setAkunTarget(j.akunDebit?.kode || '1102');
    } else {
      setTipe('bayar');
      setAkunTarget(j.akunKredit?.kode || '1102');
    }

    setMode('form');
  };

  const filteredOptions = openRefs.filter(
    item =>
      item.type === tipe &&
      (item.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSelectOption = (opt: OpenRefOption) => {
    setKodeRef(opt.code);
    setSearchQuery(opt.code);
    setTipe(opt.type);
    if (opt.sisaNominal > 0) {
      setNominal(String(opt.sisaNominal));
    }
    setIsDropdownOpen(false);
    showToast(
      `Referensi ${opt.code} dipilih. Sisa nominal auto-fill: Rp ${opt.sisaNominal.toLocaleString('id-ID')}`,
      'info'
    );
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    setKodeRef(val);
    setIsDropdownOpen(true);
  };

  // Live Strict Double-Entry Balance Calculation
  const nominalNum = parseFloat(nominal) || 0;
  const mapConfig = getAccountMapping();
  const counterAkunKode = tipe === 'terima' ? (mapConfig.piutangUsaha || '1104') : (mapConfig.hutangUsaha || '2101');
  const targetAkunObj = kasAccounts.find(a => a.kode === akunTarget);
  const counterAkunObj = kasAccounts.find(a => a.kode === counterAkunKode) || { kode: counterAkunKode, nama: tipe === 'terima' ? 'Piutang Usaha' : 'Hutang Usaha' };
  const isStrictDoubleEntryBalanced = nominalNum > 0 && !!akunTarget && !!counterAkunKode && akunTarget !== counterAkunKode && !!kodeRef.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isStrictDoubleEntryBalanced) {
      if (!kodeRef.trim()) {
        showToast('Pilih atau ketik Kode Referensi terlebih dahulu.', 'error');
        return;
      }
      if (nominalNum <= 0) {
        showToast('[BLOKIR STRICT DOUBLE-ENTRY] Nominal transaksi harus lebih besar dari 0.', 'error');
        return;
      }
      if (akunTarget === counterAkunKode) {
        showToast('[BLOKIR STRICT DOUBLE-ENTRY] Akun Debit dan Akun Kredit tidak boleh sama.', 'error');
        return;
      }
      showToast('[BLOKIR STRICT DOUBLE-ENTRY] Jurnal tidak seimbang atau data belum lengkap.', 'error');
      return;
    }

    setIsLoading(true);

    if (isEdit) {
      // Editing existing journal
      const mapConfig = getAccountMapping();
      const canDirectEdit = hasPermission(currentUserRole, 'action_edit_direct');
      const akunDebitVal = tipe === 'terima' ? akunTarget : (mapConfig.hutangUsaha || '2101');
      const akunKreditVal = tipe === 'terima' ? (mapConfig.piutangUsaha || '1104') : akunTarget;
      const ketVal =
        keterangan ||
        (tipe === 'terima'
          ? `Terima Pembayaran ${kodeRef}`
          : `Bayar Hutang Supplier ${kodeRef}`);

      const payloadData = {
        idJurnal: selectedJurnalId,
        tanggal,
        nominal,
        keterangan: ketVal,
        akunDebit: akunDebitVal,
        akunKredit: akunKreditVal
      };

      if (!canDirectEdit) {
        const reqRes = createApprovalRequest({
          targetType: 'PEMBAYARAN',
          actionType: 'EDIT',
          targetId: selectedJurnalId,
          targetTitle: `Edit Transaksi Pembayaran Kas ${selectedJurnalId}`,
          requestedBy: currentUserName || currentUserRole || 'Staff',
          payload: payloadData
        });
        setIsLoading(false);
        showToast(reqRes.message, 'info');
        setMode('list');
        loadData();
        return;
      }

      const res = editJurnalManual(payloadData);
      setIsLoading(false);

      if (res.status === 'success') {
        showToast(res.message, 'success');
        setMode('list');
        loadData();
      } else {
        showToast(res.message, 'error');
      }
    } else {
      // Saving new payment
      const res = await simpanPembayaran({
        tipe,
        kodeRef: kodeRef.trim(),
        akunTarget,
        nominal,
        tanggal,
        keterangan: keterangan.trim()
      });

      setIsLoading(false);
      if (res.status === 'success') {
        showToast(res.message, 'success');
        setKodeRef('');
        setSearchQuery('');
        setNominal('');
        setMode('list');
        loadData();
      } else {
        showToast(res.message, 'error');
      }
    }
  };

  const handleDeleteConfirm = () => {
    if (!deleteModal.idJurnal) return;
    const idJurnal = deleteModal.idJurnal;

    const canDirectDelete = hasPermission(currentUserRole, 'action_delete_direct');
    if (!canDirectDelete) {
      const reqRes = createApprovalRequest({
        targetType: 'PEMBAYARAN',
        actionType: 'DELETE',
        targetId: idJurnal,
        targetTitle: `Hapus Transaksi Kas ${idJurnal}`,
        requestedBy: currentUserName || currentUserRole || 'Staff'
      });
      setDeleteModal({ isOpen: false, idJurnal: null });
      showToast(reqRes.message, 'info');
      return;
    }

    const res = hapusJurnalManual(idJurnal);
    setDeleteModal({ isOpen: false, idJurnal: null });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Filter & Pagination Calculations
  const filteredJurnal = useMemo(() => {
    return jurnalList.filter(j => {
      if (!j) return false;

      // Date filter
      if (startDate && j.tanggal && j.tanggal < startDate) return false;
      if (endDate && j.tanggal && j.tanggal > endDate) return false;

      // Search keyword filter
      const q = tableSearchTerm.toLowerCase().trim();
      if (!q) return true;

      return (
        (j.idJurnal || '').toLowerCase().includes(q) ||
        (j.keterangan || '').toLowerCase().includes(q) ||
        (j.referensi || '').toLowerCase().includes(q) ||
        (j.akunDebit && (j.akunDebit.nama || '').toLowerCase().includes(q)) ||
        (j.akunDebit && (j.akunDebit.kode || '').toLowerCase().includes(q)) ||
        (j.akunKredit && (j.akunKredit.nama || '').toLowerCase().includes(q)) ||
        (j.akunKredit && (j.akunKredit.kode || '').toLowerCase().includes(q))
      );
    });
  }, [jurnalList, tableSearchTerm, startDate, endDate]);

  // Reset page when filter criteria change
  useEffect(() => {
    setCurrentPage(1);
  }, [startDate, endDate, tableSearchTerm, pageSize]);

  // Pagination calculations
  const totalItems = filteredJurnal.length;
  const pageSizeNumber = pageSize === 'all' ? (totalItems || 1) : parseInt(pageSize, 10);
  const totalPages = pageSize === 'all' ? 1 : Math.max(1, Math.ceil(totalItems / pageSizeNumber));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = pageSize === 'all' ? 0 : (safeCurrentPage - 1) * pageSizeNumber;
  const endIndex = pageSize === 'all' ? totalItems : Math.min(startIndex + pageSizeNumber, totalItems);
  const paginatedJurnal = useMemo(() => {
    return filteredJurnal.slice(startIndex, endIndex);
  }, [filteredJurnal, startIndex, endIndex]);

  // Summary Metrics of Filtered Data
  const totalPenerimaan = useMemo(() => {
    return filteredJurnal.filter(j => j.tipeJurnal === 'PELUNASAN' || j.akunKredit?.kode === '1104')
      .reduce((sum, j) => sum + (j.nominal || 0), 0);
  }, [filteredJurnal]);

  const totalPengeluaran = useMemo(() => {
    return filteredJurnal.filter(j => !(j.tipeJurnal === 'PELUNASAN' || j.akunKredit?.kode === '1104'))
      .reduce((sum, j) => sum + (j.nominal || 0), 0);
  }, [filteredJurnal]);

  const handleResetFilters = () => {
    setTableSearchTerm('');
    setStartDate('');
    setEndDate('');
    setPageSize('25');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto">
      {/* --- MODE LIST (TABEL UTAMA KAS & PEMBAYARAN) --- */}
      {mode === 'list' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Header Bar */}
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-teal-100 text-teal-700 rounded-xl">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-800">Kas & Pelunasan Pembayaran</h4>
                <p className="text-xs text-slate-500">
                  Daftar transaksi penerimaan kas (piutang order) dan pembayaran kas (hutang supplier).
                </p>
              </div>
            </div>

            <button
              id="btn-tambah-transaksi-kas"
              onClick={handleOpenAdd}
              className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 px-5 rounded-xl transition shadow-sm text-xs flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Transaksi Kas</span>
            </button>
          </div>

          {/* Filter Bar (Date, Keyword, Page Size) */}
          <div className="p-4 bg-slate-50/70 border-b border-slate-200 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              {/* Search Bar */}
              <div className="md:col-span-4">
                <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  Cari Kas (Ref, Keterangan, Akun)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={tableSearchTerm}
                    onChange={e => setTableSearchTerm(e.target.value)}
                    placeholder="Ketik kata kunci pencarian..."
                    className="w-full border-slate-300 rounded-xl pl-9 pr-8 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-teal-500 font-medium"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2 pointer-events-none" />
                  {tableSearchTerm && (
                    <button
                      onClick={() => setTableSearchTerm('')}
                      className="absolute right-2.5 top-1.5 text-slate-400 hover:text-slate-600 text-xs font-bold"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Date Filters */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Dari Tanggal
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full border-slate-300 rounded-xl px-2.5 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-teal-500 font-medium"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Sampai Tanggal
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="w-full border-slate-300 rounded-xl px-2.5 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-teal-500 font-medium"
                />
              </div>

              {/* Page Size Filter (all, 25, 50, 100) */}
              <div className="md:col-span-3 flex flex-col justify-end">
                <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                  <ListFilter className="w-3.5 h-3.5 text-slate-400" />
                  Tampilkan Baris
                </label>
                <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-300 shadow-xs">
                  {(['25', '50', '100', 'all'] as const).map(size => {
                    const label = size === 'all' ? 'Semua' : `${size}`;
                    const isActive = pageSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setPageSize(size);
                          setCurrentPage(1);
                        }}
                        className={`flex-1 py-1 px-1.5 text-xs font-bold rounded-lg transition text-center whitespace-nowrap ${
                          isActive
                            ? 'bg-teal-600 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Reset Button */}
              <div className="md:col-span-1 flex items-end">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  title="Reset Filter"
                  className="w-full p-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl transition flex items-center justify-center font-bold text-xs"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 text-xs">
              <div className="flex flex-wrap items-center gap-3 text-slate-600">
                <span>
                  Total Ditemukan: <strong className="text-slate-900">{totalItems}</strong> Transaksi
                </span>
                <span className="text-slate-300">|</span>
                <span>
                  Penerimaan: <strong className="text-teal-700">Rp {Math.round(totalPenerimaan).toLocaleString('id-ID')}</strong>
                </span>
                <span className="text-slate-300">|</span>
                <span>
                  Pengeluaran: <strong className="text-purple-700">Rp {Math.round(totalPengeluaran).toLocaleString('id-ID')}</strong>
                </span>
              </div>
              {(startDate || endDate || tableSearchTerm || pageSize !== '25') && (
                <div className="text-[11px] text-teal-800 font-semibold bg-teal-100/60 px-2 py-0.5 rounded-md">
                  Filter Aktif
                </div>
              )}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100/70 text-[11px] font-extrabold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Tgl & ID Jurnal</th>
                  <th className="py-3.5 px-4">Tipe Transaksi</th>
                  <th className="py-3.5 px-4">Kode Ref / Keterangan</th>
                  <th className="py-3.5 px-4">Akun Debit (+)</th>
                  <th className="py-3.5 px-4">Akun Kredit (-)</th>
                  <th className="py-3.5 px-4 text-right">Nominal (Rp)</th>
                  <th className="py-3.5 px-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {paginatedJurnal.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-slate-400">
                      <Wallet className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                      <p className="font-semibold text-slate-600">Belum Ada Transaksi Kas Sesuai Kriteria Filter</p>
                      <p className="text-[11px] text-slate-400">
                        Coba ubah kata kunci atau rentang tanggal filter.
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedJurnal.map(j => {
                    const isPenerimaan =
                      j.tipeJurnal === 'PELUNASAN' || j.akunKredit?.kode === '1104';
                    const isReversed = j.isReversed || j.status === 'REVERSED';
                    const isReversalEntry = j.isReversalEntry || j.tipeJurnal === 'JURNAL_PEMBALIK';

                    return (
                      <tr key={j.idJurnal} className={`transition ${isReversed ? 'bg-slate-50/80 text-slate-500' : isReversalEntry ? 'bg-purple-50/30 hover:bg-purple-50/50' : 'hover:bg-slate-50'}`}>
                        <td className="py-3.5 px-4 font-mono">
                          <span className={`font-bold ${isReversed ? 'line-through text-slate-400' : 'text-slate-800'}`}>{j.idJurnal}</span>
                          <div className="text-[10px] text-slate-400">{j.tanggal}</div>
                          {isReversed && (
                            <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                              <RotateCcw className="w-2.5 h-2.5" /> DIBALIK (REVERSED)
                            </span>
                          )}
                          {isReversalEntry && (
                            <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-300">
                              <ShieldCheck className="w-2.5 h-2.5" /> PEMBALIK (STORNO)
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          {isPenerimaan ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-200">
                              <ArrowDownLeft className="w-3 h-3 text-teal-600" /> Penerimaan Kas
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                              <ArrowUpRight className="w-3 h-3 text-purple-600" /> Pembayaran Kas
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-800 font-mono">
                            {j.referensi || '-'}
                          </div>
                          <div className="text-[11px] text-slate-500 line-clamp-1">
                            {j.keterangan}
                          </div>
                          {isReversed && j.reversalReason && (
                            <div className="text-[10px] text-rose-700 italic mt-0.5">
                              Alasan dibalik: {j.reversalReason}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`font-semibold ${isReversed ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                            {j.akunDebit ? `${j.akunDebit.kode} - ${j.akunDebit.nama}` : '-'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`font-semibold ${isReversed ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                            {j.akunKredit ? `${j.akunKredit.kode} - ${j.akunKredit.nama}` : '-'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                          <span className={isReversed ? 'line-through text-slate-400' : ''}>
                            Rp {j.nominal.toLocaleString('id-ID')}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          {isReversed ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-semibold bg-slate-100 px-2 py-1 rounded border border-slate-200">
                              <Lock className="w-3 h-3" /> Terkunci
                            </span>
                          ) : isReversalEntry ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-purple-700 font-semibold bg-purple-50 px-2 py-1 rounded border border-purple-200">
                              <ShieldCheck className="w-3 h-3" /> Audit Lock
                            </span>
                          ) : (
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => handleOpenEdit(j)}
                                className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg transition"
                                title="Edit & Koreksi Transaksi Kas"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() =>
                                  setDeleteModal({ isOpen: true, idJurnal: j.idJurnal })
                                }
                                className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg transition"
                                title="Terbitkan Jurnal Pembalik (Storno)"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span>
                Menampilkan <b>{totalItems > 0 ? startIndex + 1 : 0}</b> - <b>{endIndex}</b> dari <b>{totalItems}</b> transaksi
              </span>
              <span className="text-slate-300">|</span>
              <span>
                Halaman <b>{safeCurrentPage}</b> dari <b>{totalPages}</b>
              </span>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage(1)}
                  disabled={safeCurrentPage === 1}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  « Pertama
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={safeCurrentPage === 1}
                  className="p-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === totalPages || Math.abs(p - safeCurrentPage) <= 1)
                  .map((p, idx, arr) => {
                    const prevP = arr[idx - 1];
                    const showEllipsis = prevP && p - prevP > 1;
                    return (
                      <React.Fragment key={p}>
                        {showEllipsis && <span className="px-1 text-slate-400 text-xs">...</span>}
                        <button
                          type="button"
                          onClick={() => setCurrentPage(p)}
                          className={`w-7 h-7 text-xs font-bold rounded-lg transition ${
                            safeCurrentPage === p
                              ? 'bg-teal-600 text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {p}
                        </button>
                      </React.Fragment>
                    );
                  })}

                <button
                  type="button"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={safeCurrentPage === totalPages}
                  className="p-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={safeCurrentPage === totalPages}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Terakhir »
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- MODE FORM (TAMBAH / EDIT TRANSAKSI KAS) --- */}
      {mode === 'form' && (
        <div className="max-w-3xl bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 mx-auto space-y-6">
          <div className="border-b border-slate-200 pb-4 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-teal-100 text-teal-700 rounded-xl">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-800">
                  {isEdit ? 'Edit Transaksi Kas' : 'Penerimaan & Pembayaran Kas'}
                </h4>
                <p className="text-xs text-slate-500">
                  Pencatatan mutasi kas/bank untuk pelunasan piutang customer atau pembayaran hutang supplier.
                </p>
              </div>
            </div>

            <button
              onClick={() => setMode('list')}
              className="text-slate-500 hover:text-slate-700 text-xs font-semibold flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Batal & Kembali
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* JENIS TRANSAKSI */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Jenis Transaksi Pembayaran <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setTipe('terima');
                    setIsDropdownOpen(true);
                  }}
                  className={`p-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition ${
                    tipe === 'terima'
                      ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>1. Terima Pelunasan / DP (Piutang Order)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTipe('bayar');
                    setIsDropdownOpen(true);
                  }}
                  className={`p-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition ${
                    tipe === 'bayar'
                      ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>2. Bayar Tagihan Supplier (Hutang Bahan)</span>
                </button>
              </div>
            </div>

            {/* TANGGAL TRANSAKSI (FOR EDIT MODE / GENERAL) */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Tanggal Transaksi <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={tanggal}
                onChange={e => setTanggal(e.target.value)}
                required
                className="w-full border-slate-300 rounded-xl px-4 py-2.5 border text-sm focus:ring-2 focus:ring-teal-500 outline-none font-medium"
              />
            </div>

            {/* SEARCHABLE DROPDOWN KODE REFERENSI */}
            <div className="relative" ref={dropdownRef}>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-sm font-semibold text-slate-700">
                  Kode Referensi (Search / Ketik Manual) <span className="text-rose-500">*</span>
                </label>
                <span className="text-[11px] text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  {filteredOptions.length} Tagihan Status OPEN
                </span>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={handleInputChange}
                  onFocus={() => setIsDropdownOpen(true)}
                  placeholder="Ketik kode order / supplier untuk mencari..."
                  required
                  className="w-full pl-10 pr-10 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none text-sm font-mono font-bold text-slate-800 bg-white"
                />
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              {/* DROPDOWN OPTIONS LIST */}
              {isDropdownOpen && (
                <div className="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto divide-y divide-slate-100 animate-fade-in">
                  {filteredOptions.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400 italic">
                      Tidak ditemukan tagihan OPEN/BELUM LUNAS. Anda dapat mengetikkan kode manual di atas.
                    </div>
                  ) : (
                    filteredOptions.map((opt, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleSelectOption(opt)}
                        className="p-3 hover:bg-teal-50/80 cursor-pointer transition flex items-center justify-between gap-3 group"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs text-slate-800 group-hover:text-teal-700">
                              {opt.code}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md uppercase bg-amber-100 text-amber-800 border border-amber-300">
                              {opt.statusTag}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-slate-700 mt-0.5">{opt.title}</p>
                          <p className="text-[11px] text-slate-400">{opt.subtitle}</p>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-[10px] text-slate-400 block">Sisa Tagihan</span>
                          <span className="text-xs font-extrabold text-teal-700">
                            Rp {opt.sisaNominal.toLocaleString('id-ID')}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* AKUN TARGET & NOMINAL */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Masuk/Keluar Melalui Akun <span className="text-rose-500">*</span>
                </label>
                <select
                  value={akunTarget}
                  onChange={e => setAkunTarget(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-teal-500 outline-none text-sm font-medium bg-white"
                >
                  {kasAccounts.map((a, i) => (
                    <option key={i} value={a.kode}>
                      {a.kode} - {a.nama} ({a.kategori})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Nominal Transaksi (Rp) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  value={nominal}
                  onChange={e => setNominal(e.target.value)}
                  required
                  placeholder="0"
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-teal-500 outline-none text-base font-black text-slate-800 bg-slate-50"
                />
              </div>
            </div>

            {/* KETERANGAN AD-HOC */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Keterangan Transaksi (Opsional)
              </label>
              <input
                type="text"
                value={keterangan}
                onChange={e => setKeterangan(e.target.value)}
                placeholder={
                  tipe === 'terima'
                    ? `Terima Pembayaran ${kodeRef || 'Order'}`
                    : `Bayar Hutang Supplier ${kodeRef || 'Bahan'}`
                }
                className="w-full border border-slate-300 rounded-xl px-4 py-2 border text-sm focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>

            {/* STRICT DOUBLE-ENTRY BALANCE STATUS */}
            <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 ${
              isStrictDoubleEntryBalanced
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900 shadow-xs'
                : 'bg-rose-50 border-rose-300 text-rose-900 shadow-xs'
            }`}>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
                {isStrictDoubleEntryBalanced ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold">Strict Double-Entry VALID (SEIMBANG):</span>
                      <p className="text-xs text-emerald-700 font-mono mt-0.5">
                        Debit: [{tipe === 'terima' ? targetAkunObj?.kode : counterAkunObj.kode}] {tipe === 'terima' ? targetAkunObj?.nama : counterAkunObj.nama} (Rp {nominalNum.toLocaleString('id-ID')}) == Kredit: [{tipe === 'terima' ? counterAkunObj.kode : targetAkunObj?.kode}] {tipe === 'terima' ? counterAkunObj.nama : targetAkunObj?.nama} (Rp {nominalNum.toLocaleString('id-ID')})
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                    <div>
                      <span className="font-bold text-rose-900">Tombol Simpan Terkunci (Strict Double-Entry Belum Terpenuhi):</span>
                      <p className="text-xs text-rose-700 font-medium mt-0.5">
                        {!kodeRef.trim()
                          ? 'Pilih atau tentukan Kode Referensi pesanan/bahan terlebih dahulu.'
                          : nominalNum <= 0
                          ? 'Nominal transaksi harus lebih besar dari Rp 0.'
                          : 'Akun Debit dan Kredit harus valid dan tidak boleh sama.'}
                      </p>
                    </div>
                  </>
                )}
              </div>
              <div className="shrink-0">
                <span className={`text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-md border ${
                  isStrictDoubleEntryBalanced
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse'
                }`}>
                  {isStrictDoubleEntryBalanced ? 'SIAP POSTING' : 'TERKUNCI'}
                </span>
              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => setMode('list')}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-6 rounded-xl transition text-xs"
              >
                Batal
              </button>

              <button
                type="submit"
                disabled={isLoading || !isStrictDoubleEntryBalanced}
                title={!isStrictDoubleEntryBalanced ? 'Tombol dikunci: Pastikan referensi terisi dan nominal > 0' : 'Proses Kas & Posting Jurnal'}
                className={`font-bold py-3 px-8 rounded-xl shadow-md transition text-xs flex items-center justify-center gap-2 ${
                  isStrictDoubleEntryBalanced
                    ? 'bg-teal-600 hover:bg-teal-700 text-white cursor-pointer'
                    : 'bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed'
                }`}
              >
                {isLoading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : isStrictDoubleEntryBalanced ? (
                  <ArrowRightLeft className="w-4 h-4" />
                ) : (
                  <Lock className="w-4 h-4 text-slate-400" />
                )}
                <span>
                  {!isStrictDoubleEntryBalanced
                    ? 'Tombol Terkunci (Nominal > 0 & Referensi)'
                    : isEdit
                    ? 'Update & Koreksi Transaksi Kas'
                    : 'Proses Kas & Posting Jurnal'}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CONFIRM MODAL FOR REVERSAL (STORNO) */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Penerbitan Jurnal Pembalik (Storno Transaksi Kas)"
        message={`Sesuai standar audit trail akuntansi ketat (Immutability), transaksi [${deleteModal.idJurnal}] tidak akan dihapus fisik dari sistem melainkan dinetralkan dengan Jurnal Pembalik (Storno) otomatis di buku besar. Apakah Anda yakin ingin membalikkan transaksi kas ini?`}
        confirmText="Terbitkan Jurnal Pembalik"
        cancelText="Batal"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModal({ isOpen: false, idJurnal: null })}
      />
    </div>
  );
};
