import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  BarChart3,
  PieChart as PieIcon,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Settings2,
  DollarSign,
  Activity,
  Layers,
  Percent,
  Sliders,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Save,
  X
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  FinancialRatios,
  MonthlyFinancialTrend,
  ManagerialBudget,
  BreakEvenPointAnalysis
} from '../../types';
import {
  calculateFinancialRatios,
  getMonthlyFinancialTrends,
  getManagerialBudget,
  saveManagerialBudget,
  calculateBreakEvenPoint,
  formatRupiah
} from '../../services/store';

export default function AnalyticsManajerialView() {
  const [selectedTahun, setSelectedTahun] = useState<number>(new Date().getFullYear());
  const [ratios, setRatios] = useState<FinancialRatios | null>(null);
  const [trends, setTrends] = useState<MonthlyFinancialTrend[]>([]);
  const [bep, setBep] = useState<BreakEvenPointAnalysis | null>(null);
  const [budget, setBudget] = useState<ManagerialBudget | null>(null);

  // Target Budget Setting Modal
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [editingTargetOmset, setEditingTargetOmset] = useState<number>(100000000);
  const [editingTargetLaba, setEditingTargetLaba] = useState<number>(20000000);

  // Notification
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const loadData = () => {
    const r = calculateFinancialRatios();
    const t = getMonthlyFinancialTrends(selectedTahun);
    const b = calculateBreakEvenPoint(selectedTahun);
    const mBudget = getManagerialBudget(selectedTahun);

    setRatios(r);
    setTrends(t);
    setBep(b);
    setBudget(mBudget);
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('managerial_analytics_updated', handleUpdate);
    window.addEventListener('store_updated', handleUpdate);
    return () => {
      window.removeEventListener('managerial_analytics_updated', handleUpdate);
      window.removeEventListener('store_updated', handleUpdate);
    };
  }, [selectedTahun]);

  // Handle Save Batch Budget
  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!budget) return;

    // Apply target omset & laba across all 12 months for this year
    const newTargets: Record<number, { targetOmset: number; targetLaba: number }> = {};
    for (let m = 1; m <= 12; m++) {
      newTargets[m] = {
        targetOmset: editingTargetOmset,
        targetLaba: editingTargetLaba
      };
    }

    const updated: ManagerialBudget = {
      tahun: selectedTahun,
      targetBulanan: newTargets,
      updatedAt: new Date().toISOString()
    };

    saveManagerialBudget(updated);
    showNotification('success', `Target anggaran tahun ${selectedTahun} berhasil disimpan.`);
    setIsBudgetModalOpen(false);
    loadData();
  };

  // Custom Tooltip for Chart
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/95 text-white p-3 rounded-lg shadow-xl border border-slate-700 text-xs space-y-1">
          <p className="font-bold border-b border-slate-700 pb-1 text-slate-300">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5" style={{ color: entry.color }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></span>
                <span>{entry.name}:</span>
              </span>
              <span className="font-mono font-semibold">{formatRupiah(entry.value)}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  // Cost breakdown pie data
  const costBreakdownData = useMemo(() => {
    if (!bep) return [];
    return [
      { name: 'Bahan Baku & HPP Langsung', value: bep.biayaVariabelTotal, color: '#3b82f6' },
      { name: 'Biaya Tetap Operasional & Gaji', value: bep.biayaTetapTotal, color: '#f59e0b' },
      { name: 'Margin Kontribusi / Laba', value: Math.max(0, bep.totalOmset - (bep.biayaVariabelTotal + bep.biayaTetapTotal)), color: '#10b981' }
    ];
  }, [bep]);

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
          {notification.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <AlertCircle className="w-5 h-5 text-rose-600" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="p-2 bg-blue-100 text-blue-700 rounded-lg">
              <BarChart3 className="w-6 h-6" />
            </span>
            <h1 className="text-2xl font-bold text-slate-800">Dashboard Analytics Manajerial</h1>
          </div>
          <p className="text-sm text-slate-500">
            Analisis kesehatan keuangan eksekutif, rasio likuiditas & profitabilitas (Current Ratio, ROA, ROE), perbandingan target laba, dan titik impas (BEP).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <span className="text-xs font-semibold text-slate-500 px-2">Tahun:</span>
            {[2025, 2026, 2027].map(yr => (
              <button
                key={yr}
                onClick={() => setSelectedTahun(yr)}
                className={`px-3 py-1 rounded text-xs font-bold transition-colors ${
                  selectedTahun === yr
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {yr}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsBudgetModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-sm font-medium transition-colors shadow-xs"
          >
            <Settings2 className="w-4 h-4" />
            <span>Atur Target Anggaran</span>
          </button>
        </div>
      </div>

      {/* Executive Health Scorecard */}
      {ratios && (
        <div className="bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 rounded-2xl shadow-md border border-slate-800">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30">
                  Financial Health Scorecard
                </span>
                <span className="text-xs text-slate-400">Tahun Berjalan {selectedTahun}</span>
              </div>
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <span>Status Keuangan Perusahaan:</span>
                <span className="text-emerald-400 font-extrabold">{ratios.kesehatanStatus.replace('_', ' ')}</span>
              </h2>
              <div className="text-xs text-slate-300 space-y-1">
                {ratios.diagnosaCatatan.map((diag, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-emerald-400 mt-0.5">✓</span>
                    <span>{diag}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Score Ring */}
            <div className="flex items-center gap-5 bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-xs">
              <div className="text-center">
                <div className="text-4xl font-black text-emerald-400">
                  {ratios.kesehatanSkor}
                  <span className="text-base font-normal text-slate-400">/100</span>
                </div>
                <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
                  Indeks Kesehatan
                </div>
              </div>
              <div className="w-px h-12 bg-white/10"></div>
              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-slate-400">Current Ratio:</span>
                  <span className="font-bold text-white font-mono">{ratios.currentRatio}x</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-slate-400">Return on Asset (ROA):</span>
                  <span className="font-bold text-emerald-300 font-mono">{ratios.returnOnAssets}%</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-slate-400">Net Profit Margin:</span>
                  <span className="font-bold text-blue-300 font-mono">{ratios.netProfitMargin}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grid Kartu Rasio Keuangan Utama */}
      {ratios && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Current Ratio */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Current Ratio (Likuiditas)</span>
              <span className="p-1.5 bg-blue-50 text-blue-600 rounded-md">
                <Activity className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-bold text-slate-800">
              {ratios.currentRatio}x
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Standar ideal: &gt; 1.5x | Quick: {ratios.quickRatio}x | Cash: {ratios.cashRatio}x
            </p>
          </div>

          {/* Return on Asset (ROA) */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Return on Asset (ROA)</span>
              <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-md">
                <TrendingUp className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-bold text-emerald-600">
              {ratios.returnOnAssets}%
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Efisiensi penggunaan aktiva untuk menghasilkan laba bersih
            </p>
          </div>

          {/* Return on Equity (ROE) */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Return on Equity (ROE)</span>
              <span className="p-1.5 bg-purple-50 text-purple-600 rounded-md">
                <Percent className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-bold text-purple-600">
              {ratios.returnOnEquity}%
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Tingkat imbal hasil terhadap modal pemilik
            </p>
          </div>

          {/* Net Profit Margin (NPM) */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Net Profit Margin</span>
              <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-md">
                <DollarSign className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-bold text-indigo-600">
              {ratios.netProfitMargin}%
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Gross Margin: {ratios.grossProfitMargin}% | Op Margin: {ratios.operatingProfitMargin}%
            </p>
          </div>
        </div>
      )}

      {/* Visual Chart 1: Perbandingan Realisasi vs Target Laba Bulanan */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              <span>Tren Pencapaian Target Laba & Omset Bulanan ({selectedTahun})</span>
            </h3>
            <p className="text-xs text-slate-500">
              Visualisasi perbandingan realisasi Laba Bersih vs Target Laba yang ditetapkan manajemen.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-indigo-600"></span>
              <span>Realisasi Laba</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-amber-500"></span>
              <span>Target Laba</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-emerald-500"></span>
              <span>Omset Realisasi</span>
            </div>
          </div>
        </div>

        <div className="h-80 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trends} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} tickFormatter={val => `${val / 1000000}M`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" height={36} iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="labaBersih" name="Realisasi Laba" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              <Bar dataKey="targetLaba" name="Target Laba" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              <Line type="monotone" dataKey="omset" name="Realisasi Omset" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid: Analisis BEP & Struktur Biaya */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Box 1: Break-Even Point Analysis */}
        {bep && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-blue-600" />
                  <span>Analisis Titik Impas (BEP Konveksi)</span>
                </h3>
                <p className="text-xs text-slate-500">Perhitungan Break-Even Point (Rupiah & Unit)</p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                CM: {(bep.marginKontribusiRasio * 100).toFixed(1)}%
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="text-xs text-slate-500 font-medium">BEP Nominal (Rupiah)</div>
                <div className="text-xl font-bold text-slate-800 mt-1">
                  {formatRupiah(bep.bepNominalRupiah)}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">Omset minimum agar operasional tidak rugi</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="text-xs text-slate-500 font-medium">BEP Volume (Unit/Pcs)</div>
                <div className="text-xl font-bold text-indigo-700 mt-1">
                  {bep.bepUnitPcs.toLocaleString('id-ID')} Pcs
                </div>
                <p className="text-[11px] text-slate-400 mt-1">Jumlah kaos/pakaian yang wajib diproduksi</p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1.5 border-b">
                <span className="text-slate-600">Total Biaya Tetap (Fixed Cost - Sewa & Depresiasi):</span>
                <span className="font-semibold text-slate-800">{formatRupiah(bep.biayaTetapTotal)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b">
                <span className="text-slate-600">Total Biaya Variabel (Variable Cost - Bahan Baku/HPP):</span>
                <span className="font-semibold text-slate-800">{formatRupiah(bep.biayaVariabelTotal)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b">
                <span className="text-slate-600">Margin of Safety (Batas Keamanan):</span>
                <span className="font-bold text-emerald-700">
                  {formatRupiah(bep.safetyMarginNominal)} ({bep.safetyMarginPersen}%)
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Box 2: Komposisi Biaya & Margin (Pie Chart) */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <PieIcon className="w-5 h-5 text-amber-600" />
                <span>Struktur Biaya vs Margin Kontribusi</span>
              </h3>
              <p className="text-xs text-slate-500">Distribusi proporsi serapan pendapatan per kategori</p>
            </div>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={costBreakdownData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {costBreakdownData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => formatRupiah(Number(value))} />
                <Legend verticalAlign="bottom" height={36} iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Target Setting Modal */}
      {isBudgetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="flex items-center justify-between p-5 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-blue-600" />
                <span>Target Anggaran Laba & Omset ({selectedTahun})</span>
              </h3>
              <button
                onClick={() => setIsBudgetModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBudget} className="p-6 space-y-4 text-xs">
              <p className="text-slate-500">
                Tentukan target omset dan target laba bersih bulanan sebagai benchmark acuan visualisasi manajerial.
              </p>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Target Omset Penjualan per Bulan (Rp)
                </label>
                <input
                  type="number"
                  value={editingTargetOmset}
                  onChange={e => setEditingTargetOmset(Number(e.target.value))}
                  placeholder="100000000"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-800 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Target Laba Bersih per Bulan (Rp)
                </label>
                <input
                  type="number"
                  value={editingTargetLaba}
                  onChange={e => setEditingTargetLaba(Number(e.target.value))}
                  placeholder="20000000"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-bold text-emerald-700 text-sm"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsBudgetModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-100 rounded-lg font-medium text-slate-700 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Target</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
