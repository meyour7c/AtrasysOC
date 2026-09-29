import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import {
  AkunItem,
  LabaRugiData,
  BukuBesarData,
  NeracaData,
  TrialBalanceData,
  PenjualanReportData,
  StokReportRow,
  PengadaanReportRow,
  StokSetengahJadiRow,
  LaporanTransaksiHarianData,
  TransaksiHarianItem
} from '../../types';
import {
  getListAkun,
  getLaporanLabaRugi,
  getLaporanBukuBesar,
  getLaporanNeraca,
  getLaporanTrialBalance,
  getLaporanPenjualan,
  getLaporanStok,
  getLaporanPengadaan,
  getLaporanStokSetengahJadi,
  getLaporanTransaksiHarian,
  getCompanyProfile
} from '../../services/store';
import {
  TrendingUp,
  BookOpen,
  PieChart,
  Calendar,
  RefreshCw,
  Boxes,
  Truck,
  Printer,
  Eye,
  EyeOff,
  Scale,
  CheckCircle2,
  ShoppingBag,
  Scissors,
  Activity,
  ArrowUpRight,
  ArrowDownLeft,
  Search,
  Filter,
  Layers,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet,
  AlertTriangle,
  Wrench,
  Sparkles
} from 'lucide-react';
import { TrialBalanceAuditModal } from './TrialBalanceAuditModal';

interface LaporanViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  mode?: 'keuangan' | 'produksi';
}

export const LaporanView: React.FC<LaporanViewProps> = ({ showToast, mode = 'keuangan' }) => {
  const [activeTab, setActiveTab] = useState<
    'neraca' | 'labaRugi' | 'trialBalance' | 'bukuBesar' | 'laporanTransaksiHarian' | 'laporanStok' | 'laporanStokSetengahJadi' | 'laporanPengadaan' | 'laporanPenjualan' | 'coa'
  >(mode === 'produksi' ? 'laporanTransaksiHarian' : 'neraca');
  const [akuns, setAkuns] = useState<AkunItem[]>([]);
  const [coaSearchKeyword, setCoaSearchKeyword] = useState<string>('');
  const [coaCategoryFilter, setCoaCategoryFilter] = useState<string>('ALL');

  useEffect(() => {
    if (mode === 'produksi') {
      if (!['laporanTransaksiHarian', 'laporanStok', 'laporanStokSetengahJadi', 'laporanPengadaan', 'laporanPenjualan'].includes(activeTab)) {
        setActiveTab('laporanTransaksiHarian');
      }
    } else {
      if (!['neraca', 'labaRugi', 'trialBalance', 'bukuBesar', 'laporanTransaksiHarian', 'coa'].includes(activeTab)) {
        setActiveTab('neraca');
      }
    }
  }, [mode]);

  // Filter dates & options
  const todayIso = new Date().toISOString().slice(0, 10);
  const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    .toISOString()
    .slice(0, 10);

  const [startDate, setStartDate] = useState<string>(firstDayOfMonth);
  const [endDate, setEndDate] = useState<string>(todayIso);
  const [selectedAkun, setSelectedAkun] = useState<string>('1101');
  const [showZeroBalance, setShowZeroBalance] = useState<boolean>(false);

  // Report state
  const [labaRugiData, setLabaRugiData] = useState<LabaRugiData | null>(null);
  const [bukuBesarData, setBukuBesarData] = useState<BukuBesarData | null>(null);
  const [neracaData, setNeracaData] = useState<NeracaData | null>(null);
  const [trialBalanceData, setTrialBalanceData] = useState<TrialBalanceData | null>(null);
  const [penjualanData, setPenjualanData] = useState<PenjualanReportData | null>(null);
  const [stokData, setStokData] = useState<StokReportRow[]>([]);
  const [stokSetengahJadiData, setStokSetengahJadiData] = useState<StokSetengahJadiRow[]>([]);
  const [pengadaanData, setPengadaanData] = useState<PengadaanReportRow[]>([]);
  const [transaksiHarianData, setTransaksiHarianData] = useState<LaporanTransaksiHarianData | null>(null);
  const [filterModul, setFilterModul] = useState<string>('ALL');
  const [searchTxKeyword, setSearchTxKeyword] = useState<string>('');
  const [expandedTxId, setExpandedTxId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const list = getListAkun();
    setAkuns(list);
    if (list.length > 0) {
      setSelectedAkun(list[0].kode);
    }
  }, []);

  const handleFetchReport = () => {
    if (!startDate || !endDate) {
      showToast('Pilih rentang tanggal terlebih dahulu!', 'error');
      return;
    }

    setIsLoading(true);
    if (activeTab === 'labaRugi') {
      const data = getLaporanLabaRugi(startDate, endDate, showZeroBalance);
      setLabaRugiData(data);
    } else if (activeTab === 'bukuBesar') {
      if (!selectedAkun) {
        showToast('Pilih akun terlebih dahulu!', 'error');
        setIsLoading(false);
        return;
      }
      const data = getLaporanBukuBesar(startDate, endDate, selectedAkun);
      setBukuBesarData(data);
    } else if (activeTab === 'neraca') {
      const data = getLaporanNeraca(endDate, showZeroBalance);
      setNeracaData(data);
    } else if (activeTab === 'trialBalance') {
      const data = getLaporanTrialBalance(startDate, endDate, showZeroBalance);
      setTrialBalanceData(data);
    } else if (activeTab === 'laporanPenjualan') {
      const data = getLaporanPenjualan(startDate, endDate);
      setPenjualanData(data);
    } else if (activeTab === 'laporanStok') {
      const data = getLaporanStok();
      setStokData(data);
    } else if (activeTab === 'laporanStokSetengahJadi') {
      const data = getLaporanStokSetengahJadi();
      setStokSetengahJadiData(data);
    } else if (activeTab === 'laporanPengadaan') {
      const data = getLaporanPengadaan();
      setPengadaanData(data);
    } else if (activeTab === 'laporanTransaksiHarian') {
      const data = getLaporanTransaksiHarian(startDate, endDate, filterModul);
      setTransaksiHarianData(data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    handleFetchReport();
    const handleUpdate = () => handleFetchReport();
    window.addEventListener('store_updated', handleUpdate);
    return () => window.removeEventListener('store_updated', handleUpdate);
  }, [activeTab, showZeroBalance, filterModul]);

  const formatRp = (val: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(val || 0);

  const renderPrintAccountRows = (items: Array<{ kode: string; nama: string; total: number; headerDetail?: string }>) => {
    if (items.length === 0) {
      return '<tr><td colSpan="2" style="text-align:center; color:#94a3b8; font-style:italic; padding:8px;">Tidak ada data.</td></tr>';
    }
    return items
      .map(item => {
        if (item.headerDetail === 'Header') {
          return `
            <tr style="background: #f1f5f9; font-weight: bold;">
              <td style="padding: 6px 10px; border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1;">
                <strong>${item.kode} - ${item.nama}</strong>
              </td>
              <td style="text-align: right; padding: 6px 10px; font-weight: bold; border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1;">
                ${formatRp(item.total)}
              </td>
            </tr>
          `;
        }
        return `
          <tr>
            <td style="padding-left: 24px;">${item.kode !== '-' ? `${item.kode} - ` : ''}${item.nama}</td>
            <td style="text-align: right; font-weight: 600;">${formatRp(item.total)}</td>
          </tr>
        `;
      })
      .join('');
  };

  const handlePrint = (reportType: 'labaRugi' | 'bukuBesar' | 'neraca' | 'trialBalance' | 'laporanStok' | 'laporanPengadaan' | 'laporanPenjualan' | 'laporanTransaksiHarian' | 'coa') => {
    let title = '';
    let subtitle = `Periode: ${startDate} s/d ${endDate}`;
    let contentHtml = '';

    const currentDateStr = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    if (reportType === 'labaRugi') {
      if (!labaRugiData) {
        showToast('Tidak ada data Laba Rugi untuk dicetak!', 'error');
        return;
      }
      title = 'Laporan Laba Rugi (Income Statement)';
      contentHtml = `
        <div style="margin-bottom: 20px;">
          <h3 style="border-bottom: 2px solid #334155; padding-bottom: 4px; color: #1e293b; font-size: 11pt; font-weight: bold; margin-bottom: 8px;">PENDAPATAN</h3>
          <table>
            <thead>
              <tr>
                <th>Kode & Nama Akun Pendapatan</th>
                <th style="text-align: right;">Jumlah (Rp)</th>
              </tr>
            </thead>
            <tbody>
              ${renderPrintAccountRows(labaRugiData.pendapatan)}
              <tr style="background: #e2e8f0; font-weight: bold; font-size: 10pt;">
                <td>TOTAL PENDAPATAN</td>
                <td style="text-align: right;">${formatRp(labaRugiData.totalPendapatan)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="margin-bottom: 20px;">
          <h3 style="border-bottom: 2px solid #334155; padding-bottom: 4px; color: #1e293b; font-size: 11pt; font-weight: bold; margin-bottom: 8px;">BEBAN OPERASIONAL & HPP</h3>
          <table>
            <thead>
              <tr>
                <th>Kode & Nama Akun Beban</th>
                <th style="text-align: right;">Jumlah (Rp)</th>
              </tr>
            </thead>
            <tbody>
              ${renderPrintAccountRows(labaRugiData.beban)}
              <tr style="background: #e2e8f0; font-weight: bold; font-size: 10pt;">
                <td>TOTAL BEBAN OPERASIONAL & HPP</td>
                <td style="text-align: right;">${formatRp(labaRugiData.totalBeban)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="background: #0f172a; color: #ffffff; padding: 14px 16px; border-radius: 6px; font-weight: bold; font-size: 11pt; display: flex; justify-content: space-between;">
          <span>LABA / (RUGI) BERSIH PERIODE INI</span>
          <span style="font-size: 13pt; color: ${labaRugiData.labaBersih >= 0 ? '#4ade80' : '#f87171'};">${formatRp(labaRugiData.labaBersih)}</span>
        </div>
      `;
    } else if (reportType === 'bukuBesar') {
      if (!bukuBesarData) {
        showToast('Tidak ada data Buku Besar untuk dicetak!', 'error');
        return;
      }
      const matchedAkun = akuns.find(a => a.kode === selectedAkun);
      title = `Laporan Buku Besar - Akun: ${matchedAkun ? `${matchedAkun.kode} (${matchedAkun.nama})` : selectedAkun}`;
      contentHtml = `
        <table>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>ID Jurnal / Ref</th>
              <th>Keterangan</th>
              <th style="text-align: right;">Debit (Rp)</th>
              <th style="text-align: right;">Kredit (Rp)</th>
              <th style="text-align: right;">Saldo (Rp)</th>
            </tr>
          </thead>
          <tbody>
            <tr style="background: #f1f5f9; font-weight: bold;">
              <td colSpan="5">SALDO AWAL PERIODE</td>
              <td style="text-align: right;">${formatRp(bukuBesarData.saldoAwal)}</td>
            </tr>
            ${
              bukuBesarData.detail && bukuBesarData.detail.length > 0
                ? bukuBesarData.detail
                    .map(
                      d => `
                <tr>
                  <td>${d.tanggal}</td>
                  <td style="font-family: monospace; font-size: 8.5pt; font-weight: bold; color: #2563eb;">${d.idJurnal || d.referensi || '-'}</td>
                  <td>${d.keterangan}</td>
                  <td style="text-align: right; color: #059669;">${d.debit > 0 ? formatRp(d.debit) : '-'}</td>
                  <td style="text-align: right; color: #dc2626;">${d.kredit > 0 ? formatRp(d.kredit) : '-'}</td>
                  <td style="text-align: right; font-weight: bold;">${formatRp(d.saldo)}</td>
                </tr>
              `
                    )
                    .join('')
                : '<tr><td colSpan="6" style="text-align:center; color:#94a3b8; font-style:italic;">Tidak ada mutasi transaksi pada periode ini.</td></tr>'
            }
          </tbody>
        </table>
      `;
    } else if (reportType === 'neraca') {
      if (!neracaData) {
        showToast('Tidak ada data Neraca untuk dicetak!', 'error');
        return;
      }
      title = 'Laporan Neraca (Balance Sheet)';
      subtitle = `Per Tanggal: ${endDate}`;
      contentHtml = `
        <div style="display: flex; gap: 20px;">
          <!-- AKTIVA -->
          <div style="flex: 1; border: 1px solid #cbd5e1; border-radius: 6px; padding: 12px; background: #fafafa;">
            <h3 style="border-bottom: 2px solid #0f172a; padding-bottom: 4px; font-size: 11pt; font-weight: bold; margin-top:0;">AKTIVA (ASET)</h3>
            <table style="margin-top:0;">
              <thead>
                <tr>
                  <th>Akun Aset</th>
                  <th style="text-align: right;">Jumlah (Rp)</th>
                </tr>
              </thead>
              <tbody>
                ${renderPrintAccountRows(neracaData.aset)}
              </tbody>
            </table>
            <div style="margin-top: 15px; background: #0f172a; color: #ffffff; padding: 10px; font-weight: bold; display: flex; justify-content: space-between; border-radius: 4px;">
              <span>TOTAL AKTIVA</span>
              <span>${formatRp(neracaData.totalAset)}</span>
            </div>
          </div>

          <!-- PASIVA -->
          <div style="flex: 1; border: 1px solid #cbd5e1; border-radius: 6px; padding: 12px; background: #fafafa;">
            <h3 style="border-bottom: 2px solid #0f172a; padding-bottom: 4px; font-size: 11pt; font-weight: bold; margin-top:0;">PASIVA (KEWAJIBAN & EKUITAS)</h3>
            <p style="font-size: 9pt; font-weight: bold; color: #475569; margin: 6px 0 2px 0;">KEWAJIBAN / HUTANG</p>
            <table style="margin-top:0;">
              <tbody>
                ${renderPrintAccountRows(neracaData.kewajiban)}
              </tbody>
            </table>

            <p style="font-size: 9pt; font-weight: bold; color: #475569; margin: 12px 0 2px 0;">EKUITAS / MODAL</p>
            <table style="margin-top:0;">
              <tbody>
                ${renderPrintAccountRows(neracaData.ekuitas)}
              </tbody>
            </table>

            <div style="margin-top: 15px; background: #0f172a; color: #ffffff; padding: 10px; font-weight: bold; display: flex; justify-content: space-between; border-radius: 4px;">
              <span>TOTAL PASIVA</span>
              <span>${formatRp(neracaData.totalPasiva)}</span>
            </div>
          </div>
        </div>
      `;
    } else if (reportType === 'trialBalance') {
      if (!trialBalanceData) {
        showToast('Tidak ada data Trial Balance untuk dicetak!', 'error');
        return;
      }
      title = 'Laporan Neraca Saldo (Trial Balance)';
      subtitle = `Periode: ${startDate} s/d ${endDate}`;
      contentHtml = `
        <table>
          <thead>
            <tr>
              <th rowspan="2" style="vertical-align: middle;">Kode</th>
              <th rowspan="2" style="vertical-align: middle;">Nama Akun</th>
              <th rowspan="2" style="vertical-align: middle;">Kategori</th>
              <th colspan="2" style="text-align: center;">Saldo Awal</th>
              <th colspan="2" style="text-align: center;">Mutasi Periode</th>
              <th colspan="2" style="text-align: center;">Saldo Akhir</th>
            </tr>
            <tr>
              <th style="text-align: right;">Debet (Rp)</th>
              <th style="text-align: right;">Kredit (Rp)</th>
              <th style="text-align: right;">Debet (Rp)</th>
              <th style="text-align: right;">Kredit (Rp)</th>
              <th style="text-align: right;">Debet (Rp)</th>
              <th style="text-align: right;">Kredit (Rp)</th>
            </tr>
          </thead>
          <tbody>
            ${
              trialBalanceData.items
                .map(item => {
                  const isHeader = item.headerDetail === 'Header';
                  const bg = isHeader ? 'background: #f1f5f9; font-weight: bold;' : '';
                  return `
                    <tr style="${bg}">
                      <td style="font-family: monospace;">${item.kode}</td>
                      <td style="${isHeader ? 'font-weight: bold;' : 'padding-left: 16px;'}">${item.nama}</td>
                      <td>${item.kategori}</td>
                      <td style="text-align: right;">${item.saldoAwalDebet > 0 ? formatRp(item.saldoAwalDebet) : '-'}</td>
                      <td style="text-align: right;">${item.saldoAwalKredit > 0 ? formatRp(item.saldoAwalKredit) : '-'}</td>
                      <td style="text-align: right; color: #0284c7;">${item.mutasiDebet > 0 ? formatRp(item.mutasiDebet) : '-'}</td>
                      <td style="text-align: right; color: #d97706;">${item.mutasiKredit > 0 ? formatRp(item.mutasiKredit) : '-'}</td>
                      <td style="text-align: right; font-weight: bold;">${item.saldoAkhirDebet > 0 ? formatRp(item.saldoAkhirDebet) : '-'}</td>
                      <td style="text-align: right; font-weight: bold;">${item.saldoAkhirKredit > 0 ? formatRp(item.saldoAkhirKredit) : '-'}</td>
                    </tr>
                  `;
                })
                .join('')
            }
            <tr style="background: #0f172a; color: #ffffff; font-weight: bold; font-size: 10pt;">
              <td colspan="3" style="text-align: center;">TOTAL TRIAL BALANCE</td>
              <td style="text-align: right;">${formatRp(trialBalanceData.totalSaldoAwalDebet)}</td>
              <td style="text-align: right;">${formatRp(trialBalanceData.totalSaldoAwalKredit)}</td>
              <td style="text-align: right;">${formatRp(trialBalanceData.totalMutasiDebet)}</td>
              <td style="text-align: right;">${formatRp(trialBalanceData.totalMutasiKredit)}</td>
              <td style="text-align: right;">${formatRp(trialBalanceData.totalSaldoAkhirDebet)}</td>
              <td style="text-align: right;">${formatRp(trialBalanceData.totalSaldoAkhirKredit)}</td>
            </tr>
          </tbody>
        </table>
      `;
    } else if (reportType === 'laporanStok') {
      title = 'Laporan Stok & Nominal Pembelian Bahan Mentah (Belum Di-Cutting)';
      subtitle = `Per Tanggal: ${currentDateStr} | Hanya Menampilkan Bahan Belum Di-Cutting`;
      const totalPcs = stokData.reduce((s, r) => s + r.sisaPcs, 0);
      const totalNominal = stokData.reduce((s, r) => s + r.sisaNominal, 0);

      contentHtml = `
        <table>
          <thead>
            <tr>
              <th>Tanggal Pengadaan</th>
              <th>Kode Bahan</th>
              <th>Jenis Bahan & Supplier</th>
              <th style="text-align: center;">Sisa Stok (Pcs)</th>
              <th style="text-align: right;">Nominal Pembelian (Rp)</th>
              <th style="text-align: center;">Status Persediaan</th>
            </tr>
          </thead>
          <tbody>
            ${
              stokData.length === 0
                ? '<tr><td colSpan="6" style="text-align:center; color:#94a3b8; font-style:italic; padding: 20px;">Tidak ada stok bahan mentah aktif (Semua sudah diproses cutting / stok habis).</td></tr>'
                : stokData
                    .map(
                      row => `
                <tr>
                  <td>${row.tanggal}</td>
                  <td style="font-weight: bold; color: #0284c7; font-family: monospace;">${row.kodeBahan}</td>
                  <td>${row.jenisBahan}</td>
                  <td style="text-align: center; font-weight: bold;">${row.sisaPcs} pcs</td>
                  <td style="text-align: right; font-weight: bold; color: #0f172a;">${formatRp(row.sisaNominal)}</td>
                  <td style="text-align: center;"><span style="background: #ecfdf5; color: #047857; font-weight: bold; padding: 2px 8px; border-radius: 4px; font-size: 8.5pt;">Siap Cutting</span></td>
                </tr>
              `
                    )
                    .join('')
            }
            <tr style="background: #0f172a; color: #ffffff; font-weight: bold; font-size: 10pt;">
              <td colSpan="3" style="text-align: center;">TOTAL STOK BAHAN MENTAH AKTIF</td>
              <td style="text-align: center; color: #38bdf8;">${totalPcs} pcs</td>
              <td style="text-align: right; color: #4ade80;">${formatRp(totalNominal)}</td>
              <td></td>
            </tr>
          </tbody>
        </table>
      `;
    } else if (reportType === 'laporanTransaksiHarian') {
      if (!transaksiHarianData) {
        showToast('Tidak ada data Transaksi Harian untuk dicetak!', 'error');
        return;
      }
      title = 'Laporan Transaksi Harian & Integrasi Akuntansi (End-to-End Audit Trail)';
      subtitle = `Periode: ${startDate} s/d ${endDate} | Filter Modul: ${filterModul}`;

      const itemsToPrint = transaksiHarianData.items.filter(item => {
        if (!searchTxKeyword.trim()) return true;
        const q = searchTxKeyword.toLowerCase();
        return (
          item.referensi.toLowerCase().includes(q) ||
          item.deskripsi.toLowerCase().includes(q) ||
          item.entitas.toLowerCase().includes(q) ||
          (item.qtyOrDetail && item.qtyOrDetail.toLowerCase().includes(q))
        );
      });

      const totalNominal = itemsToPrint.reduce((acc, it) => acc + (it.nominal || 0), 0);

      contentHtml = `
        <div style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; margin-bottom: 14px;">
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px; border-radius: 6px;">
            <div style="font-size: 7.5pt; color: #64748b; font-weight: bold; text-transform: uppercase;">Total Transaksi</div>
            <div style="font-size: 11pt; font-weight: bold; color: #0f172a;">${itemsToPrint.length} tx</div>
          </div>
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px; border-radius: 6px;">
            <div style="font-size: 7.5pt; color: #64748b; font-weight: bold; text-transform: uppercase;">Pengadaan Bahan</div>
            <div style="font-size: 11pt; font-weight: bold; color: #0f172a;">${formatRp(transaksiHarianData.summary.totalPengadaanNominal)}</div>
          </div>
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px; border-radius: 6px;">
            <div style="font-size: 7.5pt; color: #64748b; font-weight: bold; text-transform: uppercase;">Hasil Cutting</div>
            <div style="font-size: 11pt; font-weight: bold; color: #4338ca;">${transaksiHarianData.summary.totalCuttingPcs} pcs</div>
          </div>
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px; border-radius: 6px;">
            <div style="font-size: 7.5pt; color: #64748b; font-weight: bold; text-transform: uppercase;">Omzet Order</div>
            <div style="font-size: 11pt; font-weight: bold; color: #047857;">${formatRp(transaksiHarianData.summary.totalOrderNominal)}</div>
          </div>
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px; border-radius: 6px;">
            <div style="font-size: 7.5pt; color: #64748b; font-weight: bold; text-transform: uppercase;">Biaya Produksi</div>
            <div style="font-size: 11pt; font-weight: bold; color: #b45309;">${formatRp(transaksiHarianData.summary.totalBiayaProduksiNominal)}</div>
          </div>
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 8px; border-radius: 6px;">
            <div style="font-size: 7.5pt; color: #64748b; font-weight: bold; text-transform: uppercase;">Total Jurnal D/K</div>
            <div style="font-size: 11pt; font-weight: bold; color: #2563eb;">${formatRp(transaksiHarianData.summary.totalJurnalDebit)}</div>
          </div>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 8.5pt;">
          <thead>
            <tr style="background-color: #0f172a; color: #ffffff;">
              <th style="padding: 6px 8px; border: 1px solid #334155; width: 32px; text-align: center;">No</th>
              <th style="padding: 6px 8px; border: 1px solid #334155; width: 75px;">Tanggal</th>
              <th style="padding: 6px 8px; border: 1px solid #334155; width: 110px;">Modul / Kategori</th>
              <th style="padding: 6px 8px; border: 1px solid #334155; width: 110px;">No Referensi</th>
              <th style="padding: 6px 8px; border: 1px solid #334155;">Keterangan & Rincian</th>
              <th style="padding: 6px 8px; border: 1px solid #334155; width: 120px;">Pihak Terkait</th>
              <th style="padding: 6px 8px; border: 1px solid #334155; width: 105px; text-align: right;">Nominal (Rp)</th>
              <th style="padding: 6px 8px; border: 1px solid #334155; width: 70px; text-align: center;">Status</th>
              <th style="padding: 6px 8px; border: 1px solid #334155; width: 230px;">Integrasi Jurnal Akuntansi (D/K)</th>
            </tr>
          </thead>
          <tbody>
            ${
              itemsToPrint.length === 0
                ? '<tr><td colSpan="9" style="text-align:center; color:#94a3b8; font-style:italic; padding:20px;">Tidak ada transaksi pada periode ini.</td></tr>'
                : itemsToPrint.map((item, idx) => `
                    <tr>
                      <td style="text-align: center; font-family: monospace; font-size: 8pt; color: #64748b;">${idx + 1}</td>
                      <td style="white-space: nowrap; font-family: monospace; font-size: 8pt;">${item.tanggal}</td>
                      <td><span style="font-weight:bold; font-size:8pt; padding: 2px 6px; background:#f1f5f9; border-radius: 4px; border: 1px solid #e2e8f0; display:inline-block;">${item.kategoriLabel}</span></td>
                      <td style="font-family: monospace; font-weight: bold; color: #0f172a; font-size: 8pt;">${item.referensi}</td>
                      <td><strong>${item.deskripsi}</strong>${item.qtyOrDetail ? `<br/><small style="color: #64748b; font-size: 7.5pt;">${item.qtyOrDetail}</small>` : ''}</td>
                      <td style="font-size: 8pt;">${item.entitas || '-'}</td>
                      <td style="text-align: right; font-weight: bold; font-family: monospace; font-size: 8.5pt;">${formatRp(item.nominal)}</td>
                      <td style="text-align: center;"><span style="font-size: 7.5pt; font-weight: bold; padding: 1px 6px; background:#f8fafc; border:1px solid #cbd5e1; border-radius: 9999px;">${item.status}</span></td>
                      <td style="font-size: 7.5pt; line-height: 1.3;">
                        ${
                          item.jurnals && item.jurnals.length > 0
                            ? item.jurnals.map(j => `
                                <div style="margin-bottom: 2px;">
                                  <span style="font-family:monospace; color:#475569; font-weight:bold;">${j.kodeAkun}</span> ${j.namaAkun}: 
                                  ${j.debit > 0 ? `<strong style="color:#047857;">D: ${formatRp(j.debit)}</strong>` : `<strong style="color:#b91c1c;">K: ${formatRp(j.kredit)}</strong>`}
                                </div>
                              `).join('')
                            : '<span style="color:#94a3b8; font-style:italic;">Otomatisasi Sistem</span>'
                        }
                      </td>
                    </tr>
                  `).join('')
            }
            <tr style="background: #0f172a; color: #ffffff; font-weight: bold; font-size: 9pt;">
              <td colspan="6" style="text-align: right; padding: 7px 10px; border: 1px solid #334155;">TOTAL NOMINAL TRANSAKSI:</td>
              <td style="text-align: right; color: #4ade80; padding: 7px 10px; font-family: monospace; border: 1px solid #334155;">${formatRp(totalNominal)}</td>
              <td colspan="2" style="text-align: center; color: #38bdf8; padding: 7px 10px; font-size: 8pt; border: 1px solid #334155;">${itemsToPrint.length} Transaksi Terdata</td>
            </tr>
          </tbody>
        </table>
      `;
    } else if (reportType === 'laporanPengadaan') {
      title = 'Laporan Pengadaan Bahan & Hasil Cutting';
      subtitle = `Per Tanggal: ${currentDateStr}`;
      contentHtml = `
        <table>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Jenis Bahan & Kode</th>
              <th style="text-align: right;">Nominal Pembelian</th>
              <th style="text-align: right;">Jml Berat Bahan</th>
              <th style="text-align: center;">Hasil Cutting</th>
              <th style="text-align: right;">Sisa Buangan</th>
              <th style="text-align: right;">Selisih Berat</th>
            </tr>
          </thead>
          <tbody>
            ${
              pengadaanData.length === 0
                ? '<tr><td colSpan="7" style="text-align:center; color:#94a3b8; font-style:italic;">Belum ada data pengadaan bahan.</td></tr>'
                : pengadaanData
                    .map(
                      row => `
                <tr>
                  <td>${row.tanggal}</td>
                  <td><strong>${row.jenisBahan}</strong><br/><small style="color:#64748b;">${row.kodeBahan}</small></td>
                  <td style="text-align: right; font-weight: bold;">${formatRp(row.nominalPembelian)}</td>
                  <td style="text-align: right;">${row.jumlahBeratBahanKg} kg</td>
                  <td style="text-align: center;"><strong>${row.hasilCuttingPcs} pcs</strong> (${row.hasilCuttingKg} kg)</td>
                  <td style="text-align: right; color: #e11d48; font-weight: 600;">${row.sisaBahanBuanganKg} kg</td>
                  <td style="text-align: right;">${row.selisihBeratKg === 0 ? '<span style="color:#059669; font-weight:bold;">0.00 kg (Pas)</span>' : `${row.selisihBeratKg} kg`}</td>
                </tr>
              `
                    )
                    .join('')
            }
          </tbody>
        </table>
      `;
    } else if (reportType === 'laporanPenjualan') {
      if (!penjualanData) {
        showToast('Tidak ada data Laporan Penjualan untuk dicetak!', 'error');
        return;
      }
      title = 'Laporan Penjualan (Sales Report)';
      subtitle = `Periode: ${startDate} s/d ${endDate}`;
      contentHtml = `
        <table>
          <thead>
            <tr>
              <th>Kode / Nota</th>
              <th>Tanggal</th>
              <th>Sumber</th>
              <th>Pelanggan</th>
              <th>Detail Item</th>
              <th style="text-align: center;">Jumlah</th>
              <th style="text-align: right;">Total Omzet</th>
              <th style="text-align: right;">DP / Terbayar</th>
              <th style="text-align: right;">Sisa Piutang</th>
              <th style="text-align: center;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${
              penjualanData.items.length === 0
                ? '<tr><td colSpan="10" style="text-align:center; color:#94a3b8; font-style:italic;">Tidak ada transaksi penjualan pada periode ini.</td></tr>'
                : penjualanData.items.map(item => `
                    <tr>
                      <td style="font-family: monospace; font-weight: bold;">${item.id}</td>
                      <td>${item.tanggal}</td>
                      <td><span style="background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-size: 8pt;">${item.sumber}</span></td>
                      <td><strong>${item.pelanggan}</strong><br/><small style="color:#64748b;">${item.kategori}</small></td>
                      <td>${item.detailItems}</td>
                      <td style="text-align: center; font-weight: bold;">${item.jumlahPcs} pcs</td>
                      <td style="text-align: right; font-weight: bold;">${formatRp(item.totalPenjualan)}</td>
                      <td style="text-align: right; color: #059669;">${formatRp(item.diskonDP)}</td>
                      <td style="text-align: right; color: #e11d48; font-weight: bold;">${item.sisaPembayaran > 0 ? formatRp(item.sisaPembayaran) : '-'}</td>
                      <td style="text-align: center; font-weight: bold;">${item.statusBayar}</td>
                    </tr>
                  `).join('')
            }
            <tr style="background: #0f172a; color: #ffffff; font-weight: bold; font-size: 10pt;">
              <td colSpan="5" style="text-align: center;">TOTAL PENJUALAN</td>
              <td style="text-align: center;">${penjualanData.totalQtyPcs} pcs</td>
              <td style="text-align: right;">${formatRp(penjualanData.totalOmzet)}</td>
              <td style="text-align: right;">${formatRp(penjualanData.totalDPDiterima)}</td>
              <td style="text-align: right;">${formatRp(penjualanData.totalPiutangSisa)}</td>
              <td></td>
            </tr>
          </tbody>
        </table>
      `;
    } else if (reportType === 'coa') {
      title = 'Master Bagan Kode Akun / Chart of Accounts (COA)';
      subtitle = 'Struktur Klasifikasi Akun Buku Besar & Posisi Laporan Keuangan';
      
      const allAkuns = [...akuns].sort((a, b) => a.kode.localeCompare(b.kode, undefined, { numeric: true }));
      const totalHeader = allAkuns.filter(a => a.headerDetail === 'Header').length;
      const totalDetail = allAkuns.filter(a => a.headerDetail !== 'Header').length;

      contentHtml = `
        <div style="margin-bottom: 14px; background: #f8fafc; padding: 10px; border: 1px solid #e2e8f0; border-radius: 6px;">
          <span style="font-size: 9pt; color: #334155;">
            Total Terdaftar: <strong>${allAkuns.length} Akun</strong> | 
            Akun Induk (Header): <strong>${totalHeader}</strong> | 
            Akun Detail (Transaksi): <strong>${totalDetail}</strong>
          </span>
        </div>
        <table>
          <thead>
            <tr>
              <th style="width: 110px;">Kode Akun</th>
              <th>Nama Akun Jurnal</th>
              <th style="width: 80px; text-align: center;">Tipe</th>
              <th style="width: 100px; text-align: center;">Kategori</th>
              <th style="width: 100px; text-align: center;">Pos Laporan</th>
              <th style="width: 100px; text-align: center;">Saldo Normal</th>
              <th style="width: 80px; text-align: center;">Induk</th>
            </tr>
          </thead>
          <tbody>
            ${allAkuns.map(item => {
              const isHeader = item.headerDetail === 'Header';
              const level = item.level || (item.parentKode ? 3 : (item.kode.endsWith('000') ? 1 : (item.kode.endsWith('00') ? 2 : 3)));
              const indentPx = (level - 1) * 14;
              return `
                <tr style="${isHeader ? 'background: #f1f5f9; font-weight: bold;' : ''}">
                  <td style="font-family: monospace; font-weight: bold; padding-left: ${indentPx + 8}px;">
                    ${level > 1 ? '<span style="color: #94a3b8; font-weight: normal; margin-right: 4px;">└─</span>' : ''}${item.kode}
                  </td>
                  <td style="${isHeader ? 'font-weight: bold; color: #0f172a;' : 'color: #334155;'}">
                    ${item.nama}
                  </td>
                  <td style="text-align: center;">
                    <span style="font-size: 8pt; padding: 2px 6px; border-radius: 4px; ${isHeader ? 'background: #e2e8f0; color: #334155; font-weight: bold;' : 'background: #dcfce7; color: #166534;'}">
                      ${isHeader ? 'Induk' : 'Detail'}
                    </span>
                  </td>
                  <td style="text-align: center;">${item.kategori}</td>
                  <td style="text-align: center; color: #475569;">${item.posLaporan || (['Aset', 'Kewajiban', 'Ekuitas'].includes(item.kategori) ? 'Neraca' : 'Laba Rugi')}</td>
                  <td style="text-align: center; font-weight: bold;">${item.saldoNormal || (['Aset', 'Beban'].includes(item.kategori) ? 'Debit' : 'Kredit')}</td>
                  <td style="text-align: center; font-family: monospace; font-size: 8.5pt; color: #64748b;">${item.parentKode || '-'}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
        <div style="margin-top: 14px; padding: 8px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; font-size: 8pt; color: #475569;">
          <strong>Ketentuan Bagan Akun:</strong> Akun Induk (Header) hanya difungsikan untuk agregasi & ringkasan sub-total kelompok laporan. Semua transaksi jurnal umum wajib menggunakan Akun Detail.
        </div>
      `;
    }

    const company = getCompanyProfile();

    const isLandscape = reportType === 'trialBalance' || reportType === 'laporanPenjualan' || reportType === 'laporanTransaksiHarian';
    const printWindow = window.open('', '_blank', isLandscape ? 'width=1150,height=800' : 'width=950,height=750');
    if (!printWindow) {
      showToast('Gagal membuka jendela cetak. Silakan izinkan popup di browser Anda!', 'error');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title} - ${company.namaPerusahaan || 'ATRA KONVEKSI & TAILOR'}</title>
          <style>
            @page { size: ${isLandscape ? 'A4 landscape' : 'A4 portrait'}; margin: ${isLandscape ? '10mm' : '12mm'}; }
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 10pt; color: #0f172a; margin: 0; padding: 20px; }
            .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 16px; }
            .header h1 { margin: 0; font-size: 20pt; font-weight: 900; color: #0f172a; letter-spacing: 0.5px; text-transform: uppercase; }
            .header h2 { margin: 4px 0 0 0; font-size: 13pt; font-weight: 700; color: #2563eb; text-transform: uppercase; }
            .header p { margin: 4px 0 0 0; font-size: 9pt; color: #64748b; }
            .meta { margin-bottom: 16px; font-size: 9.5pt; background: #f8fafc; padding: 10px 14px; border-radius: 6px; border: 1px solid #e2e8f0; display: flex; justify-content: space-between; }
            table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 9.5pt; }
            th { background-color: #f1f5f9; color: #1e293b; font-weight: 700; text-align: left; padding: 8px 10px; border: 1px solid #cbd5e1; text-transform: uppercase; font-size: 8.5pt; }
            td { padding: 8px 10px; border: 1px solid #e2e8f0; vertical-align: middle; }
            tr:nth-child(even) { background-color: #f8fafc; }
            .footer { margin-top: 40px; display: flex; justify-content: space-between; page-break-inside: avoid; }
            .signature-box { text-align: center; width: 220px; }
            .signature-space { height: 60px; }
            @media print {
              body { padding: 0; }
              .no-print { display: none; }
              table { page-break-inside: auto; }
              tr { page-break-inside: avoid; page-break-after: auto; }
              thead { display: table-header-group; }
              tfoot { display: table-footer-group; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            ${company.logoUrl ? `<img src="${company.logoUrl}" style="max-height: 55px; max-width: 180px; margin-bottom: 6px; object-fit: contain;" />` : ''}
            <h1>${company.namaPerusahaan || 'ATRA KONVEKSI & TAILOR'}</h1>
            <h2>${title}</h2>
            <p>${company.alamat ? company.alamat + ' | ' : ''}Telp/WA: ${company.noTelepon || '-'}</p>
          </div>
          <div class="meta">
            <div><strong>Subjek/Periode:</strong> ${subtitle}</div>
            <div><strong>Tanggal Cetak:</strong> ${currentDateStr}</div>
          </div>
          ${contentHtml}
          <div class="footer">
            <div class="signature-box">
              <p style="margin-bottom:0; font-weight:bold; color:#475569;">Dibuat Oleh,</p>
              <div class="signature-space"></div>
              <p style="border-top: 1px solid #000; font-weight: bold; margin-top:0; padding-top:4px;">Staff Keuangan / Akuntansi</p>
            </div>
            <div class="signature-box">
              <p style="margin-bottom:0; font-weight:bold; color:#475569;">Mengetahui & Disetujui,</p>
              <div class="signature-space"></div>
              <p style="border-top: 1px solid #000; font-weight: bold; margin-top:0; padding-top:4px;">Administrator / Owner</p>
            </div>
          </div>
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 250);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleExportExcelLabaRugi = () => {
    if (!labaRugiData) {
      showToast('Tidak ada data Laba Rugi untuk diexport!', 'error');
      return;
    }

    const company = getCompanyProfile();
    const wsData: any[][] = [];

    // Header company & report title
    wsData.push([company.namaPerusahaan.toUpperCase()]);
    if (company.alamat) wsData.push([company.alamat]);
    if (company.noTelepon) wsData.push([`Telp/WA: ${company.noTelepon}`]);
    wsData.push([]);
    wsData.push(['LAPORAN LABA RUGI']);
    wsData.push([`Periode: ${startDate} s/d ${endDate}`]);
    wsData.push([]);

    // Table Header
    wsData.push(['Kode Akun', 'Nama Akun / Uraian', 'Kategori', 'Tipe', 'Jumlah (Rp)']);

    // PENDAPATAN
    wsData.push(['', 'PENDAPATAN', 'Pendapatan', 'Header', '']);
    if (labaRugiData.pendapatan.length === 0) {
      wsData.push(['-', 'Tidak ada transaksi pendapatan', 'Pendapatan', 'Detail', 0]);
    } else {
      labaRugiData.pendapatan.forEach(item => {
        wsData.push([
          item.kode !== '-' ? item.kode : '',
          item.headerDetail === 'Header' ? item.nama.toUpperCase() : `   ${item.nama}`,
          item.kategori,
          item.headerDetail || 'Detail',
          item.total
        ]);
      });
    }
    wsData.push(['', 'TOTAL PENDAPATAN', 'Pendapatan', 'Summary', labaRugiData.totalPendapatan]);
    wsData.push([]);

    // BEBAN OPERASIONAL & HPP
    wsData.push(['', 'BEBAN OPERASIONAL & HPP', 'Beban', 'Header', '']);
    if (labaRugiData.beban.length === 0) {
      wsData.push(['-', 'Tidak ada transaksi beban', 'Beban', 'Detail', 0]);
    } else {
      labaRugiData.beban.forEach(item => {
        wsData.push([
          item.kode !== '-' ? item.kode : '',
          item.headerDetail === 'Header' ? item.nama.toUpperCase() : `   ${item.nama}`,
          item.kategori,
          item.headerDetail || 'Detail',
          item.total
        ]);
      });
    }
    wsData.push(['', 'TOTAL BEBAN OPERASIONAL & HPP', 'Beban', 'Summary', labaRugiData.totalBeban]);
    wsData.push([]);

    // LABA / RUGI BERSIH
    const statusLaba = labaRugiData.labaBersih >= 0 ? 'LABA BERSIH' : 'RUGI BERSIH';
    wsData.push(['', statusLaba, '', 'Net Result', labaRugiData.labaBersih]);

    const ws = XLSX.utils.aoa_to_sheet(wsData);

    ws['!cols'] = [
      { wch: 14 }, // Kode
      { wch: 45 }, // Nama
      { wch: 16 }, // Kategori
      { wch: 12 }, // Tipe
      { wch: 22 }  // Jumlah
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Laba Rugi');

    const filename = `Laporan_Laba_Rugi_${startDate}_sd_${endDate}.xlsx`;
    XLSX.writeFile(wb, filename);
    showToast(`Laporan Laba Rugi berhasil diexport ke Excel (${filename})`, 'success');
  };

  const handleExportExcelNeraca = () => {
    if (!neracaData) {
      showToast('Tidak ada data Neraca untuk diexport!', 'error');
      return;
    }

    const company = getCompanyProfile();
    const wsData: any[][] = [];

    // Header company & report title
    wsData.push([company.namaPerusahaan.toUpperCase()]);
    if (company.alamat) wsData.push([company.alamat]);
    if (company.noTelepon) wsData.push([`Telp/WA: ${company.noTelepon}`]);
    wsData.push([]);
    wsData.push(['LAPORAN NERACA (BALANCE SHEET)']);
    wsData.push([`Per Tanggal: ${endDate}`]);
    wsData.push([]);

    // Table Header
    wsData.push(['Kode Akun', 'Nama Akun / Komponen', 'Klasifikasi', 'Tipe', 'Saldo (Rp)']);

    // 1. AKTIVA (ASET)
    wsData.push(['', 'AKTIVA (ASET)', 'Aset', 'Header', '']);
    if (neracaData.aset.length === 0) {
      wsData.push(['-', 'Tidak ada aset', 'Aset', 'Detail', 0]);
    } else {
      neracaData.aset.forEach(item => {
        wsData.push([
          item.kode !== '-' ? item.kode : '',
          item.headerDetail === 'Header' ? item.nama.toUpperCase() : `   ${item.nama}`,
          'Aktiva (Aset)',
          item.headerDetail || 'Detail',
          item.total
        ]);
      });
    }
    wsData.push(['', 'TOTAL AKTIVA (ASET)', 'Aset', 'Summary', neracaData.totalAset]);
    wsData.push([]);

    // 2. PASIVA - KEWAJIBAN (HUTANG)
    wsData.push(['', 'PASIVA - KEWAJIBAN / HUTANG', 'Kewajiban', 'Header', '']);
    if (neracaData.kewajiban.length === 0) {
      wsData.push(['-', 'Tidak ada kewajiban/hutang', 'Kewajiban', 'Detail', 0]);
    } else {
      neracaData.kewajiban.forEach(item => {
        wsData.push([
          item.kode !== '-' ? item.kode : '',
          item.headerDetail === 'Header' ? item.nama.toUpperCase() : `   ${item.nama}`,
          'Kewajiban',
          item.headerDetail || 'Detail',
          item.total
        ]);
      });
    }
    wsData.push(['', 'TOTAL KEWAJIBAN / HUTANG', 'Kewajiban', 'Summary', neracaData.totalKewajiban]);
    wsData.push([]);

    // 3. PASIVA - EKUITAS (MODAL)
    wsData.push(['', 'PASIVA - EKUITAS / MODAL', 'Ekuitas', 'Header', '']);
    if (neracaData.ekuitas.length === 0) {
      wsData.push(['-', 'Tidak ada ekuitas', 'Ekuitas', 'Detail', 0]);
    } else {
      neracaData.ekuitas.forEach(item => {
        wsData.push([
          item.kode !== '-' ? item.kode : '',
          item.headerDetail === 'Header' ? item.nama.toUpperCase() : `   ${item.nama}`,
          'Ekuitas',
          item.headerDetail || 'Detail',
          item.total
        ]);
      });
    }
    wsData.push(['', 'TOTAL EKUITAS / MODAL', 'Ekuitas', 'Summary', neracaData.totalEkuitas]);
    wsData.push([]);

    // 4. TOTAL PASIVA
    wsData.push(['', 'TOTAL PASIVA (KEWAJIBAN + EKUITAS)', 'Pasiva', 'Summary', neracaData.totalPasiva]);
    
    // Balance Status
    const isBalanced = Math.abs(neracaData.totalAset - neracaData.totalPasiva) < 0.01;
    wsData.push([
      '',
      isBalanced ? 'STATUS: BALANCE (Aktiva = Pasiva)' : `STATUS: UNBALANCED (Selisih: Rp ${Math.abs(neracaData.totalAset - neracaData.totalPasiva).toLocaleString('id-ID')})`,
      '',
      'Check',
      neracaData.totalAset - neracaData.totalPasiva
    ]);

    const ws = XLSX.utils.aoa_to_sheet(wsData);

    ws['!cols'] = [
      { wch: 14 }, // Kode
      { wch: 45 }, // Nama
      { wch: 20 }, // Klasifikasi
      { wch: 12 }, // Tipe
      { wch: 22 }  // Saldo
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Neraca');

    const filename = `Laporan_Neraca_Per_${endDate}.xlsx`;
    XLSX.writeFile(wb, filename);
    showToast(`Laporan Neraca berhasil diexport ke Excel (${filename})`, 'success');
  };

  const handleExportExcelTrialBalance = () => {
    if (!trialBalanceData || trialBalanceData.items.length === 0) {
      showToast('Tidak ada data Neraca Saldo untuk diexport!', 'error');
      return;
    }

    const company = getCompanyProfile();
    const wsData: any[][] = [];

    // Header company & report title
    wsData.push([company.namaPerusahaan.toUpperCase()]);
    if (company.alamat) wsData.push([company.alamat]);
    if (company.noTelepon) wsData.push([`Telp/WA: ${company.noTelepon}`]);
    wsData.push([]);
    wsData.push(['LAPORAN NERACA SALDO (TRIAL BALANCE)']);
    wsData.push([`Periode: ${startDate} s/d ${endDate}`]);
    const isBalanced = Math.abs(trialBalanceData.totalSaldoAkhirDebet - trialBalanceData.totalSaldoAkhirKredit) < 0.01;
    wsData.push([isBalanced ? 'Status: BALANCED (Debet = Kredit)' : `Status: UNBALANCED (Selisih: Rp ${Math.abs(trialBalanceData.totalSaldoAkhirDebet - trialBalanceData.totalSaldoAkhirKredit).toLocaleString('id-ID')})`]);
    wsData.push([]);

    // Multi-row header in Excel:
    // Row 1
    wsData.push([
      'Kode Akun',
      'Nama Akun',
      'Kategori',
      'Tipe',
      'Saldo Awal',
      '',
      'Mutasi Periode',
      '',
      'Saldo Akhir',
      ''
    ]);
    // Row 2
    wsData.push([
      '',
      '',
      '',
      '',
      'Debet (Rp)',
      'Kredit (Rp)',
      'Debet (Rp)',
      'Kredit (Rp)',
      'Debet (Rp)',
      'Kredit (Rp)'
    ]);

    // Data rows
    trialBalanceData.items.forEach(item => {
      const isHeader = item.headerDetail === 'Header';
      wsData.push([
        item.kode,
        isHeader ? item.nama.toUpperCase() : `   ${item.nama}`,
        item.kategori,
        item.headerDetail || 'Detail',
        item.saldoAwalDebet || 0,
        item.saldoAwalKredit || 0,
        item.mutasiDebet || 0,
        item.mutasiKredit || 0,
        item.saldoAkhirDebet || 0,
        item.saldoAkhirKredit || 0
      ]);
    });

    // Summary Total
    wsData.push([
      'TOTAL',
      'TOTAL KESELURUHAN',
      '',
      'Summary',
      trialBalanceData.totalSaldoAwalDebet,
      trialBalanceData.totalSaldoAwalKredit,
      trialBalanceData.totalMutasiDebet,
      trialBalanceData.totalMutasiKredit,
      trialBalanceData.totalSaldoAkhirDebet,
      trialBalanceData.totalSaldoAkhirKredit
    ]);

    const ws = XLSX.utils.aoa_to_sheet(wsData);

    const headerRowIdx = wsData.findIndex(row => row[0] === 'Kode Akun');
    if (headerRowIdx !== -1) {
      ws['!merges'] = [
        { s: { r: headerRowIdx, c: 0 }, e: { r: headerRowIdx + 1, c: 0 } },
        { s: { r: headerRowIdx, c: 1 }, e: { r: headerRowIdx + 1, c: 1 } },
        { s: { r: headerRowIdx, c: 2 }, e: { r: headerRowIdx + 1, c: 2 } },
        { s: { r: headerRowIdx, c: 3 }, e: { r: headerRowIdx + 1, c: 3 } },
        { s: { r: headerRowIdx, c: 4 }, e: { r: headerRowIdx + 1, c: 5 } },
        { s: { r: headerRowIdx, c: 6 }, e: { r: headerRowIdx + 1, c: 7 } },
        { s: { r: headerRowIdx, c: 8 }, e: { r: headerRowIdx + 1, c: 9 } }
      ];
    }

    ws['!cols'] = [
      { wch: 14 }, // Kode
      { wch: 40 }, // Nama
      { wch: 15 }, // Kategori
      { wch: 10 }, // Tipe
      { wch: 18 }, // Saldo Awal D
      { wch: 18 }, // Saldo Awal K
      { wch: 18 }, // Mutasi D
      { wch: 18 }, // Mutasi K
      { wch: 20 }, // Saldo Akhir D
      { wch: 20 }  // Saldo Akhir K
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Trial Balance');

    const filename = `Laporan_Trial_Balance_${startDate}_sd_${endDate}.xlsx`;
    XLSX.writeFile(wb, filename);
    showToast(`Laporan Neraca Saldo berhasil diexport ke Excel (${filename})`, 'success');
  };

  const handleExportExcelBukuBesar = () => {
    if (!bukuBesarData) {
      showToast('Tidak ada data Buku Besar untuk diexport!', 'error');
      return;
    }

    const company = getCompanyProfile();
    const acc = akuns.find(a => a.kode === selectedAkun);
    const accountName = acc ? `${acc.kode} - ${acc.nama}` : selectedAkun;
    const categoryName = acc?.kategori || '';

    // Build worksheet data
    const wsData: any[][] = [];

    // Header company & report title
    wsData.push([company.namaPerusahaan.toUpperCase()]);
    if (company.alamat) wsData.push([company.alamat]);
    if (company.noTelepon) wsData.push([`Telp: ${company.noTelepon}`]);
    wsData.push([]);
    wsData.push(['LAPORAN MUTASI BUKU BESAR']);
    wsData.push([`Akun: ${accountName}${categoryName ? ` (${categoryName})` : ''}`]);
    wsData.push([`Periode: ${startDate} s/d ${endDate}`]);
    wsData.push([]);

    // Table Header
    wsData.push(['No', 'Tanggal', 'ID Jurnal / Ref', 'Keterangan Transaksi', 'Debit (Rp)', 'Kredit (Rp)', 'Saldo Berjalan (Rp)']);

    // Saldo Awal
    wsData.push(['-', '-', '-', 'Saldo Awal Periode', 0, 0, bukuBesarData.saldoAwal || 0]);

    // Rows
    let totalDebit = 0;
    let totalKredit = 0;

    if (bukuBesarData.detail && bukuBesarData.detail.length > 0) {
      bukuBesarData.detail.forEach((d, idx) => {
        const debitVal = d.debit || 0;
        const kreditVal = d.kredit || 0;
        totalDebit += debitVal;
        totalKredit += kreditVal;

        wsData.push([
          idx + 1,
          d.tanggal || '',
          d.idJurnal || d.referensi || '-',
          d.keterangan || '',
          debitVal,
          kreditVal,
          d.saldo || 0
        ]);
      });
    }

    // Total Summary Row
    wsData.push([
      'TOTAL MUTASI',
      '',
      '',
      '',
      totalDebit,
      totalKredit,
      bukuBesarData.saldoAkhir || 0
    ]);

    // Create Worksheet & Workbook
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Column widths
    ws['!cols'] = [
      { wch: 6 },  // No
      { wch: 14 }, // Tanggal
      { wch: 22 }, // ID Jurnal / Ref
      { wch: 45 }, // Keterangan
      { wch: 18 }, // Debit
      { wch: 18 }, // Kredit
      { wch: 22 }  // Saldo
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Buku Besar');

    // Filename
    const sanitizedAkun = (selectedAkun || 'Akun').replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `Laporan_Buku_Besar_${sanitizedAkun}_${startDate}_sd_${endDate}.xlsx`;

    XLSX.writeFile(wb, filename);
    showToast(`Laporan Buku Besar berhasil diexport ke Excel (${filename})`, 'success');
  };

  const handleExportExcelTransaksiHarian = () => {
    if (!transaksiHarianData || transaksiHarianData.items.length === 0) {
      showToast('Tidak ada data Transaksi Harian untuk diexport!', 'error');
      return;
    }

    const company = getCompanyProfile();
    const wb = XLSX.utils.book_new();

    // Filter items according to search keyword if active
    const filteredItems = transaksiHarianData.items.filter(item => {
      if (!searchTxKeyword.trim()) return true;
      const q = searchTxKeyword.toLowerCase();
      return (
        item.referensi.toLowerCase().includes(q) ||
        item.deskripsi.toLowerCase().includes(q) ||
        item.entitas.toLowerCase().includes(q) ||
        (item.qtyOrDetail && item.qtyOrDetail.toLowerCase().includes(q))
      );
    });

    // 1. Sheet 1: Transaksi Harian (Ringkasan & Audit Trail)
    const wsData: any[][] = [];

    // Header company & report title
    wsData.push([company.namaPerusahaan.toUpperCase()]);
    if (company.alamat) wsData.push([company.alamat]);
    if (company.noTelepon) wsData.push([`Telp/WA: ${company.noTelepon}`]);
    wsData.push([]);
    wsData.push(['LAPORAN TRANSAKSI HARIAN & AUDIT TRAIL AKUNTANSI']);
    wsData.push([`Periode: ${startDate} s/d ${endDate} | Modul: ${filterModul}`]);
    wsData.push([`Tanggal Export: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`]);
    wsData.push([]);

    // KPI Summary
    wsData.push(['RINGKASAN AKTIVITAS PERIODE INI:']);
    wsData.push(['Total Transaksi', `${transaksiHarianData.summary.totalTransaksi} Transaksi`]);
    wsData.push(['Total Pengadaan Bahan (Rp)', transaksiHarianData.summary.totalPengadaanNominal]);
    wsData.push(['Total Hasil Cutting (Pcs)', transaksiHarianData.summary.totalCuttingPcs]);
    wsData.push(['Total Estimasi Cutting (Rp)', transaksiHarianData.summary.totalCuttingNominal]);
    wsData.push(['Total Order Penjualan (Pcs)', transaksiHarianData.summary.totalOrderPcs]);
    wsData.push(['Total Omzet Order (Rp)', transaksiHarianData.summary.totalOrderNominal]);
    wsData.push(['Total Biaya Produksi (Rp)', transaksiHarianData.summary.totalBiayaProduksiNominal]);
    wsData.push(['Total Mutasi Jurnal D/K (Rp)', transaksiHarianData.summary.totalJurnalDebit]);
    wsData.push([]);

    // Table Header
    wsData.push([
      'No',
      'Tanggal',
      'Modul',
      'Kategori',
      'No Referensi',
      'Keterangan / Transaksi',
      'Detail / Qty',
      'Pihak Terkait / Entitas',
      'Nominal Transaksi (Rp)',
      'Status',
      'Integrasi Jurnal Akuntansi (Double-Entry D/K)'
    ]);

    let totalNominal = 0;
    filteredItems.forEach((row, idx) => {
      totalNominal += row.nominal || 0;

      const jurnalStr = row.jurnals && row.jurnals.length > 0
        ? row.jurnals.map(j => `[${j.debit > 0 ? 'D' : 'K'}] ${j.kodeAkun} ${j.namaAkun}: Rp ${(j.debit > 0 ? j.debit : j.kredit).toLocaleString('id-ID')}`).join(' | ')
        : 'Otomatisasi Sistem';

      wsData.push([
        idx + 1,
        row.tanggal,
        row.modul,
        row.kategoriLabel,
        row.referensi,
        row.deskripsi,
        row.qtyOrDetail || '-',
        row.entitas || '-',
        row.nominal || 0,
        row.status || 'SELESAI',
        jurnalStr
      ]);
    });

    // Total Row
    wsData.push([
      'TOTAL NOMINAL',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      totalNominal,
      '',
      `${filteredItems.length} Transaksi Terdata`
    ]);

    const wsTransaksi = XLSX.utils.aoa_to_sheet(wsData);

    // Set Column widths
    wsTransaksi['!cols'] = [
      { wch: 6 },  // No
      { wch: 14 }, // Tanggal
      { wch: 16 }, // Modul
      { wch: 22 }, // Kategori
      { wch: 22 }, // No Ref
      { wch: 38 }, // Keterangan
      { wch: 26 }, // Detail/Qty
      { wch: 25 }, // Pihak Terkait
      { wch: 20 }, // Nominal
      { wch: 14 }, // Status
      { wch: 60 }  // Jurnal
    ];

    XLSX.utils.book_append_sheet(wb, wsTransaksi, 'Transaksi Harian');

    // 2. Sheet 2: Rincian Jurnal Akuntansi (Double-Entry Breakdown)
    const wsJurnalData: any[][] = [];
    wsJurnalData.push([company.namaPerusahaan.toUpperCase()]);
    wsJurnalData.push(['RINCIAN JURNAL AKUNTANSI (AUDIT TRAIL DOUBLE-ENTRY)']);
    wsJurnalData.push([`Periode: ${startDate} s/d ${endDate} | Filter Modul: ${filterModul}`]);
    wsJurnalData.push([]);
    wsJurnalData.push([
      'No',
      'Tanggal',
      'No Referensi',
      'Modul / Kategori',
      'Keterangan Transaksi',
      'Kode Akun',
      'Nama Akun',
      'Posisi',
      'Debit (Rp)',
      'Kredit (Rp)'
    ]);

    let jIndex = 1;
    let totalDebitJurnal = 0;
    let totalKreditJurnal = 0;

    filteredItems.forEach(row => {
      if (row.jurnals && row.jurnals.length > 0) {
        row.jurnals.forEach(j => {
          const deb = j.debit || 0;
          const kre = j.kredit || 0;
          totalDebitJurnal += deb;
          totalKreditJurnal += kre;

          wsJurnalData.push([
            jIndex++,
            row.tanggal,
            row.referensi,
            row.kategoriLabel,
            row.deskripsi,
            j.kodeAkun,
            j.namaAkun,
            deb > 0 ? 'DEBIT' : 'KREDIT',
            deb,
            kre
          ]);
        });
      }
    });

    wsJurnalData.push([
      'TOTAL JURNAL',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      totalDebitJurnal,
      totalKreditJurnal
    ]);

    const wsJurnal = XLSX.utils.aoa_to_sheet(wsJurnalData);
    wsJurnal['!cols'] = [
      { wch: 6 },  // No
      { wch: 14 }, // Tanggal
      { wch: 22 }, // No Ref
      { wch: 20 }, // Modul / Kategori
      { wch: 38 }, // Keterangan
      { wch: 14 }, // Kode Akun
      { wch: 30 }, // Nama Akun
      { wch: 12 }, // Posisi
      { wch: 18 }, // Debit
      { wch: 18 }  // Kredit
    ];

    XLSX.utils.book_append_sheet(wb, wsJurnal, 'Rincian Jurnal Akuntansi');

    // Filename & Save
    const sanitizedModul = (filterModul || 'Semua').replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `Laporan_Transaksi_Harian_${sanitizedModul}_${startDate}_sd_${endDate}.xlsx`;

    XLSX.writeFile(wb, filename);
    showToast(`Laporan Transaksi Harian berhasil diexport ke Excel (${filename})`, 'success');
  };

  const renderUIAccountRows = (items: Array<{ kode: string; nama: string; total: number; headerDetail?: string; level?: number }>) => {
    return items.map((item, idx) => {
      if (item.headerDetail === 'Header') {
        return (
          <div
            key={idx}
            className="flex justify-between items-center bg-slate-100/90 text-slate-800 font-bold text-xs uppercase px-3 py-2 rounded-lg mt-3 mb-1 border border-slate-200"
          >
            <span className="flex items-center gap-1.5">
              <span className="bg-slate-700 text-white px-1.5 py-0.5 rounded text-[10px] font-mono">{item.kode}</span>
              <span>{item.nama}</span>
            </span>
            <span className="font-extrabold text-slate-900">{formatRp(item.total)}</span>
          </div>
        );
      }
      return (
        <div
          key={idx}
          className="flex justify-between text-sm py-1.5 pl-6 pr-2 border-b border-slate-100 hover:bg-slate-50 transition"
        >
          <span className="text-slate-700">
            {item.kode !== '-' && <span className="text-xs font-mono text-slate-400 mr-2">{item.kode}</span>}
            {item.nama}
          </span>
          <span className="font-semibold text-slate-900">{formatRp(item.total)}</span>
        </div>
      );
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Tabs */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            {mode === 'produksi' ? 'Laporan Produksi, Stok & Order' : 'Laporan Keuangan & Akuntansi'}
          </h2>
          <div className="flex bg-slate-100 p-1 rounded-xl flex-wrap gap-1">
            {mode === 'keuangan' ? (
              <>
                <button
                  onClick={() => setActiveTab('neraca')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                    activeTab === 'neraca'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  Neraca (Posisi Keuangan)
                </button>
                <button
                  onClick={() => setActiveTab('labaRugi')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                    activeTab === 'labaRugi'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  Laba Rugi
                </button>
                <button
                  onClick={() => setActiveTab('trialBalance')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1 ${
                    activeTab === 'trialBalance'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5" /> Trial Balance
                </button>
                <button
                  onClick={() => setActiveTab('bukuBesar')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                    activeTab === 'bukuBesar'
                      ? 'bg-slate-800 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  Buku Besar
                </button>
                <button
                  onClick={() => setActiveTab('laporanTransaksiHarian')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1 ${
                    activeTab === 'laporanTransaksiHarian'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" /> Transaksi Harian
                </button>
                <button
                  onClick={() => setActiveTab('coa')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1 ${
                    activeTab === 'coa'
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" /> Master COA
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setActiveTab('laporanTransaksiHarian')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1 ${
                    activeTab === 'laporanTransaksiHarian'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" /> Transaksi Harian
                </button>
                <button
                  onClick={() => setActiveTab('laporanStok')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1 ${
                    activeTab === 'laporanStok'
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <Boxes className="w-3.5 h-3.5" /> Stok Bahan (Belum Cutting)
                </button>
                <button
                  onClick={() => setActiveTab('laporanStokSetengahJadi')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1 ${
                    activeTab === 'laporanStokSetengahJadi'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <Scissors className="w-3.5 h-3.5" /> Stok Setengah Jadi
                </button>
                <button
                  onClick={() => setActiveTab('laporanPengadaan')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1 ${
                    activeTab === 'laporanPengadaan'
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" /> Laporan Pengadaan
                </button>
                <button
                  onClick={() => setActiveTab('laporanPenjualan')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition flex items-center gap-1 ${
                    activeTab === 'laporanPenjualan'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Laporan Penjualan
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Filter Box */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4 pb-4 border-b border-slate-100">
          {activeTab === 'neraca' ? (
            <div className="col-span-1 md:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                <span className="font-bold text-slate-700">Periode Neraca (s.d. Tanggal / As of Date)</span>
              </label>
              <input
                type="date"
                value={endDate}
                onChange={e => {
                  setEndDate(e.target.value);
                  setStartDate(e.target.value);
                }}
                className="w-full px-3 py-2 border rounded-xl text-sm border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-800 bg-white"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Menampilkan akumulasi posisi keuangan per tanggal <strong>{new Date(endDate + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</strong>. Transaksi setelah tanggal ini disembunyikan.
              </p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Tanggal Mulai
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-sm border-slate-300 focus:ring-2 focus:ring-slate-800 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Tanggal Selesai
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-sm border-slate-300 focus:ring-2 focus:ring-slate-800 outline-none"
                />
              </div>
            </>
          )}

          {activeTab === 'bukuBesar' && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Pilih Akun</label>
              <select
                value={selectedAkun}
                onChange={e => setSelectedAkun(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl text-sm border-slate-300 focus:ring-2 focus:ring-slate-800 outline-none"
              >
                {akuns.filter(a => a.headerDetail !== 'Header').map(a => (
                  <option key={a.kode} value={a.kode}>
                    {a.kode} - {a.nama}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-end">
            <button
              onClick={handleFetchReport}
              disabled={isLoading}
              className="w-full bg-slate-800 hover:bg-slate-900 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition shadow-sm flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              <span>Tampilkan Laporan</span>
            </button>
          </div>
        </div>

        {/* Display options for financial reports */}
        {(activeTab === 'labaRugi' || activeTab === 'neraca' || activeTab === 'trialBalance') && (
          <div className="flex items-center gap-3 pt-1 mb-4 text-xs">
            <label className="flex items-center gap-2 cursor-pointer select-none bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl hover:bg-slate-100 transition text-slate-700 font-semibold">
              <input
                type="checkbox"
                checked={showZeroBalance}
                onChange={e => setShowZeroBalance(e.target.checked)}
                className="w-4 h-4 text-slate-800 rounded border-slate-300 focus:ring-slate-700 cursor-pointer"
              />
              {showZeroBalance ? <Eye className="w-4 h-4 text-emerald-600" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
              <span>Tampilkan Akun Saldo Rp 0 (Kosong)</span>
            </label>
          </div>
        )}

        {/* View 1: LABA RUGI */}
        {activeTab === 'labaRugi' && (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                Laporan Laba Rugi
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportExcelLabaRugi}
                  disabled={!labaRugiData}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                  title="Export Laporan Laba Rugi ke Excel (.xlsx)"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
                  <span>Export Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePrint('labaRugi')}
                  className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                  title="Cetak atau Simpan sebagai PDF"
                >
                  <Printer className="w-4 h-4 text-emerald-400" />
                  <span>Cetak / Download PDF</span>
                </button>
              </div>
            </div>

            {labaRugiData ? (
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-slate-700 mb-2 border-b pb-1 text-sm uppercase">
                    Pendapatan
                  </h4>
                  <div className="space-y-0.5">
                    {labaRugiData.pendapatan.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">
                        Tidak ada transaksi pendapatan pada periode ini.
                      </p>
                    ) : (
                      renderUIAccountRows(labaRugiData.pendapatan)
                    )}
                  </div>
                  <div className="flex justify-between font-bold text-slate-900 bg-slate-100 p-2.5 rounded-xl border mt-3 text-sm">
                    <span>Total Pendapatan</span>
                    <span>{formatRp(labaRugiData.totalPendapatan)}</span>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-slate-700 mb-2 border-b pb-1 text-sm uppercase">
                    Beban Operasional & HPP
                  </h4>
                  <div className="space-y-0.5">
                    {labaRugiData.beban.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">
                        Tidak ada transaksi beban pada periode ini.
                      </p>
                    ) : (
                      renderUIAccountRows(labaRugiData.beban)
                    )}
                  </div>
                  <div className="flex justify-between font-bold text-slate-900 bg-slate-100 p-2.5 rounded-xl border mt-3 text-sm">
                    <span>Total Beban Operasional & HPP</span>
                    <span>{formatRp(labaRugiData.totalBeban)}</span>
                  </div>
                </div>

                <div className="bg-slate-900 text-white p-4 rounded-xl flex justify-between items-center shadow-sm">
                  <span className="text-base font-bold">
                    Laba / (Rugi) Bersih
                  </span>
                  <span
                    className={`text-xl font-black ${
                      labaRugiData.labaBersih >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {formatRp(labaRugiData.labaBersih)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500 italic text-center py-8">
                Klik 'Tampilkan Laporan' untuk memuat Laba Rugi.
              </p>
            )}
          </div>
        )}

        {/* View 2: BUKU BESAR */}
        {activeTab === 'bukuBesar' && (
          <div>
            <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                Laporan Mutasi Buku Besar
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportExcelBukuBesar}
                  disabled={!bukuBesarData}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                  title="Export Laporan Mutasi Buku Besar ke Excel (.xlsx)"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
                  <span>Export Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePrint('bukuBesar')}
                  className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                  title="Cetak atau Simpan sebagai PDF"
                >
                  <Printer className="w-4 h-4 text-blue-400" />
                  <span>Cetak / Download PDF</span>
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-slate-600 border-collapse">
                <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-xs border-b">
                  <tr>
                    <th className="py-3 px-4">Tanggal</th>
                    <th className="py-3 px-4">ID Jurnal / Ref</th>
                    <th className="py-3 px-4">Keterangan</th>
                    <th className="py-3 px-4 text-right">Debit</th>
                    <th className="py-3 px-4 text-right">Kredit</th>
                    <th className="py-3 px-4 text-right">Saldo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bukuBesarData ? (
                    <>
                      <tr className="bg-slate-50 font-semibold">
                        <td colSpan={5} className="py-2.5 px-4 text-slate-700">
                          Saldo Awal Periode
                        </td>
                        <td className="py-2.5 px-4 text-right font-bold text-slate-900">
                          {formatRp(bukuBesarData.saldoAwal)}
                        </td>
                      </tr>
                      {bukuBesarData.detail && bukuBesarData.detail.length > 0 ? (
                        bukuBesarData.detail.map((d, i) => (
                          <tr key={i} className="hover:bg-slate-50 transition">
                            <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">{d.tanggal}</td>
                            <td className="py-2.5 px-4 font-mono text-xs font-bold text-blue-600 whitespace-nowrap">
                              <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">
                                {d.idJurnal || d.referensi || '-'}
                              </span>
                            </td>
                            <td className="py-2.5 px-4 font-medium text-slate-800">{d.keterangan}</td>
                            <td className="py-2.5 px-4 text-right text-emerald-600 font-semibold whitespace-nowrap">
                              {d.debit > 0 ? formatRp(d.debit) : '-'}
                            </td>
                            <td className="py-2.5 px-4 text-right text-rose-600 font-semibold whitespace-nowrap">
                              {d.kredit > 0 ? formatRp(d.kredit) : '-'}
                            </td>
                            <td className="py-2.5 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                              {formatRp(d.saldo)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="text-center py-4 text-slate-400 italic">
                            Tidak ada transaksi untuk akun ini pada periode yang dipilih.
                          </td>
                        </tr>
                      )}
                    </>
                  ) : (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-slate-400 italic">
                        Pilih akun dan rentang tanggal terlebih dahulu.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* View 3: NERACA */}
        {activeTab === 'neraca' && (
          <div>
            <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-indigo-600" />
                  Laporan Neraca (Balance Sheet)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Menyajikan posisi keuangan: Aset (Aktiva) berbanding Kewajiban & Ekuitas (Pasiva) per tanggal {endDate}.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAuditModalOpen(true)}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                  title="Cek penyebab selisih Neraca & perbaiki otomatis"
                >
                  <Wrench className="w-4 h-4 text-amber-200" />
                  <span>Diagnosa & Solusi</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportExcelNeraca}
                  disabled={!neracaData}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                  title="Export Laporan Neraca ke Excel (.xlsx)"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
                  <span>Export Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePrint('neraca')}
                  className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                  title="Cetak atau Simpan sebagai PDF"
                >
                  <Printer className="w-4 h-4 text-indigo-400" />
                  <span>Cetak / Download PDF</span>
                </button>
              </div>
            </div>

            {neracaData ? (
              <div className="space-y-4">
                {/* Status Balance / Unbalanced Banner */}
                {Math.abs(neracaData.totalAset - neracaData.totalPasiva) < 0.01 ? (
                  <div className="flex flex-wrap items-center justify-between bg-emerald-50/90 p-3.5 rounded-xl border border-emerald-200 gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-lg">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" /> STATUS: BALANCE (Aktiva = Pasiva)
                      </span>
                      <span className="text-emerald-700 font-medium ml-1">
                        Total Aktiva seimbang dengan Total Pasiva ({formatRp(neracaData.totalAset)}).
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAuditModalOpen(true)}
                      className="text-xs text-blue-700 hover:text-blue-900 font-semibold underline flex items-center gap-1 transition"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      <span>Audit Integritas Jurnal & Neraca</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-rose-50 p-4 rounded-xl border border-rose-300 gap-3 text-xs shadow-sm">
                    <div className="flex items-start sm:items-center gap-3">
                      <div className="p-2.5 bg-rose-100 text-rose-700 rounded-xl shrink-0">
                        <AlertTriangle className="w-5 h-5 text-rose-600" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="bg-rose-600 text-white font-black px-2.5 py-0.5 rounded-md text-[11px] tracking-wide">
                            STATUS: UNBALANCED (SELISIH)
                          </span>
                          <span className="font-mono font-black text-rose-900 text-sm">
                            Selisih: {formatRp(Math.abs(neracaData.totalAset - neracaData.totalPasiva))}
                          </span>
                        </div>
                        <p className="text-xs text-rose-700 mt-1">
                          Total Aktiva ({formatRp(neracaData.totalAset)}) tidak sama dengan Total Pasiva ({formatRp(neracaData.totalPasiva)}).
                          Penyebabnya: ada transaksi voucher jurnal yang tidak seimbang (Debet ≠ Kredit) atau mutasi transaksi yang belum terposting ke jurnal.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setIsAuditModalOpen(true)}
                        className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-3.5 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition animate-pulse"
                      >
                        <Wrench className="w-4 h-4 text-white" />
                        <span>Cek Penyebab & Seimbangkan Otomatis</span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* AKTIVA */}
                  <div className="border rounded-2xl p-5 bg-slate-50/50 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800 border-b pb-2 mb-3 text-sm tracking-wide uppercase">
                        AKTIVA (ASET)
                      </h4>
                      <div className="space-y-0.5 mb-4">
                        {neracaData.aset.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">Belum ada aset.</p>
                        ) : (
                          renderUIAccountRows(neracaData.aset)
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between font-black text-white bg-slate-900 p-3 rounded-xl text-sm">
                      <span>TOTAL AKTIVA</span>
                      <span>{formatRp(neracaData.totalAset)}</span>
                    </div>
                  </div>

                  {/* PASIVA */}
                  <div className="border rounded-2xl p-5 bg-slate-50/50 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-slate-800 border-b pb-2 mb-3 text-sm tracking-wide uppercase">
                        PASIVA (KEWAJIBAN & EKUITAS)
                      </h4>
                      <p className="text-xs font-bold text-slate-400 uppercase mb-2">Kewajiban / Hutang</p>
                      <div className="space-y-0.5 mb-4">
                        {neracaData.kewajiban.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">Tidak ada kewajiban/hutang.</p>
                        ) : (
                          renderUIAccountRows(neracaData.kewajiban)
                        )}
                      </div>

                      <p className="text-xs font-bold text-slate-400 uppercase mb-2">Ekuitas / Modal</p>
                      <div className="space-y-0.5 mb-4">
                        {neracaData.ekuitas.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">Belum ada data ekuitas.</p>
                        ) : (
                          renderUIAccountRows(neracaData.ekuitas)
                        )}
                      </div>
                    </div>

                    <div className="flex justify-between font-black text-white bg-slate-900 p-3 rounded-xl text-sm">
                      <span>TOTAL PASIVA</span>
                      <span>{formatRp(neracaData.totalPasiva)}</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Discrepancy Alert */}
                {Math.abs(neracaData.totalAset - neracaData.totalPasiva) >= 0.01 && (
                  <div className="p-3.5 bg-rose-100/90 border border-rose-300 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs text-rose-900">
                    <span className="font-semibold flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      Perhatian: Terdapat selisih neraca sebesar <strong className="font-mono font-bold text-rose-950 text-sm ml-1">{formatRp(Math.abs(neracaData.totalAset - neracaData.totalPasiva))}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsAuditModalOpen(true)}
                      className="bg-rose-700 hover:bg-rose-800 text-white font-bold px-3.5 py-1.5 rounded-lg text-xs flex items-center gap-1 transition shadow-sm"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Buka Diagnosa & Solusi Perbaikan</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-500 italic text-center py-8">
                Klik 'Tampilkan Laporan' untuk memuat Neraca.
              </p>
            )}
          </div>
        )}

        {/* View: TRIAL BALANCE (NERACA SALDO) */}
        {activeTab === 'trialBalance' && (
          <div>
            <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Scale className="w-5 h-5 text-blue-600" />
                  Laporan Neraca Saldo (Trial Balance)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Menyajikan ringkasan saldo awal, mutasi debet/kredit, dan saldo akhir untuk seluruh akun (Aset s/d Beban).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAuditModalOpen(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                  title="Buka Pusat Diagnosa Otomatis & Arahan Perbaikan Jurnal"
                >
                  <Wrench className="w-4 h-4 text-indigo-200" />
                  <span>Diagnosa & Solusi</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportExcelTrialBalance}
                  disabled={!trialBalanceData}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                  title="Export Laporan Neraca Saldo (Trial Balance) ke Excel (.xlsx)"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
                  <span>Export Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePrint('trialBalance')}
                  className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                  title="Cetak atau Simpan sebagai PDF"
                >
                  <Printer className="w-4 h-4 text-blue-400" />
                  <span>Cetak / Download PDF</span>
                </button>
              </div>
            </div>

            {trialBalanceData ? (
              <div className="space-y-4">
                {/* Status balance indicator */}
                {Math.abs(trialBalanceData.totalSaldoAkhirDebet - trialBalanceData.totalSaldoAkhirKredit) < 0.01 ? (
                  <div className="flex flex-wrap items-center justify-between bg-emerald-50/70 p-3 rounded-xl border border-emerald-200 gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-lg">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" /> STATUS: BALANCED (Debet = Kredit)
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsAuditModalOpen(true)}
                        className="text-xs text-blue-700 hover:text-blue-900 font-semibold underline flex items-center gap-1 ml-2 transition"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                        <span>Audit Integritas Data</span>
                      </button>
                    </div>
                    <div className="flex items-center gap-4 font-mono text-slate-600">
                      <span>Mutasi D: <strong className="text-slate-900">{formatRp(trialBalanceData.totalMutasiDebet)}</strong></span>
                      <span>Mutasi K: <strong className="text-slate-900">{formatRp(trialBalanceData.totalMutasiKredit)}</strong></span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-rose-50 p-3.5 rounded-xl border border-rose-200 gap-3 text-xs">
                    <div className="flex items-start sm:items-center gap-3">
                      <div className="p-2 bg-rose-100 text-rose-700 rounded-lg shrink-0">
                        <AlertTriangle className="w-5 h-5 text-rose-600" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="bg-rose-600 text-white font-bold px-2.5 py-0.5 rounded-md text-[11px]">
                            STATUS: UNBALANCED
                          </span>
                          <span className="font-mono font-bold text-rose-900 text-sm">
                            Selisih: {formatRp(Math.abs(trialBalanceData.totalSaldoAkhirDebet - trialBalanceData.totalSaldoAkhirKredit))}
                          </span>
                        </div>
                        <p className="text-[11px] text-rose-700 mt-1">
                          Terdeteksi selisih transaksi/jurnal tidak seimbang. Sistem dapat mendeteksi otomatis penyebab selisih dan memberikan arahan serta solusi perbaikan.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setIsAuditModalOpen(true)}
                        className="bg-rose-700 hover:bg-rose-800 text-white font-bold py-2 px-3.5 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                      >
                        <Wrench className="w-4 h-4 text-rose-200" />
                        <span>Cek Penyebab & Arahan Perbaikan</span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-xs text-left text-slate-700 border-collapse">
                    <thead>
                      <tr className="bg-slate-800 text-white uppercase text-[11px] font-bold">
                        <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-700">Kode</th>
                        <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-700">Nama Akun</th>
                        <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-700">Kategori</th>
                        <th colSpan={2} className="py-2.5 px-3 text-center border-r border-slate-700 bg-slate-900/50">Saldo Awal</th>
                        <th colSpan={2} className="py-2.5 px-3 text-center border-r border-slate-700 bg-slate-900/80">Mutasi Periode</th>
                        <th colSpan={2} className="py-2.5 px-3 text-center bg-slate-900">Saldo Akhir</th>
                      </tr>
                      <tr className="bg-slate-700 text-slate-200 uppercase text-[10px] font-semibold border-b border-slate-600">
                        <th className="py-1.5 px-3 text-right border-r border-slate-600">Debet</th>
                        <th className="py-1.5 px-3 text-right border-r border-slate-600">Kredit</th>
                        <th className="py-1.5 px-3 text-right border-r border-slate-600">Debet</th>
                        <th className="py-1.5 px-3 text-right border-r border-slate-600">Kredit</th>
                        <th className="py-1.5 px-3 text-right border-r border-slate-600">Debet</th>
                        <th className="py-1.5 px-3 text-right">Kredit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-sans">
                      {trialBalanceData.items.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="text-center py-8 text-slate-400 italic">
                            Tidak ada data neraca saldo untuk periode ini.
                          </td>
                        </tr>
                      ) : (
                        trialBalanceData.items.map((item, idx) => {
                          const isHeader = item.headerDetail === 'Header';
                          return (
                            <tr
                              key={idx}
                              className={
                                isHeader
                                  ? 'bg-slate-100/90 font-bold text-slate-900 border-y border-slate-200'
                                  : 'hover:bg-slate-50 transition'
                              }
                            >
                              <td className="py-2 px-3 font-mono font-semibold text-slate-800">
                                {item.kode}
                              </td>
                              <td className={`py-2 px-3 ${isHeader ? 'font-bold text-slate-900' : 'pl-6 text-slate-700'}`}>
                                {item.nama}
                              </td>
                              <td className="py-2 px-3 text-slate-500 font-mono text-[11px]">
                                {item.kategori}
                              </td>
                              {/* Saldo Awal */}
                              <td className="py-2 px-3 text-right font-mono text-slate-700">
                                {item.saldoAwalDebet > 0 ? formatRp(item.saldoAwalDebet) : '-'}
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-slate-700">
                                {item.saldoAwalKredit > 0 ? formatRp(item.saldoAwalKredit) : '-'}
                              </td>
                              {/* Mutasi */}
                              <td className="py-2 px-3 text-right font-mono text-emerald-700 font-medium">
                                {item.mutasiDebet > 0 ? formatRp(item.mutasiDebet) : '-'}
                              </td>
                              <td className="py-2 px-3 text-right font-mono text-rose-700 font-medium">
                                {item.mutasiKredit > 0 ? formatRp(item.mutasiKredit) : '-'}
                              </td>
                              {/* Saldo Akhir */}
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                                {item.saldoAkhirDebet > 0 ? formatRp(item.saldoAkhirDebet) : '-'}
                              </td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                                {item.saldoAkhirKredit > 0 ? formatRp(item.saldoAkhirKredit) : '-'}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-900 text-white font-bold text-xs">
                        <td colSpan={3} className="py-3 px-4 text-center font-bold uppercase tracking-wider">
                          TOTAL TRIAL BALANCE
                        </td>
                        <td className="py-3 px-3 text-right font-mono">
                          {formatRp(trialBalanceData.totalSaldoAwalDebet)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono">
                          {formatRp(trialBalanceData.totalSaldoAwalKredit)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-cyan-300">
                          {formatRp(trialBalanceData.totalMutasiDebet)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-amber-300">
                          {formatRp(trialBalanceData.totalMutasiKredit)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-emerald-300 font-extrabold text-sm">
                          {formatRp(trialBalanceData.totalSaldoAkhirDebet)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-emerald-300 font-extrabold text-sm">
                          {formatRp(trialBalanceData.totalSaldoAkhirKredit)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500 italic text-center py-8">
                Klik 'Tampilkan Laporan' untuk memuat Neraca Saldo (Trial Balance).
              </p>
            )}
          </div>
        )}

        {/* View: LAPORAN TRANSAKSI HARIAN & AUDIT TRAIL */}
        {activeTab === 'laporanTransaksiHarian' && (
          <div className="space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3 mb-2">
              <div>
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-amber-600" />
                  Laporan Transaksi Harian & Integrasi Akuntansi
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Audit trail menyeluruh dari pengadaan bahan baku, proses cutting, pesanan pelanggan, biaya produksi, hingga pencatatan jurnal akuntansi debit/kredit.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportExcelTransaksiHarian}
                  disabled={!transaksiHarianData}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                  title="Export Laporan Transaksi Harian ke Excel (.xlsx)"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
                  <span>Export Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePrint('laporanTransaksiHarian')}
                  disabled={!transaksiHarianData}
                  className="bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                  title="Cetak Laporan Transaksi Harian dalam Mode Landscape (PDF)"
                >
                  <Printer className="w-4 h-4 text-amber-400" />
                  <span>Cetak / PDF (Landscape)</span>
                </button>
              </div>
            </div>

            {transaksiHarianData ? (
              <div className="space-y-4">
                {/* KPI Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Transaksi</span>
                    <div className="text-lg font-extrabold text-slate-800 font-mono mt-0.5">
                      {transaksiHarianData.summary.totalTransaksi} tx
                    </div>
                  </div>
                  <div className="bg-purple-50 border border-purple-200 p-3 rounded-xl">
                    <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">📦 Pengadaan Bahan</span>
                    <div className="text-sm font-black text-purple-950 font-mono mt-0.5">
                      {formatRp(transaksiHarianData.summary.totalPengadaanNominal)}
                    </div>
                  </div>
                  <div className="bg-indigo-50 border border-indigo-200 p-3 rounded-xl">
                    <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider block">✂️ Hasil Cutting</span>
                    <div className="text-sm font-black text-indigo-950 font-mono mt-0.5">
                      {transaksiHarianData.summary.totalCuttingPcs} pcs
                    </div>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">📋 Omzet Order</span>
                    <div className="text-sm font-black text-emerald-950 font-mono mt-0.5">
                      {formatRp(transaksiHarianData.summary.totalOrderNominal)}
                    </div>
                  </div>
                  <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl">
                    <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">🛠️ Biaya Produksi</span>
                    <div className="text-sm font-black text-amber-950 font-mono mt-0.5">
                      {formatRp(transaksiHarianData.summary.totalBiayaProduksiNominal)}
                    </div>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl">
                    <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">⚖️ Total Jurnal D/K</span>
                    <div className="text-sm font-black text-blue-950 font-mono mt-0.5">
                      {formatRp(transaksiHarianData.summary.totalJurnalDebit)}
                    </div>
                  </div>
                </div>

                {/* Filter and Search Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1 mr-1">
                      <Filter className="w-3.5 h-3.5" /> Modul:
                    </span>
                    {[
                      { id: 'ALL', label: 'Semua' },
                      { id: 'PENGADAAN', label: '📦 Pengadaan' },
                      { id: 'CUTTING', label: '✂️ Cutting' },
                      { id: 'ORDER', label: '📋 Order' },
                      { id: 'BIAYA_PRODUKSI', label: '🛠️ Biaya Prod' },
                      { id: 'PEMBAYARAN', label: '💳 Kas/Bayar' },
                      { id: 'POS', label: '🛒 POS' },
                      { id: 'JURNAL_UMUM', label: '📑 Jurnal Umum' }
                    ].map(btn => (
                      <button
                        key={btn.id}
                        onClick={() => setFilterModul(btn.id)}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition ${
                          filterModul === btn.id
                            ? 'bg-slate-800 text-white shadow-sm'
                            : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative min-w-[200px]">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Cari ref, nama, atau deskripsi..."
                      value={searchTxKeyword}
                      onChange={e => setSearchTxKeyword(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-800 outline-none"
                    />
                  </div>
                </div>

                {/* Table of Daily Transactions */}
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-xs text-left text-slate-700 border-collapse">
                    <thead>
                      <tr className="bg-slate-800 text-white uppercase text-[11px] font-bold">
                        <th className="py-2.5 px-3">Tanggal</th>
                        <th className="py-2.5 px-3">Modul & No Ref</th>
                        <th className="py-2.5 px-3">Keterangan / Rincian</th>
                        <th className="py-2.5 px-3">Pihak Terkait</th>
                        <th className="py-2.5 px-3 text-right">Nominal</th>
                        <th className="py-2.5 px-3 text-center">Status</th>
                        <th className="py-2.5 px-3 text-center">Jurnal Akuntansi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {transaksiHarianData.items.filter(item => {
                        if (!searchTxKeyword.trim()) return true;
                        const q = searchTxKeyword.toLowerCase();
                        return (
                          item.referensi.toLowerCase().includes(q) ||
                          item.deskripsi.toLowerCase().includes(q) ||
                          item.entitas.toLowerCase().includes(q) ||
                          (item.qtyOrDetail && item.qtyOrDetail.toLowerCase().includes(q))
                        );
                      }).length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-8 text-slate-400 italic">
                            Tidak ada data transaksi yang sesuai dengan filter periode atau pencarian.
                          </td>
                        </tr>
                      ) : (
                        transaksiHarianData.items
                          .filter(item => {
                            if (!searchTxKeyword.trim()) return true;
                            const q = searchTxKeyword.toLowerCase();
                            return (
                              item.referensi.toLowerCase().includes(q) ||
                              item.deskripsi.toLowerCase().includes(q) ||
                              item.entitas.toLowerCase().includes(q) ||
                              (item.qtyOrDetail && item.qtyOrDetail.toLowerCase().includes(q))
                            );
                          })
                          .map((row, idx) => {
                            const isExpanded = expandedTxId === row.id;
                            const badgeColor =
                              row.modul === 'PENGADAAN'
                                ? 'bg-purple-100 text-purple-800 border-purple-200'
                                : row.modul === 'CUTTING'
                                ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
                                : row.modul === 'ORDER'
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                : row.modul === 'BIAYA_PRODUKSI'
                                ? 'bg-amber-100 text-amber-800 border-amber-200'
                                : row.modul === 'PEMBAYARAN'
                                ? 'bg-blue-100 text-blue-800 border-blue-200'
                                : row.modul === 'POS'
                                ? 'bg-cyan-100 text-cyan-800 border-cyan-200'
                                : 'bg-slate-100 text-slate-800 border-slate-200';

                            return (
                              <React.Fragment key={row.id || idx}>
                                <tr className="hover:bg-slate-50 transition">
                                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                                    {row.tanggal}
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border inline-block mb-0.5 ${badgeColor}`}>
                                      {row.kategoriLabel}
                                    </span>
                                    <div className="font-mono font-bold text-slate-800 text-[11px]">{row.referensi}</div>
                                  </td>
                                  <td className="py-2.5 px-3 max-w-[260px]">
                                    <span className="font-semibold text-slate-800 block">{row.deskripsi}</span>
                                    {row.qtyOrDetail && (
                                      <span className="text-[11px] text-slate-500 block truncate" title={row.qtyOrDetail}>
                                        {row.qtyOrDetail}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3 font-medium text-slate-700">{row.entitas}</td>
                                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                                    {formatRp(row.nominal)}
                                  </td>
                                  <td className="py-2.5 px-3 text-center">
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                                      {row.status}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-3 text-center">
                                    {row.jurnals && row.jurnals.length > 0 ? (
                                      <button
                                        onClick={() => setExpandedTxId(isExpanded ? null : row.id)}
                                        className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition flex items-center gap-1 mx-auto ${
                                          isExpanded
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                                        }`}
                                      >
                                        <Layers className="w-3 h-3" />
                                        <span>{row.jurnals.length} Jurnal</span>
                                        {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                      </button>
                                    ) : (
                                      <span className="text-[10px] text-slate-400 italic">Otomatisasi</span>
                                    )}
                                  </td>
                                </tr>

                                {/* Expanded Double-Entry Journal Rows */}
                                {isExpanded && row.jurnals && row.jurnals.length > 0 && (
                                  <tr className="bg-blue-50/40">
                                    <td colSpan={7} className="p-3 pl-8">
                                      <div className="bg-white border border-blue-200 rounded-xl p-3 shadow-xs">
                                        <div className="text-[11px] font-bold text-blue-900 mb-2 flex items-center gap-1.5">
                                          <Scale className="w-3.5 h-3.5 text-blue-600" />
                                          Rincian Jurnal Akuntansi (Double-Entry General Ledger) untuk Ref: {row.referensi}
                                        </div>
                                        <div className="overflow-x-auto">
                                          <table className="w-full text-xs text-left border-collapse">
                                            <thead>
                                              <tr className="bg-slate-100 text-slate-700 font-semibold text-[10px] uppercase">
                                                <th className="py-1.5 px-2">Kode Akun</th>
                                                <th className="py-1.5 px-2">Nama Akun</th>
                                                <th className="py-1.5 px-2 text-right">Debit (Rp)</th>
                                                <th className="py-1.5 px-2 text-right">Kredit (Rp)</th>
                                              </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                              {row.jurnals.map((j, jIdx) => (
                                                <tr key={jIdx} className="hover:bg-slate-50">
                                                  <td className="py-1.5 px-2 font-mono font-bold text-slate-700">{j.kodeAkun}</td>
                                                  <td className="py-1.5 px-2 text-slate-800">{j.namaAkun}</td>
                                                  <td className="py-1.5 px-2 text-right font-mono font-bold text-emerald-700">
                                                    {j.debit > 0 ? formatRp(j.debit) : '-'}
                                                  </td>
                                                  <td className="py-1.5 px-2 text-right font-mono font-bold text-rose-700">
                                                    {j.kredit > 0 ? formatRp(j.kredit) : '-'}
                                                  </td>
                                                </tr>
                                              ))}
                                            </tbody>
                                          </table>
                                        </div>
                                      </div>
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            );
                          })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500 italic text-center py-8">
                Klik 'Tampilkan Laporan' untuk memuat Laporan Transaksi Harian.
              </p>
            )}
          </div>
        )}

        {/* View 4: LAPORAN STOK BAHAN */}
        {activeTab === 'laporanStok' && (
          <div>
            <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Boxes className="w-5 h-5 text-cyan-600" />
                  Laporan Stok & Nominal Pembelian Bahan Mentah (Belum Di-Cutting)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Hanya menampilkan stok bahan baku mentah yang masih aktif di gudang dan belum diproses cutting (Bahan yang sudah di-cutting atau stok nol tidak ditampilkan).
                </p>
              </div>
              <button
                onClick={() => handlePrint('laporanStok')}
                className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                title="Cetak atau Simpan sebagai PDF"
              >
                <Printer className="w-4 h-4 text-cyan-400" />
                <span>Cetak / Download PDF</span>
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs text-left text-slate-700 border-collapse">
                <thead>
                  <tr className="bg-slate-800 text-white uppercase text-[11px] font-bold">
                    <th className="py-2.5 px-3">Tanggal Pengadaan</th>
                    <th className="py-2.5 px-3">Kode Bahan</th>
                    <th className="py-2.5 px-3">Jenis Bahan & Supplier</th>
                    <th className="py-2.5 px-3 text-center bg-cyan-900 text-cyan-100">Sisa Stok (Pcs)</th>
                    <th className="py-2.5 px-3 text-right bg-emerald-900 text-emerald-100">Nominal Pembelian</th>
                    <th className="py-2.5 px-3 text-center">Status Persediaan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stokData.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-slate-400 italic">
                        Tidak ada persediaan bahan mentah aktif (Semua bahan telah diproses cutting atau bersaldo nol).
                      </td>
                    </tr>
                  ) : (
                    stokData.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition">
                        <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">{row.tanggal}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-cyan-700">{row.kodeBahan}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{row.jenisBahan}</td>
                        <td className="py-2.5 px-3 text-center bg-cyan-50/40">
                          <span className="font-extrabold text-cyan-900 font-mono">{row.sisaPcs} pcs</span>
                        </td>
                        <td className="py-2.5 px-3 text-right bg-emerald-50/40">
                          <span className="font-black text-emerald-800 font-mono">{formatRp(row.sisaNominal)}</span>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                            Tersedia (Belum Cutting)
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {stokData.length > 0 && (
                  <tfoot>
                    <tr className="bg-slate-900 text-white font-bold text-xs">
                      <td colSpan={3} className="py-3 px-4 text-center font-bold uppercase tracking-wider">
                        TOTAL STOK BAHAN MENTAH AKTIF
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-cyan-300">
                        {stokData.reduce((s, r) => s + r.sisaPcs, 0)} pcs
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-emerald-300 font-extrabold text-sm">
                        {formatRp(stokData.reduce((s, r) => s + r.sisaNominal, 0))}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        )}

        {/* View 6: LAPORAN PENGADAAN BAHAN */}
        {activeTab === 'laporanStokSetengahJadi' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Scissors className="w-5 h-5 text-indigo-600" />
                  Laporan Stok Barang Setengah Jadi (Hasil Cutting)
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Menampilkan rincian ketersediaan stok komponen barang setengah jadi per jenis bahan dan rincian per ukuran (Size).
                </p>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-xs text-left text-slate-700 border-collapse">
                <thead>
                  <tr className="bg-slate-800 text-white uppercase text-[11px] font-bold">
                    <th className="py-2.5 px-3">Jenis Bahan</th>
                    <th className="py-2.5 px-3 text-center">Size S</th>
                    <th className="py-2.5 px-3 text-center">Size M</th>
                    <th className="py-2.5 px-3 text-center">Size L</th>
                    <th className="py-2.5 px-3 text-center">Size XL</th>
                    <th className="py-2.5 px-3 text-center">Size XXL</th>
                    <th className="py-2.5 px-3 text-center">Size 3XL</th>
                    <th className="py-2.5 px-3 text-center">Size 4XL</th>
                    <th className="py-2.5 px-3 text-center bg-indigo-900 text-indigo-100">Total Stok (Pcs)</th>
                    <th className="py-2.5 px-3 text-right bg-slate-900 text-emerald-400">Total Nilai (Rp)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stokSetengahJadiData.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center py-8 text-slate-400 italic">
                        Belum ada stok barang setengah jadi dari proses Cutting.
                      </td>
                    </tr>
                  ) : (
                    stokSetengahJadiData.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition">
                        <td className="py-2.5 px-3 font-bold text-slate-800 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                          <span>{row.jenisBahan}</span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono font-semibold text-slate-700">{row.sizeS || 0}</td>
                        <td className="py-2.5 px-3 text-center font-mono font-semibold text-slate-700">{row.sizeM || 0}</td>
                        <td className="py-2.5 px-3 text-center font-mono font-semibold text-slate-700">{row.sizeL || 0}</td>
                        <td className="py-2.5 px-3 text-center font-mono font-semibold text-slate-700">{row.sizeXL || 0}</td>
                        <td className="py-2.5 px-3 text-center font-mono font-semibold text-slate-700">{row.sizeXXL || 0}</td>
                        <td className="py-2.5 px-3 text-center font-mono font-semibold text-slate-700">{row.size3XL || 0}</td>
                        <td className="py-2.5 px-3 text-center font-mono font-semibold text-slate-700">{row.size4XL || 0}</td>
                        <td className="py-2.5 px-3 text-center font-mono font-bold text-indigo-700 bg-indigo-50/50">
                          {row.totalPcs} pcs
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-extrabold text-slate-900 bg-slate-50">
                          {formatRp(row.totalNilai)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {stokSetengahJadiData.length > 0 && (
                  <tfoot>
                    <tr className="bg-slate-900 text-white font-bold text-xs">
                      <td className="py-3 px-3 uppercase tracking-wider font-extrabold">TOTAL KESELURUHAN</td>
                      <td className="py-3 px-3 text-center font-mono">{stokSetengahJadiData.reduce((sum, r) => sum + r.sizeS, 0)}</td>
                      <td className="py-3 px-3 text-center font-mono">{stokSetengahJadiData.reduce((sum, r) => sum + r.sizeM, 0)}</td>
                      <td className="py-3 px-3 text-center font-mono">{stokSetengahJadiData.reduce((sum, r) => sum + r.sizeL, 0)}</td>
                      <td className="py-3 px-3 text-center font-mono">{stokSetengahJadiData.reduce((sum, r) => sum + r.sizeXL, 0)}</td>
                      <td className="py-3 px-3 text-center font-mono">{stokSetengahJadiData.reduce((sum, r) => sum + r.sizeXXL, 0)}</td>
                      <td className="py-3 px-3 text-center font-mono">{stokSetengahJadiData.reduce((sum, r) => sum + r.size3XL, 0)}</td>
                      <td className="py-3 px-3 text-center font-mono">{stokSetengahJadiData.reduce((sum, r) => sum + r.size4XL, 0)}</td>
                      <td className="py-3 px-3 text-center font-mono text-indigo-300 font-extrabold text-sm bg-indigo-950">
                        {stokSetengahJadiData.reduce((sum, r) => sum + r.totalPcs, 0)} pcs
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-emerald-400 font-extrabold text-sm">
                        {formatRp(stokSetengahJadiData.reduce((sum, r) => sum + r.totalNilai, 0))}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        )}

        {/* View 6: LAPORAN PENGADAAN BAHAN */}
        {activeTab === 'laporanPengadaan' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Truck className="w-5 h-5 text-purple-600" />
                Laporan Pengadaan Bahan & Hasil Cutting
              </h3>
              <button
                onClick={() => handlePrint('laporanPengadaan')}
                className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                title="Cetak atau Simpan sebagai PDF"
              >
                <Printer className="w-4 h-4 text-purple-400" />
                <span>Cetak / Download PDF</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left text-slate-600 border-collapse">
                <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-xs border-b">
                  <tr>
                    <th className="py-3 px-4">Tanggal</th>
                    <th className="py-3 px-4">Jenis Bahan</th>
                    <th className="py-3 px-4 text-right">Nominal Pembelian</th>
                    <th className="py-3 px-4 text-right">Jml Berat Bahan</th>
                    <th className="py-3 px-4 text-center">Hasil Cutting</th>
                    <th className="py-3 px-4 text-right">Sisa Bahan Buangan</th>
                    <th className="py-3 px-4 text-right">Selisih Berat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pengadaanData.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-slate-400 italic">
                        Belum ada data pengadaan bahan.
                      </td>
                    </tr>
                  ) : (
                    pengadaanData.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-4 text-slate-500 font-mono text-xs">{row.tanggal}</td>
                        <td className="py-3 px-4 font-bold text-slate-800">
                          {row.jenisBahan}
                          <span className="block text-xs font-mono font-normal text-slate-400">{row.kodeBahan}</span>
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-slate-800">
                          {formatRp(row.nominalPembelian)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-700">
                          {row.jumlahBeratBahanKg} kg
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="font-bold text-purple-700 block">{row.hasilCuttingPcs} pcs</span>
                          <span className="text-xs text-slate-500 font-mono">({row.hasilCuttingKg} kg)</span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-rose-600 font-semibold">
                          {row.sisaBahanBuanganKg} kg
                        </td>
                        <td className="py-3 px-4 text-right font-mono">
                          {row.selisihBeratKg === 0 ? (
                            <span className="text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded">0.00 kg (Pas)</span>
                          ) : (
                            <span className="text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded">{row.selisihBeratKg} kg</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* View 7: LAPORAN PENJUALAN */}
        {activeTab === 'laporanPenjualan' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-emerald-600" />
                  Laporan Penjualan (Sales & Omzet)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Rincian transaksi penjualan dari Pesanan Custom (Konveksi/Tailor) dan Penjualan Eceran (POS Retail).
                </p>
              </div>
              <button
                onClick={() => handlePrint('laporanPenjualan')}
                className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition"
                title="Cetak atau Simpan sebagai PDF"
              >
                <Printer className="w-4 h-4 text-emerald-400" />
                <span>Cetak / Download PDF</span>
              </button>
            </div>

            {penjualanData ? (
              <div className="space-y-4">
                {/* Summary Metrics Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
                    <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide">Total Omzet Penjualan</span>
                    <div className="text-base font-black text-emerald-900 mt-0.5 font-mono">
                      {formatRp(penjualanData.totalOmzet)}
                    </div>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl">
                    <span className="text-[11px] font-bold text-blue-800 uppercase tracking-wide">Total Kuantitas Terjual</span>
                    <div className="text-base font-black text-blue-900 mt-0.5 font-mono">
                      {penjualanData.totalQtyPcs} pcs
                    </div>
                  </div>
                  <div className="bg-cyan-50 border border-cyan-200 p-3 rounded-xl">
                    <span className="text-[11px] font-bold text-cyan-800 uppercase tracking-wide">DP / Terbayar</span>
                    <div className="text-base font-black text-cyan-900 mt-0.5 font-mono">
                      {formatRp(penjualanData.totalDPDiterima)}
                    </div>
                  </div>
                  <div className="bg-rose-50 border border-rose-200 p-3 rounded-xl">
                    <span className="text-[11px] font-bold text-rose-800 uppercase tracking-wide">Sisa Piutang / Belum Lunas</span>
                    <div className="text-base font-black text-rose-900 mt-0.5 font-mono">
                      {formatRp(penjualanData.totalPiutangSisa)}
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-xs text-left text-slate-700 border-collapse">
                    <thead>
                      <tr className="bg-slate-800 text-white uppercase text-[11px] font-bold">
                        <th className="py-2.5 px-3">Kode / Nota</th>
                        <th className="py-2.5 px-3">Tanggal</th>
                        <th className="py-2.5 px-3">Sumber</th>
                        <th className="py-2.5 px-3">Pelanggan</th>
                        <th className="py-2.5 px-3">Detail Item</th>
                        <th className="py-2.5 px-3 text-center">Qty (Pcs)</th>
                        <th className="py-2.5 px-3 text-right">Total Omzet</th>
                        <th className="py-2.5 px-3 text-right">DP / Terbayar</th>
                        <th className="py-2.5 px-3 text-right">Sisa Piutang</th>
                        <th className="py-2.5 px-3 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {penjualanData.items.length === 0 ? (
                        <tr>
                          <td colSpan={10} className="text-center py-8 text-slate-400 italic">
                            Tidak ada transaksi penjualan pada periode ini.
                          </td>
                        </tr>
                      ) : (
                        penjualanData.items.map((row, idx) => (
                          <tr key={idx} className="hover:bg-slate-50 transition">
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                              {row.id}
                            </td>
                            <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">
                              {row.tanggal}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                row.sumber === 'Custom Order'
                                  ? 'bg-purple-100 text-purple-800'
                                  : 'bg-blue-100 text-blue-800'
                              }`}>
                                {row.sumber}
                              </span>
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="font-bold text-slate-800 block">{row.pelanggan}</span>
                              <span className="text-[10px] text-slate-400 block">{row.kategori}</span>
                            </td>
                            <td className="py-2.5 px-3 max-w-[200px] truncate text-slate-700" title={row.detailItems}>
                              {row.detailItems}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-800">
                              {row.jumlahPcs} pcs
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                              {formatRp(row.totalPenjualan)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-emerald-700 font-semibold">
                              {formatRp(row.diskonDP)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-rose-600 font-bold">
                              {row.sisaPembayaran > 0 ? formatRp(row.sisaPembayaran) : '-'}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                ['SELESAI', 'LUNAS'].includes(row.statusBayar)
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : row.statusBayar === 'TEMPO'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}>
                                {row.statusBayar}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-900 text-white font-bold text-xs">
                        <td colSpan={5} className="py-3 px-4 text-center font-bold uppercase tracking-wider">
                          TOTAL PENJUALAN
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-cyan-300">
                          {penjualanData.totalQtyPcs} pcs
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-emerald-300 font-extrabold text-sm">
                          {formatRp(penjualanData.totalOmzet)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-emerald-300 font-semibold">
                          {formatRp(penjualanData.totalDPDiterima)}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-amber-300 font-bold">
                          {formatRp(penjualanData.totalPiutangSisa)}
                        </td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500 italic text-center py-8">
                Klik 'Tampilkan Laporan' untuk memuat Laporan Penjualan.
              </p>
            )}
          </div>
        )}

        {/* View 8: MASTER KODE AKUN (COA) */}
        {activeTab === 'coa' && (() => {
          let displayAkuns = [...akuns];
          if (coaCategoryFilter !== 'ALL') {
            displayAkuns = displayAkuns.filter(a => a.kategori === coaCategoryFilter);
          }
          if (coaSearchKeyword.trim()) {
            const kw = coaSearchKeyword.toLowerCase();
            displayAkuns = displayAkuns.filter(a => a.kode.toLowerCase().includes(kw) || a.nama.toLowerCase().includes(kw));
          }
          displayAkuns.sort((a, b) => a.kode.localeCompare(b.kode, undefined, { numeric: true }));

          const totalHeader = displayAkuns.filter(a => a.headerDetail === 'Header').length;
          const totalDetail = displayAkuns.filter(a => a.headerDetail !== 'Header').length;

          return (
            <div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-teal-600" />
                    Master Bagan Kode Akun / Chart of Accounts (COA)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Struktur bagan akun standar akuntansi (Aset, Kewajiban, Ekuitas, Pendapatan, dan Beban/HPP).
                  </p>
                </div>
                <button
                  onClick={() => handlePrint('coa')}
                  className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center gap-2 shadow-sm transition"
                  title="Cetak atau Simpan sebagai PDF"
                >
                  <Printer className="w-4 h-4 text-emerald-400" />
                  <span>Cetak Master COA</span>
                </button>
              </div>

              {/* Filter & Search Toolbar */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <span className="font-semibold text-slate-600">Filter Kategori:</span>
                  <select
                    value={coaCategoryFilter}
                    onChange={e => setCoaCategoryFilter(e.target.value)}
                    className="border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="ALL">Semua Kategori (1xxx - 5xxx)</option>
                    <option value="Aset">Aset (1xxx)</option>
                    <option value="Kewajiban">Kewajiban (2xxx)</option>
                    <option value="Ekuitas">Ekuitas (3xxx)</option>
                    <option value="Pendapatan">Pendapatan (4xxx)</option>
                    <option value="Beban">Beban & HPP (5xxx)</option>
                  </select>
                </div>

                <div className="w-full sm:w-72">
                  <input
                    type="text"
                    placeholder="Cari kode atau nama akun..."
                    value={coaSearchKeyword}
                    onChange={e => setCoaSearchKeyword(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-1.5 bg-white outline-none focus:ring-2 focus:ring-teal-500 text-xs"
                  />
                </div>
              </div>

              {/* Summary Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                <div className="bg-teal-50 border border-teal-200 p-3 rounded-xl">
                  <span className="text-[10px] font-bold text-teal-800 uppercase">Total Akun Tampil</span>
                  <div className="text-base font-black text-teal-900 mt-0.5">{displayAkuns.length} Akun</div>
                </div>
                <div className="bg-slate-100 border border-slate-300 p-3 rounded-xl">
                  <span className="text-[10px] font-bold text-slate-700 uppercase">Akun Induk (Header)</span>
                  <div className="text-base font-black text-slate-800 mt-0.5">{totalHeader} Akun</div>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase">Akun Detail (Transaksi)</span>
                  <div className="text-base font-black text-emerald-900 mt-0.5">{totalDetail} Akun</div>
                </div>
                <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl">
                  <span className="text-[10px] font-bold text-blue-800 uppercase">Klasifikasi Standar</span>
                  <div className="text-xs font-semibold text-blue-900 mt-0.5">5 Kategori Akun</div>
                </div>
              </div>

              {/* COA Table */}
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-xs text-left text-slate-700 border-collapse">
                  <thead>
                    <tr className="bg-slate-800 text-white uppercase text-[11px] font-bold">
                      <th className="py-2.5 px-3 w-28">Kode Akun</th>
                      <th className="py-2.5 px-3">Nama Akun Jurnal</th>
                      <th className="py-2.5 px-3 text-center w-24">Tipe</th>
                      <th className="py-2.5 px-3 text-center w-28">Kategori</th>
                      <th className="py-2.5 px-3 text-center w-28">Pos Laporan</th>
                      <th className="py-2.5 px-3 text-center w-28">Saldo Normal</th>
                      <th className="py-2.5 px-3 text-center w-24">Induk</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayAkuns.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-8 text-slate-400 italic">
                          Tidak ada kode akun yang sesuai filter.
                        </td>
                      </tr>
                    ) : (
                      displayAkuns.map((item, idx) => {
                        const isHeader = item.headerDetail === 'Header';
                        const level = item.level || (item.parentKode ? 3 : (item.kode.endsWith('000') ? 1 : (item.kode.endsWith('00') ? 2 : 3)));
                        const indentPx = (level - 1) * 16;

                        return (
                          <tr key={idx} className={`hover:bg-slate-50 transition ${isHeader ? 'bg-slate-50/80 font-bold' : ''}`}>
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                              <span style={{ paddingLeft: `${indentPx}px` }}>
                                {level > 1 && <span className="text-slate-400 font-normal mr-1">└─</span>}
                                {item.kode}
                              </span>
                            </td>
                            <td className={`py-2.5 px-3 ${isHeader ? 'font-bold text-slate-900' : 'text-slate-800'}`}>
                              {item.nama}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              {isHeader ? (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800 uppercase">
                                  Induk
                                </span>
                              ) : (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                                  Detail
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-center font-medium text-slate-700">
                              {item.kategori}
                            </td>
                            <td className="py-2.5 px-3 text-center text-slate-600">
                              {item.posLaporan || (['Aset', 'Kewajiban', 'Ekuitas'].includes(item.kategori) ? 'Neraca' : 'Laba Rugi')}
                            </td>
                            <td className="py-2.5 px-3 text-center font-bold text-slate-800">
                              {item.saldoNormal || (['Aset', 'Beban'].includes(item.kategori) ? 'Debit' : 'Kredit')}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono text-[11px] text-slate-400">
                              {item.parentKode || '-'}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Modal Pusat Diagnosa & Audit Neraca Saldo */}
      <TrialBalanceAuditModal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        startDate={startDate}
        endDate={endDate}
        showToast={showToast}
        onDataChanged={handleFetchReport}
      />
    </div>
  );
};
