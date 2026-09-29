import React, { useState, useEffect, useMemo } from 'react';
import {
  getOrderList,
  getParameterList,
  editOrder,
  hapusOrder,
  hasPermission,
  createApprovalRequest
} from '../../services/store';
import { OrderItem, ParameterItem } from '../../types';
import {
  Factory,
  Plus,
  Trash2,
  CheckCircle2,
  CreditCard,
  ArrowLeft,
  Edit3,
  Search,
  Calculator,
  Coins,
  Calendar,
  ListFilter,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Lock,
  Scale,
  AlertTriangle
} from 'lucide-react';
import { ConfirmModal } from '../ConfirmModal';

interface HppViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onNavigateToPayment?: (kodeRef: string) => void;
  currentUserRole?: string;
  currentUserName?: string;
}

export const HppView: React.FC<HppViewProps> = ({
  showToast,
  onNavigateToPayment,
  currentUserRole,
  currentUserName
}) => {
  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [parameters, setParameters] = useState<ParameterItem[]>([]);

  // Filter & Pagination States
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [pageSize, setPageSize] = useState<'25' | '50' | '100' | 'all'>('25');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
  const [kodeOrder, setKodeOrder] = useState<string>('');
  const [hargaJual, setHargaJual] = useState<string>('0');
  const [biayaList, setBiayaList] = useState<
    Array<{ kategori: string; nominal: string; keterangan: string }>
  >([
    { kategori: 'Jahit', nominal: '350000', keterangan: 'Vendor Jahit' },
    { kategori: 'Sablon / Print', nominal: '250000', keterangan: 'Plastisol 4 Warna' }
  ]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [savedCode, setSavedCode] = useState<string | null>(null);

  // Modal State for Delete
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; kodeOrder: string | null }>({
    isOpen: false,
    kodeOrder: null
  });

  const loadData = () => {
    const list = getOrderList();
    const params = getParameterList();
    setOrders(list);
    setParameters(params);
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('store_updated', handleUpdate);
    return () => window.removeEventListener('store_updated', handleUpdate);
  }, []);

  const handleOpenFormForOrder = (ord: OrderItem) => {
    setSelectedOrder(ord);
    setKodeOrder(ord.Kode_Order);
    setSavedCode(null);

    const currentBiayaList =
      ord.Biaya_Produksi && ord.Biaya_Produksi.length > 0
        ? ord.Biaya_Produksi.map(b => ({
            kategori: b.kategori,
            nominal: String(b.nominal),
            keterangan: b.keterangan
          }))
        : [
            { kategori: 'Jahit', nominal: '350000', keterangan: 'Vendor Jahit' },
            { kategori: 'Sablon / Print', nominal: '250000', keterangan: 'Plastisol 4 Warna' }
          ];

    setBiayaList(currentBiayaList);

    const totalBiayaDirect = currentBiayaList.reduce(
      (acc, b) => acc + (parseFloat(b.nominal) || 0),
      0
    );
    const estBahan = ord.Estimasi_HPP || 0;
    const totalHpp = estBahan + totalBiayaDirect;

    const initialHargaJual =
      ord.Harga_Jual > 0 ? ord.Harga_Jual : Math.round(totalHpp * 2);
    setHargaJual(String(initialHargaJual));

    setMode('form');
  };

  const handleOpenAdd = () => {
    if (orders.length === 0) {
      showToast('Belum ada data Order. Silakan input order terlebih dahulu.', 'error');
      return;
    }
    handleOpenFormForOrder(orders[0]);
  };

  const handleSelectOrderDropdown = (kode: string) => {
    const found = orders.find(o => o.Kode_Order === kode);
    if (found) {
      handleOpenFormForOrder(found);
    }
  };

  const addBiayaRow = () => {
    setBiayaList(prev => [...prev, { kategori: '', nominal: '', keterangan: '' }]);
  };

  const removeBiayaRow = (idx: number) => {
    setBiayaList(prev => prev.filter((_, i) => i !== idx));
  };

  const updateBiayaRow = (
    idx: number,
    field: 'kategori' | 'nominal' | 'keterangan',
    value: string
  ) => {
    setBiayaList(prev => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value };
      return copy;
    });
  };

  // Helper calculations
  const rawMatHPP = selectedOrder ? selectedOrder.Estimasi_HPP || 0 : 0;
  const directParams = parameters.filter(p => p.Kategori_Parameter === 'Kategori Biaya Direct');
  const totalBiayaDirect = biayaList.reduce((acc, b) => {
    const nom = parseFloat(b.nominal) || 0;
    const p = directParams.find(param => param.Nilai_Parameter.toLowerCase() === (b.kategori || '').toLowerCase());
    const opsi = (b as any).opsiDirect || (p && p.Opsi_Direct) || 'hpp';
    return opsi !== 'info' ? acc + nom : acc;
  }, 0);
  const totalHppFinal = rawMatHPP + totalBiayaDirect;
  const currentHargaJualVal = parseFloat(hargaJual) || 0;
  const profitVal = currentHargaJualVal - totalHppFinal;
  const marginPct =
    currentHargaJualVal > 0 ? Math.round((profitVal / currentHargaJualVal) * 100) : 0;

  const handleCalculateDefaultMargin50 = () => {
    setHargaJual(String(Math.round(totalHppFinal * 2)));
  };

  const isStrictBalanced = !!selectedOrder && currentHargaJualVal > 0 && totalHppFinal > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStrictBalanced) {
      if (!selectedOrder) {
        showToast('Pilih order terlebih dahulu!', 'error');
        return;
      }
      if (currentHargaJualVal <= 0) {
        showToast('[BLOKIR STRICT DOUBLE-ENTRY] Total Harga Jual harus lebih dari 0 untuk pengakuan piutang & pendapatan.', 'error');
        return;
      }
      if (totalHppFinal <= 0) {
        showToast('[BLOKIR STRICT DOUBLE-ENTRY] Total HPP harus lebih dari 0.', 'error');
        return;
      }
      showToast('[BLOKIR STRICT DOUBLE-ENTRY] Entri jurnal belum seimbang atau data belum lengkap.', 'error');
      return;
    }

    setIsLoading(true);

    const payloadData = {
      kodeOrder: selectedOrder.Kode_Order,
      kategoriPemesan: selectedOrder.Kategori_Pemesan,
      jenisPakaian: selectedOrder.Jenis_Pakaian,
      kodeBahan: selectedOrder.Kode_Bahan,
      jmlOrder: selectedOrder.Jumlah_Order,
      estimasiNilaiBahan: selectedOrder.Estimasi_HPP,
      hargaJual,
      linkDesain: selectedOrder.Link_Desain,
      size: selectedOrder.Size,
      keterangan: selectedOrder.Keterangan,
      status: selectedOrder.Status,
      biayaProduksi: biayaList
    };

    const canDirectEdit = hasPermission(currentUserRole, 'action_edit_direct');
    if (!canDirectEdit) {
      const reqRes = createApprovalRequest({
        targetType: 'ORDER',
        actionType: 'EDIT',
        targetId: selectedOrder.Kode_Order,
        targetTitle: `Perhitungan HPP & Biaya ${selectedOrder.Kode_Order}`,
        requestedBy: currentUserName || currentUserRole || 'Staff',
        payload: payloadData
      });
      setIsLoading(false);
      showToast(reqRes.message, 'info');
      setMode('list');
      loadData();
      return;
    }

    const res = editOrder(payloadData);

    setIsLoading(false);
    if (res.status === 'success') {
      showToast(`HPP & Biaya Order ${selectedOrder.Kode_Order} berhasil disimpan!`, 'success');
      setSavedCode(selectedOrder.Kode_Order);
      loadData();
      setMode('list');
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleDeleteConfirm = () => {
    if (!deleteModal.kodeOrder) return;
    const kode = deleteModal.kodeOrder;

    const canDirectDelete = hasPermission(currentUserRole, 'action_delete_direct');
    if (!canDirectDelete) {
      const reqRes = createApprovalRequest({
        targetType: 'ORDER',
        actionType: 'DELETE',
        targetId: kode,
        targetTitle: `Rincian HPP Order ${kode}`,
        requestedBy: currentUserName || currentUserRole || 'Staff'
      });
      setDeleteModal({ isOpen: false, kodeOrder: null });
      showToast(reqRes.message, 'info');
      return;
    }

    const res = hapusOrder(kode);
    setDeleteModal({ isOpen: false, kodeOrder: null });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Filter & Pagination Calculations
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      if (!o) return false;

      // Date filter
      const tgl = o.Tanggal || (o as any).Tgl || '';
      if (startDate && tgl && tgl < startDate) return false;
      if (endDate && tgl && tgl > endDate) return false;

      // Search keyword filter
      const q = searchTerm.toLowerCase().trim();
      if (!q) return true;

      return (
        (o.Kode_Order || '').toLowerCase().includes(q) ||
        (o.Jenis_Pakaian || '').toLowerCase().includes(q) ||
        (o.Nama_Pemesan || '').toLowerCase().includes(q) ||
        (o.Kategori_Pemesan || '').toLowerCase().includes(q) ||
        (o.Kode_Bahan || '').toLowerCase().includes(q) ||
        (o.Size || '').toLowerCase().includes(q)
      );
    });
  }, [orders, searchTerm, startDate, endDate]);

  // Reset page when filter criteria change
  useEffect(() => {
    setCurrentPage(1);
  }, [startDate, endDate, searchTerm, pageSize]);

  // Pagination calculations
  const totalItems = filteredOrders.length;
  const pageSizeNumber = pageSize === 'all' ? (totalItems || 1) : parseInt(pageSize, 10);
  const totalPages = pageSize === 'all' ? 1 : Math.max(1, Math.ceil(totalItems / pageSizeNumber));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = pageSize === 'all' ? 0 : (safeCurrentPage - 1) * pageSizeNumber;
  const endIndex = pageSize === 'all' ? totalItems : Math.min(startIndex + pageSizeNumber, totalItems);
  const paginatedOrders = useMemo(() => {
    return filteredOrders.slice(startIndex, endIndex);
  }, [filteredOrders, startIndex, endIndex]);

  // Summary Metrics of Filtered HPP
  const totalHppFiltered = useMemo(() => {
    return filteredOrders.reduce((sum, ord) => {
      const bahanHPP = ord.Estimasi_HPP || 0;
      const directParams = parameters.filter(p => p.Kategori_Parameter === 'Kategori Biaya Direct');
      const directCost =
        ord.Biaya_Produksi && ord.Biaya_Produksi.length > 0
          ? ord.Biaya_Produksi.filter(b => {
              const p = directParams.find(param => param.Nilai_Parameter.toLowerCase() === (b.kategori || '').toLowerCase());
              const opsi = b.opsiDirect || (p && p.Opsi_Direct) || 'hpp';
              return opsi !== 'info';
            }).reduce((acc, b) => acc + (b.nominal || 0), 0)
          : 0;
      return sum + bahanHPP + directCost;
    }, 0);
  }, [filteredOrders, parameters]);

  const totalHargaJualFiltered = useMemo(() => {
    return filteredOrders.reduce((sum, ord) => {
      const bahanHPP = ord.Estimasi_HPP || 0;
      const directCost =
        ord.Biaya_Produksi && ord.Biaya_Produksi.length > 0
          ? ord.Biaya_Produksi.reduce((acc, b) => acc + (b.nominal || 0), 0)
          : 0;
      const totalHpp = bahanHPP + directCost;
      const hjVal = ord.Harga_Jual || Math.round(totalHpp * 2);
      return sum + hjVal;
    }, 0);
  }, [filteredOrders]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setStartDate('');
    setEndDate('');
    setPageSize('25');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto">
      {/* Toast / Notification banner for saved state */}
      {savedCode && mode === 'list' && onNavigateToPayment && (
        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-center justify-between gap-3 shadow-xs">
          <div>
            <p className="text-sm font-bold text-emerald-950">
              HPP & Tagihan Penjualan Order {savedCode} Berhasil Diperbarui!
            </p>
            <p className="text-xs text-emerald-700">
              Jurnal Akuntansi dan Piutang Usaha telah tersinkronisasi otomatis.
            </p>
          </div>
          <button
            onClick={() => onNavigateToPayment(savedCode)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-xl text-xs transition flex items-center gap-1.5 shrink-0 shadow-sm"
          >
            <CreditCard className="w-4 h-4" />
            <span>Lanjut ke Kas & Pembayaran ➔</span>
          </button>
        </div>
      )}

      {/* --- MODE LIST (TABEL UTAMA) --- */}
      {mode === 'list' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Header Bar */}
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 text-purple-700 rounded-xl">
                <Factory className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-800">Perhitungan HPP & Biaya Produksi</h4>
                <p className="text-xs text-slate-500">
                  Kelola rincian biaya jahit, print/sablon, HPP bahan, dan pengakuan harga jual per order.
                </p>
              </div>
            </div>

            <button
              id="btn-hitung-hpp"
              onClick={handleOpenAdd}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 px-5 rounded-xl transition shadow-sm text-xs flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Hitung / Edit HPP Order</span>
            </button>
          </div>

          {/* Filter Bar (Date, Keyword, Page Size) */}
          <div className="p-4 bg-slate-50/70 border-b border-slate-200 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              {/* Search Bar */}
              <div className="md:col-span-4">
                <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  Cari HPP (Kode, Pemesan, Pakaian, Bahan)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Ketik kata kunci pencarian..."
                    className="w-full border-slate-300 rounded-xl pl-9 pr-8 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-purple-500 font-medium"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2 pointer-events-none" />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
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
                  className="w-full border-slate-300 rounded-xl px-2.5 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-purple-500 font-medium"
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
                  className="w-full border-slate-300 rounded-xl px-2.5 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-purple-500 font-medium"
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
                            ? 'bg-purple-600 text-white shadow-xs'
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
                  Total Ditemukan: <strong className="text-slate-900">{totalItems}</strong> Order
                </span>
                <span className="text-slate-300">|</span>
                <span>
                  Total HPP Final: <strong className="text-purple-700">Rp {Math.round(totalHppFiltered).toLocaleString('id-ID')}</strong>
                </span>
                <span className="text-slate-300">|</span>
                <span>
                  Total Harga Jual: <strong className="text-emerald-700">Rp {Math.round(totalHargaJualFiltered).toLocaleString('id-ID')}</strong>
                </span>
              </div>
              {(startDate || endDate || searchTerm || pageSize !== '25') && (
                <div className="text-[11px] text-purple-800 font-semibold bg-purple-100/60 px-2 py-0.5 rounded-md">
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
                  <th className="py-3.5 px-4">Kode Order</th>
                  <th className="py-3.5 px-4">Pemesan & Pakaian</th>
                  <th className="py-3.5 px-4 text-right">HPP Bahan (Raw)</th>
                  <th className="py-3.5 px-4 text-right">Biaya Direct</th>
                  <th className="py-3.5 px-4 text-right">Total HPP Final</th>
                  <th className="py-3.5 px-4 text-right">Harga Jual (Piutang)</th>
                  <th className="py-3.5 px-4 text-center">Margin</th>
                  <th className="py-3.5 px-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {paginatedOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-slate-400">
                      <Calculator className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                      <p className="font-semibold text-slate-600">Belum Ada Data HPP Sesuai Kriteria Filter</p>
                      <p className="text-[11px] text-slate-400">
                        Coba ubah kata kunci atau rentang tanggal filter.
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedOrders.map(ord => {
                    const bahanHPP = ord.Estimasi_HPP || 0;
                    const directParams = parameters.filter(p => p.Kategori_Parameter === 'Kategori Biaya Direct');
                    const directCost =
                      ord.Biaya_Produksi && ord.Biaya_Produksi.length > 0
                        ? ord.Biaya_Produksi.filter(b => {
                            const p = directParams.find(param => param.Nilai_Parameter.toLowerCase() === (b.kategori || '').toLowerCase());
                            const opsi = b.opsiDirect || (p && p.Opsi_Direct) || 'hpp';
                            return opsi !== 'info';
                          }).reduce((acc, b) => acc + (b.nominal || 0), 0)
                        : 0;
                    const totalHpp = bahanHPP + directCost;
                    const hjVal = ord.Harga_Jual || Math.round(totalHpp * 2);
                    const prof = hjVal - totalHpp;
                    const mPct = hjVal > 0 ? Math.round((prof / hjVal) * 100) : 0;

                    return (
                      <tr key={ord.Kode_Order} className="hover:bg-slate-50 transition">
                        <td className="py-3.5 px-4 font-mono font-bold text-purple-700">
                          {ord.Kode_Order}
                          <div className="text-[10px] font-normal text-slate-400">{ord.Tanggal || (ord as any).Tgl}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-800">{ord.Jenis_Pakaian}</div>
                          <div className="text-[11px] text-slate-500">
                            {ord.Kategori_Pemesan} • {ord.Jumlah_Order} Pcs ({ord.Size})
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-700">
                          Rp {bahanHPP.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-amber-700 font-semibold">
                          Rp {directCost.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 bg-purple-50/50">
                          Rp {totalHpp.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-700">
                          Rp {hjVal.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              mPct >= 40
                                ? 'bg-emerald-100 text-emerald-800'
                                : mPct >= 20
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {mPct}%
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleOpenFormForOrder(ord)}
                              className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg transition"
                              title="Edit HPP & Biaya"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            {onNavigateToPayment && (
                              <button
                                onClick={() => onNavigateToPayment(ord.Kode_Order)}
                                className="p-1.5 bg-teal-50 hover:bg-teal-100 text-teal-700 rounded-lg transition"
                                title="Lanjut ke Pembayaran"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              onClick={() =>
                                setDeleteModal({ isOpen: true, kodeOrder: ord.Kode_Order })
                              }
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg transition"
                              title="Hapus Order/HPP"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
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
                Menampilkan <b>{totalItems > 0 ? startIndex + 1 : 0}</b> - <b>{endIndex}</b> dari <b>{totalItems}</b> order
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
                              ? 'bg-purple-600 text-white shadow-xs'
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

      {/* --- MODE FORM (TAMBAH / EDIT HPP) --- */}
      {mode === 'form' && (
        <div className="max-w-4xl bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 mx-auto space-y-6">
          <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl">
                <Factory className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-800">
                  Perhitungan HPP & Rincian Biaya Order
                </h4>
                <p className="text-xs text-slate-500">
                  Rincian biaya jahit, sablon/print, estimasi bahan, dan penetapan harga jual.
                </p>
              </div>
            </div>

            <button
              onClick={() => setMode('list')}
              className="text-slate-500 hover:text-slate-700 text-sm font-semibold flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Batal & Kembali
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Pilih Order Target <span className="text-rose-500">*</span>
              </label>
              <select
                value={kodeOrder}
                onChange={e => handleSelectOrderDropdown(e.target.value)}
                required
                className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-purple-500 outline-none text-sm font-mono font-bold"
              >
                {orders.map((ord, i) => (
                  <option key={i} value={ord.Kode_Order}>
                    {ord.Kode_Order} - {ord.Jenis_Pakaian} ({ord.Kategori_Pemesan}) - Qty:{' '}
                    {ord.Jumlah_Order} Pcs
                  </option>
                ))}
              </select>
            </div>

            {selectedOrder && (
              <div className="bg-purple-50/60 p-4 rounded-xl border border-purple-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 block">Pemesan & Status:</span>
                  <strong className="text-slate-800">{selectedOrder.Kategori_Pemesan}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Jenis & Size:</span>
                  <strong className="text-slate-800">
                    {selectedOrder.Jenis_Pakaian} ({selectedOrder.Size})
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Jumlah Order:</span>
                  <strong className="text-slate-800">{selectedOrder.Jumlah_Order} Pcs</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Estimasi Raw Material:</span>
                  <strong className="text-purple-700 font-mono">
                    Rp {(selectedOrder.Estimasi_HPP || 0).toLocaleString('id-ID')}
                  </strong>
                </div>
              </div>
            )}

            {/* Dynamic Direct Costs */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <h5 className="font-bold text-sm text-slate-800">
                    Biaya Produksi Direct (Jahit, Print/Sablon, Finishing)
                  </h5>
                  <p className="text-[11px] text-slate-500">
                    Tambahkan rincian ongkos produksi eksternal / vendor untuk order ini.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addBiayaRow}
                  className="bg-purple-100 hover:bg-purple-200 text-purple-700 text-xs px-3 py-1.5 rounded-lg border border-purple-300 font-bold transition flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Baris
                </button>
              </div>

              <div className="space-y-3">
                {(() => {
                  const directCostOpts = parameters.filter(
                    p => p.Kategori_Parameter === 'Kategori Biaya Direct'
                  );
                  return biayaList.map((row, idx) => (
                    <div key={idx} className="flex flex-wrap md:flex-nowrap gap-2 items-center">
                      <select
                        value={row.kategori}
                        onChange={e => updateBiayaRow(idx, 'kategori', e.target.value)}
                        required
                        className="w-full md:w-1/3 border-slate-300 rounded-xl px-3.5 py-2 border text-sm font-semibold bg-white focus:ring-2 focus:ring-purple-500 outline-none"
                      >
                        <option value="">-- Pilih Kategori Biaya --</option>
                        {directCostOpts.map((opt, i) => (
                          <option key={i} value={opt.Nilai_Parameter}>
                            {opt.Nilai_Parameter} {opt.Opsi_Direct === 'info' ? '(Info Saja - Non-HPP)' : opt.Kode_Akun ? `(COA: ${opt.Kode_Akun})` : ''}
                          </option>
                        ))}
                        {row.kategori &&
                          !directCostOpts.some(p => p.Nilai_Parameter === row.kategori) && (
                            <option value={row.kategori}>{row.kategori}</option>
                          )}
                      </select>
                      <input
                        type="number"
                        placeholder="Nominal Rp"
                        value={row.nominal}
                        onChange={e => updateBiayaRow(idx, 'nominal', e.target.value)}
                        required
                        className="w-full md:w-1/3 border-slate-300 rounded-xl px-3.5 py-2 border text-sm font-bold focus:ring-2 focus:ring-purple-500 outline-none"
                      />
                      <div className="flex w-full md:w-1/3 gap-2">
                        <input
                          type="text"
                          placeholder="Keterangan / Vendor"
                          value={row.keterangan}
                          onChange={e => updateBiayaRow(idx, 'keterangan', e.target.value)}
                          className="w-full border-slate-300 rounded-xl px-3.5 py-2 border text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                        {biayaList.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeBiayaRow(idx)}
                            className="bg-rose-100 hover:bg-rose-200 text-rose-700 px-3 py-2 rounded-xl text-xs font-bold border border-rose-300 transition shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ));
                })()}
              </div>

              <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-xs font-semibold text-slate-600">
                <span>Total Biaya Direct Tambahan:</span>
                <span className="font-mono font-bold text-slate-800 text-sm">
                  Rp {totalBiayaDirect.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* SUMMARY CARD HPP */}
            <div className="bg-slate-900 text-white p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <span className="text-xs text-slate-400 block uppercase font-bold tracking-wider">
                  Total HPP Final Order
                </span>
                <span className="text-2xl font-black font-mono text-purple-300">
                  Rp {totalHppFinal.toLocaleString('id-ID')}
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  (HPP Bahan: Rp {rawMatHPP.toLocaleString('id-ID')} + Ongkos Direct: Rp{' '}
                  {totalBiayaDirect.toLocaleString('id-ID')})
                </p>
              </div>

              <div className="text-right sm:text-right w-full sm:w-auto border-t sm:border-t-0 border-slate-800 pt-3 sm:pt-0">
                <span className="text-xs text-slate-400 block font-semibold">Proyeksi Laba Bersih</span>
                <span className="text-lg font-bold font-mono text-emerald-400">
                  Rp {profitVal.toLocaleString('id-ID')} ({marginPct}%)
                </span>
              </div>
            </div>

            {/* HARGA JUAL & REVENUE RECOGNITION */}
            <div className="bg-emerald-50/80 p-5 rounded-2xl border border-emerald-200 space-y-3">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <label className="block text-sm font-bold text-emerald-950">
                  Total Harga Jual Order (Pengakuan Piutang Customer) <span className="text-rose-500">*</span>
                </label>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full border border-emerald-300">
                    Margin: {marginPct}% (Rp {profitVal.toLocaleString('id-ID')})
                  </span>
                  <button
                    type="button"
                    onClick={handleCalculateDefaultMargin50}
                    className="text-xs bg-white hover:bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-lg border border-emerald-300 transition shadow-xs flex items-center gap-1"
                    title="Set ulang ke default margin 50%"
                  >
                    <Coins className="w-3.5 h-3.5" /> Default 50% Margin
                  </button>
                </div>
              </div>

              <input
                type="number"
                value={hargaJual}
                onChange={e => setHargaJual(e.target.value)}
                required
                placeholder="0"
                className="w-full border-emerald-300 rounded-xl px-4 py-3 border focus:ring-2 focus:ring-emerald-500 text-xl font-black text-emerald-900 bg-white outline-none"
              />
              <p className="text-xs text-emerald-700">
                * Default menghitung <strong>Margin 50%</strong> dari total HPP, dan angka ini <strong>bebas Anda sesuaikan/edit</strong>.
              </p>
            </div>

            {/* Strict Double-Entry Balance Status */}
            <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 ${
              isStrictBalanced
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900 shadow-xs'
                : 'bg-rose-50 border-rose-300 text-rose-900 shadow-xs'
            }`}>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
                {isStrictBalanced ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold">Strict Double-Entry VALID (SEIMBANG):</span>
                      <p className="text-xs text-emerald-700 font-mono mt-0.5">
                        Jurnal Penjualan: D [1104] Piutang Usaha = K [4101] Pendapatan (Rp {currentHargaJualVal.toLocaleString('id-ID')}) | HPP: D [5101] Beban Pokok = K [1106] Persediaan Jadi (Rp {totalHppFinal.toLocaleString('id-ID')})
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                    <div>
                      <span className="font-bold text-rose-900">Tombol Simpan Terkunci (Strict Double-Entry):</span>
                      <p className="text-xs text-rose-700 font-medium mt-0.5">
                        {currentHargaJualVal <= 0
                          ? 'Total Harga Jual harus lebih dari Rp 0 untuk pengakuan piutang & pendapatan.'
                          : 'Total akumulasi HPP bernilai Rp 0.'}
                      </p>
                    </div>
                  </>
                )}
              </div>
              <div className="shrink-0">
                <span className={`text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-md border ${
                  isStrictBalanced
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse'
                }`}>
                  {isStrictBalanced ? 'SIAP POSTING' : 'TERKUNCI'}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-100 flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setMode('list')}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-6 rounded-xl transition text-xs"
              >
                Batal
              </button>

              <button
                type="submit"
                disabled={isLoading || !isStrictBalanced}
                title={!isStrictBalanced ? 'Tombol dikunci: Harga jual & HPP harus > 0' : 'Simpan HPP & Finalisasi Jurnal'}
                className={`font-bold py-3 px-8 rounded-xl transition shadow-md text-xs flex items-center gap-2 ml-auto ${
                  isStrictBalanced
                    ? 'bg-purple-600 hover:bg-purple-700 text-white cursor-pointer'
                    : 'bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed'
                }`}
              >
                {isLoading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : isStrictBalanced ? (
                  <Scale className="w-4 h-4 text-emerald-300" />
                ) : (
                  <Lock className="w-4 h-4 text-slate-400" />
                )}
                <span>
                  {!isStrictBalanced
                    ? 'Tombol Terkunci (Harga Jual > 0)'
                    : 'Simpan HPP & Finalisasi Jurnal'}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CONFIRM MODAL FOR REVERSAL / STORNO */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Penerbitan Jurnal Pembalik (Hapus HPP / Order)"
        message={`Sesuai standar audit trail akuntansi ketat (Immutability), menghapus order [${deleteModal.kodeOrder}] akan menerbitkan Jurnal Pembalik (Storno) otomatis di Buku Besar untuk menetralkan saldo piutang, pendapatan, dan persediaan produk jadi. Apakah Anda yakin?`}
        confirmText="Terbitkan Jurnal Pembalik"
        cancelText="Batal"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModal({ isOpen: false, kodeOrder: null })}
      />
    </div>
  );
};
