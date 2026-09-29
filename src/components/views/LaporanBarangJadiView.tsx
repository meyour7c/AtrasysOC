import React, { useState, useEffect } from 'react';
import {
  BarangJadiItem,
  PosTransaksiItem,
  RiwayatStokBarangJadi
} from '../../types';
import {
  getBarangJadiList,
  getPosTransaksiList,
  getRiwayatStokBJList
} from '../../services/store';
import {
  PackageCheck,
  TrendingUp,
  Receipt,
  Search,
  Filter,
  Download,
  Printer,
  Calendar,
  Layers,
  ArrowDownRight,
  ArrowUpRight,
  DollarSign,
  PieChart,
  ShoppingBag
} from 'lucide-react';

export const LaporanBarangJadiView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'stok' | 'mutasi' | 'penjualan'>('stok');

  const [barangList, setBarangList] = useState<BarangJadiItem[]>([]);
  const [posList, setPosList] = useState<PosTransaksiItem[]>([]);
  const [riwayatList, setRiwayatList] = useState<RiwayatStokBarangJadi[]>([]);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const loadData = () => {
    setBarangList(getBarangJadiList());
    setPosList(getPosTransaksiList());
    setRiwayatList(getRiwayatStokBJList());
  };

  useEffect(() => {
    loadData();
    const handleStoreUpdate = () => loadData();
    window.addEventListener('store_updated', handleStoreUpdate);
    return () => window.removeEventListener('store_updated', handleStoreUpdate);
  }, []);

  // --- TAB 1 CALCULATIONS: STOK PERSAAN ---
  const filteredBarang = barangList.filter(b =>
    b.kodeBarang.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.namaBarang.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.kategori.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalStokPcs = filteredBarang.reduce((acc, b) => acc + b.stok, 0);
  const totalModalPersediaan = filteredBarang.reduce((acc, b) => acc + b.stok * b.hargaBeli, 0);
  const totalPotensiOmset = filteredBarang.reduce((acc, b) => acc + b.stok * b.hargaJual, 0);
  const totalPotensiProfit = totalPotensiOmset - totalModalPersediaan;

  // --- TAB 2 CALCULATIONS: MUTASI STOK ---
  const filteredRiwayat = riwayatList.filter(r => {
    const matchSearch =
      r.kodeBarang.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.namaBarang.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.keterangan.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStart = !startDate || r.tanggal >= startDate;
    const matchEnd = !endDate || r.tanggal <= endDate;
    return matchSearch && matchStart && matchEnd;
  });

  // --- TAB 3 CALCULATIONS: PENJUALAN POS & LABA KOTOR ---
  const filteredPos = posList.filter(p => {
    const matchSearch =
      p.idNota.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.namaPelanggan.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStart = !startDate || p.tanggal >= startDate;
    const matchEnd = !endDate || p.tanggal <= endDate;
    return matchSearch && matchStart && matchEnd;
  });

  // Calculate POS Sales Revenue & HPP
  const totalOmsetPos = filteredPos.reduce((acc, p) => acc + p.totalAkhir, 0);
  const totalHppPos = filteredPos.reduce((acc, p) => {
    const hppNota = p.items.reduce((sum, item) => sum + item.qty * item.hargaBeli, 0);
    return acc + hppNota;
  }, 0);
  const totalLabaKotorPos = totalOmsetPos - totalHppPos;
  const marginGrossPct = totalOmsetPos > 0 ? (totalLabaKotorPos / totalOmsetPos) * 100 : 0;

  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';

    if (activeTab === 'stok') {
      csvContent += 'SKU,Nama Barang,Kategori,Size,Supplier,Stok,Harga Beli (HPP),Harga Jual,Total Modal,Potensi Omset\n';
      filteredBarang.forEach(b => {
        csvContent += `"${b.kodeBarang}","${b.namaBarang}","${b.kategori}","${b.size}","${b.supplier}",${b.stok},${b.hargaBeli},${b.hargaJual},${b.stok * b.hargaBeli},${b.stok * b.hargaJual}\n`;
      });
    } else if (activeTab === 'mutasi') {
      csvContent += 'Tanggal,SKU,Nama Barang,Tipe Mutasi,Jumlah,Sisa Stok,Keterangan,Referensi\n';
      filteredRiwayat.forEach(r => {
        csvContent += `"${r.tanggal}","${r.kodeBarang}","${r.namaBarang}","${r.tipe}",${r.jumlah},${r.sisaStok},"${r.keterangan}","${r.referensi}"\n`;
      });
    } else {
      csvContent += 'No Nota,Tanggal,Pelanggan,Metode Bayar,Total Omset,Total HPP,Laba Kotor\n';
      filteredPos.forEach(p => {
        const hppNota = p.items.reduce((sum, item) => sum + item.qty * item.hargaBeli, 0);
        csvContent += `"${p.idNota}","${p.tanggal}","${p.namaPelanggan}","${p.metodeBayar}",${p.totalAkhir},${hppNota},${p.totalAkhir - hppNota}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Barang_Jadi_${activeTab}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* HEADER & TABS NAVIGATION */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-indigo-600" />
            Laporan Stok & Penjualan Barang Jadi
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitoring khusus persediaan pakaian jadi grosir & laporan transaksi kasir POS
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl text-xs font-bold w-full md:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('stok')}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-lg transition ${
              activeTab === 'stok'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Laporan Persediaan Stok
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mutasi')}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-lg transition ${
              activeTab === 'mutasi'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mutasi Stok In/Out
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('penjualan')}
            className={`flex-1 md:flex-initial px-4 py-2 rounded-lg transition ${
              activeTab === 'penjualan'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Penjualan POS & Laba Kotor
          </button>
        </div>
      </div>

      {/* FILTER & EXPORT TOOLBAR */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto flex-1">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari SKU, barang, nota..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {activeTab !== 'stok' && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
              />
              <span className="text-slate-400 font-bold text-xs">s/d</span>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs transition shadow-sm flex items-center justify-center gap-1.5"
        >
          <Download className="w-4 h-4" />
          <span>Export Excel / CSV</span>
        </button>
      </div>

      {/* TAB 1: LAPORAN PERSEDIAAN STOK */}
      {activeTab === 'stok' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-xs font-bold text-slate-400 uppercase">Total Stok Fisik</p>
              <h3 className="text-2xl font-black text-slate-800 mt-1">{totalStokPcs} Pcs</h3>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-xs font-bold text-slate-400 uppercase">Nilai Persediaan (Modal HPP)</p>
              <h3 className="text-xl font-black text-amber-600 mt-1">
                Rp {totalModalPersediaan.toLocaleString('id-ID')}
              </h3>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-xs font-bold text-slate-400 uppercase">Potensi Gross Profit</p>
              <h3 className="text-xl font-black text-emerald-600 mt-1">
                Rp {totalPotensiProfit.toLocaleString('id-ID')}
              </h3>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200 font-bold uppercase text-slate-700">
                  <tr>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">Nama Barang</th>
                    <th className="px-4 py-3">Kategori & Size</th>
                    <th className="px-4 py-3 text-center">Stok</th>
                    <th className="px-4 py-3 text-right">Harga Beli (HPP)</th>
                    <th className="px-4 py-3 text-right">Harga Jual</th>
                    <th className="px-4 py-3 text-right">Nilai Modal</th>
                    <th className="px-4 py-3 text-right">Potensi Omset</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBarang.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                        Tidak ada data persediaan barang jadi.
                      </td>
                    </tr>
                  ) : (
                    filteredBarang.map(b => (
                      <tr key={b.id} className="hover:bg-slate-50 transition">
                        <td className="px-4 py-3 font-bold text-indigo-600">{b.kodeBarang}</td>
                        <td className="px-4 py-3 font-bold text-slate-800">{b.namaBarang}</td>
                        <td className="px-4 py-3">
                          {b.kategori} ({b.size})
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="px-2.5 py-0.5 bg-slate-100 font-extrabold rounded-full">
                            {b.stok} pcs
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold">
                          Rp {b.hargaBeli.toLocaleString('id-ID')}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-emerald-600">
                          Rp {b.hargaJual.toLocaleString('id-ID')}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-slate-800">
                          Rp {(b.stok * b.hargaBeli).toLocaleString('id-ID')}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-indigo-600">
                          Rp {(b.stok * b.hargaJual).toLocaleString('id-ID')}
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

      {/* TAB 2: MUTASI STOK */}
      {activeTab === 'mutasi' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 font-bold text-xs text-slate-800">
            Riwayat Log Mutasi Stok Barang Jadi ({filteredRiwayat.length} catatan)
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 font-bold uppercase text-slate-700">
                <tr>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Nama Barang</th>
                  <th className="px-4 py-3 text-center">Tipe</th>
                  <th className="px-4 py-3 text-center">Jumlah</th>
                  <th className="px-4 py-3 text-center">Sisa Stok</th>
                  <th className="px-4 py-3">Keterangan</th>
                  <th className="px-4 py-3">Referensi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRiwayat.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                      Belum ada catatan mutasi stok.
                    </td>
                  </tr>
                ) : (
                  filteredRiwayat.map(r => (
                    <tr key={r.id} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-3 text-slate-600">{r.tanggal}</td>
                      <td className="px-4 py-3 font-bold text-indigo-600">{r.kodeBarang}</td>
                      <td className="px-4 py-3 font-bold text-slate-800">{r.namaBarang}</td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full font-black text-[10px] ${
                            r.tipe === 'MASUK'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {r.tipe}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center font-bold">{r.jumlah} pcs</td>
                      <td className="px-4 py-3 text-center font-bold text-slate-500">{r.sisaStok} pcs</td>
                      <td className="px-4 py-3 text-slate-600">{r.keterangan}</td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500">{r.referensi}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: PENJUALAN POS & LABA KOTOR */}
      {activeTab === 'penjualan' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-xs font-bold text-slate-400 uppercase">Total Transaksi POS</p>
              <h3 className="text-2xl font-black text-slate-800 mt-1">{filteredPos.length} Nota</h3>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-xs font-bold text-slate-400 uppercase">Total Omset Penjualan</p>
              <h3 className="text-xl font-black text-emerald-600 mt-1">
                Rp {totalOmsetPos.toLocaleString('id-ID')}
              </h3>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-xs font-bold text-slate-400 uppercase">Total HPP Barang Terjual</p>
              <h3 className="text-xl font-black text-slate-700 mt-1">
                Rp {totalHppPos.toLocaleString('id-ID')}
              </h3>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-xs font-bold text-slate-400 uppercase">Laba Kotor (Gross Profit)</p>
              <h3 className="text-xl font-black text-indigo-600 mt-1">
                Rp {totalLabaKotorPos.toLocaleString('id-ID')}
              </h3>
              <p className="text-xs text-indigo-600 font-bold mt-0.5">
                Margin: {marginGrossPct.toFixed(1)}%
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 font-bold text-xs text-slate-800">
              Daftar Nota Penjualan Point of Sales (POS)
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200 font-bold uppercase text-slate-700">
                  <tr>
                    <th className="px-4 py-3">No. Nota</th>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Pelanggan</th>
                    <th className="px-4 py-3">Metode Bayar</th>
                    <th className="px-4 py-3 text-center">Item Terjual</th>
                    <th className="px-4 py-3 text-right">Total Penjualan</th>
                    <th className="px-4 py-3 text-right">Total HPP</th>
                    <th className="px-4 py-3 text-right">Laba Kotor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPos.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                        Belum ada transaksi penjualan POS.
                      </td>
                    </tr>
                  ) : (
                    filteredPos.map(p => {
                      const hppNota = p.items.reduce((sum, i) => sum + i.qty * i.hargaBeli, 0);
                      const labaKotor = p.totalAkhir - hppNota;
                      const totalQtyPcs = p.items.reduce((sum, i) => sum + i.qty, 0);

                      return (
                        <tr key={p.idNota} className="hover:bg-slate-50 transition">
                          <td className="px-4 py-3 font-bold text-indigo-600">{p.idNota}</td>
                          <td className="px-4 py-3 text-slate-600">{p.tanggal}</td>
                          <td className="px-4 py-3 font-bold text-slate-800">{p.namaPelanggan}</td>
                          <td className="px-4 py-3 uppercase font-semibold text-slate-600">
                            {p.metodeBayar}
                          </td>
                          <td className="px-4 py-3 text-center font-bold">{totalQtyPcs} pcs</td>
                          <td className="px-4 py-3 text-right font-black text-emerald-600">
                            Rp {p.totalAkhir.toLocaleString('id-ID')}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-slate-700">
                            Rp {hppNota.toLocaleString('id-ID')}
                          </td>
                          <td className="px-4 py-3 text-right font-black text-indigo-600">
                            Rp {labaKotor.toLocaleString('id-ID')}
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
    </div>
  );
};
