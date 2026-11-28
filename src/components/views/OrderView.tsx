import React, { useState, useEffect, useMemo } from 'react';
import {
  OrderItem,
  OrderSubItem,
  MarketplaceIncomingOrder,
  ParameterItem,
  PengadaanItem,
  CompanyProfile,
  CuttingStockOption,
  MockupItem
} from '../../types';
import {
  getOrderList,
  getParameterList,
  getPengadaanList,
  getAvailableCuttingStockList,
  simpanOrderBaru,
  editOrder,
  hapusOrder,
  hasPermission,
  createApprovalRequest,
  getCompanyProfile,
  updateStatusOrder,
  getChannelAccountInfo,
  getListAkun,
  getMarketplaceIncomingOrders,
  simpanMarketplaceIncomingOrder,
  hapusMarketplaceIncomingOrder,
  hapusSemuaDummyMarketplaceOrders,
  catatOrderDariMarketplace,
  tambahContohOrderMarketplaceBaru,
  importMarketplaceOrdersBatch,
  syncMarketplaceOrdersApi,
  getMarketplaceApiConfig,
  prosesKirimOrder,
  prosesBarangTerkirim,
  prosesPencairanEscrow,
  prosesReturOrder,
  prosesBatalOrder,
  getAccountMapping,
  getMockupList,
  simpanMockup
} from '../../services/store';
import {
  FileText,
  Plus,
  Edit2,
  Trash2,
  ArrowLeft,
  ExternalLink,
  Image as ImageIcon,
  Upload,
  CreditCard,
  CheckCircle2,
  Factory,
  Search,
  Eye,
  X,
  Printer,
  ClipboardList,
  Building2,
  Phone,
  MapPin,
  Mail,
  Download,
  User as UserIcon,
  RefreshCw,
  Calendar,
  ListFilter,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Loader2,
  ShoppingBag,
  Truck,
  Tag,
  Send,
  AlertTriangle,
  Layers,
  ArrowRight,
  ShoppingCart,
  Inbox,
  Clock,
  Sparkles,
  Package,
  CheckSquare,
  AlertCircle,
  Scissors,
  Coins,
  Landmark,
  CheckCheck,
  Palette,
  BookmarkPlus,
  UploadCloud,
  Key,
  FileSpreadsheet,
  Globe
} from 'lucide-react';
import { compressImage, saveOrderMockup, getOrderMockup } from '../../utils/imageStorage';
import { exportLaporanOrderExcel } from '../../utils/orderExcelExporter';
import { ConfirmModal } from '../ConfirmModal';
import { MarketplaceImportModal } from '../MarketplaceImportModal';
import { MarketplaceApiConfigModal } from '../MarketplaceApiConfigModal';

interface OrderViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onNavigateToPayment?: (kodeRef: string) => void;
  onNavigateToView?: (view: string) => void;
  currentUserRole?: string;
  currentUserName?: string;
}

export const OrderView: React.FC<OrderViewProps> = ({
  showToast,
  onNavigateToPayment,
  onNavigateToView,
  currentUserRole,
  currentUserName
}) => {
  // Navigation Modes: 'list' (Daftar & Status Order) | 'cek-marketplace' (Cek Order Masuk Marketplace) | 'pencairan-escrow' (Pencairan Saldo Escrow) | 'form' (Catat Order Baru)
  const [activeTopTab, setActiveTopTab] = useState<'list' | 'cek-marketplace' | 'pencairan-escrow' | 'form'>('list');

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [incomingOrders, setIncomingOrders] = useState<MarketplaceIncomingOrder[]>([]);
  const [parameters, setParameters] = useState<ParameterItem[]>([]);
  const [pengadaanList, setPengadaanList] = useState<PengadaanItem[]>([]);
  const [cuttingStockList, setCuttingStockList] = useState<CuttingStockOption[]>([]);
  const [company, setCompany] = useState<CompanyProfile>(getCompanyProfile());

  // Filter States for Order List
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [pageSize, setPageSize] = useState<'25' | '50' | '100' | 'all'>('25');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Filter for Marketplace Check
  const [marketplaceFilter, setMarketplaceFilter] = useState<string>('all');
  const [marketplaceSearch, setMarketplaceSearch] = useState<string>('');

  // Form States (Multi-Item Order)
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [kodeOrder, setKodeOrder] = useState<string>('');
  const [noPesananMarketplace, setNoPesananMarketplace] = useState<string>('');
  const [channelPenjualan, setChannelPenjualan] = useState<string>('Shopee');
  const [tanggalOrder, setTanggalOrder] = useState<string>(new Date().toISOString().slice(0, 10));
  const [statusOrder, setStatusOrder] = useState<string>('Order');
  const [namaPemesan, setNamaPemesan] = useState<string>('');
  const [noTelepon, setNoTelepon] = useState<string>('');
  const [alamatPemesan, setAlamatPemesan] = useState<string>('');
  const [kurirPengiriman, setKurirPengiriman] = useState<string>('J&T Express (Cashless)');
  const [noResi, setNoResi] = useState<string>('');
  const [catatanPembeli, setCatatanPembeli] = useState<string>('');
  const [keterangan, setKeterangan] = useState<string>('');
  const [isSampleOrder, setIsSampleOrder] = useState<boolean>(false);

  // Multi-Item List in Form
  const [orderSubItems, setOrderSubItems] = useState<OrderSubItem[]>([
    {
      id: 'ITEM-1',
      namaItem: '',
      jenisPakaian: 'Kaos',
      kodeBahan: '',
      namaBahan: '',
      warna: '',
      size: '',
      qty: '' as any,
      hargaSatuan: '' as any,
      subtotal: 0,
      linkDesain: '',
      posisiPrint: '',
      catatanItem: ''
    }
  ]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isCompressingItemIdx, setIsCompressingItemIdx] = useState<number | null>(null);
  const [mockupCache, setMockupCache] = useState<Record<string, string>>({});

  // Modals
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; kodeOrder: string | null }>({
    isOpen: false,
    kodeOrder: null
  });
  const [deleteIncomingModal, setDeleteIncomingModal] = useState<{
    isOpen: boolean;
    id: string;
    noPesanan: string;
  }>({
    isOpen: false,
    id: '',
    noPesanan: ''
  });
  const [clearDummyMarketplaceModalOpen, setClearDummyMarketplaceModalOpen] = useState<boolean>(false);
  const [viewImageModal, setViewImageModal] = useState<{ isOpen: boolean; title: string; imageUrl: string }>({
    isOpen: false,
    title: '',
    imageUrl: ''
  });
  const [detailOrderModal, setDetailOrderModal] = useState<OrderItem | null>(null);
  const [spkModalItem, setSpkModalItem] = useState<OrderItem | null>(null);

  // Mockup Picker Modal State (Galeri Mockup untuk Input Order)
  const [mockupPickerModal, setMockupPickerModal] = useState<{
    isOpen: boolean;
    targetSubItemIdx: number | null;
  }>({
    isOpen: false,
    targetSubItemIdx: null
  });
  const [mockupList, setMockupList] = useState<MockupItem[]>([]);
  const [pickerSearch, setPickerSearch] = useState<string>('');
  const [pickerCategory, setPickerCategory] = useState<string>('all');

  // Filtered mockups for picker modal
  const filteredPickerMockups = useMemo(() => {
    return mockupList.filter(m => {
      const matchCat =
        pickerCategory === 'all' ||
        (m.kategori || '').toLowerCase() === pickerCategory.toLowerCase();
      const q = pickerSearch.toLowerCase().trim();
      const matchQ =
        !q ||
        m.nama.toLowerCase().includes(q) ||
        (m.deskripsi || '').toLowerCase().includes(q) ||
        (m.posisiPrint || '').toLowerCase().includes(q) ||
        (m.tags && m.tags.some(t => t.toLowerCase().includes(q)));
      return matchCat && matchQ;
    });
  }, [mockupList, pickerCategory, pickerSearch]);

  // Status Change Modal (Pure Status Tracking - Tanpa Perlakuan Akuntansi)
  const [statusModal, setStatusModal] = useState<{
    isOpen: boolean;
    order: OrderItem | null;
    targetStatus: string;
    noResi: string;
    catatan: string;
    tglProses: string;
  }>({
    isOpen: false,
    order: null,
    targetStatus: '',
    noResi: '',
    catatan: '',
    tglProses: new Date().toISOString().slice(0, 10)
  });

  // Batch Selection for 'Jahit Selesai' Shipping
  const [selectedOrderCodes, setSelectedOrderCodes] = useState<string[]>([]);

  // Modal Proses Kirim (Single & Batch)
  const [kirimModal, setKirimModal] = useState<{
    isOpen: boolean;
    orders: OrderItem[];
    kurir: string;
    noResi: string;
    biayaKirim: number | '';
    metodeOngkir: 'dibayar_konveksi' | 'dibayar_pelanggan' | 'cod';
    akunBayarOngkir: string;
    tglKirim: string;
    catatan: string;
    submitting?: boolean;
  }>({
    isOpen: false,
    orders: [],
    kurir: 'J&T Express',
    noResi: '',
    biayaKirim: '',
    metodeOngkir: 'dibayar_pelanggan',
    akunBayarOngkir: '1101',
    tglKirim: new Date().toISOString().slice(0, 10),
    catatan: '',
    submitting: false
  });

  // Modal Penyelesaian Kirim (Barang Terkirim, Retur, Batal)
  const [penyelesaianModal, setPenyelesaianModal] = useState<{
    isOpen: boolean;
    order: OrderItem | null;
    tipe: 'TERKIRIM' | 'RETUR' | 'BATAL';
    tgl: string;
    alasan: string;
    buatOrderUlang: boolean;
    perlakuanDP: 'HANGUS' | 'REFUND';
    akunPengembalianDP: string;
    submitting?: boolean;
  }>({
    isOpen: false,
    order: null,
    tipe: 'TERKIRIM',
    tgl: new Date().toISOString().slice(0, 10),
    alasan: '',
    buatOrderUlang: true,
    perlakuanDP: 'HANGUS',
    akunPengembalianDP: '1101',
    submitting: false
  });

  // Modal Pencairan Saldo Escrow Marketplace (Poin 1.e)
  const [pencairanModal, setPencairanModal] = useState<{
    isOpen: boolean;
    orders: OrderItem[];
    tglPencairan: string;
    akunKasBank: string;
    biayaAdminTotal: number | string;
    noReferensi: string;
    catatan: string;
    submitting?: boolean;
  }>({
    isOpen: false,
    orders: [],
    tglPencairan: new Date().toISOString().slice(0, 10),
    akunKasBank: '1103', // Default Bank BCA
    biayaAdminTotal: '',
    noReferensi: '',
    catatan: '',
    submitting: false
  });

  // State untuk Tab Pencairan Escrow
  const [selectedEscrowCodes, setSelectedEscrowCodes] = useState<string[]>([]);
  const [escrowMarketplaceFilter, setEscrowMarketplaceFilter] = useState<string>('all');
  const [escrowSearchQuery, setEscrowSearchQuery] = useState<string>('');

  // Modals untuk Import Excel & API Marketplace
  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);
  const [isApiConfigModalOpen, setIsApiConfigModalOpen] = useState<boolean>(false);
  const [isSyncingApi, setIsSyncingApi] = useState<boolean>(false);

  const loadAllData = () => {
    setOrders(getOrderList());
    setIncomingOrders(getMarketplaceIncomingOrders());
    setParameters(getParameterList());
    setPengadaanList(getPengadaanList());
    setCuttingStockList(getAvailableCuttingStockList(isEdit ? kodeOrder : undefined));
    setCompany(getCompanyProfile());
    setMockupList(getMockupList());
  };

  useEffect(() => {
    loadAllData();
    const handleUpdate = () => loadAllData();
    window.addEventListener('store_updated', handleUpdate);
    return () => window.removeEventListener('store_updated', handleUpdate);
  }, []);

  // Auto-set kurir ke "Ambil Sendiri" saat channel berubah ke Onsite
  useEffect(() => {
    if (channelPenjualan === 'Onsite / Toko' && !isEdit) {
      setKurirPengiriman('Ambil Sendiri');
    }
  }, [channelPenjualan, isEdit]);

  // Hydrate selected mockup if redirected from Mockup Gallery view
  useEffect(() => {
    try {
      const savedMockupJson = localStorage.getItem('atra_selected_mockup_for_order');
      if (savedMockupJson) {
        const item: MockupItem = JSON.parse(savedMockupJson);
        localStorage.removeItem('atra_selected_mockup_for_order');

        setIsEdit(false);
        setKodeOrder('');
        const randomOrderNum = `${new Date().toISOString().slice(0, 10).replace(/-/g, '')}SHP${Math.floor(1000 + Math.random() * 9000)}`;
        setNoPesananMarketplace(randomOrderNum);
        setChannelPenjualan('Shopee');
        setTanggalOrder(new Date().toISOString().slice(0, 10));
        setStatusOrder('Order');
        setNamaPemesan('');
        setNoTelepon('');
        setAlamatPemesan('');
        setKurirPengiriman('J&T Express (Cashless)');
        setNoResi('');
        setCatatanPembeli('');
        setKeterangan(`Mockup: ${item.nama}`);

        const defaultCutting = cuttingStockList.find(c => (c.jenisPakaian || '').toLowerCase() === (item.kategori || 'kaos').toLowerCase() && Number(c.totalSisaPcs) > 0) || cuttingStockList.find(c => Number(c.totalSisaPcs) > 0);
        const defaultSizes = defaultCutting ? Object.keys(defaultCutting.sizes || {}).filter(s => (defaultCutting.sizes[s] || 0) > 0) : [];

        setOrderSubItems([
          {
            id: 'ITEM-1',
            namaItem: item.nama ? `${item.kategori || 'Kaos'} Custom - ${item.nama}` : 'Kaos Custom Sablon',
            jenisPakaian: item.kategori || 'Kaos',
            kodeBahan: defaultCutting ? (defaultCutting.kodeCutting || defaultCutting.id) : '',
            namaBahan: defaultCutting?.jenisBahan || 'Cotton Combed 30s',
            warna: '',
            size: defaultSizes[0] || '',
            qty: '' as any,
            hargaSatuan: '' as any,
            subtotal: 0,
            estimasiHppPerUnit: defaultCutting ? Math.round(defaultCutting.unitCost) : 0,
            linkDesain: item.imageUrl,
            posisiPrint: item.posisiPrint || '',
            catatanItem: item.deskripsi ? `Mockup: ${item.nama} (${item.deskripsi})` : `Mockup: ${item.nama}`
          }
        ]);
        setActiveTopTab('form');
        showToast(`Mockup "${item.nama}" berhasil diterapkan pada pesanan baru!`, 'success');
      }
    } catch (e) {
      console.warn('Error reading atra_selected_mockup_for_order:', e);
    }
  }, [cuttingStockList]);

  // Hydrate missing mockups from IndexedDB
  useEffect(() => {
    orders.forEach(o => {
      if (o.Kode_Order && !o.Link_Desain) {
        getOrderMockup(o.Kode_Order).then(cached => {
          if (cached) {
            setMockupCache(prev => ({ ...prev, [o.Kode_Order]: cached }));
          }
        });
      }
    });
  }, [orders]);

  const jenisPakaianOpts = parameters.filter(p => p.Kategori_Parameter === 'Jenis Pakaian');
  const jenisBahanOpts = parameters.filter(p => p.Kategori_Parameter === 'Jenis Bahan');
  const sizeOpts = parameters.filter(p => p.Kategori_Parameter === 'Size');

  // Helper pencocokan fleksibel jenis pakaian terhadap cutting
  const isCuttingMatchingJenis = (c: CuttingStockOption, targetJenis: string): boolean => {
    const cJp = (c.jenisPakaian || '').toLowerCase().trim();
    const tJp = (targetJenis || '').toLowerCase().trim();
    const jb = (c.jenisBahan || '').toLowerCase().trim();
    const kd = (c.kodeCutting || c.id || '').toLowerCase().trim();

    if (!tJp) return true;

    // 1. Kategori SWEATER
    if (tJp === 'sweater' || tJp === 'swtr') {
      return cJp === 'sweater' || jb.includes('sweater') || jb.includes('swtr') || kd.includes('swtr');
    }

    // 2. Kategori JAKET (PASTIKAN TIDAK MENAMPILKAN SWEATER)
    if (tJp === 'jaket') {
      if (cJp === 'sweater' || jb.includes('sweater') || jb.includes('swtr') || kd.includes('swtr')) {
        return false;
      }
      return cJp === 'jaket' || cJp.includes('jaket') || cJp.includes('hoodie') || jb.includes('fleece') || jb.includes('terry') || jb.includes('jaket') || jb.includes('hoodie') || kd.includes('jaket');
    }

    // 3. Kategori KAOS (PASTIKAN TIDAK MENAMPILKAN SWEATER / JAKET)
    if (tJp === 'kaos') {
      if (cJp === 'sweater' || cJp === 'jaket' || jb.includes('sweater') || jb.includes('swtr') || jb.includes('fleece') || jb.includes('terry') || jb.includes('jaket') || kd.includes('swtr') || kd.includes('jaket')) {
        return false;
      }
      return cJp === 'kaos' || cJp.includes('t-shirt') || cJp.includes('tshirt') || jb.includes('combed') || jb.includes('carded') || jb.includes('kaos') || kd.includes('kaos');
    }

    // 4. Kategori KEMEJA
    if (tJp === 'kemeja') {
      return cJp === 'kemeja' || jb.includes('drill') || jb.includes('kemeja') || jb.includes('oxford') || kd.includes('kemeja');
    }

    // 5. Kategori POLO
    if (tJp === 'polo') {
      return cJp === 'polo' || cJp.includes('polo') || cJp.includes('wangki') || jb.includes('lacoste') || jb.includes('pique') || jb.includes('polo') || kd.includes('polo');
    }

    return cJp === tJp || jb === tJp;
  };

  // Auto-sinkronkan sub-item awal saat cutting stock berhasil dimuat
  useEffect(() => {
    if (cuttingStockList.length > 0 && orderSubItems.length === 1 && (!orderSubItems[0].kodeBahan || orderSubItems[0].kodeBahan === 'Cotton Combed 30s')) {
      const defaultCut = cuttingStockList.find(c => isCuttingMatchingJenis(c, 'kaos') && Number(c.totalSisaPcs) > 0) || cuttingStockList.find(c => Number(c.totalSisaPcs) > 0);
      if (defaultCut) {
        const availableSizes = Object.entries(defaultCut.sizes || {}).filter(([_, q]) => Number(q) > 0).map(([sz]) => sz);
        setOrderSubItems([{
          id: 'ITEM-1',
          namaItem: `${defaultCut.jenisPakaian || 'Kaos'} ${defaultCut.jenisBahan}`,
          jenisPakaian: defaultCut.jenisPakaian || 'Kaos',
          kodeBahan: defaultCut.kodeCutting || defaultCut.id,
          namaBahan: defaultCut.jenisBahan,
          warna: '',
          size: availableSizes[0] || '',
          qty: '' as any,
          hargaSatuan: '' as any,
          subtotal: 0,
          estimasiHppPerUnit: Math.round(defaultCut.unitCost),
          linkDesain: '',
          posisiPrint: '',
          catatanItem: ''
        }]);
      }
    }
  }, [cuttingStockList]);

  // Handler saat Jenis Pakaian berubah pada suatu sub-item:
  const handleJenisPakaianChange = (idx: number, newJenis: string) => {
    setOrderSubItems(prev => {
      const copy = [...prev];
      const item = { ...copy[idx], jenisPakaian: newJenis };

      // Cari stok Hasil Cutting yang sesuai dengan newJenis DAN stok > 0
      const matchCuttings = cuttingStockList.filter(c =>
        isCuttingMatchingJenis(c, newJenis) && Number(c.totalSisaPcs) > 0
      );

      if (matchCuttings.length > 0) {
        const bestCutting = matchCuttings[0];
        item.kodeBahan = bestCutting.kodeCutting || bestCutting.id;
        item.namaBahan = bestCutting.jenisBahan;
        item.estimasiHppPerUnit = Math.round(bestCutting.unitCost);

        // Pilih otomatis size yang memiliki sisa stok (> 0)
        const availableSizes = Object.entries(bestCutting.sizes || {})
          .filter(([_, q]) => Number(q) > 0)
          .map(([sz]) => sz);
        const curSzUpper = (item.size || '').toUpperCase().trim();
        if (curSzUpper && (bestCutting.sizes[curSzUpper] || 0) > 0) {
          item.size = curSzUpper;
        } else if (availableSizes.length > 0) {
          item.size = availableSizes[0];
        } else {
          item.size = '';
        }
      } else {
        // HANYA memunculkan hasil cutting (tidak memunculkan bahan mentah pengadaan)
        item.kodeBahan = '';
        item.namaBahan = '';
        item.estimasiHppPerUnit = 0;
        item.size = '';
      }

      copy[idx] = item;
      return copy;
    });
  };

  // Handler saat memilih Hasil Cutting untuk suatu sub-item:
  const handleSelectCuttingBahan = (idx: number, selectedKode: string) => {
    setOrderSubItems(prev => {
      const copy = [...prev];
      const item = { ...copy[idx] };
      const chosen = cuttingStockList.find(c => 
        (c.kodeCutting && c.kodeCutting === selectedKode) || 
        (c.id && c.id === selectedKode) ||
        (c.kodeCutting || c.id) === selectedKode ||
        (c.kodeBahan && c.kodeBahan === selectedKode)
      );

      if (chosen) {
        item.kodeBahan = chosen.kodeCutting || chosen.id;
        item.namaBahan = chosen.jenisBahan;
        item.estimasiHppPerUnit = Math.round(chosen.unitCost);
        if (chosen.jenisPakaian) {
          item.jenisPakaian = chosen.jenisPakaian;
        }

        // Sesuaikan pilihan size HANYA ke size yang memiliki sisa stok (> 0)
        const availableSizes = Object.entries(chosen.sizes || {})
          .filter(([_, q]) => Number(q) > 0)
          .map(([sz]) => sz);

        const curSzUpper = (item.size || '').toUpperCase().trim();
        const curStock = chosen.sizes ? (chosen.sizes[curSzUpper] || 0) : 0;

        if (availableSizes.length > 0) {
          if (!curSzUpper || curStock <= 0) {
            item.size = availableSizes[0];
          } else {
            item.size = curSzUpper;
          }
        } else {
          item.size = curSzUpper || '';
        }
      } else {
        item.kodeBahan = selectedKode;
      }

      copy[idx] = item;
      return copy;
    });
  };

  // Multi-Item Form Handlers
  const handleAddSubItem = () => {
    const nextIdx = orderSubItems.length + 1;
    const defaultCutting = cuttingStockList.find(c => isCuttingMatchingJenis(c, 'kaos') && Number(c.totalSisaPcs) > 0) || cuttingStockList.find(c => Number(c.totalSisaPcs) > 0);
    const defaultSizes = defaultCutting ? Object.keys(defaultCutting.sizes || {}).filter(s => (defaultCutting.sizes[s] || 0) > 0) : [];

    const newItem: OrderSubItem = {
      id: `ITEM-${nextIdx}`,
      namaItem: defaultCutting ? `Item ${nextIdx} (${defaultCutting?.jenisPakaian || 'Kaos'})` : `Item ${nextIdx}`,
      jenisPakaian: defaultCutting?.jenisPakaian || 'Kaos',
      kodeBahan: defaultCutting ? (defaultCutting.kodeCutting || defaultCutting.id) : '',
      namaBahan: defaultCutting?.jenisBahan || '',
      warna: '',
      size: defaultSizes[0] || '',
      qty: '' as any,
      hargaSatuan: '' as any,
      subtotal: 0,
      estimasiHppPerUnit: defaultCutting ? Math.round(defaultCutting.unitCost) : 0,
      linkDesain: '',
      posisiPrint: '',
      catatanItem: ''
    };
    setOrderSubItems(prev => [...prev, newItem]);
  };

  const handleRemoveSubItem = (idx: number) => {
    if (orderSubItems.length <= 1) {
      showToast('Minimal harus ada 1 item dalam pesanan.', 'error');
      return;
    }
    setOrderSubItems(prev => prev.filter((_, i) => i !== idx));
  };

  const handleUpdateSubItem = (idx: number, field: keyof OrderSubItem, val: any) => {
    setOrderSubItems(prev => {
      const copy = [...prev];
      const item = { ...copy[idx], [field]: val };

      if (field === 'qty' || field === 'hargaSatuan') {
        const qVal = field === 'qty' ? val : item.qty;
        const hVal = field === 'hargaSatuan' ? val : item.hargaSatuan;

        const q = qVal === '' || qVal === undefined || isNaN(Number(qVal)) ? 0 : parseInt(String(qVal), 10);
        const h = hVal === '' || hVal === undefined || isNaN(Number(hVal)) ? 0 : parseFloat(String(hVal));

        item.subtotal = q * h;
        if (field === 'qty') item.qty = val === '' ? ('' as any) : q;
        if (field === 'hargaSatuan') item.hargaSatuan = val === '' ? ('' as any) : h;
      }

      copy[idx] = item;
      return copy;
    });
  };

  // Image upload specifically for a sub-item
  const handleItemImageUpload = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('File harus berupa format gambar (JPG, PNG, WebP).', 'error');
      return;
    }

    try {
      setIsCompressingItemIdx(idx);
      const compressed = await compressImage(file, 800, 0.75);
      handleUpdateSubItem(idx, 'linkDesain', compressed);
      showToast(`Gambar desain untuk Item #${idx + 1} berhasil dilampirkan.`, 'success');
    } catch (err) {
      console.error('Error compressing item image:', err);
      showToast('Gagal memproses gambar item.', 'error');
    } finally {
      setIsCompressingItemIdx(null);
      e.target.value = '';
    }
  };

  // Handler memilih mockup dari galeri untuk sub-item
  const handleSelectMockupForSubItem = (mockup: MockupItem) => {
    if (mockupPickerModal.targetSubItemIdx === null) return;
    const idx = mockupPickerModal.targetSubItemIdx;
    setOrderSubItems(prev => {
      const copy = [...prev];
      if (!copy[idx]) return prev;
      copy[idx] = {
        ...copy[idx],
        linkDesain: mockup.imageUrl,
        posisiPrint: mockup.posisiPrint || copy[idx].posisiPrint || 'Dada Depan A4'
      };
      return copy;
    });
    showToast(`Mockup "${mockup.nama}" berhasil dipilih untuk Item #${idx + 1}!`, 'success');
    setMockupPickerModal({ isOpen: false, targetSubItemIdx: null });
  };

  // Handler simpan gambar yang diupload ke Galeri Mockup
  const handleQuickSaveToMockupGallery = (item: OrderSubItem, idx: number) => {
    if (!item.linkDesain) return;
    const namaDefault = item.namaItem || `Desain Item #${idx + 1}`;
    const res = simpanMockup({
      nama: namaDefault,
      kategori: item.jenisPakaian || 'Kaos',
      posisiPrint: item.posisiPrint || 'Dada Depan A4',
      imageUrl: item.linkDesain,
      deskripsi: `Disimpan dari form order (${item.namaBahan || item.kodeBahan || ''})`
    });
    if (res.status === 'success') {
      showToast(`Gambar berhasil disimpan ke Galeri Mockup sebagai "${namaDefault}"!`, 'success');
      setMockupList(getMockupList());
    } else {
      showToast(res.message, 'error');
    }
  };

  // Live Summary of Sub-items in Form
  const formTotalQty = useMemo(() => {
    return orderSubItems.reduce((acc, it) => acc + (Number(it.qty) || 0), 0);
  }, [orderSubItems]);

  const formTotalPrice = useMemo(() => {
    return orderSubItems.reduce((acc, it) => acc + (Number(it.subtotal) || 0), 0);
  }, [orderSubItems]);

  // Open Form for Create
  const handleOpenCreateForm = () => {
    setIsEdit(false);
    setKodeOrder('');
    const freshCuttings = getAvailableCuttingStockList();
    setCuttingStockList(freshCuttings);
    const randomOrderNum = `${new Date().toISOString().slice(0, 10).replace(/-/g, '')}SHP${Math.floor(1000 + Math.random() * 9000)}`;
    setNoPesananMarketplace(randomOrderNum);
    setChannelPenjualan('Shopee');
    setTanggalOrder(new Date().toISOString().slice(0, 10));
    setStatusOrder('Order');
    setNamaPemesan('');
    setNoTelepon('');
    setAlamatPemesan('');
    setKurirPengiriman('J&T Express (Cashless)');
    setNoResi('');
    setCatatanPembeli('');
    setKeterangan('');
    setIsSampleOrder(false);

    // Pre-fill initial item with first available cutting for Kaos with stock > 0
    const defaultCutting = freshCuttings.find(c => isCuttingMatchingJenis(c, 'kaos') && Number(c.totalSisaPcs) > 0) || freshCuttings.find(c => Number(c.totalSisaPcs) > 0);
    const defaultSizes = defaultCutting ? Object.keys(defaultCutting.sizes || {}).filter(s => (defaultCutting.sizes[s] || 0) > 0) : [];

    setOrderSubItems([
      {
        id: 'ITEM-1',
        namaItem: defaultCutting ? `${defaultCutting.jenisPakaian || 'Kaos'} Custom` : 'Kaos Custom',
        jenisPakaian: defaultCutting?.jenisPakaian || 'Kaos',
        kodeBahan: defaultCutting ? (defaultCutting.kodeCutting || defaultCutting.id) : '',
        namaBahan: defaultCutting?.jenisBahan || '',
        warna: '',
        size: defaultSizes[0] || '',
        qty: '' as any,
        hargaSatuan: '' as any,
        subtotal: 0,
        estimasiHppPerUnit: defaultCutting ? Math.round(defaultCutting.unitCost) : 0,
        linkDesain: '',
        posisiPrint: '',
        catatanItem: ''
      }
    ]);
    setActiveTopTab('form');
  };

  // Open Form for Edit
  const handleOpenEdit = (order: OrderItem) => {
    setIsEdit(true);
    setKodeOrder(order.Kode_Order);
    setCuttingStockList(getAvailableCuttingStockList(order.Kode_Order));
    setNoPesananMarketplace(order.No_Pesanan_Marketplace || order.Kode_Order);
    setChannelPenjualan(order.Channel_Penjualan || order.Kategori_Pemesan || 'Shopee');
    setTanggalOrder(order.Tanggal);
    setStatusOrder(order.Status || 'Order');
    setNamaPemesan(order.Nama_Pemesan || '');
    setNoTelepon(order.No_Telepon || '');
    setAlamatPemesan(order.Alamat_Pemesan || '');
    setKurirPengiriman(order.Kurir_Pengiriman || 'J&T Express');
    setNoResi(order.No_Resi || '');
    setCatatanPembeli(order.Catatan_Pembeli || '');
    setKeterangan(order.Keterangan || '');
    setIsSampleOrder(order.Is_Sample_Order || false);

    if (order.items && order.items.length > 0) {
      setOrderSubItems(order.items);
    } else {
      // Fallback single item from legacy fields
      setOrderSubItems([
        {
          id: 'ITEM-1',
          namaItem: order.Jenis_Pakaian,
          jenisPakaian: order.Jenis_Pakaian,
          kodeBahan: order.Kode_Bahan,
          warna: 'Standar',
          size: order.Size || 'L',
          qty: order.Jumlah_Order || 1,
          hargaSatuan: order.Jumlah_Order > 0 ? Math.round((order.Harga_Jual || 0) / order.Jumlah_Order) : order.Harga_Jual,
          subtotal: order.Harga_Jual || 0,
          linkDesain: order.Link_Desain || '',
          posisiPrint: 'Dada Depan',
          catatanItem: order.Keterangan || ''
        }
      ]);
    }

    setActiveTopTab('form');
  };

  // Save Order (Single or Multi-item)
  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!namaPemesan.trim()) {
      showToast('Nama pemesan / pembeli harus diisi.', 'error');
      return;
    }

    if (orderSubItems.length === 0) {
      showToast('Harap masukkan minimal 1 item pesanan.', 'error');
      return;
    }

    const invalidItem = orderSubItems.find(it => !it.namaItem.trim() || Number(it.qty) <= 0);
    if (invalidItem) {
      showToast('Setiap item pesanan harus memiliki nama item dan Qty minimal 1 pcs.', 'error');
      return;
    }

    const cleanSubItems = orderSubItems.map(it => ({
      ...it,
      qty: parseInt(String(it.qty)) || 0,
      hargaSatuan: parseFloat(String(it.hargaSatuan)) || 0,
      subtotal: (parseInt(String(it.qty)) || 0) * (parseFloat(String(it.hargaSatuan)) || 0)
    }));

    setIsLoading(true);

    if (!isEdit) {
      // Create New Order (Tanpa Perlakuan Akuntansi)
      const res = await simpanOrderBaru({
        namaPemesan: namaPemesan.trim(),
        noTelepon: noTelepon.trim(),
        alamatPemesan: alamatPemesan.trim(),
        kategoriPemesan: isSampleOrder ? 'Sample' : channelPenjualan,
        channelPenjualan: isSampleOrder ? 'WhatsApp / Offline' : channelPenjualan,
        noPesananMarketplace: noPesananMarketplace.trim(),
        kurirPengiriman: kurirPengiriman.trim(),
        noResi: noResi.trim(),
        catatanPembeli: catatanPembeli.trim(),
        keterangan: keterangan.trim(),
        items: cleanSubItems,
        status: statusOrder,
        isSampleOrder
      });

      setIsLoading(false);
      if (res.status === 'success') {
        showToast(res.message, 'success');
        loadAllData();
        setActiveTopTab('list');
      } else {
        showToast(res.message, 'error');
      }
    } else {
      // Edit Order
      const res = editOrder({
        kodeOrder,
        namaPemesan: namaPemesan.trim(),
        noTelepon: noTelepon.trim(),
        alamatPemesan: alamatPemesan.trim(),
        kategoriPemesan: isSampleOrder ? 'Sample' : channelPenjualan,
        channelPenjualan: isSampleOrder ? 'WhatsApp / Offline' : channelPenjualan,
        noPesananMarketplace: noPesananMarketplace.trim(),
        kurirPengiriman: kurirPengiriman.trim(),
        noResi: noResi.trim(),
        catatanPembeli: catatanPembeli.trim(),
        keterangan: keterangan.trim(),
        items: cleanSubItems,
        jenisPakaian: cleanSubItems[0]?.jenisPakaian || 'Kaos',
        kodeBahan: cleanSubItems[0]?.kodeBahan || 'Cotton Combed 30s',
        jmlOrder: formTotalQty,
        hargaJual: formTotalPrice,
        estimasiNilaiBahan: 0,
        status: statusOrder,
        isSampleOrder
      } as any);

      setIsLoading(false);
      if (res.status === 'success') {
        showToast(res.message, 'success');
        loadAllData();
        setActiveTopTab('list');
      } else {
        showToast(res.message, 'error');
      }
    }
  };

  // Record from Marketplace Check View
  const handleCatatMarketplaceOrder = async (incomingId: string) => {
    setIsLoading(true);
    const res = await catatOrderDariMarketplace(incomingId);
    setIsLoading(false);

    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadAllData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleConfirmDeleteIncoming = () => {
    if (!deleteIncomingModal.id) return;
    const res = hapusMarketplaceIncomingOrder(deleteIncomingModal.id);
    setDeleteIncomingModal({ isOpen: false, id: '', noPesanan: '' });
    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadAllData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleConfirmClearDummyMarketplace = () => {
    const res = hapusSemuaDummyMarketplaceOrders();
    setClearDummyMarketplaceModalOpen(false);
    showToast(res.message, 'success');
    loadAllData();
  };

  // Generate Sample Incoming Order
  const handleSimulasiIncoming = (channelName?: string) => {
    const created = tambahContohOrderMarketplaceBaru(channelName);
    showToast(`Pesanan masuk baru disimulasikan dari ${created.channel} (${created.noPesananMarketplace})!`, 'info');
    loadAllData();
  };

  // Sync Live Orders from Marketplace API
  const handleSyncApi = async (targetChannel?: string) => {
    setIsSyncingApi(true);
    try {
      const res = await syncMarketplaceOrdersApi(targetChannel);
      if (res.status === 'success') {
        showToast(res.message, 'success');
        loadAllData();
      } else {
        showToast(res.message, 'error');
      }
    } catch (err: any) {
      showToast(`Gagal sinkronisasi API: ${err?.message || 'Error'}`, 'error');
    } finally {
      setIsSyncingApi(false);
    }
  };

  // Quick Operational Status Change (Tanpa Perlakuan Akuntansi)
  const handleQuickStatusChange = (order: OrderItem, newStatus: string) => {
    const res = updateStatusOrder(order.Kode_Order, newStatus, {
      tanpaJurnal: true // Explicitly skips accounting treatment
    });

    if (res.status === 'success') {
      showToast(`Status order ${order.Kode_Order} diubah ke: ${newStatus}`, 'success');
      loadAllData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Kas & Bank Accounts for Shipping or DP Refund
  const kasBankAkunList = useMemo(() => {
    try {
      const list = getListAkun();
      return list.filter(
        a =>
          a.headerDetail === 'Detail' &&
          (a.kode.startsWith('1101') ||
            a.kode.startsWith('1102') ||
            a.kode.startsWith('1103') ||
            a.nama.toLowerCase().includes('kas') ||
            a.nama.toLowerCase().includes('bank'))
      );
    } catch (e) {
      return [];
    }
  }, []);

  // Handle Submit Proses Kirim (Single & Batch)
  const handleKirimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kirimModal.orders || kirimModal.orders.length === 0) {
      showToast('Pilih minimal 1 pesanan untuk diproses kirim.', 'error');
      return;
    }
    if (!kirimModal.kurir.trim()) {
      showToast('Nama kurir / ekspedisi pengiriman wajib diisi.', 'error');
      return;
    }

    setKirimModal(prev => ({ ...prev, submitting: true }));
    try {
      const res = await prosesKirimOrder({
        kodeOrders: kirimModal.orders.map(o => o.Kode_Order),
        kurir: kirimModal.kurir,
        noResi: kirimModal.noResi,
        biayaKirim: kirimModal.biayaKirim === '' ? 0 : Number(kirimModal.biayaKirim),
        metodeOngkir: kirimModal.metodeOngkir,
        akunBayarOngkir: kirimModal.akunBayarOngkir,
        tglKirim: kirimModal.tglKirim,
        catatan: kirimModal.catatan
      });

      if (res.status === 'success') {
        showToast(res.message, 'success');
        setKirimModal(prev => ({ ...prev, isOpen: false, orders: [], submitting: false }));
        setSelectedOrderCodes([]);
        setStatusFilter('Dalam Pengiriman');
        setCurrentPage(1);
        loadAllData();
      } else {
        showToast(res.message, 'error');
        setKirimModal(prev => ({ ...prev, submitting: false }));
      }
    } catch (err: any) {
      showToast(`Gagal proses kirim: ${err?.message || 'Kesalahan sistem'}`, 'error');
      setKirimModal(prev => ({ ...prev, submitting: false }));
    }
  };

  // Handle Submit Penyelesaian Kirim (Terkirim, Retur, Batal)
  const handlePenyelesaianSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!penyelesaianModal.order) return;
    const kodeOrder = penyelesaianModal.order.Kode_Order;

    setPenyelesaianModal(prev => ({ ...prev, submitting: true }));
    try {
      if (penyelesaianModal.tipe === 'TERKIRIM') {
        const res = await prosesBarangTerkirim(kodeOrder, penyelesaianModal.tgl);
        if (res.status === 'success') {
          showToast(res.message, 'success');
          setPenyelesaianModal(prev => ({ ...prev, isOpen: false, order: null, submitting: false }));
          loadAllData();
        } else {
          showToast(res.message, 'error');
          setPenyelesaianModal(prev => ({ ...prev, submitting: false }));
        }
      } else if (penyelesaianModal.tipe === 'RETUR') {
        if (!penyelesaianModal.alasan.trim()) {
          showToast('Alasan retur pesanan wajib diisi.', 'error');
          setPenyelesaianModal(prev => ({ ...prev, submitting: false }));
          return;
        }
        const res = await prosesReturOrder(kodeOrder, {
          tglRetur: penyelesaianModal.tgl,
          alasanRetur: penyelesaianModal.alasan,
          buatOrderUlang: penyelesaianModal.buatOrderUlang
        });
        if (res.status === 'success') {
          showToast(res.message, 'success');
          setPenyelesaianModal(prev => ({ ...prev, isOpen: false, order: null, submitting: false }));
          loadAllData();
        } else {
          showToast(res.message, 'error');
          setPenyelesaianModal(prev => ({ ...prev, submitting: false }));
        }
      } else if (penyelesaianModal.tipe === 'BATAL') {
        if (!penyelesaianModal.alasan.trim()) {
          showToast('Alasan pembatalan pesanan wajib diisi.', 'error');
          setPenyelesaianModal(prev => ({ ...prev, submitting: false }));
          return;
        }
        const res = await prosesBatalOrder(kodeOrder, {
          tglBatal: penyelesaianModal.tgl,
          alasanBatal: penyelesaianModal.alasan,
          perlakuanDP: penyelesaianModal.perlakuanDP,
          akunPengembalianDP: penyelesaianModal.akunPengembalianDP
        });
        if (res.status === 'success') {
          showToast(res.message, 'success');
          setPenyelesaianModal(prev => ({ ...prev, isOpen: false, order: null, submitting: false }));
          loadAllData();
        } else {
          showToast(res.message, 'error');
          setPenyelesaianModal(prev => ({ ...prev, submitting: false }));
        }
      }
    } catch (err: any) {
      showToast(`Gagal memproses penyelesaian: ${err?.message || 'Kesalahan sistem'}`, 'error');
      setPenyelesaianModal(prev => ({ ...prev, submitting: false }));
    }
  };

  // Helper & Handlers untuk Pencairan Saldo Escrow Marketplace (Poin 1.e)
  const handleOpenPencairanModal = (orderCodes: string[]) => {
    const targets = orders.filter(o => orderCodes.includes(o.Kode_Order));
    if (targets.length === 0) {
      showToast('Pilih minimal 1 pesanan untuk dicairkan.', 'error');
      return;
    }
    setPencairanModal({
      isOpen: true,
      orders: targets,
      tglPencairan: new Date().toISOString().slice(0, 10),
      akunKasBank: '1103', // Default Bank BCA
      biayaAdminTotal: '',
      noReferensi: '',
      catatan: '',
      submitting: false
    });
  };

  const handleConfirmPencairanEscrow = () => {
    if (pencairanModal.orders.length === 0) return;
    setPencairanModal(prev => ({ ...prev, submitting: true }));
    try {
      const res = prosesPencairanEscrow({
        kodeOrders: pencairanModal.orders.map(o => o.Kode_Order),
        tglPencairan: pencairanModal.tglPencairan,
        akunKasBank: pencairanModal.akunKasBank,
        biayaAdminTotal: pencairanModal.biayaAdminTotal,
        noReferensi: pencairanModal.noReferensi,
        catatan: pencairanModal.catatan
      });
      if (res.status === 'success') {
        showToast(res.message, 'success');
        setPencairanModal(prev => ({ ...prev, isOpen: false, orders: [], submitting: false }));
        setSelectedEscrowCodes([]);
        loadAllData();
      } else {
        showToast(res.message, 'error');
        setPencairanModal(prev => ({ ...prev, submitting: false }));
      }
    } catch (err: any) {
      showToast(err?.message || 'Gagal memproses pencairan saldo escrow.', 'error');
      setPencairanModal(prev => ({ ...prev, submitting: false }));
    }
  };

  // Helper identifikasi pesanan marketplace (Shopee, Tokopedia, TikTok Shop, dll)
  const isMarketplaceOrder = (o: OrderItem): boolean => {
    if (o.No_Pesanan_Marketplace && o.No_Pesanan_Marketplace.trim()) return true;
    const channel = (o.Channel_Penjualan || o.Kategori_Pemesan || '').toLowerCase();
    if (
      channel.includes('shopee') ||
      channel.includes('shp') ||
      channel.includes('tokopedia') ||
      channel.includes('toped') ||
      channel.includes('tkp') ||
      channel.includes('tiktok') ||
      channel.includes('tts') ||
      channel.includes('lazada') ||
      channel.includes('blibli') ||
      channel.includes('marketplace')
    ) {
      return true;
    }
    const kode = (o.Kode_Order || '').toUpperCase();
    return (
      kode.includes('-TIK.') ||
      kode.includes('-SHP.') ||
      kode.includes('-TKP.') ||
      kode.includes('-LAZ.') ||
      kode.includes('-BLI.')
    );
  };

  // Helper cek apakah order berstatus Terkirim dan dana escrow-nya belum dicairkan
  const isPendingEscrowOrder = (o: OrderItem): boolean => {
    const s = (o.Status || '').toUpperCase().trim();
    const sk = (o.Status_Kirim || '').toUpperCase().trim();
    const isDelivered = s === 'BARANG TERKIRIM' || s === 'SELESAI' || sk === 'TERKIRIM';
    if (!isDelivered) return false;
    if (o.Status_Escrow === 'CAIR') return false;
    if (o.Status_Escrow === 'BELUM_CAIR') return true;
    return isMarketplaceOrder(o);
  };

  // Daftar pesanan yang saldo escrow-nya tertahan (belum dicairkan)
  const pendingEscrowOrders = useMemo(() => {
    return orders.filter(o => isPendingEscrowOrder(o));
  }, [orders]);

  // Total nominal seluruh saldo escrow yang tertahan
  const totalPendingEscrowNominal = useMemo(() => {
    return pendingEscrowOrders.reduce((sum, o) => sum + (Number(o.Harga_Jual) || 0), 0);
  }, [pendingEscrowOrders]);

  // Filtered orders untuk tab Pencairan Saldo Marketplace
  const filteredEscrowOrders = useMemo(() => {
    return pendingEscrowOrders.filter(o => {
      const channel = (o.Channel_Penjualan || o.Kategori_Pemesan || '').toLowerCase();
      const kode = (o.Kode_Order || '').toUpperCase();
      let matchMp = escrowMarketplaceFilter === 'all';
      if (!matchMp) {
        if (escrowMarketplaceFilter === 'shopee') {
          matchMp = channel.includes('shopee') || channel.includes('shp') || kode.includes('-SHP.');
        } else if (escrowMarketplaceFilter === 'tokopedia') {
          matchMp = channel.includes('tokopedia') || channel.includes('tkp') || channel.includes('toped') || kode.includes('-TKP.');
        } else if (escrowMarketplaceFilter === 'tiktok') {
          matchMp = channel.includes('tiktok') || channel.includes('tts') || kode.includes('-TIK.');
        } else {
          matchMp = channel.includes(escrowMarketplaceFilter.toLowerCase());
        }
      }

      const q = escrowSearchQuery.toLowerCase().trim();
      const matchQ =
        !q ||
        o.Kode_Order.toLowerCase().includes(q) ||
        (o.Nama_Pemesan || '').toLowerCase().includes(q) ||
        (o.No_Pesanan_Marketplace || '').toLowerCase().includes(q) ||
        (o.No_Resi || '').toLowerCase().includes(q) ||
        (o.Kurir_Pengiriman || '').toLowerCase().includes(q);

      return matchMp && matchQ;
    });
  }, [pendingEscrowOrders, escrowMarketplaceFilter, escrowSearchQuery]);

  // Delete Order
  const handleConfirmDelete = () => {
    if (!deleteModal.kodeOrder) return;
    const res = hapusOrder(deleteModal.kodeOrder);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      setDeleteModal({ isOpen: false, kodeOrder: null });
      loadAllData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Filtered Orders for Status List
  const filteredOrders = useMemo(() => {
    return orders.filter(item => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        item.Kode_Order.toLowerCase().includes(q) ||
        (item.No_Pesanan_Marketplace && item.No_Pesanan_Marketplace.toLowerCase().includes(q)) ||
        (item.Nama_Pemesan && item.Nama_Pemesan.toLowerCase().includes(q)) ||
        (item.No_Telepon && item.No_Telepon.toLowerCase().includes(q)) ||
        (item.Jenis_Pakaian && item.Jenis_Pakaian.toLowerCase().includes(q)) ||
        (item.Kode_Bahan && item.Kode_Bahan.toLowerCase().includes(q)) ||
        (item.items && item.items.some(it => 
          it.namaItem.toLowerCase().includes(q) ||
          it.kodeBahan.toLowerCase().includes(q) ||
          (it.namaBahan && it.namaBahan.toLowerCase().includes(q))
        ));

      const matchChannel =
        channelFilter === 'all' ||
        (item.Channel_Penjualan && item.Channel_Penjualan.toLowerCase() === channelFilter.toLowerCase()) ||
        (item.Kategori_Pemesan && item.Kategori_Pemesan.toLowerCase() === channelFilter.toLowerCase());

      const ordStatusNorm = (item.Status || '').toLowerCase().trim();
      const filterNorm = statusFilter.toLowerCase().trim();

      const matchStatus =
        statusFilter === 'all' ||
        ordStatusNorm === filterNorm ||
        (filterNorm === 'order' && (!item.Status || ['order', 'baru', 'order masuk', 'terkonfirmasi', 'siap_produksi'].includes(ordStatusNorm))) ||
        (filterNorm === 'dikirim ke vendor' && ['dikirim ke vendor', 'kirim ke vendor'].includes(ordStatusNorm)) ||
        (filterNorm === 'proses print' && ['proses print', 'proses', 'dalam_produksi'].includes(ordStatusNorm)) ||
        (filterNorm === 'print selesai' && ['print selesai'].includes(ordStatusNorm)) ||
        (filterNorm === 'proses jahit' && ['proses jahit'].includes(ordStatusNorm)) ||
        (filterNorm === 'jahit selesai' && ['jahit selesai'].includes(ordStatusNorm)) ||
        (filterNorm === 'dalam pengiriman' && ['dalam pengiriman', 'dikirim', 'siap_kirim', 'packing'].includes(ordStatusNorm)) ||
        (filterNorm === 'barang terkirim' && ['barang terkirim', 'selesai'].includes(ordStatusNorm)) ||
        (filterNorm === 'retur' && ['retur'].includes(ordStatusNorm)) ||
        (filterNorm === 'batal' && ['batal'].includes(ordStatusNorm));

      const matchStart = !startDate || item.Tanggal >= startDate;
      const matchEnd = !endDate || item.Tanggal <= endDate;

      return matchSearch && matchChannel && matchStatus && matchStart && matchEnd;
    });
  }, [orders, searchQuery, channelFilter, statusFilter, startDate, endDate]);

  const handleExportExcelLaporanOrder = () => {
    if (filteredOrders.length === 0) {
      showToast('Tidak ada data pesanan yang sesuai filter untuk diexport.', 'error');
      return;
    }
    const filename = exportLaporanOrderExcel(filteredOrders, {
      filename: `Laporan_Order_${startDate ? startDate.replace(/-/g, '') : 'Semua'}_sd_${endDate ? endDate.replace(/-/g, '') : 'HariIni'}.xlsx`
    });
    showToast(`Laporan Order berhasil diunduh (${filename})`, 'success');
  };

  // Filtered Marketplace Incoming Orders
  const filteredIncoming = useMemo(() => {
    return incomingOrders.filter(inc => {
      const q = marketplaceSearch.toLowerCase().trim();
      const matchSearch =
        !q ||
        inc.noPesananMarketplace.toLowerCase().includes(q) ||
        inc.namaPembeli.toLowerCase().includes(q) ||
        inc.noTelepon.toLowerCase().includes(q) ||
        inc.items.some(it => it.namaItem.toLowerCase().includes(q) || it.kodeBahan.toLowerCase().includes(q));

      const matchChannel = marketplaceFilter === 'all' || inc.channel.toLowerCase() === marketplaceFilter.toLowerCase();
      return matchSearch && matchChannel;
    });
  }, [incomingOrders, marketplaceSearch, marketplaceFilter]);

  const pendingIncomingCount = useMemo(() => {
    return incomingOrders.filter(i => i.statusSync === 'PENDING').length;
  }, [incomingOrders]);

  // Pagination for Order List
  const totalItems = filteredOrders.length;
  const pageSizeNumber = pageSize === 'all' ? (totalItems || 1) : parseInt(pageSize, 10);
  const totalPages = pageSize === 'all' ? 1 : Math.max(1, Math.ceil(totalItems / pageSizeNumber));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = pageSize === 'all' ? 0 : (safeCurrentPage - 1) * pageSizeNumber;
  const endIndex = pageSize === 'all' ? totalItems : Math.min(startIndex + pageSizeNumber, totalItems);
  const paginatedOrders = useMemo(() => {
    return filteredOrders.slice(startIndex, endIndex);
  }, [filteredOrders, startIndex, endIndex]);

  const getStatusBadge = (status: string) => {
    const s = (status || '').toUpperCase().trim();
    switch (s) {
      case 'ORDER':
      case 'BARU':
      case 'ORDER MASUK':
      case 'TERKONFIRMASI':
      case 'SIAP_PRODUKSI':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center justify-center gap-1 w-max mx-auto shadow-2xs">
            <ClipboardList className="w-3.5 h-3.5 text-amber-700" />
            <span>Order</span>
          </span>
        );
      case 'DIKIRIM KE VENDOR':
      case 'KIRIM KE VENDOR':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300 flex items-center justify-center gap-1 w-max mx-auto shadow-2xs">
            <Send className="w-3.5 h-3.5 text-blue-700" />
            <span>Dikirim ke Vendor</span>
          </span>
        );
      case 'PROSES PRINT':
      case 'DALAM_PRODUKSI':
      case 'PROSES':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-300 flex items-center justify-center gap-1 w-max mx-auto shadow-2xs">
            <Printer className="w-3.5 h-3.5 text-purple-700 animate-pulse" />
            <span>Proses Print</span>
          </span>
        );
      case 'PRINT SELESAI':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800 border border-teal-300 flex items-center justify-center gap-1 w-max mx-auto shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" />
            <span>Print Selesai</span>
          </span>
        );
      case 'PROSES JAHIT':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-fuchsia-100 text-fuchsia-800 border border-fuchsia-300 flex items-center justify-center gap-1 w-max mx-auto shadow-2xs">
            <Scissors className="w-3.5 h-3.5 text-fuchsia-700 animate-pulse" />
            <span>Proses Jahit</span>
          </span>
        );
      case 'JAHIT SELESAI':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-300 flex items-center justify-center gap-1 w-max mx-auto shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-700" />
            <span>Jahit Selesai</span>
          </span>
        );
      case 'PACKING':
      case 'SIAP_KIRIM':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-cyan-100 text-cyan-800 border border-cyan-300 flex items-center justify-center gap-1 w-max mx-auto shadow-2xs">
            <Package className="w-3.5 h-3.5" />
            <span>Siap Kirim</span>
          </span>
        );
      case 'DALAM PENGIRIMAN':
      case 'DIKIRIM':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800 border border-sky-300 flex items-center justify-center gap-1 w-max mx-auto shadow-2xs">
            <Truck className="w-3.5 h-3.5 text-sky-700" />
            <span>Dalam Pengiriman</span>
          </span>
        );
      case 'BARANG TERKIRIM':
      case 'SELESAI':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center justify-center gap-1 w-max mx-auto shadow-2xs">
            <CheckSquare className="w-3.5 h-3.5 text-emerald-700" />
            <span>Barang Terkirim</span>
          </span>
        );
      case 'RETUR':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center justify-center gap-1 w-max mx-auto shadow-2xs">
            <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
            <span>Retur</span>
          </span>
        );
      case 'BATAL':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300 flex items-center justify-center gap-1 w-max mx-auto shadow-2xs">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-700" />
            <span>Batal</span>
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300 w-max mx-auto">
            {status}
          </span>
        );
    }
  };

  const getChannelBadge = (channel: string = 'Umum') => {
    const c = channel.toLowerCase();
    if (c.includes('shopee')) {
      return <span className="px-2 py-0.5 rounded text-[10.5px] font-black bg-orange-50 text-orange-700 border border-orange-200">🟠 Shopee</span>;
    }
    if (c.includes('tokopedia') || c.includes('toped')) {
      return <span className="px-2 py-0.5 rounded text-[10.5px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200">🟢 Tokopedia</span>;
    }
    if (c.includes('tiktok')) {
      return <span className="px-2 py-0.5 rounded text-[10.5px] font-black bg-slate-900 text-white">⬛ TikTok Shop</span>;
    }
    if (c.includes('lazada')) {
      return <span className="px-2 py-0.5 rounded text-[10.5px] font-black bg-blue-50 text-blue-700 border border-blue-200">🔵 Lazada</span>;
    }
    if (c.includes('onsite') || c.includes('toko')) {
      return <span className="px-2 py-0.5 rounded text-[10.5px] font-black bg-violet-50 text-violet-700 border border-violet-200">🏪 Onsite / Toko</span>;
    }
    return <span className="px-2 py-0.5 rounded text-[10.5px] font-bold bg-slate-100 text-slate-700 border border-slate-200">📦 {channel}</span>;
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top Header Card & Main Nav Switcher */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-emerald-100 text-emerald-800 rounded-xl">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
              Status Order & Pesanan Masuk
              <span className="text-xs bg-slate-800 text-white font-bold px-2 py-0.5 rounded-full">
                Multi-Item & Beda Bahan
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pengecekan order masuk marketplace, pencatatan pesanan multi-item dengan bahan & gambar berbeda (Hanya status operasional tanpa perlakuan akuntansi).
            </p>
          </div>
        </div>

        {/* Action Tabs Navigation */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-200 text-xs">
          <button
            type="button"
            onClick={() => setActiveTopTab('list')}
            className={`px-3.5 py-2 font-bold rounded-lg transition flex items-center gap-1.5 ${
              activeTopTab === 'list'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <ClipboardList className="w-4 h-4 text-emerald-600" />
            <span>Daftar Status Order</span>
            <span className="ml-1 px-1.5 py-0.2 bg-slate-200 text-slate-700 text-[10px] rounded-full">
              {orders.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTopTab('pencairan-escrow')}
            className={`px-3.5 py-2 font-bold rounded-lg transition flex items-center gap-1.5 relative ${
              activeTopTab === 'pencairan-escrow'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Coins className="w-4 h-4 text-amber-500" />
            <span>Pencairan Saldo Marketplace</span>
            {pendingEscrowOrders.length > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-amber-500 text-white font-black text-[10px] rounded-full animate-pulse">
                {pendingEscrowOrders.length} Siap Cair
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTopTab('cek-marketplace')}
            className={`px-3.5 py-2 font-bold rounded-lg transition flex items-center gap-1.5 relative ${
              activeTopTab === 'cek-marketplace'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <ShoppingCart className="w-4 h-4 text-orange-600" />
            <span>Cek Order Marketplace</span>
            {pendingIncomingCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-rose-600 text-white font-black text-[10px] rounded-full animate-pulse">
                {pendingIncomingCount} Baru
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={handleOpenCreateForm}
            className={`px-3.5 py-2 font-bold rounded-lg transition flex items-center gap-1.5 ${
              activeTopTab === 'form' && !isEdit
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Catat Order Baru</span>
          </button>
        </div>
      </div>

      {/* Operational Mode Notice Banner */}
      <div className="bg-amber-50/80 border border-amber-200 p-3.5 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
        <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
        <div>
          <span className="font-bold">Ketentuan Alur Status Order:</span> Modul ini difungsikan khusus untuk mengecek dan mencatat status pesanan (baik dari integrasi marketplace maupun manual), menampung banyak item dengan bahan dan gambar desain yang berbeda dalam satu No. Order.{' '}
          <strong className="text-amber-950 font-black">Tidak berlaku perlakuan akuntansi (tidak menerbitkan jurnal keuangan debit/kredit).</strong>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VIEW 1: CEK ORDER MASUK MARKETPLACE                                      */}
      {/* ========================================================================= */}
      {activeTopTab === 'cek-marketplace' && (
        <div className="space-y-4">
          {/* Controls Bar for Marketplace Incoming */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row items-center gap-2.5 flex-1">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari no pesanan / pembeli / item..."
                  value={marketplaceSearch}
                  onChange={e => setMarketplaceSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={marketplaceFilter}
                  onChange={e => setMarketplaceFilter(e.target.value)}
                  className="py-1.5 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="all">Semua Marketplace</option>
                  <option value="Shopee">Shopee</option>
                  <option value="Tokopedia">Tokopedia</option>
                  <option value="TikTok Shop">TikTok Shop</option>
                  <option value="Lazada">Lazada</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Tombol Opsi 1: Import Excel / CSV */}
              <button
                type="button"
                onClick={() => setIsImportModalOpen(true)}
                className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-lg shadow-xs transition active:scale-95 flex items-center gap-1.5"
                title="Upload file Excel / CSV hasil ekspor dari Shopee, TikTok Shop, atau Tokopedia"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Import Excel / CSV</span>
              </button>

              {/* Tombol Opsi 2: Sync API Live */}
              <button
                type="button"
                disabled={isSyncingApi}
                onClick={() => handleSyncApi(marketplaceFilter === 'all' ? undefined : marketplaceFilter)}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-xs transition active:scale-95 flex items-center gap-1.5 disabled:opacity-60"
                title="Tarik pesanan terbaru dari API Marketplace"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncingApi ? 'animate-spin' : ''}`} />
                <span>{isSyncingApi ? 'Menarik...' : 'Tarik Pesanan API'}</span>
              </button>

              {/* Tombol Pengaturan API & Webhook */}
              <button
                type="button"
                onClick={() => setIsApiConfigModalOpen(true)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg border border-slate-200 flex items-center gap-1.5 transition"
                title="Pengaturan Kredensial API & URL Webhook Marketplace"
              >
                <Key className="w-3.5 h-3.5 text-slate-600" />
                <span>Setting API & Webhook</span>
              </button>

              {/* Simulasi Cepat */}
              <button
                type="button"
                onClick={() => handleSimulasiIncoming()}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-amber-600 rounded-lg border border-slate-200 transition"
                title="Simulasi Pesanan Masuk (Uji Coba Cepat)"
              >
                <Sparkles className="w-4 h-4" />
              </button>

              {/* Tombol Hapus Semua Data Dummy Marketplace */}
              <button
                type="button"
                onClick={() => setClearDummyMarketplaceModalOpen(true)}
                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-lg border border-rose-200 flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                title="Hapus seluruh pesanan contoh/dummy marketplace (INC-SHP-001, INC-TKP-002, INC-TIK-003)"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                <span>Hapus Data Dummy</span>
              </button>

              <button
                type="button"
                onClick={() => loadAllData()}
                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition"
                title="Muat Ulang Data Marketplace"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Incoming Orders Cards */}
          <div className="space-y-4">
            {filteredIncoming.length === 0 ? (
              <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-400">
                <ShoppingCart className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="font-bold text-slate-700 text-sm">Tidak ada antrean pesanan marketplace.</p>
                <p className="text-xs text-slate-400 mt-1">
                  Klik tombol "Simulasi Order Masuk Baru" di atas untuk mencoba alur pengecekan order dari marketplace.
                </p>
              </div>
            ) : (
              filteredIncoming.map(inc => {
                const isPending = inc.statusSync === 'PENDING';
                return (
                  <div
                    key={inc.id}
                    className={`bg-white rounded-2xl border shadow-xs transition overflow-hidden ${
                      isPending ? 'border-orange-200 ring-1 ring-orange-100' : 'border-slate-200 opacity-90'
                    }`}
                  >
                    {/* Header Bar */}
                    <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        {getChannelBadge(inc.channel)}
                        <span className="font-mono font-black text-slate-800 text-xs">
                          {inc.noPesananMarketplace}
                        </span>
                        <span className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {inc.tanggalOrder}
                        </span>
                        {inc.kurir && (
                          <span className="text-[11px] px-2 py-0.5 bg-blue-50 text-blue-700 font-semibold rounded border border-blue-200 flex items-center gap-1">
                            <Truck className="w-3 h-3" /> {inc.kurir}
                          </span>
                        )}
                        {inc.source === 'EXCEL_IMPORT' && (
                          <span className="text-[10px] px-2 py-0.5 bg-amber-50 text-amber-700 font-bold rounded border border-amber-200 flex items-center gap-1">
                            <FileSpreadsheet className="w-3 h-3" /> Import Excel
                          </span>
                        )}
                        {inc.source === 'API_SYNC' && (
                          <span className="text-[10px] px-2 py-0.5 bg-indigo-50 text-indigo-700 font-bold rounded border border-indigo-200 flex items-center gap-1">
                            <RefreshCw className="w-3 h-3" /> Sync API
                          </span>
                        )}
                        {inc.source === 'WEBHOOK' && (
                          <span className="text-[10px] px-2 py-0.5 bg-purple-50 text-purple-700 font-bold rounded border border-purple-200 flex items-center gap-1">
                            <Globe className="w-3 h-3" /> Webhook Live
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {isPending ? (
                          <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 font-bold text-xs rounded-full border border-amber-200">
                            Menunggu Dicatat
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-full border border-emerald-200 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Sudah Tercatat ({inc.recordedOrderKode})
                          </span>
                        )}

                        {isPending && (
                          <button
                            type="button"
                            disabled={isLoading}
                            onClick={() => handleCatatMarketplaceOrder(inc.id)}
                            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-xs transition active:scale-95 flex items-center gap-1.5"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Catat ke Sistem</span>
                          </button>
                        )}

                        {/* Tombol Hapus Pesanan Masuk (Single) */}
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={() => setDeleteIncomingModal({ isOpen: true, id: inc.id, noPesanan: inc.noPesananMarketplace })}
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 rounded-lg border border-rose-200 transition active:scale-95"
                          title="Hapus Pesanan Masuk Ini"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Customer & Address Details */}
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 border-b border-slate-100 text-xs">
                      <div>
                        <span className="text-slate-400 block font-semibold text-[10px] uppercase">Pembeli</span>
                        <span className="font-bold text-slate-800">{inc.namaPembeli}</span>
                        <span className="text-slate-500 block text-[11px]">{inc.noTelepon}</span>
                      </div>

                      <div>
                        <span className="text-slate-400 block font-semibold text-[10px] uppercase">Alamat Kirim</span>
                        <span className="text-slate-700 line-clamp-2">{inc.alamatPengiriman}</span>
                      </div>

                      <div>
                        <span className="text-slate-400 block font-semibold text-[10px] uppercase">Catatan Pembeli</span>
                        <span className="text-slate-600 italic">
                          {inc.catatanPembeli ? `"${inc.catatanPembeli}"` : '-'}
                        </span>
                      </div>
                    </div>

                    {/* Multi-Item Display (Bahan & Gambar Berbeda) */}
                    <div className="p-4 bg-slate-50/60">
                      <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-slate-500" />
                        Rincian Item dalam Pesanan Ini ({inc.items.length} Macam Item):
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {inc.items.map((it, idx) => (
                          <div
                            key={it.id || idx}
                            className="bg-white p-3 rounded-xl border border-slate-200 flex items-start gap-3 shadow-2xs"
                          >
                            {/* Distinct Image Thumbnail */}
                            {it.linkDesain ? (
                              <button
                                type="button"
                                onClick={() => setViewImageModal({ isOpen: true, title: `${it.namaItem}`, imageUrl: it.linkDesain! })}
                                className="w-16 h-16 rounded-lg border border-slate-300 overflow-hidden shrink-0 group relative bg-slate-100"
                                title="Klik untuk memperbesar gambar"
                              >
                                <img src={it.linkDesain} alt="mockup" className="w-full h-full object-cover group-hover:scale-105 transition" />
                                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                                  <Eye className="w-4 h-4" />
                                </div>
                              </button>
                            ) : (
                              <div className="w-16 h-16 rounded-lg border border-dashed border-slate-300 bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                                <ImageIcon className="w-6 h-6" />
                              </div>
                            )}

                            {/* Item Specs */}
                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-slate-800 text-xs truncate" title={it.namaItem}>
                                {it.namaItem}
                              </h4>
                              <div className="text-[11px] text-slate-600 mt-0.5">
                                <strong>Bahan:</strong> {it.namaBahan || it.kodeBahan || '-'}
                              </div>
                              <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                                <span>Size: <strong>{it.size}</strong></span>
                                <span>•</span>
                                <span>Qty: <strong>{it.qty} Pcs</strong></span>
                                <span>•</span>
                                <span className="font-bold text-emerald-700">Rp {it.subtotal.toLocaleString('id-ID')}</span>
                              </div>
                              {it.posisiPrint && (
                                <span className="inline-block mt-1 px-1.5 py-0.2 bg-pink-50 text-pink-700 text-[10px] font-semibold rounded border border-pink-200">
                                  Print: {it.posisiPrint}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Card Footer Summary */}
                      <div className="mt-3 pt-2.5 border-t border-slate-200 flex items-center justify-between text-xs">
                        <span className="text-slate-500 font-medium">
                          Total Volume: <strong className="text-slate-800">{inc.totalQty} Pcs</strong>
                        </span>
                        <span className="font-bold text-slate-800">
                          Total Nilai Order: <strong className="text-emerald-700 text-sm">Rp {inc.totalHarga.toLocaleString('id-ID')}</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: FORM CATAT ORDER BARU / EDIT ORDER (MULTI-ITEM)                   */}
      {/* ========================================================================= */}
      {activeTopTab === 'form' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveTopTab('list')}
                className="p-2 hover:bg-slate-100 rounded-xl text-slate-500 hover:text-slate-800 transition"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  {isEdit ? `Edit Status Order: ${kodeOrder}` : 'Form Catat Pesanan Baru (Multi-Item & Beda Bahan/Gambar)'}
                </h3>
                <p className="text-xs text-slate-500">
                  Satu No. Order dapat menampung beberapa item pakaian dengan bahan dan desain yang berbeda.
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[11px] font-semibold text-slate-400 block">Status Operasional</span>
              <select
                value={statusOrder}
                onChange={e => setStatusOrder(e.target.value)}
                className="text-xs font-bold p-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-800"
              >
                <option value="Order">Order (Belum Masuk Batch Print)</option>
                <option value="Dikirim ke Vendor">Dikirim ke Vendor (Proses Cetak / Sablon)</option>
                <option value="Proses Print">Proses Print (Sedang Sablon / Cetak)</option>
                <option value="Print Selesai">Print Selesai (Selesai Sablon / Cetak)</option>
                <option value="Proses Jahit">Proses Jahit</option>
                <option value="Jahit Selesai">Jahit Selesai</option>
                <option value="SIAP_KIRIM">Siap Kirim / Packing</option>
                <option value="DIKIRIM">Dikirim ke Ekspedisi</option>
                <option value="SELESAI">Selesai</option>
                <option value="BATAL">Batal</option>
              </select>
            </div>
          </div>

          <form onSubmit={handleSaveOrder} className="space-y-6">

            {/* === TOGGLE: Order Barang Sample === */}
            <div
              className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                isSampleOrder
                  ? 'bg-amber-50 border-amber-400'
                  : 'bg-slate-50 border-slate-200 hover:border-amber-300'
              }`}
              onClick={() => setIsSampleOrder(v => !v)}
            >
              <input
                id="chk-sample-order"
                type="checkbox"
                checked={isSampleOrder}
                onChange={e => setIsSampleOrder(e.target.checked)}
                onClick={e => e.stopPropagation()}
                className="mt-0.5 accent-amber-500 w-4 h-4 cursor-pointer"
              />
              <div>
                <label htmlFor="chk-sample-order" className="text-xs font-bold text-amber-700 cursor-pointer">
                  Ini adalah Order Barang Sample
                </label>
                <p className="text-[10px] text-amber-600 mt-0.5">
                  Centang jika order ini untuk produksi barang sample (tidak dijual). Saat status{' '}
                  <strong>Jahit Selesai</strong>, barang akan otomatis terdaftar ke{' '}
                  <strong>Master Barang Jadi</strong> dengan jurnal:{' '}
                  <em>Persediaan [D] / HPP [K]</em>.
                </p>
              </div>
            </div>

            {/* Bagian 1: Identitas Order & Data Pembeli */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 bg-emerald-600 text-white rounded-full flex items-center justify-center text-[10px]">1</span>
                Identitas Pesanan & Marketplace
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Channel / Saluran Penjualan <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={channelPenjualan}
                    onChange={e => setChannelPenjualan(e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Shopee">Shopee</option>
                    <option value="Tokopedia">Tokopedia</option>
                    <option value="TikTok Shop">TikTok Shop</option>
                    <option value="Lazada">Lazada</option>
                    <option value="Onsite / Toko">Onsite / Toko (Pelanggan Datang Langsung)</option>
                    <option value="WhatsApp / Offline">WhatsApp / Grosir / Custom</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    No. Pesanan Marketplace / Referensi
                  </label>
                  <input
                    type="text"
                    value={noPesananMarketplace}
                    onChange={e => setNoPesananMarketplace(e.target.value)}
                    placeholder="cth: 240927SHP9901"
                    className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Tanggal Order Masuk
                  </label>
                  <input
                    type="date"
                    value={tanggalOrder}
                    onChange={e => setTanggalOrder(e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {channelPenjualan === 'Onsite / Toko' ? 'Metode Pengiriman / Pengambilan' : 'Kurir & No. Resi (Bila Ada)'}
                  </label>
                  {channelPenjualan === 'Onsite / Toko' ? (
                    <div className="flex gap-1.5">
                      <select
                        value={kurirPengiriman}
                        onChange={e => setKurirPengiriman(e.target.value)}
                        className="w-1/2 text-xs p-2 bg-white border border-slate-200 rounded-lg"
                      >
                        <option value="Ambil Sendiri">🏪 Ambil Sendiri</option>
                        <option value="J&T Express">J&T Express</option>
                        <option value="SiCepat">SiCepat</option>
                        <option value="AnterAja">AnterAja</option>
                        <option value="GoSend">GoSend / GrabExpress</option>
                        <option value="Ekspedisi Lain">Ekspedisi Lain</option>
                      </select>
                      <input
                        type="text"
                        placeholder="No. Resi (jika dikirim)"
                        value={noResi}
                        onChange={e => setNoResi(e.target.value)}
                        className="w-1/2 text-xs p-2 bg-white border border-slate-200 rounded-lg font-mono"
                      />
                    </div>
                  ) : (
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="J&T / SPX / SiCepat"
                        value={kurirPengiriman}
                        onChange={e => setKurirPengiriman(e.target.value)}
                        className="w-1/2 text-xs p-2 bg-white border border-slate-200 rounded-lg"
                      />
                      <input
                        type="text"
                        placeholder="No. Resi"
                        value={noResi}
                        onChange={e => setNoResi(e.target.value)}
                        className="w-1/2 text-xs p-2 bg-white border border-slate-200 rounded-lg font-mono"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Data Pembeli */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Nama Pemesan / Pembeli <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Nama pelanggan / akun marketplace"
                    value={namaPemesan}
                    onChange={e => setNamaPemesan(e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    No. Telepon / WhatsApp
                  </label>
                  <input
                    type="text"
                    placeholder="0812-xxxx-xxxx"
                    value={noTelepon}
                    onChange={e => setNoTelepon(e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Alamat Pengiriman
                  </label>
                  <input
                    type="text"
                    placeholder="Alamat lengkap penerima"
                    value={alamatPemesan}
                    onChange={e => setAlamatPemesan(e.target.value)}
                    className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
            </div>

            {/* Bagian 2: Daftar Item dalam Order (Multi-Item & Beda Bahan/Gambar) */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-2">
                    <span className="w-5 h-5 bg-emerald-600 text-white rounded-full flex items-center justify-center text-[10px]">2</span>
                    Daftar Item Pesanan (Bisa Beda Bahan & Gambar)
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Tambahkan item-item yang dipesan dalam no. order ini. Tiap item bisa menggunakan kain yang berbeda dan file gambar desain yang berbeda.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddSubItem}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-xs flex items-center gap-1.5 transition active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Item Lain</span>
                </button>
              </div>

              {/* Items Card List */}
              <div className="space-y-3">
                {orderSubItems.map((item, idx) => {
                  // Hasil cutting yang cocok dengan jenis pakaian DAN stok sisa > 0
                  // ATAU jika sedang edit dan cutting ini adalah yang dipakai oleh item ini
                  const matchingCuttings = cuttingStockList.filter(c => {
                    const matchesJenis = isCuttingMatchingJenis(c, item.jenisPakaian);
                    const isCurrentItemCutting = Boolean(
                      item.kodeBahan && (
                        (c.kodeCutting && c.kodeCutting.trim().toLowerCase() === item.kodeBahan.trim().toLowerCase()) ||
                        (c.id && c.id.trim().toLowerCase() === item.kodeBahan.trim().toLowerCase()) ||
                        (c.kodeBahan && c.kodeBahan.trim().toLowerCase() === item.kodeBahan.trim().toLowerCase()) ||
                        (c.kodeCutting && item.kodeBahan.includes(c.kodeCutting))
                      )
                    );
                    return matchesJenis && (Number(c.totalSisaPcs) > 0 || isCurrentItemCutting);
                  });

                  // Cari selected cutting secara presisi berdasarkan kodeCutting atau ID unik (tidak menggunakan jenisBahan agar tidak tertukar)
                  const selectedCutting = cuttingStockList.find(c =>
                    (c.kodeCutting && item.kodeBahan && c.kodeCutting.trim().toLowerCase() === item.kodeBahan.trim().toLowerCase()) || 
                    (c.id && item.kodeBahan && c.id.trim().toLowerCase() === item.kodeBahan.trim().toLowerCase())
                  ) || cuttingStockList.find(c =>
                    (c.kodeBahan && item.kodeBahan && c.kodeBahan.trim().toLowerCase() === item.kodeBahan.trim().toLowerCase()) ||
                    (c.kodeCutting && item.kodeBahan && item.kodeBahan.includes(c.kodeCutting))
                  );

                  const cuttingSizes = selectedCutting?.sizes || {};
                  const currentItemSize = (item.size || '').toUpperCase().trim();
                  // HANYA menampilkan size yang stoknya masih ada (> 0) ATAU size yang saat ini sedang dipilih oleh item
                  const availableSizeEntries = Object.entries(cuttingSizes).filter(([sz, qty]) => 
                    Number(qty) > 0 || (isEdit && sz === currentItemSize)
                  );
                  const selectedSizeStock = item.size && cuttingSizes[currentItemSize] !== undefined
                    ? cuttingSizes[currentItemSize]
                    : undefined;

                  return (
                    <div
                      key={item.id || idx}
                      className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3 relative"
                    >
                      {/* Item Header */}
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 bg-slate-800 text-white rounded font-mono text-[10px] font-bold flex items-center justify-center">
                            #{idx + 1}
                          </span>
                          <input
                            type="text"
                            required
                            value={item.namaItem}
                            onChange={e => handleUpdateSubItem(idx, 'namaItem', e.target.value)}
                            placeholder="Nama Item (cth: Kaos Combed 30s Hitam Sablon)"
                            className="font-bold text-slate-800 text-xs p-1 border-b border-dashed border-slate-300 focus:outline-none focus:border-emerald-500 w-64 sm:w-80"
                          />
                        </div>

                        {orderSubItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSubItem(idx)}
                            className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded transition"
                            title="Hapus Item Ini"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {/* Item Fields Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                        {/* Jenis Pakaian */}
                        <div>
                          <label className="block text-[10.5px] font-bold text-slate-700 mb-1">
                            Jenis Pakaian
                          </label>
                          <select
                            value={item.jenisPakaian}
                            onChange={e => handleJenisPakaianChange(idx, e.target.value)}
                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                          >
                            {jenisPakaianOpts.length > 0 ? (
                              jenisPakaianOpts.map(p => (
                                <option key={p.Nilai_Parameter} value={p.Nilai_Parameter}>
                                  {p.Nilai_Parameter}
                                </option>
                              ))
                            ) : (
                              <>
                                <option value="Kaos">Kaos</option>
                                <option value="Jaket">Jaket / Hoodie</option>
                                <option value="Kemeja">Kemeja</option>
                                <option value="Polo">Polo Shirt</option>
                              </>
                            )}
                          </select>
                        </div>

                        {/* Bahan Baku (HANYA Hasil Cutting) */}
                        <div>
                          <label className="block text-[10.5px] font-bold text-slate-700 mb-1 flex items-center justify-between">
                            <span className="flex items-center gap-1">
                              <Scissors className="w-3.5 h-3.5 text-emerald-600" />
                              Bahan Baku (Hasil Cutting) <span className="text-rose-500">*</span>
                            </span>
                            {matchingCuttings.length > 0 && (
                              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                                {matchingCuttings.length} Stok Cutting Ready
                              </span>
                            )}
                          </label>
                          <select
                            required
                            value={item.kodeBahan}
                            onChange={e => handleSelectCuttingBahan(idx, e.target.value)}
                            className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                          >
                            <option value="">-- Pilih Hasil Cutting ({item.jenisPakaian}) --</option>
                            {matchingCuttings.map(c => (
                              <option key={c.id || c.kodeCutting} value={c.kodeCutting || c.id}>
                                [{c.kodeCutting || c.id}] {c.jenisBahan} • Sisa: {c.totalSisaPcs} Pcs (HPP: Rp {Math.round(c.unitCost).toLocaleString('id-ID')})
                              </option>
                            ))}

                            {matchingCuttings.length === 0 && (
                              <option disabled value="">
                                ⚠️ Tidak ada stok hasil cutting {item.jenisPakaian} (Stok 0 / Belum dipotong)
                              </option>
                            )}
                          </select>

                          {selectedCutting ? (
                            <div className="mt-1 text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center justify-between">
                              <span>
                                <strong>{selectedCutting.jenisBahan}</strong> (Sisa: {selectedCutting.totalSisaPcs} Pcs)
                              </span>
                              <span className="font-mono">
                                HPP: Rp {Math.round(selectedCutting.unitCost).toLocaleString('id-ID')}
                              </span>
                            </div>
                          ) : (
                            <p className="mt-1 text-[10px] text-slate-400">
                              Pilihan bahan memuat stok hasil cutting untuk jenis pakaian "{item.jenisPakaian}".
                            </p>
                          )}
                        </div>

                        {/* Ukuran (Merujuk ke Hasil Cutting / Standard) & Warna */}
                        <div className="flex gap-2">
                          <div className="w-1/2">
                            <label className="block text-[10.5px] font-bold text-slate-700 mb-1 flex items-center justify-between">
                              <span>Size {selectedCutting ? '(Cutting)' : ''} <span className="text-rose-500">*</span></span>
                              {selectedSizeStock !== undefined && (
                                <span className={`text-[10px] font-bold px-1 rounded ${
                                  selectedSizeStock >= item.qty ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                                }`}>
                                  Sisa: {selectedSizeStock} pcs
                                </span>
                              )}
                            </label>

                            {selectedCutting && availableSizeEntries.length > 0 ? (
                              <select
                                required
                                value={(item.size || '').toUpperCase().trim()}
                                onChange={e => handleUpdateSubItem(idx, 'size', e.target.value)}
                                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                              >
                                <option value="">-- Pilih Size (Stok Tersedia) --</option>
                                {availableSizeEntries.map(([sz, stockPcs]) => (
                                  <option key={sz} value={sz}>
                                    Size {sz} (Tersedia: {stockPcs} Pcs)
                                  </option>
                                ))}
                              </select>
                            ) : selectedCutting && availableSizeEntries.length === 0 ? (
                              <div className="w-full p-2 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-bold text-center">
                                Stok ukuran cutting habis (0)
                              </div>
                            ) : (
                              <select
                                required
                                value={item.size}
                                onChange={e => handleUpdateSubItem(idx, 'size', e.target.value)}
                                className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                              >
                                <option value="">-- Pilih Size --</option>
                                {sizeOpts.length > 0 ? (
                                  sizeOpts.map(s => (
                                    <option key={s.Nilai_Parameter} value={s.Nilai_Parameter}>
                                      Size {s.Nilai_Parameter}
                                    </option>
                                  ))
                                ) : (
                                  <>
                                    <option value="S">Size S</option>
                                    <option value="M">Size M</option>
                                    <option value="L">Size L</option>
                                    <option value="XL">Size XL</option>
                                    <option value="XXL">Size XXL</option>
                                  </>
                                )}
                              </select>
                            )}

                            {selectedSizeStock !== undefined && item.qty > selectedSizeStock && (
                              <p className="text-[10px] text-rose-600 font-semibold mt-0.5">
                                ⚠️ Qty ({item.qty}) &gt; sisa ({selectedSizeStock} pcs)
                              </p>
                            )}
                          </div>

                          <div className="w-1/2">
                            <label className="block text-[10.5px] font-bold text-slate-700 mb-1">Warna</label>
                            <input
                              type="text"
                              placeholder="Hitam / Navy"
                              value={item.warna || ''}
                              onChange={e => handleUpdateSubItem(idx, 'warna', e.target.value)}
                              className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                            />
                          </div>
                        </div>

                        {/* Qty, Harga Satuan & Subtotal */}
                        <div className="flex gap-2">
                          <div className="w-1/3">
                            <label className="block text-[10.5px] font-bold text-slate-700 mb-1">
                              Qty (Pcs) <span className="text-rose-500">*</span>
                            </label>
                            <input
                              type="number"
                              min="1"
                              required
                              placeholder="0"
                              value={item.qty ?? ''}
                              onChange={e => handleUpdateSubItem(idx, 'qty', e.target.value)}
                              className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-black text-center text-xs focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                            />
                          </div>
                          <div className="w-2/3">
                            <label className="block text-[10.5px] font-bold text-slate-700 mb-1 flex items-center justify-between">
                              <span>Harga Satuan (Rp)</span>
                              <span className="text-[10px] text-slate-500 font-normal">Sub: Rp {(Number(item.subtotal) || 0).toLocaleString('id-ID')}</span>
                            </label>
                            <input
                              type="number"
                              placeholder="0"
                              value={item.hargaSatuan ?? ''}
                              onChange={e => handleUpdateSubItem(idx, 'hargaSatuan', e.target.value)}
                              className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold text-xs"
                            />
                          </div>
                        </div>
                      </div>

                    {/* Distinct Image & Printing Specs for This Item */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                      {/* Image Upload for this Item */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[10.5px] font-bold text-slate-700">
                            Mockup Desain Item #{idx + 1}
                          </label>
                          {item.linkDesain && (
                            <button
                              type="button"
                              onClick={() => handleQuickSaveToMockupGallery(item, idx)}
                              className="text-[9px] font-bold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-1.5 py-0.5 rounded transition flex items-center gap-1 shadow-2xs"
                              title="Simpan ke Galeri Mockup"
                            >
                              <BookmarkPlus className="w-2.5 h-2.5" />
                              <span>Simpan ke Galeri</span>
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {item.linkDesain ? (
                            <div className="relative w-12 h-12 rounded-lg border border-slate-300 overflow-hidden bg-slate-100 shrink-0 group">
                              <img src={item.linkDesain} alt="preview" className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => handleUpdateSubItem(idx, 'linkDesain', '')}
                                className="absolute top-0.5 right-0.5 bg-rose-600 text-white rounded-full p-0.5 hover:bg-rose-700 transition"
                                title="Hapus gambar"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setViewImageModal({ isOpen: true, title: item.namaItem || `Desain Item #${idx+1}`, imageUrl: item.linkDesain! })}
                                className="absolute bottom-0.5 left-0.5 bg-black/60 text-white rounded p-0.5 opacity-0 group-hover:opacity-100 transition"
                                title="Perbesar"
                              >
                                <Eye className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="w-12 h-12 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-slate-400 shrink-0 bg-slate-50">
                              <ImageIcon className="w-5 h-5" />
                            </div>
                          )}

                          <div className="flex-1 flex flex-col gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setMockupList(getMockupList());
                                setMockupPickerModal({ isOpen: true, targetSubItemIdx: idx });
                              }}
                              className="w-full py-1 px-2 bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 text-amber-900 border border-amber-300 font-bold rounded text-[10.5px] transition flex items-center justify-center gap-1.5 shadow-2xs"
                              title="Pilih mockup yang sudah ada di katalog"
                            >
                              <Palette className="w-3.5 h-3.5 text-amber-600" />
                              <span>Pilih dari Galeri Mockup</span>
                            </button>

                            <label className="cursor-pointer py-1 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded border border-slate-200 text-center transition flex items-center justify-center gap-1 text-[10.5px]">
                              {isCompressingItemIdx === idx ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Upload className="w-3 h-3 text-slate-500" />
                              )}
                              <span>{item.linkDesain ? 'Ganti Foto' : 'Upload File Foto'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={e => handleItemImageUpload(idx, e)}
                              />
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Posisi Sablon / Print */}
                      <div>
                        <label className="block text-[10.5px] font-bold text-slate-600 mb-1">
                          Posisi Cetak / Sablon
                        </label>
                        <input
                          type="text"
                          placeholder="cth: Dada Depan A4, Punggung A3"
                          value={item.posisiPrint || ''}
                          onChange={e => handleUpdateSubItem(idx, 'posisiPrint', e.target.value)}
                          className="w-full p-1.5 bg-slate-50 border border-slate-200 rounded"
                        />
                      </div>

                      {/* Catatan Khusus Item */}
                      <div>
                        <label className="block text-[10.5px] font-bold text-slate-600 mb-1">
                          Catatan Item / Warna Sablon
                        </label>
                        <input
                          type="text"
                          placeholder="cth: Tinta putih cerah, finishing doff"
                          value={item.catatanItem || ''}
                          onChange={e => handleUpdateSubItem(idx, 'catatanItem', e.target.value)}
                          className="w-full p-1.5 bg-slate-50 border border-slate-200 rounded"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

              {/* Total Summary Bar */}
              <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-emerald-700" />
                  <span className="font-bold text-emerald-900">
                    Akumulasi: {orderSubItems.length} Macam Item • Total {formTotalQty} Pcs
                  </span>
                </div>
                <div className="font-black text-emerald-900 text-sm">
                  Total Nilai Pesanan: Rp {formTotalPrice.toLocaleString('id-ID')}
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setActiveTopTab('list')}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md transition active:scale-95 flex items-center gap-1.5"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>{isEdit ? 'Simpan Perubahan Order' : 'Simpan Status Order'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW: PENCAIRAN SALDO ESCROW MARKETPLACE (Poin 1.e)                       */}
      {/* ========================================================================= */}
      {activeTopTab === 'pencairan-escrow' && (
        <div className="space-y-4">
          {/* Header Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Saldo Escrow Tertahan</p>
                <h3 className="text-xl font-black text-amber-600 mt-1">
                  Rp {totalPendingEscrowNominal.toLocaleString('id-ID')}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {pendingEscrowOrders.length} Pesanan belum dicairkan
                </p>
              </div>
              <div className="p-3 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
                <Coins className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Pesanan Siap Cair</p>
                <h3 className="text-xl font-black text-slate-800 mt-1">
                  {pendingEscrowOrders.length} Pesanan
                </h3>
                <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">
                  Status: Barang Terkirim
                </p>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
                <Package className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">Pesanan Terpilih</p>
                <h3 className="text-xl font-black text-emerald-700 mt-1">
                  {selectedEscrowCodes.length} Pesanan
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Nominal: Rp {filteredEscrowOrders.filter(o => selectedEscrowCodes.includes(o.Kode_Order)).reduce((s, o) => s + (Number(o.Harga_Jual) || 0), 0).toLocaleString('id-ID')}
                </p>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
                <CheckCheck className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Filter & Toolbar */}
            <div className="p-4 border-b border-slate-200 bg-slate-50/60 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
              {/* Marketplace Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                <span className="text-slate-400 font-semibold text-[11px] mr-1 flex items-center gap-1 shrink-0">
                  <ListFilter className="w-3.5 h-3.5" /> Platform:
                </span>
                {[
                  { key: 'all', label: `Semua (${pendingEscrowOrders.length})` },
                  { key: 'shopee', label: `Shopee (${pendingEscrowOrders.filter(o => (o.Channel_Penjualan || o.Kategori_Pemesan || '').toLowerCase().includes('shopee') || (o.Kode_Order || '').toUpperCase().includes('-SHP.')).length})` },
                  { key: 'tokopedia', label: `Tokopedia (${pendingEscrowOrders.filter(o => (o.Channel_Penjualan || o.Kategori_Pemesan || '').toLowerCase().includes('tokopedia') || (o.Kode_Order || '').toUpperCase().includes('-TKP.')).length})` },
                  { key: 'tiktok', label: `TikTok (${pendingEscrowOrders.filter(o => (o.Channel_Penjualan || o.Kategori_Pemesan || '').toLowerCase().includes('tiktok') || (o.Kode_Order || '').toUpperCase().includes('-TIK.')).length})` }
                ].map(pill => {
                  const isActive = escrowMarketplaceFilter.toLowerCase() === pill.key.toLowerCase();
                  return (
                    <button
                      key={pill.key}
                      type="button"
                      onClick={() => setEscrowMarketplaceFilter(pill.key)}
                      className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap ${
                        isActive
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'bg-white text-slate-600 hover:bg-slate-200/80 border border-slate-200'
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              {/* Search & Actions */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Cari order / pembeli / resi..."
                    value={escrowSearchQuery}
                    onChange={e => setEscrowSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                {selectedEscrowCodes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleOpenPencairanModal(selectedEscrowCodes)}
                    className="px-4 py-1.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold rounded-lg transition shadow-sm flex items-center gap-1.5 shrink-0 animate-pulse text-xs"
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span>Cairkan Terpilih ({selectedEscrowCodes.length})</span>
                  </button>
                )}

                {selectedEscrowCodes.length === 0 && filteredEscrowOrders.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleOpenPencairanModal(filteredEscrowOrders.map(o => o.Kode_Order))}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition shadow-xs flex items-center gap-1.5 shrink-0 text-xs"
                  >
                    <Landmark className="w-3.5 h-3.5" />
                    <span>Cairkan Semua ({filteredEscrowOrders.length})</span>
                  </button>
                )}
              </div>
            </div>

            {/* Table */}
            {filteredEscrowOrders.length === 0 ? (
              <div className="p-12 text-center">
                {pendingEscrowOrders.length === 0 ? (
                  <div className="max-w-md mx-auto space-y-3">
                    <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <h4 className="text-base font-bold text-slate-800">Semua Saldo Marketplace Telah Dicairkan</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Tidak ada pesanan berstatus Barang Terkirim yang dananya masih tertahan di rekening escrow platform. Semua penerimaan telah dibukukan ke kas / bank.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter('Barang Terkirim');
                        setActiveTopTab('list');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Lihat Riwayat Order Terkirim</span>
                    </button>
                  </div>
                ) : (
                  <p className="text-slate-400 text-xs">Tidak ada data pesanan yang cocok dengan filter pencarian.</p>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                      <th className="py-3 px-3 text-center w-10">
                        <input
                          type="checkbox"
                          checked={filteredEscrowOrders.length > 0 && selectedEscrowCodes.length === filteredEscrowOrders.length}
                          onChange={e => {
                            if (e.target.checked) {
                              setSelectedEscrowCodes(filteredEscrowOrders.map(o => o.Kode_Order));
                            } else {
                              setSelectedEscrowCodes([]);
                            }
                          }}
                          className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                        />
                      </th>
                      <th className="py-3 px-4">No & Tanggal Terkirim</th>
                      <th className="py-3 px-4">Platform & Kurir</th>
                      <th className="py-3 px-4">Pembeli & No. Resi</th>
                      <th className="py-3 px-4">Item & Jumlah</th>
                      <th className="py-3 px-4 text-right">Nominal Saldo (Rp)</th>
                      <th className="py-3 px-4 text-center">Status Escrow</th>
                      <th className="py-3 px-4 text-center w-28">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-700">
                    {filteredEscrowOrders.map((order) => {
                      const isSelected = selectedEscrowCodes.includes(order.Kode_Order);
                      return (
                        <tr
                          key={order.Kode_Order}
                          className={`hover:bg-amber-50/40 transition ${isSelected ? 'bg-amber-50/60' : ''}`}
                        >
                          <td className="py-3 px-3 text-center">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={e => {
                                if (e.target.checked) {
                                  setSelectedEscrowCodes(prev => [...prev, order.Kode_Order]);
                                } else {
                                  setSelectedEscrowCodes(prev => prev.filter(c => c !== order.Kode_Order));
                                }
                              }}
                              className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                            />
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-800">
                            <div className="font-bold text-slate-900">{order.Kode_Order}</div>
                            <div className="text-[10.5px] text-slate-400">
                              Terkirim: {order.Tgl_Kirim_Selesai || order.Tgl_Kirim || '-'}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="mb-1">{getChannelBadge(order.Channel_Penjualan || order.Kategori_Pemesan || '')}</div>
                            <div className="text-[10.5px] text-slate-500 flex items-center gap-1">
                              <Truck className="w-3 h-3 text-slate-400" />
                              <span>{order.Kurir_Pengiriman || '-'}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-800">{order.Nama_Pemesan || '-'}</div>
                            {order.No_Resi ? (
                              <div className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded w-max mt-0.5">
                                Resi: {order.No_Resi}
                              </div>
                            ) : (
                              <div className="text-[10px] text-slate-400">Tanpa Resi</div>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-slate-800">{order.Jenis_Pakaian || 'Pakaian'}</span>
                            <span className="text-[11px] text-slate-500 block">{order.Jumlah_Order} Pcs ({order.Size || 'All Size'})</span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className="font-black text-emerald-700 text-sm">
                              Rp {Math.round(order.Harga_Jual || 0).toLocaleString('id-ID')}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 inline-flex items-center gap-1">
                              <Coins className="w-2.5 h-2.5" />
                              <span>Escrow Tertahan</span>
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => handleOpenPencairanModal([order.Kode_Order])}
                              className="px-2.5 py-1 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold rounded-lg text-xs transition shadow-2xs flex items-center justify-center gap-1 w-full"
                            >
                              <Coins className="w-3 h-3" />
                              <span>Cairkan</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 3: DAFTAR STATUS ORDER & OPERATIONAL WORKFLOW                        */}
      {/* ========================================================================= */}
      {activeTopTab === 'list' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Status Tabs Filter Bar */}
          <div className="border-b border-slate-200 px-5 pt-3 bg-slate-50/60 overflow-x-auto">
            <div className="flex items-center gap-2 text-xs font-bold whitespace-nowrap pb-2">
              <span className="text-slate-400 font-semibold text-[11px] mr-1 flex items-center gap-1">
                <ListFilter className="w-3.5 h-3.5" /> Filter Status:
              </span>
              {[
                { key: 'all', label: 'Semua Status' },
                { key: 'Order', label: '📋 Order' },
                { key: 'Dikirim ke Vendor', label: '📤 Vendor Print' },
                { key: 'Proses Print', label: '🖨️ Proses Print' },
                { key: 'Print Selesai', label: '✨ Print Selesai' },
                { key: 'Proses Jahit', label: '🧵 Proses Jahit' },
                { key: 'Jahit Selesai', label: '🪡 Jahit Selesai' },
                { key: 'Dalam Pengiriman', label: '🚚 Dalam Pengiriman' },
                { key: 'Barang Terkirim', label: '📦 Barang Terkirim' },
                { key: 'Retur', label: '🔄 Retur' },
                { key: 'Batal', label: '❌ Batal' }
              ].map(tab => {
                const isActive = statusFilter.toLowerCase().trim() === tab.key.toLowerCase().trim();
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setStatusFilter(tab.key);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-lg transition ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-white text-slate-600 hover:bg-slate-200/80 border border-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Notice to Batch Print */}
          {orders.some(o => o.Status === 'Order' || !o.Status || o.Status === 'BARU' || o.Status === 'ORDER MASUK') && onNavigateToView && (
            <div className="bg-pink-50/80 border-b border-pink-200 px-5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-pink-900">
                <Layers className="w-4 h-4 text-pink-600 shrink-0" />
                <span>
                  Terdapat <strong>{orders.filter(o => o.Status === 'Order' || !o.Status || o.Status === 'BARU' || o.Status === 'ORDER MASUK').length} pesanan</strong> berstatus <strong>Order</strong> yang siap dikelompokkan dan dicetak.
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigateToView('view-batch-print')}
                className="px-3 py-1 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-lg transition shadow-2xs flex items-center gap-1.5 text-[11px] w-max"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Buka Batch Print & Sablon</span>
              </button>
            </div>
          )}

          {/* Quick Notice for Jahit Selesai */}
          {orders.some(o => o.Status === 'Jahit Selesai') && (
            <div className="bg-sky-50/80 border-b border-sky-200 px-5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-sky-900">
                <Truck className="w-4 h-4 text-sky-600 shrink-0" />
                <span>
                  Terdapat <strong>{orders.filter(o => o.Status === 'Jahit Selesai').length} pesanan</strong> berstatus <strong>Jahit Selesai</strong> yang siap diproses kirim ke kurir / ekspedisi.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('Jahit Selesai');
                  setCurrentPage(1);
                }}
                className="px-3 py-1 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-lg transition shadow-2xs flex items-center gap-1.5 text-[11px] w-max"
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Lihat Pesanan Jahit Selesai</span>
              </button>
            </div>
          )}

          {/* Quick Notice for Dalam Pengiriman */}
          {orders.some(o => o.Status === 'Dalam Pengiriman' || o.Status === 'DIKIRIM') && (
            <div className="bg-indigo-50/80 border-b border-indigo-200 px-5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-indigo-900">
                <Truck className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>
                  Terdapat <strong>{orders.filter(o => o.Status === 'Dalam Pengiriman' || o.Status === 'DIKIRIM').length} pesanan</strong> sedang <strong>Dalam Pengiriman</strong> (menunggu barang sampai / diterima pelanggan).
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('Dalam Pengiriman');
                  setCurrentPage(1);
                }}
                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition shadow-2xs flex items-center gap-1.5 text-[11px] w-max"
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Lihat Pesanan Dalam Pengiriman</span>
              </button>
            </div>
          )}

          {/* Quick Notice for Escrow Cair */}
          {pendingEscrowOrders.length > 0 && (
            <div className="bg-amber-50/90 border-b border-amber-200 px-5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-amber-900">
                <Coins className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Terdapat <strong>{pendingEscrowOrders.length} pesanan marketplace</strong> terkirim senilai <strong>Rp {totalPendingEscrowNominal.toLocaleString('id-ID')}</strong> yang siap dicairkan ke kas / bank.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTopTab('pencairan-escrow')}
                className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition shadow-2xs flex items-center gap-1.5 text-[11px] w-max"
              >
                <Landmark className="w-3.5 h-3.5" />
                <span>Buka Menu Pencairan Saldo</span>
              </button>
            </div>
          )}

          {/* Collective Shipping Action Bar when items selected */}
          {selectedOrderCodes.length > 0 && (
            <div className="bg-gradient-to-r from-sky-600 to-blue-700 px-5 py-2.5 flex items-center justify-between gap-3 text-white text-xs shadow-inner animate-fadeIn">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-sky-200" />
                <span>
                  <strong>{selectedOrderCodes.length} pesanan</strong> Jahit Selesai terpilih untuk pengiriman kolektif.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrderCodes([])}
                  className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white font-bold rounded-lg text-xs transition"
                >
                  Batal Pilih
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const targetOrders = orders.filter(o => selectedOrderCodes.includes(o.Kode_Order));
                    setKirimModal({
                      isOpen: true,
                      orders: targetOrders,
                      kurir: 'J&T Express',
                      noResi: '',
                      biayaKirim: '',
                      metodeOngkir: 'dibayar_pelanggan',
                      akunBayarOngkir: '1101',
                      tglKirim: new Date().toISOString().slice(0, 10),
                      catatan: '',
                      submitting: false
                    });
                  }}
                  className="px-3.5 py-1 bg-white text-sky-900 hover:bg-sky-50 font-black rounded-lg shadow-sm text-xs transition flex items-center gap-1.5"
                >
                  <Truck className="w-3.5 h-3.5 text-sky-700" />
                  <span>Proses Kirim Kolektif ({selectedOrderCodes.length})</span>
                </button>
              </div>
            </div>
          )}

          {/* Search & Channel Filter Bar */}
          <div className="p-4 border-b border-slate-200 bg-white flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
            <div className="flex flex-col sm:flex-row items-center gap-2.5 flex-1">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari order / marketplace / nama / bahan..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <select
                value={channelFilter}
                onChange={e => {
                  setChannelFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="py-1.5 px-3 bg-slate-50 border border-slate-200 rounded-lg"
              >
                <option value="all">Semua Saluran</option>
                <option value="Shopee">Shopee</option>
                <option value="Tokopedia">Tokopedia</option>
                <option value="TikTok Shop">TikTok Shop</option>
                <option value="Lazada">Lazada</option>
                <option value="Onsite / Toko">Onsite / Toko</option>
                <option value="WhatsApp / Offline">WhatsApp / Grosir / Custom</option>
              </select>

              <div className="flex items-center gap-1.5 text-slate-500">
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

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportExcelLaporanOrder}
                className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold flex items-center gap-1.5 shadow-2xs transition shrink-0"
                title="Download Laporan Order dalam format Excel produksi sesuai format pesanan"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Export Excel Laporan Order</span>
              </button>

              {(searchQuery || channelFilter !== 'all' || statusFilter !== 'all' || startDate || endDate) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setChannelFilter('all');
                    setStatusFilter('all');
                    setStartDate('');
                    setEndDate('');
                    setCurrentPage(1);
                  }}
                  className="text-rose-600 hover:text-rose-700 font-bold px-2 py-1 rounded hover:bg-rose-50 flex items-center gap-1 shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filter</span>
                </button>
              )}
            </div>
          </div>

          {/* Order Table with Multi-Item Previews */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 uppercase tracking-wider">
                  <th className="py-3 px-3 w-9 text-center">
                    <input
                      type="checkbox"
                      className="rounded border-slate-300 text-sky-600 focus:ring-sky-500 cursor-pointer"
                      checked={
                        paginatedOrders.filter(o => o.Status === 'Jahit Selesai').length > 0 &&
                        paginatedOrders
                          .filter(o => o.Status === 'Jahit Selesai')
                          .every(o => selectedOrderCodes.includes(o.Kode_Order))
                      }
                      onChange={e => {
                        const jahitList = paginatedOrders.filter(o => o.Status === 'Jahit Selesai');
                        if (e.target.checked) {
                          const newCodes = Array.from(new Set([...selectedOrderCodes, ...jahitList.map(o => o.Kode_Order)]));
                          setSelectedOrderCodes(newCodes);
                        } else {
                          const toRemove = new Set(jahitList.map(o => o.Kode_Order));
                          setSelectedOrderCodes(selectedOrderCodes.filter(c => !toRemove.has(c)));
                        }
                      }}
                      title="Pilih semua pesanan Jahit Selesai pada halaman ini"
                    />
                  </th>
                  <th className="py-3 px-4">No. Order & Saluran</th>
                  <th className="py-3 px-4">Pembeli & Kirim</th>
                  <th className="py-3 px-4">Item & Bahan (Multi-Item)</th>
                  <th className="py-3 px-4 text-center">Total Volume</th>
                  <th className="py-3 px-4 text-right">Total Nilai</th>
                  <th className="py-3 px-4 text-center">Status Order</th>
                  <th className="py-3 px-4 text-center w-36">Aksi & Transisi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {paginatedOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <ClipboardList className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                      <p className="font-semibold text-slate-600">Belum ada pesanan yang sesuai filter.</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Cek pesanan marketplace atau gunakan tombol "Catat Order Baru".
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedOrders.map(order => {
                    const hasItems = Array.isArray(order.items) && order.items.length > 0;
                    const isJahitSelesai = order.Status === 'Jahit Selesai';
                    return (
                      <tr key={order.Kode_Order} className="hover:bg-slate-50/80 transition">
                        {/* Checkbox Batch Kirim */}
                        <td className="py-3 px-3 text-center">
                          {isJahitSelesai ? (
                            <input
                              type="checkbox"
                              checked={selectedOrderCodes.includes(order.Kode_Order)}
                              onChange={e => {
                                if (e.target.checked) {
                                  setSelectedOrderCodes([...selectedOrderCodes, order.Kode_Order]);
                                } else {
                                  setSelectedOrderCodes(selectedOrderCodes.filter(c => c !== order.Kode_Order));
                                }
                              }}
                              className="rounded border-slate-300 text-sky-600 focus:ring-sky-500 cursor-pointer"
                              title="Pilih untuk Pengiriman Kolektif"
                            />
                          ) : (
                            <span className="text-slate-300 text-xs">•</span>
                          )}
                        </td>

                        {/* No. Order & Saluran */}
                        <td className="py-3 px-4">
                          <div className="font-mono font-bold text-slate-900 text-xs flex items-center gap-1.5">
                            <span>{order.Kode_Order}</span>
                          </div>
                          {order.No_Pesanan_Marketplace && (
                            <div className="text-[10px] text-slate-500 font-mono">
                              MP: {order.No_Pesanan_Marketplace}
                            </div>
                          )}
                          <div className="mt-1 flex items-center gap-1">
                            {getChannelBadge(order.Channel_Penjualan || order.Kategori_Pemesan)}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1">
                            Tgl: {order.Tanggal}
                          </div>
                        </td>

                        {/* Pembeli & Pengiriman */}
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800 text-xs">
                            {order.Nama_Pemesan || '-'}
                          </div>
                          {order.No_Telepon && (
                            <div className="text-[11px] text-slate-500">{order.No_Telepon}</div>
                          )}
                          {order.Alamat_Pemesan && (
                            <div className="text-[10px] text-slate-400 truncate max-w-[180px]" title={order.Alamat_Pemesan}>
                              {order.Alamat_Pemesan}
                            </div>
                          )}
                          {order.Kurir_Pengiriman && (
                            <div className="text-[10px] font-semibold text-slate-700 flex items-center gap-1 mt-0.5">
                              <Truck className="w-3 h-3 text-sky-600" />
                              <span>{order.Kurir_Pengiriman}</span>
                            </div>
                          )}
                          {order.No_Resi && (
                            <div className="text-[10px] font-mono text-blue-700">
                              Resi: {order.No_Resi}
                            </div>
                          )}
                          {order.Biaya_Kirim !== undefined && Number(order.Biaya_Kirim) > 0 && (
                            <div className="text-[9.5px] text-slate-500">
                              Ongkir: Rp {Number(order.Biaya_Kirim).toLocaleString('id-ID')}
                            </div>
                          )}
                          {order.No_Order_Asal_Retur && (
                            <div className="text-[9.5px] text-amber-700 font-semibold bg-amber-50 rounded px-1 mt-0.5 border border-amber-200 w-max">
                              Retur dari: {order.No_Order_Asal_Retur}
                            </div>
                          )}
                        </td>

                        {/* Multi-Item Display with Thumbnails */}
                        <td className="py-3 px-4">
                          {hasItems ? (
                            <div className="space-y-1.5 max-w-[280px]">
                              {order.items!.map((it, i) => (
                                <div key={it.id || i} className="flex items-center gap-2 text-[11px]">
                                  {it.linkDesain ? (
                                    <button
                                      type="button"
                                      onClick={() => setViewImageModal({ isOpen: true, title: it.namaItem, imageUrl: it.linkDesain! })}
                                      className="w-7 h-7 rounded border border-slate-300 overflow-hidden shrink-0 bg-slate-100"
                                      title="Lihat Mockup"
                                    >
                                      <img src={it.linkDesain} alt="thumb" className="w-full h-full object-cover" />
                                    </button>
                                  ) : (
                                    <div className="w-7 h-7 rounded border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-400 shrink-0 text-[9px]">
                                      #{i + 1}
                                    </div>
                                  )}
                                  <div className="truncate">
                                    <span className="font-semibold text-slate-800">{it.namaItem}</span>
                                    <div className="text-[10px] text-slate-500">
                                      {it.kodeBahan || it.namaBahan || '-'} • {it.size} ({it.qty} pcs)
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div>
                              <div className="font-semibold text-slate-800">{order.Jenis_Pakaian}</div>
                              <div className="text-[10.5px] text-slate-500">Bahan: {order.Kode_Bahan}</div>
                            </div>
                          )}
                        </td>

                        {/* Volume */}
                        <td className="py-3 px-4 text-center">
                          <span className="font-black text-slate-800 text-sm">
                            {order.Jumlah_Order}
                          </span>
                          <span className="text-[10px] text-slate-400 block">Pcs</span>
                        </td>

                        {/* Nilai Order */}
                        <td className="py-3 px-4 text-right">
                          <div className="font-black text-slate-800 text-xs">
                            Rp {Math.round(order.Harga_Jual || 0).toLocaleString('id-ID')}
                          </div>
                          <span className="text-[10px] text-slate-400 block">
                            (Tanpa Jurnal)
                          </span>
                        </td>

                        {/* Status Order */}
                        <td className="py-3 px-4 text-center">
                          {getStatusBadge(order.Status)}
                          {order.Is_Sample_Order && (
                            <span className="mt-1 inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-400 text-white border border-amber-500">
                              🧪 SAMPLE
                            </span>
                          )}
                          {isPendingEscrowOrder(order) && (
                            <span className="mt-1 inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                              ⏳ Escrow Belum Cair
                            </span>
                          )}
                          {order.Status_Escrow === 'CAIR' && (
                            <span className="mt-1 inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                              ✅ Saldo Cair
                            </span>
                          )}
                        </td>

                        {/* Aksi & Status Transitions */}
                        <td className="py-3 px-4 text-center">
                          <div className="flex flex-col gap-1.5 items-center">
                            {/* Quick Operational Transition Buttons */}
                            {(!order.Status || order.Status === 'Order' || order.Status === 'BARU' || order.Status === 'ORDER MASUK' || order.Status === 'TERKONFIRMASI' || order.Status === 'SIAP_PRODUKSI') && (
                              <div className="flex flex-col gap-1 w-full">
                                <button
                                  type="button"
                                  onClick={() => handleQuickStatusChange(order, 'Dikirim ke Vendor')}
                                  className="w-full px-2 py-0.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded text-[10px] transition shadow-2xs flex items-center justify-center gap-1"
                                  title="Ubah status menjadi Dikirim ke Vendor"
                                >
                                  <Send className="w-3 h-3" />
                                  <span>Kirim ke Vendor</span>
                                </button>
                                {onNavigateToView && (
                                  <button
                                    type="button"
                                    onClick={() => onNavigateToView('view-batch-print')}
                                    className="w-full px-2 py-0.5 bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 font-bold rounded text-[9.5px] transition flex items-center justify-center gap-1"
                                    title="Buka menu Batch Print & Sablon untuk memasukkan pesanan ini ke batch cetak"
                                  >
                                    <Layers className="w-2.5 h-2.5" />
                                    <span>Menu Batch Print</span>
                                  </button>
                                )}
                              </div>
                            )}

                            {(order.Status === 'Dikirim ke Vendor' || order.Status === 'KIRIM KE VENDOR') && (
                              <div className="flex flex-col gap-1 w-full">
                                <button
                                  type="button"
                                  onClick={() => handleQuickStatusChange(order, 'Proses Print')}
                                  className="w-full px-2 py-0.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded text-[10px] transition shadow-2xs flex items-center justify-center gap-1"
                                  title="Vendor mulai mencetak / sablon (Ubah status ke Proses Print)"
                                >
                                  <Printer className="w-3 h-3" />
                                  <span>Mulai Print</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleQuickStatusChange(order, 'Order')}
                                  className="w-full px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-medium rounded text-[9.5px] transition flex items-center justify-center gap-1"
                                  title="Kembalikan status ke Order (Batal kirim)"
                                >
                                  <RotateCcw className="w-2.5 h-2.5" />
                                  <span>Kembalikan ke Order</span>
                                </button>
                              </div>
                            )}

                            {(order.Status === 'Proses Print' || order.Status === 'PROSES' || order.Status === 'DALAM_PRODUKSI') && (
                              <button
                                type="button"
                                onClick={() => handleQuickStatusChange(order, 'Print Selesai')}
                                className="w-full px-2 py-0.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded text-[10px] transition shadow-2xs flex items-center justify-center gap-1"
                                title="Tandai proses cetak / sablon selesai"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Print Selesai</span>
                              </button>
                            )}

                            {order.Status === 'Print Selesai' && (
                              <div className="flex flex-col gap-1 w-full">
                                <button
                                  type="button"
                                  onClick={() => handleQuickStatusChange(order, 'Proses Jahit')}
                                  className="w-full px-2 py-0.5 bg-fuchsia-600 hover:bg-fuchsia-700 text-white font-bold rounded text-[10px] transition shadow-2xs flex items-center justify-center gap-1"
                                  title="Ubah status menjadi Proses Jahit"
                                >
                                  <Scissors className="w-3 h-3" />
                                  <span>Proses Jahit</span>
                                </button>
                                {onNavigateToView && (
                                  <button
                                    type="button"
                                    onClick={() => onNavigateToView('view-batch-print')}
                                    className="w-full px-2 py-0.5 bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 font-semibold rounded text-[9.5px] transition flex items-center justify-center gap-1"
                                    title="Buka menu Batch Print & Jahit untuk mengelompokkan pesanan ini"
                                  >
                                    <Layers className="w-2.5 h-2.5" />
                                    <span>Menu Batch Jahit</span>
                                  </button>
                                )}
                              </div>
                            )}

                            {(order.Status === 'Proses Jahit') && (
                              <button
                                type="button"
                                onClick={() => handleQuickStatusChange(order, 'Jahit Selesai')}
                                className="w-full px-2 py-0.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded text-[10px] transition shadow-2xs flex items-center justify-center gap-1"
                                title="Tandai proses jahit selesai"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Jahit Selesai</span>
                              </button>
                            )}

                            {(order.Status === 'Jahit Selesai' || order.Status === 'SIAP_KIRIM' || order.Status === 'PACKING') && (
                              <button
                                type="button"
                                onClick={() => {
                                  setKirimModal({
                                    isOpen: true,
                                    orders: [order],
                                    kurir: order.Kurir_Pengiriman || 'J&T Express',
                                    noResi: order.No_Resi || '',
                                    biayaKirim: order.Biaya_Kirim || '',
                                    metodeOngkir: 'dibayar_pelanggan',
                                    akunBayarOngkir: '1101',
                                    tglKirim: new Date().toISOString().slice(0, 10),
                                    catatan: '',
                                    submitting: false
                                  });
                                }}
                                className="w-full px-2 py-1 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white font-bold rounded text-[10px] transition shadow-2xs flex items-center justify-center gap-1"
                                title="Input kurir, resi, ongkir & kirim pesanan"
                              >
                                <Truck className="w-3.5 h-3.5" />
                                <span>Kirim Pesanan</span>
                              </button>
                            )}

                            {(order.Status === 'Dalam Pengiriman' || order.Status === 'DIKIRIM') && (
                              <div className="flex flex-col gap-1 w-full">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPenyelesaianModal({
                                      isOpen: true,
                                      order,
                                      tipe: 'TERKIRIM',
                                      tgl: new Date().toISOString().slice(0, 10),
                                      alasan: '',
                                      buatOrderUlang: true,
                                      perlakuanDP: 'HANGUS',
                                      akunPengembalianDP: '1101',
                                      submitting: false
                                    });
                                  }}
                                  className="w-full px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded text-[9.5px] transition shadow-2xs flex items-center justify-center gap-1"
                                  title="Tandai barang telah sampai / diterima pemesan"
                                >
                                  <CheckSquare className="w-3 h-3" />
                                  <span>Barang Terkirim</span>
                                </button>
                                <div className="grid grid-cols-2 gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPenyelesaianModal({
                                        isOpen: true,
                                        order,
                                        tipe: 'RETUR',
                                        tgl: new Date().toISOString().slice(0, 10),
                                        alasan: '',
                                        buatOrderUlang: true,
                                        perlakuanDP: 'HANGUS',
                                        akunPengembalianDP: '1101',
                                        submitting: false
                                      });
                                    }}
                                    className="px-1.5 py-0.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded text-[9px] transition shadow-2xs flex items-center justify-center gap-0.5"
                                    title="Proses retur pesanan (masuk stok BJ & buat order baru)"
                                  >
                                    <RotateCcw className="w-2.5 h-2.5" />
                                    <span>Retur</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPenyelesaianModal({
                                        isOpen: true,
                                        order,
                                        tipe: 'BATAL',
                                        tgl: new Date().toISOString().slice(0, 10),
                                        alasan: '',
                                        buatOrderUlang: false,
                                        perlakuanDP: 'HANGUS',
                                        akunPengembalianDP: '1101',
                                        submitting: false
                                      });
                                    }}
                                    className="px-1.5 py-0.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded text-[9px] transition shadow-2xs flex items-center justify-center gap-0.5"
                                    title="Batalkan pesanan (masuk stok BJ & biaya produksi hangus)"
                                  >
                                    <AlertTriangle className="w-2.5 h-2.5" />
                                    <span>Batal</span>
                                  </button>
                                </div>
                              </div>
                            )}

                            {((order.Status || '').toUpperCase().trim() === 'BARANG TERKIRIM' || (order.Status || '').toUpperCase().trim() === 'SELESAI' || (order.Status_Kirim || '').toUpperCase().trim() === 'TERKIRIM') && (
                              <div className="w-full flex flex-col gap-1">
                                {isPendingEscrowOrder(order) ? (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenPencairanModal([order.Kode_Order])}
                                    className="w-full px-2 py-1 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold rounded text-[9.5px] transition shadow-2xs flex items-center justify-center gap-1 animate-pulse"
                                    title="Cairkan saldo escrow pesanan marketplace ini ke rekening kas / bank"
                                  >
                                    <Coins className="w-3 h-3" />
                                    <span>Cairkan Saldo</span>
                                  </button>
                                ) : order.Status_Escrow === 'CAIR' ? (
                                  <div className="w-full text-center py-0.5 px-1 bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold rounded text-[9.5px] flex items-center justify-center gap-1">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    <span>Saldo Dicairkan</span>
                                  </div>
                                ) : (
                                  <div className="w-full text-center py-0.5 px-1 bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold rounded text-[9.5px] flex items-center justify-center gap-1">
                                    <CheckSquare className="w-3 h-3 text-emerald-600" />
                                    <span>Terkirim</span>
                                  </div>
                                )}
                              </div>
                            )}

                            {order.Status === 'Retur' && (
                              <div className="w-full text-center py-0.5 px-1 bg-amber-50 text-amber-700 border border-amber-200 font-bold rounded text-[9.5px] flex items-center justify-center gap-1">
                                <RotateCcw className="w-3 h-3 text-amber-600" />
                                <span>Diretur</span>
                              </div>
                            )}

                            {order.Status === 'Batal' && (
                              <div className="w-full text-center py-0.5 px-1 bg-rose-50 text-rose-700 border border-rose-200 font-bold rounded text-[9.5px] flex items-center justify-center gap-1">
                                <AlertTriangle className="w-3 h-3 text-rose-600" />
                                <span>Dibatalkan</span>
                              </div>
                            )}

                            {/* Standard Action Icons */}
                            <div className="flex items-center gap-1 mt-0.5">
                              <button
                                type="button"
                                onClick={() => setDetailOrderModal(order)}
                                className="p-1 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded"
                                title="Lihat Rincian Multi-Item"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => setSpkModalItem(order)}
                                className="p-1 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded"
                                title="Cetak SPK Produksi"
                              >
                                <Printer className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleOpenEdit(order)}
                                className="p-1 text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 rounded"
                                title="Edit Order"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => setDeleteModal({ isOpen: true, kodeOrder: order.Kode_Order })}
                                className="p-1 text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded"
                                title="Hapus Order"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredOrders.length > 0 && (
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
                  <option value="25">25 baris</option>
                  <option value="50">50 baris</option>
                  <option value="100">100 baris</option>
                  <option value="all">Semua</option>
                </select>
                <span>dari total {filteredOrders.length} pesanan</span>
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
      )}

      {/* ========================================================================= */}
      {/* MODAL DETAIL ORDER MULTI-ITEM                                             */}
      {/* ========================================================================= */}
      {detailOrderModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
                  Detail Pesanan: {detailOrderModal.Kode_Order}
                  {getChannelBadge(detailOrderModal.Channel_Penjualan || detailOrderModal.Kategori_Pemesan)}
                </h3>
                <p className="text-xs text-slate-500">
                  No. MP: {detailOrderModal.No_Pesanan_Marketplace || '-'} • Tanggal: {detailOrderModal.Tanggal}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailOrderModal(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-4 pr-1 text-xs">
              {/* Info Pembeli & Status */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Pembeli</span>
                  <div className="font-bold text-slate-800 text-sm">{detailOrderModal.Nama_Pemesan || '-'}</div>
                  <div className="text-slate-500">{detailOrderModal.No_Telepon || '-'}</div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Pengiriman</span>
                  <div className="font-semibold text-slate-700">{detailOrderModal.Kurir_Pengiriman || '-'}</div>
                  <div className="text-slate-500 font-mono">Resi: {detailOrderModal.No_Resi || '-'}</div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Status Order</span>
                  <div className="mt-1">{getStatusBadge(detailOrderModal.Status)}</div>
                </div>
              </div>

              {/* Items Breakdown */}
              <div>
                <h4 className="font-bold text-slate-700 text-xs uppercase mb-2">
                  Daftar Item ({detailOrderModal.items?.length || 1} Macam):
                </h4>
                <div className="space-y-3">
                  {(detailOrderModal.items && detailOrderModal.items.length > 0
                    ? detailOrderModal.items
                    : [
                        {
                          id: 'ITEM-1',
                          namaItem: detailOrderModal.Jenis_Pakaian,
                          jenisPakaian: detailOrderModal.Jenis_Pakaian,
                          kodeBahan: detailOrderModal.Kode_Bahan,
                          size: detailOrderModal.Size,
                          qty: detailOrderModal.Jumlah_Order,
                          hargaSatuan: detailOrderModal.Harga_Jual,
                          subtotal: detailOrderModal.Harga_Jual,
                          linkDesain: detailOrderModal.Link_Desain,
                          posisiPrint: 'Dada Depan',
                          catatanItem: detailOrderModal.Keterangan
                        }
                      ]
                  ).map((it, idx) => (
                    <div
                      key={it.id || idx}
                      className="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start gap-4 shadow-2xs"
                    >
                      {it.linkDesain ? (
                        <div className="w-20 h-20 rounded-lg border border-slate-300 overflow-hidden bg-slate-100 shrink-0">
                          <img src={it.linkDesain} alt="mockup" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-20 h-20 rounded-lg border border-dashed border-slate-300 bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                          <ImageIcon className="w-6 h-6" />
                        </div>
                      )}

                      <div className="flex-1 space-y-1">
                        <div className="font-bold text-slate-900 text-sm">{it.namaItem}</div>
                        <div className="text-slate-600">
                          <strong>Bahan Baku:</strong> {it.namaBahan || it.kodeBahan || '-'} {it.warna ? `• Warna: ${it.warna}` : ''}
                        </div>
                        <div className="text-slate-600">
                          <strong>Ukuran (Size):</strong> {it.size} • <strong>Jumlah:</strong> {it.qty} Pcs • <strong>Subtotal:</strong> Rp {it.subtotal.toLocaleString('id-ID')}
                        </div>
                        {it.posisiPrint && (
                          <div className="text-pink-700 font-semibold text-[11px]">
                            Posisi Cetak: {it.posisiPrint}
                          </div>
                        )}
                        {it.catatanItem && (
                          <div className="text-slate-500 italic">
                            Catatan: "{it.catatanItem}"
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 mt-4 flex items-center justify-between">
              <span className="font-bold text-slate-700 text-xs">
                Total Nilai: <strong className="text-emerald-700 text-sm">Rp {Math.round(detailOrderModal.Harga_Jual || 0).toLocaleString('id-ID')}</strong>
              </span>
              <button
                type="button"
                onClick={() => setDetailOrderModal(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL PREVIEW GAMBAR DESAIN HIGH-RES                                      */}
      {/* ========================================================================= */}
      {viewImageModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-4 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="font-bold text-slate-800 text-xs truncate">{viewImageModal.title}</h4>
              <button
                type="button"
                onClick={() => setViewImageModal({ isOpen: false, title: '', imageUrl: '' })}
                className="p-1 text-slate-400 hover:text-slate-600 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-hidden flex items-center justify-center bg-slate-100 rounded-xl p-2">
              <img src={viewImageModal.imageUrl} alt="preview" className="max-h-[60vh] max-w-full object-contain rounded" />
            </div>
            <div className="text-right pt-2">
              <button
                type="button"
                onClick={() => setViewImageModal({ isOpen: false, title: '', imageUrl: '' })}
                className="px-4 py-1.5 bg-slate-800 text-white font-bold text-xs rounded-lg"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL CETAK SPK PRODUKSI / SURAT JALAN (1 HALAMAN BERSIH)                */}
      {/* ========================================================================= */}
      {spkModalItem && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs z-50 flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-5 shadow-2xl relative my-auto border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <Printer className="w-5 h-5 text-emerald-600" />
                <h4 className="font-bold text-slate-800 text-sm">SPK Produksi: {spkModalItem.Kode_Order}</h4>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const win = window.open('', '_blank');
                    const el = document.getElementById('printable-spk-order');
                    if (win && el) {
                      win.document.write(`<html><head><title>SPK ${spkModalItem.Kode_Order}</title><style>@page{size:A4 portrait;margin:15mm;}body{font-family:sans-serif;font-size:11px;color:#1e293b;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #94a3b8;padding:6px;}</style></head><body>${el.innerHTML}<script>setTimeout(()=>{window.print();window.close();},300);</script></body></html>`);
                      win.document.close();
                    }
                  }}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak SPK</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSpkModalItem(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div id="printable-spk-order" className="bg-white p-5 border border-slate-300 rounded-xl text-slate-800 text-[11px] leading-relaxed">
              <div className="border-b-2 border-slate-800 pb-2 mb-3 flex justify-between items-start">
                <div>
                  <h1 className="text-base font-black tracking-wider uppercase m-0">{company.namaPerusahaan || 'ATRA KONVEKSI & TAILOR'}</h1>
                  <p className="text-[10px] text-slate-600 m-0">{company.alamat || 'Sentra Produksi Konveksi & Sablon Terintegrasi'}</p>
                </div>
                <div className="text-right">
                  <span className="inline-block px-2.5 py-1 bg-slate-900 text-white font-black text-xs rounded uppercase">SURAT PERINTAH KERJA (SPK)</span>
                  <p className="font-mono font-bold text-xs mt-1 text-slate-800 m-0">{spkModalItem.Kode_Order}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-2.5 rounded border border-slate-200 mb-3 text-[10.5px]">
                <div>
                  <p className="m-0"><strong>Pembeli / Customer:</strong> {spkModalItem.Nama_Pemesan || '-'} ({spkModalItem.No_Telepon || '-'})</p>
                  <p className="m-0 mt-0.5"><strong>Saluran / Marketplace:</strong> {spkModalItem.Channel_Penjualan || spkModalItem.Kategori_Pemesan} {spkModalItem.No_Pesanan_Marketplace ? `(#${spkModalItem.No_Pesanan_Marketplace})` : ''}</p>
                </div>
                <div>
                  <p className="m-0"><strong>Tanggal Masuk:</strong> {spkModalItem.Tanggal}</p>
                  <p className="m-0 mt-0.5"><strong>Status Saat Ini:</strong> {spkModalItem.Status}</p>
                </div>
              </div>

              <table className="w-full text-left border-collapse border border-slate-400 text-[10.5px] mb-3">
                <thead>
                  <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-400">
                    <th className="p-1.5 border border-slate-400 text-center w-8">No</th>
                    <th className="p-1.5 border border-slate-400">Nama Item & Jenis</th>
                    <th className="p-1.5 border border-slate-400">Bahan Baku & Warna</th>
                    <th className="p-1.5 border border-slate-400">Size / Ukuran</th>
                    <th className="p-1.5 border border-slate-400 text-center w-14">Qty</th>
                    <th className="p-1.5 border border-slate-400">Instruksi Sablon / Desain</th>
                  </tr>
                </thead>
                <tbody>
                  {(spkModalItem.items && spkModalItem.items.length > 0 ? spkModalItem.items : [
                    {
                      id: 'ITEM-1',
                      namaItem: spkModalItem.Jenis_Pakaian,
                      jenisPakaian: spkModalItem.Jenis_Pakaian,
                      kodeBahan: spkModalItem.Kode_Bahan,
                      warna: '-',
                      size: spkModalItem.Size,
                      qty: spkModalItem.Jumlah_Order,
                      posisiPrint: 'Dada Depan',
                      catatanItem: spkModalItem.Keterangan
                    }
                  ]).map((it, i) => (
                    <tr key={it.id || i}>
                      <td className="p-1.5 border border-slate-400 text-center">{i + 1}</td>
                      <td className="p-1.5 border border-slate-400 font-bold">{it.namaItem}</td>
                      <td className="p-1.5 border border-slate-400">{it.namaBahan || it.kodeBahan || '-'} {it.warna ? `(${it.warna})` : ''}</td>
                      <td className="p-1.5 border border-slate-400 font-bold">{it.size}</td>
                      <td className="p-1.5 border border-slate-400 text-center font-bold">{it.qty} Pcs</td>
                      <td className="p-1.5 border border-slate-400">
                        <div className="flex items-center gap-2">
                          {it.linkDesain && (
                            <img src={it.linkDesain} alt="mockup" className="w-10 h-10 object-cover rounded border border-slate-300 shrink-0" />
                          )}
                          <div>
                            <div className="font-semibold">{it.posisiPrint || '-'}</div>
                            {it.catatanItem && <div className="text-[9.5px] text-slate-600">{it.catatanItem}</div>}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50 font-bold border-t-2 border-slate-600">
                    <td colSpan={4} className="p-1.5 border border-slate-400 text-right uppercase">TOTAL POTONGAN:</td>
                    <td className="p-1.5 border border-slate-400 text-center font-black">{spkModalItem.Jumlah_Order} Pcs</td>
                    <td className="p-1.5 border border-slate-400"></td>
                  </tr>
                </tbody>
              </table>

              <div className="grid grid-cols-3 gap-4 mt-6 text-center text-[10px]">
                <div>
                  <p className="font-semibold text-slate-600 mb-8">Admin Order:</p>
                  <p className="border-t border-slate-400 pt-1 font-bold">( {currentUserName || 'Admin Konveksi'} )</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-600 mb-8">Kepala Produksi:</p>
                  <p className="border-t border-slate-400 pt-1 font-bold">( ............................. )</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-600 mb-8">Quality Control (QC):</p>
                  <p className="border-t border-slate-400 pt-1 font-bold">( ............................. )</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL PROSES PENGIRIMAN PESANAN (SINGLE & BATCH KOLEKTIF)                 */}
      {/* ========================================================================= */}
      {kirimModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs z-50 flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative my-auto border border-slate-200 animate-fadeIn">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shadow-xs">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">
                    {kirimModal.orders.length > 1
                      ? `Proses Pengiriman Kolektif (${kirimModal.orders.length} Pesanan)`
                      : `Proses Kirim Pesanan: ${kirimModal.orders[0]?.Kode_Order || ''}`}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Input rincian ekspedisi, resi, biaya kirim, dan update status ke Dalam Pengiriman.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setKirimModal(prev => ({ ...prev, isOpen: false, orders: [] }))}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleKirimSubmit} className="space-y-4 text-xs">
              {/* Daftar Pesanan yang Dipilih */}
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80">
                <div className="flex items-center justify-between text-slate-600 font-bold mb-2">
                  <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                    <Package className="w-3.5 h-3.5 text-sky-600" />
                    Pesanan Yang Akan Dikirim ({kirimModal.orders.length} Order)
                  </span>
                  <span className="text-emerald-700 font-extrabold text-[11px]">
                    Total Vol: {kirimModal.orders.reduce((sum, o) => sum + (Number(o.Jumlah_Order) || 0), 0)} Pcs
                  </span>
                </div>
                <div className="max-h-36 overflow-y-auto divide-y divide-slate-200/60 pr-1 space-y-1">
                  {kirimModal.orders.map(ord => (
                    <div key={ord.Kode_Order} className="pt-1.5 pb-1 flex items-center justify-between text-[11px]">
                      <div>
                        <span className="font-mono font-bold text-slate-800">{ord.Kode_Order}</span>
                        <span className="text-slate-500 ml-2 font-medium">• {ord.Nama_Pemesan || 'Customer'}</span>
                        <span className="text-slate-400 ml-1">({ord.Alamat_Pemesan || 'Alamat -'})</span>
                      </div>
                      <div className="font-semibold text-slate-700">
                        {ord.Jumlah_Order} pcs | Rp {Math.round(ord.Harga_Jual || 0).toLocaleString('id-ID')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Kurir & Resi */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1 text-[11px]">
                    Kurir / Ekspedisi Pengiriman <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={kirimModal.kurir}
                    onChange={e => setKirimModal(prev => ({ ...prev, kurir: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 text-xs font-semibold"
                  >
                    <option value="J&T Express">J&T Express</option>
                    <option value="JNE Express">JNE Express</option>
                    <option value="SiCepat Express">SiCepat Express</option>
                    <option value="AnterAja">AnterAja</option>
                    <option value="SPX (Shopee Xpress)">SPX (Shopee Xpress)</option>
                    <option value="Wahana Express">Wahana Express</option>
                    <option value="Lion Parcel">Lion Parcel</option>
                    <option value="ID Express">ID Express</option>
                    <option value="POS Indonesia">POS Indonesia</option>
                    <option value="Sentral Cargo">Sentral Cargo</option>
                    <option value="Indah Logistik Cargo">Indah Logistik Cargo</option>
                    <option value="Kurir Toko / Internal">Kurir Toko / Internal ATRA</option>
                    <option value="Ambil Sendiri di Tempat">Ambil Sendiri di Konveksi</option>
                    <option value="Lainnya">Lainnya...</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1 text-[11px]">
                    Nomor Resi / AWB <span className="text-slate-400 font-normal">(opsional jika ambil sendiri)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: JT1234567890 / 012200000000"
                    value={kirimModal.noResi}
                    onChange={e => setKirimModal(prev => ({ ...prev, noResi: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 text-xs font-mono"
                  />
                </div>
              </div>

              {/* Biaya Kirim & Metode Ongkir */}
              <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1 text-[11px]">
                      Total Biaya Kirim (Rp)
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={kirimModal.biayaKirim}
                      onChange={e => setKirimModal(prev => ({ ...prev, biayaKirim: e.target.value === '' ? '' : Number(e.target.value) }))}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 text-xs font-bold text-slate-800"
                    />
                    {kirimModal.orders.length > 1 && Number(kirimModal.biayaKirim) > 0 && (
                      <p className="text-[10px] text-sky-700 mt-1">
                        Alokasi: ~Rp {Math.round(Number(kirimModal.biayaKirim) / kirimModal.orders.length).toLocaleString('id-ID')} / pesanan
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1 text-[11px]">
                      Metode Pembayaran Ongkir
                    </label>
                    <select
                      value={kirimModal.metodeOngkir}
                      onChange={e => setKirimModal(prev => ({ ...prev, metodeOngkir: e.target.value as any }))}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 text-xs font-semibold"
                    >
                      <option value="dibayar_pelanggan">Dibayar Pembeli / Marketplace (Bukan Beban Konveksi)</option>
                      <option value="dibayar_konveksi">Ditanggung Konveksi (Beban Pengiriman Konveksi)</option>
                      <option value="cod">Bayar di Tempat (COD)</option>
                    </select>
                  </div>
                </div>

                {/* Akun Kas / Bank untuk Ongkir Konveksi */}
                {kirimModal.metodeOngkir === 'dibayar_konveksi' && Number(kirimModal.biayaKirim) > 0 && (
                  <div className="bg-sky-50/70 p-2.5 rounded-lg border border-sky-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex-1">
                      <label className="block text-sky-900 font-bold mb-1 text-[10.5px]">
                        Sumber Pembayaran Ongkir (Kas / Bank):
                      </label>
                      <select
                        value={kirimModal.akunBayarOngkir}
                        onChange={e => setKirimModal(prev => ({ ...prev, akunBayarOngkir: e.target.value }))}
                        className="w-full px-2.5 py-1.5 bg-white border border-sky-300 rounded-lg text-xs font-medium text-slate-800"
                      >
                        {kasBankAkunList.map(a => (
                          <option key={a.kode} value={a.kode}>
                            {a.kode} - {a.nama}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="text-[10px] text-sky-800 bg-white/80 p-2 rounded border border-sky-200 shrink-0 font-mono">
                      Jurnal: [D] 5211 Beban Kirim<br />
                      [K] {kirimModal.akunBayarOngkir} (Rp {Number(kirimModal.biayaKirim).toLocaleString('id-ID')})
                    </div>
                  </div>
                )}
              </div>

              {/* Tanggal Kirim & Catatan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1 text-[11px]">
                    Tanggal Kirim
                  </label>
                  <input
                    type="date"
                    value={kirimModal.tglKirim}
                    onChange={e => setKirimModal(prev => ({ ...prev, tglKirim: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1 text-[11px]">
                    Catatan Pengiriman (Opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="Instruksi khusus kurir, packing kayu, dll"
                    value={kirimModal.catatan}
                    onChange={e => setKirimModal(prev => ({ ...prev, catatan: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 text-xs"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setKirimModal(prev => ({ ...prev, isOpen: false, orders: [] }))}
                  className="px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl font-bold transition text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={kirimModal.submitting}
                  className="px-5 py-2 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white rounded-xl font-bold shadow-md transition flex items-center gap-1.5 text-xs"
                >
                  {kirimModal.submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Truck className="w-4 h-4" />}
                  <span>Konfirmasi & Ubah ke 'Dalam Pengiriman'</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL PENYELESAIAN PENGIRIMAN (TERKIRIM, RETUR, BATAL)                    */}
      {/* ========================================================================= */}
      {penyelesaianModal.isOpen && penyelesaianModal.order && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs z-50 flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl relative my-auto border border-slate-200 animate-fadeIn">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-xs ${
                    penyelesaianModal.tipe === 'TERKIRIM'
                      ? 'bg-emerald-100 text-emerald-700'
                      : penyelesaianModal.tipe === 'RETUR'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {penyelesaianModal.tipe === 'TERKIRIM' ? (
                    <CheckSquare className="w-5 h-5" />
                  ) : penyelesaianModal.tipe === 'RETUR' ? (
                    <RotateCcw className="w-5 h-5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">
                    {penyelesaianModal.tipe === 'TERKIRIM'
                      ? `Konfirmasi Barang Terkirim: ${penyelesaianModal.order.Kode_Order}`
                      : penyelesaianModal.tipe === 'RETUR'
                      ? `Proses Retur Pesanan: ${penyelesaianModal.order.Kode_Order}`
                      : `Pembatalan Pesanan: ${penyelesaianModal.order.Kode_Order}`}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Pelanggan: {penyelesaianModal.order.Nama_Pemesan || '-'} | Kurir: {penyelesaianModal.order.Kurir_Pengiriman || '-'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPenyelesaianModal(prev => ({ ...prev, isOpen: false, order: null }))}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePenyelesaianSubmit} className="space-y-4 text-xs">
              {/* Ringkasan Pesanan */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase">Jumlah Barang</span>
                  <div className="font-bold text-slate-800">{penyelesaianModal.order.Jumlah_Order} Pcs</div>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase">Jenis Pakaian</span>
                  <div className="font-semibold text-slate-800 truncate">{penyelesaianModal.order.Jenis_Pakaian || '-'}</div>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase">Nilai Penjualan</span>
                  <div className="font-bold text-emerald-700">Rp {Math.round(penyelesaianModal.order.Harga_Jual || 0).toLocaleString('id-ID')}</div>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase">DP Masuk</span>
                  <div className="font-bold text-indigo-700">Rp {Math.round(penyelesaianModal.order.DP || 0).toLocaleString('id-ID')}</div>
                </div>
              </div>

              {/* Tanggal */}
              <div>
                <label className="block text-slate-700 font-bold mb-1 text-[11px]">
                  {penyelesaianModal.tipe === 'TERKIRIM'
                    ? 'Tanggal Barang Diterima'
                    : penyelesaianModal.tipe === 'RETUR'
                    ? 'Tanggal Barang Diretur'
                    : 'Tanggal Pembatalan'}
                </label>
                <input
                  type="date"
                  value={penyelesaianModal.tgl}
                  onChange={e => setPenyelesaianModal(prev => ({ ...prev, tgl: e.target.value }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 text-xs"
                />
              </div>

              {/* KONDISI 1: TERKIRIM */}
              {penyelesaianModal.tipe === 'TERKIRIM' && (() => {
                const ch = getChannelAccountInfo(penyelesaianModal.order.Channel_Penjualan || penyelesaianModal.order.Kategori_Pemesan || '');
                return (
                  <div className="bg-emerald-50/80 p-3.5 rounded-xl border border-emerald-200 text-emerald-950 space-y-2 text-[11px]">
                    <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Konfirmasi Penyerahan Barang Sukses</span>
                    </div>
                    {ch.isMarketplace ? (
                      <div className="space-y-1.5 text-slate-600 leading-relaxed">
                        <p>
                          Pesanan via <strong>{ch.channelName}</strong>: Uang pembayaran pembeli saat ini masih tertahan di rekening escrow platform.
                        </p>
                        <div className="bg-white p-2.5 rounded-lg border border-emerald-300 font-mono text-[10.5px] text-slate-800 space-y-0.5">
                          <div className="font-bold text-slate-500 font-sans">Jurnal Escrow Otomatis (Poin 1.e):</div>
                          <div className="text-emerald-700">[D] {ch.akunPiutang} - {ch.namaPiutang} : Rp {Math.round(penyelesaianModal.order.Harga_Jual || 0).toLocaleString('id-ID')}</div>
                          <div className="text-indigo-700 pl-3">[K] 2107 - Hutang Escrow Marketplace : Rp {Math.round(penyelesaianModal.order.Harga_Jual || 0).toLocaleString('id-ID')}</div>
                        </div>
                        <p className="text-[10px] text-slate-400">
                          * Dana escrow dapat dicairkan ke kas/bank kapan saja melalui menu <strong>Pencairan Saldo Marketplace</strong>.
                        </p>
                      </div>
                    ) : (
                      <p className="text-slate-600 leading-relaxed">
                        Pesanan On-site / Custom: Pendapatan penjualan dan pengakuan pelunasan diakui sah ke pembukuan.
                      </p>
                    )}
                  </div>
                );
              })()}

              {/* KONDISI 2: RETUR */}
              {penyelesaianModal.tipe === 'RETUR' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1 text-[11px]">
                      Alasan Retur Pengiriman <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={penyelesaianModal.alasan}
                      onChange={e => setPenyelesaianModal(prev => ({ ...prev, alasan: e.target.value }))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 text-xs font-semibold"
                    >
                      <option value="">-- Pilih Alasan Retur --</option>
                      <option value="Alamat Tidak Ditemukan / Tidak Jelas">Alamat Tidak Ditemukan / Tidak Jelas</option>
                      <option value="Penerima Menolak Paket / Gagal COD">Penerima Menolak Paket / Gagal COD</option>
                      <option value="Rumah Kosong / Penerima Pindah">Rumah Kosong / Penerima Pindah</option>
                      <option value="Barang Cacat Jahit / Salah Ukuran (Klaim Pembeli)">Barang Cacat Jahit / Salah Ukuran (Klaim Pembeli)</option>
                      <option value="Ekspedisi Melewati Batas Waktu Antar">Ekspedisi Melewati Batas Waktu Antar</option>
                      <option value="Lainnya">Lainnya...</option>
                    </select>
                  </div>

                  {/* Masuk Stok BJ Notice */}
                  <div className="bg-amber-50/80 p-3 rounded-xl border border-amber-200 text-[11px] text-amber-950 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-amber-800">
                      <Package className="w-4 h-4 text-amber-600" />
                      <span>Masuk ke Stok Barang Jadi</span>
                    </div>
                    <p className="text-slate-600">
                      Fisik barang ({penyelesaianModal.order.Jumlah_Order} pcs {penyelesaianModal.order.Jenis_Pakaian}) akan otomatis didaftarkan dan ditambahkan ke <strong>Stok Barang Jadi (POS)</strong> kode <code>BJ-RETUR-{penyelesaianModal.order.Kode_Order}</code>.
                    </p>
                  </div>

                  {/* Re-order Checkbox */}
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={penyelesaianModal.buatOrderUlang}
                        onChange={e => setPenyelesaianModal(prev => ({ ...prev, buatOrderUlang: e.target.checked }))}
                        className="mt-0.5 rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                      />
                      <div>
                        <span className="font-bold text-slate-800 text-[11px]">
                          Buat Pesanan Baru Otomatis (Re-Order Produksi Ulang)
                        </span>
                        <p className="text-[10.5px] text-slate-500 mt-0.5">
                          Sistem akan membuat pesanan baru dengan status <strong>'Order'</strong> dan keterangan <code>Retur dari no order : {penyelesaianModal.order.Kode_Order}</code>, siap diproses cetak/jahit kembali.
                        </p>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {/* KONDISI 3: BATAL */}
              {penyelesaianModal.tipe === 'BATAL' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1 text-[11px]">
                      Alasan Pembatalan Pesanan <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Pembeli membatalkan pesanan / Gagal transaksi"
                      value={penyelesaianModal.alasan}
                      onChange={e => setPenyelesaianModal(prev => ({ ...prev, alasan: e.target.value }))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 text-xs"
                    />
                  </div>

                  {/* Akuntansi Batal & Masuk BJ */}
                  <div className="bg-rose-50/80 p-3 rounded-xl border border-rose-200 text-[11px] text-rose-950 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-rose-800">
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      <span>Perlakuan Akuntansi & Penyelamatan Stok Fisik</span>
                    </div>
                    <p className="text-slate-600">
                      Seluruh biaya produksi yang telah terjadi (Bahan, Print, Jahit) langsung dibebankan ke periode berjalan (Kerugian HPP Batal). Fisik barang ({penyelesaianModal.order.Jumlah_Order} pcs) dimasukkan ke <strong>Stok Barang Jadi</strong> untuk diobral / cuci gudang.
                    </p>
                  </div>

                  {/* DP Treatment */}
                  {Number(penyelesaianModal.order.DP) > 0 ? (
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                      <span className="font-bold text-slate-800 text-[11px] block">
                        Penyelesaian Uang Muka (DP: Rp {Number(penyelesaianModal.order.DP).toLocaleString('id-ID')}):
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 bg-white cursor-pointer hover:bg-slate-100">
                          <input
                            type="radio"
                            name="perlakuanDP"
                            value="HANGUS"
                            checked={penyelesaianModal.perlakuanDP === 'HANGUS'}
                            onChange={() => setPenyelesaianModal(prev => ({ ...prev, perlakuanDP: 'HANGUS' }))}
                            className="text-rose-600 focus:ring-rose-500"
                          />
                          <div>
                            <span className="font-bold text-slate-800 text-[11px]">DP Hangus</span>
                            <p className="text-[10px] text-slate-400">Kompensasi Konveksi (Akun 4203)</p>
                          </div>
                        </label>

                        <label className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 bg-white cursor-pointer hover:bg-slate-100">
                          <input
                            type="radio"
                            name="perlakuanDP"
                            value="REFUND"
                            checked={penyelesaianModal.perlakuanDP === 'REFUND'}
                            onChange={() => setPenyelesaianModal(prev => ({ ...prev, perlakuanDP: 'REFUND' }))}
                            className="text-rose-600 focus:ring-rose-500"
                          />
                          <div>
                            <span className="font-bold text-slate-800 text-[11px]">Refund DP</span>
                            <p className="text-[10px] text-slate-400">Kembalikan ke Customer</p>
                          </div>
                        </label>
                      </div>

                      {penyelesaianModal.perlakuanDP === 'REFUND' && (
                        <div className="pt-2">
                          <label className="block text-slate-700 font-bold mb-1 text-[10.5px]">
                            Akun Kas / Bank Pengembalian DP:
                          </label>
                          <select
                            value={penyelesaianModal.akunPengembalianDP}
                            onChange={e => setPenyelesaianModal(prev => ({ ...prev, akunPengembalianDP: e.target.value }))}
                            className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                          >
                            {kasBankAkunList.map(a => (
                              <option key={a.kode} value={a.kode}>
                                {a.kode} - {a.nama}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                      Pesanan ini tidak memiliki Uang Muka (DP = Rp 0). Tidak ada jurnal pengembalian dana yang perlu diproses.
                    </div>
                  )}
                </div>
              )}

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setPenyelesaianModal(prev => ({ ...prev, isOpen: false, order: null }))}
                  className="px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl font-bold transition text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={penyelesaianModal.submitting}
                  className={`px-5 py-2 text-white rounded-xl font-bold shadow-md transition flex items-center gap-1.5 text-xs ${
                    penyelesaianModal.tipe === 'TERKIRIM'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : penyelesaianModal.tipe === 'RETUR'
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {penyelesaianModal.submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : penyelesaianModal.tipe === 'TERKIRIM' ? (
                    <CheckSquare className="w-4 h-4" />
                  ) : penyelesaianModal.tipe === 'RETUR' ? (
                    <RotateCcw className="w-4 h-4" />
                  ) : (
                    <AlertTriangle className="w-4 h-4" />
                  )}
                  <span>
                    {penyelesaianModal.tipe === 'TERKIRIM'
                      ? 'Konfirmasi Barang Terkirim'
                      : penyelesaianModal.tipe === 'RETUR'
                      ? 'Konfirmasi Retur & Buat Order'
                      : 'Konfirmasi Pembatalan'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL PENCAIRAN SALDO ESCROW MARKETPLACE (Poin 1.e)                       */}
      {/* ========================================================================= */}
      {pencairanModal.isOpen && pencairanModal.orders.length > 0 && (() => {
        const totalGross = pencairanModal.orders.reduce((sum, o) => sum + (Number(o.Harga_Jual) || 0), 0);
        const adminFee = Math.max(0, Number(pencairanModal.biayaAdminTotal) || 0);
        const netCash = Math.max(0, totalGross - adminFee);
        const selectedBank = kasBankAkunList.find(a => a.kode === pencairanModal.akunKasBank) || { kode: '1103', nama: 'Bank BCA' };
        const mapping = getAccountMapping();

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto animate-fadeIn">
            <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden my-8">
              {/* Modal Header */}
              <div className="p-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <Coins className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black">
                      Pencairan Saldo Marketplace ({pencairanModal.orders.length} Pesanan)
                    </h3>
                    <p className="text-[11px] text-amber-100">
                      Transfer saldo escrow platform ke rekening kas/bank konveksi
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPencairanModal(prev => ({ ...prev, isOpen: false, orders: [] }))}
                  className="p-1 hover:bg-white/20 rounded-lg transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form
                onSubmit={e => {
                  e.preventDefault();
                  handleConfirmPencairanEscrow();
                }}
                className="p-5 space-y-4 text-xs"
              >
                {/* Orders Summary Chips */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1.5">
                    Daftar Pesanan yang Dicairkan:
                  </label>
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                    {pencairanModal.orders.map(o => (
                      <span
                        key={o.Kode_Order}
                        className="px-2 py-0.5 bg-white border border-slate-300 rounded text-[10.5px] font-semibold text-slate-700 flex items-center gap-1 shadow-2xs"
                      >
                        <span className="font-bold text-slate-900">{o.Kode_Order}</span>
                        <span className="text-slate-400">({o.Channel_Penjualan || o.Kategori_Pemesan || 'Marketplace'})</span>
                        <span className="text-emerald-700 font-bold">Rp {Math.round(o.Harga_Jual || 0).toLocaleString('id-ID')}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Calculation Cards */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-center">
                    <span className="text-[10.5px] text-amber-700 font-semibold block">Total Saldo Gross</span>
                    <span className="text-base font-black text-amber-900">
                      Rp {totalGross.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 text-center">
                    <span className="text-[10.5px] text-emerald-700 font-semibold block">Kas Bersih Diterima</span>
                    <span className="text-base font-black text-emerald-800">
                      Rp {netCash.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                {/* Input Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">
                      Tanggal Pencairan <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={pencairanModal.tglPencairan}
                      onChange={e => setPencairanModal(prev => ({ ...prev, tglPencairan: e.target.value }))}
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">
                      Rekening Bank Penerima <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={pencairanModal.akunKasBank}
                      onChange={e => setPencairanModal(prev => ({ ...prev, akunKasBank: e.target.value }))}
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 font-semibold"
                    >
                      {kasBankAkunList.map(a => (
                        <option key={a.kode} value={a.kode}>
                          {a.kode} - {a.nama}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">
                      Potongan Biaya Admin / Komisi (Opsional)
                    </label>
                    <input
                      type="number"
                      placeholder="0"
                      min="0"
                      value={pencairanModal.biayaAdminTotal}
                      onChange={e => setPencairanModal(prev => ({ ...prev, biayaAdminTotal: e.target.value }))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500"
                    />
                    <span className="text-[10px] text-slate-400 mt-0.5 block">
                      Diakui ke akun Beban Admin Marketplace (5210)
                    </span>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">
                      No. Referensi Penarikan / Ref
                    </label>
                    <input
                      type="text"
                      placeholder="cth: WDL-SHP-20260929"
                      value={pencairanModal.noReferensi}
                      onChange={e => setPencairanModal(prev => ({ ...prev, noReferensi: e.target.value }))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Catatan Pencairan
                  </label>
                  <input
                    type="text"
                    placeholder="cth: Pencairan saldo Shopee / Tokopedia periode September"
                    value={pencairanModal.catatan}
                    onChange={e => setPencairanModal(prev => ({ ...prev, catatan: e.target.value }))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                {/* Live Accounting Journal Preview */}
                <div className="bg-slate-900 text-slate-200 p-3.5 rounded-xl border border-slate-800 space-y-2 font-mono text-[11px]">
                  <div className="font-bold text-amber-400 flex items-center justify-between border-b border-slate-800 pb-1.5 font-sans">
                    <span className="flex items-center gap-1.5">
                      <Landmark className="w-3.5 h-3.5 text-amber-400" />
                      <span>Pratinjau Jurnal Akuntansi Otomatis:</span>
                    </span>
                    <span className="text-[10px] text-slate-400">Poin 1.e</span>
                  </div>

                  {/* Jurnal 1 */}
                  <div className="space-y-0.5 pt-1">
                    <div className="text-[10px] text-slate-400 font-sans font-bold">
                      Jurnal 1: Penerimaan Kas & Pengakuan Pendapatan
                    </div>
                    <div className="flex justify-between text-emerald-400">
                      <span>[D] {selectedBank.kode} - {selectedBank.nama}</span>
                      <span>Rp {netCash.toLocaleString('id-ID')}</span>
                    </div>
                    {adminFee > 0 && (
                      <div className="flex justify-between text-rose-300 pl-3">
                        <span>[D] {mapping.bebanAdminMarketplace || '5210'} - Beban Admin Marketplace</span>
                        <span>Rp {adminFee.toLocaleString('id-ID')}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-indigo-300 pl-3">
                      <span>[K] {mapping.pendapatanPenjualan || '4101'} - Pendapatan Penjualan Konveksi</span>
                      <span>Rp {totalGross.toLocaleString('id-ID')}</span>
                    </div>
                  </div>

                  {/* Jurnal 2 */}
                  <div className="space-y-0.5 pt-2 border-t border-slate-800">
                    <div className="text-[10px] text-slate-400 font-sans font-bold">
                      Jurnal 2: Eliminasi Akun Escrow (Hutang vs Piutang)
                    </div>
                    <div className="flex justify-between text-amber-300">
                      <span>[D] {mapping.hutangEscrow || '2107'} - Hutang Escrow Marketplace</span>
                      <span>Rp {totalGross.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between text-sky-300 pl-3">
                      <span>[K] Piutang Escrow Marketplace (Shopee/Tokopedia/TikTok)</span>
                      <span>Rp {totalGross.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                </div>

                {/* Modal Actions */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setPencairanModal(prev => ({ ...prev, isOpen: false, orders: [] }))}
                    className="px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl font-bold transition text-xs"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={pencairanModal.submitting}
                    className="px-5 py-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white rounded-xl font-bold shadow-md transition flex items-center gap-1.5 text-xs"
                  >
                    {pencairanModal.submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    <span>Konfirmasi Pencairan Dana</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* ========================================================= */}
      {/* MODAL PILIH MOCKUP DARI DAFTAR/GALERI                    */}
      {/* ========================================================= */}
      {mockupPickerModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-5 shadow-2xl relative my-auto border border-slate-200 flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-xl shadow-xs">
                  <Palette className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-800">
                    Pilih Desain / Mockup dari Galeri
                  </h3>
                  <p className="text-xs text-slate-500">
                    Pilih gambar mockup siap cetak untuk Item #{((mockupPickerModal.targetSubItemIdx ?? 0) + 1)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMockupPickerModal({ isOpen: false, targetSubItemIdx: null })}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 mb-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari mockup berdasarkan nama / jenis / tag..."
                  value={pickerSearch}
                  onChange={e => setPickerSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
                {['all', 'Kaos', 'Hoodie / Jaket', 'Polo Bordir', 'Jersey', 'Streetwear'].map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPickerCategory(cat)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                      pickerCategory === cat
                        ? 'bg-amber-500 text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat === 'all' ? 'Semua' : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Gallery Grid */}
            <div className="overflow-y-auto flex-1 pr-1">
              {filteredPickerMockups.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <Palette className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                  <p className="font-semibold text-slate-600">Tidak ada mockup yang sesuai filter.</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Anda bisa menambahkan mockup baru melalui menu "Daftar Mockup Gambar" di sidebar.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {filteredPickerMockups.map(m => (
                    <div
                      key={m.id}
                      onClick={() => handleSelectMockupForSubItem(m)}
                      className="group border border-slate-200 hover:border-amber-400 hover:ring-2 hover:ring-amber-300/40 rounded-xl overflow-hidden bg-white cursor-pointer transition shadow-2xs hover:shadow-md flex flex-col"
                    >
                      <div className="relative aspect-square bg-slate-100 overflow-hidden">
                        <img
                          src={m.imageUrl}
                          alt={m.nama}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                        />
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-black/60 text-white backdrop-blur-xs">
                          {m.kategori}
                        </span>
                      </div>
                      <div className="p-2.5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="font-bold text-xs text-slate-800 line-clamp-1 group-hover:text-amber-700">
                            {m.nama}
                          </div>
                          <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                            {m.posisiPrint || 'Posisi standar'}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="mt-2 w-full py-1 text-[11px] font-bold rounded-lg bg-amber-50 group-hover:bg-amber-500 text-amber-800 group-hover:text-white transition flex items-center justify-center gap-1"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Pilih Mockup</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-slate-200 pt-3 mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>Menampilkan {filteredPickerMockups.length} mockup tersedia</span>
              <button
                type="button"
                onClick={() => setMockupPickerModal({ isOpen: false, targetSubItemIdx: null })}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition"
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
        title="Hapus Pesanan"
        message={`Apakah Anda yakin ingin menghapus pesanan ${deleteModal.kodeOrder}?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModal({ isOpen: false, kodeOrder: null })}
      />

      {/* Delete Single Incoming Marketplace Order Modal */}
      <ConfirmModal
        isOpen={deleteIncomingModal.isOpen}
        title="Hapus Pesanan Masuk Marketplace"
        message={`Apakah Anda yakin ingin menghapus pesanan masuk #${deleteIncomingModal.noPesanan} (${deleteIncomingModal.id})? Data yang dihapus tidak akan dicatat ke sistem produksi.`}
        confirmText="Hapus Pesanan"
        confirmButtonClass="bg-rose-600 hover:bg-rose-700 text-white"
        onConfirm={handleConfirmDeleteIncoming}
        onCancel={() => setDeleteIncomingModal({ isOpen: false, id: '', noPesanan: '' })}
      />

      {/* Clear All Dummy Marketplace Orders Modal */}
      <ConfirmModal
        isOpen={clearDummyMarketplaceModalOpen}
        title="Hapus Semua Data Dummy Marketplace"
        message="Apakah Anda yakin ingin menghapus seluruh pesanan contoh/dummy marketplace (INC-SHP-001, INC-TKP-002, INC-TIK-003)? Pesanan riil yang Anda import atau tarik lewat API tidak akan terhapus."
        confirmText="Ya, Hapus Data Dummy"
        confirmButtonClass="bg-rose-600 hover:bg-rose-700 text-white"
        onConfirm={handleConfirmClearDummyMarketplace}
        onCancel={() => setClearDummyMarketplaceModalOpen(false)}
      />

      {/* Modal Import Excel / CSV Marketplace (Opsi 1) */}
      <MarketplaceImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={() => {
          loadAllData();
          setActiveTopTab('cek-marketplace');
        }}
        showToast={showToast}
      />

      {/* Modal Pengaturan Kredensial API & Webhook Marketplace (Opsi 2) */}
      <MarketplaceApiConfigModal
        isOpen={isApiConfigModalOpen}
        onClose={() => setIsApiConfigModalOpen(false)}
        showToast={showToast}
      />
    </div>
  );
};
