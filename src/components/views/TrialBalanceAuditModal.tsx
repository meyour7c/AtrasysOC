import React, { useState, useEffect, useMemo } from 'react';
import {
  TrialBalanceAuditReport,
  TrialBalanceIssue
} from '../../types';
import {
  auditTrialBalance,
  postingUlangJurnalGantung,
  seimbangkanJurnalVoucher,
  seimbangkanSemuaVoucher,
  sinkronkanSemuaJurnalGantung,
  getListAkun,
  hasPermission,
  createApprovalRequest
} from '../../services/store';
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  RefreshCw,
  Wrench,
  X,
  Calendar,
  Layers,
  ArrowRight,
  Sparkles,
  Info,
  ShieldCheck,
  Zap,
  Check
} from 'lucide-react';

interface TrialBalanceAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  startDate: string;
  endDate: string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onDataChanged: () => void;
}

export const TrialBalanceAuditModal: React.FC<TrialBalanceAuditModalProps> = ({
  isOpen,
  onClose,
  startDate,
  endDate,
  showToast,
  onDataChanged
}) => {
  const [report, setReport] = useState<TrialBalanceAuditReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'issues' | 'daily' | 'guide'>('issues');
  const [selectedBalancingAccount, setSelectedBalancingAccount] = useState('1102');
  const [fixingId, setFixingId] = useState<string | null>(null);
  const [batchFixing, setBatchFixing] = useState(false);

  const akuns = useMemo(() => getListAkun().filter(a => a.headerDetail !== 'Header'), []);

  const runAudit = () => {
    setLoading(true);
    try {
      const res = auditTrialBalance(startDate, endDate);
      setReport(res);
    } catch (err: any) {
      showToast(err.message || 'Gagal menjalankan audit neraca saldo', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      runAudit();
    }
  }, [isOpen, startDate, endDate]);

  if (!isOpen) return null;

  const formatRp = (val: number) => 'Rp ' + (val || 0).toLocaleString('id-ID');

  const handleFixIssue = (issue: TrialBalanceIssue) => {
    if (!issue.actionableFix) return;
    setFixingId(issue.id);
    try {
      if (issue.actionableFix.actionType === 'CREATE_BALANCING_JOURNAL') {
        const idJurnal = issue.actionableFix.payload.idJurnal;
        const canDirectEdit = hasPermission(undefined, 'action_edit_direct');
        if (!canDirectEdit) {
          const reqRes = createApprovalRequest({
            targetType: 'JURNAL',
            actionType: 'EDIT',
            targetId: idJurnal,
            targetTitle: `Persetujuan Seimbangkan Otomatis Voucher ${idJurnal}`,
            requestedBy: 'Staff',
            payload: {
              idJurnal,
              isBalancingAction: true,
              actionType: 'CREATE_BALANCING_JOURNAL',
              targetAccount: selectedBalancingAccount,
              selisih: issue.nominalSelisih
            },
            notes: `Permohonan seimbangkan otomatis voucher #${idJurnal} dengan akun ${selectedBalancingAccount} (Selisih: ${formatRp(issue.nominalSelisih)})`
          });
          showToast(reqRes.message, 'info');
          runAudit();
          onDataChanged();
          return;
        }

        const res = seimbangkanJurnalVoucher(idJurnal, selectedBalancingAccount);
        if (res.status === 'success') {
          showToast(res.message, 'success');
          runAudit();
          onDataChanged();
        } else {
          showToast(res.message, 'error');
        }
      } else {
        const res = postingUlangJurnalGantung(
          issue.actionableFix.actionType,
          issue.actionableFix.payload
        );
        if (res.status === 'success') {
          showToast(res.message, 'success');
          runAudit();
          onDataChanged();
        } else {
          showToast(res.message, 'error');
        }
      }
    } catch (err: any) {
      showToast(err.message || 'Gagal memproses perbaikan', 'error');
    } finally {
      setFixingId(null);
    }
  };

  const handleSyncAllHanging = () => {
    setBatchFixing(true);
    try {
      const res = sinkronkanSemuaJurnalGantung(startDate, endDate);
      if (res.status === 'success') {
        showToast(res.message, 'success');
        runAudit();
        onDataChanged();
      } else {
        showToast(res.message, 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Gagal menyinkronkan transaksi', 'error');
    } finally {
      setBatchFixing(false);
    }
  };

  const handleBalanceAllVouchers = () => {
    setBatchFixing(true);
    try {
      const canDirectEdit = hasPermission(undefined, 'action_edit_direct');
      if (!canDirectEdit) {
        showToast('Sebagai Staff, silakan klik tombol Seimbangkan Otomatis pada masing-masing voucher untuk mengajukan approval ke Manager/Admin.', 'info');
        setBatchFixing(false);
        return;
      }
      const res = seimbangkanSemuaVoucher(selectedBalancingAccount);
      if (res.status === 'success') {
        showToast(res.message, 'success');
        runAudit();
        onDataChanged();
      } else {
        showToast(res.message, 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Gagal menyeimbangkan voucher', 'error');
    } finally {
      setBatchFixing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header Modal */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/30 text-blue-400 rounded-xl border border-blue-500/30">
              <Sparkles className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Pusat Diagnosa & Audit Integritas Jurnal & Neraca
              </h2>
              <p className="text-xs text-slate-300">
                Deteksi otomatis penyebab selisih Neraca (Aktiva vs Pasiva) & Neraca Saldo, mutasi gantung/koneksi putus, dan seimbangkan otomatis.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={runAudit}
              disabled={loading}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition border border-slate-700"
              title="Periksa ulang integritas data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Scan Ulang</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Card & Overview Banner */}
        <div className="p-6 pb-2 overflow-y-auto flex-1 space-y-5">
          {report && (
            <>
              {report.isBalanced ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-emerald-900">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">Neraca Saldo Seimbang (Balanced)</h4>
                      <p className="text-xs text-emerald-700">
                        Total Saldo Akhir Debet ({formatRp(report.totalSaldoAkhirDebet)}) sama dengan Total Saldo Akhir Kredit ({formatRp(report.totalSaldoAkhirKredit)}).
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 bg-emerald-200 text-emerald-900 rounded-full">
                    Selisih: Rp 0
                  </span>
                </div>
              ) : (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-rose-100 text-rose-700 rounded-lg">
                        <AlertTriangle className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-rose-950">
                          Terdeteksi Selisih Neraca Saldo: {formatRp(report.selisihTotal)}
                        </h4>
                        <p className="text-xs text-rose-700">
                          Sistem menemukan jurnal yang belum seimbang atau transaksi operasional yang belum terposting sempurna ke Buku Besar.
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] font-semibold text-rose-700 uppercase tracking-wider">Total Selisih</div>
                      <div className="text-lg font-black text-rose-900 font-mono">
                        {formatRp(report.selisihTotal)}
                      </div>
                    </div>
                  </div>

                  {/* Quick summary badges */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-rose-200/60 text-xs">
                    <div className="bg-white/80 p-2.5 rounded-lg border border-rose-100">
                      <span className="text-slate-500 block text-[11px]">Jurnal Timpang</span>
                      <strong className="text-rose-900 text-sm font-mono">{report.summary.unbalancedJournalsCount} Temuan</strong>
                    </div>
                    <div className="bg-white/80 p-2.5 rounded-lg border border-rose-100">
                      <span className="text-slate-500 block text-[11px]">Transaksi Gantung</span>
                      <strong className="text-amber-800 text-sm font-mono">{report.summary.unpostedTransactionsCount} Transaksi</strong>
                    </div>
                    <div className="bg-white/80 p-2.5 rounded-lg border border-rose-100">
                      <span className="text-slate-500 block text-[11px]">Akun Anomali / CoA</span>
                      <strong className="text-slate-800 text-sm font-mono">{report.summary.unknownAccountsCount} Isu</strong>
                    </div>
                    <div className="bg-white/80 p-2.5 rounded-lg border border-rose-100">
                      <span className="text-slate-500 block text-[11px]">Hari Terjadi Selisih</span>
                      <strong className="text-indigo-900 text-sm font-mono">{report.dailyImbalances.length} Tanggal</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Toolbar for Auto-Fixes */}
              {!report.isBalanced && (
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-blue-600" />
                      Akun Penyeimbang Koreksi:
                    </label>
                    <select
                      value={selectedBalancingAccount}
                      onChange={e => setSelectedBalancingAccount(e.target.value)}
                      className="bg-white border border-slate-300 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="1102">1102 - Kas Kecil Operasional</option>
                      <option value="1101">1101 - Kas Utama</option>
                      <option value="5203">5203 - Beban Operasional Lain-lain / Pembulatan</option>
                      {akuns.filter(a => !['1101', '1102', '5203'].includes(a.kode)).map(a => (
                        <option key={a.kode} value={a.kode}>
                          {a.kode} - {a.nama}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    {report.summary.unpostedTransactionsCount > 0 && (
                      <button
                        type="button"
                        onClick={handleSyncAllHanging}
                        disabled={batchFixing}
                        className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-1.5 px-3 rounded-lg text-xs flex items-center gap-1.5 shadow-sm transition disabled:opacity-50"
                        title="Posting otomatis seluruh order/pengadaan yang belum memiliki jurnal"
                      >
                        <Zap className="w-3.5 h-3.5 text-amber-200" />
                        <span>Sinkronkan {report.summary.unpostedTransactionsCount} Transaksi Gantung</span>
                      </button>
                    )}

                    {report.summary.unbalancedJournalsCount > 0 && (
                      <button
                        type="button"
                        onClick={handleBalanceAllVouchers}
                        disabled={batchFixing}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-3 rounded-lg text-xs flex items-center gap-1.5 shadow-sm transition disabled:opacity-50"
                        title="Buat baris penyeimbang otomatis untuk seluruh voucher yang timpang"
                      >
                        <Wrench className="w-3.5 h-3.5 text-blue-200" />
                        <span>Seimbangkan Semua ({report.summary.unbalancedJournalsCount}) Voucher</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Sub-tabs Navigation */}
              <div className="flex border-b border-slate-200 space-x-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('issues')}
                  className={`py-2 px-4 text-xs font-bold rounded-t-lg transition flex items-center gap-1.5 border-b-2 ${
                    activeTab === 'issues'
                      ? 'border-blue-600 text-blue-600 bg-blue-50/50'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Daftar Masalah & Perbaikan ({report.issues.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('daily')}
                  className={`py-2 px-4 text-xs font-bold rounded-t-lg transition flex items-center gap-1.5 border-b-2 ${
                    activeTab === 'daily'
                      ? 'border-blue-600 text-blue-600 bg-blue-50/50'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span>Analisa Mutasi per Tanggal ({report.dailyImbalances.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('guide')}
                  className={`py-2 px-4 text-xs font-bold rounded-t-lg transition flex items-center gap-1.5 border-b-2 ${
                    activeTab === 'guide'
                      ? 'border-blue-600 text-blue-600 bg-blue-50/50'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Panduan & Cara Kerja Sistem</span>
                </button>
              </div>

              {/* Content of Active Tab */}
              {activeTab === 'issues' && (
                <div className="space-y-3">
                  {report.issues.length === 0 ? (
                    <div className="text-center py-10 text-slate-400 bg-slate-50 rounded-xl border border-slate-200">
                      <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                      <p className="font-bold text-slate-700 text-sm">Tidak Ditemukan Masalah</p>
                      <p className="text-xs text-slate-500">
                        Seluruh jurnal telah tercatat seimbang dan transaksi operasional telah terposting.
                      </p>
                    </div>
                  ) : (
                    report.issues.map(issue => (
                      <div
                        key={issue.id}
                        className={`p-4 rounded-xl border transition ${
                          issue.severity === 'CRITICAL'
                            ? 'bg-rose-50/60 border-rose-200'
                            : 'bg-amber-50/60 border-amber-200'
                        }`}
                      >
                        <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                issue.severity === 'CRITICAL'
                                  ? 'bg-rose-200 text-rose-900'
                                  : 'bg-amber-200 text-amber-900'
                              }`}
                            >
                              {issue.severity === 'CRITICAL' ? 'JURNAL TIMPANG' : 'TRANSAKSI GANTUNG'}
                            </span>
                            <span className="text-xs font-mono font-bold text-slate-700">
                              {issue.tanggal}
                            </span>
                            {issue.kategoriTransaksi && (
                              <span className="text-[10px] px-2 py-0.5 bg-slate-200 text-slate-800 rounded font-medium">
                                {issue.kategoriTransaksi}
                              </span>
                            )}
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-bold text-slate-900 font-mono">
                              Selisih: {formatRp(issue.nominalSelisih)}
                            </span>
                          </div>
                        </div>

                        <h5 className="text-xs font-bold text-slate-900 mb-1">{issue.judul}</h5>
                        <p className="text-xs text-slate-600 mb-2 leading-relaxed">{issue.deskripsi}</p>

                        {/* Arahan Perbaikan */}
                        <div className="p-2.5 bg-white rounded-lg border border-slate-200/80 mb-3 flex items-start gap-2">
                          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                          <div className="text-xs text-slate-700">
                            <strong className="text-blue-900 font-semibold">Arahan Perbaikan: </strong>
                            {issue.arahanPerbaikan}
                          </div>
                        </div>

                        {/* Tombol Aksi */}
                        {issue.actionableFix && (
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleFixIssue(issue)}
                              disabled={fixingId === issue.id || batchFixing}
                              className={`text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm transition disabled:opacity-50 ${
                                issue.actionableFix.actionType === 'CREATE_BALANCING_JOURNAL'
                                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                  : 'bg-amber-600 hover:bg-amber-700 text-white'
                              }`}
                            >
                              <Wrench className="w-3.5 h-3.5" />
                              <span>
                                {issue.actionableFix.actionType === 'CREATE_BALANCING_JOURNAL'
                                  ? 'Seimbangkan Otomatis'
                                  : 'Posting Jurnal Sekarang'}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'daily' && (
                <div className="space-y-4">
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
                    <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>Analisa Kronologi Harian:</strong> Tabel di bawah memindai total mutasi debet vs kredit untuk setiap hari.
                      Jika pada suatu tanggal debet != kredit, maka terjadi ketidakseimbangan yang menyebabkan selisih pada Trial Balance.
                    </div>
                  </div>

                  <div className="border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-800 text-white font-semibold uppercase text-[10px]">
                        <tr>
                          <th className="py-2.5 px-3">Tanggal</th>
                          <th className="py-2.5 px-3 text-right">Total Debet</th>
                          <th className="py-2.5 px-3 text-right">Total Kredit</th>
                          <th className="py-2.5 px-3 text-right">Selisih Harian</th>
                          <th className="py-2.5 px-3 text-right">Akumulasi Selisih</th>
                          <th className="py-2.5 px-3 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {report.dailyImbalances.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="text-center py-6 text-slate-400 italic">
                              Tidak ada hari dengan mutasi yang tidak seimbang.
                            </td>
                          </tr>
                        ) : (
                          report.dailyImbalances.map((d, i) => (
                            <tr key={i} className="hover:bg-rose-50/50 transition">
                              <td className="py-2 px-3 font-bold text-slate-800">{d.tanggal}</td>
                              <td className="py-2 px-3 text-right text-slate-700">{formatRp(d.debit)}</td>
                              <td className="py-2 px-3 text-right text-slate-700">{formatRp(d.kredit)}</td>
                              <td className="py-2 px-3 text-right font-bold text-rose-600">
                                {formatRp(d.selisih)}
                              </td>
                              <td className="py-2 px-3 text-right font-bold text-slate-900 bg-slate-50">
                                {formatRp(d.cumulativeSelisih)}
                              </td>
                              <td className="py-2 px-3 text-center">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                                  UNBALANCED
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'guide' && (
                <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <h5 className="font-bold text-slate-900 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      Mengapa Neraca (Aktiva vs Pasiva) & Neraca Saldo Bisa Selisih?
                    </h5>
                    <p>
                      Dalam kaidah akuntansi double-entry, posisi keuangan Neraca berakar pada persamaan: <code className="font-mono bg-slate-200 px-1 py-0.5 rounded text-[11px]">Total Aktiva = Total Pasiva (Kewajiban + Ekuitas + Laba Berjalan)</code>. Neraca dan Neraca Saldo menjadi <strong>Unbalanced / Selisih</strong> apabila:
                    </p>
                    <ul className="list-disc list-inside space-y-1 pl-1 text-slate-600">
                      <li>
                        <strong>Jurnal Voucher Tidak Seimbang (Debet ≠ Kredit):</strong> Jika suatu voucher jurnal memiliki selisih debet dan kredit (seperti Rp 2.500 atau Rp 247.000), selisih tersebut akan langsung menyebabkan Total Aktiva dan Total Pasiva di Neraca tidak sama dengan nominal selisih yang identik.
                      </li>
                      <li>
                        <strong>Jurnal Gantung karena Jaringan/Koneksi Terputus:</strong> Saat transaksi pesanan atau pembelian tersimpan tetapi jurnalnya belum tuntas tersimpan ke pembukuan.
                      </li>
                      <li>
                        <strong>Jurnal Hanya Memiliki 1 Sisi:</strong> Misalnya hanya mencatat kas keluar tanpa akun beban lawan.
                      </li>
                      <li>
                        <strong>Akumulasi Beban/Pendapatan Belum Lengkap:</strong> Mutasi penjualan/biaya yang belum terjurnal menyebabkan Laba Periode Berjalan di Pasiva tidak mencerminkan mutasi kas/aset di Aktiva.
                      </li>
                    </ul>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-xl border border-blue-200 space-y-2">
                    <h5 className="font-bold text-blue-900 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-blue-600" />
                      Langkah-Langkah Perbaikan yang Disarankan
                    </h5>
                    <ol className="list-decimal list-inside space-y-1.5 pl-1 text-blue-950">
                      <li>
                        <strong>Gunakan Tombol 'Sinkronkan Transaksi Gantung':</strong> Sistem akan memindai seluruh Order Penjualan, Pengadaan Bahan, dan Cutting yang belum memiliki jurnal, lalu otomatis membuatkan jurnal berpasangan yang seimbang.
                      </li>
                      <li>
                        <strong>Gunakan Tombol 'Seimbangkan Otomatis':</strong> Sistem akan menambahkan baris penyeimbang ke akun pilihan Anda (seperti Kas Kecil atau Beban Operasional / Selisih Pembulatan) sehingga neraca langsung kembali seimbang.
                      </li>
                      <li>
                        <strong>Periksa di Menu Jurnal Umum:</strong> Jika Anda ingin memeriksa langsung voucher jurnal yang bersangkutan, Anda bisa mencatat ID Jurnal lalu mengeditnya secara manual di tab Jurnal Umum.
                      </li>
                    </ol>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-100 border-t border-slate-200 flex justify-between items-center text-xs">
          <span className="text-slate-500">
            Periode Audit: <strong>{startDate}</strong> s/d <strong>{endDate}</strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
