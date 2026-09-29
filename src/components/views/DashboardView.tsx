import React, { useState } from 'react';
import {
  ShoppingBag,
  Box,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  BarChart3,
  TrendingUp,
  DollarSign,
  PieChart as PieChartIcon,
  Wallet,
  CreditCard,
  Layers,
  ArrowRightLeft,
  Coins
} from 'lucide-react';
import {
  getPengadaanList,
  getJurnalListForUI,
  getOrderList,
  getJurnalData,
  getListAkun
} from '../../services/store';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ComposedChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';

export const DashboardView: React.FC = () => {
  const [activeChartTab, setActiveChartTab] = useState<'labaRugi' | 'komposisi' | 'arusKas' | 'orderVolume'>('labaRugi');
  const [refreshKey, setRefreshKey] = useState<number>(0);

  React.useEffect(() => {
    const handleUpdate = () => setRefreshKey(prev => prev + 1);
    window.addEventListener('store_updated', handleUpdate);
    return () => window.removeEventListener('store_updated', handleUpdate);
  }, []);

  const pengadaanList = getPengadaanList();
  const jurnalList = getJurnalListForUI();
  const orderList = getOrderList();
  const rawJurnals = getJurnalData();
  const akuns = getListAkun();

  const mapAkun = React.useMemo(() => {
    const map: Record<string, (typeof akuns)[0]> = {};
    akuns.forEach(a => {
      map[a.kode] = a;
    });
    return map;
  }, [akuns]);

  const totalBahanValue = pengadaanList.reduce((sum, p) => sum + (p.Nominal_Porsi || 0), 0);
  const totalCuttingPcs = pengadaanList.reduce((sum, p) => sum + (p.Jml_Cutting_Pcs || 0), 0);
  const totalAllOrdersQty = orderList.reduce((sum, o) => sum + (o.Jumlah_Order || 0), 0);

  // --- FINANCIAL CALCULATIONS ---
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
  const currentYear = new Date().getFullYear();

  // Monthly Financial Map
  const financialMonthlyMap: Record<
    string,
    {
      monthLabel: string;
      pendapatan: number;
      beban: number;
      labaBersih: number;
      kasMasuk: number;
      kasKeluar: number;
      totalQtyOrder: number;
      totalOmsetOrder: number;
    }
  > = {};

  // Initialize 12 months for current year
  for (let m = 0; m < 12; m++) {
    const key = `${currentYear}-${String(m + 1).padStart(2, '0')}`;
    financialMonthlyMap[key] = {
      monthLabel: `${monthNames[m]}`,
      pendapatan: 0,
      beban: 0,
      labaBersih: 0,
      kasMasuk: 0,
      kasKeluar: 0,
      totalQtyOrder: 0,
      totalOmsetOrder: 0
    };
  }

  // Populate from Journal Raw Data
  rawJurnals.forEach(j => {
    if (j.tanggal) {
      const yearMonth = j.tanggal.slice(0, 7);
      if (!financialMonthlyMap[yearMonth]) {
        const [y, m] = yearMonth.split('-');
        const monthIdx = parseInt(m, 10) - 1;
        financialMonthlyMap[yearMonth] = {
          monthLabel: `${monthNames[monthIdx] || m}`,
          pendapatan: 0,
          beban: 0,
          labaBersih: 0,
          kasMasuk: 0,
          kasKeluar: 0,
          totalQtyOrder: 0,
          totalOmsetOrder: 0
        };
      }

      const info = mapAkun[j.kodeAkun] || { kategori: 'Lainnya' };
      if (info.kategori === 'Pendapatan') {
        financialMonthlyMap[yearMonth].pendapatan += j.kredit - j.debit;
      } else if (info.kategori === 'Beban') {
        financialMonthlyMap[yearMonth].beban += j.debit - j.kredit;
      }

      // Kas/Bank (1101, 1102)
      if (j.kodeAkun === '1101' || j.kodeAkun === '1102') {
        financialMonthlyMap[yearMonth].kasMasuk += j.debit;
        financialMonthlyMap[yearMonth].kasKeluar += j.kredit;
      }
    }
  });

  // Populate order metrics
  orderList.forEach(o => {
    if (o.Tanggal) {
      const yearMonth = o.Tanggal.slice(0, 7);
      if (financialMonthlyMap[yearMonth]) {
        const qty = Number(o.Jumlah_Order) || 0;
        const totalOmset = (Number(o.Harga_Jual) || 0) * qty;
        financialMonthlyMap[yearMonth].totalQtyOrder += qty;
        financialMonthlyMap[yearMonth].totalOmsetOrder += totalOmset;
      }
    }
  });

  // Calculate net profit
  Object.values(financialMonthlyMap).forEach(item => {
    item.labaBersih = item.pendapatan - item.beban;
  });

  // Convert to chart array (Jan - Dec)
  const financialChartData = Object.values(financialMonthlyMap).slice(0, 12);

  // Overall Totals
  const totalPendapatanAll = financialChartData.reduce((sum, i) => sum + i.pendapatan, 0);
  const totalBebanAll = financialChartData.reduce((sum, i) => sum + i.beban, 0);
  const totalLabaBersihAll = totalPendapatanAll - totalBebanAll;
  const marginLabaAll = totalPendapatanAll > 0 ? (totalLabaBersihAll / totalPendapatanAll) * 100 : 0;

  // Expense Category breakdown for Pie Chart
  const expenseMap: Record<string, number> = {};
  rawJurnals.forEach(j => {
    const info = mapAkun[j.kodeAkun];
    if (info && info.kategori === 'Beban') {
      const nama = info.nama;
      const amt = j.debit - j.kredit;
      if (amt > 0) {
        expenseMap[nama] = (expenseMap[nama] || 0) + amt;
      }
    }
  });

  const PIE_COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ec4899', '#06b6d4'];
  const expensePieData = Object.entries(expenseMap).map(([name, value], idx) => ({
    name,
    value,
    color: PIE_COLORS[idx % PIE_COLORS.length]
  }));

  const formatRp = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* FINANCIAL KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition">
          <div className="flex justify-between items-start">
            <span className="text-emerald-100 text-xs font-semibold uppercase tracking-wider">
              Total Pendapatan (Omset)
            </span>
            <span className="p-2 bg-white/20 backdrop-blur-md rounded-xl text-white">
              <DollarSign className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-black">{formatRp(totalPendapatanAll)}</p>
            <p className="text-xs text-emerald-100 mt-1 flex items-center gap-1 font-medium">
              <TrendingUp className="w-3.5 h-3.5" /> Akumulasi pendapatan usaha tahun ini
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-rose-600 to-pink-700 text-white p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition">
          <div className="flex justify-between items-start">
            <span className="text-rose-100 text-xs font-semibold uppercase tracking-wider">
              Total Beban & HPP
            </span>
            <span className="p-2 bg-white/20 backdrop-blur-md rounded-xl text-white">
              <CreditCard className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-black">{formatRp(totalBebanAll)}</p>
            <p className="text-xs text-rose-100 mt-1 flex items-center gap-1 font-medium">
              <ArrowDownRight className="w-3.5 h-3.5" /> Pengeluaran operasional & bahan
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition">
          <div className="flex justify-between items-start">
            <span className="text-blue-100 text-xs font-semibold uppercase tracking-wider">
              Laba / (Rugi) Bersih
            </span>
            <span className="p-2 bg-white/20 backdrop-blur-md rounded-xl text-white">
              <Coins className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-black">{formatRp(totalLabaBersihAll)}</p>
            <p className="text-xs text-blue-100 mt-1 flex items-center gap-1 font-medium">
              Margin Laba: <span className="font-bold underline">{marginLabaAll.toFixed(1)}%</span>
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition">
          <div className="flex justify-between items-start">
            <span className="text-slate-300 text-xs font-semibold uppercase tracking-wider">
              Persediaan & Order Aktif
            </span>
            <span className="p-2 bg-white/10 rounded-xl text-slate-200">
              <Box className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-black">{formatRp(totalBahanValue)}</p>
            <p className="text-xs text-slate-400 mt-1 flex items-center justify-between">
              <span>{totalCuttingPcs} pcs persediaan</span>
              <span className="text-emerald-400 font-bold">{orderList.length} Order ({totalAllOrdersQty} pcs)</span>
            </p>
          </div>
        </div>
      </div>

      {/* MAIN FINANCIAL GRAPH & CHARTS SECTION */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800">Grafik Keuangan & Analytics ERP</h3>
              <p className="text-xs text-slate-500">
                Visualisasi tren laba rugi, struktur beban operasional, dan arus kas usaha konveksi
              </p>
            </div>
          </div>

          {/* Chart Tab Navigation */}
          <div className="flex bg-slate-100 p-1 rounded-xl flex-wrap gap-1">
            <button
              onClick={() => setActiveChartTab('labaRugi')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                activeChartTab === 'labaRugi'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" /> Laba Rugi
            </button>
            <button
              onClick={() => setActiveChartTab('komposisi')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                activeChartTab === 'komposisi'
                  ? 'bg-white text-rose-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <PieChartIcon className="w-3.5 h-3.5" /> Struktur Beban
            </button>
            <button
              onClick={() => setActiveChartTab('arusKas')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                activeChartTab === 'arusKas'
                  ? 'bg-white text-emerald-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <Wallet className="w-3.5 h-3.5" /> Arus Kas
            </button>
            <button
              onClick={() => setActiveChartTab('orderVolume')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                activeChartTab === 'orderVolume'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" /> Volume Order
            </button>
          </div>
        </div>

        {/* CHART DISPLAY BASED ON ACTIVE TAB */}
        {activeChartTab === 'labaRugi' && (
          <div>
            <div className="flex justify-between items-center mb-4 text-xs font-semibold text-slate-500">
              <span>Perbandingan Pendapatan, Beban, dan Laba Bersih Per Bulan ({currentYear})</span>
              <span className="text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                Laba Bersih Tahun Ini: {formatRp(totalLabaBersihAll)}
              </span>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={financialChartData} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="monthLabel" stroke="#64748b" fontSize={12} tickLine={false} />
                  <YAxis
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={val => `Rp ${(val / 1000000).toFixed(1)}M`}
                  />
                  <Tooltip
                    formatter={(value: any, name: string) => [formatRp(Number(value)), name]}
                    contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '12px' }} />
                  <Bar dataKey="pendapatan" name="Pendapatan (Rp)" fill="#10b981" radius={[6, 6, 0, 0]} barSize={22} />
                  <Bar dataKey="beban" name="Beban & HPP (Rp)" fill="#f43f5e" radius={[6, 6, 0, 0]} barSize={22} />
                  <Line type="monotone" dataKey="labaBersih" name="Laba Bersih (Rp)" stroke="#2563eb" strokeWidth={3} dot={{ r: 5, fill: '#2563eb' }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeChartTab === 'komposisi' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="h-72 w-full flex justify-center items-center">
              {expensePieData.length === 0 ? (
                <div className="text-slate-400 italic text-sm text-center">Belum ada data pengeluaran beban.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expensePieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {expensePieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => formatRp(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-2">
                Rincian Alokasi Beban Operasional & HPP
              </h4>
              {expensePieData.length === 0 ? (
                <p className="text-xs text-slate-400">Tidak ada item beban terdaftar.</p>
              ) : (
                expensePieData.map((item, idx) => {
                  const percent = totalBebanAll > 0 ? ((item.value / totalBebanAll) * 100).toFixed(1) : 0;
                  return (
                    <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                        <span className="text-xs font-bold text-slate-800">{item.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-extrabold text-slate-800 block">{formatRp(item.value)}</span>
                        <span className="text-[10px] text-slate-500 font-semibold">{percent}% dari total beban</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeChartTab === 'arusKas' && (
          <div>
            <div className="flex justify-between items-center mb-4 text-xs font-semibold text-slate-500">
              <span>Arus Mutasi Kas Tunai & Bank (Inflow vs Outflow)</span>
              <span className="text-blue-600 font-bold bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
                Penerimaan Kas vs Pengeluaran Kas
              </span>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={financialChartData} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorKasMasuk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorKasKeluar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="monthLabel" stroke="#64748b" fontSize={12} tickLine={false} />
                  <YAxis
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={val => `Rp ${(val / 1000000).toFixed(1)}M`}
                  />
                  <Tooltip formatter={(value: any, name: string) => [formatRp(Number(value)), name]} />
                  <Legend wrapperStyle={{ paddingTop: '12px' }} />
                  <Area type="monotone" dataKey="kasMasuk" name="Kas Masuk (Inflow)" stroke="#10b981" fillOpacity={1} fill="url(#colorKasMasuk)" />
                  <Area type="monotone" dataKey="kasKeluar" name="Kas Keluar (Outflow)" stroke="#f43f5e" fillOpacity={1} fill="url(#colorKasKeluar)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeChartTab === 'orderVolume' && (
          <div>
            <div className="flex justify-between items-center mb-4 text-xs font-semibold text-slate-500">
              <span>Volume Pesanan (Pcs) & Nilai Estimasi Omset Penjualan</span>
              <span className="text-indigo-600 font-bold bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-200">
                Total Order: {totalAllOrdersQty} pcs
              </span>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={financialChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="monthLabel" stroke="#64748b" fontSize={12} tickLine={false} />
                  <YAxis yAxisId="left" orientation="left" stroke="#3b82f6" fontSize={12} tickLine={false} />
                  <YAxis yAxisId="right" orientation="right" stroke="#10b981" fontSize={12} tickLine={false} tickFormatter={val => `Rp ${(val / 1000000).toFixed(1)}M`} />
                  <Tooltip
                    formatter={(value: any, name: string) => {
                      if (name === 'Total Order (pcs)') return [`${value} pcs`, 'Jumlah Order'];
                      if (name === 'Estimasi Omset (Rp)') return [formatRp(Number(value)), 'Total Omset'];
                      return [value, name];
                    }}
                    contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '10px' }} />
                  <Bar yAxisId="left" dataKey="totalQtyOrder" name="Total Order (pcs)" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={26} />
                  <Bar yAxisId="right" dataKey="totalOmsetOrder" name="Estimasi Omset (Rp)" fill="#10b981" radius={[6, 6, 0, 0]} barSize={26} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Recent Jurnal Activity */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-bold text-slate-800">Riwayat Jurnal Terbaru</h3>
          </div>
          <span className="text-xs text-slate-400">Posting Terakhir</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-semibold border-b">
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4">ID Jurnal</th>
                <th className="py-3 px-4">Keterangan</th>
                <th className="py-3 px-4">Akun Debit</th>
                <th className="py-3 px-4">Akun Kredit</th>
                <th className="py-3 px-4 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {jurnalList.slice(0, 5).map(j => (
                <tr key={j.idJurnal} className="hover:bg-slate-50 transition">
                  <td className="py-3 px-4 text-slate-500">{j.tanggal}</td>
                  <td className="py-3 px-4 font-mono font-bold text-xs text-blue-600">
                    {j.idJurnal}
                  </td>
                  <td className="py-3 px-4 font-medium">{j.keterangan}</td>
                  <td className="py-3 px-4 text-slate-600">
                    {j.akunDebit ? `${j.akunDebit.kode} - ${j.akunDebit.nama}` : '-'}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {j.akunKredit ? `${j.akunKredit.kode} - ${j.akunKredit.nama}` : '-'}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-slate-800">
                    Rp {j.nominal.toLocaleString('id-ID')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
