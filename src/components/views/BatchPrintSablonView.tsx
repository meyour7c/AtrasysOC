import React, { useState, useEffect, useMemo } from 'react';
import {
  BatchPrintItem,
  BatchPrintOrderItem,
  StatusBatchPrint,
  BatchJahitItem,
  BatchJahitOrderItem,
  StatusBatchJahit,
  OrderItem,
  CompanyProfile,
  AccountMapping
} from '../../types';
import {
  getBatchPrintList,
  getOrdersEligibleForPrint,
  simpanBatchPrint,
  updateStatusBatchPrint,
  hapusBatchPrint,
  getBatchJahitList,
  getOrdersEligibleForJahit,
  simpanBatchJahit,
  updateStatusBatchJahit,
  hapusBatchJahit,
  getCompanyProfile,
  getAccountMapping,
  formatRupiah,
  hasPermission,
  updateStatusOrder,
  tandaiOrdersDikirimVendor,
  tandaiOrdersProsesPrint,
  tandaiOrdersPrintSelesai,
  tandaiOrdersProsesJahit,
  tandaiOrdersJahitSelesai,
  getListAkun,
  getOrderList
} from '../../services/store';

import {
  Layers,
  Plus,
  Search,
  Calendar,
  Printer,
  Edit3,
  Trash2,
  CheckCircle2,
  Clock,
  Send,
  AlertCircle,
  X,
  FileText,
  User,
  Phone,
  DollarSign,
  ArrowRight,
  Filter,
  RefreshCw,
  HelpCircle,
  ChevronRight,
  ChevronLeft,
  Tag,
  CheckSquare,
  Square,
  Sparkles,
  Scissors,
  ClipboardList,
  Eye,
  Image as ImageIcon,
  Palette,
  FileSpreadsheet
} from 'lucide-react';
import { ConfirmModal } from '../ConfirmModal';
import { exportLaporanOrderExcel } from '../../utils/orderExcelExporter';

interface BatchPrintSablonViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  currentUserRole?: string;
  currentUserName?: string;
  onNavigateToView?: (view: string) => void;
}

const METODE_PRINT_OPTIONS = [
  'Sablon Plastisol',
  'Sablon Rubber',
  'DTF (Direct to Film)',
  'Sublimasi Fullprint',
  'Sablon DisCharge',
  'Sablon HighDensity (HD)',
  'Bordir Komputer',
  'Lainnya'
];

export const BatchPrintSablonView: React.FC<BatchPrintSablonViewProps> = ({
  showToast,
  currentUserRole,
  currentUserName,
  onNavigateToView
}) => {
  const [batches, setBatches] = useState<BatchPrintItem[]>([]);
  const [eligibleOrders, setEligibleOrders] = useState<OrderItem[]>([]);
  const [batchesJahit, setBatchesJahit] = useState<BatchJahitItem[]>([]);
  const [eligibleOrdersJahit, setEligibleOrdersJahit] = useState<OrderItem[]>([]);
  const [company, setCompany] = useState<CompanyProfile>(getCompanyProfile());
  const [mapping, setMapping] = useState<AccountMapping>(getAccountMapping());

  // Modal Lightbox Preview Mockup Desain
  const [viewImageModal, setViewImageModal] = useState<{
    isOpen: boolean;
    title: string;
    imageUrl: string;
  }>({
    isOpen: false,
    title: '',
    imageUrl: ''
  });

  // Helper untuk mengekstrak URL / DataURL mockup desain dari pesanan (single atau multi-item)
  const getOrderMockupLink = (ord: any): string => {
    if (!ord) return '';
    if (ord.linkDesain) return ord.linkDesain;
    if (ord.Link_Desain) return ord.Link_Desain;
    const items = ord.items || ord.Items;
    if (Array.isArray(items)) {
      const itemWithDesign = items.find((it: any) => it.linkDesain);
      if (itemWithDesign?.linkDesain) return itemWithDesign.linkDesain;
    }
    return '';
  };

  // Helper untuk mengekstrak posisi print dari pesanan
  const getOrderPosisiPrint = (ord: any): string => {
    if (!ord) return '';
    if (ord.posisiPrint) return ord.posisiPrint;
    if (ord.Posisi_Print) return ord.Posisi_Print;
    const items = ord.items || ord.Items;
    if (Array.isArray(items)) {
      const itemWithPos = items.find((it: any) => it.posisiPrint);
      if (itemWithPos?.posisiPrint) return itemWithPos.posisiPrint;
    }
    return '';
  };

  // Main Tabs: 'batches' (Daftar Batch Cetak) | 'queue' (Antrean Pesanan Masuk / Status Order) | 'batches-jahit' | 'queue-jahit'
  const [activeMainTab, setActiveMainTab] = useState<'batches' | 'queue' | 'batches-jahit' | 'queue-jahit'>('batches');
  const [queueSelectedCodes, setQueueSelectedCodes] = useState<string[]>([]);
  const [queueSearch, setQueueSearch] = useState<string>('');
  const [queueSelectedCodesJahit, setQueueSelectedCodesJahit] = useState<string[]>([]);
  const [queueSearchJahit, setQueueSearchJahit] = useState<string>('');


  // Filter States
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [pageSize, setPageSize] = useState<'10' | '25' | '50' | 'all'>('10');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Modal / Form States
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editId, setEditId] = useState<string | null>(null);

  // Form Fields
  const [tanggalKirim, setTanggalKirim] = useState<string>(new Date().toISOString().slice(0, 10));
  const [estimasiSelesai, setEstimasiSelesai] = useState<string>(
    new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [vendorPrint, setVendorPrint] = useState<string>('');
  const [kontakVendor, setKontakVendor] = useState<string>('');
  const [metodePrint, setMetodePrint] = useState<string>('Sablon Plastisol');
  const [posisiPrintUmum, setPosisiPrintUmum] = useState<string>('Dada A4 & Punggung A3');
  const [catatanTeknis, setCatatanTeknis] = useState<string>('');

  // Costing Fields
  const [metodeKalkulasi, setMetodeKalkulasi] = useState<'BORONGAN_BATCH' | 'PER_PCS'>('PER_PCS');
  const [tarifPerPcs, setTarifPerPcs] = useState<string>('4500');
  const [totalBiayaBorongan, setTotalBiayaBorongan] = useState<string>('');
  const [metodeBayar, setMetodeBayar] = useState<'TUNAI' | 'TRANSFER' | 'TEMPO_HUTANG'>('TUNAI');
  const [akunKasHutang, setAkunKasHutang] = useState<string>('1101');
  const [formStatus, setFormStatus] = useState<StatusBatchPrint>('DIKIRIM');

  // Selected Orders in Form
  const [selectedOrderCodes, setSelectedOrderCodes] = useState<string[]>([]);
  const [orderSearchInModal, setOrderSearchInModal] = useState<string>('');

  // Delete & Status Modals
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: string | null; kodeBatch: string | null }>({
    isOpen: false,
    id: null,
    kodeBatch: null
  });

  const [statusUpdateModal, setStatusUpdateModal] = useState<{
    isOpen: boolean;
    batch: BatchPrintItem | null;
    targetStatus: StatusBatchPrint;
    tanggalSelesai: string;
    catatan: string;
    totalBiayaPrint: string;
    metodeBayar: 'TUNAI' | 'TRANSFER' | 'TEMPO_HUTANG';
    akunBayar: string;
  }>({
    isOpen: false,
    batch: null,
    targetStatus: 'SELESAI',
    tanggalSelesai: new Date().toISOString().slice(0, 10),
    catatan: '',
    totalBiayaPrint: '',
    metodeBayar: 'TUNAI',
    akunBayar: '1101'
  });

  // Printable SPK Modal
  const [spkModalBatch, setSpkModalBatch] = useState<BatchPrintItem | null>(null);

  // ===== JAHIT: Form & Modal States =====
  const [isFormOpenJahit, setIsFormOpenJahit] = useState<boolean>(false);
  const [editIdJahit, setEditIdJahit] = useState<string | null>(null);
  const [tanggalKirimJahit, setTanggalKirimJahit] = useState<string>(new Date().toISOString().slice(0, 10));
  const [estimasiSelesaiJahit, setEstimasiSelesaiJahit] = useState<string>(
    new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [vendorJahit, setVendorJahit] = useState<string>('');
  const [kontakVendorJahit, setKontakVendorJahit] = useState<string>('');
  const [catatanTeknisJahit, setCatatanTeknisJahit] = useState<string>('');
  const [metodeKalkulasiJahit, setMetodeKalkulasiJahit] = useState<'BORONGAN_BATCH' | 'PER_PCS'>('PER_PCS');
  const [tarifPerPcsJahit, setTarifPerPcsJahit] = useState<string>('5000');
  const [totalBiayaBoronganJahit, setTotalBiayaBoronganJahit] = useState<string>('');
  const [metodeBayarJahit, setMetodeBayarJahit] = useState<'TUNAI' | 'TRANSFER' | 'TEMPO_HUTANG'>('TUNAI');
  const [akunKasHutangJahit, setAkunKasHutangJahit] = useState<string>('1101');
  const [formStatusJahit, setFormStatusJahit] = useState<StatusBatchJahit>('DIKIRIM');
  const [selectedOrderCodesJahit, setSelectedOrderCodesJahit] = useState<string[]>([]);
  const [orderSearchInModalJahit, setOrderSearchInModalJahit] = useState<string>('');

  const [deleteModalJahit, setDeleteModalJahit] = useState<{ isOpen: boolean; id: string | null; kodeBatch: string | null }>({
    isOpen: false,
    id: null,
    kodeBatch: null
  });

  const [statusUpdateModalJahit, setStatusUpdateModalJahit] = useState<{
    isOpen: boolean;
    batch: BatchJahitItem | null;
    targetStatus: StatusBatchJahit;
    tanggalSelesai: string;
    catatan: string;
    totalBiayaJahit: string;
    metodeBayar: 'TUNAI' | 'TRANSFER' | 'TEMPO_HUTANG';
    akunBayar: string;
  }>({
    isOpen: false,
    batch: null,
    targetStatus: 'SELESAI',
    tanggalSelesai: new Date().toISOString().slice(0, 10),
    catatan: '',
    totalBiayaJahit: '',
    metodeBayar: 'TUNAI',
    akunBayar: '1101'
  });

  const getAccountName = (kode: string) => {
    const list = getListAkun();
    const acc = list.find(a => a.kode === kode);
    return acc ? acc.nama : (kode === '1101' ? 'Kas Utama Tunai' : kode === '1103' ? 'Bank BCA' : kode === '2101' ? 'Hutang Usaha Supplier' : 'Akun Kas/Bank');
  };

  const loadData = (currentEditId?: string) => {
    setBatches(getBatchPrintList());
    setEligibleOrders(getOrdersEligibleForPrint(currentEditId));
    setBatchesJahit(getBatchJahitList());
    setEligibleOrdersJahit(getOrdersEligibleForJahit(editIdJahit || undefined));
    setCompany(getCompanyProfile());

    setMapping(getAccountMapping());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData(editId || editIdJahit || undefined);
    window.addEventListener('store_updated', handleUpdate);
    return () => window.removeEventListener('store_updated', handleUpdate);
  }, [editId, editIdJahit]);


  // Summary Metrics
  const activeBatchesCount = useMemo(() => {
    return batches.filter(b => b.status === 'DIKIRIM' || b.status === 'PROSES').length;
  }, [batches]);

  const activePcsCount = useMemo(() => {
    return batches
      .filter(b => b.status === 'DIKIRIM' || b.status === 'PROSES')
      .reduce((acc, b) => acc + (b.totalQtyPcs || 0), 0);
  }, [batches]);

  const totalBiayaBulanIni = useMemo(() => {
    const nowIso = new Date().toISOString().slice(0, 7); // YYYY-MM
    return batches
      .filter(b => b.status !== 'BATAL' && b.tanggalKirim.startsWith(nowIso))
      .reduce((acc, b) => acc + (b.totalBiayaPrint || 0), 0);
  }, [batches]);

  const ordersWaitingCount = useMemo(() => {
    return eligibleOrders.filter(o => !o.Kode_Batch_Print).length;
  }, [eligibleOrders]);

  const ordersWaitingCountJahit = useMemo(() => {
    return eligibleOrdersJahit.filter(o => !o.Kode_Batch_Jahit).length;
  }, [eligibleOrdersJahit]);

  // Open Create Form
  const handleOpenCreate = (initialSelectedCodes?: string[]) => {
    setEditId(null);
    setTanggalKirim(new Date().toISOString().slice(0, 10));
    setEstimasiSelesai(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
    setVendorPrint('');
    setKontakVendor('');
    setMetodePrint('Sablon Plastisol');
    setPosisiPrintUmum('Dada A4 & Punggung A3');
    setCatatanTeknis('');
    setMetodeKalkulasi('PER_PCS');
    setTarifPerPcs('4500');
    setTotalBiayaBorongan('');
    setMetodeBayar('TUNAI');
    setAkunKasHutang(mapping.kasUtama || '1101');
    setFormStatus('DIKIRIM');
    setSelectedOrderCodes(Array.isArray(initialSelectedCodes) ? initialSelectedCodes : []);
    setOrderSearchInModal('');
    loadData();
    setIsFormOpen(true);
  };

  // Queue Selection & Action Handlers
  const toggleQueueSelect = (kode: string) => {
    setQueueSelectedCodes(prev => {
      const arr = Array.isArray(prev) ? prev : [];
      return arr.includes(kode) ? arr.filter(c => c !== kode) : [...arr, kode];
    });
  };

  const selectAllQueue = () => {
    const codes = eligibleOrders.map(o => o.Kode_Order);
    setQueueSelectedCodes(codes);
  };

  const deselectAllQueue = () => {
    setQueueSelectedCodes([]);
  };

  const handleBulkKirimVendorQueue = () => {
    if (queueSelectedCodes.length === 0) {
      showToast('Pilih minimal 1 pesanan untuk dikirim ke vendor.', 'error');
      return;
    }
    const res = tandaiOrdersDikirimVendor(queueSelectedCodes);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      setQueueSelectedCodes([]);
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleBulkMulaiPrintQueue = () => {
    if (queueSelectedCodes.length === 0) {
      showToast('Pilih minimal 1 pesanan untuk mulai proses print.', 'error');
      return;
    }
    const res = tandaiOrdersProsesPrint(queueSelectedCodes);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      setQueueSelectedCodes([]);
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleSingleKirimVendor = (kodeOrder: string) => {
    const res = updateStatusOrder(kodeOrder, 'Dikirim ke Vendor');
    if (res.status === 'success') {
      showToast(`Pesanan ${kodeOrder} statusnya berubah menjadi Dikirim ke Vendor.`, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleSingleMulaiPrint = (kodeOrder: string) => {
    const res = updateStatusOrder(kodeOrder, 'Proses Print');
    if (res.status === 'success') {
      showToast(`Pesanan ${kodeOrder} statusnya berubah menjadi Proses Print.`, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleSinglePrintSelesai = (kodeOrder: string) => {
    const res = updateStatusOrder(kodeOrder, 'Print Selesai');
    if (res.status === 'success') {
      showToast(`Pesanan ${kodeOrder} statusnya berubah menjadi Print Selesai.`, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Open Edit Form
  const handleOpenEdit = (b: BatchPrintItem) => {
    setEditId(b.id);
    setTanggalKirim(b.tanggalKirim);
    setEstimasiSelesai(b.estimasiSelesai);
    setVendorPrint(b.vendorPrint);
    setKontakVendor(b.kontakVendor || '');
    setMetodePrint(b.metodePrint);
    setPosisiPrintUmum(b.posisiPrintUmum || '');
    setCatatanTeknis(b.catatanTeknis || '');
    setMetodeKalkulasi(b.metodeKalkulasiBiaya);
    setTarifPerPcs(String(b.tarifPerPcs || '4500'));
    setTotalBiayaBorongan(String(b.totalBiayaPrint || ''));
    setMetodeBayar(b.metodeBayar || 'TUNAI');
    setAkunKasHutang(b.akunKasHutang || (mapping.kasUtama || '1101'));
    setFormStatus(b.status);
    setSelectedOrderCodes(b.items.map(it => it.kodeOrder));
    setOrderSearchInModal('');
    loadData(b.id);
    setIsFormOpen(true);
  };

  // ===== JAHIT: Create / Edit / Queue Handlers =====
  const handleOpenCreateJahit = (initialSelectedCodes?: string[]) => {
    setEditIdJahit(null);
    setTanggalKirimJahit(new Date().toISOString().slice(0, 10));
    setEstimasiSelesaiJahit(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10));
    setVendorJahit('');
    setKontakVendorJahit('');
    setCatatanTeknisJahit('');
    setMetodeKalkulasiJahit('PER_PCS');
    setTarifPerPcsJahit('5000');
    setTotalBiayaBoronganJahit('');
    setMetodeBayarJahit('TUNAI');
    setAkunKasHutangJahit(mapping.kasUtama || '1101');
    setFormStatusJahit('DIKIRIM');
    setSelectedOrderCodesJahit(Array.isArray(initialSelectedCodes) ? initialSelectedCodes : []);
    setOrderSearchInModalJahit('');
    loadData();
    setIsFormOpenJahit(true);
  };

  const handleOpenEditJahit = (b: BatchJahitItem) => {
    setEditIdJahit(b.id);
    setTanggalKirimJahit(b.tanggalKirim);
    setEstimasiSelesaiJahit(b.estimasiSelesai);
    setVendorJahit(b.vendorJahit);
    setKontakVendorJahit(b.kontakVendor || '');
    setCatatanTeknisJahit(b.catatanTeknis || '');
    setMetodeKalkulasiJahit(b.metodeKalkulasiBiaya);
    setTarifPerPcsJahit(String(b.tarifPerPcs || '5000'));
    setTotalBiayaBoronganJahit(String(b.totalBiayaJahit || ''));
    setMetodeBayarJahit(b.metodeBayar || 'TUNAI');
    setAkunKasHutangJahit(b.akunKasHutang || (mapping.kasUtama || '1101'));
    setFormStatusJahit(b.status);
    setSelectedOrderCodesJahit(b.items.map(it => it.kodeOrder));
    setOrderSearchInModalJahit('');
    loadData(b.id);
    setIsFormOpenJahit(true);
  };

  const toggleQueueSelectJahit = (kode: string) => {
    setQueueSelectedCodesJahit(prev =>
      prev.includes(kode) ? prev.filter(c => c !== kode) : [...prev, kode]
    );
  };

  const selectAllQueueJahit = () => {
    const codes = eligibleOrdersJahit.map(o => o.Kode_Order);
    setQueueSelectedCodesJahit(codes);
  };

  const deselectAllQueueJahit = () => {
    setQueueSelectedCodesJahit([]);
  };

  const handleBulkMulaiJahitQueue = () => {
    if (queueSelectedCodesJahit.length === 0) {
      showToast('Pilih minimal 1 pesanan untuk mulai proses jahit.', 'error');
      return;
    }
    const res = tandaiOrdersProsesJahit(queueSelectedCodesJahit);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      setQueueSelectedCodesJahit([]);
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleSingleMulaiJahit = (kodeOrder: string) => {
    const res = updateStatusOrder(kodeOrder, 'Proses Jahit');
    if (res.status === 'success') {
      showToast(`Pesanan ${kodeOrder} statusnya berubah menjadi Proses Jahit.`, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleSingleJahitSelesai = (kodeOrder: string) => {
    const res = updateStatusOrder(kodeOrder, 'Jahit Selesai');
    if (res.status === 'success') {
      showToast(`Pesanan ${kodeOrder} statusnya berubah menjadi Jahit Selesai.`, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const toggleSelectOrderJahit = (kode: string) => {
    setSelectedOrderCodesJahit(prev => {
      const arr = Array.isArray(prev) ? prev : [];
      return arr.includes(kode) ? arr.filter(c => c !== kode) : [...arr, kode];
    });
  };

  const selectAllEligibleJahit = () => {
    const codes = eligibleOrdersJahit.map(o => o.Kode_Order);
    setSelectedOrderCodesJahit(codes);
  };

  const deselectAllJahit = () => {
    setSelectedOrderCodesJahit([]);
  };

  // Selection toggle in form
  const toggleSelectOrder = (kode: string) => {
    setSelectedOrderCodes(prev => {
      const arr = Array.isArray(prev) ? prev : [];
      return arr.includes(kode) ? arr.filter(c => c !== kode) : [...arr, kode];
    });
  };

  const selectAllEligible = () => {
    const codes = eligibleOrders.map(o => o.Kode_Order);
    setSelectedOrderCodes(codes);
  };

  const deselectAll = () => {
    setSelectedOrderCodes([]);
  };

  // Computed orders selected in modal
  const selectedOrderObjects = useMemo(() => {
    const safeCodes = Array.isArray(selectedOrderCodes) ? selectedOrderCodes : [];
    return (eligibleOrders || []).filter(o => o && safeCodes.includes(o.Kode_Order));
  }, [eligibleOrders, selectedOrderCodes]);

  const selectedTotalQtyPcs = useMemo(() => {
    return selectedOrderObjects.reduce((acc, o) => acc + (Number(o.Jumlah_Order) || 0), 0);
  }, [selectedOrderObjects]);

  // Live Costing Calculations in modal
  const computedTotalCost = useMemo(() => {
    if (metodeKalkulasi === 'PER_PCS') {
      const t = parseFloat(tarifPerPcs) || 0;
      return Math.round(t * selectedTotalQtyPcs);
    } else {
      return parseFloat(totalBiayaBorongan) || 0;
    }
  }, [metodeKalkulasi, tarifPerPcs, totalBiayaBorongan, selectedTotalQtyPcs]);

  const computedTarifPerPcs = useMemo(() => {
    if (metodeKalkulasi === 'PER_PCS') {
      return parseFloat(tarifPerPcs) || 0;
    } else {
      const tot = parseFloat(totalBiayaBorongan) || 0;
      return selectedTotalQtyPcs > 0 ? Math.round((tot / selectedTotalQtyPcs) * 100) / 100 : 0;
    }
  }, [metodeKalkulasi, tarifPerPcs, totalBiayaBorongan, selectedTotalQtyPcs]);

  // Save Batch Print
  const handleSaveBatch = (e: React.FormEvent) => {
    e.preventDefault();

    if (!vendorPrint.trim()) {
      showToast('Harap masukkan nama vendor print / meja sablon.', 'error');
      return;
    }

    if (selectedOrderCodes.length === 0) {
      showToast('Pilih minimal 1 pesanan untuk dikelompokkan ke dalam batch print.', 'error');
      return;
    }

    if (selectedTotalQtyPcs <= 0) {
      showToast('Total jumlah pesanan (pcs) harus lebih dari 0.', 'error');
      return;
    }

    if (metodeKalkulasi === 'PER_PCS' && (!tarifPerPcs || parseFloat(tarifPerPcs) <= 0)) {
      showToast('Harap masukkan tarif print per pcs yang valid.', 'error');
      return;
    }

    if (metodeKalkulasi === 'BORONGAN_BATCH' && (!totalBiayaBorongan || parseFloat(totalBiayaBorongan) <= 0)) {
      showToast('Harap masukkan total biaya borongan print yang valid.', 'error');
      return;
    }

    const itemsToSave = selectedOrderObjects.map(ord => {
      // Buat ringkasan size breakdown jika ada
      let sizeSummary = ord.Size || '';
      if (ord.Sizes_Breakdown && ord.Sizes_Breakdown.length > 0) {
        sizeSummary = ord.Sizes_Breakdown.map(s => `${s.size}:${s.qty}`).join(', ');
      }

      // Jika ada multi-items, buat keterangan ringkas
      let multiItemNotes = '';
      const orderItems = ord.items || ord.Items;
      if (orderItems && orderItems.length > 1) {
        multiItemNotes = orderItems.map((it: any, idx: number) => `#${idx + 1} ${it.jenisPakaian || it.namaItem || 'Item'} (${it.size || '-'}: ${it.qty || it.jumlahPcs || 1} pcs)`).join(' | ');
      }

      const activeLink = getOrderMockupLink(ord);
      const activePosisi = getOrderPosisiPrint(ord) || posisiPrintUmum;

      return {
        kodeOrder: ord.Kode_Order,
        namaPemesan: ord.Nama_Pemesan || 'Pelanggan',
        jenisPakaian: ord.Jenis_Pakaian || '-',
        kodeBahan: ord.Kode_Bahan || '-',
        qtyPcs: ord.Jumlah_Order || 0,
        sizeDetail: sizeSummary,
        linkDesain: activeLink,
        posisiPrint: activePosisi,
        catatanItem: multiItemNotes || ord.Keterangan || ''
      };
    });

    const res = simpanBatchPrint({
      id: editId || undefined,
      tanggalKirim,
      estimasiSelesai,
      vendorPrint: vendorPrint.trim(),
      kontakVendor: kontakVendor.trim(),
      metodePrint,
      posisiPrintUmum,
      metodeKalkulasiBiaya: metodeKalkulasi,
      tarifPerPcs: computedTarifPerPcs,
      totalBiayaPrint: computedTotalCost,
      items: itemsToSave,
      status: formStatus,
      metodeBayar,
      akunKasHutang,
      catatanTeknis
    });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      setIsFormOpen(false);
      setEditId(null);
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Quick Status Transition
  const handleOpenStatusModal = (batch: BatchPrintItem, target: StatusBatchPrint) => {
    const mBayar = batch.metodeBayar || 'TUNAI';
    const defAkun = batch.akunKasHutang || (mBayar === 'TEMPO_HUTANG' ? (mapping.hutangUsaha || '2101') : (mBayar === 'TRANSFER' ? '1103' : (mapping.kasUtama || '1101')));
    setStatusUpdateModal({
      isOpen: true,
      batch,
      targetStatus: target,
      tanggalSelesai: new Date().toISOString().slice(0, 10),
      catatan: '',
      totalBiayaPrint: String(batch.totalBiayaPrint || ''),
      metodeBayar: mBayar,
      akunBayar: defAkun
    });
  };

  const handleConfirmStatusUpdate = () => {
    if (!statusUpdateModal.batch) return;
    const res = updateStatusBatchPrint(
      statusUpdateModal.batch.id,
      statusUpdateModal.targetStatus,
      {
        tanggalSelesai: statusUpdateModal.tanggalSelesai,
        catatan: statusUpdateModal.catatan,
        totalBiayaPrint: statusUpdateModal.totalBiayaPrint,
        metodeBayar: statusUpdateModal.metodeBayar,
        akunBayar: statusUpdateModal.akunBayar
      }
    );

    if (res.status === 'success') {
      showToast(res.message, 'success');
      setStatusUpdateModal({ ...statusUpdateModal, isOpen: false, batch: null });
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Delete Action
  const handleConfirmDelete = () => {
    if (!deleteModal.id) return;
    const res = hapusBatchPrint(deleteModal.id);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      setDeleteModal({ isOpen: false, id: null, kodeBatch: null });
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // ===== JAHIT: Computed Values & Save Handler =====
  const selectedOrderObjectsJahit = useMemo(() => {
    const safeCodes = Array.isArray(selectedOrderCodesJahit) ? selectedOrderCodesJahit : [];
    return (eligibleOrdersJahit || []).filter(o => o && safeCodes.includes(o.Kode_Order));
  }, [eligibleOrdersJahit, selectedOrderCodesJahit]);

  const selectedTotalQtyPcsJahit = useMemo(() => {
    return selectedOrderObjectsJahit.reduce((acc, o) => acc + (Number(o.Jumlah_Order) || 0), 0);
  }, [selectedOrderObjectsJahit]);

  const computedTotalCostJahit = useMemo(() => {
    if (metodeKalkulasiJahit === 'PER_PCS') {
      const t = parseFloat(tarifPerPcsJahit) || 0;
      return Math.round(t * selectedTotalQtyPcsJahit);
    } else {
      return parseFloat(totalBiayaBoronganJahit) || 0;
    }
  }, [metodeKalkulasiJahit, tarifPerPcsJahit, totalBiayaBoronganJahit, selectedTotalQtyPcsJahit]);

  const computedTarifPerPcsJahit = useMemo(() => {
    if (metodeKalkulasiJahit === 'PER_PCS') {
      return parseFloat(tarifPerPcsJahit) || 0;
    } else {
      const tot = parseFloat(totalBiayaBoronganJahit) || 0;
      return selectedTotalQtyPcsJahit > 0 ? Math.round((tot / selectedTotalQtyPcsJahit) * 100) / 100 : 0;
    }
  }, [metodeKalkulasiJahit, tarifPerPcsJahit, totalBiayaBoronganJahit, selectedTotalQtyPcsJahit]);

  const handleSaveBatchJahit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!vendorJahit.trim()) {
      showToast('Harap masukkan nama vendor jahit / penjahit.', 'error');
      return;
    }

    if (selectedOrderCodesJahit.length === 0) {
      showToast('Pilih minimal 1 pesanan untuk dikelompokkan ke dalam batch jahit.', 'error');
      return;
    }

    if (selectedTotalQtyPcsJahit <= 0) {
      showToast('Total jumlah pesanan (pcs) harus lebih dari 0.', 'error');
      return;
    }

    if (metodeKalkulasiJahit === 'PER_PCS' && (!tarifPerPcsJahit || parseFloat(tarifPerPcsJahit) <= 0)) {
      showToast('Harap masukkan tarif jahit per pcs yang valid.', 'error');
      return;
    }

    if (metodeKalkulasiJahit === 'BORONGAN_BATCH' && (!totalBiayaBoronganJahit || parseFloat(totalBiayaBoronganJahit) <= 0)) {
      showToast('Harap masukkan total biaya jahit yang valid.', 'error');
      return;
    }

    const itemsToSave = selectedOrderObjectsJahit.map(ord => {
      let sizeSummary = ord.Size || '';
      if (ord.Sizes_Breakdown && ord.Sizes_Breakdown.length > 0) {
        sizeSummary = ord.Sizes_Breakdown.map(s => `${s.size}:${s.qty}`).join(', ');
      }

      const activeLink = ord.Link_Desain || '';

      return {
        kodeOrder: ord.Kode_Order,
        namaPemesan: ord.Nama_Pemesan || 'Pelanggan',
        jenisPakaian: ord.Jenis_Pakaian || '-',
        kodeBahan: ord.Kode_Bahan || '-',
        qtyPcs: ord.Jumlah_Order || 0,
        sizeDetail: sizeSummary,
        linkDesain: activeLink,
        catatanItem: ord.Keterangan || ''
      };
    });

    const res = simpanBatchJahit({
      id: editIdJahit || undefined,
      tanggalKirim: tanggalKirimJahit,
      estimasiSelesai: estimasiSelesaiJahit,
      vendorJahit: vendorJahit.trim(),
      kontakVendor: kontakVendorJahit.trim(),
      metodeKalkulasiBiaya: metodeKalkulasiJahit,
      tarifPerPcs: computedTarifPerPcsJahit,
      totalBiayaJahit: computedTotalCostJahit,
      items: itemsToSave,
      status: formStatusJahit,
      metodeBayar: metodeBayarJahit,
      akunKasHutang: akunKasHutangJahit,
      catatanTeknis: catatanTeknisJahit
    });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      setIsFormOpenJahit(false);
      setEditIdJahit(null);
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleOpenStatusModalJahit = (batch: BatchJahitItem, target: StatusBatchJahit) => {
    const mBayar = batch.metodeBayar || 'TUNAI';
    const defAkun = batch.akunKasHutang || (mBayar === 'TEMPO_HUTANG' ? (mapping.hutangUsaha || '2101') : (mBayar === 'TRANSFER' ? '1103' : (mapping.kasUtama || '1101')));
    setStatusUpdateModalJahit({
      isOpen: true,
      batch,
      targetStatus: target,
      tanggalSelesai: new Date().toISOString().slice(0, 10),
      catatan: '',
      totalBiayaJahit: String(batch.totalBiayaJahit || ''),
      metodeBayar: mBayar,
      akunBayar: defAkun
    });
  };

  const handleConfirmStatusUpdateJahit = () => {
    if (!statusUpdateModalJahit.batch) return;
    const res = updateStatusBatchJahit(
      statusUpdateModalJahit.batch.id,
      statusUpdateModalJahit.targetStatus,
      {
        tanggalSelesai: statusUpdateModalJahit.tanggalSelesai,
        catatan: statusUpdateModalJahit.catatan,
        totalBiayaJahit: statusUpdateModalJahit.totalBiayaJahit,
        metodeBayar: statusUpdateModalJahit.metodeBayar,
        akunBayar: statusUpdateModalJahit.akunBayar
      }
    );

    if (res.status === 'success') {
      showToast(res.message, 'success');
      setStatusUpdateModalJahit({ ...statusUpdateModalJahit, isOpen: false, batch: null });
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleConfirmDeleteJahit = () => {
    if (!deleteModalJahit.id) return;
    const res = hapusBatchJahit(deleteModalJahit.id);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      setDeleteModalJahit({ isOpen: false, id: null, kodeBatch: null });
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const filteredBatchesJahit = useMemo(() => {
    return batchesJahit.filter(b => {
      const search = searchTerm.toLowerCase();
      const matchSearch =
        !search ||
        (b.kodeBatch && String(b.kodeBatch).toLowerCase().includes(search)) ||
        (b.vendorJahit && String(b.vendorJahit).toLowerCase().includes(search)) ||
        (Array.isArray(b.items) && b.items.some(it =>
          (it && it.kodeOrder && String(it.kodeOrder).toLowerCase().includes(search)) ||
          (it && it.namaPemesan && String(it.namaPemesan).toLowerCase().includes(search))
        ));

      const matchStatus = statusFilter === 'ALL' || b.status === statusFilter;
      const matchStart = !startDate || b.tanggalKirim >= startDate;
      const matchEnd = !endDate || b.tanggalKirim <= endDate;

      return matchSearch && matchStatus && matchStart && matchEnd;
    });
  }, [batchesJahit, searchTerm, statusFilter, startDate, endDate]);

  const paginatedBatchesJahit = useMemo(() => {
    if (pageSize === 'all') return filteredBatchesJahit;
    const pSize = parseInt(pageSize, 10);
    const startIdx = (currentPage - 1) * pSize;
    return filteredBatchesJahit.slice(startIdx, startIdx + pSize);
  }, [filteredBatchesJahit, pageSize, currentPage]);

  const totalPagesJahit = pageSize === 'all' ? 1 : Math.ceil(filteredBatchesJahit.length / parseInt(pageSize, 10));

  const filteredQueueOrdersJahit = useMemo(() => {
    const q = queueSearchJahit.toLowerCase().trim();
    return eligibleOrdersJahit.filter(ord => {
      if (!q) return true;
      return (
        ord.Kode_Order.toLowerCase().includes(q) ||
        (ord.Nama_Pemesan && ord.Nama_Pemesan.toLowerCase().includes(q)) ||
        (ord.Jenis_Pakaian && ord.Jenis_Pakaian.toLowerCase().includes(q)) ||
        (ord.Kode_Bahan && ord.Kode_Bahan.toLowerCase().includes(q))
      );
    });
  }, [eligibleOrdersJahit, queueSearchJahit]);

  const getStatusBadgeJahit = (status: StatusBatchJahit) => {
    switch (status) {
      case 'DRAFT':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300">DRAFT</span>;
      case 'DIKIRIM':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300 flex items-center gap-1 w-max"><Send className="w-3 h-3" /> DIKIRIM KE PENJAHIT</span>;
      case 'PROSES':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1 w-max"><Clock className="w-3 h-3 animate-spin" /> DALAM PROSES</span>;
      case 'SELESAI':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 w-max"><CheckCircle2 className="w-3 h-3" /> SELESAI</span>;
      case 'BATAL':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">BATAL</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">{status}</span>;
    }
  };

  // Filtered batches in list
  const filteredBatches = useMemo(() => {
    return batches.filter(b => {
      // Search
      const search = searchTerm.toLowerCase();
      const matchSearch =
        !search ||
        (b.kodeBatch && String(b.kodeBatch).toLowerCase().includes(search)) ||
        (b.vendorPrint && String(b.vendorPrint).toLowerCase().includes(search)) ||
        (b.metodePrint && String(b.metodePrint).toLowerCase().includes(search)) ||
        (Array.isArray(b.items) && b.items.some(it =>
          (it && it.kodeOrder && String(it.kodeOrder).toLowerCase().includes(search)) ||
          (it && it.namaPemesan && String(it.namaPemesan).toLowerCase().includes(search))
        ));

      // Status
      const matchStatus = statusFilter === 'ALL' || b.status === statusFilter;

      // Date Range
      const matchStart = !startDate || b.tanggalKirim >= startDate;
      const matchEnd = !endDate || b.tanggalKirim <= endDate;

      return matchSearch && matchStatus && matchStart && matchEnd;
    });
  }, [batches, searchTerm, statusFilter, startDate, endDate]);

  // Pagination
  const paginatedBatches = useMemo(() => {
    if (pageSize === 'all') return filteredBatches;
    const pSize = parseInt(pageSize, 10);
    const startIdx = (currentPage - 1) * pSize;
    return filteredBatches.slice(startIdx, startIdx + pSize);
  }, [filteredBatches, pageSize, currentPage]);

  const totalPages = pageSize === 'all' ? 1 : Math.ceil(filteredBatches.length / parseInt(pageSize, 10));

  // Filtered Queue Orders for Antrean Tab
  const filteredQueueOrders = useMemo(() => {
    const q = queueSearch.toLowerCase().trim();
    return eligibleOrders.filter(ord => {
      if (!q) return true;
      return (
        ord.Kode_Order.toLowerCase().includes(q) ||
        (ord.Nama_Pemesan && ord.Nama_Pemesan.toLowerCase().includes(q)) ||
        (ord.Jenis_Pakaian && ord.Jenis_Pakaian.toLowerCase().includes(q)) ||
        (ord.Kode_Bahan && ord.Kode_Bahan.toLowerCase().includes(q)) ||
        (ord.Channel_Penjualan && ord.Channel_Penjualan.toLowerCase().includes(q))
      );
    });
  }, [eligibleOrders, queueSearch]);

  // Print SPK Document
  const handlePrintSpkDocument = () => {
    const content = document.getElementById('printable-batch-spk');
    if (!content) return;

    const win = window.open('', '_blank');
    if (!win) {
      alert('Pop-up jendela cetak terblokir oleh browser. Harap izinkan pop-up.');
      return;
    }

    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>SPK Print & Sablon - ${spkModalBatch?.kodeBatch}</title>
          <style>
            @page { size: A4 portrait; margin: 12mm 15mm; }
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1e293b; margin: 0; font-size: 11px; line-height: 1.35; }
            table { width: 100%; border-collapse: collapse; margin-top: 8px; }
            th, td { border: 1px solid #94a3b8; padding: 5px 8px; text-align: left; }
            th { background-color: #f1f5f9; font-weight: bold; }
            .text-center { text-align: center; }
            .text-right { text-align: right; }
            .badge { display: inline-block; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 10px; }
            .no-print { display: none !important; }
            img { max-width: 100%; height: auto; object-fit: contain; }
          </style>
        </head>
        <body>
          ${content.innerHTML}
          <script>
            setTimeout(() => {
              window.print();
              window.close();
            }, 400);
          </script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const handleExportBatchExcel = (b: BatchPrintItem) => {
    const allOrders = getOrderList();
    const batchOrderCodes = new Set((b.items || []).map(it => it.kodeOrder));
    const batchOrders = allOrders.filter(o => batchOrderCodes.has(o.Kode_Order));
    if (batchOrders.length === 0) {
      showToast('Tidak ada data pesanan pada batch ini.', 'error');
      return;
    }
    const filename = exportLaporanOrderExcel(batchOrders, {
      batchNumber: b.kodeBatch,
      filename: `Laporan_Order_Batch_${b.kodeBatch}.xlsx`
    });
    showToast(`Laporan Order Batch ${b.kodeBatch} berhasil diunduh (${filename})`, 'success');
  };

  const getStatusBadge = (status: StatusBatchPrint) => {
    switch (status) {
      case 'DRAFT':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300">DRAFT</span>;
      case 'DIKIRIM':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300 flex items-center gap-1 w-max"><Send className="w-3 h-3" /> DIKIRIM KE VENDOR</span>;
      case 'PROSES':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1 w-max"><Clock className="w-3 h-3 animate-spin" /> DALAM PROSES</span>;
      case 'SELESAI':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 w-max"><CheckCircle2 className="w-3 h-3" /> SELESAI</span>;
      case 'BATAL':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">BATAL</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-pink-100 text-pink-700 rounded-xl shadow-xs">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
              Batch Produksi: Print & Jahit
              <span className="text-xs bg-pink-600 text-white font-bold px-2 py-0.5 rounded-full">
                Job Order Costing
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pengelompokan pesanan pasca-cutting (*grouping*), alokasi biaya cetak & jahit ke HPP order secara otomatis, dan penerbitan SPK.
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={() => handleOpenCreate()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-pink-600 hover:bg-pink-700 text-white text-sm font-bold rounded-xl shadow-md transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Batch Cetak Baru</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Batch Berjalan</p>
            <h4 className="text-lg font-black text-slate-800">{activeBatchesCount} <span className="text-xs font-normal text-slate-500">batch</span></h4>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-2.5 bg-purple-50 text-purple-600 rounded-lg">
            <Scissors className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Pcs Sedang Dicetak</p>
            <h4 className="text-lg font-black text-slate-800">{activePcsCount.toLocaleString('id-ID')} <span className="text-xs font-normal text-slate-500">pcs</span></h4>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Biaya Print (Bulan Ini)</p>
            <h4 className="text-lg font-black text-emerald-700">{formatRupiah(totalBiayaBulanIni)}</h4>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Antrean Siap Cetak</p>
            <h4 className="text-lg font-black text-amber-700">{ordersWaitingCount} <span className="text-xs font-normal text-slate-500">order</span></h4>
          </div>
        </div>
      </div>

      {/* Tab Navigation: Daftar Batch vs Antrean Order Siap Print */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 bg-white px-5 pt-3 rounded-2xl shadow-xs gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveMainTab('batches')}
            className={`pb-3 px-3 font-bold text-xs sm:text-sm border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
              activeMainTab === 'batches'
                ? 'border-pink-600 text-pink-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Daftar Batch Cetak & Sablon</span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
              {batches.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab('queue')}
            className={`pb-3 px-3 font-bold text-xs sm:text-sm border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
              activeMainTab === 'queue'
                ? 'border-pink-600 text-pink-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Printer className="w-4 h-4" />
            <span>Antrean Order Siap Print (Status: Order)</span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
              ordersWaitingCount > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
            }`}>
              {ordersWaitingCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab('batches-jahit')}
            className={`pb-3 px-3 font-bold text-xs sm:text-sm border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
              activeMainTab === 'batches-jahit'
                ? 'border-pink-600 text-pink-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Scissors className="w-4 h-4" />
            <span>Daftar Batch Jahit</span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
              {batchesJahit.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab('queue-jahit')}
            className={`pb-3 px-3 font-bold text-xs sm:text-sm border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
              activeMainTab === 'queue-jahit'
                ? 'border-pink-600 text-pink-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>Antrean Siap Jahit (Print Selesai)</span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
              ordersWaitingCountJahit > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
            }`}>
              {ordersWaitingCountJahit}
            </span>
          </button>
        </div>


        {onNavigateToView && (
          <button
            type="button"
            onClick={() => onNavigateToView('view-order')}
            className="text-xs text-slate-600 hover:text-pink-600 pb-3 font-semibold flex items-center gap-1 hover:underline self-end sm:self-center"
          >
            <span>Kembali ke Input Order</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* TAB 1: DAFTAR BATCH PRINT & SABLON */}
      {activeMainTab === 'batches' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex-1 flex flex-col sm:flex-row items-center gap-2.5">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari kode batch / vendor / order..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="py-1.5 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500"
                >
                  <option value="ALL">Semua Status</option>
                  <option value="DRAFT">DRAFT</option>
                  <option value="DIKIRIM">DIKIRIM KE VENDOR</option>
                  <option value="PROSES">DALAM PROSES</option>
                  <option value="SELESAI">SELESAI</option>
                  <option value="BATAL">BATAL</option>
                </select>

                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="py-1 px-2 bg-slate-50 border border-slate-200 rounded text-xs"
                  />
                  <span>-</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="py-1 px-2 bg-slate-50 border border-slate-200 rounded text-xs"
                  />
                </div>
              </div>
            </div>

            {(searchTerm || statusFilter !== 'ALL' || startDate || endDate) && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('ALL');
                  setStartDate('');
                  setEndDate('');
                }}
                className="text-xs text-rose-600 hover:text-rose-700 font-semibold px-2.5 py-1.5 rounded-lg hover:bg-rose-50 transition flex items-center justify-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Filter</span>
              </button>
            )}
          </div>

          {/* Main Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Batch & Tanggal</th>
                    <th className="py-3 px-4">Vendor & Metode</th>
                    <th className="py-3 px-4">Pesanan Tergabung</th>
                    <th className="py-3 px-4 text-center">Total Qty</th>
                    <th className="py-3 px-4 text-right">Biaya Print</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {paginatedBatches.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400">
                        <Layers className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold">Belum ada data batch print & sablon.</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Klik tombol "Buat Batch Cetak Baru" atau buka tab "Antrean Order" untuk mengelompokkan pesanan.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    paginatedBatches.map(b => (
                      <tr key={b.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                            <span>{b.kodeBatch}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            <span>Kirim: {b.tanggalKirim}</span>
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Target: {b.estimasiSelesai}
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800">{b.vendorPrint}</div>
                          <div className="inline-block mt-0.5 px-2 py-0.5 bg-pink-50 text-pink-700 rounded text-[10.5px] font-semibold border border-pink-200">
                            {b.metodePrint}
                          </div>
                          {b.posisiPrintUmum && (
                            <div className="text-[10.5px] text-slate-500 mt-0.5 truncate max-w-[200px]" title={b.posisiPrintUmum}>
                              {b.posisiPrintUmum}
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-700">
                            {b.items.length} Order Tergabung
                          </div>
                          {/* Mini Mockup Preview */}
                          {b.items.some(it => it.linkDesain) && (
                            <div className="flex items-center gap-1 mt-1 mb-1">
                              {b.items.filter(it => it.linkDesain).slice(0, 4).map((it, idx) => (
                                <button
                                  key={it.kodeOrder || idx}
                                  type="button"
                                  onClick={() => setViewImageModal({
                                    isOpen: true,
                                    title: `Mockup: ${it.kodeOrder} (${it.namaPemesan || '-'})`,
                                    imageUrl: it.linkDesain!
                                  })}
                                  className="w-7 h-7 rounded border border-slate-300 overflow-hidden shrink-0 hover:scale-110 transition bg-slate-100 shadow-2xs"
                                  title={`${it.kodeOrder}: ${it.posisiPrint || 'Sablon'}`}
                                >
                                  <img src={it.linkDesain} alt="thumb" className="w-full h-full object-cover" />
                                </button>
                              ))}
                              {b.items.filter(it => it.linkDesain).length > 4 && (
                                <span className="text-[9px] text-slate-400 font-bold">
                                  +{b.items.filter(it => it.linkDesain).length - 4}
                                </span>
                              )}
                            </div>
                          )}
                          <div className="flex flex-wrap gap-1 mt-1 max-w-[240px]">
                            {b.items.map(it => (
                              <span
                                key={it.kodeOrder}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                                  b.status === 'SELESAI'
                                    ? 'bg-teal-50 text-teal-700 border-teal-200'
                                    : 'bg-purple-50 text-purple-700 border-purple-200'
                                }`}
                                title={`${it.namaPemesan || '-'} (${it.qtyPcs} pcs) - Status: ${b.status === 'SELESAI' ? 'Print Selesai' : 'Proses Print'}`}
                              >
                                {it.kodeOrder} ({it.qtyPcs} pcs)
                              </span>
                            ))}
                          </div>
                        </td>

                        <td className="py-3 px-4 text-center">
                          <span className="font-black text-slate-800 text-sm">
                            {b.totalQtyPcs.toLocaleString('id-ID')}
                          </span>
                          <span className="text-[10px] text-slate-400 block">pcs</span>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="font-black text-slate-800">
                            {formatRupiah(b.totalBiayaPrint)}
                          </div>
                          <div className="text-[10.5px] text-slate-500">
                            @{formatRupiah(b.tarifPerPcs)}/pcs
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            Metode: {b.metodeBayar === 'TEMPO_HUTANG' ? 'Tempo (Hutang)' : b.metodeBayar}
                          </div>
                        </td>

                        <td className="py-3 px-4 text-center">
                          {getStatusBadge(b.status)}
                          {b.idJurnalProduksi && (
                            <span className="text-[10px] text-emerald-600 font-mono block mt-1">
                              Jurnal: {b.idJurnalProduksi}
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* Cetak SPK */}
                            <button
                              type="button"
                              onClick={() => setSpkModalBatch(b)}
                              title="Cetak SPK & Surat Jalan Sablon"
                              className="p-1.5 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>

                            {/* Export Excel Batch */}
                            <button
                              type="button"
                              onClick={() => handleExportBatchExcel(b)}
                              title="Download Laporan Order Batch ini dalam format Excel produksi"
                              className="p-1.5 text-emerald-600 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition"
                            >
                              <FileSpreadsheet className="w-3.5 h-3.5" />
                            </button>

                            {/* Status Transitions */}
                            {b.status === 'DIKIRIM' && (
                              <button
                                type="button"
                                onClick={() => handleOpenStatusModal(b, 'PROSES')}
                                title="Tandai Mulai Dikerjakan (PROSES)"
                                className="px-2 py-1 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded text-[11px] transition shadow-xs"
                              >
                                Proses
                              </button>
                            )}

                            {(b.status === 'PROSES' || b.status === 'DIKIRIM') && (
                              <button
                                type="button"
                                onClick={() => handleOpenStatusModal(b, 'SELESAI')}
                                title="Selesaikan Sablon & Ubah Status Order Jadi 'Print Selesai'"
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-[11px] transition shadow-xs flex items-center gap-1"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Selesai</span>
                              </button>
                            )}

                            {b.status !== 'SELESAI' && b.status !== 'BATAL' && (
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(b)}
                                title="Edit Batch"
                                className="p-1.5 text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {/* Delete / Batal */}
                            <button
                              type="button"
                              onClick={() => setDeleteModal({ isOpen: true, id: b.id, kodeBatch: b.kodeBatch })}
                              title="Hapus / Batalkan Batch"
                              className="p-1.5 text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Bar */}
            {filteredBatches.length > 0 && (
              <div className="p-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <span>Tampilkan:</span>
                  <select
                    value={pageSize}
                    onChange={e => {
                      setPageSize(e.target.value as any);
                      setCurrentPage(1);
                    }}
                    className="py-1 px-2 border border-slate-200 rounded bg-slate-50 text-xs"
                  >
                    <option value="10">10 data</option>
                    <option value="25">25 data</option>
                    <option value="50">50 data</option>
                    <option value="all">Semua</option>
                  </select>
                  <span>dari total {filteredBatches.length} batch</span>
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      className="p-1 border border-slate-200 rounded disabled:opacity-40 hover:bg-slate-100"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span>Halaman {currentPage} dari {totalPages}</span>
                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      className="p-1 border border-slate-200 rounded disabled:opacity-40 hover:bg-slate-100"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ANTREAN ORDER SIAP PRINT (STATUS: ORDER) */}
      {activeMainTab === 'queue' && (
        <div className="space-y-4">
          {/* Action & Filter Bar for Queue */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari no order / pelanggan / pakaian / bahan..."
                  value={queueSearch}
                  onChange={e => setQueueSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>

              {queueSearch && (
                <button
                  type="button"
                  onClick={() => setQueueSearch('')}
                  className="text-xs text-slate-500 hover:text-slate-800 px-2 py-1 rounded"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={selectAllQueue}
                className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
              >
                Pilih Semua
              </button>
              {queueSelectedCodes.length > 0 && (
                <button
                  type="button"
                  onClick={deselectAllQueue}
                  className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-500"
                >
                  Batal Pilih
                </button>
              )}
              <button
                type="button"
                disabled={queueSelectedCodes.length === 0}
                onClick={() => handleOpenCreate(queueSelectedCodes)}
                className="px-3 py-1.5 bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white font-bold rounded-lg text-xs transition shadow-xs flex items-center gap-1.5"
                title="Pilih pesanan terpilih dan buka form batch cetak baru"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Pilih untuk Di-Print ({queueSelectedCodes.length})</span>
              </button>
              <button
                type="button"
                disabled={queueSelectedCodes.length === 0}
                onClick={handleBulkKirimVendorQueue}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-lg text-xs transition shadow-xs flex items-center gap-1.5"
                title="Tandai pesanan terpilih langsung menjadi status Dikirim ke Vendor"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim ke Vendor ({queueSelectedCodes.length})</span>
              </button>
              <button
                type="button"
                disabled={queueSelectedCodes.length === 0}
                onClick={handleBulkMulaiPrintQueue}
                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold rounded-lg text-xs transition shadow-xs flex items-center gap-1.5"
                title="Tandai pesanan terpilih langsung menjadi status Proses Print"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Mulai Proses Print ({queueSelectedCodes.length})</span>
              </button>
            </div>
          </div>

          {/* Queue Orders Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                    <th className="py-3 px-4 w-10 text-center">
                      <input
                        type="checkbox"
                        checked={eligibleOrders.length > 0 && queueSelectedCodes.length === eligibleOrders.length}
                        onChange={e => e.target.checked ? selectAllQueue() : deselectAllQueue()}
                        className="rounded text-pink-600 focus:ring-pink-500"
                      />
                    </th>
                    <th className="py-3 px-4">No. Order & Tanggal</th>
                    <th className="py-3 px-4">Pelanggan & Saluran</th>
                    <th className="py-3 px-4 text-center">Mockup Desain</th>
                    <th className="py-3 px-4">Pakaian & Bahan</th>
                    <th className="py-3 px-4 text-center">Jumlah & Size</th>
                    <th className="py-3 px-4 text-center">Status Order</th>
                    <th className="py-3 px-4 text-center">Aksi Print</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredQueueOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400">
                        <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400 mb-2" />
                        <p className="font-semibold text-slate-600">Tidak ada antrean pesanan baru yang menunggu print.</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Semua pesanan aktif telah dikelompokkan ke dalam batch atau telah berstatus Proses Print / Selesai.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredQueueOrders.map(ord => {
                      const isSelected = queueSelectedCodes.includes(ord.Kode_Order);
                      return (
                        <tr key={ord.Kode_Order} className={`hover:bg-slate-50/80 transition ${isSelected ? 'bg-pink-50/40' : ''}`}>
                          <td className="py-3 px-4 text-center">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleQueueSelect(ord.Kode_Order)}
                              className="rounded text-pink-600 focus:ring-pink-500"
                            />
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-800 font-mono text-sm">{ord.Kode_Order}</div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                              <Calendar className="w-3 h-3 text-slate-400" />
                              <span>{ord.Tanggal}</span>
                            </div>
                            {ord.No_Pesanan_Marketplace && (
                              <div className="text-[10px] text-slate-400 font-mono">
                                MP: {ord.No_Pesanan_Marketplace}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-800">{ord.Nama_Pemesan || 'Pelanggan'}</div>
                            <div className="text-[11px] text-slate-500">{ord.No_Telepon || '-'}</div>
                            <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                              {ord.Channel_Penjualan || ord.Kategori_Pemesan || 'Umum'}
                            </span>
                          </td>
                          {/* Mockup Desain & Posisi */}
                          <td className="py-3 px-4 text-center">
                            {(() => {
                              const mockupImg = getOrderMockupLink(ord);
                              const posisi = getOrderPosisiPrint(ord);
                              return (
                                <div className="flex flex-col items-center justify-center gap-1">
                                  {mockupImg ? (
                                    <button
                                      type="button"
                                      onClick={() => setViewImageModal({
                                        isOpen: true,
                                        title: `Mockup: ${ord.Kode_Order} (${ord.Jenis_Pakaian})`,
                                        imageUrl: mockupImg
                                      })}
                                      className="w-12 h-12 rounded-lg border border-slate-300 overflow-hidden shrink-0 group relative bg-slate-100 shadow-2xs hover:border-pink-500 hover:ring-2 hover:ring-pink-300 transition"
                                      title="Klik untuk memperbesar gambar mockup"
                                    >
                                      <img
                                        src={mockupImg}
                                        alt="mockup"
                                        className="w-full h-full object-cover group-hover:scale-105 transition"
                                      />
                                      <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                                        <Eye className="w-3.5 h-3.5" />
                                      </div>
                                    </button>
                                  ) : (
                                    <div className="w-12 h-12 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                                      <ImageIcon className="w-5 h-5" />
                                    </div>
                                  )}
                                  <div className="text-[10px] text-slate-600 font-semibold max-w-[100px] truncate" title={posisi || 'Standar'}>
                                    {posisi || 'Standar'}
                                  </div>
                                </div>
                              );
                            })()}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-800">{ord.Jenis_Pakaian}</div>
                            <div className="text-[11px] text-slate-500 truncate max-w-[200px]" title={ord.Kode_Bahan}>
                              {ord.Kode_Bahan}
                            </div>
                            {ord.Items && ord.Items.length > 1 && (
                              <span className="inline-block mt-0.5 px-1.5 py-0.2 bg-indigo-50 text-indigo-700 font-bold border border-indigo-200 rounded text-[10px]">
                                {ord.Items.length} Sub-Item
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="font-black text-slate-800 text-sm">
                              {ord.Jumlah_Order} Pcs
                            </div>
                            <div className="text-[10.5px] text-slate-500 mt-0.5">
                              Size: {ord.Size || '-'}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            {ord.Status === 'Dikirim ke Vendor' ? (
                              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300 flex items-center justify-center gap-1 w-max mx-auto shadow-2xs">
                                <Send className="w-3.5 h-3.5 text-blue-700" />
                                <span>Dikirim ke Vendor</span>
                              </span>
                            ) : ord.Status === 'Proses Print' ? (
                              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-300 flex items-center justify-center gap-1 w-max mx-auto shadow-2xs">
                                <Printer className="w-3.5 h-3.5 text-purple-700" />
                                <span>Proses Print</span>
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center justify-center gap-1 w-max mx-auto shadow-2xs">
                                <ClipboardList className="w-3.5 h-3.5 text-amber-700" />
                                <span>Order</span>
                              </span>
                            )}
                            <span className="text-[10px] text-slate-400 block mt-1">
                              {ord.Status === 'Dikirim ke Vendor'
                                ? 'Menunggu SPK / Cetak'
                                : ord.Status === 'Proses Print'
                                ? 'Sedang Dicetak'
                                : 'Belum Masuk Print'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex flex-col gap-1 items-center justify-center">
                              <button
                                type="button"
                                onClick={() => handleOpenCreate([ord.Kode_Order])}
                                className="w-full px-2.5 py-1 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded text-[11px] transition shadow-2xs flex items-center justify-center gap-1"
                                title="Pilih pesanan ini dan buka form batch print"
                              >
                                <Layers className="w-3 h-3" />
                                <span>Pilih untuk Di-Print</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSingleKirimVendor(ord.Kode_Order)}
                                className="w-full px-2.5 py-0.5 bg-blue-100 hover:bg-blue-200 text-blue-800 border border-blue-300 font-bold rounded text-[10.5px] transition flex items-center justify-center gap-1"
                                title="Ubah langsung status order menjadi Dikirim ke Vendor"
                              >
                                <Send className="w-3 h-3" />
                                <span>Kirim ke Vendor</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSingleMulaiPrint(ord.Kode_Order)}
                                className="w-full px-2.5 py-0.5 bg-purple-100 hover:bg-purple-200 text-purple-800 border border-purple-300 font-bold rounded text-[10.5px] transition flex items-center justify-center gap-1"
                                title="Ubah langsung status order menjadi Proses Print"
                              >
                                <Printer className="w-3 h-3" />
                                <span>Mulai Print</span>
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
          </div>
        </div>
      )}

      {/* TAB 3: DAFTAR BATCH JAHIT */}
      {activeMainTab === 'batches-jahit' && (

        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex-1 flex flex-col sm:flex-row items-center gap-2.5">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari kode batch / vendor jahit / order..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500"
                />
              </div>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="py-1.5 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus:border-pink-500"
              >
                <option value="ALL">Semua Status</option>
                <option value="DRAFT">DRAFT</option>
                <option value="DIKIRIM">DIKIRIM KE PENJAHIT</option>
                <option value="PROSES">DALAM PROSES</option>
                <option value="SELESAI">SELESAI</option>
                <option value="BATAL">BATAL</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => handleOpenCreateJahit()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Batch Jahit Baru</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Batch & Tanggal</th>
                    <th className="py-3 px-4">Vendor Jahit</th>
                    <th className="py-3 px-4">Pesanan Tergabung</th>
                    <th className="py-3 px-4 text-center">Total Qty</th>
                    <th className="py-3 px-4 text-right">Biaya Jahit</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {paginatedBatchesJahit.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400">
                        <Scissors className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold">Belum ada data batch jahit.</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Klik tombol "Buat Batch Jahit Baru" atau buka tab "Antrean Siap Jahit" untuk mengelompokkan pesanan.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    paginatedBatchesJahit.map(b => (
                      <tr key={b.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800 text-sm">{b.kodeBatch}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            <span>Kirim: {b.tanggalKirim}</span>
                          </div>
                          <div className="text-[11px] text-slate-400">Target: {b.estimasiSelesai}</div>
                        </td>

                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800">{b.vendorJahit}</div>
                          {b.kontakVendor && (
                            <div className="text-[10.5px] text-slate-500 mt-0.5">{b.kontakVendor}</div>
                          )}
                        </td>

                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-700">{b.items.length} Order Tergabung</div>
                          <div className="flex flex-wrap gap-1 mt-1 max-w-[240px]">
                            {b.items.map(it => (
                              <span
                                key={it.kodeOrder}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                                  b.status === 'SELESAI'
                                    ? 'bg-teal-50 text-teal-700 border-teal-200'
                                    : 'bg-purple-50 text-purple-700 border-purple-200'
                                }`}
                                title={`${it.namaPemesan || '-'} (${it.qtyPcs} pcs)`}
                              >
                                {it.kodeOrder} ({it.qtyPcs} pcs)
                              </span>
                            ))}
                          </div>
                        </td>

                        <td className="py-3 px-4 text-center">
                          <span className="font-black text-slate-800 text-sm">
                            {b.totalQtyPcs.toLocaleString('id-ID')}
                          </span>
                          <span className="text-[10px] text-slate-400 block">pcs</span>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="font-black text-slate-800">{formatRupiah(b.totalBiayaJahit)}</div>
                          <div className="text-[10.5px] text-slate-500">@{formatRupiah(b.tarifPerPcs)}/pcs</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            Metode: {b.metodeBayar === 'TEMPO_HUTANG' ? 'Tempo (Hutang)' : b.metodeBayar}
                          </div>
                        </td>

                        <td className="py-3 px-4 text-center">
                          {getStatusBadgeJahit(b.status)}
                          {b.idJurnalProduksi && (
                            <span className="text-[10px] text-emerald-600 font-mono block mt-1">
                              Jurnal: {b.idJurnalProduksi}
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {b.status === 'DIKIRIM' && (
                              <button
                                type="button"
                                onClick={() => handleOpenStatusModalJahit(b, 'PROSES')}
                                title="Tandai Mulai Dikerjakan (PROSES)"
                                className="px-2 py-1 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded text-[11px] transition shadow-xs"
                              >
                                Proses
                              </button>
                            )}

                            {(b.status === 'PROSES' || b.status === 'DIKIRIM') && (
                              <button
                                type="button"
                                onClick={() => handleOpenStatusModalJahit(b, 'SELESAI')}
                                title="Selesaikan Jahit & Ubah Status Order Jadi 'Jahit Selesai'"
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-[11px] transition shadow-xs flex items-center gap-1"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Selesai</span>
                              </button>
                            )}

                            {b.status !== 'SELESAI' && b.status !== 'BATAL' && (
                              <button
                                type="button"
                                onClick={() => handleOpenEditJahit(b)}
                                title="Edit Batch"
                                className="p-1.5 text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setDeleteModalJahit({ isOpen: true, id: b.id, kodeBatch: b.kodeBatch })}
                              title="Hapus / Batalkan Batch"
                              className="p-1.5 text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {filteredBatchesJahit.length > 0 && totalPagesJahit > 1 && (
              <div className="p-3 border-t border-slate-200 flex items-center justify-end gap-1.5 text-xs text-slate-500">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  className="p-1 border border-slate-200 rounded disabled:opacity-40 hover:bg-slate-100"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span>Halaman {currentPage} dari {totalPagesJahit}</span>
                <button
                  type="button"
                  disabled={currentPage >= totalPagesJahit}
                  onClick={() => setCurrentPage(p => Math.min(totalPagesJahit, p + 1))}
                  className="p-1 border border-slate-200 rounded disabled:opacity-40 hover:bg-slate-100"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: ANTREAN SIAP JAHIT (STATUS: PRINT SELESAI) */}
      {activeMainTab === 'queue-jahit' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari no order / pelanggan / pakaian / bahan..."
                  value={queueSearchJahit}
                  onChange={e => setQueueSearchJahit(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
              {queueSearchJahit && (
                <button
                  type="button"
                  onClick={() => setQueueSearchJahit('')}
                  className="text-xs text-slate-500 hover:text-slate-800 px-2 py-1 rounded"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={selectAllQueueJahit}
                className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700"
              >
                Pilih Semua
              </button>
              {queueSelectedCodesJahit.length > 0 && (
                <button
                  type="button"
                  onClick={deselectAllQueueJahit}
                  className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-500"
                >
                  Batal Pilih
                </button>
              )}
              <button
                type="button"
                disabled={queueSelectedCodesJahit.length === 0}
                onClick={() => handleOpenCreateJahit(queueSelectedCodesJahit)}
                className="px-3 py-1.5 bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white font-bold rounded-lg text-xs transition shadow-xs flex items-center gap-1.5"
                title="Pilih pesanan terpilih dan buka form batch jahit baru"
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>Pilih untuk Di-Jahit ({queueSelectedCodesJahit.length})</span>
              </button>
              <button
                type="button"
                disabled={queueSelectedCodesJahit.length === 0}
                onClick={handleBulkMulaiJahitQueue}
                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold rounded-lg text-xs transition shadow-xs flex items-center gap-1.5"
                title="Tandai pesanan terpilih langsung menjadi status Proses Jahit"
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>Mulai Proses Jahit ({queueSelectedCodesJahit.length})</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                    <th className="py-3 px-4 w-8"></th>
                    <th className="py-3 px-4">Kode Order</th>
                    <th className="py-3 px-4">Pelanggan & Pakaian</th>
                    <th className="py-3 px-4 text-center">Qty</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredQueueOrdersJahit.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400">
                        <ClipboardList className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold">Tidak ada pesanan yang siap dijahit.</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Pesanan akan muncul di sini setelah proses print/sablonnya selesai.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredQueueOrdersJahit.map(ord => {
                      const isSelected = queueSelectedCodesJahit.includes(ord.Kode_Order);
                      return (
                        <tr key={ord.Kode_Order} className={`hover:bg-slate-50/80 transition ${isSelected ? 'bg-pink-50/50' : ''}`}>
                          <td className="py-3 px-4">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleQueueSelectJahit(ord.Kode_Order)}
                              className="w-4 h-4 accent-pink-600 cursor-pointer"
                            />
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-800">{ord.Kode_Order}</div>
                            <div className="text-[10.5px] text-slate-500">{ord.Tanggal}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-700">{ord.Nama_Pemesan || '-'}</div>
                            <div className="text-[10.5px] text-slate-500">{ord.Jenis_Pakaian} - {ord.Kode_Bahan}</div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="font-black text-slate-800 text-sm">{ord.Jumlah_Order} Pcs</div>
                            <div className="text-[10.5px] text-slate-500 mt-0.5">Size: {ord.Size || '-'}</div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800 border border-teal-300 flex items-center justify-center gap-1 w-max mx-auto shadow-2xs">
                              <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" />
                              <span>Print Selesai</span>
                            </span>
                            <span className="text-[10px] text-slate-400 block mt-1">Belum Masuk Jahit</span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex flex-col gap-1 items-center justify-center">
                              <button
                                type="button"
                                onClick={() => handleOpenCreateJahit([ord.Kode_Order])}
                                className="w-full px-2.5 py-1 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded text-[11px] transition shadow-2xs flex items-center justify-center gap-1"
                                title="Pilih pesanan ini dan buka form batch jahit"
                              >
                                <Scissors className="w-3 h-3" />
                                <span>Pilih untuk Di-Jahit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSingleMulaiJahit(ord.Kode_Order)}
                                className="w-full px-2.5 py-0.5 bg-purple-100 hover:bg-purple-200 text-purple-800 border border-purple-300 font-bold rounded text-[10.5px] transition flex items-center justify-center gap-1"
                                title="Ubah langsung status order menjadi Proses Jahit"
                              >
                                <Scissors className="w-3 h-3" />
                                <span>Mulai Jahit</span>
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
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL / FORM BUAT & EDIT BATCH PRINT */}
      {/* ========================================================= */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-5 sm:p-6 shadow-2xl relative my-auto border border-slate-200 max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-pink-100 text-pink-700 rounded-xl">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-base">
                    {editId ? 'Edit Batch Print & Sablon' : 'Buat Batch Print & Sablon Baru'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Kelompokkan pesanan pasca-cutting dan hitung pembagian biaya cetak per unit secara otomatis.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSaveBatch} className="overflow-y-auto pr-1 space-y-5 flex-1">
              {/* Bagian 1: Identitas Batch & Vendor */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 bg-pink-600 text-white rounded-full flex items-center justify-center text-[10px]">1</span>
                  Informasi Vendor & Metode Cetak
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Tanggal Kirim Cetak <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={tanggalKirim}
                      onChange={e => setTanggalKirim(e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Estimasi Selesai <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={estimasiSelesai}
                      onChange={e => setEstimasiSelesai(e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Vendor / Meja Sablon <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="cth: Meja Surya, Vendor DTF Prima"
                      value={vendorPrint}
                      onChange={e => setVendorPrint(e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Kontak / No HP Vendor
                    </label>
                    <input
                      type="text"
                      placeholder="0812-xxxx-xxxx"
                      value={kontakVendor}
                      onChange={e => setKontakVendor(e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Metode Cetak / Sablon <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={metodePrint}
                      onChange={e => setMetodePrint(e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    >
                      {METODE_PRINT_OPTIONS.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Posisi Print Umum
                    </label>
                    <input
                      type="text"
                      placeholder="cth: Dada A4 + Punggung A3, Saku Kiri"
                      value={posisiPrintUmum}
                      onChange={e => setPosisiPrintUmum(e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>
                </div>
              </div>

              {/* Bagian 2: Pemilihan Pesanan (Order Grouping) */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-2">
                    <span className="w-5 h-5 bg-pink-600 text-white rounded-full flex items-center justify-center text-[10px]">2</span>
                    Pilih Pesanan untuk Dikelompokkan (*Grouping Order*)
                  </h4>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={selectAllEligible}
                      className="text-[11px] text-pink-600 hover:text-pink-700 font-bold px-2 py-1 rounded bg-pink-50 hover:bg-pink-100 transition"
                    >
                      Pilih Semua
                    </button>
                    <button
                      type="button"
                      onClick={deselectAll}
                      className="text-[11px] text-slate-500 hover:text-slate-700 font-semibold px-2 py-1 rounded hover:bg-slate-200 transition"
                    >
                      Batal Pilih
                    </button>
                  </div>
                </div>

                {/* Filter search in modal */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Filter daftar pesanan berdasarkan kode order / nama pemesan / jenis pakaian..."
                    value={orderSearchInModal}
                    onChange={e => setOrderSearchInModal(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>

                {/* Order List Checklist */}
                <div className="max-h-52 overflow-y-auto border border-slate-200 rounded-xl bg-white divide-y divide-slate-100">
                  {eligibleOrders.length === 0 ? (
                    <div className="p-4 text-center text-slate-400 text-xs">
                      Tidak ada pesanan aktif yang tersedia untuk dimasukkan ke batch cetak.
                    </div>
                  ) : (
                    eligibleOrders
                      .filter(ord => {
                        const q = orderSearchInModal.toLowerCase();
                        return (
                          !q ||
                          ord.Kode_Order.toLowerCase().includes(q) ||
                          (ord.Nama_Pemesan && ord.Nama_Pemesan.toLowerCase().includes(q)) ||
                          (ord.Jenis_Pakaian && ord.Jenis_Pakaian.toLowerCase().includes(q))
                        );
                      })
                      .map(ord => {
                        const isSelected = selectedOrderCodes.includes(ord.Kode_Order);
                        return (
                          <div
                            key={ord.Kode_Order}
                            onClick={() => toggleSelectOrder(ord.Kode_Order)}
                            className={`p-2.5 flex items-center justify-between cursor-pointer transition select-none ${
                              isSelected ? 'bg-pink-50/80 hover:bg-pink-100/60' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="text-pink-600">
                                {isSelected ? (
                                  <CheckSquare className="w-4 h-4 fill-pink-600 text-white" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-300" />
                                )}
                              </div>
                              {/* Thumbnail Preview */}
                              {(() => {
                                const mck = getOrderMockupLink(ord);
                                return mck ? (
                                  <div className="w-10 h-10 rounded-lg border border-slate-200 overflow-hidden shrink-0 bg-slate-100">
                                    <img src={mck} alt="mockup" className="w-full h-full object-cover" />
                                  </div>
                                ) : (
                                  <div className="w-10 h-10 rounded-lg border border-dashed border-slate-200 bg-slate-50 flex items-center justify-center text-slate-300 shrink-0">
                                    <ImageIcon className="w-4 h-4" />
                                  </div>
                                );
                              })()}
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-slate-800 text-xs font-mono">{ord.Kode_Order}</span>
                                  <span className="text-[11px] font-semibold text-slate-600">{ord.Nama_Pemesan || '-'}</span>
                                  {ord.Items && ord.Items.length > 1 ? (
                                    <span className="text-[10px] px-1.5 py-0.2 bg-indigo-50 text-indigo-700 font-bold border border-indigo-200 rounded">
                                      {ord.Items.length} Item
                                    </span>
                                  ) : (
                                    <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded">
                                      {ord.Jenis_Pakaian}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10.5px] text-slate-500 mt-0.5">
                                  {ord.Items && ord.Items.length > 1 ? (
                                    ord.Items.map((it, idx) => `#${idx + 1} ${it.jenisPakaian} (${it.size || '-'}: ${it.jumlahPcs}pcs)`).join(' • ')
                                  ) : (
                                    `Ukuran: ${ord.Size || '-'} ${ord.Sizes_Breakdown && ord.Sizes_Breakdown.length > 0 ? `(${ord.Sizes_Breakdown.map(s => `${s.size}:${s.qty}`).join(', ')})` : ''}`
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="text-right">
                              <span className="font-black text-slate-800 text-xs">
                                {ord.Jumlah_Order} Pcs
                              </span>
                              {ord.Status === 'Dikirim ke Vendor' ? (
                                <span className="block text-[9.5px] text-blue-600 font-semibold uppercase">
                                  DIKIRIM VENDOR
                                </span>
                              ) : ord.Status_Print && ord.Status_Print !== 'BELUM' ? (
                                <span className="block text-[9.5px] text-pink-600 font-semibold uppercase">
                                  {ord.Status_Print}
                                </span>
                              ) : (
                                <span className="block text-[9.5px] text-amber-600 font-semibold uppercase">
                                  ORDER
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>

                {/* Realtime Selection Summary */}
                <div className="bg-pink-50 p-3 rounded-lg border border-pink-200 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-pink-600" />
                    <span className="font-bold text-pink-900">
                      {selectedOrderCodes.length} Pesanan Terpilih
                    </span>
                  </div>
                  <div className="font-black text-pink-900 text-sm">
                    Total: {selectedTotalQtyPcs.toLocaleString('id-ID')} Pcs
                  </div>
                </div>
              </div>

              {/* Bagian 3: Kalkulasi Biaya & Alokasi HPP Otomatis */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 bg-pink-600 text-white rounded-full flex items-center justify-center text-[10px]">3</span>
                  Kalkulasi Biaya Cetak & Alokasi Beban ke Pesanan
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Pilihan Metode Kalkulasi */}
                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold text-slate-600">
                      Model Perhitungan Biaya
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setMetodeKalkulasi('PER_PCS')}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center justify-center gap-1 ${
                          metodeKalkulasi === 'PER_PCS'
                            ? 'bg-pink-600 text-white border-pink-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span>Tarif per Pcs</span>
                        <span className="text-[10px] font-normal opacity-85">Tarif x Total Qty</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setMetodeKalkulasi('BORONGAN_BATCH')}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center justify-center gap-1 ${
                          metodeKalkulasi === 'BORONGAN_BATCH'
                            ? 'bg-pink-600 text-white border-pink-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span>Borongan Batch</span>
                        <span className="text-[10px] font-normal opacity-85">Bagi Rata per Pcs</span>
                      </button>
                    </div>

                    {metodeKalkulasi === 'PER_PCS' ? (
                      <div className="pt-1">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Tarif Print per Pcs (Rp)
                        </label>
                        <input
                          type="number"
                          value={tarifPerPcs}
                          onChange={e => setTarifPerPcs(e.target.value)}
                          placeholder="cth: 4500"
                          className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 font-mono font-bold"
                        />
                      </div>
                    ) : (
                      <div className="pt-1">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Total Biaya Borongan Batch (Rp)
                        </label>
                        <input
                          type="number"
                          value={totalBiayaBorongan}
                          onChange={e => setTotalBiayaBorongan(e.target.value)}
                          placeholder="cth: 1500000"
                          className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 font-mono font-bold"
                        />
                      </div>
                    )}
                  </div>

                  {/* Ringkasan Biaya & Pembayaran */}
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">Total Qty Pcs:</span>
                      <span className="font-bold text-slate-800">{selectedTotalQtyPcs} pcs</span>
                    </div>

                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">Tarif Rata-rata per Pcs:</span>
                      <span className="font-bold text-pink-700">{formatRupiah(computedTarifPerPcs)}</span>
                    </div>

                    <div className="flex justify-between items-center text-xs border-t border-slate-100 pt-2">
                      <span className="font-bold text-slate-700">Total Biaya Batch:</span>
                      <span className="font-black text-pink-700 text-base">{formatRupiah(computedTotalCost)}</span>
                    </div>

                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <div>
                        <label className="block text-[10.5px] font-bold text-slate-600 mb-1">
                          Metode Pembayaran ke Vendor
                        </label>
                        <select
                          value={metodeBayar}
                          onChange={e => setMetodeBayar(e.target.value as any)}
                          className="w-full text-xs p-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                        >
                          <option value="TUNAI">Tunai (Kas Utama)</option>
                          <option value="TRANSFER">Transfer Bank (BCA)</option>
                          <option value="TEMPO_HUTANG">Tempo / Hutang Vendor (Makloon)</option>
                        </select>
                      </div>

                      {metodeBayar !== 'TEMPO_HUTANG' && (
                        <div>
                          <label className="block text-[10.5px] font-bold text-slate-600 mb-1">
                            Akun Kas / Bank Pengeluaran
                          </label>
                          <select
                            value={akunKasHutang}
                            onChange={e => setAkunKasHutang(e.target.value)}
                            className="w-full text-xs p-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono text-[11px]"
                          >
                            <option value="1101">1101 - Kas Utama Tunai</option>
                            <option value="1102">1102 - Kas Kecil Operasional</option>
                            <option value="1103">1103 - Bank BCA</option>
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Live Breakdown Allocation Table */}
                {selectedOrderObjects.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-200">
                    <p className="text-[11px] font-bold text-slate-600 mb-1.5">
                      Simulasi Pembagian Biaya Print ke Masing-Masing Order:
                    </p>
                    <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-lg bg-white">
                      <table className="w-full text-left border-collapse text-[11px]">
                        <thead>
                          <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-semibold">
                            <th className="py-1.5 px-2.5">Kode Order</th>
                            <th className="py-1.5 px-2.5">Pemesan</th>
                            <th className="py-1.5 px-2.5 text-center">Qty Pcs</th>
                            <th className="py-1.5 px-2.5 text-right">Alokasi Biaya Print</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {selectedOrderObjects.map(ord => {
                            const q = ord.Jumlah_Order || 0;
                            const alokasi = selectedTotalQtyPcs > 0 ? Math.round((q / selectedTotalQtyPcs) * computedTotalCost) : 0;
                            return (
                              <tr key={ord.Kode_Order}>
                                <td className="py-1 px-2.5 font-mono font-bold text-slate-700">{ord.Kode_Order}</td>
                                <td className="py-1 px-2.5 text-slate-600">{ord.Nama_Pemesan || '-'}</td>
                                <td className="py-1 px-2.5 text-center font-semibold">{q}</td>
                                <td className="py-1 px-2.5 text-right font-mono font-bold text-pink-700">
                                  {formatRupiah(alokasi)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

              {/* Bagian 4: Catatan Teknis */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Catatan Teknis / Instruksi Khusus Vendor Print
                </label>
                <textarea
                  rows={2}
                  placeholder="cth: Warna sablon putih cerah, finishing doff, toleransi cacat maksimal 1%."
                  value={catatanTeknis}
                  onChange={e => setCatatanTeknis(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 text-xs font-bold text-white bg-pink-600 hover:bg-pink-700 rounded-xl shadow-md transition active:scale-95"
                >
                  {editId ? 'Simpan Perubahan Batch' : 'Simpan & Terbitkan Batch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL / FORM BUAT & EDIT BATCH JAHIT */}
      {/* ========================================================= */}
      {isFormOpenJahit && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-5 sm:p-6 shadow-2xl relative my-auto border border-slate-200 max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-pink-100 text-pink-700 rounded-xl">
                  <Scissors className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-base">
                    {editIdJahit ? 'Edit Batch Jahit' : 'Buat Batch Jahit Baru'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Kelompokkan pesanan yang sudah selesai print/sablon dan hitung pembagian biaya jahit per unit secara otomatis.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsFormOpenJahit(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBatchJahit} className="overflow-y-auto pr-1 space-y-5 flex-1">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-2">
                    <span className="w-5 h-5 bg-pink-600 text-white rounded-full flex items-center justify-center text-[10px]">1</span>
                    Pilih Pesanan (Status: Print Selesai)

                  </h4>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={selectAllEligibleJahit} className="text-[10.5px] font-semibold text-pink-700 hover:underline">Pilih Semua</button>
                    <button type="button" onClick={deselectAllJahit} className="text-[10.5px] font-semibold text-slate-500 hover:underline">Kosongkan</button>
                  </div>
                </div>

                <input
                  type="text"
                  placeholder="Cari order untuk ditambahkan..."
                  value={orderSearchInModalJahit}
                  onChange={e => setOrderSearchInModalJahit(e.target.value)}
                  className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                />

                <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-xl bg-white divide-y divide-slate-100">
                  {eligibleOrdersJahit.length === 0 ? (
                    <div className="p-4 text-center text-slate-400 text-xs">
                      Tidak ada pesanan berstatus "Print Selesai" yang tersedia untuk dimasukkan ke batch jahit.
                    </div>
                  ) : (
                    eligibleOrdersJahit
                      .filter(ord => {
                        const q = orderSearchInModalJahit.toLowerCase();
                        return (
                          !q ||
                          ord.Kode_Order.toLowerCase().includes(q) ||
                          (ord.Nama_Pemesan && ord.Nama_Pemesan.toLowerCase().includes(q)) ||
                          (ord.Jenis_Pakaian && ord.Jenis_Pakaian.toLowerCase().includes(q))
                        );
                      })
                      .map(ord => {
                        const isSelected = selectedOrderCodesJahit.includes(ord.Kode_Order);
                        return (
                          <div
                            key={ord.Kode_Order}
                            onClick={() => toggleSelectOrderJahit(ord.Kode_Order)}
                            className={`p-2.5 flex items-center justify-between cursor-pointer transition select-none ${
                              isSelected ? 'bg-pink-50/80 hover:bg-pink-100/60' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="text-pink-600">
                                {isSelected ? (
                                  <CheckSquare className="w-4 h-4 fill-pink-600 text-white" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-300" />
                                )}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-slate-800 text-xs font-mono">{ord.Kode_Order}</span>
                                  <span className="text-[11px] font-semibold text-slate-600">{ord.Nama_Pemesan || '-'}</span>
                                  <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded">
                                    {ord.Jenis_Pakaian}
                                  </span>
                                </div>
                                <div className="text-[10.5px] text-slate-500 mt-0.5">
                                  Ukuran: {ord.Size || '-'} {ord.Sizes_Breakdown && ord.Sizes_Breakdown.length > 0 ? `(${ord.Sizes_Breakdown.map(s => `${s.size}:${s.qty}`).join(', ')})` : ''}
                                </div>
                              </div>
                            </div>

                            <div className="text-right">
                              <span className="font-black text-slate-800 text-xs">
                                {ord.Jumlah_Order} Pcs
                              </span>
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>

                <div className="bg-pink-50 p-3 rounded-lg border border-pink-200 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-pink-600" />
                    <span className="font-bold text-pink-900">
                      {selectedOrderCodesJahit.length} Pesanan Terpilih
                    </span>
                  </div>
                  <div className="font-black text-pink-900 text-sm">
                    Total: {selectedTotalQtyPcsJahit.toLocaleString('id-ID')} Pcs
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 bg-pink-600 text-white rounded-full flex items-center justify-center text-[10px]">2</span>
                  Informasi Vendor / Penjahit

                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Tanggal Kirim Jahit <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={tanggalKirimJahit}
                      onChange={e => setTanggalKirimJahit(e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Estimasi Selesai <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={estimasiSelesaiJahit}
                      onChange={e => setEstimasiSelesaiJahit(e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Vendor / Nama Penjahit <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="cth: Konveksi Amanah / Bu Siti"
                      value={vendorJahit}
                      onChange={e => setVendorJahit(e.target.value)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Kontak Vendor (opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="No. HP / alamat"
                    value={kontakVendorJahit}
                    onChange={e => setKontakVendorJahit(e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 bg-pink-600 text-white rounded-full flex items-center justify-center text-[10px]">3</span>
                  Kalkulasi Biaya Jahit & Alokasi Beban ke Pesanan
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold text-slate-600">
                      Model Perhitungan Biaya
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setMetodeKalkulasiJahit('PER_PCS')}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center justify-center gap-1 ${
                          metodeKalkulasiJahit === 'PER_PCS'
                            ? 'bg-pink-600 text-white border-pink-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span>Tarif per Pcs</span>
                        <span className="text-[10px] font-normal opacity-85">Tarif x Total Qty</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setMetodeKalkulasiJahit('BORONGAN_BATCH')}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition flex flex-col items-center justify-center gap-1 ${
                          metodeKalkulasiJahit === 'BORONGAN_BATCH'
                            ? 'bg-pink-600 text-white border-pink-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <span>Borongan Batch</span>
                        <span className="text-[10px] font-normal opacity-85">Bagi Rata per Pcs</span>
                      </button>
                    </div>

                    {metodeKalkulasiJahit === 'PER_PCS' ? (
                      <div className="pt-1">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Tarif Jahit per Pcs (Rp)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={tarifPerPcsJahit}
                          onChange={e => setTarifPerPcsJahit(e.target.value)}
                          className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                        />
                      </div>
                    ) : (
                      <div className="pt-1">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Total Biaya Jahit Borongan (Rp)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={totalBiayaBoronganJahit}
                          onChange={e => setTotalBiayaBoronganJahit(e.target.value)}
                          className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold text-slate-600">
                      Metode Pembayaran
                    </label>
                    <select
                      value={metodeBayarJahit}
                      onChange={e => setMetodeBayarJahit(e.target.value as any)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    >
                      <option value="TUNAI">Tunai</option>
                      <option value="TRANSFER">Transfer</option>
                      <option value="TEMPO_HUTANG">Tempo (Hutang)</option>
                    </select>

                    {metodeBayarJahit !== 'TEMPO_HUTANG' && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Akun Kas / Bank Pengeluaran
                        </label>
                        <select
                          value={akunKasHutangJahit}
                          onChange={e => setAkunKasHutangJahit(e.target.value)}
                          className="w-full text-xs p-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono text-[11px]"
                        >
                          <option value="1101">1101 - Kas Utama Tunai</option>
                          <option value="1102">1102 - Kas Kecil Operasional</option>
                          <option value="1103">1103 - Bank BCA</option>
                        </select>
                      </div>
                    )}

                    <label className="block text-[11px] font-bold text-slate-600">
                      Status Batch Awal
                    </label>
                    <select
                      value={formStatusJahit}
                      onChange={e => setFormStatusJahit(e.target.value as StatusBatchJahit)}
                      className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                    >
                      <option value="DIKIRIM">DIKIRIM KE PENJAHIT</option>
                      <option value="PROSES">DALAM PROSES</option>
                      <option value="SELESAI">SELESAI (Langsung Posting Jurnal)</option>
                    </select>

                    <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">Total Biaya Jahit:</span>
                        <span className="font-black text-slate-800">{formatRupiah(computedTotalCostJahit)}</span>
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-slate-500">Tarif per Pcs:</span>
                        <span className="font-bold text-slate-700">{formatRupiah(computedTarifPerPcsJahit)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Catatan Teknis / Instruksi Khusus Penjahit
                </label>
                <textarea
                  rows={2}
                  placeholder="cth: Jahit rapi, obras semua tepi, kancing dijahit ganda."
                  value={catatanTeknisJahit}
                  onChange={e => setCatatanTeknisJahit(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsFormOpenJahit(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 text-xs font-bold text-white bg-pink-600 hover:bg-pink-700 rounded-xl shadow-md transition active:scale-95"
                >
                  {editIdJahit ? 'Simpan Perubahan Batch' : 'Simpan & Terbitkan Batch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL UPDATE STATUS BATCH JAHIT (PROSES / SELESAI) */}
      {/* ========================================================= */}
      {statusUpdateModalJahit.isOpen && statusUpdateModalJahit.batch && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-pink-100 text-pink-700 rounded-xl">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">
                  Ubah Status: {statusUpdateModalJahit.batch.kodeBatch}
                </h4>
                <p className="text-xs text-slate-500">
                  Transisi status batch ke: <span className="font-bold text-pink-700">{statusUpdateModalJahit.targetStatus}</span>
                </p>
              </div>
            </div>

            {statusUpdateModalJahit.targetStatus === 'SELESAI' && (
              <>
                <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200 text-xs text-emerald-950 space-y-1.5">
                  <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Konfirmasi Penyelesaian Jahit & Posting Jurnal</span>
                  </div>
                  <p className="text-[11px] text-emerald-700 leading-relaxed">
                    Pesanan dalam batch ini otomatis diperbarui ke status <strong>Jahit Selesai</strong> dan biaya jahit dikapitalisasi ke akun <strong>Persediaan Barang Dalam Proses (BDP)</strong>.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Tanggal Selesai</label>
                    <input
                      type="date"
                      value={statusUpdateModalJahit.tanggalSelesai}
                      onChange={e => setStatusUpdateModalJahit({ ...statusUpdateModalJahit, tanggalSelesai: e.target.value })}
                      className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 font-medium"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-slate-700">Total Biaya Jahit (Rp)</label>
                      {statusUpdateModalJahit.batch.totalQtyPcs > 0 && (
                        <span className="text-[10px] text-pink-700 font-bold">
                          @{formatRupiah(Math.round(((parseFloat(statusUpdateModalJahit.totalBiayaJahit) || 0) / statusUpdateModalJahit.batch.totalQtyPcs) * 100) / 100)}/pcs
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <span className="absolute left-2.5 top-2 text-xs font-bold text-slate-400">Rp</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={statusUpdateModalJahit.totalBiayaJahit}
                        onChange={e => setStatusUpdateModalJahit({ ...statusUpdateModalJahit, totalBiayaJahit: e.target.value })}
                        className="w-full text-xs font-bold pl-8 pr-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-slate-800"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Metode Pembayaran</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['TUNAI', 'TRANSFER', 'TEMPO_HUTANG'] as const).map(m => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          const defAkun = m === 'TEMPO_HUTANG' ? (mapping.hutangUsaha || '2101') : (m === 'TRANSFER' ? '1103' : (mapping.kasUtama || '1101'));
                          setStatusUpdateModalJahit({
                            ...statusUpdateModalJahit,
                            metodeBayar: m,
                            akunBayar: defAkun
                          });
                        }}
                        className={`py-1.5 px-2 text-xs font-bold rounded-lg border transition ${
                          statusUpdateModalJahit.metodeBayar === m
                            ? 'bg-pink-50 text-pink-700 border-pink-300 shadow-2xs'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {m === 'TUNAI' ? 'Tunai (Kas)' : m === 'TRANSFER' ? 'Transfer Bank' : 'Tempo (Hutang)'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {statusUpdateModalJahit.metodeBayar === 'TEMPO_HUTANG' ? 'Akun Hutang Usaha' : 'Akun Kas / Bank Pembayaran'}
                  </label>
                  <select
                    value={statusUpdateModalJahit.akunBayar}
                    onChange={e => setStatusUpdateModalJahit({ ...statusUpdateModalJahit, akunBayar: e.target.value })}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 font-mono text-[11px]"
                  >
                    {statusUpdateModalJahit.metodeBayar === 'TEMPO_HUTANG' ? (
                      <>
                        <option value="2101">2101 - Hutang Usaha Supplier / Penjahit</option>
                        <option value="2102">2102 - Hutang Gaji & Operasional</option>
                      </>
                    ) : (
                      <>
                        <option value="1101">1101 - Kas Utama Tunai</option>
                        <option value="1102">1102 - Kas Kecil Operasional</option>
                        <option value="1103">1103 - Bank BCA</option>
                      </>
                    )}
                  </select>
                </div>

                {/* Live Accounting Journal Preview */}
                <div className="bg-slate-900 text-slate-200 p-3 rounded-xl text-xs font-mono space-y-1 shadow-inner">
                  <div className="text-[10px] text-pink-400 font-sans font-bold uppercase tracking-wider mb-1">
                    Live Journal Preview (Otomatis):
                  </div>
                  <div className="flex justify-between items-center text-emerald-400">
                    <span>[D] {mapping.persediaanBDP || '1105.03'} - {getAccountName(mapping.persediaanBDP || '1105.03')}</span>
                    <span className="font-bold">{formatRupiah(parseFloat(statusUpdateModalJahit.totalBiayaJahit) || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center text-cyan-400">
                    <span>[K] {statusUpdateModalJahit.akunBayar} - {getAccountName(statusUpdateModalJahit.akunBayar)}</span>
                    <span className="font-bold">{formatRupiah(parseFloat(statusUpdateModalJahit.totalBiayaJahit) || 0)}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-800">
                    Ref: {statusUpdateModalJahit.batch.kodeBatch} ({statusUpdateModalJahit.batch.totalQtyPcs} Pcs - {statusUpdateModalJahit.batch.vendorJahit})
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Catatan Tambahan (opsional)</label>
              <textarea
                rows={2}
                placeholder="cth: Kualitas jahitan rapi, telah selesai diperiksa."
                value={statusUpdateModalJahit.catatan}
                onChange={e => setStatusUpdateModalJahit({ ...statusUpdateModalJahit, catatan: e.target.value })}
                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setStatusUpdateModalJahit({ ...statusUpdateModalJahit, isOpen: false, batch: null })}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmStatusUpdateJahit}
                className="px-6 py-2 text-xs font-bold text-white bg-pink-600 hover:bg-pink-700 rounded-xl shadow-md transition active:scale-95"
              >
                Konfirmasi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL UPDATE STATUS BATCH PRINT (KIRIM / PROSES / SELESAI) */}
      {/* ========================================================= */}
      {statusUpdateModal.isOpen && statusUpdateModal.batch && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-pink-100 text-pink-700 rounded-xl">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">
                  Ubah Status: {statusUpdateModal.batch.kodeBatch}
                </h4>
                <p className="text-xs text-slate-500">
                  Transisi status batch ke: <span className="font-bold text-pink-700">{statusUpdateModal.targetStatus}</span>
                </p>
              </div>
            </div>

            {statusUpdateModal.targetStatus === 'SELESAI' && (
              <>
                <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200 text-xs text-emerald-950 space-y-1.5">
                  <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Konfirmasi Penyelesaian Sablon/Print & Posting Jurnal</span>
                  </div>
                  <p className="text-[11px] text-emerald-700 leading-relaxed">
                    Pesanan dalam batch ini otomatis diperbarui ke status <strong>Print Selesai</strong> dan biaya print dikapitalisasi ke akun <strong>Persediaan Barang Dalam Proses (BDP)</strong>.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Tanggal Selesai</label>
                    <input
                      type="date"
                      value={statusUpdateModal.tanggalSelesai}
                      onChange={e => setStatusUpdateModal({ ...statusUpdateModal, tanggalSelesai: e.target.value })}
                      className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 font-medium"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-slate-700">Total Biaya Print (Rp)</label>
                      {statusUpdateModal.batch.totalQtyPcs > 0 && (
                        <span className="text-[10px] text-pink-700 font-bold">
                          @{formatRupiah(Math.round(((parseFloat(statusUpdateModal.totalBiayaPrint) || 0) / statusUpdateModal.batch.totalQtyPcs) * 100) / 100)}/pcs
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <span className="absolute left-2.5 top-2 text-xs font-bold text-slate-400">Rp</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={statusUpdateModal.totalBiayaPrint}
                        onChange={e => setStatusUpdateModal({ ...statusUpdateModal, totalBiayaPrint: e.target.value })}
                        className="w-full text-xs font-bold pl-8 pr-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-slate-800"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Metode Pembayaran</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['TUNAI', 'TRANSFER', 'TEMPO_HUTANG'] as const).map(m => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          const defAkun = m === 'TEMPO_HUTANG' ? (mapping.hutangUsaha || '2101') : (m === 'TRANSFER' ? '1103' : (mapping.kasUtama || '1101'));
                          setStatusUpdateModal({
                            ...statusUpdateModal,
                            metodeBayar: m,
                            akunBayar: defAkun
                          });
                        }}
                        className={`py-1.5 px-2 text-xs font-bold rounded-lg border transition ${
                          statusUpdateModal.metodeBayar === m
                            ? 'bg-pink-50 text-pink-700 border-pink-300 shadow-2xs'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {m === 'TUNAI' ? 'Tunai (Kas)' : m === 'TRANSFER' ? 'Transfer Bank' : 'Tempo (Hutang)'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {statusUpdateModal.metodeBayar === 'TEMPO_HUTANG' ? 'Akun Hutang Usaha' : 'Akun Kas / Bank Pembayaran'}
                  </label>
                  <select
                    value={statusUpdateModal.akunBayar}
                    onChange={e => setStatusUpdateModal({ ...statusUpdateModal, akunBayar: e.target.value })}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 font-mono text-[11px]"
                  >
                    {statusUpdateModal.metodeBayar === 'TEMPO_HUTANG' ? (
                      <>
                        <option value="2101">2101 - Hutang Usaha Supplier</option>
                        <option value="2102">2102 - Hutang Gaji & Operasional</option>
                      </>
                    ) : (
                      <>
                        <option value="1101">1101 - Kas Utama Tunai</option>
                        <option value="1102">1102 - Kas Kecil Operasional</option>
                        <option value="1103">1103 - Bank BCA</option>
                      </>
                    )}
                  </select>
                </div>

                {/* Live Accounting Journal Preview */}
                <div className="bg-slate-900 text-slate-200 p-3 rounded-xl text-xs font-mono space-y-1 shadow-inner">
                  <div className="text-[10px] text-pink-400 font-sans font-bold uppercase tracking-wider mb-1">
                    Live Journal Preview (Otomatis):
                  </div>
                  <div className="flex justify-between items-center text-emerald-400">
                    <span>[D] {mapping.persediaanBDP || '1105.03'} - {getAccountName(mapping.persediaanBDP || '1105.03')}</span>
                    <span className="font-bold">{formatRupiah(parseFloat(statusUpdateModal.totalBiayaPrint) || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center text-cyan-400">
                    <span>[K] {statusUpdateModal.akunBayar} - {getAccountName(statusUpdateModal.akunBayar)}</span>
                    <span className="font-bold">{formatRupiah(parseFloat(statusUpdateModal.totalBiayaPrint) || 0)}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-800">
                    Ref: {statusUpdateModal.batch.kodeBatch} ({statusUpdateModal.batch.totalQtyPcs} Pcs - {statusUpdateModal.batch.vendorPrint})
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Tambahan (opsional):</label>
              <input
                type="text"
                placeholder="cth: Hasil cetak bagus, diserahkan ke tim jahit."
                value={statusUpdateModal.catatan}
                onChange={e => setStatusUpdateModal({ ...statusUpdateModal, catatan: e.target.value })}
                className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStatusUpdateModal({ ...statusUpdateModal, isOpen: false, batch: null })}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmStatusUpdate}
                className="px-5 py-2 text-xs font-bold text-white bg-pink-600 hover:bg-pink-700 rounded-xl shadow-md"
              >
                Konfirmasi Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL CETAK SPK SABLON (SURAT PERINTAH KERJA MEJA PRINT) */}
      {/* ========================================================= */}
      {spkModalBatch && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-5 shadow-2xl relative my-auto border border-slate-200">
            {/* Modal Control Header */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-pink-600" />
                <h4 className="font-bold text-slate-800 text-sm">
                  Preview SPK & Surat Jalan Sablon: {spkModalBatch.kodeBatch}
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleExportBatchExcel(spkModalBatch)}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5"
                  title="Download Laporan Order Batch ini dalam format Excel produksi"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Export Excel Batch</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrintSpkDocument}
                  className="px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak (Print / PDF)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSpkModalBatch(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Document Sheet (A4 Styled) */}
            <div id="printable-batch-spk" className="bg-white p-4 sm:p-6 border border-slate-300 rounded-xl text-slate-800 text-[11px] leading-relaxed">
              {/* Kop Surat */}
              <div className="border-b-2 border-slate-800 pb-2 mb-3 flex justify-between items-start">
                <div>
                  <h1 className="text-base font-black tracking-wider uppercase m-0">
                    {company.namaPerusahaan || 'ATRA KONVEKSI & TAILOR'}
                  </h1>
                  <p className="text-[10px] text-slate-600 m-0">
                    {company.alamat || 'Sentra Produksi Konveksi & Sablon Terintegrasi'}
                  </p>
                  <p className="text-[10px] text-slate-600 m-0">
                    Telp: {company.noTelepon || '-'} | Email: {company.email || '-'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-block px-2.5 py-1 bg-slate-900 text-white font-black text-xs rounded uppercase tracking-wider">
                    SPK CETAK & SABLON
                  </span>
                  <p className="font-mono font-bold text-xs mt-1 text-slate-800 m-0">{spkModalBatch.kodeBatch}</p>
                </div>
              </div>

              {/* Batch Metadata Header */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-lg border border-slate-200 mb-3 text-[11px]">
                <div>
                  <table className="border-none w-full">
                    <tbody>
                      <tr>
                        <td className="border-none p-0.5 font-bold w-28 text-slate-500">Vendor / Meja:</td>
                        <td className="border-none p-0.5 font-bold text-slate-800">{spkModalBatch.vendorPrint} {spkModalBatch.kontakVendor ? `(${spkModalBatch.kontakVendor})` : ''}</td>
                      </tr>
                      <tr>
                        <td className="border-none p-0.5 font-bold text-slate-500">Metode Sablon:</td>
                        <td className="border-none p-0.5 text-slate-800">{spkModalBatch.metodePrint}</td>
                      </tr>
                      <tr>
                        <td className="border-none p-0.5 font-bold text-slate-500">Posisi Print:</td>
                        <td className="border-none p-0.5 text-slate-800">{spkModalBatch.posisiPrintUmum || '-'}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div>
                  <table className="border-none w-full">
                    <tbody>
                      <tr>
                        <td className="border-none p-0.5 font-bold w-28 text-slate-500">Tanggal Kirim:</td>
                        <td className="border-none p-0.5 text-slate-800">{spkModalBatch.tanggalKirim}</td>
                      </tr>
                      <tr>
                        <td className="border-none p-0.5 font-bold text-slate-500">Target Selesai:</td>
                        <td className="border-none p-0.5 font-bold text-rose-700">{spkModalBatch.estimasiSelesai}</td>
                      </tr>
                      <tr>
                        <td className="border-none p-0.5 font-bold text-slate-500">Total Potongan:</td>
                        <td className="border-none p-0.5 font-black text-slate-900">{spkModalBatch.totalQtyPcs} Pcs ({spkModalBatch.items.length} Order)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Tabel Rincian Order dalam Batch */}
              <table className="w-full text-left border-collapse border border-slate-400 text-[10.5px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-400">
                    <th className="p-1.5 border border-slate-400 text-center w-8">No</th>
                    <th className="p-1.5 border border-slate-400">Kode Order</th>
                    <th className="p-1.5 border border-slate-400 text-center w-20">Mockup Desain</th>
                    <th className="p-1.5 border border-slate-400">Pemesan</th>
                    <th className="p-1.5 border border-slate-400">Jenis Pakaian / Bahan</th>
                    <th className="p-1.5 border border-slate-400">Rincian Ukuran & Posisi</th>
                    <th className="p-1.5 border border-slate-400 text-center w-16">Qty (Pcs)</th>
                    <th className="p-1.5 border border-slate-400 text-center w-14">Paraf Cek</th>
                  </tr>
                </thead>
                <tbody>
                  {spkModalBatch.items.map((it, idx) => (
                    <tr key={it.kodeOrder}>
                      <td className="p-1.5 border border-slate-400 text-center">{idx + 1}</td>
                      <td className="p-1.5 border border-slate-400 font-mono font-bold text-slate-900">{it.kodeOrder}</td>
                      <td className="p-1.5 border border-slate-400 text-center">
                        {it.linkDesain ? (
                          <div className="flex flex-col items-center justify-center p-0.5">
                            <img
                              src={it.linkDesain}
                              alt="mockup"
                              className="w-12 h-12 object-contain rounded border border-slate-300 mx-auto bg-slate-50"
                            />
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[9px] italic">Tanpa Gambar</span>
                        )}
                      </td>
                      <td className="p-1.5 border border-slate-400 font-medium">{it.namaPemesan || '-'}</td>
                      <td className="p-1.5 border border-slate-400">{it.jenisPakaian} {it.kodeBahan ? `(${it.kodeBahan})` : ''}</td>
                      <td className="p-1.5 border border-slate-400">
                        <div className="font-mono">{it.sizeDetail || '-'}</div>
                        {it.posisiPrint && (
                          <div className="text-[9.5px] font-bold text-slate-700 mt-0.5">
                            Posisi: {it.posisiPrint}
                          </div>
                        )}
                        {it.catatanItem && (
                          <div className="text-[9px] text-slate-500 italic mt-0.5">
                            {it.catatanItem}
                          </div>
                        )}
                      </td>
                      <td className="p-1.5 border border-slate-400 text-center font-bold">{it.qtyPcs}</td>
                      <td className="p-1.5 border border-slate-400 text-center"></td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 font-bold border-t-2 border-slate-600">
                    <td colSpan={6} className="p-1.5 border border-slate-400 text-right uppercase tracking-wider">
                      TOTAL POTONGAN KAIN DALAM BATCH:
                    </td>
                    <td className="p-1.5 border border-slate-400 text-center font-black text-xs">
                      {spkModalBatch.totalQtyPcs} Pcs
                    </td>
                    <td className="p-1.5 border border-slate-400"></td>
                  </tr>
                </tbody>
              </table>

              {/* Catatan Teknis & Instruksi QC */}
              <div className="mt-3 p-2 bg-slate-50 border border-slate-300 rounded text-[10px]">
                <p className="font-bold text-slate-800 m-0">Instruksi & Catatan Khusus Pengerjaan:</p>
                <p className="text-slate-600 m-0 mt-0.5">
                  {spkModalBatch.catatanTeknis || '1. Periksa kembali kelengkapan jumlah potongan kain sebelum proses naik meja/mesin.\n2. Cacat / reject sablon wajib dilaporkan saat pengembalian.\n3. Harap menjaga kebersihan kain agar tidak terkena ceceran tinta.'}
                </p>
              </div>

              {/* Kolom Tanda Tangan */}
              <div className="grid grid-cols-3 gap-4 mt-6 text-center text-[10.5px]">
                <div>
                  <p className="font-semibold text-slate-600 mb-10">Yang Menyerahkan (Gudang/Produksi):</p>
                  <p className="font-bold border-t border-slate-400 pt-1 inline-block min-w-[120px]">
                    ( {currentUserName || 'Operator Produksi'} )
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-600 mb-10">Vendor / Penerima Sablon:</p>
                  <p className="font-bold border-t border-slate-400 pt-1 inline-block min-w-[120px]">
                    ( {spkModalBatch.vendorPrint} )
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-600 mb-10">Penerima Kembali (QC / Jahit):</p>
                  <p className="font-bold border-t border-slate-400 pt-1 inline-block min-w-[120px]">
                    ( .................................... )
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal: Preview Mockup Desain High-Res */}
      {viewImageModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-4 shadow-2xl space-y-3 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-pink-600" />
                <h4 className="font-bold text-slate-800 text-xs truncate max-w-xs">{viewImageModal.title}</h4>
              </div>
              <button
                type="button"
                onClick={() => setViewImageModal({ isOpen: false, title: '', imageUrl: '' })}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-hidden flex items-center justify-center bg-slate-100 rounded-xl p-2">
              <img src={viewImageModal.imageUrl} alt="preview" className="max-h-[60vh] max-w-full object-contain rounded" />
            </div>
            <div className="text-right pt-1">
              <button
                type="button"
                onClick={() => setViewImageModal({ isOpen: false, title: '', imageUrl: '' })}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Hapus Batch Print & Sablon"
        message={`Apakah Anda yakin ingin menghapus batch ${deleteModal.kodeBatch}? Pesanan yang tergabung akan dilepaskan dari batch dan status sablonnya akan di-reset.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModal({ isOpen: false, id: null, kodeBatch: null })}
      />

      {/* Delete Confirmation Modal (Jahit) */}
      <ConfirmModal
        isOpen={deleteModalJahit.isOpen}
        title="Hapus Batch Jahit"
        message={`Apakah Anda yakin ingin menghapus batch ${deleteModalJahit.kodeBatch}? Pesanan yang tergabung akan dilepaskan dari batch dan status jahitnya akan di-reset ke Print Selesai.`}
        onConfirm={handleConfirmDeleteJahit}
        onCancel={() => setDeleteModalJahit({ isOpen: false, id: null, kodeBatch: null })}
      />
    </div>
  );
};
