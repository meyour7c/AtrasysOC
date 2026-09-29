import React, { useState, useEffect, useMemo } from 'react';
import {
  FileText,
  Truck,
  Calendar,
  AlertCircle,
  Plus,
  Search,
  DollarSign,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  Clock,
  Ban,
  Receipt,
  RotateCcw,
  Layers,
  ChevronRight,
  Filter,
  Eye,
  FileCheck,
  ShieldAlert,
  Trash2
} from 'lucide-react';
import {
  InvoiceItem,
  InvoiceLineItem,
  BillItem,
  BillLineItem,
  CicilanPembayaranItem,
  AgingScheduleRow,
  AgingScheduleSummary,
  SubLedgerMutationRow,
  OrderItem,
  PengadaanItem
} from '../types';
import {
  getInvoiceList,
  simpanInvoice,
  batalInvoice,
  getBillList,
  simpanBill,
  batalBill,
  getCicilanList,
  simpanCicilanPembayaran,
  batalCicilanPembayaran,
  getAgingSchedule,
  getSubLedgerData,
  getListAkun,
  getAccountMapping,
  getOrderList,
  getPengadaanList,
  hapusSemuaDataHutangPiutang
} from '../services/store';

interface HutangPiutangViewProps {
  showToast: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
  currentUserRole?: string;
  currentUserName?: string;
}

type TabType = 'INVOICE_AR' | 'BILL_AP' | 'AGING_SCHEDULE' | 'SUB_LEDGER';

export const HutangPiutangView: React.FC<HutangPiutangViewProps> = ({
  showToast,
  currentUserRole = 'Staff Keuangan',
  currentUserName = 'Admin'
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('INVOICE_AR');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Data lists
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [bills, setBills] = useState<BillItem[]>([]);
  const [cicilanList, setCicilanList] = useState<CicilanPembayaranItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [pengadaanList, setPengadaanList] = useState<PengadaanItem[]>([]);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'UNPAID' | 'PARTIAL' | 'PAID' | 'CANCELLED'>('ALL');

  // Modals
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isBillModalOpen, setIsBillModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<{ type: 'INVOICE' | 'BILL' | 'PAYMENT'; id: string; ref: string } | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  // Payment Modal State
  const [paymentTarget, setPaymentTarget] = useState<{
    tipe: 'PIUTANG' | 'HUTANG';
    id: string;
    nomorRef: string;
    namaEntitas: string;
    totalTagihan: number;
    totalDibayar: number;
    sisaTagihan: number;
  } | null>(null);
  const [paymentNominal, setPaymentNominal] = useState<number>(0);
  const [paymentTanggal, setPaymentTanggal] = useState<string>(new Date().toISOString().slice(0, 10));
  const [paymentAkunKas, setPaymentAkunKas] = useState<string>('1101');
  const [paymentMetode, setPaymentMetode] = useState<string>('Transfer Bank BCA');
  const [paymentBukti, setPaymentBukti] = useState<string>('');
  const [paymentCatatan, setPaymentCatatan] = useState<string>('');

  // Aging Schedule State
  const [agingType, setAgingType] = useState<'AR' | 'AP'>('AR');
  const [agingCutoff, setAgingCutoff] = useState<string>(new Date().toISOString().slice(0, 10));

  // Sub-ledger State
  const [subledgerType, setSubledgerType] = useState<'AR' | 'AP'>('AR');
  const [selectedEntitas, setSelectedEntitas] = useState<string>('');
  const [subledgerStartDate, setSubledgerStartDate] = useState<string>('');
  const [subledgerEndDate, setSubledgerEndDate] = useState<string>('');

  // Form New Invoice State
  const [formInvoice, setFormInvoice] = useState<{
    nomorInvoice: string;
    tanggalInvoice: string;
    tanggalJatuhTempo: string;
    terminPembayaran: 'COD' | 'NET 7' | 'NET 14' | 'NET 30' | 'NET 60' | 'CUSTOM';
    namaPelanggan: string;
    kontakPelanggan: string;
    alamatPelanggan: string;
    kodeRef: string;
    deskripsi: string;
    items: InvoiceLineItem[];
    diskon: number;
    pajakPersen: number;
    uangMuka: number;
    akunKasDP: string;
  }>({
    nomorInvoice: `INV-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 900) + 100)}`,
    tanggalInvoice: new Date().toISOString().slice(0, 10),
    tanggalJatuhTempo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    terminPembayaran: 'NET 30',
    namaPelanggan: '',
    kontakPelanggan: '',
    alamatPelanggan: '',
    kodeRef: '',
    deskripsi: 'Pesanan Jahit Konveksi Seragam',
    items: [
      { id: '1', deskripsi: 'Jasa Jahit & Finishing Kaos Polo', qty: 100, satuan: 'Pcs', hargaSatuan: 45000, subtotal: 4500000 }
    ],
    diskon: 0,
    pajakPersen: 0,
    uangMuka: 0,
    akunKasDP: '1101'
  });

  // Form New Bill State
  const [formBill, setFormBill] = useState<{
    nomorTagihan: string;
    nomorSuratJalan: string;
    tanggalTagihan: string;
    tanggalJatuhTempo: string;
    terminPembayaran: 'COD' | 'NET 7' | 'NET 14' | 'NET 30' | 'NET 60' | 'CUSTOM';
    namaSupplier: string;
    kontakSupplier: string;
    kodeRef: string;
    deskripsi: string;
    items: BillLineItem[];
    diskon: number;
    pajakPersen: number;
    uangMuka: number;
    akunKasDP: string;
  }>({
    nomorTagihan: `BILL-SUP-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 900) + 100)}`,
    nomorSuratJalan: `SJ-${Math.floor(Math.random() * 9000) + 1000}`,
    tanggalTagihan: new Date().toISOString().slice(0, 10),
    tanggalJatuhTempo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    terminPembayaran: 'NET 30',
    namaSupplier: '',
    kontakSupplier: '',
    kodeRef: '',
    deskripsi: 'Pengadaan Kain Katun Combed 30s',
    items: [
      { id: '1', deskripsi: 'Kain Katun Combed 30s Hitam Reaktif', qty: 2, satuan: 'Roll', hargaSatuan: 2200000, subtotal: 4400000 }
    ],
    diskon: 0,
    pajakPersen: 0,
    uangMuka: 0,
    akunKasDP: '1101'
  });

  // Load Data
  useEffect(() => {
    setInvoices(getInvoiceList());
    setBills(getBillList());
    setCicilanList(getCicilanList());
    setOrders(getOrderList());
    setPengadaanList(getPengadaanList());
  }, [refreshTrigger]);

  const allAkun = useMemo(() => getListAkun().filter(a => a.headerDetail !== 'Header'), []);
  const kasBankAkun = useMemo(() => allAkun.filter(a => a.kategori === 'Aset' && (a.kode.startsWith('1101') || a.kode.startsWith('1102') || a.kode.startsWith('1103') || a.nama.toLowerCase().includes('kas') || a.nama.toLowerCase().includes('bank'))), [allAkun]);

  // Invoice calculations
  const invoiceSubtotal = useMemo(() => {
    return formInvoice.items.reduce((sum, item) => sum + (Number(item.subtotal) || 0), 0);
  }, [formInvoice.items]);

  const invoicePajakNominal = useMemo(() => {
    const afterDiscount = Math.max(0, invoiceSubtotal - (Number(formInvoice.diskon) || 0));
    return (afterDiscount * (Number(formInvoice.pajakPersen) || 0)) / 100;
  }, [invoiceSubtotal, formInvoice.diskon, formInvoice.pajakPersen]);

  const invoiceTotalTagihan = useMemo(() => {
    const afterDiscount = Math.max(0, invoiceSubtotal - (Number(formInvoice.diskon) || 0));
    return afterDiscount + invoicePajakNominal;
  }, [invoiceSubtotal, formInvoice.diskon, invoicePajakNominal]);

  // Bill calculations
  const billSubtotal = useMemo(() => {
    return formBill.items.reduce((sum, item) => sum + (Number(item.subtotal) || 0), 0);
  }, [formBill.items]);

  const billPajakNominal = useMemo(() => {
    const afterDiscount = Math.max(0, billSubtotal - (Number(formBill.diskon) || 0));
    return (afterDiscount * (Number(formBill.pajakPersen) || 0)) / 100;
  }, [billSubtotal, formBill.diskon, formBill.pajakPersen]);

  const billTotalTagihan = useMemo(() => {
    const afterDiscount = Math.max(0, billSubtotal - (Number(formBill.diskon) || 0));
    return afterDiscount + billPajakNominal;
  }, [billSubtotal, formBill.diskon, billPajakNominal]);

  // Aging Schedule Data
  const agingData = useMemo(() => {
    return getAgingSchedule(agingType, agingCutoff);
  }, [agingType, agingCutoff, refreshTrigger]);

  // Sub-ledger Data
  const subledgerData = useMemo(() => {
    return getSubLedgerData(subledgerType, selectedEntitas, subledgerStartDate, subledgerEndDate);
  }, [subledgerType, selectedEntitas, subledgerStartDate, subledgerEndDate, refreshTrigger]);

  // Sync selected entity if not selected
  useEffect(() => {
    if (subledgerData.entitasList.length > 0 && !selectedEntitas) {
      setSelectedEntitas(subledgerData.entitasList[0]);
    }
  }, [subledgerData.entitasList, selectedEntitas]);

  // Filtered Invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      const matchSearch =
        inv.nomorInvoice.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.namaPelanggan.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.deskripsi.toLowerCase().includes(searchTerm.toLowerCase());
      const matchStatus = statusFilter === 'ALL' || inv.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [invoices, searchTerm, statusFilter]);

  // Filtered Bills
  const filteredBills = useMemo(() => {
    return bills.filter(bill => {
      const matchSearch =
        bill.nomorTagihan.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bill.namaSupplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bill.deskripsi.toLowerCase().includes(searchTerm.toLowerCase());
      const matchStatus = statusFilter === 'ALL' || bill.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [bills, searchTerm, statusFilter]);

  // Handlers for Invoice Items
  const handleAddInvoiceItem = () => {
    setFormInvoice(prev => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: String(Date.now()),
          deskripsi: '',
          qty: 1,
          satuan: 'Pcs',
          hargaSatuan: 0,
          subtotal: 0
        }
      ]
    }));
  };

  const handleUpdateInvoiceItem = (index: number, field: keyof InvoiceLineItem, value: any) => {
    setFormInvoice(prev => {
      const newItems = [...prev.items];
      const item = { ...newItems[index], [field]: value };
      if (field === 'qty' || field === 'hargaSatuan') {
        const qty = field === 'qty' ? Number(value) || 0 : Number(item.qty) || 0;
        const harga = field === 'hargaSatuan' ? Number(value) || 0 : Number(item.hargaSatuan) || 0;
        item.subtotal = qty * harga;
      }
      newItems[index] = item;
      return { ...prev, items: newItems };
    });
  };

  const handleRemoveInvoiceItem = (index: number) => {
    if (formInvoice.items.length <= 1) {
      showToast('Minimal harus ada 1 baris item.', 'warning');
      return;
    }
    setFormInvoice(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  // Handlers for Bill Items
  const handleAddBillItem = () => {
    setFormBill(prev => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: String(Date.now()),
          deskripsi: '',
          qty: 1,
          satuan: 'Roll',
          hargaSatuan: 0,
          subtotal: 0
        }
      ]
    }));
  };

  const handleUpdateBillItem = (index: number, field: keyof BillLineItem, value: any) => {
    setFormBill(prev => {
      const newItems = [...prev.items];
      const item = { ...newItems[index], [field]: value };
      if (field === 'qty' || field === 'hargaSatuan') {
        const qty = field === 'qty' ? Number(value) || 0 : Number(item.qty) || 0;
        const harga = field === 'hargaSatuan' ? Number(value) || 0 : Number(item.hargaSatuan) || 0;
        item.subtotal = qty * harga;
      }
      newItems[index] = item;
      return { ...prev, items: newItems };
    });
  };

  const handleRemoveBillItem = (index: number) => {
    if (formBill.items.length <= 1) {
      showToast('Minimal harus ada 1 baris item.', 'warning');
      return;
    }
    setFormBill(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  // Submit Invoice (Strict Double-Entry Locked)
  const handleSubmitInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formInvoice.namaPelanggan.trim()) {
      showToast('Nama Pelanggan wajib diisi.', 'error');
      return;
    }
    if (invoiceTotalTagihan <= 0) {
      showToast('Total Tagihan Invoice harus lebih besar dari 0 (Strict Double-Entry).', 'error');
      return;
    }

    const res = simpanInvoice({
      nomorInvoice: formInvoice.nomorInvoice,
      tanggalInvoice: formInvoice.tanggalInvoice,
      tanggalJatuhTempo: formInvoice.tanggalJatuhTempo,
      terminPembayaran: formInvoice.terminPembayaran,
      namaPelanggan: formInvoice.namaPelanggan,
      kontakPelanggan: formInvoice.kontakPelanggan,
      alamatPelanggan: formInvoice.alamatPelanggan,
      kodeRef: formInvoice.kodeRef,
      deskripsi: formInvoice.deskripsi,
      items: formInvoice.items,
      subtotal: invoiceSubtotal,
      diskon: formInvoice.diskon,
      pajak: invoicePajakNominal,
      totalTagihan: invoiceTotalTagihan,
      uangMuka: formInvoice.uangMuka,
      akunKasDP: formInvoice.akunKasDP,
      userName: currentUserName
    });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      setIsInvoiceModalOpen(false);
      setRefreshTrigger(prev => prev + 1);
      // Reset form
      setFormInvoice({
        nomorInvoice: `INV-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 900) + 100)}`,
        tanggalInvoice: new Date().toISOString().slice(0, 10),
        tanggalJatuhTempo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        terminPembayaran: 'NET 30',
        namaPelanggan: '',
        kontakPelanggan: '',
        alamatPelanggan: '',
        kodeRef: '',
        deskripsi: 'Pesanan Jahit Konveksi',
        items: [
          { id: '1', deskripsi: 'Jasa Jahit & Finishing Kaos Polo', qty: 100, satuan: 'Pcs', hargaSatuan: 45000, subtotal: 4500000 }
        ],
        diskon: 0,
        pajakPersen: 0,
        uangMuka: 0,
        akunKasDP: '1101'
      });
    } else {
      showToast(res.message, 'error');
    }
  };

  // Submit Bill (Strict Double-Entry Locked)
  const handleSubmitBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formBill.namaSupplier.trim()) {
      showToast('Nama Supplier Kain wajib diisi.', 'error');
      return;
    }
    if (billTotalTagihan <= 0) {
      showToast('Total Tagihan Supplier harus lebih besar dari 0 (Strict Double-Entry).', 'error');
      return;
    }

    const res = simpanBill({
      nomorTagihan: formBill.nomorTagihan,
      nomorSuratJalan: formBill.nomorSuratJalan,
      tanggalTagihan: formBill.tanggalTagihan,
      tanggalJatuhTempo: formBill.tanggalJatuhTempo,
      terminPembayaran: formBill.terminPembayaran,
      namaSupplier: formBill.namaSupplier,
      kontakSupplier: formBill.kontakSupplier,
      kodeRef: formBill.kodeRef,
      deskripsi: formBill.deskripsi,
      items: formBill.items,
      subtotal: billSubtotal,
      diskon: formBill.diskon,
      pajak: billPajakNominal,
      totalTagihan: billTotalTagihan,
      uangMuka: formBill.uangMuka,
      akunKasDP: formBill.akunKasDP,
      userName: currentUserName
    });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      setIsBillModalOpen(false);
      setRefreshTrigger(prev => prev + 1);
      // Reset form
      setFormBill({
        nomorTagihan: `BILL-SUP-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 900) + 100)}`,
        nomorSuratJalan: `SJ-${Math.floor(Math.random() * 9000) + 1000}`,
        tanggalTagihan: new Date().toISOString().slice(0, 10),
        tanggalJatuhTempo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        terminPembayaran: 'NET 30',
        namaSupplier: '',
        kontakSupplier: '',
        kodeRef: '',
        deskripsi: 'Pengadaan Bahan Baku Kain',
        items: [
          { id: '1', deskripsi: 'Kain Katun Combed 30s Hitam', qty: 2, satuan: 'Roll', hargaSatuan: 2200000, subtotal: 4400000 }
        ],
        diskon: 0,
        pajakPersen: 0,
        uangMuka: 0,
        akunKasDP: '1101'
      });
    } else {
      showToast(res.message, 'error');
    }
  };

  // Open Payment Modal
  const handleOpenPayment = (target: {
    tipe: 'PIUTANG' | 'HUTANG';
    id: string;
    nomorRef: string;
    namaEntitas: string;
    totalTagihan: number;
    totalDibayar: number;
    sisaTagihan: number;
  }) => {
    setPaymentTarget(target);
    setPaymentNominal(target.sisaTagihan);
    setPaymentTanggal(new Date().toISOString().slice(0, 10));
    setPaymentBukti(`PAY-${target.nomorRef}-${Math.floor(Math.random() * 900) + 100}`);
    setPaymentCatatan(`Pelunasan cicilan untuk ${target.nomorRef} - ${target.namaEntitas}`);
    setIsPaymentModalOpen(true);
  };

  // Submit Payment (Partial or Full)
  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentTarget) return;

    if (paymentNominal <= 0) {
      showToast('Nominal pembayaran harus lebih besar dari 0.', 'error');
      return;
    }
    if (paymentNominal > paymentTarget.sisaTagihan) {
      showToast(`Nominal pembayaran melebihi sisa tagihan (Maksimal: Rp ${paymentTarget.sisaTagihan.toLocaleString('id-ID')}).`, 'error');
      return;
    }

    const res = simpanCicilanPembayaran({
      tipe: paymentTarget.tipe,
      targetId: paymentTarget.id,
      nominalBayar: paymentNominal,
      tanggalBayar: paymentTanggal,
      akunKasBank: paymentAkunKas,
      metodeBayar: paymentMetode,
      nomorBukti: paymentBukti,
      catatan: paymentCatatan,
      userName: currentUserName
    });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      setIsPaymentModalOpen(false);
      setRefreshTrigger(prev => prev + 1);
    } else {
      showToast(res.message, 'error');
    }
  };

  // Handle Cancellation (Audit Trail / Storno Reversal)
  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    if (!cancelReason.trim()) {
      showToast('Alasan pembatalan (Storno) wajib diisi untuk Audit Trail.', 'error');
      return;
    }

    let res: { status: 'success' | 'error'; message: string };
    if (cancelTarget.type === 'INVOICE') {
      res = batalInvoice(cancelTarget.id, cancelReason, currentUserName);
    } else if (cancelTarget.type === 'BILL') {
      res = batalBill(cancelTarget.id, cancelReason, currentUserName);
    } else {
      res = batalCicilanPembayaran(cancelTarget.id, cancelReason, currentUserName);
    }

    if (res.status === 'success') {
      showToast(res.message, 'success');
      setIsCancelModalOpen(false);
      setCancelTarget(null);
      setCancelReason('');
      setRefreshTrigger(prev => prev + 1);
    } else {
      showToast(res.message, 'error');
    }
  };

  // Kosongkan Seluruh Data AR / AP
  const handleClearAllData = () => {
    const res = hapusSemuaDataHutangPiutang();
    showToast(res.message, 'success');
    setIsClearModalOpen(false);
    setRefreshTrigger(prev => prev + 1);
  };

  // Render Status Badge
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'PAID':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
            <CheckCircle2 className="w-3 h-3" /> Lunas (Paid)
          </span>
        );
      case 'PARTIAL':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
            <Clock className="w-3 h-3" /> Cicilan (Partial)
          </span>
        );
      case 'UNPAID':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
            <AlertCircle className="w-3 h-3" /> Belum Dibayar
          </span>
        );
      case 'CANCELLED':
      case 'REVERSED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400 line-through">
            <Ban className="w-3 h-3" /> Dibatalkan (Storno)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
            {status}
          </span>
        );
    }
  };

  // Render Risk Level Badge for Aging
  const renderRiskBadge = (risk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL') => {
    switch (risk) {
      case 'CRITICAL':
        return (
          <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-600 text-white animate-pulse">
            CRITICAL (&gt;90 Hari)
          </span>
        );
      case 'HIGH':
        return (
          <span className="px-2 py-0.5 rounded text-xs font-bold bg-orange-500 text-white">
            HIGH (61-90 Hari)
          </span>
        );
      case 'MEDIUM':
        return (
          <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-500 text-white">
            MEDIUM (1-60 Hari)
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-600 text-white">
            LOW (Lancar)
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner & Title */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 rounded-2xl shadow-xl border border-indigo-900/40 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-2 border border-indigo-500/30">
              <Receipt className="w-3.5 h-3.5" /> Modul Keuangan Standar Akuntansi
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight flex items-center gap-3">
              Modul Hutang & Piutang (AR & AP)
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Pencatatan Invoice pelanggan, Tagihan supplier kain, Laporan Umur Piutang (Aging Schedule), dan Buku Pembantu (Sub-Ledger) dengan validasi Strict Double-Entry & Audit Trail Immutability.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsInvoiceModalOpen(true)}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-emerald-950/40 transition flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Terbitkan Invoice (AR)
            </button>
            <button
              onClick={() => setIsBillModalOpen(true)}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-950/40 transition flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Catat Tagihan Supplier (AP)
            </button>
            {(invoices.length > 0 || bills.length > 0 || cicilanList.length > 0) && (
              <button
                onClick={() => setIsClearModalOpen(true)}
                className="px-3.5 py-2.5 bg-rose-700/80 hover:bg-rose-600 text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5 cursor-pointer"
                title="Hapus / Kosongkan Seluruh Data Hutang & Piutang"
              >
                <Trash2 className="w-3.5 h-3.5" /> Kosongkan Data
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-t-xl px-4 pt-2 shadow-sm overflow-x-auto">
        <button
          onClick={() => setActiveTab('INVOICE_AR')}
          className={`px-5 py-3.5 text-sm font-bold border-b-2 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'INVOICE_AR'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <ArrowUpRight className="w-4 h-4 text-emerald-500" />
          <span>Piutang Pelanggan (AR - Invoice)</span>
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-black">
            {invoices.filter(i => i.status !== 'CANCELLED').length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('BILL_AP')}
          className={`px-5 py-3.5 text-sm font-bold border-b-2 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'BILL_AP'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <ArrowDownLeft className="w-4 h-4 text-rose-500" />
          <span>Hutang Supplier (AP - Tagihan)</span>
          <span className="ml-1.5 px-2 py-0.5 rounded-full text-xs bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 font-black">
            {bills.filter(b => b.status !== 'CANCELLED').length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('AGING_SCHEDULE')}
          className={`px-5 py-3.5 text-sm font-bold border-b-2 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'AGING_SCHEDULE'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Clock className="w-4 h-4 text-amber-500" />
          <span>Laporan Umur Piutang / Hutang (Aging)</span>
        </button>

        <button
          onClick={() => setActiveTab('SUB_LEDGER')}
          className={`px-5 py-3.5 text-sm font-bold border-b-2 transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'SUB_LEDGER'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Layers className="w-4 h-4 text-indigo-500" />
          <span>Buku Pembantu (Sub-Ledger)</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: INVOICES (AR - PIUTANG PELANGGAN) */}
      {/* ========================================================================= */}
      {activeTab === 'INVOICE_AR' && (
        <div className="space-y-4">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase">Total Nilai Faktur AR</p>
              <p className="text-xl font-black text-slate-900 dark:text-white mt-1">
                Rp {invoices.filter(i => i.status !== 'CANCELLED').reduce((s, i) => s + i.totalTagihan, 0).toLocaleString('id-ID')}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {invoices.filter(i => i.status !== 'CANCELLED').length} dokumen faktur aktif
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <p className="text-xs font-semibold text-emerald-600 uppercase">Sudah Diterima (Pelunasan)</p>
              <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                Rp {invoices.filter(i => i.status !== 'CANCELLED').reduce((s, i) => s + i.totalDibayar, 0).toLocaleString('id-ID')}
              </p>
              <p className="text-xs text-slate-400 mt-1">Uang masuk via Kas & Bank</p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <p className="text-xs font-semibold text-rose-600 uppercase">Sisa Piutang Berjalan (Outstanding)</p>
              <p className="text-xl font-black text-rose-600 dark:text-rose-400 mt-1">
                Rp {invoices.filter(i => i.status !== 'CANCELLED').reduce((s, i) => s + i.sisaTagihan, 0).toLocaleString('id-ID')}
              </p>
              <p className="text-xs text-slate-400 mt-1">Belum dilunasi oleh pelanggan</p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <p className="text-xs font-semibold text-amber-600 uppercase">Faktur Jatuh Tempo (Overdue)</p>
              <p className="text-xl font-black text-amber-600 dark:text-amber-400 mt-1">
                {invoices.filter(i => i.status !== 'CANCELLED' && i.status !== 'PAID' && new Date(i.tanggalJatuhTempo) < new Date()).length} Faktur
              </p>
              <p className="text-xs text-slate-400 mt-1">Perlu follow-up penagihan</p>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Cari nomor invoice, pelanggan..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <Filter className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-semibold text-slate-500">Status:</span>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as any)}
                className="px-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ALL">Semua Status</option>
                <option value="UNPAID">Belum Dibayar</option>
                <option value="PARTIAL">Cicilan (Sebagian)</option>
                <option value="PAID">Lunas</option>
                <option value="CANCELLED">Dibatalkan (Storno)</option>
              </select>
            </div>
          </div>

          {/* Invoice Table */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-200 text-xs uppercase font-bold border-b border-slate-200 dark:border-slate-700">
                    <th className="py-3 px-4">No. Invoice & Ref</th>
                    <th className="py-3 px-4">Pelanggan</th>
                    <th className="py-3 px-4">Tgl & Jatuh Tempo</th>
                    <th className="py-3 px-4 text-right">Total Tagihan</th>
                    <th className="py-3 px-4 text-right">Sudah Dibayar</th>
                    <th className="py-3 px-4 text-right">Sisa Piutang</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Aksi & Cicilan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/60">
                  {filteredInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        Tidak ada data invoice piutang yang sesuai.
                      </td>
                    </tr>
                  ) : (
                    filteredInvoices.map(inv => {
                      const isOverdue = inv.status !== 'PAID' && inv.status !== 'CANCELLED' && new Date(inv.tanggalJatuhTempo) < new Date();
                      return (
                        <tr
                          key={inv.id}
                          className={`hover:bg-slate-50 dark:hover:bg-slate-700/30 transition ${
                            inv.status === 'CANCELLED' ? 'opacity-50 bg-slate-50 dark:bg-slate-900/50' : ''
                          }`}
                        >
                          <td className="py-3.5 px-4 font-mono">
                            <span className="font-bold text-indigo-600 dark:text-indigo-400">{inv.nomorInvoice}</span>
                            {inv.kodeRef && (
                              <span className="block text-xs text-slate-400 font-sans">Ref: {inv.kodeRef}</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-slate-900 dark:text-white">{inv.namaPelanggan}</p>
                            <p className="text-xs text-slate-400">{inv.deskripsi}</p>
                          </td>
                          <td className="py-3.5 px-4 text-xs">
                            <p className="text-slate-600 dark:text-slate-300">Tgl: {inv.tanggalInvoice}</p>
                            <p className={`font-semibold ${isOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500'}`}>
                              Jatuh Tempo: {inv.tanggalJatuhTempo}
                              {isOverdue && ' (Overdue!)'}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                            Rp {inv.totalTagihan.toLocaleString('id-ID')}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                            Rp {inv.totalDibayar.toLocaleString('id-ID')}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-bold text-rose-600 dark:text-rose-400">
                            Rp {inv.sisaTagihan.toLocaleString('id-ID')}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            {renderStatusBadge(inv.status)}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {inv.status !== 'PAID' && inv.status !== 'CANCELLED' && (
                                <button
                                  onClick={() =>
                                    handleOpenPayment({
                                      tipe: 'PIUTANG',
                                      id: inv.id,
                                      nomorRef: inv.nomorInvoice,
                                      namaEntitas: inv.namaPelanggan,
                                      totalTagihan: inv.totalTagihan,
                                      totalDibayar: inv.totalDibayar,
                                      sisaTagihan: inv.sisaTagihan
                                    })
                                  }
                                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                                  title="Catat Pembayaran Cicilan"
                                >
                                  <DollarSign className="w-3.5 h-3.5" /> Bayar
                                </button>
                              )}
                              {inv.status !== 'CANCELLED' && (
                                <button
                                  onClick={() => {
                                    setCancelTarget({ type: 'INVOICE', id: inv.id, ref: inv.nomorInvoice });
                                    setIsCancelModalOpen(true);
                                  }}
                                  className="p-1 hover:bg-rose-100 text-slate-400 hover:text-rose-600 rounded transition cursor-pointer"
                                  title="Batalkan Invoice (Storno Reversal)"
                                >
                                  <RotateCcw className="w-4 h-4" />
                                </button>
                              )}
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

      {/* ========================================================================= */}
      {/* TAB 2: BILLS (AP - HUTANG SUPPLIER KAIN) */}
      {/* ========================================================================= */}
      {activeTab === 'BILL_AP' && (
        <div className="space-y-4">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 uppercase">Total Hutang Supplier (AP)</p>
              <p className="text-xl font-black text-slate-900 dark:text-white mt-1">
                Rp {bills.filter(b => b.status !== 'CANCELLED').reduce((s, b) => s + b.totalTagihan, 0).toLocaleString('id-ID')}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {bills.filter(b => b.status !== 'CANCELLED').length} dokumen tagihan aktif
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <p className="text-xs font-semibold text-emerald-600 uppercase">Sudah Dibayarkan</p>
              <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                Rp {bills.filter(b => b.status !== 'CANCELLED').reduce((s, b) => s + b.totalDibayar, 0).toLocaleString('id-ID')}
              </p>
              <p className="text-xs text-slate-400 mt-1">Pembayaran ke supplier via Kas/Bank</p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <p className="text-xs font-semibold text-rose-600 uppercase">Sisa Hutang Berjalan (Outstanding)</p>
              <p className="text-xl font-black text-rose-600 dark:text-rose-400 mt-1">
                Rp {bills.filter(b => b.status !== 'CANCELLED').reduce((s, b) => s + b.sisaTagihan, 0).toLocaleString('id-ID')}
              </p>
              <p className="text-xs text-slate-400 mt-1">Kewajiban harus dilunasi</p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <p className="text-xs font-semibold text-amber-600 uppercase">Tagihan Jatuh Tempo (Overdue)</p>
              <p className="text-xl font-black text-amber-600 dark:text-amber-400 mt-1">
                {bills.filter(b => b.status !== 'CANCELLED' && b.status !== 'PAID' && new Date(b.tanggalJatuhTempo) < new Date()).length} Tagihan
              </p>
              <p className="text-xs text-slate-400 mt-1">Segera jadwalkan transfer</p>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Cari nomor tagihan, supplier..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <Filter className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-semibold text-slate-500">Status:</span>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as any)}
                className="px-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ALL">Semua Status</option>
                <option value="UNPAID">Belum Dibayar</option>
                <option value="PARTIAL">Cicilan (Sebagian)</option>
                <option value="PAID">Lunas</option>
                <option value="CANCELLED">Dibatalkan (Storno)</option>
              </select>
            </div>
          </div>

          {/* Bills Table */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-200 text-xs uppercase font-bold border-b border-slate-200 dark:border-slate-700">
                    <th className="py-3 px-4">No. Tagihan & Surat Jalan</th>
                    <th className="py-3 px-4">Supplier Kain</th>
                    <th className="py-3 px-4">Tgl & Jatuh Tempo</th>
                    <th className="py-3 px-4 text-right">Total Tagihan</th>
                    <th className="py-3 px-4 text-right">Sudah Dibayar</th>
                    <th className="py-3 px-4 text-right">Sisa Hutang</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Aksi & Pembayaran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/60">
                  {filteredBills.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        Tidak ada data tagihan supplier yang sesuai.
                      </td>
                    </tr>
                  ) : (
                    filteredBills.map(bill => {
                      const isOverdue = bill.status !== 'PAID' && bill.status !== 'CANCELLED' && new Date(bill.tanggalJatuhTempo) < new Date();
                      return (
                        <tr
                          key={bill.id}
                          className={`hover:bg-slate-50 dark:hover:bg-slate-700/30 transition ${
                            bill.status === 'CANCELLED' ? 'opacity-50 bg-slate-50 dark:bg-slate-900/50' : ''
                          }`}
                        >
                          <td className="py-3.5 px-4 font-mono">
                            <span className="font-bold text-indigo-600 dark:text-indigo-400">{bill.nomorTagihan}</span>
                            {bill.nomorSuratJalan && (
                              <span className="block text-xs text-slate-400 font-sans">SJ: {bill.nomorSuratJalan}</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-slate-900 dark:text-white">{bill.namaSupplier}</p>
                            <p className="text-xs text-slate-400">{bill.deskripsi}</p>
                          </td>
                          <td className="py-3.5 px-4 text-xs">
                            <p className="text-slate-600 dark:text-slate-300">Tgl: {bill.tanggalTagihan}</p>
                            <p className={`font-semibold ${isOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500'}`}>
                              Jatuh Tempo: {bill.tanggalJatuhTempo}
                              {isOverdue && ' (Overdue!)'}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                            Rp {bill.totalTagihan.toLocaleString('id-ID')}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                            Rp {bill.totalDibayar.toLocaleString('id-ID')}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-bold text-rose-600 dark:text-rose-400">
                            Rp {bill.sisaTagihan.toLocaleString('id-ID')}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            {renderStatusBadge(bill.status)}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {bill.status !== 'PAID' && bill.status !== 'CANCELLED' && (
                                <button
                                  onClick={() =>
                                    handleOpenPayment({
                                      tipe: 'HUTANG',
                                      id: bill.id,
                                      nomorRef: bill.nomorTagihan,
                                      namaEntitas: bill.namaSupplier,
                                      totalTagihan: bill.totalTagihan,
                                      totalDibayar: bill.totalDibayar,
                                      sisaTagihan: bill.sisaTagihan
                                    })
                                  }
                                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                                  title="Catat Pembayaran Cicilan Hutang"
                                >
                                  <DollarSign className="w-3.5 h-3.5" /> Bayar
                                </button>
                              )}
                              {bill.status !== 'CANCELLED' && (
                                <button
                                  onClick={() => {
                                    setCancelTarget({ type: 'BILL', id: bill.id, ref: bill.nomorTagihan });
                                    setIsCancelModalOpen(true);
                                  }}
                                  className="p-1 hover:bg-rose-100 text-slate-400 hover:text-rose-600 rounded transition cursor-pointer"
                                  title="Batalkan Tagihan (Storno Reversal)"
                                >
                                  <RotateCcw className="w-4 h-4" />
                                </button>
                              )}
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

      {/* ========================================================================= */}
      {/* TAB 3: AGING SCHEDULE (LAPORAN UMUR PIUTANG / HUTANG) */}
      {/* ========================================================================= */}
      {activeTab === 'AGING_SCHEDULE' && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Jenis Laporan:</span>
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-1 bg-slate-100 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setAgingType('AR')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${
                    agingType === 'AR'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Umur Piutang (AR Pelanggan)
                </button>
                <button
                  type="button"
                  onClick={() => setAgingType('AP')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${
                    agingType === 'AP'
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Umur Hutang (AP Supplier)
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-semibold text-slate-500">Per Tanggal (Cut-off):</span>
              <input
                type="date"
                value={agingCutoff}
                onChange={e => setAgingCutoff(e.target.value)}
                className="px-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Aging Bucket Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-emerald-50 dark:bg-emerald-950/30 p-3 rounded-xl border border-emerald-200 dark:border-emerald-800">
              <p className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase">Lancar (Current)</p>
              <p className="text-base font-black text-emerald-900 dark:text-emerald-200 mt-1">
                Rp {agingData.totalCurrent.toLocaleString('id-ID')}
              </p>
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5">Belum Jatuh Tempo</p>
            </div>

            <div className="bg-amber-50 dark:bg-amber-950/30 p-3 rounded-xl border border-amber-200 dark:border-amber-800">
              <p className="text-[11px] font-bold text-amber-800 dark:text-amber-300 uppercase">1 - 30 Hari</p>
              <p className="text-base font-black text-amber-900 dark:text-amber-200 mt-1">
                Rp {agingData.total1to30.toLocaleString('id-ID')}
              </p>
              <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-0.5">Follow-up Awal</p>
            </div>

            <div className="bg-orange-50 dark:bg-orange-950/30 p-3 rounded-xl border border-orange-200 dark:border-orange-800">
              <p className="text-[11px] font-bold text-orange-800 dark:text-orange-300 uppercase">31 - 60 Hari</p>
              <p className="text-base font-black text-orange-900 dark:text-orange-200 mt-1">
                Rp {agingData.total31to60.toLocaleString('id-ID')}
              </p>
              <p className="text-[10px] text-orange-600 dark:text-orange-400 mt-0.5">Surat Tagihan 1</p>
            </div>

            <div className="bg-rose-50 dark:bg-rose-950/30 p-3 rounded-xl border border-rose-200 dark:border-rose-800">
              <p className="text-[11px] font-bold text-rose-800 dark:text-rose-300 uppercase">61 - 90 Hari</p>
              <p className="text-base font-black text-rose-900 dark:text-rose-200 mt-1">
                Rp {agingData.total61to90.toLocaleString('id-ID')}
              </p>
              <p className="text-[10px] text-rose-600 dark:text-rose-400 mt-0.5">Surat Peringatan 2</p>
            </div>

            <div className="bg-red-100 dark:bg-red-950/50 p-3 rounded-xl border border-red-300 dark:border-red-800">
              <p className="text-[11px] font-bold text-red-900 dark:text-red-300 uppercase">&gt; 90 Hari (Kritis)</p>
              <p className="text-base font-black text-red-900 dark:text-red-200 mt-1">
                Rp {agingData.totalOver90.toLocaleString('id-ID')}
              </p>
              <p className="text-[10px] text-red-700 dark:text-red-400 mt-0.5">Penagihan Khusus</p>
            </div>

            <div className="bg-slate-900 text-white p-3 rounded-xl border border-slate-700">
              <p className="text-[11px] font-bold text-slate-300 uppercase">Total Sisa Tagihan</p>
              <p className="text-base font-black text-white mt-1">
                Rp {agingData.totalAllSisa.toLocaleString('id-ID')}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">Total Outstanding</p>
            </div>
          </div>

          {/* Aging Summary by Customer / Supplier */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                Ringkasan Rekap Umur {agingType === 'AR' ? 'Piutang per Pelanggan' : 'Hutang per Supplier'}
              </h3>
              <span className="text-xs text-slate-500">
                Diurutkan berdasarkan prioritas nominal outstanding terbesar
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-200 text-xs uppercase font-bold border-b border-slate-200 dark:border-slate-700">
                    <th className="py-3 px-4">{agingType === 'AR' ? 'Nama Pelanggan' : 'Nama Supplier'}</th>
                    <th className="py-3 px-4 text-center">Faktur</th>
                    <th className="py-3 px-4 text-right">Total Tagihan</th>
                    <th className="py-3 px-4 text-right">Lancar (Current)</th>
                    <th className="py-3 px-4 text-right">1-30 Hari</th>
                    <th className="py-3 px-4 text-right">31-60 Hari</th>
                    <th className="py-3 px-4 text-right">61-90 Hari</th>
                    <th className="py-3 px-4 text-right">&gt;90 Hari</th>
                    <th className="py-3 px-4 text-right font-black">Total Sisa</th>
                    <th className="py-3 px-4 text-center">Tingkat Risiko</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/60">
                  {agingData.summaries.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-8 text-center text-slate-400">
                        Tidak ada data umur tagihan.
                      </td>
                    </tr>
                  ) : (
                    agingData.summaries.map((s, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition">
                        <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                          {s.entitas}
                          {s.kontak && <span className="block text-xs text-slate-400 font-normal">{s.kontak}</span>}
                        </td>
                        <td className="py-3 px-4 text-center text-xs text-slate-500 font-mono">
                          {s.totalInvoiceCount}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 dark:text-slate-300">
                          Rp {s.totalTagihan.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-emerald-600 dark:text-emerald-400">
                          {s.current > 0 ? `Rp ${s.current.toLocaleString('id-ID')}` : '-'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-amber-600 dark:text-amber-400">
                          {s.aging1to30 > 0 ? `Rp ${s.aging1to30.toLocaleString('id-ID')}` : '-'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-orange-600 dark:text-orange-400">
                          {s.aging31to60 > 0 ? `Rp ${s.aging31to60.toLocaleString('id-ID')}` : '-'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-rose-600 dark:text-rose-400">
                          {s.aging61to90 > 0 ? `Rp ${s.aging61to90.toLocaleString('id-ID')}` : '-'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs font-bold text-red-600 dark:text-red-400">
                          {s.agingOver90 > 0 ? `Rp ${s.agingOver90.toLocaleString('id-ID')}` : '-'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-black text-slate-900 dark:text-white">
                          Rp {s.totalSisa.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-4 text-center">
                          {renderRiskBadge(s.riskLevel)}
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

      {/* ========================================================================= */}
      {/* TAB 4: SUB-LEDGER (BUKU PEMBANTU HUTANG & PIUTANG) */}
      {/* ========================================================================= */}
      {activeTab === 'SUB_LEDGER' && (
        <div className="space-y-6">
          {/* Sub-ledger Filter Controls */}
          <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-1 bg-slate-100 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => {
                    setSubledgerType('AR');
                    setSelectedEntitas('');
                  }}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${
                    subledgerType === 'AR'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Buku Pembantu Piutang (AR)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubledgerType('AP');
                    setSelectedEntitas('');
                  }}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition ${
                    subledgerType === 'AP'
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Buku Pembantu Hutang (AP)
                </button>
              </div>

              {/* Entity Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500 uppercase">
                  {subledgerType === 'AR' ? 'Pilih Pelanggan:' : 'Pilih Supplier:'}
                </span>
                <select
                  value={selectedEntitas}
                  onChange={e => setSelectedEntitas(e.target.value)}
                  className="px-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {subledgerData.entitasList.map(ent => (
                    <option key={ent} value={ent}>
                      {ent}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date Range Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-semibold">Periode:</span>
              <input
                type="date"
                value={subledgerStartDate}
                onChange={e => setSubledgerStartDate(e.target.value)}
                className="px-2.5 py-1 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-800 dark:text-slate-200"
              />
              <span className="text-xs text-slate-400">s/d</span>
              <input
                type="date"
                value={subledgerEndDate}
                onChange={e => setSubledgerEndDate(e.target.value)}
                className="px-2.5 py-1 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          {/* Sub-ledger Summary Banner */}
          {selectedEntitas && (
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-5 rounded-xl border border-indigo-900/50 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-indigo-300 font-bold uppercase tracking-wider">
                  Kartu Buku Pembantu {subledgerType === 'AR' ? 'Piutang Pelanggan' : 'Hutang Supplier'}
                </p>
                <h2 className="text-xl font-black mt-0.5">{selectedEntitas}</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Saldo Awal: Rp {subledgerData.saldoAwal.toLocaleString('id-ID')} | {subledgerData.mutasi.length} transaksi mutasi
                </p>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-xs text-slate-400">Total Tagihan Akumulatif</p>
                  <p className="text-lg font-bold text-slate-200 font-mono">
                    Rp {subledgerData.totalTagihan.toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Total Telah Dibayar</p>
                  <p className="text-lg font-bold text-emerald-400 font-mono">
                    Rp {subledgerData.totalDibayar.toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="text-right bg-white/10 px-4 py-2 rounded-xl">
                  <p className="text-xs text-indigo-200 font-semibold">Saldo Akhir Terutang</p>
                  <p className="text-xl font-black text-amber-300 font-mono">
                    Rp {subledgerData.saldoAkhir.toLocaleString('id-ID')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Chronological Mutations Table */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                Histori Mutasi Kronologis (Debit / Kredit & Running Balance)
              </h3>
              <span className="text-xs text-slate-400">
                {subledgerType === 'AR' ? 'Debit = Menambah Piutang, Kredit = Pelunasan' : 'Kredit = Menambah Hutang, Debit = Pembayaran'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-200 text-xs uppercase font-bold border-b border-slate-200 dark:border-slate-700">
                    <th className="py-3 px-4">Tanggal</th>
                    <th className="py-3 px-4">No. Dokumen / Bukti</th>
                    <th className="py-3 px-4">Referensi</th>
                    <th className="py-3 px-4">Keterangan Transaksi</th>
                    <th className="py-3 px-4 text-right">Debit (Rp)</th>
                    <th className="py-3 px-4 text-right">Kredit (Rp)</th>
                    <th className="py-3 px-4 text-right font-black">Saldo Akhir (Rp)</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/60 font-mono text-xs">
                  {/* Saldo Awal Row */}
                  <tr className="bg-slate-50 dark:bg-slate-900/60 font-semibold text-slate-700 dark:text-slate-300">
                    <td className="py-3 px-4 font-sans">-</td>
                    <td className="py-3 px-4 font-sans text-slate-500">SALDO AWAL</td>
                    <td className="py-3 px-4 font-sans text-slate-400">-</td>
                    <td className="py-3 px-4 font-sans text-slate-500">Saldo Awal Periode</td>
                    <td className="py-3 px-4 text-right">-</td>
                    <td className="py-3 px-4 text-right">-</td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-white">
                      Rp {subledgerData.saldoAwal.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 px-4 text-center font-sans text-slate-400">-</td>
                  </tr>

                  {subledgerData.mutasi.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-6 text-center text-slate-400 font-sans">
                        Tidak ada catatan mutasi transaksi pada periode ini.
                      </td>
                    </tr>
                  ) : (
                    subledgerData.mutasi.map(m => (
                      <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition">
                        <td className="py-3 px-4 font-sans text-slate-600 dark:text-slate-300">{m.tanggal}</td>
                        <td className="py-3 px-4 font-bold text-indigo-600 dark:text-indigo-400">{m.nomorDokumen}</td>
                        <td className="py-3 px-4 text-slate-500">{m.referensi || '-'}</td>
                        <td className="py-3 px-4 font-sans text-slate-800 dark:text-slate-200">{m.keterangan}</td>
                        <td className="py-3 px-4 text-right text-emerald-600 dark:text-emerald-400 font-semibold">
                          {m.debit > 0 ? `Rp ${m.debit.toLocaleString('id-ID')}` : '-'}
                        </td>
                        <td className="py-3 px-4 text-right text-rose-600 dark:text-rose-400 font-semibold">
                          {m.kredit > 0 ? `Rp ${m.kredit.toLocaleString('id-ID')}` : '-'}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-white">
                          Rp {m.saldoBerjalan.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-4 text-center font-sans">
                          {renderStatusBadge(m.statusBadge || 'SELESAI')}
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

      {/* ========================================================================= */}
      {/* MODAL: INPUT INVOICE BARU (AR) */}
      {/* ========================================================================= */}
      {isInvoiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl my-8 overflow-hidden">
            <div className="p-5 bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5" /> Penerbitan Invoice Piutang (AR)
                </h3>
                <p className="text-xs text-emerald-100">
                  Menjurnal otomatis ke Piutang Usaha (1104) dan Pendapatan Penjualan (4101) dengan Strict Double-Entry.
                </p>
              </div>
              <button
                onClick={() => setIsInvoiceModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 text-white transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitInvoice} className="p-6 space-y-5">
              {/* Quick Auto-fill from Order */}
              <div className="bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-xl border border-emerald-200 dark:border-emerald-800">
                <label className="block text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase mb-1">
                  Tarik Data dari Order Produksi (Opsional):
                </label>
                <select
                  onChange={e => {
                    const orderKode = e.target.value;
                    if (!orderKode) return;
                    const ord = orders.find(o => o.Kode_Order === orderKode);
                    if (ord) {
                      setFormInvoice(prev => ({
                        ...prev,
                        namaPelanggan: ord.Nama_Pemesan || '',
                        kontakPelanggan: ord.No_Telepon || '',
                        alamatPelanggan: ord.Alamat_Pemesan || '',
                        kodeRef: ord.Kode_Order,
                        deskripsi: `Pesanan ${ord.Jenis_Pakaian} (${ord.Jumlah_Order} Pcs) - Order #${ord.Kode_Order}`,
                        items: [
                          {
                            id: '1',
                            deskripsi: `${ord.Jenis_Pakaian} (Size: ${ord.Size || 'Standard'})`,
                            qty: ord.Jumlah_Order || 1,
                            satuan: 'Pcs',
                            hargaSatuan: Math.round((Number(ord.Harga_Jual) || 0) / (ord.Jumlah_Order || 1)),
                            subtotal: Number(ord.Harga_Jual) || 0
                          }
                        ],
                        uangMuka: Number(ord.DP) || 0
                      }));
                    }
                  }}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 rounded-lg text-slate-900 dark:text-white"
                >
                  <option value="">-- Pilih dari Order Pelanggan untuk Auto-Fill --</option>
                  {orders.filter(o => o.Status !== 'BATAL').map(o => (
                    <option key={o.Kode_Order} value={o.Kode_Order}>
                      {o.Kode_Order} - {o.Nama_Pemesan} ({o.Jenis_Pakaian}, {o.Jumlah_Order} Pcs - Rp {(Number(o.Harga_Jual) || 0).toLocaleString('id-ID')})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    No. Invoice *
                  </label>
                  <input
                    type="text"
                    required
                    value={formInvoice.nomorInvoice}
                    onChange={e => setFormInvoice(prev => ({ ...prev, nomorInvoice: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Tanggal Faktur *
                  </label>
                  <input
                    type="date"
                    required
                    value={formInvoice.tanggalInvoice}
                    onChange={e => setFormInvoice(prev => ({ ...prev, tanggalInvoice: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Jatuh Tempo *
                  </label>
                  <input
                    type="date"
                    required
                    value={formInvoice.tanggalJatuhTempo}
                    onChange={e => setFormInvoice(prev => ({ ...prev, tanggalJatuhTempo: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Nama Pelanggan *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: PT Sumber Rezeki Mandiri"
                    value={formInvoice.namaPelanggan}
                    onChange={e => setFormInvoice(prev => ({ ...prev, namaPelanggan: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Kontak / No Telp
                  </label>
                  <input
                    type="text"
                    placeholder="0812-XXXX-XXXX"
                    value={formInvoice.kontakPelanggan}
                    onChange={e => setFormInvoice(prev => ({ ...prev, kontakPelanggan: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Termin Bayar
                  </label>
                  <select
                    value={formInvoice.terminPembayaran}
                    onChange={e => setFormInvoice(prev => ({ ...prev, terminPembayaran: e.target.value as any }))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="COD">COD (Cash on Delivery)</option>
                    <option value="NET 7">NET 7 (7 Hari)</option>
                    <option value="NET 14">NET 14 (14 Hari)</option>
                    <option value="NET 30">NET 30 (30 Hari)</option>
                    <option value="NET 60">NET 60 (60 Hari)</option>
                    <option value="CUSTOM">Custom</option>
                  </select>
                </div>
              </div>

              {/* Rincian Line Items */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                    Rincian Item Pakaian / Jasa Jahit
                  </label>
                  <button
                    type="button"
                    onClick={handleAddInvoiceItem}
                    className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Baris
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {formInvoice.items.map((item, idx) => (
                    <div key={item.id || idx} className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
                      <input
                        type="text"
                        required
                        placeholder="Deskripsi item pakaian / jasa"
                        value={item.deskripsi}
                        onChange={e => handleUpdateInvoiceItem(idx, 'deskripsi', e.target.value)}
                        className="flex-1 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-white"
                      />
                      <input
                        type="number"
                        min="1"
                        placeholder="Qty"
                        value={item.qty}
                        onChange={e => handleUpdateInvoiceItem(idx, 'qty', e.target.value)}
                        className="w-16 px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-white text-center font-mono"
                      />
                      <input
                        type="text"
                        placeholder="Satuan"
                        value={item.satuan}
                        onChange={e => handleUpdateInvoiceItem(idx, 'satuan', e.target.value)}
                        className="w-16 px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-white text-center"
                      />
                      <input
                        type="number"
                        min="0"
                        placeholder="Harga Satuan"
                        value={item.hargaSatuan}
                        onChange={e => handleUpdateInvoiceItem(idx, 'hargaSatuan', e.target.value)}
                        className="w-28 px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-white text-right font-mono"
                      />
                      <div className="w-28 text-right font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                        Rp {item.subtotal.toLocaleString('id-ID')}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveInvoiceItem(idx)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Kalkulasi Total, Diskon & Uang Muka DP */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Uang Muka / Pembayaran Langsung (DP)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={invoiceTotalTagihan}
                      value={formInvoice.uangMuka}
                      onChange={e => setFormInvoice(prev => ({ ...prev, uangMuka: Number(e.target.value) || 0 }))}
                      className="w-full px-3 py-1.5 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                    />
                  </div>

                  {formInvoice.uangMuka > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Penerimaan DP ke Akun Kas/Bank
                      </label>
                      <select
                        value={formInvoice.akunKasDP}
                        onChange={e => setFormInvoice(prev => ({ ...prev, akunKasDP: e.target.value }))}
                        className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      >
                        {kasBankAkun.map(a => (
                          <option key={a.kode} value={a.kode}>
                            {a.kode} - {a.nama}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 text-xs text-right">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Subtotal Item:</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      Rp {invoiceSubtotal.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Diskon (Rp):</span>
                    <input
                      type="number"
                      min="0"
                      value={formInvoice.diskon}
                      onChange={e => setFormInvoice(prev => ({ ...prev, diskon: Number(e.target.value) || 0 }))}
                      className="w-24 px-2 py-0.5 text-right font-mono text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                    />
                  </div>
                  <div className="border-t border-slate-200 dark:border-slate-700 pt-1.5 flex justify-between font-bold text-sm">
                    <span className="text-slate-900 dark:text-white">Total Tagihan (Debit Piutang):</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400">
                      Rp {invoiceTotalTagihan.toLocaleString('id-ID')}
                    </span>
                  </div>
                  {formInvoice.uangMuka > 0 && (
                    <div className="flex justify-between text-slate-500">
                      <span>Sudah Dibayar (DP):</span>
                      <span className="font-mono text-emerald-600">
                        - Rp {formInvoice.uangMuka.toLocaleString('id-ID')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-sm text-rose-600 dark:text-rose-400">
                    <span>Sisa Piutang Berjalan:</span>
                    <span className="font-mono">
                      Rp {Math.max(0, invoiceTotalTagihan - formInvoice.uangMuka).toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Strict Double-Entry Verification Box */}
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-xl text-xs space-y-1">
                <div className="font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600" /> Verifikasi Strict Double-Entry Otomatis:
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono mt-1">
                  <div>
                    <span className="text-emerald-600 font-bold">DEBIT:</span> 1104 - Piutang Usaha = Rp {invoiceTotalTagihan.toLocaleString('id-ID')}
                  </div>
                  <div>
                    <span className="text-indigo-600 font-bold">KREDIT:</span> 4101 - Pendapatan Penjualan = Rp {invoiceTotalTagihan.toLocaleString('id-ID')}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsInvoiceModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={invoiceTotalTagihan <= 0}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" /> Simpan & Jurnalkan Faktur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: INPUT TAGIHAN SUPPLIER (AP) */}
      {/* ========================================================================= */}
      {isBillModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-3xl my-8 overflow-hidden">
            <div className="p-5 bg-gradient-to-r from-indigo-700 to-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Truck className="w-5 h-5 text-indigo-300" /> Pencatatan Tagihan Supplier Kain (AP)
                </h3>
                <p className="text-xs text-indigo-200">
                  Menjurnal otomatis ke Persediaan Bahan (1103) dan Hutang Usaha Supplier (2101) dengan Strict Double-Entry.
                </p>
              </div>
              <button
                onClick={() => setIsBillModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 text-white transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitBill} className="p-6 space-y-5">
              {/* Quick Auto-fill from Pengadaan */}
              <div className="bg-indigo-50 dark:bg-indigo-950/40 p-3 rounded-xl border border-indigo-200 dark:border-indigo-800">
                <label className="block text-xs font-bold text-indigo-800 dark:text-indigo-300 uppercase mb-1">
                  Tarik Data dari Pengadaan Bahan Baku (Opsional):
                </label>
                <select
                  onChange={e => {
                    const kodeBahan = e.target.value;
                    if (!kodeBahan) return;
                    const pgd = pengadaanList.find(p => p.Kode_Bahan === kodeBahan);
                    if (pgd) {
                      const nominal = Number(pgd.Nominal_Porsi) || 0;
                      setFormBill(prev => ({
                        ...prev,
                        namaSupplier: pgd.Supplier && pgd.Supplier !== '-' ? pgd.Supplier : '',
                        kodeRef: pgd.Kode_Bahan,
                        deskripsi: `Pengadaan Bahan ${pgd.Jenis_Bahan} (Ref: ${pgd.Kode_Bahan})`,
                        items: [
                          {
                            id: '1',
                            deskripsi: `Bahan Kain ${pgd.Jenis_Bahan} (${pgd.Kode_Bahan})`,
                            qty: 1,
                            satuan: 'Lot/Roll',
                            hargaSatuan: nominal,
                            subtotal: nominal
                          }
                        ]
                      }));
                    }
                  }}
                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-700 rounded-lg text-slate-900 dark:text-white"
                >
                  <option value="">-- Pilih dari Pengadaan Bahan Kain untuk Auto-Fill --</option>
                  {pengadaanList.map(p => (
                    <option key={p.Kode_Bahan} value={p.Kode_Bahan}>
                      {p.Kode_Bahan} - {p.Supplier || 'Supplier'} ({p.Jenis_Bahan} - Rp {(Number(p.Nominal_Porsi) || 0).toLocaleString('id-ID')})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    No. Tagihan Supplier *
                  </label>
                  <input
                    type="text"
                    required
                    value={formBill.nomorTagihan}
                    onChange={e => setFormBill(prev => ({ ...prev, nomorTagihan: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    No. Surat Jalan
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: SJ-9812"
                    value={formBill.nomorSuratJalan}
                    onChange={e => setFormBill(prev => ({ ...prev, nomorSuratJalan: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Tanggal Jatuh Tempo *
                  </label>
                  <input
                    type="date"
                    required
                    value={formBill.tanggalJatuhTempo}
                    onChange={e => setFormBill(prev => ({ ...prev, tanggalJatuhTempo: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Nama Supplier Kain *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: CV Tekstil Bandung Jaya"
                    value={formBill.namaSupplier}
                    onChange={e => setFormBill(prev => ({ ...prev, namaSupplier: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Kontak Supplier
                  </label>
                  <input
                    type="text"
                    placeholder="0813-XXXX-XXXX"
                    value={formBill.kontakSupplier}
                    onChange={e => setFormBill(prev => ({ ...prev, kontakSupplier: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Termin Bayar
                  </label>
                  <select
                    value={formBill.terminPembayaran}
                    onChange={e => setFormBill(prev => ({ ...prev, terminPembayaran: e.target.value as any }))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="COD">COD (Tunai saat Bahan Tiba)</option>
                    <option value="NET 7">NET 7 (7 Hari)</option>
                    <option value="NET 14">NET 14 (14 Hari)</option>
                    <option value="NET 30">NET 30 (30 Hari)</option>
                    <option value="NET 60">NET 60 (60 Hari)</option>
                    <option value="CUSTOM">Custom</option>
                  </select>
                </div>
              </div>

              {/* Rincian Line Items Pengadaan Kain */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                    Rincian Bahan Baku / Kain yang Dibeli
                  </label>
                  <button
                    type="button"
                    onClick={handleAddBillItem}
                    className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Baris
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {formBill.items.map((item, idx) => (
                    <div key={item.id || idx} className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
                      <input
                        type="text"
                        required
                        placeholder="Jenis kain / bahan baku"
                        value={item.deskripsi}
                        onChange={e => handleUpdateBillItem(idx, 'deskripsi', e.target.value)}
                        className="flex-1 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-white"
                      />
                      <input
                        type="number"
                        min="1"
                        placeholder="Qty"
                        value={item.qty}
                        onChange={e => handleUpdateBillItem(idx, 'qty', e.target.value)}
                        className="w-16 px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-white text-center font-mono"
                      />
                      <input
                        type="text"
                        placeholder="Satuan"
                        value={item.satuan}
                        onChange={e => handleUpdateBillItem(idx, 'satuan', e.target.value)}
                        className="w-16 px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-white text-center"
                      />
                      <input
                        type="number"
                        min="0"
                        placeholder="Harga Satuan"
                        value={item.hargaSatuan}
                        onChange={e => handleUpdateBillItem(idx, 'hargaSatuan', e.target.value)}
                        className="w-28 px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded text-slate-900 dark:text-white text-right font-mono"
                      />
                      <div className="w-28 text-right font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                        Rp {item.subtotal.toLocaleString('id-ID')}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveBillItem(idx)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Kalkulasi Total, Diskon & Uang Muka DP */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Uang Muka / Pembayaran Awal ke Supplier
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={billTotalTagihan}
                      value={formBill.uangMuka}
                      onChange={e => setFormBill(prev => ({ ...prev, uangMuka: Number(e.target.value) || 0 }))}
                      className="w-full px-3 py-1.5 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                    />
                  </div>

                  {formBill.uangMuka > 0 && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Pembayaran DP dari Akun Kas/Bank
                      </label>
                      <select
                        value={formBill.akunKasDP}
                        onChange={e => setFormBill(prev => ({ ...prev, akunKasDP: e.target.value }))}
                        className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      >
                        {kasBankAkun.map(a => (
                          <option key={a.kode} value={a.kode}>
                            {a.kode} - {a.nama}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 text-xs text-right">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Subtotal Item:</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      Rp {billSubtotal.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Diskon Supplier (Rp):</span>
                    <input
                      type="number"
                      min="0"
                      value={formBill.diskon}
                      onChange={e => setFormBill(prev => ({ ...prev, diskon: Number(e.target.value) || 0 }))}
                      className="w-24 px-2 py-0.5 text-right font-mono text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                    />
                  </div>
                  <div className="border-t border-slate-200 dark:border-slate-700 pt-1.5 flex justify-between font-bold text-sm">
                    <span className="text-slate-900 dark:text-white">Total Hutang Supplier:</span>
                    <span className="font-mono text-indigo-600 dark:text-indigo-400">
                      Rp {billTotalTagihan.toLocaleString('id-ID')}
                    </span>
                  </div>
                  {formBill.uangMuka > 0 && (
                    <div className="flex justify-between text-slate-500">
                      <span>Sudah Dibayar (DP):</span>
                      <span className="font-mono text-emerald-600">
                        - Rp {formBill.uangMuka.toLocaleString('id-ID')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-sm text-rose-600 dark:text-rose-400">
                    <span>Sisa Hutang Berjalan:</span>
                    <span className="font-mono">
                      Rp {Math.max(0, billTotalTagihan - formBill.uangMuka).toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Strict Double-Entry Verification Box */}
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-xl text-xs space-y-1">
                <div className="font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600" /> Verifikasi Strict Double-Entry Otomatis:
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono mt-1">
                  <div>
                    <span className="text-emerald-600 font-bold">DEBIT:</span> 1103 - Persediaan Bahan Baku = Rp {billTotalTagihan.toLocaleString('id-ID')}
                  </div>
                  <div>
                    <span className="text-rose-600 font-bold">KREDIT:</span> 2101 - Hutang Usaha Supplier = Rp {billTotalTagihan.toLocaleString('id-ID')}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsBillModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={billTotalTagihan <= 0}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" /> Simpan Tagihan & Jurnalkan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: INPUT PEMBAYARAN CICILAN (PARSIAL / LUNAS) */}
      {/* ========================================================================= */}
      {isPaymentModalOpen && paymentTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg overflow-hidden">
            <div className={`p-5 text-white ${paymentTarget.tipe === 'PIUTANG' ? 'bg-emerald-600' : 'bg-indigo-600'}`}>
              <h3 className="font-bold text-lg flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                {paymentTarget.tipe === 'PIUTANG' ? 'Penerimaan Pembayaran Piutang' : 'Pembayaran Hutang Supplier'}
              </h3>
              <p className="text-xs opacity-90">
                Ref: {paymentTarget.nomorRef} - {paymentTarget.namaEntitas}
              </p>
            </div>

            <form onSubmit={handleSubmitPayment} className="p-6 space-y-4">
              <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Tagihan Awal:</span>
                  <span className="font-mono font-semibold">Rp {paymentTarget.totalTagihan.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Sudah Pernah Dibayar:</span>
                  <span className="font-mono text-emerald-600 font-semibold">Rp {paymentTarget.totalDibayar.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between font-bold text-sm pt-1 border-t border-slate-200 dark:border-slate-700">
                  <span className="text-rose-600">Sisa Tagihan Maksimal:</span>
                  <span className="font-mono text-rose-600">Rp {paymentTarget.sisaTagihan.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Nominal Pembayaran (Rp) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max={paymentTarget.sisaTagihan}
                  value={paymentNominal}
                  onChange={e => setPaymentNominal(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 text-base font-bold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                />
                <div className="flex justify-between items-center mt-1">
                  <span className="text-[11px] text-slate-400">Dapat dibayar sebagian (cicilan) atau penuh.</span>
                  <button
                    type="button"
                    onClick={() => setPaymentNominal(paymentTarget.sisaTagihan)}
                    className="text-[11px] text-indigo-600 font-bold hover:underline cursor-pointer"
                  >
                    Bayar Lunas Penuh
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Tanggal Bayar *
                  </label>
                  <input
                    type="date"
                    required
                    value={paymentTanggal}
                    onChange={e => setPaymentTanggal(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Akun Kas / Bank *
                  </label>
                  <select
                    value={paymentAkunKas}
                    onChange={e => setPaymentAkunKas(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    {kasBankAkun.map(a => (
                      <option key={a.kode} value={a.kode}>
                        {a.kode} - {a.nama}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Metode Bayar
                  </label>
                  <select
                    value={paymentMetode}
                    onChange={e => setPaymentMetode(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="Transfer Bank BCA">Transfer Bank BCA</option>
                    <option value="Transfer Bank Mandiri">Transfer Bank Mandiri</option>
                    <option value="Tunai / Kas Langsung">Tunai / Kas Langsung</option>
                    <option value="Cek / Bilyet Giro">Cek / Bilyet Giro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Nomor Bukti Transfer
                  </label>
                  <input
                    type="text"
                    value={paymentBukti}
                    onChange={e => setPaymentBukti(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Catatan Pembayaran
                </label>
                <input
                  type="text"
                  value={paymentCatatan}
                  onChange={e => setPaymentCatatan(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              {/* Double entry preview */}
              <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-[11px] font-mono space-y-0.5">
                <p className="font-bold font-sans text-slate-600 dark:text-slate-300">Jurnal Double-Entry:</p>
                {paymentTarget.tipe === 'PIUTANG' ? (
                  <>
                    <p className="text-emerald-600">DEBIT: {paymentAkunKas} (Kas/Bank) = Rp {paymentNominal.toLocaleString('id-ID')}</p>
                    <p className="text-indigo-600">KREDIT: 1104 (Piutang Usaha) = Rp {paymentNominal.toLocaleString('id-ID')}</p>
                  </>
                ) : (
                  <>
                    <p className="text-indigo-600">DEBIT: 2101 (Hutang Usaha Supplier) = Rp {paymentNominal.toLocaleString('id-ID')}</p>
                    <p className="text-rose-600">KREDIT: {paymentAkunKas} (Kas/Bank) = Rp {paymentNominal.toLocaleString('id-ID')}</p>
                  </>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={paymentNominal <= 0 || paymentNominal > paymentTarget.sisaTagihan}
                  className={`px-5 py-2.5 text-white text-sm font-bold rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer ${
                    paymentTarget.tipe === 'PIUTANG' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-indigo-600 hover:bg-indigo-500'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" /> Simpan Pembayaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: KONFIRMASI PEMBATALAN (AUDIT TRAIL / STORNO REVERSAL) */}
      {/* ========================================================================= */}
      {isCancelModalOpen && cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md overflow-hidden">
            <div className="p-5 bg-rose-600 text-white flex items-center gap-3">
              <ShieldAlert className="w-6 h-6" />
              <div>
                <h3 className="font-bold text-base">Pembatalan Transaksi (Storno)</h3>
                <p className="text-xs text-rose-100">Audit Trail & Immutability Standard</p>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Sesuai standar akuntansi ketat, transaksi <span className="font-bold font-mono text-slate-900 dark:text-white">{cancelTarget.ref}</span> tidak akan dihapus dari database, melainkan ditandai sebagai dibatalkan dan sistem akan menerbitkan <strong>Jurnal Pembalik (Storno)</strong> secara simetris.
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                  Alasan Pembatalan (Wajib Diisi) *
                </label>
                <textarea
                  required
                  rows={3}
                  value={cancelReason}
                  onChange={e => setCancelReason(e.target.value)}
                  placeholder="Contoh: Salah entri nominal pesanan pakaian / perubahan spesifikasi pelanggan..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setIsCancelModalOpen(false);
                    setCancelTarget(null);
                    setCancelReason('');
                  }}
                  className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCancel}
                  disabled={!cancelReason.trim()}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer"
                >
                  <Ban className="w-4 h-4" /> Konfirmasi Storno (Batal)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Modal Konfirmasi Kosongkan Seluruh Data AR / AP */}
      {isClearModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full shadow-2xl border border-rose-200 dark:border-rose-900/50 overflow-hidden">
            <div className="p-5 bg-rose-600 text-white flex items-center gap-3">
              <Trash2 className="w-6 h-6" />
              <div>
                <h3 className="font-bold text-base">Kosongkan Data Hutang & Piutang</h3>
                <p className="text-xs text-rose-100">Konfirmasi Pembersihan Data</p>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Apakah Anda yakin ingin menghapus seluruh data Invoice (AR), Tagihan Supplier (AP), dan Riwayat Cicilan? Data dummy atau transaksi yang tersimpan akan dikosongkan secara permanen.
              </p>
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsClearModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleClearAllData}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold rounded-xl shadow-lg transition flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" /> Ya, Kosongkan Data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
