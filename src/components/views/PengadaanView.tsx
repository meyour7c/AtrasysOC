import React, { useState, useEffect, useMemo } from 'react';
import { PengadaanItem, ParameterItem, AkunItem, PembelianBarangJadiItem, BarangJadiItem } from '../../types';
import {
  getPengadaanList,
  simpanPengadaanBahan,
  hapusPengadaanBahan,
  getPembelianBarangJadiList,
  simpanPembelianBarangJadi,
  hapusPembelianBarangJadi,
  getBarangJadiList,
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
  AlertTriangle,
  ShoppingBag,
  Tag,
  CreditCard,
  Building2,
  DollarSign,
  Layers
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

  // Active Module Tab: 'bahan' | 'barang_jadi'
  const [activeTab, setActiveTab] = useState<'bahan' | 'barang_jadi'>('bahan');

  // PBJ (Pembelian Barang Jadi) States
  const [pbjList, setPbjList] = useState<PembelianBarangJadiItem[]>([]);
  const [barangJadiMaster, setBarangJadiMaster] = useState<BarangJadiItem[]>([]);
  const [isPbjModalOpen, setIsPbjModalOpen] = useState(false);
  const [pbjTanggal, setPbjTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [pbjNoFaktur, setPbjNoFaktur] = useState('');
  const [pbjSupplier, setPbjSupplier] = useState('');
  const [pbjMode, setPbjMode] = useState<'existing' | 'new'>('existing');
  const [pbjSelectedBjId, setPbjSelectedBjId] = useState('');
  const [pbjNamaBarang, setPbjNamaBarang] = useState('');
  const [pbjKodeBarang, setPbjKodeBarang] = useState('');
  const [pbjKategori, setPbjKategori] = useState('Kemeja Jadi');
  const [pbjSize, setPbjSize] = useState('L');
  const [pbjQty, setPbjQty] = useState<number | string>(10);
  const [pbjHargaBeli, setPbjHargaBeli] = useState<number | string>(50000);
  const [pbjMetodeBayar, setPbjMetodeBayar] = useState<'tunai' | 'tempo'>('tunai');
  const [pbjAkunKasBank, setPbjAkunKasBank] = useState('1101');
  const [pbjJatuhTempo, setPbjJatuhTempo] = useState(new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));
  const [pbjKeterangan, setPbjKeterangan] = useState('');

  // PBJ Filters
  const [pbjSearch, setPbjSearch] = useState('');
  const [pbjStartDate, setPbjStartDate] = useState('');
  const [pbjEndDate, setPbjEndDate] = useState('');
  const [pbjStatusFilter, setPbjStatusFilter] = useState<'ALL' | 'LUNAS' | 'BELUM LUNAS'>('ALL');

  // PBJ Delete Modal
  const [deletePbjModal, setDeletePbjModal] = useState<{
    isOpen: boolean;
    id: string | null;
    nama: string;
  }>({
    isOpen: false,
    id: null,
    nama: ''
  });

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
    setPbjList(getPembelianBarangJadiList());
    setBarangJadiMaster(getBarangJadiList());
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

  
  const resetPbjForm = () => {
    setPbjTanggal(new Date().toISOString().slice(0, 10));
    setPbjNoFaktur('');
    setPbjSupplier('');
    setPbjMode('existing');
    const firstBj = barangJadiMaster[0];
    if (firstBj) {
      setPbjSelectedBjId(firstBj.id);
      setPbjNamaBarang(firstBj.namaBarang);
      setPbjKodeBarang(firstBj.kodeBarang);
      setPbjKategori(firstBj.kategori || 'Pakaian Jadi');
      setPbjSize(firstBj.size || 'L');
      setPbjHargaBeli(firstBj.hargaBeli || 50000);
    } else {
      setPbjSelectedBjId('');
      setPbjNamaBarang('');
      setPbjKodeBarang('');
      setPbjKategori('Pakaian Jadi');
      setPbjSize('L');
      setPbjHargaBeli(50000);
    }
    setPbjQty(10);
    setPbjMetodeBayar('tunai');
    setPbjAkunKasBank('1101');
    setPbjJatuhTempo(new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));
    setPbjKeterangan('');
  };

  const handleSelectExistingBj = (bjId: string) => {
    setPbjSelectedBjId(bjId);
    const target = barangJadiMaster.find(b => b.id === bjId);
    if (target) {
      setPbjNamaBarang(target.namaBarang);
      setPbjKodeBarang(target.kodeBarang);
      setPbjKategori(target.kategori || 'Pakaian Jadi');
      setPbjSize(target.size || 'L');
      setPbjHargaBeli(target.hargaBeli || 50000);
      if (target.supplier && target.supplier !== '-') setPbjSupplier(target.supplier);
    }
  };

  const handleSubmitPbj = (e: React.FormEvent) => {
    e.preventDefault();
    const qtyNum = Number(pbjQty) || 0;
    const hargaBeliNum = Number(pbjHargaBeli) || 0;

    if (qtyNum <= 0) {
      showToast('Jumlah (Qty) harus lebih dari 0!', 'error');
      return;
    }
    if (hargaBeliNum <= 0) {
      showToast('Harga beli satuan harus lebih dari 0!', 'error');
      return;
    }
    if (!pbjSupplier.trim()) {
      showToast('Nama supplier wajib diisi!', 'error');
      return;
    }
    if (!pbjNamaBarang.trim()) {
      showToast('Nama produk barang jadi wajib diisi!', 'error');
      return;
    }

    const res = simpanPembelianBarangJadi({
      tanggal: pbjTanggal,
      nomorFaktur: pbjNoFaktur,
      supplier: pbjSupplier,
      barangJadiId: pbjMode === 'existing' ? pbjSelectedBjId : undefined,
      kodeBarang: pbjKodeBarang,
      namaBarang: pbjNamaBarang,
      kategori: pbjKategori,
      size: pbjSize,
      qty: qtyNum,
      hargaBeli: hargaBeliNum,
      metodeBayar: pbjMetodeBayar === 'tempo' ? 'tempo' : pbjAkunKasBank,
      akunKasBank: pbjAkunKasBank,
      tanggalJatuhTempo: pbjJatuhTempo,
      keterangan: pbjKeterangan
    });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      setIsPbjModalOpen(false);
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleDeletePbjConfirm = () => {
    if (!deletePbjModal.id) return;
    const res = hapusPembelianBarangJadi(deletePbjModal.id);
    setDeletePbjModal({ isOpen: false, id: null, nama: '' });
    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Filtered PBJ Data
  const filteredPbjData = useMemo(() => {
    return pbjList.filter(item => {
      if (!item) return false;
      if (pbjStartDate && item.tanggal < pbjStartDate) return false;
      if (pbjEndDate && item.tanggal > pbjEndDate) return false;
      if (pbjStatusFilter !== 'ALL' && item.status !== pbjStatusFilter) return false;

      const q = pbjSearch.toLowerCase().trim();
      if (!q) return true;

      return (
        (item.id || '').toLowerCase().includes(q) ||
        (item.nomorFaktur || '').toLowerCase().includes(q) ||
        (item.supplier || '').toLowerCase().includes(q) ||
        (item.namaBarang || '').toLowerCase().includes(q) ||
        (item.kodeBarang || '').toLowerCase().includes(q)
      );
    });
  }, [pbjList, pbjSearch, pbjStartDate, pbjEndDate, pbjStatusFilter]);

  const totalNominalPbjFiltered = useMemo(() => {
    return filteredPbjData.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
  }, [filteredPbjData]);

  const totalQtyPbjFiltered = useMemo(() => {
    return filteredPbjData.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  }, [filteredPbjData]);

  const totalHutangPbjFiltered = useMemo(() => {
    return filteredPbjData
      .filter(item => item.status === 'BELUM LUNAS')
      .reduce((sum, item) => sum + (Number(item.total) || 0), 0);
  }, [filteredPbjData]);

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
            Pembelian (Procurement)
          </h2>
          <p className="text-sm text-slate-500">
            Pusat manajemen pembelian konveksi: Pengadaan bahan baku kain produksi & pembelian produk pakaian jadi grosir.
          </p>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-slate-200 gap-2">
        <button
          id="tab-pembelian-bahan"
          onClick={() => setActiveTab('bahan')}
          className={`px-5 py-3 font-bold text-sm flex items-center gap-2 border-b-2 transition ${
            activeTab === 'bahan'
              ? 'border-blue-600 text-blue-600 bg-blue-50/50 rounded-t-xl'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Package className="w-4 h-4 text-cyan-600" />
          <span>Pengadaan Bahan Baku</span>
          <span className="bg-slate-200 text-slate-700 text-xs px-2 py-0.5 rounded-full font-semibold">
            {dataList.length}
          </span>
        </button>

        <button
          id="tab-pembelian-barang-jadi"
          onClick={() => setActiveTab('barang_jadi')}
          className={`px-5 py-3 font-bold text-sm flex items-center gap-2 border-b-2 transition ${
            activeTab === 'barang_jadi'
              ? 'border-blue-600 text-blue-600 bg-blue-50/50 rounded-t-xl'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShoppingBag className="w-4 h-4 text-indigo-600" />
          <span>Pembelian Barang Jadi</span>
          <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-full font-semibold">
            {pbjList.length}
          </span>
        </button>
      </div>

      {activeTab === 'bahan' && (
        mode === 'list' ? (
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
      ))}

      {/* TAB 2: PEMBELIAN BARANG JADI */}
      {activeTab === 'barang_jadi' && (
        <div className="space-y-6">
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Total Belanja Barang Jadi</p>
                <p className="text-xl font-black text-slate-800">
                  Rp {totalNominalPbjFiltered.toLocaleString('id-ID')}
                </p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                <Package className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Total Qty Dibeli</p>
                <p className="text-xl font-black text-slate-800">
                  {totalQtyPbjFiltered.toLocaleString('id-ID')} <span className="text-xs font-medium text-slate-500">pcs</span>
                </p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Hutang Belum Lunas (Tempo)</p>
                <p className="text-xl font-black text-amber-600">
                  Rp {totalHutangPbjFiltered.toLocaleString('id-ID')}
                </p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                <Tag className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Jumlah Transaksi</p>
                <p className="text-xl font-black text-slate-800">
                  {filteredPbjData.length} <span className="text-xs font-medium text-slate-500">Nota</span>
                </p>
              </div>
            </div>
          </div>

          {/* Table Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-50">
              <div>
                <h3 className="font-bold text-slate-700">Daftar Pembelian Barang Jadi</h3>
                <p className="text-xs text-slate-500">Pencatatan pembelian pakaian siap jual dari supplier (Otomatis kartu stok BJ & jurnal akuntansi)</p>
              </div>
              <button
                id="btn-tambah-pembelian-bj"
                onClick={() => {
                  resetPbjForm();
                  setIsPbjModalOpen(true);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-bold transition flex items-center gap-2 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>+ Input Pembelian Barang Jadi</span>
              </button>
            </div>

            {/* Filter Bar */}
            <div className="p-4 bg-slate-50/70 border-b border-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-5">
                  <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                    <Search className="w-3.5 h-3.5 text-slate-400" />
                    Cari Pembelian (Faktur, Supplier, Produk)
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={pbjSearch}
                      onChange={e => setPbjSearch(e.target.value)}
                      placeholder="Ketik kata kunci..."
                      className="w-full border-slate-300 rounded-xl pl-9 pr-8 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2 pointer-events-none" />
                    {pbjSearch && (
                      <button
                        onClick={() => setPbjSearch('')}
                        className="absolute right-2.5 top-1.5 text-slate-400 hover:text-slate-600 text-xs font-bold"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Dari Tanggal</label>
                  <input
                    type="date"
                    value={pbjStartDate}
                    onChange={e => setPbjStartDate(e.target.value)}
                    className="w-full border-slate-300 rounded-xl px-2.5 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Sampai Tanggal</label>
                  <input
                    type="date"
                    value={pbjEndDate}
                    onChange={e => setPbjEndDate(e.target.value)}
                    className="w-full border-slate-300 rounded-xl px-2.5 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Status Bayar</label>
                  <select
                    value={pbjStatusFilter}
                    onChange={e => setPbjStatusFilter(e.target.value as any)}
                    className="w-full border-slate-300 rounded-xl px-2.5 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  >
                    <option value="ALL">Semua Status</option>
                    <option value="LUNAS">LUNAS (Tunai/Bank)</option>
                    <option value="BELUM LUNAS">BELUM LUNAS (Tempo)</option>
                  </select>
                </div>

                <div className="md:col-span-1">
                  <button
                    onClick={() => {
                      setPbjSearch('');
                      setPbjStartDate('');
                      setPbjEndDate('');
                      setPbjStatusFilter('ALL');
                    }}
                    className="w-full py-1.5 border border-slate-300 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-100 transition flex items-center justify-center gap-1"
                    title="Reset Filter"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 uppercase font-semibold border-b border-slate-200">
                    <th className="py-3 px-4">Tanggal & Ref</th>
                    <th className="py-3 px-4">Supplier</th>
                    <th className="py-3 px-4">Barang Jadi</th>
                    <th className="py-3 px-4 text-right">Qty</th>
                    <th className="py-3 px-4 text-right">Harga Satuan</th>
                    <th className="py-3 px-4 text-right">Total Beli</th>
                    <th className="py-3 px-4 text-center">Metode & Status</th>
                    <th className="py-3 px-4 text-center">Ref Jurnal</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredPbjData.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-slate-400">
                        <ShoppingBag className="w-10 h-10 mx-auto mb-2 opacity-40" />
                        <p className="font-semibold text-sm">Belum ada data pembelian barang jadi.</p>
                        <p className="text-xs text-slate-400 mt-1">Klik "+ Input Pembelian Barang Jadi" untuk mencatat belanja baru.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredPbjData.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800">{item.tanggal}</div>
                          <div className="text-[11px] font-mono text-slate-500">{item.nomorFaktur || item.id}</div>
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-700">
                          {item.supplier}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800">{item.namaBarang}</div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                            <span className="font-mono">{item.kodeBarang}</span>
                            <span>•</span>
                            <span>{item.kategori}</span>
                            <span>•</span>
                            <span className="bg-slate-100 px-1.5 py-0.2 rounded font-semibold text-[10px]">{item.size}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-black text-slate-800">
                          {item.qty} pcs
                        </td>
                        <td className="py-3 px-4 text-right font-medium text-slate-600">
                          Rp {Number(item.hargaBeli).toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-4 text-right font-black text-blue-600">
                          Rp {Number(item.total).toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {item.status === 'LUNAS' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              LUNAS
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              <AlertTriangle className="w-3 h-3" />
                              TEMPO (Hutang)
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="font-mono text-[11px] text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                            {item.idJurnal || '-'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => setDeletePbjModal({ isOpen: true, id: item.id, nama: item.namaBarang })}
                            className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1.5 rounded-lg transition"
                            title="Hapus Pembelian & Storno Jurnal"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL INPUT PEMBELIAN BARANG JADI */}
      {isPbjModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-8 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-800">Input Pembelian Barang Jadi</h3>
                  <p className="text-xs text-slate-500">Mencatat pembelian pakaian siap jual & otomatis memposting jurnal akuntansi</p>
                </div>
              </div>
              <button
                onClick={() => setIsPbjModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-full transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitPbj} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tanggal Pembelian *</label>
                  <input
                    type="date"
                    required
                    value={pbjTanggal}
                    onChange={e => setPbjTanggal(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">No. Faktur / Surat Jalan Supplier</label>
                  <input
                    type="text"
                    value={pbjNoFaktur}
                    onChange={e => setPbjNoFaktur(e.target.value)}
                    placeholder="Contoh: INV-SUPP-9081"
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Supplier / Vendor *</label>
                <input
                  type="text"
                  required
                  value={pbjSupplier}
                  onChange={e => setPbjSupplier(e.target.value)}
                  placeholder="Contoh: CV Garment Abadi / Grosir Tanah Abang"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Mode Pemilihan Barang Jadi */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700">Produk Barang Jadi yang Dibeli</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPbjMode('existing')}
                      className={`px-3 py-1 rounded-lg font-bold text-[11px] transition ${
                        pbjMode === 'existing'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      Pilih dari Master
                    </button>
                    <button
                      type="button"
                      onClick={() => setPbjMode('new')}
                      className={`px-3 py-1 rounded-lg font-bold text-[11px] transition ${
                        pbjMode === 'new'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      + Buat Produk Baru
                    </button>
                  </div>
                </div>

                {pbjMode === 'existing' ? (
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">Pilih Produk Barang Jadi *</label>
                    <select
                      value={pbjSelectedBjId}
                      onChange={e => handleSelectExistingBj(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">-- Pilih Produk --</option>
                      {barangJadiMaster.map(b => (
                        <option key={b.id} value={b.id}>
                          {b.namaBarang} ({b.kodeBarang}) - {b.kategori} [{b.size}] - Stok Saat Ini: {b.stok} pcs
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Nama Produk Baru *</label>
                      <input
                        type="text"
                        required={pbjMode === 'new'}
                        value={pbjNamaBarang}
                        onChange={e => setPbjNamaBarang(e.target.value)}
                        placeholder="Contoh: Kemeja Flanel Slimfit"
                        className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-xs bg-white outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Kode Barang (Opsional)</label>
                      <input
                        type="text"
                        value={pbjKodeBarang}
                        onChange={e => setPbjKodeBarang(e.target.value)}
                        placeholder="Auto generate jika kosong"
                        className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-xs bg-white outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Kategori</label>
                      <input
                        type="text"
                        value={pbjKategori}
                        onChange={e => setPbjKategori(e.target.value)}
                        placeholder="Kemeja Jadi, Kaos, Celana..."
                        className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-xs bg-white outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Ukuran (Size)</label>
                      <input
                        type="text"
                        value={pbjSize}
                        onChange={e => setPbjSize(e.target.value)}
                        placeholder="M, L, XL, All Size..."
                        className="w-full border border-slate-300 rounded-xl px-3 py-1.5 text-xs bg-white outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Qty & Harga Beli */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Jumlah (Qty Pcs) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={pbjQty}
                    onChange={e => setPbjQty(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:ring-2 focus:ring-blue-500 font-black text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Harga Beli Satuan (Rp) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={pbjHargaBeli}
                    onChange={e => setPbjHargaBeli(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Total Pembelian (Rp)</label>
                  <div className="w-full border border-blue-200 bg-blue-50/50 rounded-xl px-3 py-2 text-xs font-black text-blue-700 flex items-center justify-between">
                    <span>Rp</span>
                    <span>{((Number(pbjQty) || 0) * (Number(pbjHargaBeli) || 0)).toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>

              {/* Metode Pembayaran */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Metode Pembayaran *</label>
                  <select
                    value={pbjMetodeBayar}
                    onChange={e => setPbjMetodeBayar(e.target.value as any)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
                  >
                    <option value="tunai">Tunai / Transfer (Kas & Bank)</option>
                    <option value="tempo">Tempo (Hutang Usaha / AP)</option>
                  </select>
                </div>

                {pbjMetodeBayar === 'tunai' ? (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Pilih Akun Kas / Bank *</label>
                    <select
                      value={pbjAkunKasBank}
                      onChange={e => setPbjAkunKasBank(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {akuns
                        .filter(a => a.kategori === 'Aset' && (a.kode.startsWith('1101') || a.kode.startsWith('1102') || a.kode.startsWith('11')))
                        .map(a => (
                          <option key={a.kode} value={a.kode}>
                            {a.kode} - {a.nama}
                          </option>
                        ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Tanggal Jatuh Tempo *</label>
                    <input
                      type="date"
                      required={pbjMetodeBayar === 'tempo'}
                      value={pbjJatuhTempo}
                      onChange={e => setPbjJatuhTempo(e.target.value)}
                      className="w-full border border-amber-300 bg-amber-50/40 rounded-xl px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-amber-500 font-semibold text-amber-800"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Catatan / Keterangan</label>
                <input
                  type="text"
                  value={pbjKeterangan}
                  onChange={e => setPbjKeterangan(e.target.value)}
                  placeholder="Catatan tambahan belanja (opsional)..."
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Accounting Info Box */}
              <div className="bg-blue-50/70 border border-blue-200 p-3.5 rounded-2xl flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div className="text-[11px] text-blue-900 leading-relaxed">
                  <span className="font-bold">Otomatisasi Akuntansi & Stok (SAK EMKM):</span>
                  <ul className="list-disc ml-4 mt-1 space-y-0.5">
                    <li>Stok barang jadi bertambah otomatis di master & kartu stok (tipe: MASUK).</li>
                    <li>Jurnal otomatis: <span className="font-mono font-bold">[Debit] 1105.04 Persediaan Barang Jadi</span> dan <span className="font-mono font-bold">[Kredit] {pbjMetodeBayar === 'tempo' ? '2101 Hutang Usaha' : pbjAkunKasBank + ' Kas/Bank'}</span>.</li>
                    {pbjMetodeBayar === 'tempo' && <li>Daftar tagihan otomatis tercatat di Buku Hutang & Piutang (Bills).</li>}
                  </ul>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsPbjModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition shadow-md flex items-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Simpan Pembelian & Jurnal</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal for PBJ */}
      <ConfirmModal
        isOpen={deletePbjModal.isOpen}
        title="Batalkan Pembelian Barang Jadi (Storno)"
        message={`Membatalkan pembelian '${deletePbjModal.nama}' akan memulihkan (mengurangi) stok Barang Jadi, menerbitkan jurnal storno pembalik akuntansi, dan menghapus tagihan hutang terkait. Apakah Anda yakin?`}
        onConfirm={handleDeletePbjConfirm}
        onClose={() => setDeletePbjModal({ isOpen: false, id: null, nama: '' })}
      />

      {/* Confirmation Modal for Bahan */}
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
