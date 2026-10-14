import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  HelpCircle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  Package,
  ShoppingCart,
  Scissors,
  Layers,
  Factory,
  CreditCard,
  Receipt,
  FileText,
  Database,
  ShieldCheck,
  Search,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  ExternalLink,
  ShoppingBag,
  Palette,
  DollarSign,
  Building2,
  Truck,
  FileCheck,
  Settings,
  Users,
  Server,
  RefreshCw
} from 'lucide-react';
import { ViewType } from '../Sidebar';

interface PanduanViewProps {
  onNavigate?: (view: ViewType) => void;
}

export const PanduanView: React.FC<PanduanViewProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'alur' | 'modul' | 'jurnal' | 'marketplace' | 'transisi' | 'faq'>('alur');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [selectedModulDetail, setSelectedModulDetail] = useState<string>('pembelian');

  // FAQ data
  const faqList = [
    {
      q: 'Mengapa tombol "Simpan Pengadaan" atau "Input Jurnal" terkunci / tidak bisa diklik?',
      a: 'Aplikasi ATRA menerapkan prinsip "Strict Double-Entry Bookkeeping". Tombol hanya akan aktif jika nominal transaksi lebih dari 0, akun debit dan kredit sudah dipilih lengkap, dan nilai debit sama dengan nilai kredit (Balance = 0). Ini mencegah data akuntansi timpang.'
    },
    {
      q: 'Apakah order yang baru di-input dari Marketplace langsung masuk ke Jurnal Akuntansi?',
      a: 'TIDAK. Sesuai SAK EMKM dan prinsip konservatisme akuntansi, pesanan berstatus BARU belum menimbulkan perpindahan hak milik barang dan belum ada pemotongan bahan. Jurnal baru mulai dicatat saat bahan masuk ke produksi (BDP) atau saat barang telah dikirim ke pelanggan (Piutang Escrow pada Pendapatan).'
    },
    {
      q: 'Bagaimana alur akuntansi saat pesanan marketplace dikirim dan saldo dicairkan?',
      a: 'Saat pesanan diubah menjadi TERKIRIM, sistem mencatat [Debit] Piutang Escrow Marketplace dan [Kredit] Pendapatan Penjualan, serta [Debit] Beban Pokok Penjualan (HPP) dan [Kredit] Persediaan BDP. Saat saldo ditarik/dicairkan ke rekening bank, jurnalnya adalah [Debit] Kas/Bank + [Debit] Beban Admin Marketplace pada [Kredit] Piutang Escrow Marketplace (Pendapatan TIDAK diakui dua kali).'
    },
    {
      q: 'Bagaimana cara membatalkan atau merevisi transaksi yang sudah tersimpan?',
      a: 'Sesuai standar audit trail akuntansi (Immutability), transaksi yang telah dijurnal tidak boleh dihapus secara diam-diam. Sistem ATRA secara otomatis menerbitkan "Jurnal Pembalik (Storno)" untuk menetralkan saldo persediaan, kas, atau piutang dengan riwayat audit yang tercatat di Log Aktivitas.'
    },
    {
      q: 'Apa perbedaan antara "Pengadaan Bahan Baku" dan "Pembelian Barang Jadi"?',
      a: 'Pengadaan Bahan Baku adalah pembelian bahan mentah (kain per roll/kg, benang) yang akan diproses melalui tahap cutting, sablon/print, dan jahit. Sedangkan Pembelian Barang Jadi adalah pembelian pakaian jadi siap jual (reselling/grosir) yang langsung menambah stok barang jadi tanpa melalui proses manufaktur.'
    },
    {
      q: 'Aplikasi digunakan secara paralel dengan versi lama, bagaimana cara sinkronisasi datanya?',
      a: 'Data operasional (order, bahan, jahit, print, jurnal) tersimpan aman di Supabase Cloud yang sama. Untuk sinkronisasi ke versi baru: (1) Jalankan skrip DDL SQL di Supabase SQL Editor; (2) Di aplikasi versi baru, klik "Tarik Semua Data dari Supabase"; (3) Klik "Sinkronkan Akun Standar ke Cloud" di menu Database. Semua pesanan yang sedang berjalan (status PROSES) otomatis terhubung ke jurnal BDP baru tanpa input ulang.'
    },
    {
      q: 'Bagaimana cara mencadangkan data jika menggunakan Supabase Cloud?',
      a: 'Buka menu "Pusat Database & Backup Cloud". Anda dapat mengklik "Download Backup JSON Lengkap", atau menjalankan "Kirim Seluruh Data Lokal ke Supabase" untuk memastikan cloud database selalu sinkron dengan data lokal.'
    }
  ];

  const filteredFaq = useMemo(() => {
    if (!searchQuery.trim()) return faqList;
    const q = searchQuery.toLowerCase();
    return faqList.filter(f => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q));
  }, [searchQuery]);

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-slate-900 via-indigo-950 to-blue-900 text-white p-8 md:p-10 shadow-xl border border-slate-800">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            Pusat Pengetahuan & Panduan Resmi
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
            Panduan Penggunaan ERP ATRA System
          </h1>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed">
            SOP lengkap operasional konveksi manufaktur, alur pesanan omnichannel (Marketplace & POS), kalkulasi biaya HPP, dan pembukuan akuntansi otomatis berstandar SAK EMKM.
          </p>

          {/* Quick Search */}
          <div className="pt-2">
            <div className="relative max-w-xl">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Cari alur kerja, nama menu, cheatsheet jurnal, atau solusi kendala..."
                className="w-full bg-slate-800/90 border border-slate-700 text-white placeholder-slate-400 text-sm rounded-2xl pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-400 shadow-inner"
              />
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-white text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute right-0 top-0 -mt-10 -mr-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
      </div>

      {/* Main Tabs */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2 bg-white p-2 rounded-2xl shadow-xs">
        {[
          { id: 'alur', label: 'Alur Bisnis End-to-End', icon: RefreshCw },
          { id: 'modul', label: 'Panduan Modul Aplikasi', icon: BookOpen },
          { id: 'jurnal', label: 'Cheatsheet Jurnal Akuntansi', icon: Receipt },
          { id: 'marketplace', label: 'Integrasi Marketplace', icon: ShoppingBag },
          { id: 'transisi', label: 'Transisi & Sinkronisasi Paralel', icon: Database },
          { id: 'faq', label: 'Tanya Jawab & Troubleshooting', icon: HelpCircle }
        ].map(tab => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-3 rounded-xl font-bold text-sm flex items-center gap-2 whitespace-nowrap transition ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <IconComponent className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ALUR BISNIS END-TO-END */}
      {activeTab === 'alur' && (
        <div className="space-y-8 animate-fade-in">
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
            <div>
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                <RefreshCw className="w-6 h-6 text-blue-600" />
                Siklus Operasional Lengkap Konveksi ATRA
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Ikuti 6 tahapan utama mulai dari pengadaan bahan baku hingga penutupan laba rugi bulanan:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Step 1 */}
              <div className="bg-linear-to-b from-blue-50/50 to-white p-6 rounded-2xl border border-blue-100 relative group hover:shadow-md transition">
                <div className="flex items-center justify-between mb-4">
                  <span className="w-8 h-8 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                    1
                  </span>
                  <span className="text-xs font-bold text-blue-700 bg-blue-100/60 px-2.5 py-1 rounded-full uppercase">
                    Pengadaan
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-base mb-2">Beli Bahan Baku / Barang Jadi</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Catat pembelian kain roll/kg di menu <strong>Pembelian &rarr; Bahan Baku</strong> atau beli pakaian jadi di <strong>Pembelian &rarr; Barang Jadi</strong>. Jurnal persediaan otomatis terbit.
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600">
                  <span>Menu: Pembelian</span>
                  {onNavigate && (
                    <button onClick={() => onNavigate('view-pengadaan')} className="hover:underline flex items-center gap-1">
                      Buka Modul <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Step 2 */}
              <div className="bg-linear-to-b from-indigo-50/50 to-white p-6 rounded-2xl border border-indigo-100 relative group hover:shadow-md transition">
                <div className="flex items-center justify-between mb-4">
                  <span className="w-8 h-8 rounded-full bg-indigo-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                    2
                  </span>
                  <span className="text-xs font-bold text-indigo-700 bg-indigo-100/60 px-2.5 py-1 rounded-full uppercase">
                    Cutting Pola
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-base mb-2">Potong Bahan (SPK Cutting)</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Pilih bahan dari pengadaan, tentukan kategori pakaian & rincian ukuran (S/M/L/XL). Sistem memvalidasi berat bahan & waste, lalu menghitung saldo bahan tersisa.
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600">
                  <span>Menu: SPK Cutting</span>
                  {onNavigate && (
                    <button onClick={() => onNavigate('view-cutting')} className="hover:underline flex items-center gap-1">
                      Buka Modul <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Step 3 */}
              <div className="bg-linear-to-b from-pink-50/50 to-white p-6 rounded-2xl border border-pink-100 relative group hover:shadow-md transition">
                <div className="flex items-center justify-between mb-4">
                  <span className="w-8 h-8 rounded-full bg-pink-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                    3
                  </span>
                  <span className="text-xs font-bold text-pink-700 bg-pink-100/60 px-2.5 py-1 rounded-full uppercase">
                    Sablon & Jahit
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-base mb-2">Proses Print, Sablon & Jahit</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Kelompokkan pesanan ke SPK Batch Print Sablon atau Batch Jahit. Saat status selesai, biaya dikapitalisasi ke akun aset <strong>Persediaan BDP (1105.03)</strong>.
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-pink-600">
                  <span>Menu: SPK Sablon & Jahit</span>
                  {onNavigate && (
                    <button onClick={() => onNavigate('view-batch-print')} className="hover:underline flex items-center gap-1">
                      Buka Modul <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Step 4 */}
              <div className="bg-linear-to-b from-emerald-50/50 to-white p-6 rounded-2xl border border-emerald-100 relative group hover:shadow-md transition">
                <div className="flex items-center justify-between mb-4">
                  <span className="w-8 h-8 rounded-full bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                    4
                  </span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100/60 px-2.5 py-1 rounded-full uppercase">
                    Penjualan
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-base mb-2">Input Order & Sync Marketplace</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Terima order dari pelanggan custom, import laporan penjualan Excel dari Shopee/TikTok/Tokopedia, atau gunakan kasir POS untuk penjualan retail langsung.
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-600">
                  <span>Menu: Pesanan Penjualan</span>
                  {onNavigate && (
                    <button onClick={() => onNavigate('view-order')} className="hover:underline flex items-center gap-1">
                      Buka Modul <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Step 5 */}
              <div className="bg-linear-to-b from-amber-50/50 to-white p-6 rounded-2xl border border-amber-100 relative group hover:shadow-md transition">
                <div className="flex items-center justify-between mb-4">
                  <span className="w-8 h-8 rounded-full bg-amber-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                    5
                  </span>
                  <span className="text-xs font-bold text-amber-700 bg-amber-100/60 px-2.5 py-1 rounded-full uppercase">
                    Pengiriman & HPP
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-base mb-2">Barang Terkirim & Tutup HPP</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Ubah status order menjadi TERKIRIM. Sistem otomatis menutup saldo BDP menjadi Beban Pokok Penjualan (HPP) dan mengakui Pendapatan Penjualan.
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-amber-600">
                  <span>Menu: Pesanan Penjualan</span>
                  {onNavigate && (
                    <button onClick={() => onNavigate('view-order')} className="hover:underline flex items-center gap-1">
                      Buka Modul <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Step 6 */}
              <div className="bg-linear-to-b from-teal-50/50 to-white p-6 rounded-2xl border border-teal-100 relative group hover:shadow-md transition">
                <div className="flex items-center justify-between mb-4">
                  <span className="w-8 h-8 rounded-full bg-teal-600 text-white font-black text-sm flex items-center justify-center shadow-xs">
                    6
                  </span>
                  <span className="text-xs font-bold text-teal-700 bg-teal-100/60 px-2.5 py-1 rounded-full uppercase">
                    Akuntansi
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-base mb-2">Kas, Bank & Laporan Keuangan</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Catat pelunasan piutang/hutang di Kas & Bank, lakukan rekonsiliasi rekening koran, cetak Laba Rugi dan Neraca standar SAK EMKM secara instan.
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-teal-600">
                  <span>Menu: Laporan Keuangan</span>
                  {onNavigate && (
                    <button onClick={() => onNavigate('view-laporan')} className="hover:underline flex items-center gap-1">
                      Buka Modul <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PANDUAN PER MODUL APLIKASI */}
      {activeTab === 'modul' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-fade-in">
          {/* Module Selector Sidebar */}
          <div className="md:col-span-4 space-y-2">
            {[
              { id: 'pembelian', label: '1. Pembelian (Bahan & BJ)', icon: Package, count: '2 Sub-Tab' },
              { id: 'penjualan', label: '2. Penjualan, Order & POS', icon: ShoppingCart, count: '4 Menu' },
              { id: 'manufaktur', label: '3. Produksi & Manufaktur', icon: Factory, count: '5 Menu' },
              { id: 'keuangan', label: '4. Keuangan & Akuntansi', icon: Receipt, count: '7 Menu' },
              { id: 'pengaturan', label: '5. Master & Pengaturan', icon: Settings, count: '5 Menu' }
            ].map(m => {
              const IconComp = m.icon;
              const isSel = selectedModulDetail === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedModulDetail(m.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition flex items-center justify-between ${
                    isSel
                      ? 'bg-blue-600 text-white border-blue-600 shadow-md font-bold'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <IconComp className={`w-5 h-5 ${isSel ? 'text-white' : 'text-blue-600'}`} />
                    <span className="text-sm">{m.label}</span>
                  </div>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full ${isSel ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    {m.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Module Content Details */}
          <div className="md:col-span-8 bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
            {selectedModulDetail === 'pembelian' && (
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                    <Package className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">Modul Pembelian (Procurement)</h3>
                    <p className="text-xs text-slate-500">Mencakup pengadaan bahan baku manufaktur dan belanja pakaian jadi</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                    <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                      Sub-Tab 1: Pengadaan Bahan Baku
                    </h4>
                    <p>Digunakan saat membeli kain roll/kg atau benang dari supplier. Isi nama supplier, jenis bahan, nominal belanja, dan pilih metode bayar (Kas/Bank atau Hutang). Sistem otomatis menjurnal <code>[Debit] 1105.01 Persediaan Bahan Baku</code> dan <code>[Kredit] Kas/Hutang</code>.</p>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                    <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                      Sub-Tab 2: Pembelian Barang Jadi
                    </h4>
                    <p>Digunakan saat membeli pakaian siap jual (grosir/reselling). Isi nama barang, jumlah pcs, harga beli per pcs, dan metode bayar. Sistem otomatis menambah stok di Master Barang Jadi, mencatat mutasi kartu stok MASUK, dan memposting jurnal <code>[Debit] 1105.04 Persediaan Barang Jadi</code>.</p>
                  </div>
                </div>
              </div>
            )}

            {selectedModulDetail === 'penjualan' && (
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                    <ShoppingCart className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">Modul Penjualan, Order & POS</h3>
                    <p className="text-xs text-slate-500">Pusat penjualan omnichannel untuk pesanan custom, marketplace, dan retail</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                    <h4 className="font-bold text-slate-800 text-sm">Pesanan Penjualan (Sales Order) & Cek Marketplace</h4>
                    <p>Mencatat order pemesanan pakaian custom dari pelanggan. Terdapat tab <strong>Cek Order Marketplace</strong> untuk mengimpor file Excel dari Shopee, TikTok Shop, dan Tokopedia, atau menggunakan sinkronisasi API live dan Webhook listener.</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                    <h4 className="font-bold text-slate-800 text-sm">Kasir POS (Point of Sale Retail)</h4>
                    <p>Antarmuka kasir cepat untuk transaksi toko langsung. Mendukung keranjang belanja, barcode scanner, perhitungan kembalian, diskon, cetak struk nota belanja, dan auto-journal pemotongan stok barang jadi ke HPP.</p>
                  </div>
                </div>
              </div>
            )}

            {selectedModulDetail === 'manufaktur' && (
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="p-3 bg-pink-50 text-pink-600 rounded-2xl">
                    <Factory className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">Modul Produksi & Manufaktur</h3>
                    <p className="text-xs text-slate-500">Manajemen work-order dari pola kain, sablon/print, jahit, hingga HPP</p>
                  </div>
                </div>

                <div className="space-y-3 text-xs text-slate-600">
                  <p><strong>SPK & Hasil Cutting:</strong> Input hasil pemotongan kain. Bahan baku yang dipotong akan dikurangi dari stok pengadaan kain.</p>
                  <p><strong>SPK Sablon & Jahit:</strong> Menugaskan pekerjaan batch ke vendor print/sablon dan penjahit. Biaya jahit & sablon dikapitalisasi ke akun <code>1105.03 Persediaan BDP</code> saat status SELESAI.</p>
                  <p><strong>Kalkulasi HPP & Biaya Produksi:</strong> Menampilkan rincian Harga Pokok Produksi per produk dan menetapkan margin keuntungan.</p>
                </div>
              </div>
            )}

            {selectedModulDetail === 'keuangan' && (
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="p-3 bg-teal-50 text-teal-600 rounded-2xl">
                    <Receipt className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">Modul Keuangan & Akuntansi</h3>
                    <p className="text-xs text-slate-500">Pencatatan kas, piutang, hutang, buku besar, aset tetap, pajak, dan laporan SAK EMKM</p>
                  </div>
                </div>

                <div className="space-y-3 text-xs text-slate-600">
                  <p><strong>Kas & Bank:</strong> Penerimaan dan pengeluaran kas operasional, biaya listrik, sewa, gaji, dan mutasi antar kas.</p>
                  <p><strong>Buku Hutang & Piutang:</strong> Memantau jatuh tempo tagihan supplier (AP) dan piutang pelanggan (AR) lengkap dengan jadwal cicilan.</p>
                  <p><strong>Buku Jurnal Umum:</strong> Seluruh riwayat jurnal transaksi otomatis dan manual. Dilengkapi validasi Strict Double-Entry.</p>
                  <p><strong>Laporan Keuangan:</strong> Menyajikan Laporan Laba Rugi, Neraca Keuangan, dan Arus Kas standar SAK EMKM siap audit.</p>
                </div>
              </div>
            )}

            {selectedModulDetail === 'pengaturan' && (
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                  <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                    <Settings className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">Modul Master & Pengaturan Sistem</h3>
                    <p className="text-xs text-slate-500">Konfigurasi akun COA, hak akses user, cloud database, dan log audit</p>
                  </div>
                </div>

                <div className="space-y-3 text-xs text-slate-600">
                  <p><strong>Master Data & Konfigurasi COA:</strong> Menetapkan Bagan Akun (Chart of Accounts), pemetaan akun default BDP/Barang Jadi/Kas, dan kategori pakaian.</p>
                  <p><strong>Manajemen Pengguna & Role:</strong> Mengatur hak akses staf produksi, kasir, dan akunting, serta persetujuan (*Approval Request*) untuk hapus/edit data sensitif.</p>
                  <p><strong>Pusat Database & Backup Cloud:</strong> Mengelola sinkronisasi ke Supabase PostgreSQL, unduh file backup JSON, dan generator skema DDL SQL.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CHEATSHEET JURNAL AKUNTANSI */}
      {activeTab === 'jurnal' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div>
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                <Receipt className="w-6 h-6 text-indigo-600" />
                Daftar Jurnal Otomatis Standar SAK EMKM di ATRA System
              </h2>
              <p className="text-xs text-slate-500">
                Setiap transaksi operasional di bawah ini secara otomatis memposting jurnal double-entry ke Buku Besar:
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 uppercase font-bold border-b border-slate-200">
                    <th className="py-3.5 px-4">Jenis Transaksi</th>
                    <th className="py-3.5 px-4">Pemicu Sistem</th>
                    <th className="py-3.5 px-4 text-emerald-700">Akun [DEBIT]</th>
                    <th className="py-3.5 px-4 text-rose-700">Akun [KREDIT]</th>
                    <th className="py-3.5 px-4">Perlakuan SAK EMKM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-bold text-slate-800">1. Pembelian Bahan Baku</td>
                    <td className="py-3 px-4">Simpan Pengadaan Kain</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-600">1105.01 Persediaan Bahan Baku</td>
                    <td className="py-3 px-4 font-mono font-bold text-rose-600">1101 Kas / 2101 Hutang Usaha</td>
                    <td className="py-3 px-4">Aset lancar bertambah</td>
                  </tr>
                  <tr className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-bold text-slate-800">2. Pembelian Barang Jadi</td>
                    <td className="py-3 px-4">Simpan Beli Barang Jadi</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-600">1105.04 Persediaan Barang Jadi</td>
                    <td className="py-3 px-4 font-mono font-bold text-rose-600">1101 Kas / 2101 Hutang Usaha</td>
                    <td className="py-3 px-4">Stok pakaian jadi bertambah</td>
                  </tr>
                  <tr className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-bold text-slate-800">3. Biaya Sablon / Print</td>
                    <td className="py-3 px-4">Status Batch Print SELESAI</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-600">1105.03 Persediaan BDP</td>
                    <td className="py-3 px-4 font-mono font-bold text-rose-600">1101 Kas / 2101 Hutang</td>
                    <td className="py-3 px-4">Kapitalisasi biaya produksi</td>
                  </tr>
                  <tr className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-bold text-slate-800">4. Biaya Ongkos Jahit</td>
                    <td className="py-3 px-4">Status Batch Jahit SELESAI</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-600">1105.03 Persediaan BDP</td>
                    <td className="py-3 px-4 font-mono font-bold text-rose-600">1101 Kas / 2101 Hutang</td>
                    <td className="py-3 px-4">Kapitalisasi biaya jahit</td>
                  </tr>
                  <tr className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-bold text-slate-800">5. Order Terkirim (Non-Marketplace)</td>
                    <td className="py-3 px-4">Ubah Status TERKIRIM</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-600">1103 Piutang Usaha<br/>5101 Beban Pokok Penjualan (HPP)</td>
                    <td className="py-3 px-4 font-mono font-bold text-rose-600">4101 Pendapatan Penjualan<br/>1105.03 Persediaan BDP</td>
                    <td className="py-3 px-4">Pengakuan omset & penutupan BDP ke HPP</td>
                  </tr>
                  <tr className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-bold text-slate-800">6. Order Terkirim (Marketplace)</td>
                    <td className="py-3 px-4">Ubah Status TERKIRIM</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-600">1103.01 Piutang Escrow Marketplace<br/>5101 Beban Pokok Penjualan (HPP)</td>
                    <td className="py-3 px-4 font-mono font-bold text-rose-600">4101 Pendapatan Penjualan<br/>1105.03 Persediaan BDP</td>
                    <td className="py-3 px-4">Akrual escrow & penutupan HPP</td>
                  </tr>
                  <tr className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-bold text-slate-800">7. Pencairan Dana Marketplace</td>
                    <td className="py-3 px-4">Pencairan Saldo Escrow</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-600">1102 Bank BCA (Bersih)<br/>6104 Beban Admin Marketplace</td>
                    <td className="py-3 px-4 font-mono font-bold text-rose-600">1103.01 Piutang Escrow Marketplace</td>
                    <td className="py-3 px-4">Pelunasan piutang bersih (No double count)</td>
                  </tr>
                  <tr className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-bold text-slate-800">8. Penjualan Kasir POS Retail</td>
                    <td className="py-3 px-4">Bayar Struk Nota Kasir</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-600">1101 Kas Kasir<br/>5101 HPP Barang Jadi</td>
                    <td className="py-3 px-4 font-mono font-bold text-rose-600">4102 Pendapatan POS Retail<br/>1105.04 Persediaan Barang Jadi</td>
                    <td className="py-3 px-4">Omset kasir & pengeluaran stok fisik</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: INTEGRASI MARKETPLACE */}
      {activeTab === 'marketplace' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">Panduan Integrasi Order Marketplace</h2>
                <p className="text-xs text-slate-500">Dua opsi otomatisasi pesanan masuk dari Shopee, TikTok Shop, dan Tokopedia</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Opsi 1 */}
              <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">
                  Opsi 1: Import Batch File Excel / CSV
                </span>
                <h3 className="font-bold text-slate-800 text-base">Unggah File Laporan Seller Center</h3>
                <ol className="list-decimal ml-4 space-y-2 text-xs text-slate-600">
                  <li>Download file laporan pesanan dari Seller Center Shopee / TikTok Shop / Tokopedia.</li>
                  <li>Buka menu <strong>Pesanan Penjualan &rarr; Cek Order Marketplace</strong>.</li>
                  <li>Klik tombol <strong>"Import Excel / CSV"</strong>.</li>
                  <li>Pilih file laporan. Parser pintar sistem akan membaca kolom, mengelompokkan multi-item di nomor pesanan yang sama, dan menampilkan pratinjau tabel.</li>
                  <li>Klik <strong>"Konfirmasi & Simpan Pesanan"</strong>. Pesanan langsung masuk ke daftar order.</li>
                </ol>
              </div>

              {/* Opsi 2 */}
              <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">
                  Opsi 2: Live API & Webhook Realtime
                </span>
                <h3 className="font-bold text-slate-800 text-base">Sinkronisasi Otomatis Tanpa File</h3>
                <ol className="list-decimal ml-4 space-y-2 text-xs text-slate-600">
                  <li>Buka menu <strong>Cek Order Marketplace &rarr; Setting API & Webhook</strong>.</li>
                  <li>Salin <strong>Webhook URL</strong> aplikasi Anda dan daftarkan ke Developer Open Platform (Shopee Open API, TikTok Shop Partner, Tokopedia Developer).</li>
                  <li>Masukkan <em>Partner ID / App Key</em> dan <em>API Secret</em>.</li>
                  <li>Kini setiap kali ada pembeli yang memesan di toko Anda, pesanan otomatis masuk ke sistem ATRA secara realtime!</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: TRANSISI PARALEL & SINKRONISASI DATA */}
      {activeTab === 'transisi' && (
        <div className="space-y-6 animate-fade-in">
          {/* Card 1: Konsep & Jaminan Keamanan */}
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800">Panduan Transisi Pengembangan Paralel &amp; Sinkronisasi Data</h2>
                <p className="text-xs text-slate-500">
                  Cara aman menyinkronkan data transaksi dari versi lama ke versi baru tanpa risiko kehilangan data (Zero Data Loss)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-5 rounded-2xl border border-emerald-200 bg-emerald-50/40 space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Zero Data Loss
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Semua transaksi yang sudah di-input sebelumnya di versi lama <strong>100% aman</strong>. Skrip DDL database Supabase bersifat idempoten (<em>IF NOT EXISTS</em>) dan tidak pernah menghapus kolom atau data yang sudah ada.
                </p>
              </div>

              <div className="p-5 rounded-2xl border border-blue-200 bg-blue-50/40 space-y-2">
                <div className="flex items-center gap-2 text-blue-800 font-bold text-sm">
                  <CheckCircle2 className="w-4 h-4 text-blue-600" />
                  Pesanan Berjalan Otomatis BDP
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Pesanan dan batch print/jahit yang berstatus <strong>PROSES</strong> atau <strong>BELUM SELESAI</strong> otomatis menikmati alur BDP dan HPP baru saat diklik Selesai di versi baru tanpa perlu input ulang.
                </p>
              </div>

              <div className="p-5 rounded-2xl border border-amber-200 bg-amber-50/40 space-y-2">
                <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
                  <FileCheck className="w-4 h-4 text-amber-600" />
                  Metode Cut-Off SAK EMKM
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Transaksi masa lalu yang sudah selesai tetap sah sebagai catatan historis (<em>Audit Trail</em>) agar neraca dan laba rugi bulan lalu tidak berubah secara retroaktif.
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: SOP 4 Langkah Eksekusi */}
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <ArrowRight className="w-5 h-5 text-indigo-600" />
              SOP 4 Langkah Praktis Beralih &amp; Sinkronisasi ke Versi Baru
            </h3>

            <div className="space-y-4">
              <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50 flex items-start gap-4">
                <span className="w-8 h-8 rounded-xl bg-slate-800 text-white flex items-center justify-center font-bold text-sm shrink-0">1</span>
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-800 text-sm">Langkah 1: Unduh Backup Data Lokal (Pengaman Ekstra)</h4>
                  <p className="text-xs text-slate-600">
                    Buka menu <strong>Pengaturan &amp; Master Sistem &rarr; Database Cloud</strong>. Klik tombol <strong>"Unduh Backup Database (.json)"</strong> untuk menyimpan cadangan snapshot data lengkap di komputer Anda.
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50 flex items-start gap-4">
                <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shrink-0">2</span>
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-800 text-sm">Langkah 2: Terapkan Skema DDL SQL di Supabase SQL Editor</h4>
                  <p className="text-xs text-slate-600">
                    Buka Dashboard Supabase Anda &rarr; menu <strong>SQL Editor</strong> &rarr; jalankan berkas <code className="bg-indigo-100 text-indigo-800 px-1 py-0.5 rounded font-mono">supabase_fix_rls.sql</code>. Script ini akan membuat tabel baru (<code className="font-mono">pembelian_barang_jadi</code>, <code className="font-mono">marketplace_incoming</code>) dan mengaktifkan RLS tanpa menyentuh data lama.
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50 flex items-start gap-4">
                <span className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">3</span>
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-800 text-sm">Langkah 3: Buka Versi Baru &amp; Tarik Data dari Cloud (Pull)</h4>
                  <p className="text-xs text-slate-600">
                    Buka aplikasi versi baru di browser. Masuk ke menu <strong>Database Cloud</strong> lalu klik <strong>"Tarik Semua Data dari Supabase"</strong> (atau klik ikon refresh di Header atas). Seluruh pesanan, batch, dan stok yang di-input di versi lama akan langsung terunduh ke tampilan baru.
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50 flex items-start gap-4">
                <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0">4</span>
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-800 text-sm">Langkah 4: Jalankan "Sinkronkan Akun Standar ke Cloud"</h4>
                  <p className="text-xs text-slate-600">
                    Di menu <strong>Database Cloud</strong>, klik tombol hijau <strong>"Sinkronkan Akun Standar ke Cloud"</strong>. Sistem akan mendaftarkan akun aset BDP (<code className="font-mono">1105.03</code>), Barang Jadi (<code className="font-mono">1105.04</code>), dan Escrow (<code className="font-mono">2107</code>) ke database Supabase tanpa menimpa akun buatan pengguna.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-indigo-600 shrink-0" />
              <span>Setelah 4 langkah di atas selesai, tim dapat langsung menggunakan versi baru secara penuh. Seluruh data lama langsung tersinkronisasi dan alur akuntansi baru berjalan rapi.</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: FAQ & TROUBLESHOOTING */}
      {activeTab === 'faq' && (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
            <div>
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                <HelpCircle className="w-6 h-6 text-blue-600" />
                Pertanyaan yang Sering Diajukan (FAQ) & Solusi Kendala
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Temukan jawaban cepat untuk pertanyaan umum dan kendala teknis yang sering dialami pengguna:
              </p>
            </div>

            <div className="space-y-3">
              {filteredFaq.map((faq, idx) => {
                const isOpen = expandedFaq === idx;
                return (
                  <div
                    key={idx}
                    className="border border-slate-200 rounded-2xl overflow-hidden transition"
                  >
                    <button
                      onClick={() => setExpandedFaq(isOpen ? null : idx)}
                      className="w-full text-left p-4.5 bg-slate-50 hover:bg-slate-100 flex items-center justify-between gap-4 font-bold text-slate-800 text-sm transition"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                        {faq.q}
                      </span>
                      {isOpen ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
                    </button>
                    {isOpen && (
                      <div className="p-4.5 bg-white text-xs text-slate-600 leading-relaxed border-t border-slate-100">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
