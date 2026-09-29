import React, { useState, useEffect, useMemo } from 'react';
import {
  FileText,
  Plus,
  Download,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  Trash2,
  Edit,
  Eye,
  Building,
  Calendar,
  DollarSign,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Printer,
  ShieldCheck,
  Percent,
  Check,
  X,
  FileCheck
} from 'lucide-react';
import {
  FakturPajakItem,
  JenisFakturPajak,
  JenisPajak,
  StatusFakturPajak,
  RingkasanSptMasa
} from '../../types';
import {
  getFakturPajakList,
  simpanFakturPajak,
  hapusFakturPajak,
  generateNomorFakturPajak,
  getRingkasanSptMasa,
  generateEfakturCsv,
  getInvoiceList,
  getBillList,
  getAccountMapping,
  checkPeriodLock,
  formatRupiah
} from '../../services/store';

export default function PajakView() {
  const [fakturList, setFakturList] = useState<FakturPajakItem[]>([]);
  const [activeTab, setActiveTab] = useState<'keluaran' | 'masukan' | 'pph' | 'spt'>('keluaran');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBulan, setSelectedBulan] = useState<number>(new Date().getMonth() + 1);
  const [selectedTahun, setSelectedTahun] = useState<number>(new Date().getFullYear());
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [detailModalFaktur, setDetailModalFaktur] = useState<FakturPajakItem | null>(null);

  // Form State
  const [formJenisFaktur, setFormJenisFaktur] = useState<JenisFakturPajak>('KELUARAN');
  const [formJenisPajak, setFormJenisPajak] = useState<JenisPajak>('PPN');
  const [formKodeTransaksi, setFormKodeTransaksi] = useState<string>('01');
  const [formNomorFaktur, setFormNomorFaktur] = useState<string>('');
  const [formTanggal, setFormTanggal] = useState<string>(new Date().toISOString().slice(0, 10));
  const [formNamaLawan, setFormNamaLawan] = useState<string>('');
  const [formNpwpLawan, setFormNpwpLawan] = useState<string>('');
  const [formAlamatLawan, setFormAlamatLawan] = useState<string>('');
  const [formRefDokumen, setFormRefDokumen] = useState<string>('');
  const [formKeterangan, setFormKeterangan] = useState<string>('Produksi Kaos / Kemeja Seragam Konveksi');
  const [formDpp, setFormDpp] = useState<number>(0);
  const [formTarif, setFormTarif] = useState<number>(11);
  const [formCatatJurnal, setFormCatatJurnal] = useState<boolean>(true);
  const [formStatusFaktur, setFormStatusFaktur] = useState<StatusFakturPajak>('SIAP_UPLOAD');

  // Toast / Notification
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const loadData = () => {
    const list = getFakturPajakList();
    setFakturList(list);
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('faktur_pajak_updated', handleUpdate);
    window.addEventListener('store_updated', handleUpdate);
    return () => {
      window.removeEventListener('faktur_pajak_updated', handleUpdate);
      window.removeEventListener('store_updated', handleUpdate);
    };
  }, []);

  // Ringkasan SPT Masa PPN
  const sptSummary: RingkasanSptMasa = useMemo(() => {
    return getRingkasanSptMasa(selectedBulan, selectedTahun);
  }, [fakturList, selectedBulan, selectedTahun]);

  // Filtered List
  const filteredList = useMemo(() => {
    return fakturList.filter(item => {
      // Tab filter
      if (activeTab === 'keluaran' && (item.jenisFaktur !== 'KELUARAN' || item.jenisPajak !== 'PPN')) return false;
      if (activeTab === 'masukan' && (item.jenisFaktur !== 'MASUKAN' || item.jenisPajak !== 'PPN')) return false;
      if (activeTab === 'pph' && item.jenisPajak === 'PPN') return false;

      // Periode filter
      if (selectedBulan && item.masaPajak !== selectedBulan) return false;
      if (selectedTahun && item.tahunPajak !== selectedTahun) return false;

      // Status filter
      if (selectedStatus !== 'ALL' && item.statusFaktur !== selectedStatus) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchNo = item.nomorFaktur.toLowerCase().includes(q);
        const matchLawan = item.lawanTransaksi.nama.toLowerCase().includes(q);
        const matchNpwp = item.lawanTransaksi.npwp.toLowerCase().includes(q);
        const matchRef = (item.referensiDokumen || '').toLowerCase().includes(q);
        const matchKet = (item.keterangan || '').toLowerCase().includes(q);
        if (!matchNo && !matchLawan && !matchNpwp && !matchRef && !matchKet) return false;
      }

      return true;
    });
  }, [fakturList, activeTab, selectedBulan, selectedTahun, selectedStatus, searchQuery]);

  // Open modal create
  const handleOpenCreateModal = (defaultJenis: JenisFakturPajak = 'KELUARAN') => {
    const d = new Date();
    const tgl = d.toISOString().slice(0, 10);
    const generatedNo = generateNomorFakturPajak(defaultJenis, '01', d.getFullYear());

    setModalMode('create');
    setEditingId(null);
    setFormJenisFaktur(defaultJenis);
    setFormJenisPajak('PPN');
    setFormKodeTransaksi('01');
    setFormNomorFaktur(generatedNo);
    setFormTanggal(tgl);
    setFormNamaLawan('');
    setFormNpwpLawan('');
    setFormAlamatLawan('');
    setFormRefDokumen('');
    setFormKeterangan('Penyerahan Jasa Jahit / Pakaian Jadi Konveksi');
    setFormDpp(0);
    setFormTarif(11);
    setFormCatatJurnal(true);
    setFormStatusFaktur('SIAP_UPLOAD');
    setIsModalOpen(true);
  };

  // Open modal edit
  const handleOpenEditModal = (item: FakturPajakItem) => {
    setModalMode('edit');
    setEditingId(item.id);
    setFormJenisFaktur(item.jenisFaktur);
    setFormJenisPajak(item.jenisPajak);
    setFormKodeTransaksi(item.kodeTransaksi || '01');
    setFormNomorFaktur(item.nomorFaktur);
    setFormTanggal(item.tanggalFaktur);
    setFormNamaLawan(item.lawanTransaksi.nama);
    setFormNpwpLawan(item.lawanTransaksi.npwp);
    setFormAlamatLawan(item.lawanTransaksi.alamat);
    setFormRefDokumen(item.referensiDokumen || '');
    setFormKeterangan(item.keterangan);
    setFormDpp(item.dpp);
    setFormTarif(item.tarifPersen);
    setFormCatatJurnal(false); // don't duplicate journal on edit
    setFormStatusFaktur(item.statusFaktur);
    setIsModalOpen(true);
  };

  // Pull from invoice / bill
  const handleTarikDariInvoice = (nomorInv: string) => {
    if (!nomorInv) return;
    const invList = getInvoiceList();
    const inv = invList.find(i => i.nomorInvoice === nomorInv || i.id === nomorInv);
    if (inv) {
      setFormRefDokumen(inv.nomorInvoice);
      setFormNamaLawan(inv.namaPelanggan);
      setFormDpp(inv.subtotal || inv.totalTagihan);
      setFormKeterangan(`Faktur Pajak atas Penjualan Invoice ${inv.nomorInvoice} (${inv.deskripsi || 'Produksi Konveksi'})`);
      showNotification('success', `Data ditarik dari Invoice ${inv.nomorInvoice}!`);
    }
  };

  const handleTarikDariTagihan = (nomorBill: string) => {
    if (!nomorBill) return;
    const billList = getBillList();
    const bill = billList.find(b => b.nomorTagihan === nomorBill || b.id === nomorBill);
    if (bill) {
      setFormRefDokumen(bill.nomorTagihan);
      setFormNamaLawan(bill.namaSupplier);
      setFormDpp(bill.subtotal || bill.totalTagihan);
      setFormKeterangan(`Faktur Pajak Masukan atas Pembelian Tagihan ${bill.nomorTagihan}`);
      showNotification('success', `Data ditarik dari Tagihan Supplier ${bill.nomorTagihan}!`);
    }
  };

  // Auto calculate tax
  const calculatedTax = useMemo(() => {
    return Math.round((formDpp * formTarif) / 100);
  }, [formDpp, formTarif]);

  // Handle Save
  const handleSaveFaktur = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNamaLawan.trim()) {
      showNotification('error', 'Nama lawan transaksi / pembeli / supplier wajib diisi.');
      return;
    }
    if (formDpp <= 0) {
      showNotification('error', 'Dasar Pengenaan Pajak (DPP) harus lebih dari 0.');
      return;
    }

    const res = simpanFakturPajak(
      {
        id: editingId || undefined,
        nomorFaktur: formNomorFaktur,
        tanggalFaktur: formTanggal,
        jenisFaktur: formJenisFaktur,
        jenisPajak: formJenisPajak,
        kodeTransaksi: formKodeTransaksi,
        lawanTransaksi: {
          nama: formNamaLawan,
          npwp: formNpwpLawan,
          alamat: formAlamatLawan
        },
        referensiDokumen: formRefDokumen,
        keterangan: formKeterangan,
        dpp: formDpp,
        tarifPersen: formTarif,
        jumlahPajak: calculatedTax,
        statusFaktur: formStatusFaktur
      },
      {
        catatJurnal: modalMode === 'create' && formCatatJurnal
      }
    );

    if (res.status === 'success') {
      showNotification('success', res.message);
      setIsModalOpen(false);
      loadData();
    } else {
      showNotification('error', res.message);
    }
  };

  // Handle Delete
  const handleDelete = (id: string, nomor: string) => {
    if (window.confirm(`Hapus Faktur Pajak ${nomor}? Jurnal penyesuaian terkait akan ikut dihapus.`)) {
      const res = hapusFakturPajak(id, { hapusJurnalTerkait: true });
      if (res.status === 'success') {
        showNotification('success', res.message);
        loadData();
      } else {
        showNotification('error', res.message);
      }
    }
  };

  // Export e-Faktur DJP CSV
  const handleExportEfakturCsv = (jenis: 'KELUARAN' | 'MASUKAN') => {
    const items = fakturList.filter(f => f.jenisFaktur === jenis && f.jenisPajak === 'PPN' && f.statusFaktur !== 'BATAL');
    if (items.length === 0) {
      showNotification('error', `Tidak ada data Faktur Pajak ${jenis === 'KELUARAN' ? 'Keluaran' : 'Masukan'} untuk diekspor.`);
      return;
    }

    const csvContent = generateEfakturCsv(items, jenis);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `eFaktur_DJP_${jenis}_Masa_${selectedBulan}_${selectedTahun}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showNotification('success', `File CSV e-Faktur ${jenis} berhasil diunduh. Format siap diimpor ke aplikasi e-Faktur DJP.`);
  };

  // Month Names
  const monthNames = [
    { value: 1, label: 'Januari' },
    { value: 2, label: 'Februari' },
    { value: 3, label: 'Maret' },
    { value: 4, label: 'April' },
    { value: 5, label: 'Mei' },
    { value: 6, label: 'Juni' },
    { value: 7, label: 'Juli' },
    { value: 8, label: 'Agustus' },
    { value: 9, label: 'September' },
    { value: 10, label: 'Oktober' },
    { value: 11, label: 'November' },
    { value: 12, label: 'Desember' }
  ];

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

      {/* Header View */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="p-2 bg-blue-100 text-blue-700 rounded-lg">
              <FileText className="w-6 h-6" />
            </span>
            <h1 className="text-2xl font-bold text-slate-800">Pajak & e-Faktur DJP (Tax Engine)</h1>
          </div>
          <p className="text-sm text-slate-500">
            Dukungan penuh penerbitan Faktur Pajak PPN 11%, Bukti Potong PPh (21/23/Final UMKM), rekonsiliasi SPT Masa, dan ekspor berkas impor resmi e-Faktur DJP.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleExportEfakturCsv('KELUARAN')}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium border border-slate-300 transition-colors shadow-xs"
            title="Download CSV Format Impor e-Faktur DJP"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Ekspor e-Faktur DJP</span>
          </button>
          <button
            onClick={() => handleOpenCreateModal('KELUARAN')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Faktur Pajak</span>
          </button>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* PPN Keluaran */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">PPN Keluaran (Penjualan)</span>
            <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-md">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl font-bold text-slate-800">
            {formatRupiah(sptSummary.totalPpnKeluaran)}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            DPP: {formatRupiah(sptSummary.totalDppKeluaran)} ({sptSummary.fakturKeluaranCount} Faktur)
          </p>
        </div>

        {/* PPN Masukan */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">PPN Masukan (Pembelian)</span>
            <span className="p-1.5 bg-blue-50 text-blue-600 rounded-md">
              <ArrowDownLeft className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl font-bold text-slate-800">
            {formatRupiah(sptSummary.totalPpnMasukan)}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            DPP: {formatRupiah(sptSummary.totalDppMasukan)} ({sptSummary.fakturMasukanCount} Faktur)
          </p>
        </div>

        {/* Kurang / Lebih Bayar PPN */}
        <div className={`p-5 rounded-xl border shadow-xs ${
          sptSummary.selisihPpnKurangLebihBayar > 0
            ? 'bg-amber-50/60 border-amber-200 text-amber-900'
            : 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
        }`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              {sptSummary.selisihPpnKurangLebihBayar >= 0 ? 'PPN Kurang Bayar (KB)' : 'PPN Lebih Bayar (LB)'}
            </span>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/80 border">
              SPT Masa
            </span>
          </div>
          <div className="text-xl font-bold">
            {formatRupiah(Math.abs(sptSummary.selisihPpnKurangLebihBayar))}
          </div>
          <p className="text-xs mt-1 opacity-80">
            {sptSummary.selisihPpnKurangLebihBayar >= 0
              ? 'Wajib disetor ke Kas Negara sebelum akhir bulan berikutnya.'
              : 'Dapat dikompensasikan ke masa pajak berikutnya.'}
          </p>
        </div>

        {/* Total PPh */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total PPh (21/23/Final)</span>
            <span className="p-1.5 bg-purple-50 text-purple-600 rounded-md">
              <Percent className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl font-bold text-slate-800">
            {formatRupiah(sptSummary.totalPph21 + sptSummary.totalPph23 + sptSummary.totalPphFinal)}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Final 0.5%: {formatRupiah(sptSummary.totalPphFinal)} | PPh 23: {formatRupiah(sptSummary.totalPph23)}
          </p>
        </div>
      </div>

      {/* Tabs & Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap border-b border-slate-200 px-4 bg-slate-50/50">
          <button
            onClick={() => setActiveTab('keluaran')}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'keluaran'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Faktur Pajak Keluaran (Sales)</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-blue-100 text-blue-700">
              {fakturList.filter(f => f.jenisFaktur === 'KELUARAN' && f.jenisPajak === 'PPN').length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('masukan')}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'masukan'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Faktur Pajak Masukan (Purchases)</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-slate-200 text-slate-700">
              {fakturList.filter(f => f.jenisFaktur === 'MASUKAN' && f.jenisPajak === 'PPN').length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('pph')}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'pph'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Bukti Potong PPh (21/23/Final)</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-purple-100 text-purple-700">
              {fakturList.filter(f => f.jenisPajak !== 'PPN').length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('spt')}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'spt'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileCheck className="w-4 h-4" />
            <span>Rekap SPT Masa & e-Faktur</span>
          </button>
        </div>

        {/* Filter Controls (for table tabs) */}
        {activeTab !== 'spt' && (
          <div className="p-4 bg-white border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari No Faktur, NPWP, Nama..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Masa:</span>
                <select
                  value={selectedBulan}
                  onChange={e => setSelectedBulan(Number(e.target.value))}
                  className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-700"
                >
                  {monthNames.map(m => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>

                <select
                  value={selectedTahun}
                  onChange={e => setSelectedTahun(Number(e.target.value))}
                  className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-700"
                >
                  {[2025, 2026, 2027].map(yr => (
                    <option key={yr} value={yr}>{yr}</option>
                  ))}
                </select>

                <select
                  value={selectedStatus}
                  onChange={e => setSelectedStatus(e.target.value)}
                  className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-700"
                >
                  <option value="ALL">Semua Status</option>
                  <option value="DRAFT">Draft</option>
                  <option value="SIAP_UPLOAD">Siap Upload DJP</option>
                  <option value="TERLAPOR">Terlapor</option>
                  <option value="BATAL">Batal</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExportEfakturCsv(activeTab === 'masukan' ? 'MASUKAN' : 'KELUARAN')}
                className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh CSV e-Faktur</span>
              </button>
            </div>
          </div>
        )}

        {/* Content Tabs */}
        {activeTab === 'spt' ? (
          /* SPT Masa Tab */
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Formulir SPT Masa PPN 1111 (Masa {monthNames.find(m => m.value === selectedBulan)?.label} {selectedTahun})</h3>
                <p className="text-xs text-slate-500">Rekapitulasi Formulir Induk dan Lampiran 1111 A1/A2 (Pajak Keluaran) & 1111 B1/B2 (Pajak Masukan)</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border rounded-lg flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak SPT</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Box A: Pajak Keluaran */}
              <div className="border border-slate-200 rounded-xl p-5 space-y-3 bg-slate-50/50">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                  I. Penyerahan Barang & Jasa (Pajak Keluaran)
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b">
                    <span className="text-slate-600">A. Terutang PPN (Ekspor & Domestik):</span>
                    <span className="font-semibold text-slate-800">{formatRupiah(sptSummary.totalDppKeluaran)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b">
                    <span className="text-slate-600">B. PPN Yang Dipungut Sendiri (11%):</span>
                    <span className="font-bold text-emerald-700">{formatRupiah(sptSummary.totalPpnKeluaran)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b">
                    <span className="text-slate-600">C. Jumlah Faktur Terbit:</span>
                    <span className="font-semibold text-slate-800">{sptSummary.fakturKeluaranCount} Dokumen</span>
                  </div>
                </div>
              </div>

              {/* Box B: Pajak Masukan */}
              <div className="border border-slate-200 rounded-xl p-5 space-y-3 bg-slate-50/50">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
                  II. Penghitungan PPN Kurang / Lebih Bayar
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b">
                    <span className="text-slate-600">A. Pajak Masukan Yang Dapat Dikreditkan:</span>
                    <span className="font-bold text-blue-700">{formatRupiah(sptSummary.totalPpnMasukan)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b">
                    <span className="text-slate-600">B. Pajak Keluaran Yang Harus Dipungut:</span>
                    <span className="font-semibold text-slate-800">{formatRupiah(sptSummary.totalPpnKeluaran)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b font-bold text-sm">
                    <span className={sptSummary.selisihPpnKurangLebihBayar >= 0 ? 'text-amber-800' : 'text-emerald-800'}>
                      {sptSummary.selisihPpnKurangLebihBayar >= 0 ? 'C. PPN Kurang Bayar (KB):' : 'C. PPN Lebih Bayar (LB):'}
                    </span>
                    <span className={sptSummary.selisihPpnKurangLebihBayar >= 0 ? 'text-amber-700' : 'text-emerald-700'}>
                      {formatRupiah(Math.abs(sptSummary.selisihPpnKurangLebihBayar))}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Skema e-Faktur DJP */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-900 space-y-2">
              <p className="font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                Panduan Impor e-Faktur DJP:
              </p>
              <ol className="list-decimal pl-4 space-y-1 text-slate-700">
                <li>Klik tombol <strong>"Ekspor e-Faktur DJP"</strong> di bagian atas untuk mengunduh file CSV.</li>
                <li>Buka aplikasi <strong>e-Faktur Desktop DJP</strong> atau e-Faktur Web.</li>
                <li>Pilih menu <em>Faktur &gt; Pajak Keluaran / Masukan &gt; Impor</em>, lalu pilih berkas CSV yang baru saja diunduh.</li>
                <li>Setelah divalidasi, lakukan <em>Upload Faktur</em> dan dapatkan QR-Code / approval resmi dari Direktorat Jenderal Pajak.</li>
              </ol>
            </div>
          </div>
        ) : (
          /* Table of Faktur Pajak */
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-600 font-semibold uppercase tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4">No. Faktur / Bukti Potong</th>
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Lawan Transaksi</th>
                  <th className="py-3 px-4">NPWP / NIK</th>
                  <th className="py-3 px-4">Referensi Dokumen</th>
                  <th className="py-3 px-4 text-right">DPP (Rp)</th>
                  <th className="py-3 px-4 text-center">Tarif</th>
                  <th className="py-3 px-4 text-right">Pajak (Rp)</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredList.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-slate-400">
                      Tidak ada faktur pajak pada filter ini. Klik <strong>"Buat Faktur Pajak"</strong> untuk mendaftarkan faktur baru.
                    </td>
                  </tr>
                ) : (
                  filteredList.map(item => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-mono font-medium text-slate-800">
                        {item.nomorFaktur}
                        <div className="text-[10px] text-slate-400 font-sans">{item.keterangan}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {item.tanggalFaktur}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800">
                        {item.lawanTransaksi.nama}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                        {item.lawanTransaksi.npwp || '-'}
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">
                        {item.referensiDokumen || '-'}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-800">
                        {formatRupiah(item.dpp)}
                      </td>
                      <td className="py-3 px-4 text-center font-semibold text-slate-600">
                        {item.tarifPersen}%
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-blue-700">
                        {formatRupiah(item.jumlahPajak)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            item.statusFaktur === 'TERLAPOR'
                              ? 'bg-emerald-100 text-emerald-800'
                              : item.statusFaktur === 'SIAP_UPLOAD'
                              ? 'bg-blue-100 text-blue-800'
                              : item.statusFaktur === 'BATAL'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.statusFaktur}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenEditModal(item)}
                            className="p-1 hover:bg-slate-200 text-slate-600 rounded transition-colors"
                            title="Edit Faktur Pajak"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id, item.nomorFaktur)}
                            className="p-1 hover:bg-rose-100 text-rose-600 rounded transition-colors"
                            title="Hapus Faktur Pajak"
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
        )}
      </div>

      {/* Modal Form Tambah / Edit Faktur */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-200">
              <h3 className="text-lg font-bold text-slate-800">
                {modalMode === 'create' ? 'Penerbitan Faktur Pajak Baru' : 'Edit Data Faktur Pajak'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFaktur} className="p-6 space-y-4 text-xs">
              {/* Opsi Tarik dari Invoice atau Tagihan */}
              {modalMode === 'create' && (
                <div className="bg-blue-50/70 p-3.5 rounded-lg border border-blue-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-blue-900 font-medium">
                    Tarik otomatis dari Invoice (AR) atau Tagihan (AP):
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const invs = getInvoiceList();
                        if (invs.length === 0) {
                          showNotification('error', 'Belum ada invoice penjualan yang tercatat.');
                          return;
                        }
                        const first = invs[0];
                        handleTarikDariInvoice(first.nomorInvoice);
                      }}
                      className="px-2.5 py-1 bg-white hover:bg-blue-100 text-blue-700 border border-blue-300 rounded font-medium shadow-2xs"
                    >
                      Ambil Invoice Penjualan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const bills = getBillList();
                        if (bills.length === 0) {
                          showNotification('error', 'Belum ada tagihan supplier yang tercatat.');
                          return;
                        }
                        const first = bills[0];
                        handleTarikDariTagihan(first.nomorTagihan);
                      }}
                      className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded font-medium shadow-2xs"
                    >
                      Ambil Tagihan Supplier
                    </button>
                  </div>
                </div>
              )}

              {/* Jenis Faktur & Jenis Pajak */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Jenis Faktur</label>
                  <select
                    value={formJenisFaktur}
                    onChange={e => {
                      const val = e.target.value as JenisFakturPajak;
                      setFormJenisFaktur(val);
                      setFormNomorFaktur(generateNomorFakturPajak(val, formKodeTransaksi));
                    }}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-medium"
                  >
                    <option value="KELUARAN">Pajak Keluaran (Penjualan)</option>
                    <option value="MASUKAN">Pajak Masukan (Pembelian)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Jenis Pajak</label>
                  <select
                    value={formJenisPajak}
                    onChange={e => {
                      const val = e.target.value as JenisPajak;
                      setFormJenisPajak(val);
                      if (val === 'PPN') setFormTarif(11);
                      else if (val === 'PPH23') setFormTarif(2);
                      else if (val === 'PPH_FINAL') setFormTarif(0.5);
                      else if (val === 'PPH21') setFormTarif(5);
                    }}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-medium"
                  >
                    <option value="PPN">PPN (Pajak Pertambahan Nilai)</option>
                    <option value="PPH23">PPh Pasal 23 (Jasa Makloon / Konveksi)</option>
                    <option value="PPH_FINAL">PPh Final UMKM 0.5% (PP 55/2022)</option>
                    <option value="PPH21">PPh Pasal 21 (Upah Tenaga Kerja)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kode Transaksi DJP</label>
                  <select
                    value={formKodeTransaksi}
                    onChange={e => {
                      setFormKodeTransaksi(e.target.value);
                      setFormNomorFaktur(generateNomorFakturPajak(formJenisFaktur, e.target.value));
                    }}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-medium"
                  >
                    <option value="01">01 - Kepada Selain Pemungut PPN</option>
                    <option value="02">02 - Kepada Pemungut Instansi Pemerintah</option>
                    <option value="03">03 - Kepada Pemungut BUMN</option>
                    <option value="04">04 - DPP Nilai Lain</option>
                    <option value="07">07 - Penyerahan Tidak Dipungut</option>
                    <option value="08">08 - Penyerahan Dibebaskan</option>
                  </select>
                </div>
              </div>

              {/* Nomor Faktur & Tanggal */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nomor Faktur Pajak (NSFP)
                  </label>
                  <input
                    type="text"
                    value={formNomorFaktur}
                    onChange={e => setFormNomorFaktur(e.target.value)}
                    placeholder="Contoh: 010.026-26.00000001"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tanggal Faktur</label>
                  <input
                    type="date"
                    value={formTanggal}
                    onChange={e => setFormTanggal(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                    required
                  />
                </div>
              </div>

              {/* Lawan Transaksi */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nama Lawan Transaksi</label>
                  <input
                    type="text"
                    value={formNamaLawan}
                    onChange={e => setFormNamaLawan(e.target.value)}
                    placeholder="Nama Perusahaan / Pembeli / Supplier"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">NPWP / NIK (15 atau 16 Digit)</label>
                  <input
                    type="text"
                    value={formNpwpLawan}
                    onChange={e => setFormNpwpLawan(e.target.value)}
                    placeholder="00.000.000.0-000.000 atau NIK KTP"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Alamat Lengkap</label>
                <input
                  type="text"
                  value={formAlamatLawan}
                  onChange={e => setFormAlamatLawan(e.target.value)}
                  placeholder="Alamat lengkap sesuai NPWP"
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Referensi Dokumen</label>
                  <input
                    type="text"
                    value={formRefDokumen}
                    onChange={e => setFormRefDokumen(e.target.value)}
                    placeholder="No. Invoice / Tagihan / PO"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status Faktur</label>
                  <select
                    value={formStatusFaktur}
                    onChange={e => setFormStatusFaktur(e.target.value as StatusFakturPajak)}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-semibold"
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="SIAP_UPLOAD">Siap Upload e-Faktur</option>
                    <option value="TERLAPOR">Terlapor / Approved DJP</option>
                    <option value="BATAL">Batal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Deskripsi / Keterangan Transaksi</label>
                <input
                  type="text"
                  value={formKeterangan}
                  onChange={e => setFormKeterangan(e.target.value)}
                  placeholder="Contoh: Produksi Kaos Raglan Polos Combed 30s (1.000 Pcs)"
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              {/* Perhitungan DPP & Pajak */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Dasar Pengenaan Pajak (DPP)</label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">Rp</span>
                    <input
                      type="number"
                      value={formDpp || ''}
                      onChange={e => setFormDpp(Number(e.target.value))}
                      placeholder="0"
                      className="w-full pl-8 pr-2 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-slate-800"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tarif Pajak (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formTarif}
                    onChange={e => setFormTarif(Number(e.target.value))}
                    className="w-full p-1.5 bg-white border border-slate-300 rounded-lg font-semibold text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nilai Pajak Terutang</label>
                  <div className="p-1.5 bg-blue-100 text-blue-900 border border-blue-300 rounded-lg font-bold text-sm text-right">
                    {formatRupiah(calculatedTax)}
                  </div>
                </div>
              </div>

              {/* Jurnal Otomatis Checkbox */}
              {modalMode === 'create' && (
                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="catatJurnalPajak"
                    checked={formCatatJurnal}
                    onChange={e => setFormCatatJurnal(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <label htmlFor="catatJurnalPajak" className="text-slate-700 font-medium">
                    Posting Jurnal Akuntansi Pajak Otomatis (Double-Entry Balance ke Akun PPN / PPh)
                  </label>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-100 rounded-lg font-medium text-slate-700 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-xs transition-colors"
                >
                  {modalMode === 'create' ? 'Simpan Faktur Pajak' : 'Perbarui Data'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
