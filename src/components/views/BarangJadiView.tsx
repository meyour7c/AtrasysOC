import React, { useState, useEffect, useMemo } from 'react';
import {
  BarangJadiItem,
  AkunItem
} from '../../types';
import {
  getBarangJadiList,
  simpanBarangJadi,
  hapusBarangJadi,
  tambahStokBarangJadi,
  getListAkun,
  hasPermission,
  createApprovalRequest
} from '../../services/store';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  PackageCheck,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  X,
  Save,
  Tag,
  Building2,
  DollarSign,
  Calendar,
  ListFilter,
  ChevronLeft,
  ChevronRight,
  RotateCcw
} from 'lucide-react';
import { ConfirmModal } from '../ConfirmModal';

interface BarangJadiViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  currentUserRole?: string;
  currentUserName?: string;
}

export const BarangJadiView: React.FC<BarangJadiViewProps> = ({
  showToast,
  currentUserRole,
  currentUserName
}) => {
  const [items, setItems] = useState<BarangJadiItem[]>([]);
  const [akunList, setAkunList] = useState<AkunItem[]>([]);
  
  // Filter & Pagination States
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [pageSize, setPageSize] = useState<'25' | '50' | '100' | 'all'>('25');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Form State
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [kodeBarang, setKodeBarang] = useState<string>('');
  const [namaBarang, setNamaBarang] = useState<string>('');
  const [kategori, setKategori] = useState<string>('Kemeja Jadi');
  const [size, setSize] = useState<string>('L');
  const [supplier, setSupplier] = useState<string>('');
  const [stok, setStok] = useState<number>(0);
  const [hargaBeli, setHargaBeli] = useState<number>(0);
  const [hargaJual, setHargaJual] = useState<number>(0);
  const [minStok, setMinStok] = useState<number>(5);
  const [keterangan, setKeterangan] = useState<string>('');

  // Restock Modal State
  const [isRestockOpen, setIsRestockOpen] = useState<boolean>(false);
  const [restockItem, setRestockItem] = useState<BarangJadiItem | null>(null);
  const [qtyRestock, setQtyRestock] = useState<number>(10);
  const [hargaBeliRestock, setHargaBeliRestock] = useState<number>(0);
  const [supplierRestock, setSupplierRestock] = useState<string>('');
  const [metodeBayarRestock, setMetodeBayarRestock] = useState<string>('tunai');
  const [akunKasBankRestock, setAkunKasBankRestock] = useState<string>('1101');
  const [catatanRestock, setCatatanRestock] = useState<string>('');

  // Delete Confirm Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const loadData = () => {
    setItems(getBarangJadiList());
    setAkunList(getListAkun().filter(a => a.kategori === 'Aset' || a.kode.startsWith('11')));
  };

  useEffect(() => {
    loadData();
    const handleStoreUpdate = () => loadData();
    window.addEventListener('store_updated', handleStoreUpdate);
    return () => window.removeEventListener('store_updated', handleStoreUpdate);
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setKodeBarang(`BJ-${Date.now().toString().slice(-4)}`);
    setNamaBarang('');
    setKategori('Pakaian Jadi');
    setSize('L');
    setSupplier('');
    setStok(0);
    setHargaBeli(0);
    setHargaJual(0);
    setMinStok(5);
    setKeterangan('');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: BarangJadiItem) => {
    setEditingId(item.id);
    setKodeBarang(item.kodeBarang);
    setNamaBarang(item.namaBarang);
    setKategori(item.kategori);
    setSize(item.size);
    setSupplier(item.supplier);
    setStok(item.stok);
    setHargaBeli(item.hargaBeli);
    setHargaJual(item.hargaJual);
    setMinStok(item.minStok);
    setKeterangan(item.keterangan || '');
    setIsFormOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kodeBarang.trim() || !namaBarang.trim()) {
      showToast('Kode barang dan nama barang wajib diisi!', 'error');
      return;
    }

    const newItem: BarangJadiItem = {
      id: editingId || `BJ-${Date.now()}`,
      kodeBarang: kodeBarang.trim(),
      namaBarang: namaBarang.trim(),
      kategori,
      size,
      supplier: supplier.trim() || 'Grosir Umum',
      stok: Number(stok) || 0,
      hargaBeli: Number(hargaBeli) || 0,
      hargaJual: Number(hargaJual) || 0,
      minStok: Number(minStok) || 0,
      keterangan: keterangan.trim(),
      createdAt: new Date().toISOString()
    };

    if (editingId) {
      const canDirectEdit = hasPermission(currentUserRole, 'action_edit_direct');
      if (!canDirectEdit) {
        const reqRes = createApprovalRequest({
          targetType: 'BARANG_JADI',
          actionType: 'EDIT',
          targetId: editingId,
          targetTitle: `Barang Jadi ${newItem.namaBarang} (${newItem.kodeBarang})`,
          requestedBy: currentUserName || currentUserRole || 'Staff',
          payload: newItem
        });
        showToast(reqRes.message, 'info');
        setIsFormOpen(false);
        return;
      }
    }

    const res = simpanBarangJadi(newItem);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      setIsFormOpen(false);
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleOpenRestock = (item: BarangJadiItem) => {
    setRestockItem(item);
    setQtyRestock(10);
    setHargaBeliRestock(item.hargaBeli);
    setSupplierRestock(item.supplier);
    setMetodeBayarRestock('tunai');
    setAkunKasBankRestock('1101');
    setCatatanRestock(`Restok Grosir ${item.namaBarang}`);
    setIsRestockOpen(true);
  };

  const handleSaveRestock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockItem || qtyRestock <= 0) {
      showToast('Jumlah restok harus lebih dari 0', 'error');
      return;
    }

    const res = tambahStokBarangJadi(
      restockItem.id,
      qtyRestock,
      hargaBeliRestock,
      supplierRestock,
      catatanRestock,
      metodeBayarRestock,
      akunKasBankRestock
    );

    if (res.status === 'success') {
      showToast(res.message, 'success');
      setIsRestockOpen(false);
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleDelete = (id: string) => {
    setDeleteTargetId(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (deleteTargetId) {
      const targetItem = items.find(i => i.id === deleteTargetId);
      const canDirectDelete = hasPermission(currentUserRole, 'action_delete_direct');
      if (!canDirectDelete) {
        const reqRes = createApprovalRequest({
          targetType: 'BARANG_JADI',
          actionType: 'DELETE',
          targetId: deleteTargetId,
          targetTitle: `Barang Jadi ${targetItem?.namaBarang || deleteTargetId}`,
          requestedBy: currentUserName || currentUserRole || 'Staff'
        });
        showToast(reqRes.message, 'info');
        setIsDeleteModalOpen(false);
        setDeleteTargetId(null);
        return;
      }

      const res = hapusBarangJadi(deleteTargetId);
      showToast(res.message, 'success');
      loadData();
    }
    setIsDeleteModalOpen(false);
    setDeleteTargetId(null);
  };

  // Filter & Pagination Calculations
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      if (!item) return false;

      // Date filter (based on createdAt)
      const itemDate = item.createdAt ? item.createdAt.slice(0, 10) : '';
      if (startDate && itemDate && itemDate < startDate) return false;
      if (endDate && itemDate && itemDate > endDate) return false;

      // Category filter
      if (categoryFilter !== 'ALL' && item.kategori !== categoryFilter) return false;

      // Search keyword filter
      const q = searchTerm.toLowerCase().trim();
      if (!q) return true;

      return (
        (item.kodeBarang || '').toLowerCase().includes(q) ||
        (item.namaBarang || '').toLowerCase().includes(q) ||
        (item.supplier || '').toLowerCase().includes(q) ||
        (item.size || '').toLowerCase().includes(q)
      );
    });
  }, [items, searchTerm, categoryFilter, startDate, endDate]);

  // Reset page when filter criteria change
  useEffect(() => {
    setCurrentPage(1);
  }, [startDate, endDate, searchTerm, categoryFilter, pageSize]);

  // Pagination calculations
  const totalItems = filteredItems.length;
  const pageSizeNumber = pageSize === 'all' ? (totalItems || 1) : parseInt(pageSize, 10);
  const totalPages = pageSize === 'all' ? 1 : Math.max(1, Math.ceil(totalItems / pageSizeNumber));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = pageSize === 'all' ? 0 : (safeCurrentPage - 1) * pageSizeNumber;
  const endIndex = pageSize === 'all' ? totalItems : Math.min(startIndex + pageSizeNumber, totalItems);
  const paginatedItems = useMemo(() => {
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, startIndex, endIndex]);

  // Calculate Metrics based on filtered items
  const totalStokPcsFiltered = useMemo(() => {
    return filteredItems.reduce((acc, i) => acc + (i.stok || 0), 0);
  }, [filteredItems]);

  const totalNilaiModalFiltered = useMemo(() => {
    return filteredItems.reduce((acc, i) => acc + (i.stok || 0) * (i.hargaBeli || 0), 0);
  }, [filteredItems]);

  const totalPotensiOmsetFiltered = useMemo(() => {
    return filteredItems.reduce((acc, i) => acc + (i.stok || 0) * (i.hargaJual || 0), 0);
  }, [filteredItems]);

  const lowStockCount = items.filter(i => i.stok <= i.minStok).length;
  const categoriesList = Array.from(new Set(items.map(i => i.kategori)));

  const handleResetFilters = () => {
    setSearchTerm('');
    setCategoryFilter('ALL');
    setStartDate('');
    setEndDate('');
    setPageSize('25');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* HEADER SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Barang Jadi
            </p>
            <h3 className="text-2xl font-black text-slate-800 mt-1">
              {items.length} <span className="text-xs font-normal text-slate-500">Item</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">Total {totalStokPcsFiltered} pcs stok fisik</p>
          </div>
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
            <PackageCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Nilai Modal Persediaan
            </p>
            <h3 className="text-xl font-black text-slate-800 mt-1">
              Rp {totalNilaiModalFiltered.toLocaleString('id-ID')}
            </h3>
            <p className="text-xs text-slate-500 mt-1">Berdasarkan HPP / harga beli grosir</p>
          </div>
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Potensi Omset Penjualan
            </p>
            <h3 className="text-xl font-black text-emerald-600 mt-1">
              Rp {totalPotensiOmsetFiltered.toLocaleString('id-ID')}
            </h3>
            <p className="text-xs text-emerald-600/80 mt-1 font-semibold">
              Potensi Margin: Rp {(totalPotensiOmsetFiltered - totalNilaiModalFiltered).toLocaleString('id-ID')}
            </p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Peringatan Stok Menipis
            </p>
            <h3 className="text-2xl font-black text-rose-600 mt-1">
              {lowStockCount} <span className="text-xs font-normal text-rose-500">Barang</span>
            </h3>
            <p className="text-xs text-rose-500/80 mt-1">Segera restok dari supplier</p>
          </div>
          <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH TOOLBAR */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-3">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-800 text-sm">Pencarian & Filter Stok Barang Jadi</h3>
          </div>
          <button
            id="btn-tambah-barang-jadi"
            type="button"
            onClick={handleOpenAdd}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-xl transition shadow-sm text-xs flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Barang Jadi Baru</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end pt-1">
          {/* Search Keyword */}
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              Cari (Kode, Nama, Supplier)
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Ketik kata kunci..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-8 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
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

          {/* Category Dropdown */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-slate-400" />
              Kategori
            </label>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="w-full py-1.5 px-2.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
            >
              <option value="ALL">Semua Kategori</option>
              {categoriesList.map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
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
              className="w-full border-slate-300 rounded-xl px-2.5 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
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
              className="w-full border-slate-300 rounded-xl px-2.5 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            />
          </div>

          {/* Page Size Filter (all, 25, 50, 100) */}
          <div className="md:col-span-2 flex flex-col justify-end">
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
                    className={`flex-1 py-1 px-1 text-xs font-bold rounded-lg transition text-center whitespace-nowrap ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-xs'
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
              Total Ditemukan: <strong className="text-slate-900">{totalItems}</strong> Barang
            </span>
            <span className="text-slate-300">|</span>
            <span>
              Stok Fisik: <strong className="text-indigo-700">{totalStokPcsFiltered} Pcs</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span>
              Nilai Modal: <strong className="text-amber-700">Rp {Math.round(totalNilaiModalFiltered).toLocaleString('id-ID')}</strong>
            </span>
          </div>
          {(startDate || endDate || searchTerm || categoryFilter !== 'ALL' || pageSize !== '25') && (
            <div className="text-[11px] text-indigo-800 font-semibold bg-indigo-100/60 px-2 py-0.5 rounded-md">
              Filter Aktif
            </div>
          )}
        </div>
      </div>

      {/* TABLE DATA BARANG JADI */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-indigo-600" />
            Daftar Master Stok Pakaian & Barang Jadi
          </h3>
          <span className="text-xs text-slate-500 font-medium">
            Menampilkan {paginatedItems.length} dari {totalItems} barang
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-slate-700 text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Kode / SKU</th>
                <th className="px-4 py-3">Nama Barang Jadi</th>
                <th className="px-4 py-3">Kategori & Size</th>
                <th className="px-4 py-3">Supplier Grosir</th>
                <th className="px-4 py-3 text-right">Harga Beli (HPP)</th>
                <th className="px-4 py-3 text-right">Harga Jual POS</th>
                <th className="px-4 py-3 text-center">Stok Fisik</th>
                <th className="px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-slate-400 font-medium">
                    Tidak ada data barang jadi sesuai kriteria filter.
                  </td>
                </tr>
              ) : (
                paginatedItems.map(item => {
                  const isLow = item.stok <= item.minStok;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3 font-bold text-indigo-600">{item.kodeBarang}</td>
                      <td className="px-4 py-3 font-bold text-slate-800">
                        {item.namaBarang}
                        {item.keterangan && (
                          <p className="text-[11px] text-slate-400 font-normal mt-0.5">
                            {item.keterangan}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md font-semibold text-[11px] mr-1.5">
                          {item.kategori}
                        </span>
                        <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md font-bold text-[11px]">
                          Size: {item.size}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 font-medium">{item.supplier}</td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-700">
                        Rp {item.hargaBeli.toLocaleString('id-ID')}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-600">
                        Rp {item.hargaJual.toLocaleString('id-ID')}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="inline-flex items-center gap-1">
                          <span
                            className={`px-2.5 py-1 rounded-full font-extrabold text-xs ${
                              isLow
                                ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                            }`}
                          >
                            {item.stok} pcs
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenRestock(item)}
                            title="Restok / Tambah Pembelian Grosir"
                            className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg font-bold text-[11px] transition flex items-center gap-1"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                            <span>Restok</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(item)}
                            title="Edit Master Barang"
                            className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            title="Hapus Barang"
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          >
                            <Trash2 className="w-4 h-4" />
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
              Menampilkan <b>{totalItems > 0 ? startIndex + 1 : 0}</b> - <b>{endIndex}</b> dari <b>{totalItems}</b> barang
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
                            ? 'bg-indigo-600 text-white shadow-xs'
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

      {/* FORM MODAL MASTER BARANG JADI */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-xl border border-slate-200 overflow-hidden my-8">
            <div className="p-5 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-indigo-400" />
                <span>{editingId ? 'Edit Master Barang Jadi' : 'Tambah Barang Jadi Baru'}</span>
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kode Barang / SKU <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={kodeBarang}
                    onChange={e => setKodeBarang(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Contoh: KMJ-FLN-01"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Barang Jadi <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={namaBarang}
                    onChange={e => setNamaBarang(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Contoh: Kemeja Flanel Premium Red"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kategori</label>
                  <input
                    type="text"
                    value={kategori}
                    onChange={e => setKategori(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Kemeja / Jaket / Kaos / Celana"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Ukuran / Size</label>
                  <select
                    value={size}
                    onChange={e => setSize(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                  >
                    <option value="S">S</option>
                    <option value="M">M</option>
                    <option value="L">L</option>
                    <option value="XL">XL</option>
                    <option value="XXL">XXL</option>
                    <option value="ALL">ALL SIZE</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Supplier Grosir</label>
                  <input
                    type="text"
                    value={supplier}
                    onChange={e => setSupplier(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Nama Toko / Distributor Grosir"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Stok Awal (Pcs)</label>
                  <input
                    type="number"
                    min="0"
                    value={stok}
                    onChange={e => setStok(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Harga Beli Grosir / HPP (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={hargaBeli}
                    onChange={e => setHargaBeli(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Harga Jual Retail POS (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={hargaJual}
                    onChange={e => setHargaJual(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Batas Minimum Stok Warning
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={minStok}
                    onChange={e => setMinStok(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Catatan / Keterangan</label>
                  <input
                    type="text"
                    value={keterangan}
                    onChange={e => setKeterangan(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Bahan, warna, atau catatan khusus"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Data</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESTOCK / PEMBELIAN GROSIR MODAL */}
      {isRestockOpen && restockItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-xl border border-slate-200 overflow-hidden">
            <div className="p-5 bg-emerald-700 text-white flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <ArrowUpRight className="w-5 h-5 text-emerald-300" />
                <span>Restok Pembelian Grosir ({restockItem.namaBarang})</span>
              </h3>
              <button
                onClick={() => setIsRestockOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRestock} className="p-6 space-y-4">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex justify-between items-center">
                <div>
                  <p className="font-bold">{restockItem.namaBarang}</p>
                  <p className="text-emerald-700">Stok Saat Ini: {restockItem.stok} pcs</p>
                </div>
                <span className="px-2.5 py-1 bg-emerald-200 text-emerald-800 rounded-md font-bold">
                  SKU: {restockItem.kodeBarang}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Jumlah Restok (Pcs) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={qtyRestock}
                    onChange={e => setQtyRestock(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Harga Beli Grosir / Pcs (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={hargaBeliRestock}
                    onChange={e => setHargaBeliRestock(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Supplier Grosir</label>
                  <input
                    type="text"
                    value={supplierRestock}
                    onChange={e => setSupplierRestock(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Metode Pembayaran</label>
                  <select
                    value={metodeBayarRestock}
                    onChange={e => setMetodeBayarRestock(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                  >
                    <option value="tunai">Tunai / Transfer Direct</option>
                    <option value="tempo">Tempo / Hutang Supplier</option>
                  </select>
                </div>

                {metodeBayarRestock === 'tunai' && (
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Akun Kas / Bank Pengeluaran</label>
                    <select
                      value={akunKasBankRestock}
                      onChange={e => setAkunKasBankRestock(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
                    >
                      {akunList.map(a => (
                        <option key={a.kode} value={a.kode}>
                          {a.kode} - {a.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Catatan Restok</label>
                  <input
                    type="text"
                    value={catatanRestock}
                    onChange={e => setCatatanRestock(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-100 rounded-xl flex items-center justify-between font-bold text-xs text-slate-800">
                <span>Total Biaya Pembelian Grosir:</span>
                <span className="text-emerald-700 text-sm">
                  Rp {(qtyRestock * hargaBeliRestock).toLocaleString('id-ID')}
                </span>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsRestockOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Konfirmasi & Post Jurnal Pembelian</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Hapus Master Barang Jadi"
        message="Apakah Anda yakin ingin menghapus barang jadi ini dari database master?"
        onConfirm={confirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </div>
  );
};
