import React, { useState, useEffect } from 'react';
import {
  BarangJadiItem,
  PosCartItem,
  PosTransaksiItem,
  CompanyProfile,
  AkunItem
} from '../../types';
import {
  getBarangJadiList,
  simpanPosCheckout,
  getCompanyProfile,
  getListAkun,
  getAccountMapping
} from '../../services/store';
import {
  ShoppingCart,
  Search,
  Plus,
  Minus,
  Trash2,
  CheckCircle,
  CreditCard,
  Printer,
  X,
  UserCheck,
  Building2,
  DollarSign,
  PackageCheck,
  Tag,
  Clock,
  Sparkles,
  Receipt
} from 'lucide-react';

interface PosViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const PosView: React.FC<PosViewProps> = ({ showToast }) => {
  const [barangList, setBarangList] = useState<BarangJadiItem[]>([]);
  const [company, setCompany] = useState<CompanyProfile | null>(null);
  const [akunList, setAkunList] = useState<AkunItem[]>([]);

  // Filter States
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Checkout States
  const [cart, setCart] = useState<PosCartItem[]>([]);
  const [namaPelanggan, setNamaPelanggan] = useState<string>('Pelanggan Umum');
  const [metodeBayar, setMetodeBayar] = useState<'tunai' | 'transfer' | 'tempo'>('tunai');
  const [akunBayar, setAkunBayar] = useState<string>('1101');
  const [diskonNota, setDiskonNota] = useState<number>(0);
  const [jumlahBayar, setJumlahBayar] = useState<number>(0);
  const [keterangan, setKeterangan] = useState<string>('');

  // Receipt Modal State
  const [receiptData, setReceiptData] = useState<PosTransaksiItem | null>(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState<boolean>(false);

  const loadData = () => {
    setBarangList(getBarangJadiList());
    setCompany(getCompanyProfile());
    setAkunList(getListAkun().filter(a => a.kategori === 'Aset' || a.kode.startsWith('11')));
    const mapConfig = getAccountMapping();
    setAkunBayar(mapConfig.kasUtama || '1101');
  };

  useEffect(() => {
    loadData();
    const handleStoreUpdate = () => loadData();
    window.addEventListener('store_updated', handleStoreUpdate);
    return () => window.removeEventListener('store_updated', handleStoreUpdate);
  }, []);

  // Filter Catalog Items
  const filteredBarang = barangList.filter(item => {
    const matchSearch =
      item.kodeBarang.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.namaBarang.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = selectedCategory === 'ALL' || item.kategori === selectedCategory;
    return matchSearch && matchCat;
  });

  const categories = Array.from(new Set(barangList.map(b => b.kategori)));

  // Add Item to Cart
  const handleAddToCart = (item: BarangJadiItem) => {
    if (item.stok <= 0) {
      showToast(`Stok ${item.namaBarang} habis!`, 'error');
      return;
    }

    setCart(prev => {
      const existingIdx = prev.findIndex(c => c.barangId === item.id);
      if (existingIdx > -1) {
        const existing = prev[existingIdx];
        if (existing.qty + 1 > item.stok) {
          showToast(`Jumlah melebihi sisa stok (${item.stok} pcs)`, 'error');
          return prev;
        }
        const updated = [...prev];
        const newQty = existing.qty + 1;
        updated[existingIdx] = {
          ...existing,
          qty: newQty,
          subtotal: newQty * existing.hargaJual - existing.diskon
        };
        return updated;
      } else {
        return [
          ...prev,
          {
            barangId: item.id,
            kodeBarang: item.kodeBarang,
            namaBarang: item.namaBarang,
            hargaJual: item.hargaJual,
            hargaBeli: item.hargaBeli,
            qty: 1,
            diskon: 0,
            subtotal: item.hargaJual
          }
        ];
      }
    });
  };

  // Modify Cart Qty
  const handleUpdateQty = (barangId: string, delta: number) => {
    setCart(prev => {
      return prev
        .map(c => {
          if (c.barangId === barangId) {
            const barangItem = barangList.find(b => b.id === barangId);
            const maxStok = barangItem ? barangItem.stok : 999;
            const newQty = c.qty + delta;

            if (newQty > maxStok) {
              showToast(`Sisa stok tersedia hanya ${maxStok} pcs`, 'info');
              return c;
            }

            if (newQty <= 0) return null;
            return {
              ...c,
              qty: newQty,
              subtotal: newQty * c.hargaJual - c.diskon
            };
          }
          return c;
        })
        .filter(Boolean) as PosCartItem[];
    });
  };

  // Remove Item from Cart
  const handleRemoveItem = (barangId: string) => {
    setCart(prev => prev.filter(c => c.barangId !== barangId));
  };

  // Cart Calculations
  const totalSebelumDiskon = cart.reduce((acc, i) => acc + i.qty * i.hargaJual, 0);
  const totalDiskonItem = cart.reduce((acc, i) => acc + i.diskon, 0);
  const totalAkhir = Math.max(0, totalSebelumDiskon - totalDiskonItem - diskonNota);
  const kembalian = Math.max(0, jumlahBayar - totalAkhir);

  // Auto set exact payment if cash paid is less
  useEffect(() => {
    if (metodeBayar !== 'tempo' && jumlahBayar < totalAkhir) {
      setJumlahBayar(totalAkhir);
    }
  }, [totalAkhir, metodeBayar]);

  // Process POS Checkout
  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast('Keranjang belanja masih kosong!', 'error');
      return;
    }

    if (metodeBayar !== 'tempo' && jumlahBayar < totalAkhir) {
      showToast('Jumlah pembayaran kurang dari total tagihan!', 'error');
      return;
    }

    const notaId = `POS-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(
      100 + Math.random() * 900
    )}`;

    const newTransaksi: PosTransaksiItem = {
      idNota: notaId,
      tanggal: new Date().toISOString().slice(0, 10),
      kasir: 'Kasir POS',
      namaPelanggan: namaPelanggan.trim() || 'Pelanggan Umum',
      metodeBayar,
      akunBayar: metodeBayar === 'tempo' ? '1104' : akunBayar,
      items: cart,
      totalSebelumDiskon,
      diskonNota,
      totalAkhir,
      jumlahBayar: metodeBayar === 'tempo' ? 0 : jumlahBayar,
      kembalian: metodeBayar === 'tempo' ? 0 : kembalian,
      keterangan,
      createdAt: new Date().toISOString()
    };

    const res = simpanPosCheckout(newTransaksi);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      setReceiptData(newTransaksi);
      setIsReceiptOpen(true);
      // Reset Cart
      setCart([]);
      setNamaPelanggan('Pelanggan Umum');
      setDiskonNota(0);
      setJumlahBayar(0);
      setKeterangan('');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT SECTION: ITEM CATALOG (COL 7) */}
      <div className="lg:col-span-7 space-y-4">
        {/* TOOLBAR SEARCH & CATEGORY PILLS */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari pakaian / barang jadi (nama, SKU)..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs whitespace-nowrap transition ${
                selectedCategory === 'ALL'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua Kategori
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl font-bold text-xs whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* CATALOG GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {filteredBarang.length === 0 ? (
            <div className="col-span-full py-16 bg-white rounded-2xl border border-slate-200 text-center text-slate-400">
              <PackageCheck className="w-10 h-10 mx-auto mb-2 text-slate-300" />
              <p className="font-bold text-sm">Barang jadi tidak ditemukan.</p>
            </div>
          ) : (
            filteredBarang.map(item => {
              const isOutOfStock = item.stok <= 0;
              const inCartQty = cart.find(c => c.barangId === item.id)?.qty || 0;

              return (
                <div
                  key={item.id}
                  onClick={() => !isOutOfStock && handleAddToCart(item)}
                  className={`p-4 rounded-2xl border transition relative flex flex-col justify-between cursor-pointer ${
                    isOutOfStock
                      ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                      : inCartQty > 0
                      ? 'bg-indigo-50/70 border-indigo-500 ring-2 ring-indigo-500/20 shadow-md'
                      : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-md'
                  }`}
                >
                  {inCartQty > 0 && (
                    <span className="absolute top-2 right-2 w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs font-black shadow-md">
                      {inCartQty}
                    </span>
                  )}

                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-wider">
                        {item.kodeBarang}
                      </span>
                      <span className="px-1.5 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] font-bold">
                        Size: {item.size}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-800 text-xs line-clamp-2 leading-snug">
                      {item.namaBarang}
                    </h4>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-slate-400 font-medium">Harga Retail</p>
                      <p className="font-black text-xs text-emerald-600">
                        Rp {item.hargaJual.toLocaleString('id-ID')}
                      </p>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        isOutOfStock
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Stok: {item.stok}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT SECTION: CART & CHECKOUT PANEL (COL 5) */}
      <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden sticky top-6">
        <div className="p-4 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-sm">Kasir Point of Sales (POS)</h3>
          </div>
          <span className="px-2.5 py-1 bg-indigo-500/20 text-indigo-300 rounded-full font-bold text-xs border border-indigo-400/30">
            {cart.reduce((acc, i) => acc + i.qty, 0)} Pcs
          </span>
        </div>

        <form onSubmit={handleCheckout} className="p-4 space-y-4">
          {/* CUSTOMER & PAYMENT METHOD FORM */}
          <div className="space-y-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Nama Pelanggan</label>
              <input
                type="text"
                value={namaPelanggan}
                onChange={e => setNamaPelanggan(e.target.value)}
                className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Pelanggan Umum / Walk-in"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Metode Bayar</label>
                <select
                  value={metodeBayar}
                  onChange={e => setMetodeBayar(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="tunai">Tunai / Cash</option>
                  <option value="transfer">Transfer Bank</option>
                  <option value="tempo">Tempo / Piutang</option>
                </select>
              </div>

              {metodeBayar !== 'tempo' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Akun Kas / Bank</label>
                  <select
                    value={akunBayar}
                    onChange={e => setAkunBayar(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {akunList.map(a => (
                      <option key={a.kode} value={a.kode}>
                        {a.kode} - {a.nama}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* CART ITEMS LIST */}
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs italic border-2 border-dashed border-slate-200 rounded-xl">
                Keranjang masih kosong. Klik barang di sebelah kiri.
              </div>
            ) : (
              cart.map(item => (
                <div
                  key={item.barangId}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs gap-2"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 truncate">{item.namaBarang}</p>
                    <p className="text-[11px] text-slate-500">
                      Rp {item.hargaJual.toLocaleString('id-ID')} / pcs
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => handleUpdateQty(item.barangId, -1)}
                      className="p-1 text-slate-500 hover:bg-slate-100 rounded"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center font-black text-slate-800">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => handleUpdateQty(item.barangId, 1)}
                      className="p-1 text-slate-500 hover:bg-slate-100 rounded"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="font-black text-slate-800">
                      Rp {item.subtotal.toLocaleString('id-ID')}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.barangId)}
                      className="text-[10px] text-rose-600 hover:underline font-bold"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* TOTAL & CALCULATIONS */}
          <div className="space-y-2 pt-3 border-t border-slate-200 text-xs">
            <div className="flex justify-between text-slate-600 font-semibold">
              <span>Subtotal Penjualan</span>
              <span>Rp {totalSebelumDiskon.toLocaleString('id-ID')}</span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600 font-semibold">Diskon Nota (Rp)</span>
              <input
                type="number"
                min="0"
                value={diskonNota}
                onChange={e => setDiskonNota(Number(e.target.value))}
                className="w-28 px-2 py-1 bg-slate-50 border border-slate-300 rounded text-right font-bold text-slate-800"
              />
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex justify-between items-center text-emerald-950">
              <span className="font-black text-sm">TOTAL AKHIR:</span>
              <span className="font-black text-lg text-emerald-600">
                Rp {totalAkhir.toLocaleString('id-ID')}
              </span>
            </div>

            {/* CASH PAYMENT INPUT & PRESETS */}
            {metodeBayar !== 'tempo' && (
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-700">Jumlah Uang Diterima</span>
                  <input
                    type="number"
                    min="0"
                    value={jumlahBayar}
                    onChange={e => setJumlahBayar(Number(e.target.value))}
                    className="w-36 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-right font-black text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                {/* PRESET CASH BUTTONS */}
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setJumlahBayar(totalAkhir)}
                    className="py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-bold text-[10px]"
                  >
                    Uang Pas
                  </button>
                  <button
                    type="button"
                    onClick={() => setJumlahBayar(50000)}
                    className="py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-bold text-[10px]"
                  >
                    50rb
                  </button>
                  <button
                    type="button"
                    onClick={() => setJumlahBayar(100000)}
                    className="py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-bold text-[10px]"
                  >
                    100rb
                  </button>
                  <button
                    type="button"
                    onClick={() => setJumlahBayar(200000)}
                    className="py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-bold text-[10px]"
                  >
                    200rb
                  </button>
                </div>

                <div className="flex justify-between items-center text-xs font-bold pt-1">
                  <span className="text-slate-600">Kembalian:</span>
                  <span className="text-indigo-600 font-black text-sm">
                    Rp {kembalian.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={cart.length === 0}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-black text-sm rounded-xl transition shadow-md flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-5 h-5" />
            <span>Proses Transaksi & Cetak Nota</span>
          </button>
        </form>
      </div>

      {/* RECEIPT / NOTA MODAL */}
      {isReceiptOpen && receiptData && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden my-6">
            {/* PRINT HEADER TOOLBAR */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between print:hidden">
              <span className="font-bold text-xs flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-emerald-400" />
                <span>Nota Penjualan POS ({receiptData.idNota})</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrintReceipt}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak Nota</span>
                </button>
                <button
                  onClick={() => setIsReceiptOpen(false)}
                  className="text-slate-400 hover:text-white p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* PRINTABLE RECEIPT LAYOUT */}
            <div className="p-6 text-slate-800 text-xs font-mono space-y-4 print:p-0">
              {/* BRAND HEADER */}
              <div className="text-center border-b border-dashed border-slate-300 pb-3">
                <h2 className="font-black text-base uppercase tracking-wider text-slate-900">
                  {company?.namaPerusahaan || 'ATRA KONVEKSI & FASHION'}
                </h2>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  {company?.alamat || 'Jl. Raya Konveksi No 88'}
                </p>
                <p className="text-[10px] text-slate-500">
                  Telp: {company?.noTelepon || '0812-3456-7890'}
                </p>
              </div>

              {/* METADATA */}
              <div className="space-y-1 text-[11px] border-b border-dashed border-slate-300 pb-2">
                <div className="flex justify-between">
                  <span>No. Nota:</span>
                  <span className="font-bold">{receiptData.idNota}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tanggal:</span>
                  <span>{receiptData.tanggal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pelanggan:</span>
                  <span className="font-bold">{receiptData.namaPelanggan}</span>
                </div>
                <div className="flex justify-between">
                  <span>Metode:</span>
                  <span className="uppercase font-bold">{receiptData.metodeBayar}</span>
                </div>
              </div>

              {/* ITEMS LIST */}
              <div className="space-y-1.5 border-b border-dashed border-slate-300 pb-3">
                {receiptData.items.map((i, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <p className="font-bold text-slate-900">{i.namaBarang}</p>
                    <div className="flex justify-between text-[11px] text-slate-600">
                      <span>
                        {i.qty} x Rp {i.hargaJual.toLocaleString('id-ID')}
                      </span>
                      <span className="font-bold">Rp {i.subtotal.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* TOTALS */}
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span>Rp {receiptData.totalSebelumDiskon.toLocaleString('id-ID')}</span>
                </div>
                {receiptData.diskonNota > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Diskon Nota:</span>
                    <span>- Rp {receiptData.diskonNota.toLocaleString('id-ID')}</span>
                  </div>
                )}
                <div className="flex justify-between font-black text-sm text-slate-900 pt-1 border-t border-slate-200">
                  <span>TOTAL:</span>
                  <span>Rp {receiptData.totalAkhir.toLocaleString('id-ID')}</span>
                </div>

                {receiptData.metodeBayar !== 'tempo' && (
                  <>
                    <div className="flex justify-between text-slate-600 pt-1">
                      <span>Uang Bayar:</span>
                      <span>Rp {receiptData.jumlahBayar.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>Kembalian:</span>
                      <span>Rp {receiptData.kembalian.toLocaleString('id-ID')}</span>
                    </div>
                  </>
                )}
              </div>

              {/* FOOTER MESSAGE */}
              <div className="text-center pt-3 border-t border-dashed border-slate-300 text-[10px] text-slate-500">
                <p className="font-bold">*** TERIMA KASIH ***</p>
                <p>Barang yang sudah dibeli tidak dapat ditukar/dikembalikan.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
