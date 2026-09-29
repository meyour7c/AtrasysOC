import React, { useState, useEffect, useMemo } from 'react';
import { PengadaanItem, ParameterItem, AkunItem } from '../../types';
import {
  getPengadaanList,
  simpanPengadaanBahan,
  hapusPengadaanBahan,
  getParameterList,
  getListAkun,
  hasPermission,
  createApprovalRequest
} from '../../services/store';
import {
  Plus,
  ArrowLeft,
  Trash2,
  Package,
  Search,
  Calendar,
  ListFilter,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Lock,
  Scale,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { ConfirmModal } from '../ConfirmModal';

interface PengadaanViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  currentUserRole?: string;
  currentUserName?: string;
}

export const PengadaanView: React.FC<PengadaanViewProps> = ({
  showToast,
  currentUserRole,
  currentUserName
}) => {
  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [dataList, setDataList] = useState<PengadaanItem[]>([]);
  const [parameters, setParameters] = useState<ParameterItem[]>([]);
  const [akuns, setAkuns] = useState<AkunItem[]>([]);

  // Filter & Pagination States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [pageSize, setPageSize] = useState<'25' | '50' | '100' | 'all'>('25');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Form states
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [oldKodeBahan, setOldKodeBahan] = useState<string>('');

  const [tgl, setTgl] = useState<string>(new Date().toISOString().slice(0, 10));
  const [supplier, setSupplier] = useState<string>('');
  const [jenisBahan, setJenisBahan] = useState<string>('');
  const [nominalBeli, setNominalBeli] = useState<string>('');
  const [metodeBayar, setMetodeBayar] = useState<string>('1101');

  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Delete modal state
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    kodeBahan: string | null;
  }>({
    isOpen: false,
    kodeBahan: null
  });

  const loadData = () => {
    setDataList(getPengadaanList());
    setParameters(getParameterList());
    setAkuns(getListAkun());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('store_updated', handleUpdate);
    return () => window.removeEventListener('store_updated', handleUpdate);
  }, []);

  const jenisBahanOptions = parameters.filter(p => p.Kategori_Parameter === 'Jenis Bahan');

  const handleOpenAdd = () => {
    setIsEdit(false);
    setOldKodeBahan('');
    setTgl(new Date().toISOString().slice(0, 10));
    setSupplier('');
    setJenisBahan('');
    setNominalBeli('');
    setMetodeBayar(akuns[0]?.kode || '1101');
    setMode('form');
  };

  const handleOpenEdit = (item: PengadaanItem) => {
    setIsEdit(true);
    setOldKodeBahan(item.Kode_Bahan);
    setTgl(item.Tgl_Pengadaan);
    setSupplier(item.Supplier !== '-' ? item.Supplier : '');
    setJenisBahan(item.Jenis_Bahan);
    setNominalBeli(String(item.Nominal_Porsi || 0));
    setMetodeBayar(item.Metode_Bayar || '1101');
    setMode('form');
  };

  const nominalNum = parseFloat(nominalBeli) || 0;
  const isStrictBalanced = nominalNum > 0 && !!jenisBahan.trim() && !!metodeBayar;
  const selectedAkunObj = akuns.find(a => a.kode === metodeBayar);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStrictBalanced) {
      if (!jenisBahan) {
        showToast('Peringatan: Pilih jenis bahan!', 'error');
        return;
      }
      if (nominalNum <= 0) {
        showToast('[BLOKIR STRICT DOUBLE-ENTRY] Nominal pembelian harus lebih dari 0!', 'error');
        return;
      }
      if (!metodeBayar) {
        showToast('[BLOKIR STRICT DOUBLE-ENTRY] Metode pembayaran (Akun Kredit) wajib dipilih!', 'error');
        return;
      }
      showToast('[BLOKIR STRICT DOUBLE-ENTRY] Data belum seimbang atau tidak lengkap.', 'error');
      return;
    }

    setIsLoading(true);

    const payloadData = {
      isEdit,
      oldKodeBahan,
      tgl,
      supplier,
      jenisBahan,
      nominalBeli,
      metodeBayar
    };

    if (isEdit) {
      const canDirectEdit = hasPermission(currentUserRole, 'action_edit_direct');
      if (!canDirectEdit) {
        const reqRes = createApprovalRequest({
          targetType: 'PENGADAAN',
          actionType: 'EDIT',
          targetId: oldKodeBahan,
          targetTitle: `Pengadaan ${jenisBahan} (${supplier})`,
          requestedBy: currentUserName || currentUserRole || 'Staff',
          payload: payloadData
        });
        setIsLoading(false);
        showToast(reqRes.message, 'info');
        setMode('list');
        return;
      }
    }

    const res = simpanPengadaanBahan(payloadData);

    setIsLoading(false);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadData();
      setMode('list');
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleDeleteConfirm = () => {
    if (!deleteModal.kodeBahan) return;
    const kode = deleteModal.kodeBahan;

    const canDirectDelete = hasPermission(currentUserRole, 'action_delete_direct');
    if (!canDirectDelete) {
      const reqRes = createApprovalRequest({
        targetType: 'PENGADAAN',
        actionType: 'DELETE',
        targetId: kode,
        targetTitle: `Pengadaan Bahan ${kode}`,
        requestedBy: currentUserName || currentUserRole || 'Staff'
      });
      setDeleteModal({ isOpen: false, kodeBahan: null });
      showToast(reqRes.message, 'info');
      return;
    }

    const res = hapusPengadaanBahan(kode);
    setDeleteModal({ isOpen: false, kodeBahan: null });
    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Filter & Pagination Calculations
  const filteredData = useMemo(() => {
    return dataList.filter(item => {
      if (!item) return false;

      // Date filter
      if (startDate && item.Tgl_Pengadaan && item.Tgl_Pengadaan < startDate) return false;
      if (endDate && item.Tgl_Pengadaan && item.Tgl_Pengadaan > endDate) return false;

      // Search keyword filter
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;

      return (
        (item.Kode_Bahan || '').toLowerCase().includes(q) ||
        (item.Supplier || '').toLowerCase().includes(q) ||
        (item.Jenis_Bahan || '').toLowerCase().includes(q) ||
        (item.Status || '').toLowerCase().includes(q)
      );
    });
  }, [dataList, searchQuery, startDate, endDate]);

  // Reset page when filter criteria change
  useEffect(() => {
    setCurrentPage(1);
  }, [startDate, endDate, searchQuery, pageSize]);

  // Pagination calculations
  const totalItems = filteredData.length;
  const pageSizeNumber = pageSize === 'all' ? (totalItems || 1) : parseInt(pageSize, 10);
  const totalPages = pageSize === 'all' ? 1 : Math.max(1, Math.ceil(totalItems / pageSizeNumber));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = pageSize === 'all' ? 0 : (safeCurrentPage - 1) * pageSizeNumber;
  const endIndex = pageSize === 'all' ? totalItems : Math.min(startIndex + pageSizeNumber, totalItems);
  const paginatedData = useMemo(() => {
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, startIndex, endIndex]);

  // Summary Metrics of Filtered Data
  const totalNominalBeliFiltered = useMemo(() => {
    return filteredData.reduce((sum, item) => sum + (Number(item.Nominal_Porsi) || 0), 0);
  }, [filteredData]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStartDate('');
    setEndDate('');
    setPageSize('25');
    setCurrentPage(1);
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Package className="w-7 h-7 text-blue-600" />
            Pengadaan Bahan Baku
          </h2>
          <p className="text-sm text-slate-500">
            Form pencatatan pembelian bahan baku kain dari supplier & otomatis menjurnal persediaan bahan.
          </p>
        </div>
      </div>

      {mode === 'list' ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-50">
            <h3 className="font-bold text-slate-700">Daftar Pengadaan Bahan</h3>
            <button
              id="btn-tambah-pengadaan"
              onClick={handleOpenAdd}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-bold transition flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>+ Tambah Pengadaan</span>
            </button>
          </div>

          {/* Filter Bar (Date, Keyword, Page Size) */}
          <div className="p-4 bg-slate-50/70 border-b border-slate-200 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              {/* Search Bar */}
              <div className="md:col-span-4">
                <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  Cari Pengadaan (Kode, Supplier, Jenis)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Ketik kata kunci pencarian..."
                    className="w-full border-slate-300 rounded-xl pl-9 pr-8 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2 pointer-events-none" />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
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
                  className="w-full border-slate-300 rounded-xl px-2.5 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-blue-500 font-medium"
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
                  className="w-full border-slate-300 rounded-xl px-2.5 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-blue-500 font-medium"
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
                            ? 'bg-blue-600 text-white shadow-xs'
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
                  Total Ditemukan: <strong className="text-slate-900">{totalItems}</strong> Data
                </span>
                <span className="text-slate-300">|</span>
                <span>
                  Total Nominal Pembelian: <strong className="text-emerald-700">Rp {Math.round(totalNominalBeliFiltered).toLocaleString('id-ID')}</strong>
                </span>
              </div>
              {(startDate || endDate || searchQuery || pageSize !== '25') && (
                <div className="text-[11px] text-blue-800 font-semibold bg-blue-100/60 px-2 py-0.5 rounded-md">
                  Filter Aktif
                </div>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-semibold border-b">
                  <th className="py-3 px-6">Tanggal</th>
                  <th className="py-3 px-6">Kode Bahan (Ref Jurnal)</th>
                  <th className="py-3 px-6">Supplier</th>
                  <th className="py-3 px-6">Jenis Bahan</th>
                  <th className="py-3 px-6 text-right">Nominal Pembelian</th>
                  <th className="py-3 px-6 text-center">Status</th>
                  <th className="py-3 px-6 text-center w-28">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-slate-400 italic">
                      Belum ada data pengadaan bahan baku sesuai kriteria filter.
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-6 text-slate-600">{item.Tgl_Pengadaan}</td>
                      <td className="py-3 px-6">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="font-mono text-xs font-bold text-blue-600 hover:text-blue-800 hover:underline text-left"
                        >
                          {item.Kode_Bahan}
                        </button>
                      </td>
                      <td className="py-3 px-6 font-medium">{item.Supplier || '-'}</td>
                      <td className="py-3 px-6 font-semibold text-slate-800">{item.Jenis_Bahan}</td>
                      <td className="py-3 px-6 text-right font-bold text-emerald-600">
                        Rp {Math.round(item.Nominal_Porsi || 0).toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 px-6 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          item.Status === 'LUNAS' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {item.Status || 'LUNAS'}
                        </span>
                      </td>
                      <td className="py-3 px-6 text-center">
                        <button
                          onClick={() => setDeleteModal({ isOpen: true, kodeBahan: item.Kode_Bahan })}
                          className="bg-rose-100 hover:bg-rose-200 text-rose-700 px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 mx-auto"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span>
                Menampilkan <b>{totalItems > 0 ? startIndex + 1 : 0}</b> - <b>{endIndex}</b> dari <b>{totalItems}</b> data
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
                              ? 'bg-blue-600 text-white shadow-xs'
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
      ) : (
        <div className="max-w-3xl bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
          <div className="mb-6 border-b border-slate-200 pb-4 flex items-center justify-between">
            <h4 className="text-xl font-bold text-slate-800">
              {isEdit ? 'Edit Data Pengadaan Bahan' : 'Input Pengadaan Bahan Baru'}
            </h4>
            <button
              onClick={() => setMode('list')}
              className="text-slate-500 hover:text-slate-700 text-sm font-semibold flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Batal / Kembali
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  a. Tanggal Transaksi *
                </label>
                <input
                  type="date"
                  value={tgl}
                  onChange={e => setTgl(e.target.value)}
                  required
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  b. Nama Supplier Toko Kain *
                </label>
                <input
                  type="text"
                  value={supplier}
                  onChange={e => setSupplier(e.target.value)}
                  required
                  placeholder="Contoh: Toko Kain Mulia"
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  c. Nama Jenis Bahan *
                </label>
                <select
                  value={jenisBahan}
                  onChange={e => setJenisBahan(e.target.value)}
                  required
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-sm font-semibold"
                >
                  <option value="">-- Pilih Jenis Bahan --</option>
                  {jenisBahanOptions.map((opt, i) => (
                    <option key={i} value={opt.Nilai_Parameter}>
                      {opt.Nilai_Parameter} {opt.Inisial ? `(Inisial Kode: ${opt.Inisial})` : ''}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-slate-400 mt-1">
                  * Kode Bahan otomatis dihasilkan dari inisial jenis bahan.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  d. Nominal Pembelian (Rp) *
                </label>
                <input
                  type="number"
                  value={nominalBeli}
                  onChange={e => setNominalBeli(e.target.value)}
                  required
                  placeholder="0"
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-emerald-700"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  e. Metode Bayar (Kode Akun Kredit) *
                </label>
                <select
                  value={metodeBayar}
                  onChange={e => setMetodeBayar(e.target.value)}
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-sm font-semibold"
                >
                  <optgroup label="Kas & Bank (Tunai / Transfer)">
                    {akuns
                      .filter(a => a.kategori === 'Aset' || ['1101', '1102'].includes(a.kode))
                      .map(a => (
                        <option key={a.kode} value={a.kode}>
                          [{a.kode}] {a.nama}
                        </option>
                      ))}
                  </optgroup>
                  <optgroup label="Kredit / Tempo (Hutang Supplier)">
                    {akuns
                      .filter(a => a.kategori === 'Kewajiban' || a.kode === '2101')
                      .map(a => (
                        <option key={a.kode} value={a.kode}>
                          [{a.kode}] {a.nama}
                        </option>
                      ))}
                  </optgroup>
                  <optgroup label="Akun Lainnya">
                    {akuns
                      .filter(a => a.kategori !== 'Aset' && a.kategori !== 'Kewajiban')
                      .map(a => (
                        <option key={a.kode} value={a.kode}>
                          [{a.kode}] {a.nama}
                        </option>
                      ))}
                  </optgroup>
                </select>
              </div>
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
                        Debit: [1103] Persediaan Bahan Baku (Rp {nominalNum.toLocaleString('id-ID')}) == Kredit: [{metodeBayar}] {selectedAkunObj?.nama || 'Akun'} (Rp {nominalNum.toLocaleString('id-ID')})
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                    <div>
                      <span className="font-bold text-rose-900">Tombol Simpan Terkunci:</span>
                      <p className="text-xs text-rose-700 font-medium mt-0.5">
                        {nominalNum <= 0
                          ? 'Nominal pembelian harus bernilai lebih dari Rp 0.'
                          : !jenisBahan.trim()
                          ? 'Jenis bahan baku wajib dipilih.'
                          : 'Pilih metode pembayaran (Akun Kas/Bank/Hutang) yang valid.'}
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

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                type="submit"
                disabled={isLoading || !isStrictBalanced}
                title={!isStrictBalanced ? 'Tombol dikunci: Nominal harus > 0 dan metode bayar dipilih' : 'Simpan Pengadaan'}
                className={`font-bold py-2.5 px-6 rounded-xl transition shadow-sm text-sm flex items-center gap-2 ${
                  isStrictBalanced
                    ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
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
                    ? 'Tombol Terkunci (Nominal > 0)'
                    : isEdit
                    ? hasPermission(currentUserRole, 'action_edit_direct')
                      ? 'Update Pengadaan'
                      : 'Ajukan Update Pengadaan (Perlu Approval)'
                    : 'Simpan Pengadaan & Posting Jurnal'}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Penerbitan Jurnal Pembalik (Hapus Pengadaan)"
        message={`Sesuai standar audit trail akuntansi ketat (Immutability), menghapus data pengadaan '${deleteModal.kodeBahan}' akan menerbitkan Jurnal Pembalik (Storno) otomatis di Buku Besar untuk menetralkan saldo persediaan & kas/hutang. Apakah Anda yakin?`}
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteModal({ isOpen: false, kodeBahan: null })}
      />
    </div>
  );
};
