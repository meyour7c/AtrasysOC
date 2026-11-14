import React, { useState, useEffect } from 'react';
import { ParameterItem, AkunItem, SecuritySettings, CompanyProfile, AccountMapping, PeriodLockSettings, PeriodClosingHistory } from '../../types';
import {
  getParameterList,
  simpanParameter,
  hapusParameter,
  hapusDummyJenisBahan,
  getListAkun,
  simpanAkun,
  hapusAkun,
  getSecuritySettings,
  saveSecuritySettings,
  getCompanyProfile,
  saveCompanyProfile,
  getAccountMapping,
  saveAccountMapping,
  pushAllToFirestore,
  hasPermission,
  createApprovalRequest,
  getPeriodLockSettings,
  savePeriodLockSettings,
  getPeriodClosingHistory,
  previewTutupBuku,
  prosesTutupBuku,
  bukaKunciPeriode
} from '../../services/store';
import { getDatabaseConfig, DatabaseProvider } from '../../services/db-config';
import {
  getFirebaseConfig,
  isUsingCustomConfig,
  saveCustomFirebaseConfig,
  resetFirebaseConfig,
  testFirestoreConnection
} from '../../lib/firebase';
import {
  Plus,
  ArrowLeft,
  Edit3,
  Trash2,
  Tag,
  BookOpen,
  ShieldCheck,
  Clock,
  Save,
  Building2,
  Upload,
  Image as ImageIcon,
  X,
  Sliders,
  RefreshCw,
  Database,
  Wifi,
  WifiOff,
  CloudUpload,
  Server,
  AlertCircle,
  CheckCircle2,
  Printer,
  FileText,
  CheckSquare,
  Lock,
  Unlock,
  Calendar,
  CalendarCheck,
  RotateCcw,
  History,
  DollarSign,
  AlertTriangle,
  Check,
  Truck
} from 'lucide-react';
import { ConfirmModal } from '../ConfirmModal';

interface ParameterViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  currentUserRole?: string;
  currentUserName?: string;
}

export const ParameterView: React.FC<ParameterViewProps> = ({
  showToast,
  currentUserRole,
  currentUserName
}) => {
  // Main Tab State
  const [activeTab, setActiveTab] = useState<'parameter' | 'akun' | 'mapping' | 'company' | 'security' | 'closing' | 'database'>('parameter');
  const [mode, setMode] = useState<'list' | 'form'>('list');

  // --- TUTUP BUKU & KUNCI PERIODE (PERIOD CLOSING & LOCK) STATES ---
  const [lockSettings, setLockSettings] = useState<PeriodLockSettings>(() => getPeriodLockSettings());
  const [lockIsActive, setLockIsActive] = useState<boolean>(false);
  const [lockDateVal, setLockDateVal] = useState<string>('');
  const [lockReasonVal, setLockReasonVal] = useState<string>('');
  const [closingType, setClosingType] = useState<'BULANAN' | 'TAHUNAN'>('BULANAN');
  const [closingYear, setClosingYear] = useState<number>(() => new Date().getFullYear());
  const [closingMonth, setClosingMonth] = useState<number>(() => {
    const curMonth = new Date().getMonth() + 1;
    return curMonth === 1 ? 12 : curMonth - 1;
  });
  const [closingAkunLaba, setClosingAkunLaba] = useState<string>('3102');
  const [closingMemo, setClosingMemo] = useState<string>('');
  const [closingHistory, setClosingHistory] = useState<PeriodClosingHistory[]>([]);
  const [closingPreview, setClosingPreview] = useState<ReturnType<typeof previewTutupBuku> | null>(null);
  const [isConfirmCloseModalOpen, setIsConfirmCloseModalOpen] = useState<boolean>(false);
  const [reopenModal, setReopenModal] = useState<{
    isOpen: boolean;
    historyId: string;
    periodLabel: string;
    reason: string;
  }>({ isOpen: false, historyId: '', periodLabel: '', reason: '' });

  // --- PARAMETER STATES ---
  const [paramList, setParamList] = useState<ParameterItem[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [isEditParam, setIsEditParam] = useState<boolean>(false);
  const [oldKategori, setOldKategori] = useState<string>('');
  const [oldNilai, setOldNilai] = useState<string>('');
  const [kategori, setKategori] = useState<string>('');
  const [nilai, setNilai] = useState<string>('');
  const [inisial, setInisial] = useState<string>('');
  const [keterangan, setKeterangan] = useState<string>('');
  const [kodeAkunParam, setKodeAkunParam] = useState<string>('');
  const [opsiDirectParam, setOpsiDirectParam] = useState<'hpp' | 'info'>('hpp');

  // --- AKUN STATES ---
  const [akunList, setAkunList] = useState<AkunItem[]>([]);
  const [filterAkunKategori, setFilterAkunKategori] = useState<string>('ALL');
  const [isEditAkun, setIsEditAkun] = useState<boolean>(false);
  const [oldKodeAkun, setOldKodeAkun] = useState<string>('');
  const [kodeAkun, setKodeAkun] = useState<string>('');
  const [namaAkun, setNamaAkun] = useState<string>('');
  const [kategoriAkun, setKategoriAkun] = useState<string>('Aset');
  const [posLaporan, setPosLaporan] = useState<string>('Neraca');
  const [saldoNormal, setSaldoNormal] = useState<string>('Debit');
  const [headerDetail, setHeaderDetail] = useState<'Header' | 'Detail'>('Detail');
  const [parentKode, setParentKode] = useState<string>('');
  const [isCoaPrintModalOpen, setIsCoaPrintModalOpen] = useState<boolean>(false);
  const [printCoaFilter, setPrintCoaFilter] = useState<string>('ALL');
  const [printGroupByKategori, setPrintGroupByKategori] = useState<boolean>(true);

  // --- COMPANY PROFILE STATES ---
  const [namaPerusahaan, setNamaPerusahaan] = useState<string>('');
  const [alamat, setAlamat] = useState<string>('');
  const [noTelepon, setNoTelepon] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [website, setWebsite] = useState<string>('');
  const [rekeningBank, setRekeningBank] = useState<string>('');
  const [catatanInvoice, setCatatanInvoice] = useState<string>('');
  const [logoUrl, setLogoUrl] = useState<string>('');

  // --- SECURITY SETTINGS STATES ---
  const [enableIdleTimeout, setEnableIdleTimeout] = useState<boolean>(true);
  const [idleTimeoutMinutes, setIdleTimeoutMinutes] = useState<number>(10);

  // --- ACCOUNT MAPPING STATES ---
  const [mapPendapatan, setMapPendapatan] = useState<string>('4101');
  const [mapPiutang, setMapPiutang] = useState<string>('1104');
  const [mapPersediaan, setMapPersediaan] = useState<string>('1105.01');
  const [mapPersediaanSetengahJadi, setMapPersediaanSetengahJadi] = useState<string>('1105.02');
  const [mapPersediaanBDP, setMapPersediaanBDP] = useState<string>('1105.03');
  const [mapPersediaanBarangJadi, setMapPersediaanBarangJadi] = useState<string>('1105.04');
  const [mapHPP, setMapHPP] = useState<string>('5101');
  const [mapHutang, setMapHutang] = useState<string>('2101');
  const [mapKasUtama, setMapKasUtama] = useState<string>('1101');
  // Fixed Assets COA Mappings
  const [mapAsetMesin, setMapAsetMesin] = useState<string>('1201');
  const [mapAkumulasiMesin, setMapAkumulasiMesin] = useState<string>('1202');
  const [mapBebanMesin, setMapBebanMesin] = useState<string>('5204');
  const [mapAsetKendaraan, setMapAsetKendaraan] = useState<string>('1203');
  const [mapAkumulasiKendaraan, setMapAkumulasiKendaraan] = useState<string>('1204');
  const [mapBebanKendaraan, setMapBebanKendaraan] = useState<string>('5205');
  const [mapAsetKantor, setMapAsetKantor] = useState<string>('1205');
  const [mapAkumulasiKantor, setMapAkumulasiKantor] = useState<string>('1206');
  const [mapBebanKantor, setMapBebanKantor] = useState<string>('5206');

  // --- DATABASE CONFIG STATES ---
  const [activeProvider, setActiveProvider] = useState<DatabaseProvider>('firestore');
  const activeDbConfig = getFirebaseConfig();
  const [isCustomDb, setIsCustomDb] = useState<boolean>(isUsingCustomConfig());
  const [dbProjectId, setDbProjectId] = useState<string>(activeDbConfig.projectId || '');
  const [dbAppId, setDbAppId] = useState<string>(activeDbConfig.appId || '');
  const [dbApiKey, setDbApiKey] = useState<string>(activeDbConfig.apiKey || '');
  const [dbAuthDomain, setDbAuthDomain] = useState<string>(activeDbConfig.authDomain || '');
  const [dbFirestoreDatabaseId, setDbFirestoreDatabaseId] = useState<string>(activeDbConfig.firestoreDatabaseId || '');
  const [dbStorageBucket, setDbStorageBucket] = useState<string>(activeDbConfig.storageBucket || '');
  const [dbMessagingSenderId, setDbMessagingSenderId] = useState<string>(activeDbConfig.messagingSenderId || '');

  useEffect(() => {
    getDatabaseConfig().then(cfg => {
      if (cfg && cfg.provider) setActiveProvider(cfg.provider);
    });

    const handleProviderChanged = (e: any) => {
      if (e?.detail?.provider) {
        setActiveProvider(e.detail.provider);
      } else {
        getDatabaseConfig().then(cfg => {
          if (cfg && cfg.provider) setActiveProvider(cfg.provider);
        });
      }
    };

    window.addEventListener('db_provider_changed', handleProviderChanged);
    return () => {
      window.removeEventListener('db_provider_changed', handleProviderChanged);
    };
  }, []);

  // Pastikan jika Supabase sedang aktif, tab setting database di Parameter tidak dapat dibuka
  useEffect(() => {
    if (activeProvider === 'supabase' && activeTab === 'database') {
      setActiveTab('parameter');
    }
  }, [activeProvider, activeTab]);

  const [testResult, setTestResult] = useState<{ loading: boolean; success?: boolean; message?: string }>({
    loading: false
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Helper function to handle image file upload and compression for logo/favicon
  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('File harus berupa gambar (PNG, JPG, SVG, WebP)', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 256; // Max 256x256 for tab icon/favicon
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/png');
          setLogoUrl(compressedDataUrl);
          showToast('Gambar logo berhasil dimuat!', 'success');
        } else {
          setLogoUrl(event.target?.result as string);
        }
      };
      img.onerror = () => {
        showToast('Gagal memproses gambar logo.', 'error');
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // --- MODALS ---
  const [deleteParamModal, setDeleteParamModal] = useState<{
    isOpen: boolean;
    item: ParameterItem | null;
  }>({ isOpen: false, item: null });
  const [isConfirmDeleteDummyBahan, setIsConfirmDeleteDummyBahan] = useState<boolean>(false);

  const [deleteAkunModal, setDeleteAkunModal] = useState<{
    isOpen: boolean;
    item: AkunItem | null;
  }>({ isOpen: false, item: null });

  const loadAllData = () => {
    setParamList(getParameterList());
    setAkunList(getListAkun());
    const sec = getSecuritySettings();
    setEnableIdleTimeout(sec.enableIdleTimeout);
    setIdleTimeoutMinutes(sec.idleTimeoutMinutes);

    const comp = getCompanyProfile();
    setNamaPerusahaan(comp.namaPerusahaan || '');
    setAlamat(comp.alamat || '');
    setNoTelepon(comp.noTelepon || '');
    setEmail(comp.email || '');
    setWebsite(comp.website || '');
    setRekeningBank(comp.rekeningBank || '');
    setCatatanInvoice(comp.catatanInvoice || '');
    setLogoUrl(comp.logoUrl || '');

    const mapConfig = getAccountMapping();
    setMapPendapatan(mapConfig.pendapatanPenjualan || '4101');
    setMapPiutang(mapConfig.piutangUsaha || '1104');
    setMapPersediaan(mapConfig.persediaanBahan || '1105.01');
    setMapPersediaanSetengahJadi(mapConfig.persediaanBarangSetengahJadi || '1105.02');
    setMapPersediaanBDP(mapConfig.persediaanBDP || '1105.03');
    setMapPersediaanBarangJadi(mapConfig.persediaanBarangJadi || '1105.04');
    setMapHPP(mapConfig.bebanHPP || '5101');
    setMapHutang(mapConfig.hutangUsaha || '2101');
    setMapKasUtama(mapConfig.kasUtama || '1101');
    setMapAsetMesin(mapConfig.asetPeralatanMesin || '1201');
    setMapAkumulasiMesin(mapConfig.akumulasiPenyusutanMesin || '1202');
    setMapBebanMesin(mapConfig.bebanPenyusutanMesin || '5204');
    setMapAsetKendaraan(mapConfig.asetKendaraan || '1203');
    setMapAkumulasiKendaraan(mapConfig.akumulasiPenyusutanKendaraan || '1204');
    setMapBebanKendaraan(mapConfig.bebanPenyusutanKendaraan || '5205');
    setMapAsetKantor(mapConfig.asetInventarisKantor || '1205');
    setMapAkumulasiKantor(mapConfig.akumulasiPenyusutanKantor || '1206');
    setMapBebanKantor(mapConfig.bebanPenyusutanKantor || '5206');

    // Load Period Lock & Closing History
    const lock = getPeriodLockSettings();
    setLockSettings(lock);
    setLockIsActive(lock.isLocked);
    setLockDateVal(lock.lockDate || '');
    setLockReasonVal(lock.lockReason || '');
    setClosingHistory(getPeriodClosingHistory());
  };

  // Auto-refresh preview when closing options change
  useEffect(() => {
    if (activeTab === 'closing') {
      try {
        const res = previewTutupBuku({
          tipe: closingType,
          tahun: Number(closingYear) || new Date().getFullYear(),
          bulan: closingType === 'BULANAN' ? Number(closingMonth) : 0
        });
        setClosingPreview(res);
      } catch (err) {
        console.error('Closing preview error:', err);
      }
    }
  }, [activeTab, closingType, closingYear, closingMonth]);

  const handleSaveLockSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (lockIsActive && !lockDateVal) {
      showToast('Tanggal kunci transaksi wajib diisi saat kunci periode aktif.', 'error');
      return;
    }
    setIsLoading(true);
    const res = savePeriodLockSettings({
      isLocked: lockIsActive,
      lockDate: lockDateVal,
      lockReason: lockReasonVal || (lockIsActive ? `Kunci manual s/d ${lockDateVal}` : 'Kunci periode dinonaktifkan')
    }, currentUserName || currentUserRole || 'Admin');
    setIsLoading(false);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadAllData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleQuickLockPrevMonth = () => {
    const now = new Date();
    const firstOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastOfPrevMonth = new Date(firstOfThisMonth.getTime() - 86400000);
    const y = lastOfPrevMonth.getFullYear();
    const m = String(lastOfPrevMonth.getMonth() + 1).padStart(2, '0');
    const d = String(lastOfPrevMonth.getDate()).padStart(2, '0');
    const computedDate = `${y}-${m}-${d}`;
    setLockDateVal(computedDate);
    setLockIsActive(true);
    setLockReasonVal(`Kunci s/d Akhir Bulan Kemarin (${d}/${m}/${y})`);
    showToast(`Tanggal kunci diset ke akhir bulan lalu: ${computedDate}. Klik Simpan untuk menerapkan.`, 'info');
  };

  const handleQuickLockPrevYear = () => {
    const prevYear = new Date().getFullYear() - 1;
    const computedDate = `${prevYear}-12-31`;
    setLockDateVal(computedDate);
    setLockIsActive(true);
    setLockReasonVal(`Kunci s/d Akhir Tahun Buku ${prevYear}`);
    showToast(`Tanggal kunci diset ke akhir tahun lalu: ${computedDate}. Klik Simpan untuk menerapkan.`, 'info');
  };

  const handleQuickUnlock = () => {
    setLockIsActive(false);
    showToast('Kunci transaksi dinonaktifkan. Klik Simpan untuk menerapkan perubahan.', 'info');
  };

  const handleExecuteTutupBuku = () => {
    setIsLoading(true);
    const res = prosesTutupBuku({
      tipe: closingType,
      tahun: Number(closingYear) || new Date().getFullYear(),
      bulan: closingType === 'BULANAN' ? Number(closingMonth) : 0,
      akunLabaDitahan: closingAkunLaba || '3102',
      catatan: closingMemo,
      closedBy: currentUserName || currentUserRole || 'Admin'
    });
    setIsLoading(false);
    setIsConfirmCloseModalOpen(false);

    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadAllData();
      // Re-trigger preview for next period
      try {
        const nextRes = previewTutupBuku({
          tipe: closingType,
          tahun: Number(closingYear) || new Date().getFullYear(),
          bulan: closingType === 'BULANAN' ? Number(closingMonth) : 0
        });
        setClosingPreview(nextRes);
      } catch (e) {}
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleConfirmReopen = () => {
    if (!reopenModal.historyId) return;
    if (!reopenModal.reason.trim()) {
      showToast('Wajib memberikan alasan pembukaan kembali periode!', 'error');
      return;
    }
    setIsLoading(true);
    const res = bukaKunciPeriode({
      closingId: reopenModal.historyId,
      alasan: reopenModal.reason.trim(),
      reopenedBy: currentUserName || currentUserRole || 'Admin'
    });
    setIsLoading(false);
    setReopenModal({ isOpen: false, historyId: '', periodLabel: '', reason: '' });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadAllData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleSaveMapping = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const res = saveAccountMapping({
      pendapatanPenjualan: mapPendapatan,
      piutangUsaha: mapPiutang,
      persediaanBahan: mapPersediaan,
      persediaanBarangSetengahJadi: mapPersediaanSetengahJadi,
      persediaanBDP: mapPersediaanBDP,
      persediaanBarangJadi: mapPersediaanBarangJadi,
      bebanHPP: mapHPP,
      hutangUsaha: mapHutang,
      kasUtama: mapKasUtama,
      asetPeralatanMesin: mapAsetMesin,
      akumulasiPenyusutanMesin: mapAkumulasiMesin,
      bebanPenyusutanMesin: mapBebanMesin,
      asetKendaraan: mapAsetKendaraan,
      akumulasiPenyusutanKendaraan: mapAkumulasiKendaraan,
      bebanPenyusutanKendaraan: mapBebanKendaraan,
      asetInventarisKantor: mapAsetKantor,
      akumulasiPenyusutanKantor: mapAkumulasiKantor,
      bebanPenyusutanKantor: mapBebanKantor
    });
    setIsLoading(false);
    if (res.status === 'success') {
      showToast(res.message, 'success');
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleResetMappingDefault = () => {
    setMapPendapatan('4101');
    setMapPiutang('1104');
    setMapPersediaan('1105.01');
    setMapPersediaanSetengahJadi('1105.02');
    setMapPersediaanBDP('1105.03');
    setMapPersediaanBarangJadi('1105.04');
    setMapHPP('5101');
    setMapHutang('2101');
    setMapKasUtama('1101');
    setMapAsetMesin('1201');
    setMapAkumulasiMesin('1202');
    setMapBebanMesin('5204');
    setMapAsetKendaraan('1203');
    setMapAkumulasiKendaraan('1204');
    setMapBebanKendaraan('5205');
    setMapAsetKantor('1205');
    setMapAkumulasiKantor('1206');
    setMapBebanKantor('5206');
    showToast('Mapping di-reset ke kode akun standar default. Klik Simpan untuk menerapkan.', 'info');
  };

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const res = saveCompanyProfile({
      namaPerusahaan,
      alamat,
      noTelepon,
      email,
      website,
      rekeningBank,
      catatanInvoice,
      logoUrl
    });
    setIsLoading(false);
    if (res.status === 'success') {
      showToast(res.message, 'success');
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const res = saveSecuritySettings({
      enableIdleTimeout,
      idleTimeoutMinutes: Number(idleTimeoutMinutes) || 10
    });
    setIsLoading(false);
    if (res.status === 'success') {
      showToast(res.message, 'success');
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleTestDbConnection = async () => {
    setTestResult({ loading: true });
    const res = await testFirestoreConnection();
    setTestResult({ loading: false, success: res.success, message: res.message });
    if (res.success) {
      showToast(res.message, 'success');
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleSaveCustomDbConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dbProjectId || !dbApiKey) {
      showToast('Project ID dan API Key wajib diisi!', 'error');
      return;
    }
    saveCustomFirebaseConfig({
      projectId: dbProjectId.trim(),
      appId: dbAppId.trim(),
      apiKey: dbApiKey.trim(),
      authDomain: dbAuthDomain.trim() || `${dbProjectId.trim()}.firebaseapp.com`,
      firestoreDatabaseId: dbFirestoreDatabaseId.trim() || undefined,
      storageBucket: dbStorageBucket.trim() || undefined,
      messagingSenderId: dbMessagingSenderId.trim() || undefined
    });
    showToast('Konfigurasi database berhasil disimpan. Mengunduh ulang koneksi...', 'success');
  };

  const handleResetDbConfig = () => {
    resetFirebaseConfig();
    showToast('Konfigurasi database dikembalikan ke nilai default bawaan system.', 'info');
  };

  const handleSyncAllToCloud = async () => {
    setIsLoading(true);
    try {
      await pushAllToFirestore();
      showToast('Seluruh data lokal berhasil di-upload & disinkronkan ke Firestore Database!', 'success');
    } catch (e: any) {
      showToast(`Gagal meng-upload data ke Firestore: ${e?.message || String(e)}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
    const handleUpdate = () => loadAllData();
    window.addEventListener('store_updated', handleUpdate);
    return () => window.removeEventListener('store_updated', handleUpdate);
  }, []);

  // Filtered Lists
  const filteredParams =
    filterCategory === 'ALL'
      ? paramList
      : paramList.filter(p => p.Kategori_Parameter === filterCategory);

  const filteredAkuns =
    filterAkunKategori === 'ALL'
      ? akunList
      : akunList.filter(a => a.kategori === filterAkunKategori);

  // --- HANDLERS PARAMETER ---
  const handleOpenAddParam = () => {
    setIsEditParam(false);
    setOldKategori('');
    setOldNilai('');
    setKategori('');
    setNilai('');
    setInisial('');
    setKeterangan('');
    setKodeAkunParam('');
    setOpsiDirectParam('hpp');
    setMode('form');
  };

  const handleOpenEditParam = (item: ParameterItem) => {
    setIsEditParam(true);
    setOldKategori(item.Kategori_Parameter);
    setOldNilai(item.Nilai_Parameter);
    setKategori(item.Kategori_Parameter);
    setNilai(item.Nilai_Parameter);
    setInisial(item.Inisial !== '-' ? item.Inisial : '');
    setKeterangan(item.Keterangan !== '-' ? item.Keterangan : '');
    setKodeAkunParam(item.Kode_Akun || '');
    setOpsiDirectParam(item.Opsi_Direct || 'hpp');
    setMode('form');
  };

  const handleSubmitParam = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const payloadData = {
      isEdit: isEditParam,
      oldKategori,
      oldNilai,
      kategori,
      nilai,
      inisial: inisial.toUpperCase(),
      keterangan,
      kodeAkun: kodeAkunParam,
      opsiDirect: opsiDirectParam
    };

    if (isEditParam) {
      const canDirectEdit = hasPermission(currentUserRole, 'action_edit_direct');
      if (!canDirectEdit) {
        const reqRes = createApprovalRequest({
          targetType: 'PARAMETER',
          actionType: 'EDIT',
          targetId: `${oldKategori}_${oldNilai}`,
          targetTitle: `Parameter ${oldKategori} - ${oldNilai}`,
          requestedBy: currentUserName || currentUserRole || 'Staff',
          payload: payloadData
        });
        setIsLoading(false);
        showToast(reqRes.message, 'info');
        setMode('list');
        return;
      }
    }

    const res = simpanParameter(payloadData);

    setIsLoading(false);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      setKategori('');
      setNilai('');
      setInisial('');
      setKeterangan('');
      setKodeAkunParam('');
      setOpsiDirectParam('hpp');
      loadAllData();
      setMode('list');
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleDeleteParamConfirm = () => {
    if (!deleteParamModal.item) return;
    const { Kategori_Parameter, Nilai_Parameter } = deleteParamModal.item;

    const canDirectDelete = hasPermission(currentUserRole, 'action_delete_direct');
    if (!canDirectDelete) {
      const reqRes = createApprovalRequest({
        targetType: 'PARAMETER',
        actionType: 'DELETE',
        targetId: `${Kategori_Parameter}_${Nilai_Parameter}`,
        targetTitle: `Parameter ${Kategori_Parameter} - ${Nilai_Parameter}`,
        requestedBy: currentUserName || currentUserRole || 'Staff',
        payload: { kategori: Kategori_Parameter, nilai: Nilai_Parameter }
      });
      setDeleteParamModal({ isOpen: false, item: null });
      showToast(reqRes.message, 'info');
      return;
    }

    const res = hapusParameter(Kategori_Parameter, Nilai_Parameter);
    setDeleteParamModal({ isOpen: false, item: null });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadAllData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleConfirmDeleteDummyBahan = () => {
    const res = hapusDummyJenisBahan();
    setIsConfirmDeleteDummyBahan(false);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadAllData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // --- HANDLERS KODE AKUN (COA) ---
  const handleOpenAddAkun = () => {
    setIsEditAkun(false);
    setOldKodeAkun('');
    setKodeAkun('');
    setNamaAkun('');
    setKategoriAkun('Aset');
    setPosLaporan('Neraca');
    setSaldoNormal('Debit');
    setHeaderDetail('Detail');
    setParentKode('');
    setMode('form');
  };

  const handleOpenEditAkun = (item: AkunItem) => {
    setIsEditAkun(true);
    setOldKodeAkun(item.kode);
    setKodeAkun(item.kode);
    setNamaAkun(item.nama);
    setKategoriAkun(item.kategori);
    setPosLaporan(item.posLaporan || (['Aset', 'Kewajiban', 'Ekuitas'].includes(item.kategori) ? 'Neraca' : 'Laba Rugi'));
    setSaldoNormal(item.saldoNormal || (['Aset', 'Beban'].includes(item.kategori) ? 'Debit' : 'Kredit'));
    setHeaderDetail(item.headerDetail || 'Detail');
    setParentKode(item.parentKode || '');
    setMode('form');
  };

  const handleSubmitAkun = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const payloadData = {
      isEdit: isEditAkun,
      oldKode: oldKodeAkun,
      kode: kodeAkun,
      nama: namaAkun,
      kategori: kategoriAkun,
      posLaporan,
      saldoNormal,
      headerDetail,
      parentKode
    };

    if (isEditAkun) {
      const canDirectEdit = hasPermission(currentUserRole, 'action_edit_direct');
      if (!canDirectEdit) {
        const reqRes = createApprovalRequest({
          targetType: 'AKUN',
          actionType: 'EDIT',
          targetId: oldKodeAkun,
          targetTitle: `Akun COA ${oldKodeAkun} (${namaAkun})`,
          requestedBy: currentUserName || currentUserRole || 'Staff',
          payload: payloadData
        });
        setIsLoading(false);
        showToast(reqRes.message, 'info');
        setMode('list');
        return;
      }
    }

    const res = simpanAkun(payloadData);

    setIsLoading(false);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      setKodeAkun('');
      setNamaAkun('');
      loadAllData();
      setMode('list');
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleDeleteAkunConfirm = () => {
    if (!deleteAkunModal.item) return;

    const canDirectDelete = hasPermission(currentUserRole, 'action_delete_direct');
    if (!canDirectDelete) {
      const reqRes = createApprovalRequest({
        targetType: 'AKUN',
        actionType: 'DELETE',
        targetId: deleteAkunModal.item.kode,
        targetTitle: `Akun COA ${deleteAkunModal.item.kode} (${deleteAkunModal.item.nama})`,
        requestedBy: currentUserName || currentUserRole || 'Staff'
      });
      setDeleteAkunModal({ isOpen: false, item: null });
      showToast(reqRes.message, 'info');
      return;
    }

    const res = hapusAkun(deleteAkunModal.item.kode);
    setDeleteAkunModal({ isOpen: false, item: null });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadAllData();
    } else {
      showToast(res.message, 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* TAB NAVIGATION HEADER */}
      <div className="bg-white rounded-2xl p-2 border border-slate-200 shadow-sm flex flex-wrap items-center gap-2">
        <button
          onClick={() => {
            setActiveTab('parameter');
            setMode('list');
          }}
          className={`py-2.5 px-4 md:px-5 rounded-xl font-bold text-xs md:text-sm transition flex items-center gap-2 ${
            activeTab === 'parameter'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Tag className="w-4 h-4" />
          <span>1. Master Data Parameter</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('akun');
            setMode('list');
          }}
          className={`py-2.5 px-4 md:px-5 rounded-xl font-bold text-xs md:text-sm transition flex items-center gap-2 ${
            activeTab === 'akun'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>2. Master Kode Akun (COA)</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('mapping');
            setMode('list');
          }}
          className={`py-2.5 px-4 md:px-5 rounded-xl font-bold text-xs md:text-sm transition flex items-center gap-2 ${
            activeTab === 'mapping'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>3. Mapping Akun Transaksi</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('company');
            setMode('list');
          }}
          className={`py-2.5 px-4 md:px-5 rounded-xl font-bold text-xs md:text-sm transition flex items-center gap-2 ${
            activeTab === 'company'
              ? 'bg-blue-800 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>4. Profil Perusahaan</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('security');
            setMode('list');
          }}
          className={`py-2.5 px-4 md:px-5 rounded-xl font-bold text-xs md:text-sm transition flex items-center gap-2 ${
            activeTab === 'security'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>5. Keamanan & Idle Logout</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('closing');
            setMode('list');
          }}
          className={`py-2.5 px-4 md:px-5 rounded-xl font-bold text-xs md:text-sm transition flex items-center gap-2 ${
            activeTab === 'closing'
              ? 'bg-rose-700 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <CalendarCheck className="w-4 h-4" />
          <span>6. Tutup Buku & Kunci Periode</span>
          {lockIsActive ? (
            <span className="text-[10px] bg-rose-500 text-white font-bold px-1.5 py-0.5 rounded-full flex items-center gap-1">
              <Lock className="w-2.5 h-2.5" /> Terkunci
            </span>
          ) : (
            <span className="text-[10px] bg-slate-200 text-slate-600 font-bold px-1.5 py-0.5 rounded-full">
              Terbuka
            </span>
          )}
        </button>

        <button
          onClick={() => {
            if (activeProvider === 'supabase') return;
            setActiveTab('database');
            setMode('list');
          }}
          disabled={activeProvider === 'supabase'}
          title={
            activeProvider === 'supabase'
              ? 'Setting Database Firestore tidak aktif karena saat ini menggunakan Supabase Cloud. Buka menu Database & Backup Manager untuk konfigurasi database.'
              : 'Konfigurasi Parameter Database Firestore'
          }
          className={`py-2.5 px-4 md:px-5 rounded-xl font-bold text-xs md:text-sm transition flex items-center gap-2 ${
            activeProvider === 'supabase'
              ? 'opacity-40 cursor-not-allowed bg-slate-100 text-slate-400 border border-slate-200'
              : activeTab === 'database'
                ? 'bg-red-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>7. Setting Database Firestore</span>
          {activeProvider === 'supabase' ? (
            <span className="text-[10px] bg-slate-200 text-slate-600 font-bold px-2 py-0.5 rounded-full">
              Nonaktif (Supabase Aktif)
            </span>
          ) : (
            <span className="text-[10px] bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full">
              Aktif
            </span>
          )}
        </button>
      </div>

      {/* --- TAB 1: PARAMETER SISTEM --- */}
      {activeTab === 'parameter' && (
        <>
          {mode === 'list' ? (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Tag className="w-5 h-5 text-blue-600" />
                    Daftar Data Master Parameter
                  </h4>
                  <p className="text-sm text-slate-500">
                    Kelola Kategori Pemesan, Jenis Pakaian, Ukuran (Size), Jenis Bahan, dan Jasa Kirim.
                  </p>
                </div>
                <button
                  onClick={handleOpenAddParam}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm text-sm flex items-center gap-2 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Data Master</span>
                </button>
              </div>

              <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <label className="text-sm font-semibold text-slate-700">Filter Kategori:</label>
                  <select
                    value={filterCategory}
                    onChange={e => setFilterCategory(e.target.value)}
                    className="border-slate-300 rounded-xl px-3 py-2 border text-sm bg-white shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="ALL">Semua Kategori</option>
                    <option value="Kategori Pemesan">Kategori Pemesan</option>
                    <option value="Jenis Pakaian">Jenis Pakaian</option>
                    <option value="Kategori Pakaian">Kategori Pakaian (Male/Female/Kids)</option>
                    <option value="Size">Ukuran (Size)</option>
                    <option value="Jenis Bahan">Jenis Bahan</option>
                    <option value="Jasa Kirim">Jasa Kirim</option>
                    <option value="Kategori Biaya Direct">Kategori Biaya Direct</option>
                  </select>
                </div>

                {(filterCategory === 'Jenis Bahan' || filterCategory === 'ALL') && (
                  <button
                    type="button"
                    onClick={() => setIsConfirmDeleteDummyBahan(true)}
                    className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-lg border border-rose-200 flex items-center gap-1.5 transition active:scale-95 shadow-2xs"
                    title="Hapus data dummy jenis bahan bawaan: Cotton Combed 30s, Cotton Fleece, American Drill"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                    <span>Hapus Bahan Dummy</span>
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 font-semibold border-b">
                      <th className="py-3 px-6">Kategori</th>
                      <th className="py-3 px-6">Nilai Data</th>
                      <th className="py-3 px-6">Inisial</th>
                      <th className="py-3 px-6">Mapping COA</th>
                      <th className="py-3 px-6">Keterangan</th>
                      <th className="py-3 px-6 text-center w-40">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {filteredParams.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-slate-400 italic">
                          Tidak ada data master di kategori ini.
                        </td>
                      </tr>
                    ) : (
                      filteredParams.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition">
                          <td className="py-3 px-6 font-semibold text-slate-800">
                            {item.Kategori_Parameter}
                          </td>
                          <td className="py-3 px-6 text-slate-800">{item.Nilai_Parameter}</td>
                          <td className="py-3 px-6 font-mono text-xs text-blue-600 font-bold">
                            {item.Inisial || '-'}
                          </td>
                          <td className="py-3 px-6">
                            {item.Kode_Akun ? (
                              <span className="inline-flex items-center gap-1 text-xs font-mono bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded font-bold">
                                {item.Kode_Akun}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400 italic">-</span>
                            )}
                            {item.Kategori_Parameter === 'Kategori Biaya Direct' && (
                              <div className="mt-1">
                                {item.Opsi_Direct === 'info' ? (
                                  <span className="inline-block text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded">
                                    Informasi Saja (Non-HPP)
                                  </span>
                                ) : (
                                  <span className="inline-block text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 rounded">
                                    HPP & Jurnal COA
                                  </span>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-6 text-slate-500">{item.Keterangan || '-'}</td>
                          <td className="py-3 px-6 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => handleOpenEditParam(item)}
                                className="bg-amber-100 hover:bg-amber-200 text-amber-700 px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1"
                              >
                                <Edit3 className="w-3.5 h-3.5" /> Edit
                              </button>
                              <button
                                onClick={() => setDeleteParamModal({ isOpen: true, item })}
                                className="bg-rose-100 hover:bg-rose-200 text-rose-700 px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* FORM PARAMETER */
            <div className="max-w-2xl bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
              <div className="mb-6 border-b border-slate-200 pb-4 flex items-center justify-between">
                <h4 className="text-xl font-bold text-slate-800">
                  {isEditParam ? 'Edit Data Master' : 'Tambah Data Master Baru'}
                </h4>
                <button
                  onClick={() => setMode('list')}
                  className="text-slate-500 hover:text-slate-700 text-sm font-semibold flex items-center gap-1"
                >
                  <ArrowLeft className="w-4 h-4" /> Batal / Kembali
                </button>
              </div>

              <form onSubmit={handleSubmitParam} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Pilih Kategori <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={kategori}
                    onChange={e => setKategori(e.target.value)}
                    required
                    className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  >
                    <option value="">-- Pilih Kategori --</option>
                    <option value="Kategori Pemesan">Kategori Pemesan (Shopee, Grosir, dll)</option>
                    <option value="Jenis Pakaian">Jenis Pakaian (Jaket, Kaos, dll)</option>
                    <option value="Kategori Pakaian">Kategori Pakaian (Male, Female, Kids)</option>
                    <option value="Size">Ukuran / Size (S, M, L, dll)</option>
                    <option value="Jenis Bahan">Jenis Bahan (Combed, Lotto, dll)</option>
                    <option value="Jasa Kirim">Jasa Kirim (JNE, Sicepat, dll)</option>
                    <option value="Kategori Biaya Direct">Kategori Biaya Direct (Jahit, Sablon, Bordir, dll)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Nilai Data <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={nilai}
                    onChange={e => setNilai(e.target.value)}
                    required
                    placeholder={kategori === 'Kategori Biaya Direct' ? "Contoh: Jahit, Sablon, Bordir" : "Contoh: Cotton Combed 30s"}
                    className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Inisial (Kode Singkat)
                  </label>
                  <input
                    type="text"
                    value={inisial}
                    onChange={e => setInisial(e.target.value)}
                    placeholder="Contoh: JHT / SBL"
                    className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-sm uppercase font-mono"
                  />
                </div>

                {(kategori === 'Jenis Bahan' || kategori === 'Kategori Biaya Direct') && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      {kategori === 'Kategori Biaya Direct'
                        ? 'Mapping Kode Akun (COA) untuk Jurnal Biaya Direct ini'
                        : 'Mapping Kode Akun Persediaan Barang Setengah Jadi'}
                    </label>
                    <select
                      value={kodeAkunParam}
                      onChange={e => setKodeAkunParam(e.target.value)}
                      className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white font-semibold"
                    >
                      <option value="">
                        {kategori === 'Kategori Biaya Direct'
                          ? '-- Gunakan Default Beban Produksi (5201) --'
                          : '-- Gunakan Default Mapping (1105.02) --'}
                      </option>
                      {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                        <option key={`p-akun-${a.kode}`} value={a.kode}>
                          {a.kode} - {a.nama} ({a.kategori})
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-slate-500 mt-1">
                      {kategori === 'Kategori Biaya Direct'
                        ? 'Akun COA (Beban/Biaya) yang akan di-debit saat otomatis membuat jurnal untuk biaya direct kategori ini.'
                        : 'Kode Akun persediaan barang setengah jadi khusus jenis bahan ini yang akan di-debit saat proses Cutting.'}
                    </p>
                  </div>
                )}

                {kategori === 'Kategori Biaya Direct' && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Opsi Perhitungan Biaya Direct
                    </label>
                    <select
                      value={opsiDirectParam}
                      onChange={e => setOpsiDirectParam(e.target.value as 'hpp' | 'info')}
                      className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-purple-500 outline-none text-sm bg-white font-semibold"
                    >
                      <option value="hpp">1. Bagian dari HPP & Jurnal Otomatis ke COA</option>
                      <option value="info">2. Informasi Saja (Tidak Masuk HPP & Tidak Di-jurnal)</option>
                    </select>
                    <p className="text-xs text-slate-500 mt-1">
                      {opsiDirectParam === 'info'
                        ? 'Biaya direct kategori ini hanya menjadi catatan informasi dan TIDAK dimasukkan dalam kalkulasi HPP maupun jurnal transaksi.'
                        : 'Biaya direct kategori ini akan dihitung sebagai komponen HPP dan dibuatkan jurnal otomatis ke COA.'}
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Keterangan Catatan
                  </label>
                  <input
                    type="text"
                    value={keterangan}
                    onChange={e => setKeterangan(e.target.value)}
                    placeholder="Opsional..."
                    className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  />
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl transition shadow-sm text-sm flex items-center gap-2"
                  >
                    {isLoading && (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    )}
                    <span>Simpan Data Parameter</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </>
      )}

      {/* --- TAB 2: MASTER KODE AKUN (CHART OF ACCOUNTS / COA) --- */}
      {activeTab === 'akun' && (
        <>
          {mode === 'list' ? (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-emerald-600" />
                    Master Kode Akun Jurnal (Chart of Accounts / COA)
                  </h4>
                  <p className="text-sm text-slate-500">
                    Tambah dan atur struktur akun akuntansi (Kas, Bank, Persediaan, Piutang, Hutang, Pendapatan, HPP & Beban).
                  </p>
                </div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setPrintCoaFilter(filterAkunKategori);
                      setIsCoaPrintModalOpen(true);
                    }}
                    className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm text-sm flex items-center gap-2 transition"
                  >
                    <Printer className="w-4 h-4 text-emerald-400" />
                    <span>Cetak Master COA</span>
                  </button>

                  <button
                    onClick={handleOpenAddAkun}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm text-sm flex items-center gap-2 transition"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Tambah Kode Akun Baru</span>
                  </button>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center gap-3">
                <label className="text-sm font-semibold text-slate-700">Filter Kategori Akun:</label>
                <select
                  value={filterAkunKategori}
                  onChange={e => setFilterAkunKategori(e.target.value)}
                  className="border-slate-300 rounded-xl px-3 py-2 border text-sm bg-white shadow-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="ALL">Semua Kategori Akun</option>
                  <option value="Aset">Aset (Kas, Bank, Piutang, Stok)</option>
                  <option value="Kewajiban">Kewajiban (Hutang Supplier)</option>
                  <option value="Ekuitas">Ekuitas (Modal & Laba Ditahan)</option>
                  <option value="Pendapatan">Pendapatan (Penjualan)</option>
                  <option value="Beban">Beban / HPP Produksi</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 font-semibold border-b">
                      <th className="py-3.5 px-6">Kode Akun</th>
                      <th className="py-3.5 px-6">Nama Akun Jurnal</th>
                      <th className="py-3.5 px-6">Tipe Akun</th>
                      <th className="py-3.5 px-6">Kategori</th>
                      <th className="py-3.5 px-6">Pos Laporan</th>
                      <th className="py-3.5 px-6">Saldo Normal</th>
                      <th className="py-3.5 px-6 text-center w-40">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {filteredAkuns.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-8 text-slate-400 italic">
                          Tidak ada kode akun di kategori ini.
                        </td>
                      </tr>
                    ) : (
                      filteredAkuns.map((item, idx) => {
                        const isHeader = item.headerDetail === 'Header';
                        const level = item.level || (item.parentKode ? 3 : (item.kode.endsWith('000') ? 1 : (item.kode.endsWith('00') ? 2 : 3)));
                        const indentPx = (level - 1) * 18;

                        return (
                          <tr key={idx} className={`hover:bg-slate-50 transition ${isHeader ? 'bg-slate-50/80 font-bold' : ''}`}>
                            <td className="py-3.5 px-6 font-mono font-extrabold text-emerald-800 text-sm">
                              <span style={{ paddingLeft: `${indentPx}px` }} className="inline-flex items-center gap-1.5">
                                {level > 1 && <span className="text-slate-300 font-normal">└─</span>}
                                {item.kode}
                              </span>
                            </td>
                            <td className={`py-3.5 px-6 ${isHeader ? 'font-extrabold text-slate-900' : 'font-semibold text-slate-800'}`}>
                              {item.nama}
                              {item.parentKode && (
                                <span className="block text-[11px] font-normal text-slate-400">
                                  Induk: {item.parentKode}
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-6">
                              {isHeader ? (
                                <span className="bg-slate-800 text-white px-2.5 py-1 rounded-lg text-[11px] font-extrabold uppercase tracking-wide">
                                  Induk (Header)
                                </span>
                              ) : (
                                <span className="bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-lg text-[11px] font-bold">
                                  Anak (Detail)
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-6 font-semibold">
                              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg text-xs">
                                {item.kategori}
                              </span>
                            </td>
                            <td className="py-3.5 px-6 text-slate-600 font-medium">
                              {item.posLaporan || (['Aset', 'Kewajiban', 'Ekuitas'].includes(item.kategori) ? 'Neraca' : 'Laba Rugi')}
                            </td>
                            <td className="py-3.5 px-6 font-mono text-xs font-bold text-slate-700">
                              {item.saldoNormal || (['Aset', 'Beban'].includes(item.kategori) ? 'Debit' : 'Kredit')}
                            </td>
                            <td className="py-3.5 px-6 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={() => handleOpenEditAkun(item)}
                                  className="bg-amber-100 hover:bg-amber-200 text-amber-700 px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1"
                                >
                                  <Edit3 className="w-3.5 h-3.5" /> Edit
                                </button>
                                <button
                                  onClick={() => setDeleteAkunModal({ isOpen: true, item })}
                                  className="bg-rose-100 hover:bg-rose-200 text-rose-700 px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Hapus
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
            </div>
          ) : (
            /* FORM KODE AKUN */
            <div className="max-w-2xl bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
              <div className="mb-6 border-b border-slate-200 pb-4 flex items-center justify-between">
                <h4 className="text-xl font-bold text-slate-800">
                  {isEditAkun ? `Edit Kode Akun (${kodeAkun})` : 'Tambah Kode Akun Baru'}
                </h4>
                <button
                  onClick={() => setMode('list')}
                  className="text-slate-500 hover:text-slate-700 text-sm font-semibold flex items-center gap-1"
                >
                  <ArrowLeft className="w-4 h-4" /> Batal / Kembali
                </button>
              </div>

              <form onSubmit={handleSubmitAkun} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Tipe Akun <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={headerDetail}
                      onChange={e => setHeaderDetail(e.target.value as 'Header' | 'Detail')}
                      className="w-full border-slate-300 rounded-xl px-3 py-2.5 border focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-bold bg-white"
                    >
                      <option value="Detail">Detail / Anak (Bisa Diisi Jurnal)</option>
                      <option value="Header">Header / Induk (Pengelompokan, Tidak Bikin Jurnal)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Akun Induk (Parent)
                    </label>
                    <select
                      value={parentKode}
                      onChange={e => {
                        const val = e.target.value;
                        setParentKode(val);
                        if (val) {
                          const parentObj = akunList.find(a => a.kode === val);
                          if (parentObj) {
                            setKategoriAkun(parentObj.kategori);
                            if (['Aset', 'Kewajiban', 'Ekuitas'].includes(parentObj.kategori)) {
                              setPosLaporan('Neraca');
                            } else {
                              setPosLaporan('Laba Rugi');
                            }
                            if (['Aset', 'Beban'].includes(parentObj.kategori)) {
                              setSaldoNormal('Debit');
                            } else {
                              setSaldoNormal('Kredit');
                            }
                          }
                        }
                      }}
                      className="w-full border-slate-300 rounded-xl px-3 py-2.5 border focus:ring-2 focus:ring-emerald-500 outline-none text-sm bg-white"
                    >
                      <option value="">-- Tanpa Induk (Top Level) --</option>
                      {akunList
                        .filter(a => a.headerDetail === 'Header' && a.kode !== kodeAkun)
                        .map(a => (
                          <option key={`p-${a.kode}`} value={a.kode}>
                            {a.kode} - {a.nama} ({a.kategori})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Kode Akun Jurnal <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={kodeAkun}
                      onChange={e => setKodeAkun(e.target.value)}
                      required
                      placeholder="Contoh: 1101"
                      className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Nama Akun <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={namaAkun}
                      onChange={e => setNamaAkun(e.target.value)}
                      required
                      placeholder="Contoh: Kas Besar / Aset Lancar"
                      className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Kategori Akun <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={kategoriAkun}
                      onChange={e => {
                        const kat = e.target.value;
                        setKategoriAkun(kat);
                        if (['Aset', 'Kewajiban', 'Ekuitas'].includes(kat)) {
                          setPosLaporan('Neraca');
                        } else {
                          setPosLaporan('Laba Rugi');
                        }
                        if (['Aset', 'Beban'].includes(kat)) {
                          setSaldoNormal('Debit');
                        } else {
                          setSaldoNormal('Kredit');
                        }
                      }}
                      required
                      className="w-full border-slate-300 rounded-xl px-3 py-2.5 border focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    >
                      <option value="Aset">Aset</option>
                      <option value="Kewajiban">Kewajiban</option>
                      <option value="Ekuitas">Ekuitas</option>
                      <option value="Pendapatan">Pendapatan</option>
                      <option value="Beban">Beban</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Pos Laporan
                    </label>
                    <select
                      value={posLaporan}
                      onChange={e => setPosLaporan(e.target.value)}
                      className="w-full border-slate-300 rounded-xl px-3 py-2.5 border focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                    >
                      <option value="Neraca">Neraca</option>
                      <option value="Laba Rugi">Laba Rugi</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Saldo Normal
                    </label>
                    <select
                      value={saldoNormal}
                      onChange={e => setSaldoNormal(e.target.value)}
                      className="w-full border-slate-300 rounded-xl px-3 py-2.5 border focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-semibold"
                    >
                      <option value="Debit">Debit</option>
                      <option value="Kredit">Kredit</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-6 rounded-xl transition shadow-sm text-sm flex items-center gap-2"
                  >
                    {isLoading && (
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    )}
                    <span>Simpan Kode Akun</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </>
      )}

      {/* --- TAB 3: MAPPING AKUN TRANSAKSI --- */}
      {activeTab === 'mapping' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Sliders className="w-5 h-5 text-amber-600" />
                Pengaturan Mapping Akun Jurnal Otomatis
              </h4>
              <p className="text-sm text-slate-500 mt-1">
                Atur pemetaan (mapping) kode akun dari Chart of Accounts (CoA) untuk setiap jenis transaksi otomatis sistem.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetMappingDefault}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 self-start md:self-auto"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
              <span>Reset Ke Default</span>
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div className="p-4 bg-amber-50/70 border border-amber-200/70 rounded-2xl text-xs text-amber-900 space-y-1">
              <p className="font-bold flex items-center gap-1.5 text-sm">
                <Sliders className="w-4 h-4 text-amber-600" />
                Fleksibilitas Jurnal Otomatis Usaha Anda
              </p>
              <p>
                Ketika transaksi terjadi (misal Order Masuk, Pengadaan Bahan, atau Pelunasan), sistem memposting jurnal secara otomatis menggunakan kode akun yang dipetakan di bawah ini. Anda dapat mengganti ke kode akun yang diinginkan (misal mengganti 4101 menjadi 4102).
              </p>
            </div>

            <form onSubmit={handleSaveMapping} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. Pendapatan Penjualan */}
                <div className="space-y-2 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <label className="block text-sm font-bold text-slate-800">
                    1. Akun Pendapatan Penjualan <span className="text-rose-500">*</span>
                  </label>
                  <p className="text-xs text-slate-500">
                    Akun kredit saat tagihan penjualan order diakui. Default: <code className="bg-slate-200 px-1 rounded">4101</code>
                  </p>
                  <select
                    value={mapPendapatan}
                    onChange={e => setMapPendapatan(e.target.value)}
                    className="w-full border-slate-300 rounded-xl px-3 py-2.5 border focus:ring-2 focus:ring-amber-500 outline-none text-slate-800 font-bold text-sm bg-white"
                  >
                    {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                      <option key={`pend-${a.kode}`} value={a.kode}>
                        {a.kode} - {a.nama} ({a.kategori})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Piutang Usaha */}
                <div className="space-y-2 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <label className="block text-sm font-bold text-slate-800">
                    2. Akun Piutang Usaha <span className="text-rose-500">*</span>
                  </label>
                  <p className="text-xs text-slate-500">
                    Akun debit saat order diakui dan kredit saat pelunasan diterima. Default: <code className="bg-slate-200 px-1 rounded">1104</code>
                  </p>
                  <select
                    value={mapPiutang}
                    onChange={e => setMapPiutang(e.target.value)}
                    className="w-full border-slate-300 rounded-xl px-3 py-2.5 border focus:ring-2 focus:ring-amber-500 outline-none text-slate-800 font-bold text-sm bg-white"
                  >
                    {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                      <option key={`piut-${a.kode}`} value={a.kode}>
                        {a.kode} - {a.nama} ({a.kategori})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 3. Persediaan Bahan / Barang */}
                <div className="space-y-2 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <label className="block text-sm font-bold text-slate-800">
                    3. Akun Persediaan Bahan / Barang <span className="text-rose-500">*</span>
                  </label>
                  <p className="text-xs text-slate-500">
                    Akun debit saat pengadaan bahan dan kredit saat pemakaian bahan. Default: <code className="bg-slate-200 px-1 rounded">1103</code>
                  </p>
                  <select
                    value={mapPersediaan}
                    onChange={e => setMapPersediaan(e.target.value)}
                    className="w-full border-slate-300 rounded-xl px-3 py-2.5 border focus:ring-2 focus:ring-amber-500 outline-none text-slate-800 font-bold text-sm bg-white"
                  >
                    {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                      <option key={`pers-${a.kode}`} value={a.kode}>
                        {a.kode} - {a.nama} ({a.kategori})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 4. Beban Pokok Penjualan (HPP) */}
                <div className="space-y-2 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <label className="block text-sm font-bold text-slate-800">
                    4. Akun Beban Pokok Penjualan (HPP) <span className="text-rose-500">*</span>
                  </label>
                  <p className="text-xs text-slate-500">
                    Akun debit saat pemakaian bahan untuk produksi order. Default: <code className="bg-slate-200 px-1 rounded">5101</code>
                  </p>
                  <select
                    value={mapHPP}
                    onChange={e => setMapHPP(e.target.value)}
                    className="w-full border-slate-300 rounded-xl px-3 py-2.5 border focus:ring-2 focus:ring-amber-500 outline-none text-slate-800 font-bold text-sm bg-white"
                  >
                    {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                      <option key={`hpp-${a.kode}`} value={a.kode}>
                        {a.kode} - {a.nama} ({a.kategori})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 5. Hutang Supplier / Usaha */}
                <div className="space-y-2 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <label className="block text-sm font-bold text-slate-800">
                    5. Akun Hutang Supplier / Usaha <span className="text-rose-500">*</span>
                  </label>
                  <p className="text-xs text-slate-500">
                    Akun kredit saat pengadaan tempo dan debit saat bayar hutang. Default: <code className="bg-slate-200 px-1 rounded">2101</code>
                  </p>
                  <select
                    value={mapHutang}
                    onChange={e => setMapHutang(e.target.value)}
                    className="w-full border-slate-300 rounded-xl px-3 py-2.5 border focus:ring-2 focus:ring-amber-500 outline-none text-slate-800 font-bold text-sm bg-white"
                  >
                    {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                      <option key={`hut-${a.kode}`} value={a.kode}>
                        {a.kode} - {a.nama} ({a.kategori})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 6. Kas Utama Default */}
                <div className="space-y-2 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <label className="block text-sm font-bold text-slate-800">
                    6. Akun Kas Utama Default <span className="text-rose-500">*</span>
                  </label>
                  <p className="text-xs text-slate-500">
                    Akun kas/bank default untuk transaksi tunai. Default: <code className="bg-slate-200 px-1 rounded">1101</code>
                  </p>
                  <select
                    value={mapKasUtama}
                    onChange={e => setMapKasUtama(e.target.value)}
                    className="w-full border-slate-300 rounded-xl px-3 py-2.5 border focus:ring-2 focus:ring-amber-500 outline-none text-slate-800 font-bold text-sm bg-white"
                  >
                    {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                      <option key={`kas-${a.kode}`} value={a.kode}>
                        {a.kode} - {a.nama} ({a.kategori})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 7. Persediaan Barang Setengah Jadi */}
                <div className="space-y-2 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <label className="block text-sm font-bold text-slate-800">
                    7. Akun Persediaan Barang Setengah Jadi (Default) <span className="text-rose-500">*</span>
                  </label>
                  <p className="text-xs text-slate-500">
                    Akun debit default saat hasil cutting dicatat (jika tidak di-mapping per jenis bahan). Default: <code className="bg-slate-200 px-1 rounded">1105.02</code>
                  </p>
                  <select
                    value={mapPersediaanSetengahJadi}
                    onChange={e => setMapPersediaanSetengahJadi(e.target.value)}
                    className="w-full border-slate-300 rounded-xl px-3 py-2.5 border focus:ring-2 focus:ring-amber-500 outline-none text-slate-800 font-bold text-sm bg-white"
                  >
                    {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                      <option key={`psj-${a.kode}`} value={a.kode}>
                        {a.kode} - {a.nama} ({a.kategori})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 8. Persediaan Barang Dalam Proses (BDP) */}
                <div className="space-y-2 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <label className="block text-sm font-bold text-emerald-950 flex items-center gap-1.5">
                    8. Akun Persediaan Barang Dalam Proses (BDP) <span className="text-rose-500">*</span>
                  </label>
                  <p className="text-xs text-emerald-700">
                    Akun debit saat batch print/sablon dan jahit selesai (akumulasi biaya produksi). Dikreditkan ke HPP saat pesanan terkirim. Default: <code className="bg-emerald-100 px-1 rounded">1105.03</code>
                  </p>
                  <select
                    value={mapPersediaanBDP}
                    onChange={e => setMapPersediaanBDP(e.target.value)}
                    className="w-full border-emerald-300 rounded-xl px-3 py-2.5 border focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 font-bold text-sm bg-white"
                  >
                    {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                      <option key={`bdp-${a.kode}`} value={a.kode}>
                        {a.kode} - {a.nama} ({a.kategori})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 9. Persediaan Barang Jadi / Sample */}
                <div className="space-y-2 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <label className="block text-sm font-bold text-emerald-950 flex items-center gap-1.5">
                    9. Akun Persediaan Barang Jadi / Sample <span className="text-rose-500">*</span>
                  </label>
                  <p className="text-xs text-emerald-700">
                    Akun debit saat sample atau barang jadi selesai diproduksi. Default: <code className="bg-emerald-100 px-1 rounded">1105.04</code>
                  </p>
                  <select
                    value={mapPersediaanBarangJadi}
                    onChange={e => setMapPersediaanBarangJadi(e.target.value)}
                    className="w-full border-emerald-300 rounded-xl px-3 py-2.5 border focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 font-bold text-sm bg-white"
                  >
                    {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                      <option key={`bj-${a.kode}`} value={a.kode}>
                        {a.kode} - {a.nama} ({a.kategori})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* --- BAGIAN PEMETAAN AKTIVA TETAP & PENYUSUTAN --- */}
              <div className="pt-6 border-t border-slate-200">
                <div className="mb-4">
                  <h5 className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <Truck className="w-5 h-5 text-indigo-600" />
                    Pemetaan Akun Aktiva Tetap & Depresiasi (Konveksi)
                  </h5>
                  <p className="text-xs text-slate-500 mt-1">
                    Konfigurasi akun neraca dan laba rugi untuk pendaftaran aset dan kalkulasi penyusutan otomatis tiap akhir bulan.
                  </p>
                </div>

                {/* Sub-Kelompok 1: Mesin & Peralatan Jahit/Cutting */}
                <div className="mb-6 p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl">
                  <h6 className="text-xs font-bold uppercase tracking-wider text-indigo-900 mb-3 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                    1. Mesin & Peralatan Konveksi (Mesin Jahit, Obras, Potong, Press)
                  </h6>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">Akun Aset (Debit)</label>
                      <select
                        value={mapAsetMesin}
                        onChange={e => setMapAsetMesin(e.target.value)}
                        className="w-full border-slate-300 rounded-lg px-2.5 py-2 border text-xs font-bold bg-white text-slate-800"
                      >
                        {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                          <option key={`ast-m-${a.kode}`} value={a.kode}>{a.kode} - {a.nama}</option>
                        ))}
                      </select>
                      <span className="text-[10px] text-slate-400">Default: 1201</span>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">Akun Akumulasi Susut (Kredit)</label>
                      <select
                        value={mapAkumulasiMesin}
                        onChange={e => setMapAkumulasiMesin(e.target.value)}
                        className="w-full border-slate-300 rounded-lg px-2.5 py-2 border text-xs font-bold bg-white text-slate-800"
                      >
                        {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                          <option key={`akm-m-${a.kode}`} value={a.kode}>{a.kode} - {a.nama}</option>
                        ))}
                      </select>
                      <span className="text-[10px] text-slate-400">Default: 1202</span>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">Akun Beban Penyusutan (Debit)</label>
                      <select
                        value={mapBebanMesin}
                        onChange={e => setMapBebanMesin(e.target.value)}
                        className="w-full border-slate-300 rounded-lg px-2.5 py-2 border text-xs font-bold bg-white text-slate-800"
                      >
                        {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                          <option key={`bbn-m-${a.kode}`} value={a.kode}>{a.kode} - {a.nama}</option>
                        ))}
                      </select>
                      <span className="text-[10px] text-slate-400">Default: 5204</span>
                    </div>
                  </div>
                </div>

                {/* Sub-Kelompok 2: Kendaraan Operasional */}
                <div className="mb-6 p-4 bg-blue-50/50 border border-blue-100 rounded-2xl">
                  <h6 className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-3 flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-blue-600" />
                    2. Kendaraan Operasional (Mobil Blindvan, Pick-up, Motor)
                  </h6>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">Akun Aset (Debit)</label>
                      <select
                        value={mapAsetKendaraan}
                        onChange={e => setMapAsetKendaraan(e.target.value)}
                        className="w-full border-slate-300 rounded-lg px-2.5 py-2 border text-xs font-bold bg-white text-slate-800"
                      >
                        {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                          <option key={`ast-k-${a.kode}`} value={a.kode}>{a.kode} - {a.nama}</option>
                        ))}
                      </select>
                      <span className="text-[10px] text-slate-400">Default: 1203</span>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">Akun Akumulasi Susut (Kredit)</label>
                      <select
                        value={mapAkumulasiKendaraan}
                        onChange={e => setMapAkumulasiKendaraan(e.target.value)}
                        className="w-full border-slate-300 rounded-lg px-2.5 py-2 border text-xs font-bold bg-white text-slate-800"
                      >
                        {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                          <option key={`akm-k-${a.kode}`} value={a.kode}>{a.kode} - {a.nama}</option>
                        ))}
                      </select>
                      <span className="text-[10px] text-slate-400">Default: 1204</span>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">Akun Beban Penyusutan (Debit)</label>
                      <select
                        value={mapBebanKendaraan}
                        onChange={e => setMapBebanKendaraan(e.target.value)}
                        className="w-full border-slate-300 rounded-lg px-2.5 py-2 border text-xs font-bold bg-white text-slate-800"
                      >
                        {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                          <option key={`bbn-k-${a.kode}`} value={a.kode}>{a.kode} - {a.nama}</option>
                        ))}
                      </select>
                      <span className="text-[10px] text-slate-400">Default: 5205</span>
                    </div>
                  </div>
                </div>

                {/* Sub-Kelompok 3: Inventaris & Komputer Kantor */}
                <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl">
                  <h6 className="text-xs font-bold uppercase tracking-wider text-emerald-900 mb-3 flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-emerald-600" />
                    3. Inventaris & Komputer Kantor (PC Desain, AC, Furniture)
                  </h6>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">Akun Aset (Debit)</label>
                      <select
                        value={mapAsetKantor}
                        onChange={e => setMapAsetKantor(e.target.value)}
                        className="w-full border-slate-300 rounded-lg px-2.5 py-2 border text-xs font-bold bg-white text-slate-800"
                      >
                        {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                          <option key={`ast-off-${a.kode}`} value={a.kode}>{a.kode} - {a.nama}</option>
                        ))}
                      </select>
                      <span className="text-[10px] text-slate-400">Default: 1205</span>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">Akun Akumulasi Susut (Kredit)</label>
                      <select
                        value={mapAkumulasiKantor}
                        onChange={e => setMapAkumulasiKantor(e.target.value)}
                        className="w-full border-slate-300 rounded-lg px-2.5 py-2 border text-xs font-bold bg-white text-slate-800"
                      >
                        {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                          <option key={`akm-off-${a.kode}`} value={a.kode}>{a.kode} - {a.nama}</option>
                        ))}
                      </select>
                      <span className="text-[10px] text-slate-400">Default: 1206</span>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">Akun Beban Penyusutan (Debit)</label>
                      <select
                        value={mapBebanKantor}
                        onChange={e => setMapBebanKantor(e.target.value)}
                        className="w-full border-slate-300 rounded-lg px-2.5 py-2 border text-xs font-bold bg-white text-slate-800"
                      >
                        {akunList.filter(a => a.headerDetail !== 'Header').map(a => (
                          <option key={`bbn-off-${a.kode}`} value={a.kode}>{a.kode} - {a.nama}</option>
                        ))}
                      </select>
                      <span className="text-[10px] text-slate-400">Default: 5206</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-md text-sm flex items-center gap-2"
                >
                  {isLoading ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>Simpan Mapping Akun</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- TAB 4: PROFIL PERUSAHAAN --- */}
      {activeTab === 'company' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-700" />
              Profil & Identitas Perusahaan
            </h4>
            <p className="text-sm text-slate-500 mt-1">
              Data profil perusahaan ini akan ditampilkan secara otomatis pada header dan footer laporan Invoice/Faktur pemesanan.
            </p>
          </div>

          <form onSubmit={handleSaveCompany} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Logo Perusahaan & Tab Browser Icon */}
              <div className="space-y-3 md:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <label className="block text-sm font-bold text-slate-800 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-blue-600" />
                    Logo Perusahaan & Icon Tab Browser (Favicon)
                  </span>
                  {logoUrl && (
                    <button
                      type="button"
                      onClick={() => setLogoUrl('')}
                      className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      Hapus Logo
                    </button>
                  )}
                </label>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* Preview Thumbnail */}
                  <div className="w-20 h-20 rounded-xl border border-slate-300 bg-white p-2 flex items-center justify-center shrink-0 shadow-sm relative overflow-hidden">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Logo Perusahaan" className="max-w-full max-h-full object-contain" />
                    ) : (
                      <div className="text-center text-slate-400">
                        <ImageIcon className="w-8 h-8 mx-auto stroke-1" />
                        <span className="text-[10px] block mt-1 font-medium">Tanpa Logo</span>
                      </div>
                    )}
                  </div>

                  {/* Upload and URL controls */}
                  <div className="flex-1 space-y-2 w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="cursor-pointer inline-flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-4 py-2 rounded-xl text-xs font-bold transition">
                        <Upload className="w-4 h-4" />
                        <span>Pilih / Upload Gambar Logo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoFileUpload}
                          className="hidden"
                        />
                      </label>
                      <span className="text-xs text-slate-400">atau masukkan URL langsung</span>
                    </div>

                    <input
                      type="text"
                      value={logoUrl}
                      onChange={e => setLogoUrl(e.target.value)}
                      placeholder="https://domain.com/logo.png atau data:image/png..."
                      className="w-full border-slate-300 rounded-xl px-3 py-2 border focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 text-xs font-mono"
                    />

                    <p className="text-xs text-slate-500">
                      * Logo ini akan otomatis menjadi <strong>icon di tab browser (favicon)</strong> dan ditampilkan pada dokumen perusahaan.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">
                  Nama Perusahaan / Usaha <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={namaPerusahaan}
                  onChange={e => setNamaPerusahaan(e.target.value)}
                  placeholder="Contoh: ATRA Konveksi & Tailor"
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none font-semibold text-slate-800 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">
                  No. Telepon / WhatsApp <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={noTelepon}
                  onChange={e => setNoTelepon(e.target.value)}
                  placeholder="Contoh: 0812-3456-7890"
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 text-sm"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="block text-sm font-bold text-slate-700">
                  Alamat Lengkap Perusahaan <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={alamat}
                  onChange={e => setAlamat(e.target.value)}
                  placeholder="Alamat kantor, workshop, atau pabrik konveksi..."
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="info@atrakonveksi.com"
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">
                  Website / Sosial Media
                </label>
                <input
                  type="text"
                  value={website}
                  onChange={e => setWebsite(e.target.value)}
                  placeholder="www.atrakonveksi.com"
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 text-sm"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="block text-sm font-bold text-slate-700">
                  Info Rekening Bank (Untuk Pembayaran Invoice)
                </label>
                <input
                  type="text"
                  value={rekeningBank}
                  onChange={e => setRekeningBank(e.target.value)}
                  placeholder="BCA 123-456-7890 a.n. ATRA Konveksi"
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 text-sm font-medium"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="block text-sm font-bold text-slate-700">
                  Catatan / Syarat Ketentuan Invoice
                </label>
                <textarea
                  rows={2}
                  value={catatanInvoice}
                  onChange={e => setCatatanInvoice(e.target.value)}
                  placeholder="Contoh: Pembayaran DP minimal 50% sebelum pengerjaan. Pelunasan saat barang selesai diproduksi."
                  className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                type="submit"
                disabled={isLoading}
                className="bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 px-6 rounded-xl transition shadow-md text-sm flex items-center gap-2"
              >
                {isLoading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Simpan Profil Perusahaan</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* --- TAB 4: KEAMANAN & IDLE LOGOUT --- */}
      {activeTab === 'security' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-purple-600" />
              Pengaturan Keamanan Sesi & Auto Logout
            </h4>
            <p className="text-sm text-slate-500 mt-1">
              Atur batas waktu inaktif (idle timeout) aplikasi untuk keamanan data jika pengguna tidak beraktivitas.
            </p>
          </div>

          <form onSubmit={handleSaveSecurity} className="p-6 space-y-6">
            <div className="bg-purple-50/60 border border-purple-100 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-3 bg-purple-100 text-purple-700 rounded-xl shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h5 className="font-bold text-slate-800 text-base">Status Auto Logout Idle</h5>
                  <p className="text-xs text-slate-600 mt-0.5 max-w-xl">
                    Sistem mendeteksi aktivitas mouse, keyboard, dan sentuhan layar. Jika diaktifkan, sesi pengguna yang tidak aktif selama durasi yang ditentukan akan dikeluarkan secara otomatis.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={enableIdleTimeout}
                  onChange={e => setEnableIdleTimeout(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-purple-600"></div>
                <span className="ml-3 text-sm font-bold text-slate-700">
                  {enableIdleTimeout ? 'Aktif' : 'Nonaktif'}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">
                  Durasi Timeout Idle (Menit) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={1}
                    max={120}
                    disabled={!enableIdleTimeout}
                    value={idleTimeoutMinutes}
                    onChange={e => setIdleTimeoutMinutes(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full border-slate-300 rounded-xl px-4 py-3 border focus:ring-2 focus:ring-purple-500 outline-none font-bold text-slate-800 text-base disabled:bg-slate-100 disabled:text-slate-400"
                  />
                  <div className="absolute right-4 top-3.5 text-xs font-semibold text-slate-400">
                    Menit
                  </div>
                </div>
                <p className="text-xs text-slate-500">
                  Rekomendasi standar: 10 menit. Minimal 1 menit, maksimal 120 menit.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs space-y-2 text-slate-600">
                <p className="font-bold text-slate-700 flex items-center gap-1.5 text-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Informasi Keamanan Tambahan
                </p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>Pengaturan ini berlaku secara global untuk seluruh pengguna yang mengakses sistem.</li>
                  <li>Perubahan disinkronkan secara otomatis ke database Cloud Firestore.</li>
                  <li>Sesi yang berakhir akibat timeout akan meminta pengguna melakukan login ulang.</li>
                </ul>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                type="submit"
                disabled={isLoading}
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-md text-sm flex items-center gap-2"
              >
                {isLoading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Simpan Pengaturan Keamanan</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* --- TAB 6: TUTUP BUKU & KUNCI PERIODE (PERIOD CLOSING & LOCK PERIOD) --- */}
      {activeTab === 'closing' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-rose-900 via-rose-800 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-lg relative overflow-hidden">
            <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
              <div className="space-y-2 max-w-3xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 bg-rose-500/30 border border-rose-400/40 text-rose-200 text-xs font-bold rounded-full uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-rose-300" />
                    Standard ERP Accounting (Accurate & Zahir Protocol)
                  </span>
                  {lockIsActive ? (
                    <span className="px-3 py-1 bg-rose-500 text-white text-xs font-extrabold rounded-full flex items-center gap-1.5 shadow-sm animate-pulse">
                      <Lock className="w-3 h-3" />
                      Status: Terkunci s/d {lockDateVal || '-'}
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-extrabold rounded-full flex items-center gap-1.5">
                      <Unlock className="w-3 h-3 text-emerald-300" />
                      Status: Semua Periode Terbuka
                    </span>
                  )}
                </div>
                <h3 className="text-xl md:text-2xl font-black text-white tracking-tight">
                  Tutup Buku (Period Closing) & Kunci Periode Transaksi (Lock Period)
                </h3>
                <p className="text-rose-100/90 text-xs md:text-sm leading-relaxed">
                  Fitur ini berfungsi untuk mengunci transaksi di masa lalu agar tidak dapat ditambah, diedit, atau dihapus secara sepihak yang dapat merusak saldo awal bulan berikutnya. Proses Tutup Buku akan memindahkan saldo pendapatan dan beban ke <strong>Laba Ditahan (Retained Earnings)</strong> secara seimbang (Strict Double-Entry).
                </p>
              </div>

              {/* Status Box */}
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 min-w-[260px] text-xs space-y-2">
                <div className="flex justify-between items-center text-rose-200">
                  <span>Batas Kunci Transaksi:</span>
                  <strong className="text-white font-mono text-sm">{lockIsActive && lockDateVal ? lockDateVal : 'Tidak Ada'}</strong>
                </div>
                <div className="flex justify-between items-center text-rose-200">
                  <span>Tutup Buku Terakhir:</span>
                  <strong className="text-white">{lockSettings.lastClosedPeriodLabel || 'Belum Ada'}</strong>
                </div>
                <div className="flex justify-between items-center text-rose-200">
                  <span>Diperbarui Oleh:</span>
                  <strong className="text-white">{lockSettings.updatedBy || 'System'}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* --- SEKSI 1: PENGATURAN KUNCI TRANSAKSI (LOCK PERIOD) --- */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
                <div className="border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 bg-rose-100 text-rose-700 rounded-xl">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-base">
                        2.1 Kunci Transaksi (Lock Period)
                      </h4>
                      <p className="text-xs text-slate-500">
                        Pengaturan manual proteksi tanggal transaksi masa lalu.
                      </p>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleSaveLockSettings} className="space-y-4">
                  {/* Toggle Switch */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-800 text-sm block">
                        Aktifkan Kunci Transaksi
                      </span>
                      <span className="text-xs text-slate-500">
                        {lockIsActive
                          ? 'Transaksi pada & sebelum tanggal terkunci akan ditolak.'
                          : 'Semua tanggal transaksi bebas dimodifikasi (Tidak dikunci).'}
                      </span>
                    </div>

                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={lockIsActive}
                        onChange={e => setLockIsActive(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-600"></div>
                    </label>
                  </div>

                  {/* Input Tanggal Kunci */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Kunci Semua Transaksi Sampai Tanggal (Lock Date) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      disabled={!lockIsActive}
                      value={lockDateVal}
                      onChange={e => setLockDateVal(e.target.value)}
                      className="w-full border-slate-300 rounded-xl px-4 py-2.5 border text-sm font-semibold focus:ring-2 focus:ring-rose-500 outline-none disabled:bg-slate-100 disabled:text-slate-400"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">
                      Transaksi Order, Pengadaan, Cutting, Invoice, Cicilan, dan Jurnal Umum yang bertanggal &le; tanggal ini tidak dapat ditambah, diedit, atau dihapus.
                    </p>
                  </div>

                  {/* Shortcuts Button */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Pintasan Cepat:
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={handleQuickLockPrevMonth}
                        className="p-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 border border-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition text-center"
                      >
                        Kunci Akhir Bulan Lalu
                      </button>
                      <button
                        type="button"
                        onClick={handleQuickLockPrevYear}
                        className="p-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 border border-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition text-center"
                      >
                        Kunci Akhir Tahun Lalu
                      </button>
                    </div>
                  </div>

                  {/* Alasan Penguncian */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Catatan / Alasan Penguncian
                    </label>
                    <input
                      type="text"
                      value={lockReasonVal}
                      onChange={e => setLockReasonVal(e.target.value)}
                      placeholder="Contoh: Laporan Keuangan sudah diaudit dan dilaporkan"
                      className="w-full border-slate-300 rounded-xl px-4 py-2 border text-sm focus:ring-2 focus:ring-rose-500 outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-md text-sm transition flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Pengaturan Kunci Transaksi</span>
                  </button>
                </form>
              </div>

              {/* Informative Help Box */}
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-1.5">
                <div className="font-bold flex items-center gap-1.5 text-amber-800">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  Pentingnya Fitur Kunci Transaksi:
                </div>
                <p className="leading-relaxed">
                  Dalam akuntansi berbasis accrual, mengedit transaksi di masa lalu yang sudah dilaporkan akan menyebabkan <em>Saldo Awal (Beginning Balance)</em> bulan berikutnya tidak valid dan neraca menjadi timpang. Gunakan kunci periode setelah penutupan buku selesai.
                </p>
              </div>
            </div>

            {/* --- SEKSI 2: WIZARD RUTIN TUTUP BUKU (PERIOD CLOSING) --- */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
                <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-xl">
                      <CalendarCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-base">
                        2. Rutin Tutup Buku Bulanan / Tahunan
                      </h4>
                      <p className="text-xs text-slate-500">
                        Hitung Laba/Rugi, Nol-kan akun nominal, dan bentuk Jurnal Penutup otomatis.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setClosingType('BULANAN')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        closingType === 'BULANAN'
                          ? 'bg-white text-indigo-700 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Bulanan
                    </button>
                    <button
                      type="button"
                      onClick={() => setClosingType('TAHUNAN')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        closingType === 'TAHUNAN'
                          ? 'bg-white text-indigo-700 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Tahunan (Year-End)
                    </button>
                  </div>
                </div>

                {/* Form Parameter Tutup Buku */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {closingType === 'BULANAN' && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Bulan Buku
                      </label>
                      <select
                        value={closingMonth}
                        onChange={e => setClosingMonth(Number(e.target.value))}
                        className="w-full border-slate-300 rounded-xl px-3 py-2 border text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                      >
                        <option value={1}>01 - Januari</option>
                        <option value={2}>02 - Februari</option>
                        <option value={3}>03 - Maret</option>
                        <option value={4}>04 - April</option>
                        <option value={5}>05 - Mei</option>
                        <option value={6}>06 - Juni</option>
                        <option value={7}>07 - Juli</option>
                        <option value={8}>08 - Agustus</option>
                        <option value={9}>09 - September</option>
                        <option value={10}>10 - Oktober</option>
                        <option value={11}>11 - November</option>
                        <option value={12}>12 - Desember</option>
                      </select>
                    </div>
                  )}

                  <div className={closingType === 'TAHUNAN' ? 'sm:col-span-2' : ''}>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Tahun Buku
                    </label>
                    <select
                      value={closingYear}
                      onChange={e => setClosingYear(Number(e.target.value))}
                      className="w-full border-slate-300 rounded-xl px-3 py-2 border text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                    >
                      {[2023, 2024, 2025, 2026, 2027, 2028].map(y => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Akun Laba Ditahan (Ekuitas)
                    </label>
                    <select
                      value={closingAkunLaba}
                      onChange={e => setClosingAkunLaba(e.target.value)}
                      className="w-full border-slate-300 rounded-xl px-3 py-2 border text-sm font-semibold focus:ring-2 focus:ring-indigo-500 outline-none bg-white font-mono text-xs"
                    >
                      {akunList
                        .filter(a => a.kategori === 'Ekuitas' || a.kode.startsWith('3'))
                        .map(a => (
                          <option key={a.kode} value={a.kode}>
                            {a.kode} - {a.nama}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                {/* Realtime Preview Box */}
                {closingPreview && (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-200 pb-3">
                      <div>
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                          Pratinjau Kalkulasi Laba / Rugi Periode:
                        </span>
                        <div className="text-sm font-extrabold text-slate-800">
                          {closingPreview.startDate} s/d {closingPreview.endDate}
                        </div>
                      </div>
                      <span className="text-xs px-2.5 py-1 bg-indigo-100 text-indigo-700 font-bold rounded-lg">
                        {closingPreview.pendapatanLines.length + closingPreview.bebanLines.length} Akun Nominal Terdeteksi
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
                        <span className="text-[11px] font-bold text-slate-500 uppercase block mb-1">
                          Total Pendapatan
                        </span>
                        <span className="text-base font-extrabold text-emerald-600 font-mono">
                          Rp {closingPreview.totalPendapatan.toLocaleString('id-ID')}
                        </span>
                      </div>

                      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
                        <span className="text-[11px] font-bold text-slate-500 uppercase block mb-1">
                          Total Beban & HPP
                        </span>
                        <span className="text-base font-extrabold text-rose-600 font-mono">
                          Rp {closingPreview.totalBeban.toLocaleString('id-ID')}
                        </span>
                      </div>

                      <div className={`p-3.5 rounded-xl border shadow-sm ${
                        closingPreview.labaBersih >= 0
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : 'bg-rose-50 border-rose-200 text-rose-950'
                      }`}>
                        <span className="text-[11px] font-bold uppercase block mb-1">
                          {closingPreview.labaBersih >= 0 ? 'Laba Bersih (Surplus)' : 'Rugi Bersih (Defisit)'}
                        </span>
                        <span className="text-base font-extrabold font-mono">
                          Rp {closingPreview.labaBersih.toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>

                    {/* Rincian Akun yang Ditutup */}
                    <div>
                      <span className="text-xs font-bold text-slate-600 block mb-2">
                        Rincian Ayat Jurnal Penutup (Double-Entry Balanced):
                      </span>
                      <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl bg-white text-xs">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-100 text-slate-700 font-bold border-b text-[11px]">
                              <th className="p-2 border-r">Kode Akun</th>
                              <th className="p-2 border-r">Nama Akun</th>
                              <th className="p-2 border-r">Kategori</th>
                              <th className="p-2 border-r text-center">Tindakan Jurnal</th>
                              <th className="p-2 text-right">Nominal Jurnal</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-[11px]">
                            {closingPreview.pendapatanLines.length === 0 && closingPreview.bebanLines.length === 0 ? (
                              <tr>
                                <td colSpan={5} className="p-4 text-center text-slate-400 italic">
                                  Tidak ada mutasi saldo akun nominal pada periode ini.
                                </td>
                              </tr>
                            ) : (
                              <>
                                {closingPreview.pendapatanLines.map((item, i) => (
                                  <tr key={'p-' + i} className="hover:bg-slate-50">
                                    <td className="p-2 font-mono font-bold text-slate-800 border-r">{item.kode}</td>
                                    <td className="p-2 text-slate-700 border-r">{item.nama}</td>
                                    <td className="p-2 text-slate-500 border-r">Pendapatan</td>
                                    <td className="p-2 text-center border-r font-bold">
                                      <span className="px-2 py-0.5 rounded text-[10px] bg-blue-100 text-blue-800">
                                        DEBIT (NOL-KAN)
                                      </span>
                                    </td>
                                    <td className="p-2 text-right font-mono font-bold text-slate-900">
                                      Rp {item.nominal.toLocaleString('id-ID')}
                                    </td>
                                  </tr>
                                ))}
                                {closingPreview.bebanLines.map((item, i) => (
                                  <tr key={'b-' + i} className="hover:bg-slate-50">
                                    <td className="p-2 font-mono font-bold text-slate-800 border-r">{item.kode}</td>
                                    <td className="p-2 text-slate-700 border-r">{item.nama}</td>
                                    <td className="p-2 text-slate-500 border-r">Beban / HPP</td>
                                    <td className="p-2 text-center border-r font-bold">
                                      <span className="px-2 py-0.5 rounded text-[10px] bg-amber-100 text-amber-800">
                                        KREDIT (NOL-KAN)
                                      </span>
                                    </td>
                                    <td className="p-2 text-right font-mono font-bold text-slate-900">
                                      Rp {item.nominal.toLocaleString('id-ID')}
                                    </td>
                                  </tr>
                                ))}
                              </>
                            )}
                            <tr className="bg-slate-50 font-bold border-t">
                              <td className="p-2 font-mono text-indigo-700 border-r">{closingAkunLaba}</td>
                              <td className="p-2 text-indigo-900 border-r" colSpan={2}>
                                Ekuitas Laba Ditahan (Retained Earnings)
                              </td>
                              <td className="p-2 text-center border-r">
                                <span className={`px-2 py-0.5 rounded text-[10px] ${
                                  closingPreview.labaBersih >= 0
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-blue-100 text-blue-800'
                                }`}>
                                  {closingPreview.labaBersih >= 0 ? 'KREDIT' : 'DEBIT'}
                                </span>
                              </td>
                              <td className="p-2 text-right font-mono text-indigo-900">
                                Rp {Math.abs(closingPreview.labaBersih).toLocaleString('id-ID')}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row justify-between items-center gap-3">
                      <p className="text-[11px] text-slate-500 italic">
                        *Tanggal kunci otomatis akan dimajukan ke: <strong>{closingPreview.endDate}</strong>
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsConfirmCloseModalOpen(true)}
                        disabled={isLoading}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-5 rounded-xl text-xs md:text-sm shadow-md transition flex items-center gap-2"
                      >
                        <Check className="w-4 h-4" />
                        <span>Eksekusi Tutup Buku {closingType === 'BULANAN' ? `${closingMonth}/${closingYear}` : closingYear}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* --- SEKSI 3: RIWAYAT TUTUP BUKU & AUDIT TRAIL (PERIOD CLOSING HISTORY) --- */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-slate-100 text-slate-700 rounded-xl">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-800">
                    Daftar Riwayat Tutup Buku & Audit Trail
                  </h4>
                  <p className="text-xs text-slate-500">
                    Jejak historis penutupan periode dan pembukaan kembali (Re-open) transaksi.
                  </p>
                </div>
              </div>

              <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl">
                Total Riwayat: {closingHistory.length} Periode
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold border-b text-[11px]">
                    <th className="p-3">Periode</th>
                    <th className="p-3">Tipe</th>
                    <th className="p-3">Tanggal Kunci</th>
                    <th className="p-3 text-right">Pendapatan</th>
                    <th className="p-3 text-right">Beban & HPP</th>
                    <th className="p-3 text-right">Laba Bersih</th>
                    <th className="p-3">No. Jurnal Penutup</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3">Ditutup Oleh</th>
                    <th className="p-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {closingHistory.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="p-8 text-center text-slate-400 italic">
                        Belum ada riwayat proses Tutup Buku. Gunakan formulir di atas untuk menutup periode transaksi.
                      </td>
                    </tr>
                  ) : (
                    closingHistory.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition">
                        <td className="p-3 font-bold text-slate-900">
                          {item.periodeLabel}
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            item.periodeTipe === 'BULANAN' ? 'bg-indigo-100 text-indigo-700' : 'bg-purple-100 text-purple-700'
                          }`}>
                            {item.periodeTipe}
                          </span>
                        </td>
                        <td className="p-3 font-mono font-semibold text-slate-700">
                          {item.tanggalPenutupan}
                        </td>
                        <td className="p-3 text-right font-mono text-emerald-700 font-semibold">
                          Rp {item.totalPendapatan.toLocaleString('id-ID')}
                        </td>
                        <td className="p-3 text-right font-mono text-rose-700 font-semibold">
                          Rp {item.totalBeban.toLocaleString('id-ID')}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-slate-900">
                          Rp {item.labaBersih.toLocaleString('id-ID')}
                        </td>
                        <td className="p-3 font-mono text-[11px] text-blue-600 font-semibold">
                          {item.idJurnalPenutup || '-'}
                        </td>
                        <td className="p-3 text-center">
                          {item.status === 'CLOSED' ? (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1">
                              <Lock className="w-2.5 h-2.5" /> CLOSED
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-700 border border-slate-200 inline-flex items-center gap-1">
                              <Unlock className="w-2.5 h-2.5" /> REOPENED
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-slate-600">
                          <span className="font-semibold">{item.closedBy}</span>
                          <div className="text-[10px] text-slate-400">{item.tglClosingDilakukan ? new Date(item.tglClosingDilakukan).toLocaleDateString('id-ID') : '-'}</div>
                        </td>
                        <td className="p-3 text-center">
                          {item.status === 'CLOSED' ? (
                            <button
                              type="button"
                              onClick={() => setReopenModal({
                                isOpen: true,
                                historyId: item.id,
                                periodLabel: item.periodeLabel,
                                reason: ''
                              })}
                              className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 font-bold rounded-lg text-xs transition inline-flex items-center gap-1"
                              title="Buka kembali periode ini untuk perbaikan transaksi"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Re-Open</span>
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">
                              Dibalik: {item.reopenedAt ? new Date(item.reopenedAt).toLocaleDateString('id-ID') : '-'}
                            </span>
                          )}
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

      {/* MODAL KONFIRMASI EKSEKUSI TUTUP BUKU */}
      {isConfirmCloseModalOpen && closingPreview && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="p-3 bg-rose-100 text-rose-700 rounded-xl">
                <CalendarCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-slate-900">Konfirmasi Eksekusi Tutup Buku</h4>
                <p className="text-xs text-slate-500">Tindakan ini akan mengunci seluruh transaksi pada periode tersebut.</p>
              </div>
            </div>

            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs text-rose-950 space-y-2">
              <p className="font-bold text-rose-900 text-sm">
                Rincian Penutupan Buku:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Periode: <strong>{closingPreview.startDate}</strong> s/d <strong>{closingPreview.endDate}</strong></li>
                <li>Laba / (Rugi) Bersih yang dibukukan: <strong>Rp {closingPreview.labaBersih.toLocaleString('id-ID')}</strong></li>
                <li>Akun Laba Ditahan: <strong>{closingAkunLaba}</strong></li>
                <li>Tanggal Kunci Baru: Seluruh transaksi &le; <strong>{closingPreview.endDate}</strong> akan dikunci dari edit/hapus.</li>
              </ul>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Memo / Catatan Penutupan (Opsional)
              </label>
              <input
                type="text"
                value={closingMemo}
                onChange={e => setClosingMemo(e.target.value)}
                placeholder="Contoh: Tutup buku bulanan reguler telah diverifikasi"
                className="w-full border-slate-300 rounded-xl px-3 py-2 border text-xs focus:ring-2 focus:ring-rose-500 outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsConfirmCloseModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleExecuteTutupBuku}
                disabled={isLoading}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-md transition flex items-center gap-2"
              >
                {isLoading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>Ya, Eksekusi Tutup Buku Sekarang</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL RE-OPEN (BUKA KEMBALI) TUTUP BUKU */}
      {reopenModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="p-3 bg-amber-100 text-amber-700 rounded-xl">
                <RotateCcw className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">Buka Kunci Periode ({reopenModal.periodLabel})</h4>
                <p className="text-xs text-slate-500">Membatalkan jurnal penutup dan membuka kunci transaksi.</p>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900">
              <p>
                Sistem akan membuat <strong>Jurnal Pembalik (Storno Entry)</strong> untuk membatalkan jurnal penutup yang telah terbentuk, serta memundurkan tanggal kunci transaksi secara aman.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Alasan Pembukaan Kembali (Audit Trail) <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={reopenModal.reason}
                onChange={e => setReopenModal(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="Jelaskan alasan perbaikan transaksi, misalnya: Koreksi faktur pembelian kain nomor PGD-xxx"
                className="w-full border-slate-300 rounded-xl p-3 border text-xs focus:ring-2 focus:ring-amber-500 outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setReopenModal({ isOpen: false, historyId: '', periodLabel: '', reason: '' })}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReopen}
                disabled={isLoading || !reopenModal.reason.trim()}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs shadow-md transition flex items-center gap-2 disabled:opacity-40"
              >
                {isLoading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <RotateCcw className="w-4 h-4" />
                )}
                <span>Konfirmasi Buka Kunci</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 7: SETTING DATABASE FIRESTORE --- */}
      {activeTab === 'database' && (
        <div className="space-y-6">
          {/* Provider Notice / Status Banner */}
          {activeProvider === 'supabase' ? (
            <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-amber-500 text-white rounded-2xl shrink-0">
                  <AlertCircle className="w-7 h-7" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <h4 className="text-lg font-black text-amber-950">
                      Pengaturan Database Firestore Sedang Dinonaktifkan
                    </h4>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white">
                      Supabase Aktif
                    </span>
                  </div>
                  <p className="text-sm text-amber-900 leading-relaxed">
                    Saat ini aplikasi menggunakan <strong>Supabase Cloud (PostgreSQL)</strong> sebagai database utama untuk semua transaksi realtime. Form dan sinkronisasi Firestore di halaman ini <strong>dinonaktifkan secara otomatis</strong> agar tidak terjadi duplikasi atau konflik penyimpanan.
                  </p>
                  <div className="bg-white/80 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950 font-medium flex items-center justify-between flex-wrap gap-2">
                    <span>
                      💡 <strong>Petunjuk:</strong> Untuk mengubah provider database, mengedit kredensial Supabase, atau migrasi data, silakan gunakan menu <strong>Database & Backup Manager</strong> di sidebar.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-indigo-900">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-600 text-white rounded-xl shrink-0">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-bold text-sm text-indigo-950">Konfigurasi Google Firestore Aktif</h5>
                  <p className="text-xs text-indigo-700 mt-0.5">
                    Aplikasi saat ini terhubung langsung dengan Google Cloud Firestore. Anda dapat mengatur parameter koneksi Firestore di bawah ini.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Status Connection Card */}
          <div className={`rounded-2xl p-6 text-white shadow-md transition ${
            activeProvider === 'supabase'
              ? 'bg-slate-800 opacity-70'
              : 'bg-gradient-to-r from-slate-900 to-slate-800'
          }`}>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Database className="w-6 h-6 text-emerald-400" />
                  <h4 className="text-xl font-extrabold text-white">Status Database Firestore</h4>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                    activeProvider === 'supabase'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : isCustomDb
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${activeProvider === 'supabase' ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'}`}></span>
                    {activeProvider === 'supabase' ? 'Nonaktif (Supabase Mode)' : isCustomDb ? 'Custom Config' : 'System Default Config'}
                  </span>
                </div>
                <p className="text-slate-300 text-sm max-w-2xl">
                  {activeProvider === 'supabase' 
                    ? 'Database Firestore dalam mode stanby karena Supabase sedang digunakan.' 
                    : 'Pengaturan koneksi Firestore Database tanpa hardcode di source code.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleTestDbConnection}
                  disabled={activeProvider === 'supabase' || testResult.loading}
                  className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold py-2.5 px-4 rounded-xl text-xs md:text-sm flex items-center gap-2 transition shadow-lg disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {testResult.loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Wifi className="w-4 h-4" />
                  )}
                  <span>Uji Koneksi Realtime</span>
                </button>

                <button
                  type="button"
                  onClick={handleSyncAllToCloud}
                  disabled={activeProvider === 'supabase' || isLoading}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs md:text-sm flex items-center gap-2 transition shadow-lg disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <CloudUpload className="w-4 h-4" />
                  )}
                  <span>Upload & Sync Data Lokal ke Firestore</span>
                </button>
              </div>
            </div>

            {testResult.message && (
              <div className={`mt-4 p-4 rounded-xl border text-sm font-semibold flex items-center gap-2 ${
                testResult.success ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200' : 'bg-rose-950/60 border-rose-500/50 text-rose-200'
              }`}>
                {testResult.success ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" /> : <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />}
                <span>{testResult.message}</span>
              </div>
            )}
          </div>

          {/* Form Setup Database */}
          <div className={`bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-6 ${
            activeProvider === 'supabase' ? 'opacity-60 pointer-events-none select-none bg-slate-50' : ''
          }`}>
            <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h4 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <Server className="w-5 h-5 text-red-600" />
                  Konfigurasi Parameter Firestore Database
                </h4>
                <p className="text-sm text-slate-500">
                  {activeProvider === 'supabase'
                    ? 'Form ini terkunci karena database Supabase sedang aktif.'
                    : 'Masukkan parameter kredensial Firebase / Firestore untuk menghubungkan aplikasi ke database Firestore pilihan Anda.'}
                </p>
              </div>

              {isCustomDb && activeProvider === 'firestore' && (
                <button
                  type="button"
                  onClick={handleResetDbConfig}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reset ke Bawaan System
                </button>
              )}
            </div>

            <form onSubmit={handleSaveCustomDbConfig} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Project ID <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    disabled={activeProvider === 'supabase'}
                    value={dbProjectId}
                    onChange={e => setDbProjectId(e.target.value)}
                    placeholder="Contoh: gen-lang-client-0875047606"
                    className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-red-500 outline-none text-sm font-mono disabled:bg-slate-100 disabled:text-slate-400"
                  />
                  <p className="text-xs text-slate-500 mt-1">ID Proyek Google Cloud / Firebase Anda.</p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Firestore Database ID (Opsional)
                  </label>
                  <input
                    type="text"
                    disabled={activeProvider === 'supabase'}
                    value={dbFirestoreDatabaseId}
                    onChange={e => setDbFirestoreDatabaseId(e.target.value)}
                    placeholder="(default) atau ID database khusus"
                    className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-red-500 outline-none text-sm font-mono disabled:bg-slate-100 disabled:text-slate-400"
                  />
                  <p className="text-xs text-slate-500 mt-1">Kosongkan jika menggunakan database default `(default)`.</p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    API Key <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    disabled={activeProvider === 'supabase'}
                    value={dbApiKey}
                    onChange={e => setDbApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-red-500 outline-none text-sm font-mono disabled:bg-slate-100 disabled:text-slate-400"
                  />
                  <p className="text-xs text-slate-500 mt-1">Firebase Web App API Key.</p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Auth Domain
                  </label>
                  <input
                    type="text"
                    disabled={activeProvider === 'supabase'}
                    value={dbAuthDomain}
                    onChange={e => setDbAuthDomain(e.target.value)}
                    placeholder="project-id.firebaseapp.com"
                    className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-red-500 outline-none text-sm font-mono disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    App ID
                  </label>
                  <input
                    type="text"
                    disabled={activeProvider === 'supabase'}
                    value={dbAppId}
                    onChange={e => setDbAppId(e.target.value)}
                    placeholder="1:123456789:web:abcdef..."
                    className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-red-500 outline-none text-sm font-mono disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Storage Bucket (Opsional)
                  </label>
                  <input
                    type="text"
                    disabled={activeProvider === 'supabase'}
                    value={dbStorageBucket}
                    onChange={e => setDbStorageBucket(e.target.value)}
                    placeholder="project-id.appspot.com"
                    className="w-full border-slate-300 rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-red-500 outline-none text-sm font-mono disabled:bg-slate-100 disabled:text-slate-400"
                  />
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-800 space-y-1">
                <p className="font-bold flex items-center gap-1.5 text-sm">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  Petunjuk Pengaturan Database:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Pengaturan koneksi ini disimpan secara aman di browser local environment.</li>
                  <li>Setelah disimpan, koneksi ke Firestore akan langsung diinisialisasi ulang.</li>
                  <li>Semua modul (Jurnal, Pengadaan, Order, POS, COA, Laporan, User, dll) menggunakan koneksi ini untuk sinkronisasi realtime.</li>
                </ul>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={activeProvider === 'supabase'}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-md text-sm flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan & Terapkan Konfigurasi Database</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODALS */}
      <ConfirmModal
        isOpen={deleteParamModal.isOpen}
        title="Hapus Master Parameter"
        message={`Apakah Anda yakin ingin menghapus '${deleteParamModal.item?.Nilai_Parameter}' dari kategori '${deleteParamModal.item?.Kategori_Parameter}'? Data akan dihapus secara permanen.`}
        onConfirm={handleDeleteParamConfirm}
        onClose={() => setDeleteParamModal({ isOpen: false, item: null })}
      />

      <ConfirmModal
        isOpen={isConfirmDeleteDummyBahan}
        title="Hapus Data Dummy Jenis Bahan"
        message="Apakah Anda yakin ingin menghapus seluruh jenis bahan dummy bawaan sistem (Cotton Combed 30s, Cotton Fleece, American Drill)? Data bahan yang Anda buat sendiri tidak akan terhapus."
        confirmLabel="Ya, Hapus Bahan Dummy"
        onConfirm={handleConfirmDeleteDummyBahan}
        onClose={() => setIsConfirmDeleteDummyBahan(false)}
      />

      <ConfirmModal
        isOpen={deleteAkunModal.isOpen}
        title="Hapus Master Kode Akun"
        message={`Apakah Anda yakin ingin menghapus Kode Akun '${deleteAkunModal.item?.kode}' (${deleteAkunModal.item?.nama})?`}
        onConfirm={handleDeleteAkunConfirm}
        onClose={() => setDeleteAkunModal({ isOpen: false, item: null })}
      />

      {/* --- MODAL PRINT PREVIEW MASTER KODE AKUN (COA) --- */}
      {isCoaPrintModalOpen && (() => {
        const company = getCompanyProfile();
        
        // Filter and sort accounts
        let displayAkuns = printCoaFilter === 'ALL'
          ? [...akunList]
          : akunList.filter(a => a.kategori === printCoaFilter);

        displayAkuns.sort((a, b) => a.kode.localeCompare(b.kode, undefined, { numeric: true }));

        const totalAccounts = displayAkuns.length;
        const totalHeader = displayAkuns.filter(a => a.headerDetail === 'Header').length;
        const totalDetail = displayAkuns.filter(a => a.headerDetail !== 'Header').length;

        const countAset = akunList.filter(a => a.kategori === 'Aset').length;
        const countKewajiban = akunList.filter(a => a.kategori === 'Kewajiban').length;
        const countEkuitas = akunList.filter(a => a.kategori === 'Ekuitas').length;
        const countPendapatan = akunList.filter(a => a.kategori === 'Pendapatan').length;
        const countBeban = akunList.filter(a => a.kategori === 'Beban').length;

        const handlePrintCoaDoc = () => {
          const content = document.getElementById('printable-coa-content');
          if (!content) return;
          const win = window.open('', '_blank', 'width=950,height=950');
          if (!win) {
            window.print();
            return;
          }
          win.document.write(`
            <!DOCTYPE html>
            <html>
              <head>
                <title>Master Kode Akun (COA) - ${company.namaPerusahaan || 'ATRA KONVEKSI'}</title>
                <script src="https://cdn.tailwindcss.com"></script>
                <style>
                  @page { size: A4 portrait; margin: 12mm; }
                  body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #fff; color: #0f172a; -webkit-print-color-adjust: exact; print-color-adjust: exact; font-size: 11px; }
                  table { border-collapse: collapse; width: 100%; }
                  th, td { border: 1px solid #94a3b8; }
                  @media print {
                    .no-print { display: none !important; }
                    tr { page-break-inside: avoid; }
                  }
                </style>
              </head>
              <body class="p-4">
                ${content.innerHTML}
                <script>
                  setTimeout(() => {
                    window.print();
                    window.close();
                  }, 500);
                </script>
              </body>
            </html>
          `);
          win.document.close();
        };

        const categories = ['Aset', 'Kewajiban', 'Ekuitas', 'Pendapatan', 'Beban'];

        return (
          <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 md:p-6 overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-5xl w-full p-5 md:p-7 shadow-2xl relative my-auto border border-slate-200">
              {/* Modal Topbar / Controls */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-200 pb-4 mb-5 gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-base md:text-lg">
                      Cetak Master Kode Akun / Chart of Accounts (COA)
                    </h4>
                    <p className="text-xs text-slate-500">
                      Pratinjau dokumen resmi struktur bagan akun akuntansi konveksi.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-end">
                  <select
                    value={printCoaFilter}
                    onChange={e => setPrintCoaFilter(e.target.value)}
                    className="border-slate-300 rounded-xl px-3 py-1.5 border text-xs bg-slate-50 font-semibold focus:ring-2 focus:ring-emerald-500 outline-none"
                  >
                    <option value="ALL">Semua Kategori (Lengkap)</option>
                    <option value="Aset">Hanya Aset (1xxx)</option>
                    <option value="Kewajiban">Hanya Kewajiban (2xxx)</option>
                    <option value="Ekuitas">Hanya Ekuitas (3xxx)</option>
                    <option value="Pendapatan">Hanya Pendapatan (4xxx)</option>
                    <option value="Beban">Hanya Beban & HPP (5xxx)</option>
                  </select>

                  <label className="flex items-center gap-1.5 text-xs text-slate-600 font-medium cursor-pointer bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-xl transition">
                    <input
                      type="checkbox"
                      checked={printGroupByKategori}
                      onChange={e => setPrintGroupByKategori(e.target.checked)}
                      className="rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>Kelompokkan Kategori</span>
                  </label>

                  <button
                    type="button"
                    onClick={handlePrintCoaDoc}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2 px-4 rounded-xl text-xs shadow-md transition flex items-center gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Cetak (Print / PDF)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsCoaPrintModalOpen(false)}
                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* PRINTABLE COA DOCUMENT CONTENT */}
              <div id="printable-coa-content" className="bg-white p-2 md:p-3 text-slate-800 text-xs">
                {/* Header Perusahaan */}
                <div className="flex flex-col md:flex-row justify-between items-start border-b-2 border-slate-900 pb-4 mb-4 gap-4">
                  <div>
                    {company.logoUrl && (
                      <img src={company.logoUrl} alt="Logo" className="h-10 max-w-[160px] object-contain mb-1" />
                    )}
                    <h2 className="text-lg md:text-xl font-black text-slate-900 tracking-tight uppercase">
                      {company.namaPerusahaan || 'ATRA KONVEKSI & TAILOR'}
                    </h2>
                    <p className="text-slate-600 font-medium text-xs max-w-md">
                      {company.alamat || 'Jl. Industri Konveksi No. 88, Bandung'}
                    </p>
                    <div className="text-xs text-slate-500 mt-1 flex flex-wrap gap-x-4">
                      <span><strong>Telp/WA:</strong> {company.noTelepon || '-'}</span>
                      {company.email && <span><strong>Email:</strong> {company.email}</span>}
                    </div>
                  </div>

                  <div className="md:text-right border-l-2 md:border-l-0 border-emerald-600 pl-3 md:pl-0">
                    <div className="bg-slate-900 text-white font-extrabold px-3 py-1 rounded text-xs uppercase tracking-wider inline-block mb-1">
                      CHART OF ACCOUNTS (COA)
                    </div>
                    <h3 className="font-bold text-base text-slate-800">
                      MASTER BAGAN KODE AKUN
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Tanggal Cetak: <strong>{new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</strong>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Kategori: <strong className="text-slate-800">{printCoaFilter === 'ALL' ? 'Semua Kategori (Aset, Kewajiban, Ekuitas, Pendapatan, Beban)' : printCoaFilter}</strong>
                    </p>
                  </div>
                </div>

                {/* Ringkasan Akun (Stats Box) */}
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 mb-4 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-center">
                  <div className="border-r border-slate-200 last:border-r-0">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold">Total Akun</span>
                    <span className="text-sm font-black text-slate-900">{totalAccounts}</span>
                    <span className="text-[10px] text-slate-400 block">({totalHeader} Hdr / {totalDetail} Dtl)</span>
                  </div>
                  <div className="border-r border-slate-200 last:border-r-0">
                    <span className="text-[10px] text-emerald-700 block uppercase font-bold">1. Aset</span>
                    <span className="text-sm font-bold text-emerald-900">{countAset} Akun</span>
                    <span className="text-[10px] text-emerald-600 block">Neraca (Debit)</span>
                  </div>
                  <div className="border-r border-slate-200 last:border-r-0">
                    <span className="text-[10px] text-blue-700 block uppercase font-bold">2. Kewajiban</span>
                    <span className="text-sm font-bold text-blue-900">{countKewajiban} Akun</span>
                    <span className="text-[10px] text-blue-600 block">Neraca (Kredit)</span>
                  </div>
                  <div className="border-r border-slate-200 last:border-r-0">
                    <span className="text-[10px] text-purple-700 block uppercase font-bold">3. Ekuitas</span>
                    <span className="text-sm font-bold text-purple-900">{countEkuitas} Akun</span>
                    <span className="text-[10px] text-purple-600 block">Neraca (Kredit)</span>
                  </div>
                  <div className="border-r border-slate-200 last:border-r-0">
                    <span className="text-[10px] text-teal-700 block uppercase font-bold">4. Pendapatan</span>
                    <span className="text-sm font-bold text-teal-900">{countPendapatan} Akun</span>
                    <span className="text-[10px] text-teal-600 block">Laba Rugi (Kredit)</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-amber-700 block uppercase font-bold">5. Beban / HPP</span>
                    <span className="text-sm font-bold text-amber-900">{countBeban} Akun</span>
                    <span className="text-[10px] text-amber-600 block">Laba Rugi (Debit)</span>
                  </div>
                </div>

                {/* TABEL DATA AKUN */}
                {printGroupByKategori ? (
                  /* GROUPED VIEW */
                  <div className="space-y-4 mb-5">
                    {categories
                      .filter(cat => printCoaFilter === 'ALL' || printCoaFilter === cat)
                      .map(cat => {
                        const catAkuns = displayAkuns.filter(a => a.kategori === cat);
                        if (catAkuns.length === 0) return null;

                        const catPrefix = cat === 'Aset' ? '1xxx' : cat === 'Kewajiban' ? '2xxx' : cat === 'Ekuitas' ? '3xxx' : cat === 'Pendapatan' ? '4xxx' : '5xxx';
                        const catPos = ['Aset', 'Kewajiban', 'Ekuitas'].includes(cat) ? 'Neraca' : 'Laba Rugi';
                        const catSaldo = ['Aset', 'Beban'].includes(cat) ? 'Debit' : 'Kredit';

                        return (
                          <div key={cat} className="border border-slate-300 rounded-lg overflow-hidden">
                            <div className="bg-slate-100 px-3 py-1.5 font-bold text-slate-800 text-xs flex items-center justify-between border-b border-slate-300">
                              <span className="uppercase tracking-wider font-extrabold">
                                KELOMPOK {cat.toUpperCase()} ({catPrefix}) — Pos: {catPos} (Normal: {catSaldo})
                              </span>
                              <span className="text-[11px] font-semibold text-slate-600">
                                {catAkuns.length} Akun
                              </span>
                            </div>

                            <table className="w-full text-left border-collapse text-[11px]">
                              <thead>
                                <tr className="bg-slate-50 text-slate-700 font-bold uppercase text-[10px] border-b border-slate-300">
                                  <th className="p-1.5 border-r border-slate-300 w-24">Kode Akun</th>
                                  <th className="p-1.5 border-r border-slate-300">Nama Akun Jurnal</th>
                                  <th className="p-1.5 border-r border-slate-300 w-24 text-center">Tipe</th>
                                  <th className="p-1.5 border-r border-slate-300 w-24 text-center">Pos Laporan</th>
                                  <th className="p-1.5 border-r border-slate-300 w-24 text-center">Saldo Normal</th>
                                  <th className="p-1.5 w-24 text-center">Induk</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200">
                                {catAkuns.map((item, idx) => {
                                  const isHeader = item.headerDetail === 'Header';
                                  const level = item.level || (item.parentKode ? 3 : (item.kode.endsWith('000') ? 1 : (item.kode.endsWith('00') ? 2 : 3)));
                                  const indentPx = (level - 1) * 14;

                                  return (
                                    <tr key={idx} className={isHeader ? 'bg-slate-50 font-bold' : ''}>
                                      <td className="p-1.5 border-r border-slate-300 font-mono font-bold text-slate-900">
                                        <span style={{ paddingLeft: `${indentPx}px` }}>
                                          {level > 1 && <span className="text-slate-400 font-normal mr-1">└─</span>}
                                          {item.kode}
                                        </span>
                                      </td>
                                      <td className={`p-1.5 border-r border-slate-300 ${isHeader ? 'font-bold text-slate-900' : 'text-slate-800'}`}>
                                        {item.nama}
                                      </td>
                                      <td className="p-1.5 border-r border-slate-300 text-center">
                                        {isHeader ? (
                                          <span className="font-extrabold uppercase text-[10px] text-slate-700 bg-slate-200 px-1.5 py-0.5 rounded">
                                            Induk
                                          </span>
                                        ) : (
                                          <span className="text-[10px] text-emerald-800 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">
                                            Detail
                                          </span>
                                        )}
                                      </td>
                                      <td className="p-1.5 border-r border-slate-300 text-center text-slate-600 font-medium">
                                        {item.posLaporan || catPos}
                                      </td>
                                      <td className="p-1.5 border-r border-slate-300 text-center font-bold text-slate-700">
                                        {item.saldoNormal || catSaldo}
                                      </td>
                                      <td className="p-1.5 text-center font-mono text-[10px] text-slate-500">
                                        {item.parentKode || '-'}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        );
                      })}
                  </div>
                ) : (
                  /* UNGROUPED FLAT VIEW */
                  <div className="border border-slate-300 rounded-lg overflow-hidden mb-5">
                    <table className="w-full text-left border-collapse text-[11px]">
                      <thead>
                        <tr className="bg-slate-100 text-slate-800 font-bold uppercase text-[10px] border-b border-slate-300">
                          <th className="p-1.5 border-r border-slate-300 w-24">Kode Akun</th>
                          <th className="p-1.5 border-r border-slate-300">Nama Akun Jurnal</th>
                          <th className="p-1.5 border-r border-slate-300 w-24 text-center">Tipe</th>
                          <th className="p-1.5 border-r border-slate-300 w-24 text-center">Kategori</th>
                          <th className="p-1.5 border-r border-slate-300 w-24 text-center">Pos Laporan</th>
                          <th className="p-1.5 border-r border-slate-300 w-24 text-center">Saldo Normal</th>
                          <th className="p-1.5 w-24 text-center">Induk</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {displayAkuns.map((item, idx) => {
                          const isHeader = item.headerDetail === 'Header';
                          const level = item.level || (item.parentKode ? 3 : (item.kode.endsWith('000') ? 1 : (item.kode.endsWith('00') ? 2 : 3)));
                          const indentPx = (level - 1) * 14;

                          return (
                            <tr key={idx} className={isHeader ? 'bg-slate-50 font-bold' : ''}>
                              <td className="p-1.5 border-r border-slate-300 font-mono font-bold text-slate-900">
                                <span style={{ paddingLeft: `${indentPx}px` }}>
                                  {level > 1 && <span className="text-slate-400 font-normal mr-1">└─</span>}
                                  {item.kode}
                                </span>
                              </td>
                              <td className={`p-1.5 border-r border-slate-300 ${isHeader ? 'font-bold text-slate-900' : 'text-slate-800'}`}>
                                {item.nama}
                              </td>
                              <td className="p-1.5 border-r border-slate-300 text-center">
                                {isHeader ? (
                                  <span className="font-extrabold uppercase text-[10px] text-slate-700 bg-slate-200 px-1.5 py-0.5 rounded">
                                    Induk
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-emerald-800 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">
                                    Detail
                                  </span>
                                )}
                              </td>
                              <td className="p-1.5 border-r border-slate-300 text-center font-semibold text-slate-700">
                                {item.kategori}
                              </td>
                              <td className="p-1.5 border-r border-slate-300 text-center text-slate-600 font-medium">
                                {item.posLaporan || (['Aset', 'Kewajiban', 'Ekuitas'].includes(item.kategori) ? 'Neraca' : 'Laba Rugi')}
                              </td>
                              <td className="p-1.5 border-r border-slate-300 text-center font-bold text-slate-700">
                                {item.saldoNormal || (['Aset', 'Beban'].includes(item.kategori) ? 'Debit' : 'Kredit')}
                              </td>
                              <td className="p-1.5 text-center font-mono text-[10px] text-slate-500">
                                {item.parentKode || '-'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Catatan & Ketentuan Akuntansi */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 mb-4 text-[10.5px] text-slate-600">
                  <span className="font-bold text-slate-800 block mb-0.5">Catatan Struktur Akun:</span>
                  <ul className="list-disc pl-4 space-y-0.5">
                    <li><strong>Akun Induk (Header):</strong> Berfungsi sebagai kepala kelompok/sub-kategori bagan akun. Tidak dapat digunakan untuk input transaksi jurnal langsung.</li>
                    <li><strong>Akun Detail (Anak):</strong> Akun aktif bertingkat operasional yang digunakan dalam pencatatan Jurnal Umum, Kas & Bank, Pengadaan, Penjualan, dan Produksi.</li>
                  </ul>
                </div>

                {/* Kolom Otorisasi & Pengesahan */}
                <div className="grid grid-cols-3 gap-6 text-center pt-3 border-t border-slate-300 text-xs">
                  <div>
                    <p className="text-slate-500 mb-12">Disiapkan Oleh (Staff Akuntansi),</p>
                    <p className="font-bold border-b border-slate-400 inline-block px-6 pb-1">
                      (....................................)
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-12">Diperiksa Oleh (Finance Manager),</p>
                    <p className="font-bold border-b border-slate-400 inline-block px-6 pb-1">
                      (....................................)
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 mb-12">Disetujui Oleh (Direktur / Owner),</p>
                    <p className="font-bold border-b border-slate-400 inline-block px-6 pb-1">
                      (....................................)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
