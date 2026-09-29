import React, { useState, useEffect, useMemo } from 'react';
import * as XLSX from 'xlsx';
import {
  FixedAsset,
  FixedAssetKategori,
  AkunItem,
  AssetDepreciationRecord,
  AssetMonthlyDepreciationRun,
  AccountMapping
} from '../../types';
import {
  getFixedAssetsList,
  getFixedAssetById,
  saveFixedAsset,
  deleteFixedAsset,
  previewMonthlyDepreciation,
  prosesPenyusutanBulanan,
  batalkanPenyusutanBulanan,
  prosesPelepasanAset,
  getDepreciationRunsList,
  getListAkun,
  getAccountMapping,
  getNamaAkunMap,
  MonthlyDepreciationPreview
} from '../../services/store';
import {
  Truck,
  Plus,
  Search,
  Calendar,
  DollarSign,
  TrendingDown,
  FileText,
  Trash2,
  Edit3,
  Eye,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Download,
  Printer,
  ChevronRight,
  Info,
  Layers,
  ArrowRight,
  ShieldCheck,
  Building2,
  Cpu,
  Clock,
  ExternalLink,
  Sliders
} from 'lucide-react';
import { ConfirmModal } from '../ConfirmModal';

interface AsetTetapViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  currentUserRole?: string;
  currentUserName?: string;
}

const NAMA_BULAN = [
  '',
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember'
];

export const AsetTetapView: React.FC<AsetTetapViewProps> = ({
  showToast,
  currentUserRole,
  currentUserName
}) => {
  const [activeTab, setActiveTab] = useState<'daftar' | 'depresiasi' | 'kartu' | 'disposal'>('daftar');
  const [assets, setAssets] = useState<FixedAsset[]>([]);
  const [runs, setRuns] = useState<AssetMonthlyDepreciationRun[]>([]);
  const [akunList, setAkunList] = useState<AkunItem[]>([]);
  const [mapConfig, setMapConfig] = useState<AccountMapping>(getAccountMapping());
  const [namaAkunMap, setNamaAkunMap] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Filter & Search
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterKategori, setFilterKategori] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Selected Asset for Card View
  const [selectedAssetId, setSelectedAssetId] = useState<string>('');

  // Execution Period
  const today = new Date();
  const [execBulan, setExecBulan] = useState<number>(today.getMonth() + 1);
  const [execTahun, setExecTahun] = useState<number>(today.getFullYear());
  const [depPreview, setDepPreview] = useState<MonthlyDepreciationPreview | null>(null);

  // Modals
  const [isAssetModalOpen, setIsAssetModalOpen] = useState<boolean>(false);
  const [isEditingAsset, setIsEditingAsset] = useState<boolean>(false);
  const [isDisposalModalOpen, setIsDisposalModalOpen] = useState<boolean>(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);
  const [selectedAssetForAction, setSelectedAssetForAction] = useState<FixedAsset | null>(null);

  // Asset Form State
  const [formId, setFormId] = useState<string>('');
  const [formKode, setFormKode] = useState<string>('');
  const [formNama, setFormNama] = useState<string>('');
  const [formKategori, setFormKategori] = useState<FixedAssetKategori>('Mesin & Peralatan Konveksi');
  const [formTanggalPerolehan, setFormTanggalPerolehan] = useState<string>(today.toISOString().slice(0, 10));
  const [formHargaPerolehan, setFormHargaPerolehan] = useState<number>(0);
  const [formNilaiResidu, setFormNilaiResidu] = useState<number>(0);
  const [formUmurTahun, setFormUmurTahun] = useState<number>(4);
  const [formUmurBulan, setFormUmurBulan] = useState<number>(48);
  const [formLokasi, setFormLokasi] = useState<string>('');
  const [formPenanggungJawab, setFormPenanggungJawab] = useState<string>('');
  const [formKeterangan, setFormKeterangan] = useState<string>('');
  const [formAkunAset, setFormAkunAset] = useState<string>('1201');
  const [formAkunAkumulasi, setFormAkunAkumulasi] = useState<string>('1202');
  const [formAkunBeban, setFormAkunBeban] = useState<string>('5204');
  const [formBuatJurnalBeli, setFormBuatJurnalBeli] = useState<boolean>(false);
  const [formAkunSumberDana, setFormAkunSumberDana] = useState<string>('1101');

  // Disposal Form State
  const [dispTanggal, setDispTanggal] = useState<string>(today.toISOString().slice(0, 10));
  const [dispHargaJual, setDispHargaJual] = useState<number>(0);
  const [dispAkunKas, setDispAkunKas] = useState<string>('1101');
  const [dispAlasan, setDispAlasan] = useState<string>('Peremajaan unit mesin baru');

  // Confirmation Modals
  const [confirmDeleteModal, setConfirmDeleteModal] = useState<{ isOpen: boolean; asset: FixedAsset | null }>({
    isOpen: false,
    asset: null
  });
  const [confirmDeprModal, setConfirmDeprModal] = useState<{ isOpen: boolean; preview: MonthlyDepreciationPreview | null }>({
    isOpen: false,
    preview: null
  });
  const [confirmRollbackModal, setConfirmRollbackModal] = useState<{ isOpen: boolean; run: AssetMonthlyDepreciationRun | null }>({
    isOpen: false,
    run: null
  });

  const loadData = () => {
    const assetData = getFixedAssetsList();
    setAssets(assetData);
    setRuns(getDepreciationRunsList());
    setAkunList(getListAkun());
    setNamaAkunMap(getNamaAkunMap());
    setMapConfig(getAccountMapping());

    if (!selectedAssetId && assetData.length > 0) {
      setSelectedAssetId(assetData[0].id);
    }
  };

  useEffect(() => {
    loadData();

    const handleUpdate = () => loadData();
    window.addEventListener('fixed_assets_updated', handleUpdate);
    window.addEventListener('store_updated', handleUpdate);
    window.addEventListener('account_mapping_updated', handleUpdate);

    return () => {
      window.removeEventListener('fixed_assets_updated', handleUpdate);
      window.removeEventListener('store_updated', handleUpdate);
      window.removeEventListener('account_mapping_updated', handleUpdate);
    };
  }, []);

  // Update depreciation preview when tab or period changes
  useEffect(() => {
    if (activeTab === 'depresiasi') {
      const prev = previewMonthlyDepreciation(execBulan, execTahun);
      setDepPreview(prev);
    }
  }, [activeTab, execBulan, execTahun, assets]);

  // Handle category change in form to auto-suggest COA mapping
  const handleCategoryChange = (cat: FixedAssetKategori) => {
    setFormKategori(cat);
    if (cat === 'Mesin & Peralatan Konveksi') {
      setFormAkunAset(mapConfig.asetPeralatanMesin || '1201');
      setFormAkunAkumulasi(mapConfig.akumulasiPenyusutanMesin || '1202');
      setFormAkunBeban(mapConfig.bebanPenyusutanMesin || '5204');
      setFormUmurTahun(4);
      setFormUmurBulan(48);
    } else if (cat === 'Kendaraan Operasional') {
      setFormAkunAset(mapConfig.asetKendaraan || '1203');
      setFormAkunAkumulasi(mapConfig.akumulasiPenyusutanKendaraan || '1204');
      setFormAkunBeban(mapConfig.bebanPenyusutanKendaraan || '5205');
      setFormUmurTahun(8);
      setFormUmurBulan(96);
    } else if (cat === 'Peralatan & Komputer Kantor') {
      setFormAkunAset(mapConfig.asetInventarisKantor || '1205');
      setFormAkunAkumulasi(mapConfig.akumulasiPenyusutanKantor || '1206');
      setFormAkunBeban(mapConfig.bebanPenyusutanKantor || '5206');
      setFormUmurTahun(4);
      setFormUmurBulan(48);
    }
  };

  // KPIs
  const summaryKpis = useMemo(() => {
    let totalPerolehan = 0;
    let totalAkumulasi = 0;
    let totalNilaiBuku = 0;
    let monthlyDepreciationRate = 0;
    let activeCount = 0;

    assets.forEach(a => {
      if (a.status !== 'DILEPAS') {
        totalPerolehan += a.hargaPerolehan;
        totalAkumulasi += a.akumulasiPenyusutan;
        totalNilaiBuku += a.nilaiBuku;
      }
      if (a.status === 'AKTIF') {
        activeCount++;
        monthlyDepreciationRate += a.bebanPenyusutanPerBulan;
      }
    });

    return {
      totalPerolehan,
      totalAkumulasi,
      totalNilaiBuku,
      monthlyDepreciationRate,
      activeCount,
      totalAssetsCount: assets.length
    };
  }, [assets]);

  // Filtered Assets
  const filteredAssets = useMemo(() => {
    return assets.filter(a => {
      const matchSearch =
        a.namaAset.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.kodeAset.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (a.penanggungJawab && a.penanggungJawab.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (a.lokasi && a.lokasi.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchKategori = filterKategori === 'ALL' || a.kategori === filterKategori;
      const matchStatus = filterStatus === 'ALL' || a.status === filterStatus;

      return matchSearch && matchKategori && matchStatus;
    });
  }, [assets, searchTerm, filterKategori, filterStatus]);

  // Open Form Modal for Create
  const handleOpenAddModal = () => {
    setIsEditingAsset(false);
    setFormId('');
    // Auto generate next code
    const count = assets.length + 1;
    const nextCode = `AST-${count < 10 ? '00' + count : count < 100 ? '0' + count : count}`;
    setFormKode(nextCode);
    setFormNama('');
    setFormKategori('Mesin & Peralatan Konveksi');
    setFormTanggalPerolehan(today.toISOString().slice(0, 10));
    setFormHargaPerolehan(0);
    setFormNilaiResidu(0);
    setFormUmurTahun(4);
    setFormUmurBulan(48);
    setFormLokasi('');
    setFormPenanggungJawab('');
    setFormKeterangan('');
    setFormAkunAset(mapConfig.asetPeralatanMesin || '1201');
    setFormAkunAkumulasi(mapConfig.akumulasiPenyusutanMesin || '1202');
    setFormAkunBeban(mapConfig.bebanPenyusutanMesin || '5204');
    setFormBuatJurnalBeli(true);
    setFormAkunSumberDana(mapConfig.kasUtama || '1101');
    setIsAssetModalOpen(true);
  };

  // Open Form Modal for Edit
  const handleOpenEditModal = (asset: FixedAsset) => {
    setIsEditingAsset(true);
    setFormId(asset.id);
    setFormKode(asset.kodeAset);
    setFormNama(asset.namaAset);
    setFormKategori(asset.kategori);
    setFormTanggalPerolehan(asset.tanggalPerolehan);
    setFormHargaPerolehan(asset.hargaPerolehan);
    setFormNilaiResidu(asset.nilaiResidu);
    setFormUmurTahun(asset.umurEkonomisTahun);
    setFormUmurBulan(asset.umurEkonomisBulan);
    setFormLokasi(asset.lokasi || '');
    setFormPenanggungJawab(asset.penanggungJawab || '');
    setFormKeterangan(asset.keterangan || '');
    setFormAkunAset(asset.akunAset);
    setFormAkunAkumulasi(asset.akunAkumulasiPenyusutan);
    setFormAkunBeban(asset.akunBebanPenyusutan);
    setFormBuatJurnalBeli(false);
    setIsAssetModalOpen(true);
  };

  // Open Disposal Modal
  const handleOpenDisposalModal = (asset: FixedAsset) => {
    setSelectedAssetForAction(asset);
    setDispTanggal(today.toISOString().slice(0, 10));
    setDispHargaJual(asset.nilaiBuku);
    setDispAkunKas(mapConfig.kasUtama || '1101');
    setDispAlasan('Peremajaan unit mesin operasional');
    setIsDisposalModalOpen(true);
  };

  // Open Detail / Schedule Modal
  const handleOpenDetailModal = (asset: FixedAsset) => {
    setSelectedAssetForAction(asset);
    setIsDetailModalOpen(true);
  };

  // Submit Asset Form
  const handleSubmitAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNama.trim()) {
      showToast('Nama aktiva tetap wajib diisi!', 'error');
      return;
    }
    if (formHargaPerolehan <= 0) {
      showToast('Harga perolehan harus lebih besar dari 0!', 'error');
      return;
    }
    if (formNilaiResidu >= formHargaPerolehan) {
      showToast('Nilai residu tidak boleh melebihi atau sama dengan harga perolehan!', 'error');
      return;
    }

    setIsLoading(true);
    const res = saveFixedAsset(
      {
        id: isEditingAsset ? formId : undefined,
        kodeAset: formKode,
        namaAset: formNama,
        kategori: formKategori,
        tanggalPerolehan: formTanggalPerolehan,
        hargaPerolehan: formHargaPerolehan,
        nilaiResidu: formNilaiResidu,
        umurEkonomisTahun: formUmurTahun,
        umurEkonomisBulan: formUmurBulan,
        lokasi: formLokasi,
        penanggungJawab: formPenanggungJawab,
        keterangan: formKeterangan,
        akunAset: formAkunAset,
        akunAkumulasiPenyusutan: formAkunAkumulasi,
        akunBebanPenyusutan: formAkunBeban,
        akunSumberDana: formAkunSumberDana
      },
      {
        buatJurnalPerolehan: !isEditingAsset && formBuatJurnalBeli,
        userName: currentUserName || currentUserRole || 'Admin'
      }
    );
    setIsLoading(false);

    if (res.status === 'success') {
      showToast(res.message, 'success');
      setIsAssetModalOpen(false);
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Submit Disposal Form
  const handleSubmitDisposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssetForAction) return;

    setIsLoading(true);
    const res = prosesPelepasanAset({
      assetId: selectedAssetForAction.id,
      tanggalPelepasan: dispTanggal,
      hargaJual: dispHargaJual,
      akunKasBank: dispAkunKas,
      alasan: dispAlasan,
      userName: currentUserName || currentUserRole || 'Admin'
    });
    setIsLoading(false);

    if (res.status === 'success') {
      showToast(res.message, 'success');
      setIsDisposalModalOpen(false);
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Confirm Delete Asset
  const handleConfirmDelete = () => {
    if (!confirmDeleteModal.asset) return;
    setIsLoading(true);
    const res = deleteFixedAsset(confirmDeleteModal.asset.id, currentUserName || currentUserRole || 'Admin');
    setIsLoading(false);
    setConfirmDeleteModal({ isOpen: false, asset: null });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Confirm Monthly Depreciation Execution
  const handleExecuteDepreciation = () => {
    setIsLoading(true);
    const res = prosesPenyusutanBulanan(execBulan, execTahun, currentUserName || currentUserRole || 'Admin');
    setIsLoading(false);
    setConfirmDeprModal({ isOpen: false, preview: null });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Confirm Rollback Depreciation Run
  const handleRollbackRun = () => {
    if (!confirmRollbackModal.run) return;
    setIsLoading(true);
    const res = batalkanPenyusutanBulanan(
      confirmRollbackModal.run.bulan,
      confirmRollbackModal.run.tahun,
      currentUserName || currentUserRole || 'Admin'
    );
    setIsLoading(false);
    setConfirmRollbackModal({ isOpen: false, run: null });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Export Assets to Excel
  const handleExportExcel = () => {
    const rows = assets.map((a, idx) => ({
      No: idx + 1,
      'Kode Aset': a.kodeAset,
      'Nama Aset': a.namaAset,
      Kategori: a.kategori,
      'Tanggal Perolehan': a.tanggalPerolehan,
      'Harga Perolehan (Rp)': a.hargaPerolehan,
      'Nilai Residu (Rp)': a.nilaiResidu,
      'Umur (Bulan)': a.umurEkonomisBulan,
      'Beban Susut / Bulan (Rp)': a.bebanPenyusutanPerBulan,
      'Akumulasi Penyusutan (Rp)': a.akumulasiPenyusutan,
      'Nilai Buku Bersih (Rp)': a.nilaiBuku,
      Status: a.status,
      Lokasi: a.lokasi || '-',
      'Penanggung Jawab': a.penanggungJawab || '-',
      'Akun Aset': `${a.akunAset} - ${namaAkunMap[a.akunAset] || ''}`,
      'Akun Akumulasi': `${a.akunAkumulasiPenyusutan} - ${namaAkunMap[a.akunAkumulasiPenyusutan] || ''}`,
      'Akun Beban': `${a.akunBebanPenyusutan} - ${namaAkunMap[a.akunBebanPenyusutan] || ''}`
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Aktiva Tetap');
    XLSX.writeFile(wb, `Daftar_Aktiva_Tetap_Konveksi_${today.toISOString().slice(0, 10)}.xlsx`);
    showToast('Daftar aktiva tetap berhasil diekspor ke Excel!', 'success');
  };

  // Detail Asset for Card View Tab
  const cardAsset = useMemo(() => {
    return assets.find(a => a.id === selectedAssetId) || assets[0];
  }, [assets, selectedAssetId]);

  return (
    <div className="space-y-6">
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs uppercase tracking-wider mb-1">
            <Truck className="w-4 h-4" />
            <span>Manajemen Aset & Akuntansi Aktiva Tetap</span>
          </div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">
            Aktiva Tetap & Depresiasi Bulanan
          </h2>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            Registrasi mesin jahit, mesin potong, armada kendaraan konveksi beserta umur ekonomis dan nilai residu untuk kalkulasi serta posting jurnal beban penyusutan otomatis tiap akhir bulan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-2 px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
            title="Ekspor Seluruh Aset ke File Excel"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Ekspor Excel</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('depresiasi');
              const prev = previewMonthlyDepreciation(execBulan, execTahun);
              setDepPreview(prev);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-xl text-xs transition border border-indigo-200"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Penyusutan Bulanan</span>
          </button>
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition shadow-md shadow-indigo-100"
          >
            <Plus className="w-4 h-4" />
            <span>+ Daftarkan Aset Baru</span>
          </button>
        </div>
      </div>

      {/* --- STAT METRIC CARDS --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Nilai Perolehan Total */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Nilai Perolehan</p>
              <h3 className="text-2xl font-black text-slate-800 mt-1">
                Rp {summaryKpis.totalPerolehan.toLocaleString('id-ID')}
              </h3>
              <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                <span>{summaryKpis.totalAssetsCount} total aset terdaftar</span>
              </p>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Card 2: Akumulasi Penyusutan */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Akumulasi Penyusutan</p>
              <h3 className="text-2xl font-black text-rose-600 mt-1">
                Rp {summaryKpis.totalAkumulasi.toLocaleString('id-ID')}
              </h3>
              <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                <span>Kontra Aset (Pengurang Nilai)</span>
              </p>
            </div>
            <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Card 3: Nilai Buku Bersih (Net Book Value) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nilai Buku Bersih (NBV)</p>
              <h3 className="text-2xl font-black text-emerald-700 mt-1">
                Rp {summaryKpis.totalNilaiBuku.toLocaleString('id-ID')}
              </h3>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                Nilai Aktiva di Neraca Saat Ini
              </p>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Card 4: Run Rate Beban Susut Bulanan */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Beban Susut / Bulan</p>
              <h3 className="text-2xl font-black text-indigo-700 mt-1">
                Rp {summaryKpis.monthlyDepreciationRate.toLocaleString('id-ID')}
              </h3>
              <p className="text-[11px] text-indigo-600 font-semibold mt-1">
                {summaryKpis.activeCount} aset aktif disusutkan
              </p>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      {/* --- TAB NAVIGATION --- */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('daftar')}
          className={`px-5 py-3 font-bold text-sm flex items-center gap-2 border-b-2 transition ${
            activeTab === 'daftar'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Daftar Aktiva Tetap ({assets.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('depresiasi');
            const prev = previewMonthlyDepreciation(execBulan, execTahun);
            setDepPreview(prev);
          }}
          className={`px-5 py-3 font-bold text-sm flex items-center gap-2 border-b-2 transition ${
            activeTab === 'depresiasi'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <RotateCcw className="w-4 h-4" />
          <span>Eksekusi & Riwayat Penyusutan</span>
          {runs.length > 0 && (
            <span className="px-2 py-0.5 text-[10px] bg-indigo-100 text-indigo-700 rounded-full font-black">
              {runs.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('kartu')}
          className={`px-5 py-3 font-bold text-sm flex items-center gap-2 border-b-2 transition ${
            activeTab === 'kartu'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Kartu Aset & Jadwal Penyusutan</span>
        </button>

        <button
          onClick={() => setActiveTab('disposal')}
          className={`px-5 py-3 font-bold text-sm flex items-center gap-2 border-b-2 transition ${
            activeTab === 'disposal'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <TrendingDown className="w-4 h-4" />
          <span>Pelepasan & Write-Off ({assets.filter(a => a.status === 'DILEPAS').length})</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* --- TAB 1: DAFTAR AKTIVA TETAP --- */}
      {/* ======================================================== */}
      {activeTab === 'daftar' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex-1 w-full md:w-auto relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama aset, kode (misal AST-001), penanggung jawab, atau lokasi..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <select
                value={filterKategori}
                onChange={e => setFilterKategori(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 bg-white outline-none"
              >
                <option value="ALL">Semua Kategori</option>
                <option value="Mesin & Peralatan Konveksi">Mesin & Peralatan Konveksi</option>
                <option value="Kendaraan Operasional">Kendaraan Operasional</option>
                <option value="Peralatan & Komputer Kantor">Peralatan & Komputer Kantor</option>
                <option value="Gedung & Bangunan">Gedung & Bangunan</option>
                <option value="Lainnya">Lainnya</option>
              </select>

              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 bg-white outline-none"
              >
                <option value="ALL">Semua Status</option>
                <option value="AKTIF">Aktif</option>
                <option value="HABIS_SUSUT">Habis Susut</option>
                <option value="DILEPAS">Dilepas / Dijual</option>
                <option value="RUSAK">Rusak</option>
              </select>
            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-[11px] font-black uppercase tracking-wider text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-4">Kode & Nama Aset</th>
                    <th className="py-3.5 px-3">Kategori</th>
                    <th className="py-3.5 px-3">Tgl Perolehan</th>
                    <th className="py-3.5 px-3 text-right">Harga Perolehan</th>
                    <th className="py-3.5 px-3 text-right">Nilai Residu</th>
                    <th className="py-3.5 px-3 text-center">Umur (Bln)</th>
                    <th className="py-3.5 px-3 text-right">Akumulasi Susut</th>
                    <th className="py-3.5 px-3 text-right font-black text-slate-800">Nilai Buku</th>
                    <th className="py-3.5 px-3 text-right">Beban/Bulan</th>
                    <th className="py-3.5 px-3 text-center">Status</th>
                    <th className="py-3.5 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAssets.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="py-12 text-center text-slate-400">
                        <Cpu className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">Tidak ada aktiva tetap yang sesuai filter.</p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Klik tombol &quot;+ Daftarkan Aset Baru&quot; untuk menambahkan aset mesin atau kendaraan.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredAssets.map(asset => {
                      const persenSusut = asset.hargaPerolehan > 0
                        ? Math.min(100, Math.round((asset.akumulasiPenyusutan / asset.hargaPerolehan) * 100))
                        : 0;

                      return (
                        <tr key={asset.id} className="hover:bg-slate-50/80 transition group">
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-800">{asset.namaAset}</div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                              <span className="font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px]">
                                {asset.kodeAset}
                              </span>
                              {asset.lokasi && <span>• {asset.lokasi}</span>}
                            </div>
                          </td>

                          <td className="py-3 px-3">
                            <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-lg">
                              {asset.kategori}
                            </span>
                          </td>

                          <td className="py-3 px-3 whitespace-nowrap text-slate-600 font-mono text-[11px]">
                            {asset.tanggalPerolehan}
                          </td>

                          <td className="py-3 px-3 text-right font-bold text-slate-800 whitespace-nowrap">
                            Rp {asset.hargaPerolehan.toLocaleString('id-ID')}
                          </td>

                          <td className="py-3 px-3 text-right text-slate-500 whitespace-nowrap">
                            Rp {asset.nilaiResidu.toLocaleString('id-ID')}
                          </td>

                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            <span className="font-bold text-slate-700">{asset.umurEkonomisBulan} bln</span>
                            <span className="text-[10px] text-slate-400 block">({asset.umurEkonomisTahun} thn)</span>
                          </td>

                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            <span className="font-bold text-rose-600">
                              Rp {asset.akumulasiPenyusutan.toLocaleString('id-ID')}
                            </span>
                            <div className="w-16 bg-slate-200 h-1.5 rounded-full overflow-hidden ml-auto mt-1">
                              <div
                                className="bg-rose-500 h-full rounded-full"
                                style={{ width: `${persenSusut}%` }}
                              />
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right font-black text-emerald-700 whitespace-nowrap">
                            Rp {asset.nilaiBuku.toLocaleString('id-ID')}
                          </td>

                          <td className="py-3 px-3 text-right font-semibold text-indigo-700 whitespace-nowrap">
                            Rp {asset.bebanPenyusutanPerBulan.toLocaleString('id-ID')}
                          </td>

                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            {asset.status === 'AKTIF' && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                Aktif
                              </span>
                            )}
                            {asset.status === 'HABIS_SUSUT' && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                Habis Susut
                              </span>
                            )}
                            {asset.status === 'DILEPAS' && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                                Dilepas / Dijual
                              </span>
                            )}
                            {asset.status === 'RUSAK' && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                                Rusak
                              </span>
                            )}
                          </td>

                          <td className="py-3 px-4 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => handleOpenDetailModal(asset)}
                                className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                                title="Lihat Kartu Aset & Jadwal Penyusutan"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleOpenEditModal(asset)}
                                className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition"
                                title="Edit Data Aset"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              {asset.status !== 'DILEPAS' && (
                                <button
                                  onClick={() => handleOpenDisposalModal(asset)}
                                  className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                  title="Pelepasan / Jual Aset (Disposal)"
                                >
                                  <TrendingDown className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                onClick={() => setConfirmDeleteModal({ isOpen: true, asset })}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                title="Hapus Aset"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
              <div>
                Menampilkan <strong>{filteredAssets.length}</strong> dari <strong>{assets.length}</strong> total aktiva tetap.
              </div>
              <div className="flex items-center gap-4 text-[11px]">
                <span>
                  Total Nilai Buku Bersih:{' '}
                  <strong className="text-emerald-700">
                    Rp {filteredAssets.reduce((s, a) => s + (a.status !== 'DILEPAS' ? a.nilaiBuku : 0), 0).toLocaleString('id-ID')}
                  </strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* --- TAB 2: EKSEKUSI & RIWAYAT PENYUSUTAN BULANAN --- */}
      {/* ======================================================== */}
      {activeTab === 'depresiasi' && (
        <div className="space-y-6">
          {/* Form Pemilihan Periode & Action */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-4">
              <div>
                <h4 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <RotateCcw className="w-5 h-5 text-indigo-600" />
                  Jalankan Penyusutan Otomatis Bulanan
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sistem akan mengkalkulasi beban depresiasi untuk seluruh aset aktif dan membuat jurnal penyesuaian akhir bulan otomatis (Strict Double-Entry).
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={execBulan}
                  onChange={e => setExecBulan(Number(e.target.value))}
                  className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 bg-white"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(b => (
                    <option key={b} value={b}>{NAMA_BULAN[b]}</option>
                  ))}
                </select>

                <select
                  value={execTahun}
                  onChange={e => setExecTahun(Number(e.target.value))}
                  className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 bg-white"
                >
                  {[2025, 2026, 2027, 2028].map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>

                <button
                  onClick={() => {
                    const prev = previewMonthlyDepreciation(execBulan, execTahun);
                    setDepPreview(prev);
                    showToast('Pratinjau beban penyusutan telah diperbarui.', 'info');
                  }}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
                >
                  Muat Pratinjau
                </button>
              </div>
            </div>

            {/* Pratinjau Status Banner */}
            {depPreview && (
              <div>
                {depPreview.isPeriodLocked ? (
                  <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-800 text-xs">
                    <ShieldCheck className="w-5 h-5 text-rose-600 flex-shrink-0" />
                    <div>
                      <span className="font-bold">Periode Terkunci (Lock Period): </span>
                      {depPreview.lockReason || 'Periode ini telah ditutup dan dikunci dari perubahan transaksi akuntansi.'}
                    </div>
                  </div>
                ) : depPreview.alreadyExecuted ? (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between gap-3 text-emerald-800 text-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                      <div>
                        <span className="font-bold">Periode {depPreview.periodeLabel} Sudah Pernah Diproses.</span>
                        <span className="block text-[11px] text-emerald-700 mt-0.5">
                          Jurnal penyusutan telah diposting ke buku besar dan neraca. Anda dapat membatalkannya di tabel riwayat di bawah jika diperlukan.
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-indigo-900 text-xs">
                    <div className="flex items-center gap-2">
                      <Info className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                      <div>
                        <span className="font-bold">Pratinjau Periode {depPreview.periodeLabel}:</span>
                        <span className="block text-[11px] text-indigo-700 mt-0.5">
                          {depPreview.items.length} aktiva tetap siap disusutkan dengan total beban <strong>Rp {depPreview.totalDepresiasi.toLocaleString('id-ID')}</strong> (Tanggal Jurnal: {depPreview.tanggalJurnal}).
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => setConfirmDeprModal({ isOpen: true, preview: depPreview })}
                      disabled={depPreview.items.length === 0 || isLoading}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition shadow-md whitespace-nowrap"
                    >
                      Posting Jurnal Penyusutan Sekarang
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Pratinjau Tabel Jurnal Double-Entry */}
            {depPreview && depPreview.groupedJournalLines.length > 0 && !depPreview.alreadyExecuted && (
              <div className="space-y-3 pt-2">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  Simulasi Jurnal Penyesuaian (Strict Double-Entry Balance)
                </h5>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Kode Akun</th>
                        <th className="py-2.5 px-3">Nama Akun COA</th>
                        <th className="py-2.5 px-3 text-right">Debet (Rp)</th>
                        <th className="py-2.5 px-3 text-right">Kredit (Rp)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {depPreview.groupedJournalLines.map((g, idx) => (
                        <React.Fragment key={idx}>
                          <tr className="hover:bg-slate-50/50">
                            <td className="py-2 px-3 font-mono font-bold text-slate-800">{g.akunBeban}</td>
                            <td className="py-2 px-3 font-medium text-slate-800">{g.namaAkunBeban}</td>
                            <td className="py-2 px-3 text-right font-bold text-slate-800">
                              {g.totalNominal.toLocaleString('id-ID')}
                            </td>
                            <td className="py-2 px-3 text-right text-slate-400">-</td>
                          </tr>
                          <tr className="hover:bg-slate-50/50 bg-slate-50/30">
                            <td className="py-2 px-3 font-mono font-bold text-slate-600 pl-6">{g.akunAkumulasi}</td>
                            <td className="py-2 px-3 font-medium text-slate-600 pl-6">
                              {g.namaAkunAkumulasi} (Akumulasi Penyusutan)
                            </td>
                            <td className="py-2 px-3 text-right text-slate-400">-</td>
                            <td className="py-2 px-3 text-right font-bold text-rose-600">
                              {g.totalNominal.toLocaleString('id-ID')}
                            </td>
                          </tr>
                        </React.Fragment>
                      ))}
                      <tr className="bg-indigo-50/50 font-bold border-t-2 border-indigo-200">
                        <td colSpan={2} className="py-2.5 px-3 text-indigo-900 text-right">Total Seimbang (Double-Entry Balance):</td>
                        <td className="py-2.5 px-3 text-right text-indigo-900">
                          Rp {depPreview.totalDepresiasi.toLocaleString('id-ID')}
                        </td>
                        <td className="py-2.5 px-3 text-right text-indigo-900">
                          Rp {depPreview.totalDepresiasi.toLocaleString('id-ID')}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Riwayat Eksekusi Penyusutan Sebelumnya */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center">
              <div>
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  Riwayat Eksekusi Penyusutan Bulanan (Audit Log)
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Daftar batch penyusutan yang telah diposting ke jurnal akuntansi.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-black uppercase tracking-wider text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Periode</th>
                    <th className="py-3 px-3">Tgl Proses</th>
                    <th className="py-3 px-3 text-center">Jumlah Aset</th>
                    <th className="py-3 px-3 text-right">Total Beban Penyusutan</th>
                    <th className="py-3 px-3">ID Jurnal</th>
                    <th className="py-3 px-3">Eksekutor</th>
                    <th className="py-3 px-4 text-center">Aksi Rollback</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {runs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        Belum ada riwayat penyusutan bulanan yang dieksekusi.
                      </td>
                    </tr>
                  ) : (
                    runs.map(run => (
                      <tr key={run.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-4 font-bold text-slate-800">
                          <span className="flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                            {run.periodeLabel}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-600 font-mono text-[11px]">
                          {run.tanggalProses}
                        </td>
                        <td className="py-3 px-3 text-center font-bold text-slate-700">
                          {run.totalAsetDiproses} unit
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-indigo-700">
                          Rp {run.totalNominalPenyusutan.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                          {run.idJurnalDepresiasi}
                        </td>
                        <td className="py-3 px-3 text-slate-600 text-[11px]">
                          {run.executedBy}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => setConfirmRollbackModal({ isOpen: true, run })}
                            className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg text-[11px] transition border border-rose-200"
                            title="Batalkan jurnal depresiasi dan pulihkan nilai buku aset"
                          >
                            Batalkan / Rollback
                          </button>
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

      {/* ======================================================== */}
      {/* --- TAB 3: KARTU ASET & JADWAL PENYUSUTAN --- */}
      {/* ======================================================== */}
      {activeTab === 'kartu' && (
        <div className="space-y-6">
          {/* Asset Selector */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <label className="text-xs font-bold text-slate-700 whitespace-nowrap">Pilih Aktiva Tetap:</label>
              <select
                value={selectedAssetId}
                onChange={e => setSelectedAssetId(e.target.value)}
                className="w-full sm:w-80 px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 bg-white"
              >
                {assets.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.kodeAset} - {a.namaAset} ({a.kategori})
                  </option>
                ))}
              </select>
            </div>

            {cardAsset && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak Kartu Aset</span>
                </button>
              </div>
            )}
          </div>

          {/* Kartu Aset Content */}
          {cardAsset ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-6 print:border-none print:shadow-none">
              {/* Header Kartu */}
              <div className="border-b border-slate-200 pb-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
                    KARTU AKTIVA TETAP (FIXED ASSET CARD)
                  </span>
                  <h3 className="text-xl font-black text-slate-800 mt-2">{cardAsset.namaAset}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Kode: <strong>{cardAsset.kodeAset}</strong> • Kategori: <strong>{cardAsset.kategori}</strong>
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-xs text-slate-500">Nilai Buku Bersih (NBV)</div>
                  <div className="text-2xl font-black text-emerald-700">
                    Rp {cardAsset.nilaiBuku.toLocaleString('id-ID')}
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mt-1 ${
                    cardAsset.status === 'AKTIF'
                      ? 'bg-emerald-100 text-emerald-800'
                      : cardAsset.status === 'HABIS_SUSUT'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}>
                    Status: {cardAsset.status}
                  </span>
                </div>
              </div>

              {/* Grid Spesifikasi Keuangan & Operasional */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Harga Perolehan</span>
                  <span className="font-bold text-slate-800 text-sm">
                    Rp {cardAsset.hargaPerolehan.toLocaleString('id-ID')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Nilai Residu</span>
                  <span className="font-bold text-slate-800 text-sm">
                    Rp {cardAsset.nilaiResidu.toLocaleString('id-ID')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Umur Ekonomis</span>
                  <span className="font-bold text-slate-800 text-sm">
                    {cardAsset.umurEkonomisBulan} Bulan ({cardAsset.umurEkonomisTahun} Tahun)
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Beban Susut / Bulan</span>
                  <span className="font-bold text-indigo-700 text-sm">
                    Rp {cardAsset.bebanPenyusutanPerBulan.toLocaleString('id-ID')}
                  </span>
                </div>

                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Tanggal Perolehan</span>
                  <span className="font-mono text-slate-700">{cardAsset.tanggalPerolehan}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Lokasi Pabrik/Unit</span>
                  <span className="text-slate-700">{cardAsset.lokasi || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Penanggung Jawab</span>
                  <span className="text-slate-700">{cardAsset.penanggungJawab || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Metode Depresiasi</span>
                  <span className="text-slate-700 font-semibold">Garis Lurus (Straight Line)</span>
                </div>
              </div>

              {/* COA Accounts Mapping Info */}
              <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 text-xs grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <span className="text-indigo-800 font-bold block text-[11px]">Akun Aset (Neraca):</span>
                  <span className="text-slate-700">
                    <code>{cardAsset.akunAset}</code> - {namaAkunMap[cardAsset.akunAset] || 'Aktiva Tetap'}
                  </span>
                </div>
                <div>
                  <span className="text-indigo-800 font-bold block text-[11px]">Akun Akumulasi Penyusutan (Neraca):</span>
                  <span className="text-slate-700">
                    <code>{cardAsset.akunAkumulasiPenyusutan}</code> - {namaAkunMap[cardAsset.akunAkumulasiPenyusutan] || 'Akumulasi Depresiasi'}
                  </span>
                </div>
                <div>
                  <span className="text-indigo-800 font-bold block text-[11px]">Akun Beban Penyusutan (Laba Rugi):</span>
                  <span className="text-slate-700">
                    <code>{cardAsset.akunBebanPenyusutan}</code> - {namaAkunMap[cardAsset.akunBebanPenyusutan] || 'Beban Depresiasi'}
                  </span>
                </div>
              </div>

              {/* Riwayat Jurnal yang Sudah Diposting */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Riwayat Penyusutan yang Telah Diposting ({cardAsset.riwayatPenyusutan.length} Bulan)
                </h4>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Periode</th>
                        <th className="py-2.5 px-3">Tgl Jurnal</th>
                        <th className="py-2.5 px-3 text-right">Nilai Buku Awal</th>
                        <th className="py-2.5 px-3 text-right">Nominal Susut</th>
                        <th className="py-2.5 px-3 text-right">Nilai Buku Akhir</th>
                        <th className="py-2.5 px-3">ID Jurnal</th>
                        <th className="py-2.5 px-3 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {cardAsset.riwayatPenyusutan.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-6 text-center text-slate-400">
                            Aset ini belum pernah disusutkan. Jalankan penyusutan di tab &quot;Eksekusi Penyusutan&quot;.
                          </td>
                        </tr>
                      ) : (
                        cardAsset.riwayatPenyusutan.map((rec, idx) => (
                          <tr key={rec.id || idx} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-bold text-slate-800">{rec.periodeLabel}</td>
                            <td className="py-2.5 px-3 font-mono text-slate-600 text-[11px]">{rec.tanggalJurnal}</td>
                            <td className="py-2.5 px-3 text-right text-slate-600">
                              Rp {rec.nilaiBukuSebelum.toLocaleString('id-ID')}
                            </td>
                            <td className="py-2.5 px-3 text-right font-bold text-rose-600">
                              Rp {rec.nominalPenyusutan.toLocaleString('id-ID')}
                            </td>
                            <td className="py-2.5 px-3 text-right font-bold text-emerald-700">
                              Rp {rec.nilaiBukuSesudah.toLocaleString('id-ID')}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{rec.idJurnal}</td>
                            <td className="py-2.5 px-3 text-center">
                              <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded-full">
                                Posted
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 text-center text-slate-400 rounded-2xl border border-slate-200">
              Pilih aset terlebih dahulu.
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* --- TAB 4: PELEPASAN & WRITE-OFF (DISPOSAL) --- */}
      {/* ======================================================== */}
      {activeTab === 'disposal' && (
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h4 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-rose-600" />
              Pelepasan & Penjualan Aktiva Tetap (Asset Disposal)
            </h4>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Ketika mesin jahit atau armada operasional dijual atau rusak total, sistem akan menghapus nilai perolehan dan akumulasi depresiasi dari neraca, serta mencatat laba atau rugi pelepasan aset secara otomatis.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-black uppercase tracking-wider text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Kode & Nama Aset</th>
                    <th className="py-3 px-3">Kategori</th>
                    <th className="py-3 px-3">Tgl Pelepasan</th>
                    <th className="py-3 px-3 text-right">Harga Jual / Nilai Lepas</th>
                    <th className="py-3 px-3 text-right">Nilai Buku Saat Lepas</th>
                    <th className="py-3 px-3 text-right">Laba / Rugi Pelepasan</th>
                    <th className="py-3 px-3">Alasan Pelepasan</th>
                    <th className="py-3 px-4 text-center">Status Jurnal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assets.filter(a => a.status === 'DILEPAS').length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400">
                        <TrendingDown className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">Belum ada aset yang dilepas atau dijual.</p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          Untuk melepas aset, buka tab Daftar Aset dan klik ikon Pelepasan Aset.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    assets.filter(a => a.status === 'DILEPAS').map(a => {
                      const labaRugi = a.labaRugiPelepasan || 0;
                      return (
                        <tr key={a.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-bold text-slate-800">
                            {a.namaAset}
                            <span className="block font-mono text-[10px] text-slate-400">{a.kodeAset}</span>
                          </td>
                          <td className="py-3 px-3 text-slate-600">{a.kategori}</td>
                          <td className="py-3 px-3 font-mono text-[11px] text-slate-600">{a.tanggalPelepasan}</td>
                          <td className="py-3 px-3 text-right font-bold text-slate-800">
                            Rp {(a.hargaPelepasan || 0).toLocaleString('id-ID')}
                          </td>
                          <td className="py-3 px-3 text-right text-slate-600">
                            Rp {(a.hargaPerolehan - a.akumulasiPenyusutan).toLocaleString('id-ID')}
                          </td>
                          <td className="py-3 px-3 text-right font-black">
                            {labaRugi >= 0 ? (
                              <span className="text-emerald-700">+ Rp {labaRugi.toLocaleString('id-ID')} (Laba)</span>
                            ) : (
                              <span className="text-rose-600">- Rp {Math.abs(labaRugi).toLocaleString('id-ID')} (Rugi)</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-slate-600 max-w-xs truncate">{a.alasanPelepasan || '-'}</td>
                          <td className="py-3 px-4 text-center">
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-700 rounded-full">
                              Jurnal Diposting
                            </span>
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

      {/* ======================================================== */}
      {/* --- MODAL DAFTARKAN / EDIT AKTIVA TETAP --- */}
      {/* ======================================================== */}
      {isAssetModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden my-8">
            <div className="p-6 bg-gradient-to-r from-indigo-700 to-indigo-800 text-white flex justify-between items-center">
              <div>
                <h3 className="text-lg font-black tracking-tight">
                  {isEditingAsset ? 'Edit Data Aktiva Tetap' : 'Daftarkan Aktiva Tetap Baru'}
                </h3>
                <p className="text-xs text-indigo-100 mt-0.5">
                  Masukkan spesifikasi aset konveksi, harga perolehan, umur ekonomis, dan mapping kode akun.
                </p>
              </div>
              <button
                onClick={() => setIsAssetModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitAsset} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kode Aset <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formKode}
                    onChange={e => setFormKode(e.target.value.toUpperCase())}
                    placeholder="Contoh: AST-001"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kategori Aset <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formKategori}
                    onChange={e => handleCategoryChange(e.target.value as FixedAssetKategori)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="Mesin & Peralatan Konveksi">Mesin & Peralatan Konveksi</option>
                    <option value="Kendaraan Operasional">Kendaraan Operasional</option>
                    <option value="Peralatan & Komputer Kantor">Peralatan & Komputer Kantor</option>
                    <option value="Gedung & Bangunan">Gedung & Bangunan</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Aktiva Tetap <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formNama}
                  onChange={e => setFormNama(e.target.value)}
                  placeholder="Contoh: Mesin Jahit High Speed Typical GC6150MD (Unit 2)"
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tanggal Perolehan <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formTanggalPerolehan}
                    onChange={e => setFormTanggalPerolehan(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Harga Perolehan (Rp) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formHargaPerolehan || ''}
                    onChange={e => setFormHargaPerolehan(Number(e.target.value))}
                    placeholder="0"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nilai Residu (Sisa) (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formNilaiResidu || ''}
                    onChange={e => setFormNilaiResidu(Number(e.target.value))}
                    placeholder="0"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Umur Ekonomis (Tahun)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={formUmurTahun}
                    onChange={e => {
                      const yr = Number(e.target.value);
                      setFormUmurTahun(yr);
                      setFormUmurBulan(yr * 12);
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Umur Ekonomis (Bulan Total)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formUmurBulan}
                    onChange={e => setFormUmurBulan(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              {/* Kalkulasi Otomatis Preview Beban Susut Per Bulan */}
              {formHargaPerolehan > 0 && formUmurBulan > 0 && (
                <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl text-xs text-indigo-900 flex justify-between items-center">
                  <span>Estimasi Beban Penyusutan Bulanan:</span>
                  <strong className="text-sm text-indigo-700 font-black">
                    Rp {Math.round((formHargaPerolehan - formNilaiResidu) / formUmurBulan).toLocaleString('id-ID')} / bulan
                  </strong>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Lokasi / Unit Pabrik</label>
                  <input
                    type="text"
                    value={formLokasi}
                    onChange={e => setFormLokasi(e.target.value)}
                    placeholder="Contoh: Line Jahit 1 (Lantai 1)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Penanggung Jawab (PIC)</label>
                  <input
                    type="text"
                    value={formPenanggungJawab}
                    onChange={e => setFormPenanggungJawab(e.target.value)}
                    placeholder="Contoh: Budi (Kepala Jahit)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              {/* Mapping Akun COA Section */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <h5 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                  Mapping Kode Akun (COA) untuk Jurnal Aset Ini
                </h5>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Akun Aset (Debit)</label>
                    <select
                      value={formAkunAset}
                      onChange={e => setFormAkunAset(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold bg-white"
                    >
                      {akunList.filter(a => a.headerDetail !== 'Header' && (a.kategori === 'Aset' || a.kode.startsWith('1'))).map(a => (
                        <option key={a.kode} value={a.kode}>{a.kode} - {a.nama}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Akun Akumulasi Susut (Kredit)</label>
                    <select
                      value={formAkunAkumulasi}
                      onChange={e => setFormAkunAkumulasi(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold bg-white"
                    >
                      {akunList.filter(a => a.headerDetail !== 'Header' && (a.kategori === 'Aset' || a.kode.startsWith('1'))).map(a => (
                        <option key={a.kode} value={a.kode}>{a.kode} - {a.nama}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Akun Beban Penyusutan (Debit)</label>
                    <select
                      value={formAkunBeban}
                      onChange={e => setFormAkunBeban(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold bg-white"
                    >
                      {akunList.filter(a => a.headerDetail !== 'Header' && (a.kategori === 'Beban' || a.kode.startsWith('5'))).map(a => (
                        <option key={a.kode} value={a.kode}>{a.kode} - {a.nama}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Opsi Jurnal Perolehan (Hanya saat tambah baru) */}
              {!isEditingAsset && (
                <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="buatJurnalBeli"
                      checked={formBuatJurnalBeli}
                      onChange={e => setFormBuatJurnalBeli(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <label htmlFor="buatJurnalBeli" className="text-xs font-bold text-emerald-950 cursor-pointer">
                      Catat Jurnal Pembelian / Perolehan Aset Otomatis
                    </label>
                  </div>

                  {formBuatJurnalBeli && (
                    <div className="pl-6 space-y-1">
                      <label className="block text-[11px] font-bold text-emerald-900">
                        Sumber Dana Pembelian (Akun Kas / Bank / Hutang Kredit)
                      </label>
                      <select
                        value={formAkunSumberDana}
                        onChange={e => setFormAkunSumberDana(e.target.value)}
                        className="w-full border border-emerald-300 rounded-lg px-2.5 py-1.5 text-xs font-bold bg-white"
                      >
                        {akunList.filter(a => a.headerDetail !== 'Header' && (a.kode.startsWith('11') || a.kode.startsWith('21'))).map(a => (
                          <option key={a.kode} value={a.kode}>{a.kode} - {a.nama} ({a.kategori})</option>
                        ))}
                      </select>
                      <span className="text-[10px] text-emerald-700">
                        Jurnal: Debet [{formAkunAset}] sebesar Rp {formHargaPerolehan.toLocaleString('id-ID')} dan Kredit [{formAkunSumberDana}]
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Catatan Tambahan</label>
                <textarea
                  rows={2}
                  value={formKeterangan}
                  onChange={e => setFormKeterangan(e.target.value)}
                  placeholder="Informasi garansi, nomor seri, supplier mesin, dsb."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAssetModalOpen(false)}
                  className="px-4 py-2.5 border border-slate-300 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition shadow-md"
                >
                  {isLoading ? 'Menyimpan...' : isEditingAsset ? 'Simpan Perubahan' : 'Daftarkan Aset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* --- MODAL PELEPASAN ASET (DISPOSAL) --- */}
      {/* ======================================================== */}
      {isDisposalModalOpen && selectedAssetForAction && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-rose-700 to-rose-800 text-white flex justify-between items-center">
              <div>
                <h3 className="text-lg font-black tracking-tight">Pelepasan / Penjualan Aktiva Tetap</h3>
                <p className="text-xs text-rose-100 mt-0.5">
                  Aset #{selectedAssetForAction.kodeAset} - {selectedAssetForAction.namaAset}
                </p>
              </div>
              <button
                onClick={() => setIsDisposalModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitDisposal} className="p-6 space-y-4">
              {/* Ringkasan Nilai Aset */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Harga Perolehan Awal:</span>
                  <span className="font-bold text-slate-800">
                    Rp {selectedAssetForAction.hargaPerolehan.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Akumulasi Penyusutan Berjalan:</span>
                  <span className="font-bold text-rose-600">
                    Rp {selectedAssetForAction.akumulasiPenyusutan.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200 text-sm">
                  <span className="font-bold text-slate-800">Nilai Buku Bersih (NBV):</span>
                  <span className="font-black text-emerald-700">
                    Rp {selectedAssetForAction.nilaiBuku.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tanggal Pelepasan <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={dispTanggal}
                    onChange={e => setDispTanggal(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-rose-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Harga Jual / Penerimaan Kas (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={dispHargaJual}
                    onChange={e => setDispHargaJual(Number(e.target.value))}
                    placeholder="0 (jika write-off rusak total)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-rose-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Akun Penerimaan Kas / Bank
                </label>
                <select
                  value={dispAkunKas}
                  onChange={e => setDispAkunKas(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold bg-white text-slate-800 focus:ring-2 focus:ring-rose-500 outline-none"
                >
                  {akunList.filter(a => a.headerDetail !== 'Header' && a.kode.startsWith('11')).map(a => (
                    <option key={a.kode} value={a.kode}>{a.kode} - {a.nama}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Alasan Pelepasan</label>
                <input
                  type="text"
                  required
                  value={dispAlasan}
                  onChange={e => setDispAlasan(e.target.value)}
                  placeholder="Misal: Dijual bekas ke pihak ketiga / Rusak total"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-rose-500 outline-none"
                />
              </div>

              {/* Kalkulasi Real-time Laba / Rugi */}
              {(() => {
                const selisih = dispHargaJual - selectedAssetForAction.nilaiBuku;
                return (
                  <div className={`p-4 rounded-xl text-xs font-bold ${
                    selisih >= 0
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-rose-50 text-rose-900 border border-rose-200'
                  }`}>
                    <div className="flex justify-between items-center">
                      <span>Estimasi Pengakuan {selisih >= 0 ? 'Laba Pelepasan (Akun 4201)' : 'Rugi Pelepasan (Akun 5207)'}:</span>
                      <span className="text-sm font-black">
                        Rp {Math.abs(selisih).toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                );
              })()}

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsDisposalModalOpen(false)}
                  className="px-4 py-2.5 border border-slate-300 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition shadow-md"
                >
                  {isLoading ? 'Memproses...' : 'Proses Pelepasan & Posting Jurnal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* --- CONFIRMATION MODALS --- */}
      {/* ======================================================== */}
      {/* Confirm Delete Asset */}
      <ConfirmModal
        isOpen={confirmDeleteModal.isOpen}
        title="Hapus Aktiva Tetap"
        message={`Apakah Anda yakin ingin menghapus aset '${confirmDeleteModal.asset?.namaAset}' (${confirmDeleteModal.asset?.kodeAset})? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Hapus Aset"
        cancelText="Batal"
        type="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteModal({ isOpen: false, asset: null })}
      />

      {/* Confirm Execute Monthly Depreciation */}
      {confirmDeprModal.isOpen && confirmDeprModal.preview && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-100 text-indigo-700 rounded-2xl">
                <RotateCcw className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-black text-slate-800">Konfirmasi Posting Penyusutan</h4>
                <p className="text-xs text-slate-500">Periode: {confirmDeprModal.preview.periodeLabel}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Anda akan memposting jurnal beban penyusutan untuk <strong>{confirmDeprModal.preview.items.length} aktiva tetap</strong> dengan total nominal:
            </p>

            <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl text-center">
              <div className="text-xs text-indigo-700 font-bold uppercase tracking-wider">Total Beban Penyusutan</div>
              <div className="text-2xl font-black text-indigo-900 mt-1">
                Rp {confirmDeprModal.preview.totalDepresiasi.toLocaleString('id-ID')}
              </div>
              <div className="text-[11px] text-indigo-600 mt-1">
                Tanggal Jurnal: {confirmDeprModal.preview.tanggalJurnal}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeprModal({ isOpen: false, preview: null })}
                className="px-4 py-2.5 border border-slate-300 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isLoading}
                onClick={handleExecuteDepreciation}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition shadow-md"
              >
                {isLoading ? 'Memproses...' : 'Ya, Posting Jurnal'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Rollback Depreciation Run */}
      {confirmRollbackModal.isOpen && confirmRollbackModal.run && (
        <ConfirmModal
          isOpen={confirmRollbackModal.isOpen}
          title="Batalkan / Rollback Penyusutan"
          message={`Apakah Anda yakin ingin membatalkan penyusutan periode '${confirmRollbackModal.run.periodeLabel}' sebesar Rp ${confirmRollbackModal.run.totalNominalPenyusutan.toLocaleString('id-ID')}? Jurnal penyusutan akan di-void dan nilai buku aset akan dikembalikan.`}
          confirmText="Batalkan Penyusutan"
          cancelText="Kembali"
          type="warning"
          onConfirm={handleRollbackRun}
          onCancel={() => setConfirmRollbackModal({ isOpen: false, run: null })}
        />
      )}
    </div>
  );
};
