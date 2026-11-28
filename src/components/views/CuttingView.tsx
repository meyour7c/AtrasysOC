import React, { useState, useEffect, useMemo } from 'react';
import { CuttingItem, CuttingSizeRow, PengadaanItem, ParameterItem, CuttingStockOption, PenyesuaianCuttingItem, TipePenyesuaianCutting, AkunItem } from '../../types';
import {
  getCuttingList,
  simpanHasilCutting,
  hapusHasilCutting,
  getPengadaanList,
  getParameterList,
  hasPermission,
  createApprovalRequest,
  getAvailableCuttingStockList,
  getPenyesuaianCuttingList,
  simpanPenyesuaianCutting,
  hapusPenyesuaianCutting,
  getAccountMapping,
  getListAkun
} from '../../services/store';
import {
  Plus,
  ArrowLeft,
  Trash2,
  Scissors,
  Info,
  Layers,
  Edit3,
  PackageCheck,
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
  ArrowDownCircle,
  ArrowUpCircle,
  SlidersHorizontal,
  X
} from 'lucide-react';
import { ConfirmModal } from '../ConfirmModal';

interface CuttingViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  currentUserRole?: string;
  currentUserName?: string;
}

export const CuttingView: React.FC<CuttingViewProps> = ({
  showToast,
  currentUserRole,
  currentUserName
}) => {
  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [dataList, setDataList] = useState<CuttingItem[]>([]);
  const [pengadaanList, setPengadaanList] = useState<PengadaanItem[]>([]);
  const [parameters, setParameters] = useState<ParameterItem[]>([]);
  const [availableStockList, setAvailableStockList] = useState<CuttingStockOption[]>([]);

  // Filter & Pagination States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [pageSize, setPageSize] = useState<'25' | '50' | '100' | 'all'>('25');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Form states
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [editId, setEditId] = useState<string>('');

  const [tglCutting, setTglCutting] = useState<string>(new Date().toISOString().slice(0, 10));
  const [kodeBahan, setKodeBahan] = useState<string>('');
  const [jenisBahan, setJenisBahan] = useState<string>('');
  const [jenisPakaian, setJenisPakaian] = useState<string>('');
  const [nominalCutting, setNominalCutting] = useState<string>('');
  const [sizes, setSizes] = useState<CuttingSizeRow[]>([
    { size: 'M', qty: 0, berat: 0, waste: 0 },
    { size: 'L', qty: 0, berat: 0, waste: 0 }
  ]);

  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Delete modal state
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    id: string | null;
    title: string | null;
  }>({
    isOpen: false,
    id: null,
    title: null
  });

  // Penyesuaian Stok Cutting (Opsi C)
  const [penyesuaianList, setPenyesuaianList] = useState<PenyesuaianCuttingItem[]>([]);
  const [akunList, setAkunList] = useState<AkunItem[]>([]);
  const [adjModal, setAdjModal] = useState<{
    isOpen: boolean;
    tanggal: string;
    cuttingId: string;
    tipe: TipePenyesuaianCutting;
    sizeQtyMap: Record<string, string>;
    alasan: string;
    postingJurnal: boolean;
    akunDebit: string;
    akunKredit: string;
    nominalJurnal: string;
  }>({
    isOpen: false,
    tanggal: new Date().toISOString().slice(0, 10),
    cuttingId: '',
    tipe: 'KURANGI',
    sizeQtyMap: {},
    alasan: '',
    postingJurnal: false,
    akunDebit: '5101',
    akunKredit: '1105.02',
    nominalJurnal: ''
  });
  const [deleteAdjModal, setDeleteAdjModal] = useState<{
    isOpen: boolean;
    id: string | null;
    title: string | null;
  }>({
    isOpen: false,
    id: null,
    title: null
  });

  const loadData = () => {
    setDataList(getCuttingList());
    setPengadaanList(getPengadaanList());
    setParameters(getParameterList());
    setAvailableStockList(getAvailableCuttingStockList());
    setPenyesuaianList(getPenyesuaianCuttingList());
    setAkunList(getListAkun().filter(a => a.headerDetail !== 'Header'));
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('store_updated', handleUpdate);
    return () => window.removeEventListener('store_updated', handleUpdate);
  }, []);

  const handleSelectKodeBahan = (selectedKode: string) => {
    setKodeBahan(selectedKode);
    const found = pengadaanList.find(p => p.Kode_Bahan === selectedKode);
    if (found) {
      setJenisBahan(found.Jenis_Bahan);
      setNominalCutting(String(found.Nominal_Porsi || 0));

      const jb = (found.Jenis_Bahan || '').toLowerCase();
      const kd = (found.Kode_Bahan || '').toLowerCase();
      if (jb.includes('sweater') || jb.includes('swtr') || kd.includes('swtr')) {
        setJenisPakaian('Sweater');
      } else if (jb.includes('combed') || jb.includes('carded') || jb.includes('kaos') || kd.includes('kaos')) {
        setJenisPakaian('Kaos');
      } else if (jb.includes('fleece') || jb.includes('terry') || jb.includes('jaket') || jb.includes('hoodie') || kd.includes('jaket')) {
        setJenisPakaian('Jaket');
      } else if (jb.includes('drill') || jb.includes('kemeja') || jb.includes('oxford') || kd.includes('kemeja')) {
        setJenisPakaian('Kemeja');
      } else if (jb.includes('lacoste') || jb.includes('pique') || jb.includes('polo') || kd.includes('polo')) {
        setJenisPakaian('Polo');
      } else if (!jenisPakaian) {
        setJenisPakaian(found.Jenis_Bahan || 'Kaos');
      }
    }
  };

  const handleOpenAdd = () => {
    setIsEdit(false);
    setEditId('');
    setTglCutting(new Date().toISOString().slice(0, 10));
    setKodeBahan('');
    setJenisBahan('');
    setJenisPakaian('Kaos');
    setNominalCutting('');
    setSizes([
      { size: 'S', qty: 0, berat: 0, waste: 0 },
      { size: 'M', qty: 0, berat: 0, waste: 0 },
      { size: 'L', qty: 0, berat: 0, waste: 0 },
      { size: 'XL', qty: 0, berat: 0, waste: 0 }
    ]);
    setMode('form');
  };

  const handleOpenEdit = (item: CuttingItem) => {
    setIsEdit(true);
    setEditId(item.id);
    setTglCutting(item.tglCutting || new Date().toISOString().slice(0, 10));
    setKodeBahan(item.kodeBahan || '');
    setJenisBahan(item.jenisBahan || '');
    let jp = item.jenisPakaian || '';
    if (!jp) {
      const jb = (item.jenisBahan || '').toLowerCase();
      const kd = (item.kodeCutting || item.id || '').toLowerCase();
      if (jb.includes('sweater') || jb.includes('swtr') || kd.includes('swtr')) jp = 'Sweater';
      else if (jb.includes('combed') || jb.includes('carded') || jb.includes('kaos') || kd.includes('kaos')) jp = 'Kaos';
      else if (jb.includes('fleece') || jb.includes('terry') || jb.includes('jaket') || jb.includes('hoodie') || kd.includes('jaket')) jp = 'Jaket';
      else if (jb.includes('drill') || jb.includes('kemeja') || kd.includes('kemeja')) jp = 'Kemeja';
      else if (jb.includes('lacoste') || jb.includes('pique') || jb.includes('polo') || kd.includes('polo')) jp = 'Polo';
      else jp = item.jenisBahan || 'Kaos';
    }
    setJenisPakaian(jp);
    setNominalCutting(item.nominalCutting ? String(item.nominalCutting) : '');
    setSizes(
      item.sizes && item.sizes.length > 0
        ? item.sizes.map(s => ({ ...s }))
        : [
            { size: 'S', qty: 0, berat: 0, waste: 0 },
            { size: 'M', qty: 0, berat: 0, waste: 0 },
            { size: 'L', qty: 0, berat: 0, waste: 0 },
            { size: 'XL', qty: 0, berat: 0, waste: 0 }
          ]
    );
    setMode('form');
  };

  const addSizeRow = () => {
    setSizes(prev => [...prev, { size: '', qty: 0, berat: 0, waste: 0 }]);
  };

  const removeSizeRow = (idx: number) => {
    setSizes(prev => prev.filter((_, i) => i !== idx));
  };

  const updateSizeRow = (idx: number, field: keyof CuttingSizeRow, value: any) => {
    setSizes(prev => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: value };
      return copy;
    });
  };

  const nominalNum = Math.round(Number(nominalCutting) || 0);
  const filteredSizes = sizes.filter(s => s.size && Number(s.qty) > 0);
  const isStrictBalanced = !!kodeBahan && filteredSizes.length > 0 && nominalNum > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStrictBalanced) {
      if (!kodeBahan) {
        showToast('Peringatan: Pilih kode pengadaan bahan baku!', 'error');
        return;
      }
      if (filteredSizes.length === 0) {
        showToast('Peringatan: Isi minimal 1 ukuran size hasil cutting dengan kuantiti > 0!', 'error');
        return;
      }
      if (nominalNum <= 0) {
        showToast('[BLOKIR STRICT DOUBLE-ENTRY] Nominal hasil cutting harus lebih dari 0. Periksa input berat/pengadaan.', 'error');
        return;
      }
      showToast('[BLOKIR STRICT DOUBLE-ENTRY] Data hasil cutting tidak seimbang atau tidak lengkap.', 'error');
      return;
    }

    setIsLoading(true);

    const payloadData = {
      isEdit,
      id: editId,
      tglCutting,
      kodeBahan,
      jenisBahan,
      jenisPakaian,
      sizes: filteredSizes,
      nominalCutting
    };

    if (isEdit) {
      const canDirectEdit = hasPermission(currentUserRole, 'action_edit_direct');
      if (!canDirectEdit) {
        const reqRes = createApprovalRequest({
          targetType: 'CUTTING',
          actionType: 'EDIT',
          targetId: editId,
          targetTitle: `Hasil Cutting ${jenisBahan} (${kodeBahan})`,
          requestedBy: currentUserName || currentUserRole || 'Staff',
          payload: payloadData
        });
        setIsLoading(false);
        showToast(reqRes.message, 'info');
        setMode('list');
        return;
      }
    }

    const res = simpanHasilCutting(payloadData);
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
    if (!deleteModal.id) return;
    const id = deleteModal.id;

    const canDirectDelete = hasPermission(currentUserRole, 'action_delete_direct');
    if (!canDirectDelete) {
      const reqRes = createApprovalRequest({
        targetType: 'CUTTING',
        actionType: 'DELETE',
        targetId: id,
        targetTitle: `Hasil Cutting ${id}`,
        requestedBy: currentUserName || currentUserRole || 'Staff'
      });
      setDeleteModal({ isOpen: false, id: null, title: null });
      showToast(reqRes.message, 'info');
      return;
    }

    const res = hapusHasilCutting(id);
    setDeleteModal({ isOpen: false, id: null, title: null });
    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Handlers Penyesuaian Stok Cutting (Opsi C)
  const handleOpenAdjModal = (preselectedCuttingId?: string) => {
    const freshStock = getAvailableCuttingStockList();
    setAvailableStockList(freshStock);
    const targetCut = preselectedCuttingId
      ? dataList.find(c => c.id === preselectedCuttingId || c.kodeCutting === preselectedCuttingId)
      : dataList[0];

    const mapping = getAccountMapping();
    const defaultSetengahJadi = targetCut?.kodeAkunSetengahJadi || mapping.persediaanBarangSetengahJadi || '1105.02';
    const defaultBeban = mapping.bebanHPP || '5101';

    const initMap: Record<string, string> = {};
    if (targetCut) {
      (targetCut.sizes || []).forEach(s => {
        if (s.size) initMap[s.size.toUpperCase().trim()] = '';
      });
    }

    setAdjModal({
      isOpen: true,
      tanggal: new Date().toISOString().slice(0, 10),
      cuttingId: targetCut ? targetCut.id : '',
      tipe: 'KURANGI',
      sizeQtyMap: initMap,
      alasan: '',
      postingJurnal: false,
      akunDebit: defaultBeban,
      akunKredit: defaultSetengahJadi,
      nominalJurnal: ''
    });
  };

  const handleAdjCuttingChange = (newCuttingId: string, nextTipe?: TipePenyesuaianCutting) => {
    const targetCut = dataList.find(c => c.id === newCuttingId || c.kodeCutting === newCuttingId);
    const mapping = getAccountMapping();
    const defaultSetengahJadi = targetCut?.kodeAkunSetengahJadi || mapping.persediaanBarangSetengahJadi || '1105.02';
    const defaultBeban = mapping.bebanHPP || '5101';
    const activeTipe = nextTipe || adjModal.tipe;

    const initMap: Record<string, string> = {};
    if (targetCut) {
      (targetCut.sizes || []).forEach(s => {
        if (s.size) initMap[s.size.toUpperCase().trim()] = '';
      });
    }

    setAdjModal(prev => ({
      ...prev,
      cuttingId: newCuttingId,
      tipe: activeTipe,
      sizeQtyMap: nextTipe ? prev.sizeQtyMap : initMap,
      akunDebit: activeTipe === 'KURANGI' ? defaultBeban : defaultSetengahJadi,
      akunKredit: activeTipe === 'KURANGI' ? defaultSetengahJadi : defaultBeban,
      nominalJurnal: nextTipe ? prev.nominalJurnal : ''
    }));
  };

  const handleAdjSizeQtyChange = (sz: string, val: string) => {
    setAdjModal(prev => {
      const nextMap = { ...prev.sizeQtyMap, [sz]: val };
      const stockOpt: CuttingStockOption | undefined = availableStockList.find(s => s.id === prev.cuttingId || s.kodeCutting === prev.cuttingId);
      const totalQty = (Object.values(nextMap) as string[]).reduce((sum: number, v: string) => sum + (parseInt(v, 10) || 0), 0);
      const estimatedVal = stockOpt && totalQty > 0 ? String(Math.round(totalQty * (stockOpt.unitCost || 0))) : '';
      return {
        ...prev,
        sizeQtyMap: nextMap,
        nominalJurnal: estimatedVal
      };
    });
  };

  const handleAdjSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjModal.cuttingId) {
      showToast('Pilih data hasil cutting terlebih dahulu.', 'error');
      return;
    }

    const sizesPayload = Object.entries(adjModal.sizeQtyMap)
      .map(([size, q]: [string, string]) => ({ size, qty: parseInt(q, 10) || 0 }))
      .filter(item => item.qty > 0);

    if (sizesPayload.length === 0) {
      showToast('Isi minimal 1 jumlah qty penyesuaian (> 0).', 'error');
      return;
    }

    const res = simpanPenyesuaianCutting({
      tanggal: adjModal.tanggal,
      cuttingId: adjModal.cuttingId,
      tipe: adjModal.tipe,
      sizes: sizesPayload,
      alasan: adjModal.alasan,
      postingJurnal: adjModal.postingJurnal,
      akunDebit: adjModal.akunDebit,
      akunKredit: adjModal.akunKredit,
      nominalJurnal: adjModal.nominalJurnal,
      createdBy: currentUserName || currentUserRole || 'Staff'
    });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      setAdjModal(prev => ({ ...prev, isOpen: false }));
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleDeleteAdjConfirm = () => {
    if (!deleteAdjModal.id) return;
    const res = hapusPenyesuaianCutting(deleteAdjModal.id);
    setDeleteAdjModal({ isOpen: false, id: null, title: null });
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
      if (startDate && item.tglCutting && item.tglCutting < startDate) return false;
      if (endDate && item.tglCutting && item.tglCutting > endDate) return false;

      // Search keyword filter
      const q = searchQuery.toLowerCase().trim();
      if (!q) return true;

      return (
        (item.kodeCutting || '').toLowerCase().includes(q) ||
        (item.kodeBahan || '').toLowerCase().includes(q) ||
        (item.jenisBahan || '').toLowerCase().includes(q) ||
        (item.jenisPakaian || '').toLowerCase().includes(q) ||
        (item.sizes || []).some(s => s.size.toLowerCase().includes(q))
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
  const totalAwalPcsFiltered = useMemo(() => {
    return filteredData.reduce((sum, item) => sum + (Number(item.totalQtyPcs) || 0), 0);
  }, [filteredData]);

  const totalSisaPcsFiltered = useMemo(() => {
    return filteredData.reduce((sum, item) => {
      const stockOpt = availableStockList.find(s => s.id === item.id || s.kodeCutting === item.kodeCutting);
      const sisa = stockOpt ? stockOpt.totalSisaPcs : item.totalQtyPcs;
      return sum + (sisa || 0);
    }, 0);
  }, [filteredData, availableStockList]);

  const totalNominalJurnalFiltered = useMemo(() => {
    return filteredData.reduce((sum, item) => sum + (Number(item.nominalCutting) || 0), 0);
  }, [filteredData]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStartDate('');
    setEndDate('');
    setPageSize('25');
    setCurrentPage(1);
  };

  // Find selected parameter to show mapped account info
  const paramJenis = parameters.find(
    p => p.Kategori_Parameter === 'Jenis Bahan' && p.Nilai_Parameter === jenisBahan
  );

  const adjSelectedCutting = dataList.find(c => c.id === adjModal.cuttingId || c.kodeCutting === adjModal.cuttingId);
  const adjSelectedStock: CuttingStockOption | undefined = availableStockList.find(s => s.id === adjModal.cuttingId || s.kodeCutting === adjModal.cuttingId);
  const adjTotalQty = (Object.values(adjModal.sizeQtyMap) as string[]).reduce((sum: number, v: string) => sum + (parseInt(v, 10) || 0), 0);
  const adjSuggestedNominal = adjSelectedStock ? Math.round(adjTotalQty * (adjSelectedStock.unitCost || 0)) : 0;

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Scissors className="w-7 h-7 text-indigo-600" />
            Hasil Cutting Bahan
          </h2>
          <p className="text-sm text-slate-500">
            Pencatatan pemotongan bahan baku menjadi barang setengah jadi (persediaan per size) & jurnal otomatis.
          </p>
        </div>
      </div>

      {mode === 'list' ? (
        <>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-slate-50">
            <h3 className="font-bold text-slate-700 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-500" />
              Daftar Hasil Cutting
            </h3>
            <div className="flex items-center gap-2">
              <button
                id="btn-penyesuaian-cutting"
                onClick={() => handleOpenAdjModal()}
                className="bg-amber-500 hover:bg-amber-600 text-white px-3.5 py-2 rounded-xl text-sm font-bold transition flex items-center gap-2 shadow-sm"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Penyesuaian Stok</span>
              </button>
              <button
                id="btn-tambah-cutting"
                onClick={handleOpenAdd}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-bold transition flex items-center gap-2 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>+ Input Hasil Cutting</span>
              </button>
            </div>
          </div>

          {/* Filter Bar (Date, Keyword, Page Size) */}
          <div className="p-4 bg-slate-50/70 border-b border-slate-200 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              {/* Search Bar */}
              <div className="md:col-span-4">
                <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  Cari Cutting (Kode, Ref Bahan, Jenis, Size)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Ketik kata kunci pencarian..."
                    className="w-full border-slate-300 rounded-xl pl-9 pr-8 py-1.5 border text-xs bg-white shadow-xs outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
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
                  Total Ditemukan: <strong className="text-slate-900">{totalItems}</strong> Data
                </span>
                <span className="text-slate-300">|</span>
                <span>
                  Total Qty Awal: <strong className="text-indigo-700">{totalAwalPcsFiltered.toLocaleString('id-ID')} Pcs</strong>
                </span>
                <span className="text-slate-300">|</span>
                <span>
                  Total Sisa Stok Ready: <strong className="text-emerald-700">{totalSisaPcsFiltered.toLocaleString('id-ID')} Pcs</strong>
                </span>
                <span className="text-slate-300">|</span>
                <span>
                  Total Jurnal: <strong className="text-blue-700">Rp {Math.round(totalNominalJurnalFiltered).toLocaleString('id-ID')}</strong>
                </span>
              </div>
              {(startDate || endDate || searchQuery || pageSize !== '25') && (
                <div className="text-[11px] text-indigo-800 font-semibold bg-indigo-100/60 px-2 py-0.5 rounded-md">
                  Filter Aktif
                </div>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-semibold border-b">
                  <th className="py-3 px-5">Tanggal</th>
                  <th className="py-3 px-5">Kode Cutting</th>
                  <th className="py-3 px-5">Kode Ref Bahan</th>
                  <th className="py-3 px-5">Jenis Bahan</th>
                  <th className="py-3 px-5">Rincian Size (Awal)</th>
                  <th className="py-3 px-5 text-right">Total Awal</th>
                  <th className="py-3 px-5 text-center bg-emerald-50/50">Sisa Stok (Ready)</th>
                  <th className="py-3 px-5 text-right">Nominal Jurnal</th>
                  <th className="py-3 px-5 text-center w-28">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-8 text-slate-400 italic">
                      Belum ada data hasil cutting sesuai kriteria filter.
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((item) => {
                    const stockOpt = availableStockList.find(
                      s => s.id === item.id || s.kodeCutting === item.kodeCutting
                    );
                    const totalSisa = stockOpt ? stockOpt.totalSisaPcs : item.totalQtyPcs;
                    const sizeMap = stockOpt?.sizes || {};

                    return (
                      <tr key={item.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-5 text-slate-600">{item.tglCutting}</td>
                        <td className="py-3 px-5 font-mono text-xs font-bold text-indigo-600">
                          {item.kodeCutting}
                        </td>
                        <td className="py-3 px-5 font-mono text-xs text-slate-600">
                          {item.kodeBahan}
                        </td>
                        <td className="py-3 px-5 font-semibold text-slate-800">
                          <div>{item.jenisBahan}</div>
                          <span className="inline-block mt-0.5 px-2 py-0.5 text-[10px] font-bold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {(() => {
                              const jp = (item.jenisPakaian || '').trim();
                              if (jp) return jp;
                              const jb = (item.jenisBahan || '').toLowerCase();
                              const kd = (item.kodeCutting || item.id || '').toLowerCase();
                              if (jb.includes('sweater') || jb.includes('swtr') || kd.includes('swtr')) return 'Sweater';
                              if (jb.includes('fleece') || jb.includes('terry') || jb.includes('jaket') || jb.includes('hoodie') || kd.includes('jaket')) return 'Jaket';
                              if (jb.includes('combed') || jb.includes('carded') || jb.includes('kaos') || kd.includes('kaos')) return 'Kaos';
                              if (jb.includes('drill') || jb.includes('kemeja') || kd.includes('kemeja')) return 'Kemeja';
                              if (jb.includes('lacoste') || jb.includes('pique') || jb.includes('polo') || kd.includes('polo')) return 'Polo';
                              return item.jenisBahan || 'Lainnya';
                            })()}
                          </span>
                        </td>
                        <td className="py-3 px-5">
                          <div className="flex flex-wrap gap-1">
                            {item.sizes.map((s, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded text-xs font-mono font-medium"
                              >
                                {s.size}: {s.qty} pcs
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-5 text-right font-bold text-slate-700">
                          {item.totalQtyPcs} pcs
                        </td>

                        {/* SISA STOK COLUMN */}
                        <td className="py-3 px-5 bg-emerald-50/30">
                          {totalSisa <= 0 ? (
                            <div className="text-center">
                              <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-500 border border-slate-200 px-2.5 py-0.5 rounded-full text-xs font-bold">
                                Habis (0 pcs)
                              </span>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs text-emerald-800 font-semibold flex items-center gap-1">
                                  <PackageCheck className="w-3.5 h-3.5 text-emerald-600" /> Sisa:
                                </span>
                                <span className="font-extrabold text-xs text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md border border-emerald-300">
                                  {totalSisa} pcs
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {Object.entries(sizeMap)
                                  .filter(([_, q]) => (q as number) > 0)
                                  .map(([sz, q]) => (
                                    <span
                                      key={sz}
                                      className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded text-[11px] font-mono font-bold"
                                    >
                                      {sz}: {String(q)}
                                    </span>
                                  ))}
                              </div>
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-5 text-right font-bold text-emerald-600">
                          Rp {Math.round(item.nominalCutting || 0).toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-5 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleOpenAdjModal(item.id)}
                              className="bg-cyan-100 hover:bg-cyan-200 text-cyan-800 px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1"
                              title="Sesuaikan stok (kurangi/tambah) tanpa mengubah data cutting awal"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5" /> Sesuaikan
                            </button>
                            <button
                              onClick={() => handleOpenEdit(item)}
                              className="bg-amber-100 hover:bg-amber-200 text-amber-800 px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button
                              onClick={() => setDeleteModal({ isOpen: true, id: item.id, title: item.kodeCutting })}
                              className="bg-rose-100 hover:bg-rose-200 text-rose-700 px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Hapus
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

        {/* RIWAYAT PENYESUAIAN STOK (Opsi C) */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h3 className="font-bold text-slate-700 flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-amber-500" />
              Riwayat Penyesuaian Stok Cutting
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-semibold border-b">
                  <th className="py-2 px-4">Tanggal</th>
                  <th className="py-2 px-4">Kode Cutting</th>
                  <th className="py-2 px-4">Jenis</th>
                  <th className="py-2 px-4">Tipe</th>
                  <th className="py-2 px-4">Rincian Size</th>
                  <th className="py-2 px-4 text-right">Nominal Jurnal</th>
                  <th className="py-2 px-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {penyesuaianList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-6 text-slate-400 italic">
                      Belum ada riwayat penyesuaian stok.
                    </td>
                  </tr>
                ) : (
                  penyesuaianList.map((adj) => (
                    <tr key={adj.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-2 px-4 whitespace-nowrap">{adj.tanggal}</td>
                      <td className="py-2 px-4 font-mono font-bold text-indigo-600">{adj.kodeCutting}</td>
                      <td className="py-2 px-4">
                        <div className="font-semibold">{adj.jenisBahan}</div>
                        <div className="text-[10px] text-slate-400">{adj.jenisPakaian}</div>
                      </td>
                      <td className="py-2 px-4">
                        {adj.tipe === 'KURANGI' ? (
                          <span className="inline-flex items-center gap-1 text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                            <ArrowDownCircle className="w-3 h-3" /> Kurangi
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                            <ArrowUpCircle className="w-3 h-3" /> Tambah
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {adj.sizes.map((s, i) => (
                            <span key={i} className="bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded font-mono font-bold">
                              {s.size}: {s.qty}
                            </span>
                          ))}
                        </div>
                        {adj.alasan && <div className="text-[10px] text-slate-500 mt-0.5 italic truncate max-w-[200px]" title={adj.alasan}>{adj.alasan}</div>}
                      </td>
                      <td className="py-2 px-4 text-right">
                        {adj.postingJurnal ? (
                          <div className="font-bold text-slate-800">
                            Rp {Math.round(adj.nominalJurnal || 0).toLocaleString('id-ID')}
                            <div className="text-[9px] text-emerald-600 flex items-center justify-end gap-1 mt-0.2">
                              <CheckCircle2 className="w-2.5 h-2.5" /> Jurnal Aktif
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Tanpa Jurnal</span>
                        )}
                      </td>
                      <td className="py-2 px-4 text-center">
                        <button
                          onClick={() => setDeleteAdjModal({ isOpen: true, id: adj.id, title: `${adj.kodeCutting} (${adj.tipe})` })}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition"
                          title="Hapus riwayat & batalkan penyesuaian"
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
        </>
      ) : (
        <div className="max-w-4xl bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
          <div className="mb-6 border-b border-slate-200 pb-4 flex items-center justify-between">
            <h4 className="text-xl font-bold text-slate-800">
              {isEdit ? 'Edit Hasil Cutting' : 'Input Hasil Cutting Baru'}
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
                  a. Tanggal Cutting *
                </label>
                <input
                  type="date"
                  value={tglCutting}
                  onChange={e => setTglCutting(e.target.value)}
                  required
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  b. Ambil Kode Bahan (Ref Pengadaan) *
                </label>
                {(() => {
                  const availablePengadaan = pengadaanList.filter(p => {
                    // Jika mode edit, izinkan kode bahan dari item yang sedang diedit
                    if (isEdit && editId) {
                      const currentItem = dataList.find(d => d.id === editId);
                      if (currentItem && currentItem.kodeBahan === p.Kode_Bahan) {
                        return true;
                      }
                    }
                    // Sembunyikan bahan yang sudah pernah di-cutting
                    const isAlreadyCut = dataList.some(c => c.kodeBahan === p.Kode_Bahan);
                    if (isAlreadyCut) return false;

                    // Sembunyikan bahan yang nominal/stoknya sudah nol
                    const nominal = Number(p.Nominal_Porsi) || 0;
                    const pcs = Number(p.Jml_Cutting_Pcs) || 0;
                    const berat = Number(p.Berat) || 0;
                    if (nominal <= 0 && pcs <= 0 && berat <= 0) return false;

                    return true;
                  });

                  return (
                    <select
                      value={kodeBahan}
                      onChange={e => handleSelectKodeBahan(e.target.value)}
                      required
                      className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-semibold font-mono"
                    >
                      <option value="">-- Pilih Kode Pengadaan Bahan Mentah (Belum Di-Cutting) --</option>
                      {availablePengadaan.length === 0 ? (
                        <option value="" disabled>
                          (Tidak ada bahan mentah yang siap di-cutting / Semua sudah di-cutting)
                        </option>
                      ) : (
                        availablePengadaan.map(p => (
                          <option key={p.Kode_Bahan} value={p.Kode_Bahan}>
                            {p.Kode_Bahan} - {p.Jenis_Bahan} ({p.Supplier}) [Nominal: Rp {Math.round(p.Nominal_Porsi || 0).toLocaleString('id-ID')}]
                          </option>
                        ))
                      )}
                    </select>
                  );
                })()}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  c. Nama Jenis Bahan *
                </label>
                <input
                  type="text"
                  value={jenisBahan}
                  onChange={e => setJenisBahan(e.target.value)}
                  required
                  placeholder="Terisi otomatis dari pengadaan"
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  d. Kategori / Jenis Pakaian *
                </label>
                <select
                  value={jenisPakaian}
                  onChange={e => setJenisPakaian(e.target.value)}
                  required
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-semibold"
                >
                  <option value="">-- Pilih Jenis Pakaian --</option>
                  {parameters.filter(p => p.Kategori_Parameter === 'Jenis Pakaian').length > 0 ? (
                    parameters.filter(p => p.Kategori_Parameter === 'Jenis Pakaian').map(p => (
                      <option key={p.Nilai_Parameter} value={p.Nilai_Parameter}>
                        {p.Nilai_Parameter}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="Kaos">Kaos</option>
                      <option value="Jaket">Jaket / Hoodie</option>
                      <option value="Kemeja">Kemeja</option>
                      <option value="Polo">Polo</option>
                    </>
                  )}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  * Kategori pakaian ini akan disinkronkan langsung ke pilihan stok di menu Order Baru.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  e. Nominal Nilai Cutting (Rp)
                </label>
                <input
                  type="number"
                  value={nominalCutting}
                  onChange={e => setNominalCutting(e.target.value)}
                  placeholder="Default sesuai nominal pengadaan"
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold text-emerald-700"
                />
              </div>
            </div>

            {/* d. Input Dynamic Size Results */}
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h5 className="font-bold text-sm text-slate-800">d. Hasil Cutting (Ukuran Size & Jumlah)</h5>
                  <p className="text-xs text-slate-500">Isi qty (pcs), berat cutting (kg), dan waste buangan (kg) per ukuran size.</p>
                </div>
                <button
                  type="button"
                  onClick={addSizeRow}
                  className="bg-indigo-100 hover:bg-indigo-200 text-indigo-700 text-xs px-3 py-1.5 rounded-lg border border-indigo-300 font-bold transition flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Size
                </button>
              </div>

              <div className="space-y-3">
                {sizes.map((row, idx) => (
                  <div key={idx} className="flex flex-wrap gap-3 items-center bg-white p-3 rounded-xl border border-slate-200">
                    <div className="w-28">
                      <label className="block text-xs text-slate-500 mb-1 font-semibold">Size</label>
                      <input
                        type="text"
                        placeholder="M, L, XL"
                        value={row.size}
                        onChange={e => updateSizeRow(idx, 'size', e.target.value.toUpperCase())}
                        required
                        className="w-full border-slate-300 rounded-lg px-3 py-1.5 border text-sm uppercase font-mono font-bold"
                      />
                    </div>
                    <div className="w-32">
                      <label className="block text-xs text-slate-500 mb-1 font-semibold">Hasil Qty (Pcs)</label>
                      <input
                        type="number"
                        placeholder="0"
                        value={row.qty || ''}
                        onChange={e => updateSizeRow(idx, 'qty', e.target.value)}
                        required
                        className="w-full border-slate-300 rounded-lg px-3 py-1.5 border text-sm font-bold text-slate-800"
                      />
                    </div>
                    <div className="w-36">
                      <label className="block text-xs text-slate-500 mb-1 font-semibold">Berat Fabric (Kg)</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={row.berat || ''}
                        onChange={e => updateSizeRow(idx, 'berat', e.target.value)}
                        className="w-full border-slate-300 rounded-lg px-3 py-1.5 border text-sm"
                      />
                    </div>
                    <div className="w-36">
                      <label className="block text-xs text-slate-500 mb-1 font-semibold">Waste Buangan (Kg)</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={row.waste || ''}
                        onChange={e => updateSizeRow(idx, 'waste', e.target.value)}
                        className="w-full border-slate-300 rounded-lg px-3 py-1.5 border text-sm"
                      />
                    </div>
                    {sizes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSizeRow(idx)}
                        className="mt-5 bg-rose-100 hover:bg-rose-200 text-rose-700 px-3 py-1.5 rounded-lg text-xs font-bold border border-rose-300 transition"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                ))}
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
                        Debit: [{paramJenis?.Kode_Akun || '1105'}] Persediaan Barang Setengah Jadi (Rp {nominalNum.toLocaleString('id-ID')}) == Kredit: [1103] Persediaan Bahan Baku (Rp {nominalNum.toLocaleString('id-ID')})
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                    <div>
                      <span className="font-bold text-rose-900">Tombol Simpan Terkunci (Strict Double-Entry):</span>
                      <p className="text-xs text-rose-700 font-medium mt-0.5">
                        {!kodeBahan
                          ? 'Pilih kode pengadaan bahan baku terlebih dahulu.'
                          : filteredSizes.length === 0
                          ? 'Isi minimal 1 ukuran size hasil cutting dengan kuantiti > 0.'
                          : 'Nominal pemakaian hasil cutting bernilai Rp 0 (periksa input berat/waste).'}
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
                title={!isStrictBalanced ? 'Tombol dikunci: Pastikan bahan dipilih dan nominal > 0' : 'Simpan Hasil Cutting'}
                className={`font-bold py-2.5 px-6 rounded-xl transition shadow-sm text-sm flex items-center gap-2 ${
                  isStrictBalanced
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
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
                    ? 'Tombol Terkunci (Debit ≠ Kredit)'
                    : isEdit
                    ? 'Update Hasil Cutting'
                    : 'Simpan Hasil Cutting & Posting Jurnal'}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

    {/* Modal Penyesuaian Stok Cutting (Opsi C) */}
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity ${
        adjModal.isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div
        className={`relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl ${
          adjModal.isOpen ? 'animate-fade-in' : 'opacity-0 scale-95'
        }`}
      >
        <div className="p-4 md:p-6 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10 rounded-t-2xl">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-amber-500" />
            Penyesuaian Stok Cutting (Opsi C)
          </h3>
          <button
            onClick={() => setAdjModal(prev => ({ ...prev, isOpen: false }))}
            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
            aria-label="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleAdjSubmit} className="p-4 md:p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Calendar className="w-4 h-4 text-slate-400" />
                Tanggal *
              </label>
              <input
                type="date"
                value={adjModal.tanggal}
                onChange={e => setAdjModal(prev => ({ ...prev, tanggal: e.target.value }))}
                required
                className="w-full border-slate-300 rounded-xl px-3 py-2 border focus:ring-2 focus:ring-amber-500 outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Scissors className="w-4 h-4 text-indigo-600" />
                Hasil Cutting (Pilih) *
              </label>
              <select
                value={adjModal.cuttingId}
                onChange={e => {
                  const val = e.target.value;
                  handleAdjCuttingChange(val);
                }}
                required
                className="w-full border-slate-300 rounded-xl px-3 py-2 border focus:ring-2 focus:ring-amber-500 outline-none text-sm font-mono"
              >
                <option value="">-- Pilih Data Hasil Cutting --</option>
                {dataList.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.kodeCutting} — {c.jenisBahan} ({c.jenisPakaian}) • Sisa: {availableStockList.find(s => s.id === c.id || s.kodeCutting === c.kodeCutting)?.totalSisaPcs || 0} pcs
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <ArrowDownCircle className="w-4 h-4 text-rose-500" />
                Tipe Penyesuaian *
              </label>
              <select
                value={adjModal.tipe}
                onChange={e => handleAdjCuttingChange(adjModal.cuttingId, e.target.value as TipePenyesuaianCutting)}
                className="w-full border-slate-300 rounded-xl px-3 py-2 border focus:ring-2 focus:ring-amber-500 outline-none text-sm font-medium"
              >
                <option value="KURANGI">Kurangi Stok (Pemakaian / Rusak / Hilang)</option>
                <option value="TAMBAH">Tambah Stok (Koreksi Lebih / Return Bahan)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Info className="w-4 h-4 text-amber-500" />
                Rincian Size & Qty
              </label>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                {Object.entries(adjModal.sizeQtyMap).map(([sz, _]) => (
                  <div key={sz} className="flex items-center gap-3">
                    <span className="w-16 font-mono font-bold text-slate-800 bg-white px-2 py-1.5 rounded-lg border border-slate-300">
                      {sz}
                    </span>
                    <input
                      type="number"
                      min="0"
                      value={adjModal.sizeQtyMap[sz]}
                      onChange={e => handleAdjSizeQtyChange(sz, e.target.value)}
                      placeholder="Qty"
                      className="flex-1 max-w-xs border-slate-300 rounded-lg px-3 py-2 border focus:ring-2 focus:ring-amber-500 outline-none text-sm font-bold"
                    />
                    {adjSelectedStock && adjSelectedStock.sizes[sz] !== undefined && (
                      <span className="text-[10px] text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        Ready: {adjSelectedStock.sizes[sz]} pcs
                      </span>
                    )}
                    {adjSelectedStock && !adjSelectedStock.sizes[sz] && (
                      <span className="text-[10px] text-rose-600 font-medium bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                        Size tidak tersedia
                      </span>
                    )}
                  </div>
                ))}
                {Object.keys(adjModal.sizeQtyMap).length === 0 && (
                  <p className="text-center text-slate-400 text-xs py-2">Belum ada size yang dipilih (pilih Cutting terlebih dahulu)</p>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <Info className="w-4 h-4 text-slate-500" />
              Alasan Penyesuaian *
            </label>
            <textarea
              value={adjModal.alasan}
              onChange={e => setAdjModal(prev => ({ ...prev, alasan: e.target.value }))}
              required
              rows={2}
              placeholder="cth: Pemakaian langsung untuk order tanpa SPK, Rusak proses, Koreksi stok lebih, Return bahan ke vendor"
              className="w-full border-slate-300 rounded-xl px-3 py-2 border focus:ring-2 focus:ring-amber-500 outline-none text-sm"
            />
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="chk-posting-jurnal"
                checked={adjModal.postingJurnal}
                onChange={e => setAdjModal(prev => ({ ...prev, postingJurnal: e.target.checked }))}
                className="w-4 h-4 text-amber-600 border-slate-300 rounded focus:ring-amber-500"
              />
              <label htmlFor="chk-posting-jurnal" className="font-semibold text-slate-800 cursor-pointer">
                Posting Jurnal Otomatis (Debit/Kredit)
              </label>
            </div>

            {adjModal.postingJurnal && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Akun Debit (Beban/HPP)</label>
                  <select
                    value={adjModal.akunDebit}
                    onChange={e => setAdjModal(prev => ({ ...prev, akunDebit: e.target.value }))}
                    className="w-full border-slate-300 rounded-lg px-3 py-2 border focus:ring-2 focus:ring-amber-500 outline-none text-sm font-mono"
                  >
                    {akunList.filter(a => a.kategori === 'BEBAN' || a.kode === '5101' || a.kode === '5201').map(a => (
                      <option key={a.kode} value={a.kode}>
                        [{a.kode}] {a.nama}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Akun Kredit (Persediaan Setengah Jadi)</label>
                  <select
                    value={adjModal.akunKredit}
                    onChange={e => setAdjModal(prev => ({ ...prev, akunKredit: e.target.value }))}
                    className="w-full border-slate-300 rounded-lg px-3 py-2 border focus:ring-2 focus:ring-amber-500 outline-none text-sm font-mono"
                  >
                    {akunList.filter(a => a.kode.startsWith('1105')).map(a => (
                      <option key={a.kode} value={a.kode}>
                        [{a.kode}] {a.nama}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nominal Jurnal (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={adjModal.nominalJurnal}
                    onChange={e => setAdjModal(prev => ({ ...prev, nominalJurnal: e.target.value }))}
                    placeholder="Otomatis: qty x HPP"
                    className="w-full border-slate-300 rounded-lg px-3 py-2 border focus:ring-2 focus:ring-amber-500 outline-none text-sm font-bold text-slate-800"
                  />
                  {adjSuggestedNominal > 0 && (
                    <p className="text-[10px] text-emerald-700 mt-1">
                      Estimasi otomatis: {adjTotalQty} pcs × Rp {adjSelectedStock?.unitCost ? Math.round(adjSelectedStock.unitCost).toLocaleString('id-ID') : '0'} = Rp {adjSuggestedNominal.toLocaleString('id-ID')}
                    </p>
                  )}
                </div>

                <div className="flex items-end">
                  <label className="w-full">
                    <p className="text-[10px] text-slate-500 mb-1">Jika kosong akan diisi estimasi otomatis (qty × HPP per pcs)</p>
                  </label>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setAdjModal(prev => ({ ...prev, isOpen: false }))}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading || !adjModal.cuttingId}
              className={`font-bold py-2 px-6 rounded-xl transition shadow-sm text-sm flex items-center gap-2 ${
                adjModal.cuttingId
                  ? 'bg-amber-500 hover:bg-amber-600 text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed'
              }`}
            >
              {isLoading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <SlidersHorizontal className="w-4 h-4 text-white" />
              )}
              <span>Simpan Penyesuaian Stok</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    {/* Confirmation Modal - Hapus Hasil Cutting */}
    <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Penerbitan Jurnal Pembalik (Hapus Hasil Cutting)"
        message={`Sesuai standar audit trail akuntansi ketat (Immutability), menghapus hasil cutting '${deleteModal.title || deleteModal.id}' akan menerbitkan Jurnal Pembalik (Storno) otomatis di Buku Besar untuk menetralkan saldo persediaan barang setengah jadi dan bahan baku. Apakah Anda yakin?`}
        confirmText="Terbitkan Jurnal Pembalik"
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteModal({ isOpen: false, id: null, title: null })}
      />

      <ConfirmModal
        isOpen={deleteAdjModal.isOpen}
        title="Hapus Penyesuaian Stok Cutting"
        message={`Apakah Anda yakin ingin menghapus riwayat penyesuaian '${deleteAdjModal.title || deleteAdjModal.id}'? Stok cutting akan dikembalikan ke kondisi sebelum penyesuaian dan jurnal terkait (jika ada) akan dihapus.`}
        confirmText="Hapus Penyesuaian"
        onConfirm={handleDeleteAdjConfirm}
        onClose={() => setDeleteAdjModal({ isOpen: false, id: null, title: null })}
      />
    </div>
  );
};
