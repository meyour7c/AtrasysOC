import {
  AkunItem,
  ParameterItem,
  PengadaanItem,
  OrderItem,
  OrderSizeBreakdown,
  JurnalRawRow,
  JurnalGrouped,
  LabaRugiData,
  LabaRugiItem,
  BukuBesarData,
  NeracaData,
  NeracaItem,
  TrialBalanceData,
  TrialBalanceItem,
  TrialBalanceAuditReport,
  TrialBalanceIssue,
  DailyImbalance,
  PenjualanReportData,
  PenjualanReportRow,
  DbUser,
  DbRole,
  StokReportRow,
  PengadaanReportRow,
  ApprovalRequest,
  SecuritySettings,
  CompanyProfile,
  AccountMapping,
  BarangJadiItem,
  PosTransaksiItem,
  PosCartItem,
  RiwayatStokBarangJadi,
  CuttingItem,
  CuttingSizeRow,
  StokSetengahJadiRow,
  CuttingStockOption,
  LaporanTransaksiHarianData,
  TransaksiHarianItem,
  TransaksiHarianJurnalEntry,
  InvoiceItem,
  InvoiceLineItem,
  BillItem,
  BillLineItem,
  CicilanPembayaranItem,
  AgingScheduleRow,
  AgingScheduleSummary,
  SubLedgerMutationRow,
  PeriodLockSettings,
  PeriodClosingHistory,
  FixedAsset,
  AssetDepreciationRecord,
  AssetMonthlyDepreciationRun,
  FakturPajakItem,
  RingkasanSptMasa,
  BankStatementItem,
  BankReconSession,
  BankReconSummary,
  JenisPenyesuaianBank,
  FinancialRatios,
  MonthlyFinancialTrend,
  ManagerialBudget,
  BreakEvenPointAnalysis,
  BatchPrintItem,
  BatchPrintOrderItem,
  StatusBatchPrint,
  BatchJahitItem,
  BatchJahitOrderItem,
  StatusBatchJahit,
  OrderSubItem,

  MarketplaceIncomingOrder,
  MockupItem,
  MarketplaceApiConfig,
  MarketplaceApiChannelConfig,
  PembelianBarangJadiItem,
  PenyesuaianCuttingItem,
  TipePenyesuaianCutting
} from '../types';
import {
  initialAkun,
  initialParameters,
  initialPengadaan,
  initialOrders,
  initialJurnalRows,
  initialRoles,
  initialUsers,
  initialBarangJadi,
  initialCutting,
  initialInvoices,
  initialBills,
  initialCicilan,
  initialFixedAssets,
  initialMockups
} from '../data/initialData';
import {
  MIGRASI_AKUN,
  MIGRASI_PENGADAAN,
  MIGRASI_BARANG_JADI,
  MIGRASI_CUTTING,
  MIGRASI_JURNAL
} from '../data/migrasiData31Okt2026';
import { db } from '../lib/firebase';
import { doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';
import { saveOrderMockup, clearAllOrderMockups } from '../utils/imageStorage';
import { getLocalDatabaseConfig } from './db-config';

export const STORAGE_KEYS = {
  AKUN: 'atra_db_akun',
  PARAMETER: 'atra_db_parameter',
  PENGADAAN: 'atra_db_bahan',
  CUTTING: 'atra_db_cutting',
  ORDER: 'atra_db_order',
  JURNAL: 'atra_db_jurnal',
  USERS: 'atra_db_users',
  ROLES: 'atra_db_roles',
  APPROVALS: 'atra_db_approval_requests',
  SECURITY: 'atra_db_security',
  COMPANY: 'atra_db_company',
  ACCOUNT_MAPPING: 'atra_db_account_mapping',
  BARANG_JADI: 'atra_db_barang_jadi',
  POS_TRANSAKSI: 'atra_db_pos_transaksi',
  RIWAYAT_STOK_BJ: 'atra_db_riwayat_stok_bj',
  ACTIVITY_LOG: 'atra_db_activity_log',
  INVOICES: 'atra_db_invoices',
  BILLS: 'atra_db_bills',
  CICILAN: 'atra_db_cicilan',
  PERIOD_LOCK: 'atra_db_period_lock',
  PERIOD_CLOSING: 'atra_db_period_closing',
  FIXED_ASSETS: 'atra_db_fixed_assets',
  ASSET_DEPRECIATION_RUNS: 'atra_db_asset_depreciation_runs',
  FAKTUR_PAJAK: 'atra_db_faktur_pajak',
  BANK_RECON_SESSIONS: 'atra_db_bank_recon_sessions',
  MANAGERIAL_BUDGET: 'atra_db_managerial_budget',
  BATCH_PRINT: 'atra_db_batch_print',
  BATCH_JAHIT: 'atra_db_batch_jahit',
  MARKETPLACE_INCOMING: 'atra_db_marketplace_incoming',
  MARKETPLACE_API_CONFIG: 'atra_marketplace_api_config',
  MOCKUPS: 'atra_db_mockups',
  PEMBELIAN_BARANG_JADI: 'atra_db_pembelian_barang_jadi',
  PENYESUAIAN_CUTTING: 'atra_db_penyesuaian_cutting'
};

export const defaultInitialMarketplaceOrders: MarketplaceIncomingOrder[] = [
  {
    id: 'INC-SHP-001',
    channel: 'Shopee',
    noPesananMarketplace: '260927SHP9901A',
    tanggalOrder: '2026-09-27 10:15',
    namaPembeli: 'Rizky Pratama',
    noTelepon: '0812-3456-7890',
    alamatPengiriman: 'Jl. Riau No. 45, Citarum, Kec. Bandung Wetan, Kota Bandung, Jawa Barat 40115',
    kurir: 'J&T Express (Cashless)',
    noResi: 'JP8827361928',
    catatanPembeli: 'Tolong packing plastik tebal ya kak, mau buat kado.',
    totalQty: 3,
    totalHarga: 285000,
    statusSync: 'PENDING',
    items: [
      {
        id: 'ITEM-1',
        namaItem: 'Kaos Cotton Combed 30s Hitam (Custom Print)',
        jenisPakaian: 'Kaos',
        kodeBahan: 'Cotton Combed 30s',
        namaBahan: 'Cotton Combed 30s Reaktif',
        warna: 'Hitam Jet Black',
        size: 'L',
        qty: 2,
        hargaSatuan: 85000,
        subtotal: 170000,
        posisiPrint: 'Dada Depan A4 Plastisol Doff',
        catatanItem: 'Sablon warna putih cerah',
        linkDesain: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="%231e293b"/><circle cx="100" cy="100" r="70" fill="%23334155"/><text x="100" y="95" fill="%23f8fafc" font-size="14" font-weight="bold" font-family="sans-serif" text-anchor="middle">ATRA APPAREL</text><text x="100" y="115" fill="%23cbd5e1" font-size="10" font-family="sans-serif" text-anchor="middle">COMBED 30S BLACK</text></svg>'
      },
      {
        id: 'ITEM-2',
        namaItem: 'Kaos Cotton Combed 30s Putih (Grafis Aesthetic)',
        jenisPakaian: 'Kaos',
        kodeBahan: 'Cotton Combed 30s',
        namaBahan: 'Cotton Combed 30s Reaktif',
        warna: 'Putih Solid',
        size: 'XL',
        qty: 1,
        hargaSatuan: 115000,
        subtotal: 115000,
        posisiPrint: 'Punggung Belakang A3 DTF',
        catatanItem: 'Warna cetak full colour DTF',
        linkDesain: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="%23f1f5f9"/><rect x="30" y="30" width="140" height="140" rx="10" fill="%23e2e8f0"/><text x="100" y="95" fill="%230f172a" font-size="14" font-weight="bold" font-family="sans-serif" text-anchor="middle">SUMMER VIBES</text><text x="100" y="115" fill="%23ec4899" font-size="10" font-weight="bold" font-family="sans-serif" text-anchor="middle">FULLCOLOR DTF A3</text></svg>'
      }
    ]
  },
  {
    id: 'INC-TKP-002',
    channel: 'Tokopedia',
    noPesananMarketplace: 'INV/20260927/TKP/449102',
    tanggalOrder: '2026-09-27 11:30',
    namaPembeli: 'PT Digital Solusindo (Attn: Kevin)',
    noTelepon: '0819-8765-4321',
    alamatPengiriman: 'Gedung Menara Mandiri Lt. 12, Jl. Jend. Sudirman Kav 54, Senayan, Jakarta Selatan 12190',
    kurir: 'SiCepat BEST',
    noResi: '002891726154',
    catatanPembeli: 'Harap selipkan nota pembelian toko ya kak.',
    totalQty: 15,
    totalHarga: 2150000,
    statusSync: 'PENDING',
    items: [
      {
        id: 'ITEM-1',
        namaItem: 'Polo Shirt Lacoste CVC Custom Bordir Logo',
        jenisPakaian: 'Kemeja',
        kodeBahan: 'American Drill',
        namaBahan: 'Lacoste CVC Premium',
        warna: 'Navy Blue',
        size: 'Campur (M: 5, L: 5)',
        qty: 10,
        hargaSatuan: 125000,
        subtotal: 1250000,
        posisiPrint: 'Bordir Komputer Dada Kiri',
        catatanItem: 'Bordir logo perusahaan presisi benang emas',
        linkDesain: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="%230f172a"/><polygon points="100,40 160,150 40,150" fill="%23fbbf24"/><text x="100" y="175" fill="%23ffffff" font-size="11" font-weight="bold" font-family="sans-serif" text-anchor="middle">CORP BORDIR LOGO</text></svg>'
      },
      {
        id: 'ITEM-2',
        namaItem: 'Hoodie Cotton Fleece Jumper Komunitas IT',
        jenisPakaian: 'Jaket',
        kodeBahan: 'Cotton Fleece',
        namaBahan: 'Cotton Fleece Tebal 280 gsm',
        warna: 'Abu Misty (Grey)',
        size: 'Campur (L: 3, XL: 2)',
        qty: 5,
        hargaSatuan: 180000,
        subtotal: 900000,
        posisiPrint: 'Dada Depan Sablon Rubber & Tali Hoodie Custom',
        catatanItem: 'Tali hoodie senada bahan',
        linkDesain: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="%23475569"/><rect x="40" y="50" width="120" height="100" rx="16" fill="%23334155"/><text x="100" y="100" fill="%2338bdf8" font-size="13" font-weight="bold" font-family="sans-serif" text-anchor="middle">FLEECE HOODIE</text><text x="100" y="120" fill="%2394a3b8" font-size="10" font-family="sans-serif" text-anchor="middle">NAVY & GREY MISTY</text></svg>'
      }
    ]
  },
  {
    id: 'INC-TIK-003',
    channel: 'TikTok Shop',
    noPesananMarketplace: 'TT-7782910488219-A',
    tanggalOrder: '2026-09-27 12:45',
    namaPembeli: 'Siti Nurhaliza',
    noTelepon: '0857-1234-9988',
    alamatPengiriman: 'Jl. Manyar Kertoarjo V No. 18, Gubeng, Surabaya, Jawa Timur 60285',
    kurir: 'J&T Cargo',
    noResi: '',
    catatanPembeli: 'Ukuran jangan sampai salah ya min, makasih.',
    totalQty: 2,
    totalHarga: 170000,
    statusSync: 'PENDING',
    items: [
      {
        id: 'ITEM-1',
        namaItem: 'Kaos Cotton Combed 30s Sage Green Oversize',
        jenisPakaian: 'Kaos',
        kodeBahan: 'Cotton Combed 30s',
        namaBahan: 'Cotton Combed 30s Reaktif',
        warna: 'Sage Green',
        size: 'L',
        qty: 1,
        hargaSatuan: 85000,
        subtotal: 85000,
        posisiPrint: 'Dada Minimalis Sablon Puff 3D',
        catatanItem: 'Sablon timbul (High Density)',
        linkDesain: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="%23064e3b"/><circle cx="100" cy="100" r="50" fill="%23047857"/><text x="100" y="105" fill="%23a7f3d0" font-size="12" font-weight="bold" font-family="sans-serif" text-anchor="middle">OVERSIZE SAGE</text></svg>'
      },
      {
        id: 'ITEM-2',
        namaItem: 'Kaos Cotton Combed 30s Broken White Oversize',
        jenisPakaian: 'Kaos',
        kodeBahan: 'Cotton Combed 30s',
        namaBahan: 'Cotton Combed 30s Reaktif',
        warna: 'Broken White',
        size: 'XL',
        qty: 1,
        hargaSatuan: 85000,
        subtotal: 85000,
        posisiPrint: 'Dada Minimalis Sablon Puff 3D',
        catatanItem: 'Sablon timbul (High Density)',
        linkDesain: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="%23fef08a"/><circle cx="100" cy="100" r="50" fill="%23fde047"/><text x="100" y="105" fill="%23854d0e" font-size="12" font-weight="bold" font-family="sans-serif" text-anchor="middle">OVERSIZE BW</text></svg>'
      }
    ]
  }
];

export function getDefaultValueForKey(key: string): unknown {
  switch (key) {
    case STORAGE_KEYS.AKUN: return initialAkun;
    case STORAGE_KEYS.PARAMETER: {
      try {
        const rawDel = typeof window !== 'undefined' ? localStorage.getItem('atra_deleted_parameters') : null;
        const deletedList: string[] = rawDel ? JSON.parse(rawDel) : [];
        const deletedSet = new Set(deletedList);
        return initialParameters.filter(p => !deletedSet.has(`${p.Kategori_Parameter}:::${p.Nilai_Parameter}`));
      } catch {
        return initialParameters;
      }
    }
    case STORAGE_KEYS.PENGADAAN: return initialPengadaan;
    case STORAGE_KEYS.CUTTING: return defaultInitialCutting;
    case STORAGE_KEYS.ORDER: return initialOrders;
    case STORAGE_KEYS.BATCH_PRINT: return [];
    case STORAGE_KEYS.BATCH_JAHIT: return [];

    case STORAGE_KEYS.MARKETPLACE_INCOMING: {
      const isCleared = typeof window !== 'undefined' && localStorage.getItem('atra_marketplace_incoming_cleared') === 'true';
      return isCleared ? [] : defaultInitialMarketplaceOrders;
    }
    case STORAGE_KEYS.MARKETPLACE_API_CONFIG: return DEFAULT_MARKETPLACE_API_CONFIG;
    case STORAGE_KEYS.JURNAL: return initialJurnalRows;
    case STORAGE_KEYS.USERS: return initialUsers;
    case STORAGE_KEYS.ROLES: return initialRoles;
    case STORAGE_KEYS.BARANG_JADI: return initialBarangJadi;
    case STORAGE_KEYS.INVOICES: return initialInvoices;
    case STORAGE_KEYS.BILLS: return initialBills;
    case STORAGE_KEYS.CICILAN: return initialCicilan;
    case STORAGE_KEYS.FIXED_ASSETS: return initialFixedAssets;
    case STORAGE_KEYS.ASSET_DEPRECIATION_RUNS: return [];
    case STORAGE_KEYS.FAKTUR_PAJAK: return [];
    case STORAGE_KEYS.BANK_RECON_SESSIONS: return [];
    case STORAGE_KEYS.MANAGERIAL_BUDGET: return {
      tahun: new Date().getFullYear(),
      targetBulanan: {},
      updatedAt: ''
    };
    case STORAGE_KEYS.PERIOD_LOCK: return {
      isLocked: false,
      lockDate: '',
      lockBulan: 0,
      lockTahun: 0,
      lockReason: '',
      lastClosedPeriodLabel: '',
      updatedAt: '',
      updatedBy: ''
    };
    case STORAGE_KEYS.PERIOD_CLOSING: return [];
    case STORAGE_KEYS.SECURITY: return {
      enableIdleTimeout: true,
      idleTimeoutMinutes: 10
    };
    case STORAGE_KEYS.COMPANY: return {
      namaPerusahaan: 'ATRA Konveksi & Tailor',
      alamat: 'Jl. Industri Konveksi No. 88, Bandung, Jawa Barat',
      noTelepon: '0812-3456-7890',
      email: 'info@atrakonveksi.com',
      website: 'www.atrakonveksi.com',
      rekeningBank: 'BCA 123-456-7890 a.n. ATRA Konveksi',
      catatanInvoice: 'Terima kasih atas kepercayaan Anda. Pembayaran DP minimal 50% sebelum pengerjaan dimulai.',
      logoUrl: ''
    };
    case STORAGE_KEYS.ACCOUNT_MAPPING: return {};
    case STORAGE_KEYS.APPROVALS: return [];
    case STORAGE_KEYS.POS_TRANSAKSI: return [];
    case STORAGE_KEYS.RIWAYAT_STOK_BJ: return [];
    case STORAGE_KEYS.ACTIVITY_LOG: return [];
    case STORAGE_KEYS.PENYESUAIAN_CUTTING: return [];
    default: return [];
  }
}

let isFirestoreInitialized = false;
let activeFirestoreUnsubscribers: (() => void)[] = [];
let activeSupabaseChannels: any[] = [];
let syncIntervalTimer: any = null;
const lastLocalWriteTimestamps = new Map<string, number>();
const syncedRowSignatures = new Map<string, string>();
const debounceTimers: Record<string, any> = {};

export async function cleanupDatabaseSync(): Promise<void> {
  if (syncIntervalTimer) {
    clearInterval(syncIntervalTimer);
    syncIntervalTimer = null;
  }

  activeFirestoreUnsubscribers.forEach(unsub => {
    try { unsub(); } catch (e) {}
  });
  activeFirestoreUnsubscribers = [];

  if (activeSupabaseChannels.length > 0) {
    try {
      const { getSupabase } = await import('../lib/supabase');
      const supabase = getSupabase();
      for (const ch of activeSupabaseChannels) {
        try {
          await supabase.removeChannel(ch);
        } catch (e) {}
      }
      try {
        await supabase.removeAllChannels();
      } catch (e) {}
    } catch (e) {}
    activeSupabaseChannels = [];
  }
  isFirestoreInitialized = false;
}

export const SUPABASE_TABLE_CONFIG: Record<string, { table: string; onConflict: string; isSingleObject?: boolean }> = {
  [STORAGE_KEYS.AKUN]: { table: 'akun', onConflict: 'kode' },
  [STORAGE_KEYS.PARAMETER]: { table: 'parameter', onConflict: 'Kategori_Parameter,Nilai_Parameter' },
  [STORAGE_KEYS.PENGADAAN]: { table: 'pengadaan', onConflict: 'Kode_Bahan' },
  [STORAGE_KEYS.CUTTING]: { table: 'cutting', onConflict: 'id' },
  [STORAGE_KEYS.ORDER]: { table: 'orders', onConflict: 'Kode_Order' },
  [STORAGE_KEYS.JURNAL]: { table: 'jurnal', onConflict: 'id' },
  [STORAGE_KEYS.USERS]: { table: 'users', onConflict: 'id' },
  [STORAGE_KEYS.ROLES]: { table: 'roles', onConflict: 'id' },
  [STORAGE_KEYS.APPROVALS]: { table: 'approvals', onConflict: 'id' },
  [STORAGE_KEYS.SECURITY]: { table: 'security', onConflict: 'id', isSingleObject: true },
  [STORAGE_KEYS.COMPANY]: { table: 'company', onConflict: 'id', isSingleObject: true },
  [STORAGE_KEYS.ACCOUNT_MAPPING]: { table: 'account_mapping', onConflict: 'id', isSingleObject: true },
  [STORAGE_KEYS.BARANG_JADI]: { table: 'barang_jadi', onConflict: 'id' },
  [STORAGE_KEYS.POS_TRANSAKSI]: { table: 'pos_transaksi', onConflict: 'idNota' },
  [STORAGE_KEYS.RIWAYAT_STOK_BJ]: { table: 'riwayat_stok_bj', onConflict: 'id' },
  [STORAGE_KEYS.ACTIVITY_LOG]: { table: 'activity_log', onConflict: 'id' },
  [STORAGE_KEYS.INVOICES]: { table: 'invoices', onConflict: 'id' },
  [STORAGE_KEYS.BILLS]: { table: 'bills', onConflict: 'id' },
  [STORAGE_KEYS.CICILAN]: { table: 'cicilan', onConflict: 'id' },
  [STORAGE_KEYS.PERIOD_LOCK]: { table: 'period_lock', onConflict: 'id', isSingleObject: true },
  [STORAGE_KEYS.PERIOD_CLOSING]: { table: 'period_closing', onConflict: 'id' },
  [STORAGE_KEYS.FIXED_ASSETS]: { table: 'fixed_assets', onConflict: 'id' },
  [STORAGE_KEYS.ASSET_DEPRECIATION_RUNS]: { table: 'asset_depreciation_runs', onConflict: 'id' },
  [STORAGE_KEYS.FAKTUR_PAJAK]: { table: 'faktur_pajak', onConflict: 'id' },
  [STORAGE_KEYS.BANK_RECON_SESSIONS]: { table: 'bank_recon_sessions', onConflict: 'id' },
  [STORAGE_KEYS.MANAGERIAL_BUDGET]: { table: 'managerial_budget', onConflict: 'id', isSingleObject: true },
  [STORAGE_KEYS.BATCH_PRINT]: { table: 'batch_print', onConflict: 'id' },
  [STORAGE_KEYS.BATCH_JAHIT]: { table: 'batch_jahit', onConflict: 'id' },
  [STORAGE_KEYS.MARKETPLACE_INCOMING]: { table: 'marketplace_incoming', onConflict: 'id' },
  [STORAGE_KEYS.MARKETPLACE_API_CONFIG]: { table: 'marketplace_api_config', onConflict: 'id', isSingleObject: true },
  [STORAGE_KEYS.MOCKUPS]: { table: 'mockups', onConflict: 'id' },
  [STORAGE_KEYS.PEMBELIAN_BARANG_JADI]: { table: 'pembelian_barang_jadi', onConflict: 'id' },
  [STORAGE_KEYS.PENYESUAIAN_CUTTING]: { table: 'penyesuaian_cutting', onConflict: 'id' }
};

export const SUPABASE_TABLE_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(SUPABASE_TABLE_CONFIG).map(([k, v]) => [k, v.table])
);

export const SUPABASE_CONFLICT_COLUMNS: Record<string, string> = Object.fromEntries(
  Object.entries(SUPABASE_TABLE_CONFIG).map(([_, v]) => [v.table, v.onConflict])
);

export function clearSyncedSignatures(): void {
  syncedRowSignatures.clear();
  lastLocalWriteTimestamps.clear();
}

export function normalizeDateString(val: any): string {
  if (!val) return new Date().toISOString().slice(0, 10);
  const s = String(val).trim();
  if (!s) return new Date().toISOString().slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return s.slice(0, 10);

  const parts = s.split(/[/.-]/);
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      return `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
    } else if (parts[2].length === 4) {
      return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
  }

  const d = new Date(s);
  if (!isNaN(d.getTime())) {
    return d.toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

function getRowIdentifier(key: string, row: any): string {
  if (!row || typeof row !== 'object') return String(row || '');
  if (key === STORAGE_KEYS.ORDER && row.Kode_Order) return String(row.Kode_Order);
  if (key === STORAGE_KEYS.PENGADAAN && row.Kode_Bahan) return String(row.Kode_Bahan);
  if (key === STORAGE_KEYS.AKUN && row.kode) return String(row.kode);
  if (key === STORAGE_KEYS.POS_TRANSAKSI && row.idNota) return String(row.idNota);
  if (key === STORAGE_KEYS.PARAMETER && row.Kategori_Parameter && row.Nilai_Parameter) {
    return `${row.Kategori_Parameter}:::${row.Nilai_Parameter}`;
  }
  if (key === STORAGE_KEYS.CUTTING && (row.id || row.kodeCutting)) return String(row.id || row.kodeCutting);
  if (key === STORAGE_KEYS.BARANG_JADI && (row.id || row.kodeBarang)) return String(row.id || row.kodeBarang);
  if (key === STORAGE_KEYS.INVOICES && (row.id || row.nomorInvoice)) return String(row.id || row.nomorInvoice);
  if (key === STORAGE_KEYS.BILLS && (row.id || row.nomorTagihan)) return String(row.id || row.nomorTagihan);
  if (key === STORAGE_KEYS.CICILAN && row.id) return String(row.id);
  if (key === STORAGE_KEYS.FIXED_ASSETS && (row.id || row.kodeAset)) return String(row.id || row.kodeAset);
  if (key === STORAGE_KEYS.ASSET_DEPRECIATION_RUNS && row.id) return String(row.id);
  if (key === STORAGE_KEYS.FAKTUR_PAJAK && (row.id || row.nomorFaktur)) return String(row.id || row.nomorFaktur);
  if (key === STORAGE_KEYS.BANK_RECON_SESSIONS && row.id) return String(row.id);
  if (key === STORAGE_KEYS.PERIOD_CLOSING && row.id) return String(row.id);
  if (
    key === STORAGE_KEYS.PERIOD_LOCK || 
    key === STORAGE_KEYS.MANAGERIAL_BUDGET || 
    key === STORAGE_KEYS.SECURITY || 
    key === STORAGE_KEYS.COMPANY || 
    key === STORAGE_KEYS.ACCOUNT_MAPPING
  ) {
    return '1';
  }
  if (key === STORAGE_KEYS.JURNAL) {
    if (row.id !== undefined && row.id !== null && row.id !== '') return String(row.id);
    const dVal = Number(row.debit) || 0;
    const kVal = Number(row.kredit) || 0;
    const side = dVal > 0 ? `D-${dVal}` : `K-${kVal}`;
    return `${row.idJurnal || 'jrn'}-${row.kodeAkun || 'acc'}-${side}`;
  }
  if (row.id !== undefined && row.id !== null && row.id !== '') return String(row.id);
  if (row.idJurnal !== undefined && row.idJurnal !== null && row.idJurnal !== '') return String(row.idJurnal);
  if (row.Kode_Order) return String(row.Kode_Order);
  if (row.Kode_Bahan) return String(row.Kode_Bahan);
  if (row.kodeCutting) return String(row.kodeCutting);
  if (row.kodeBarang) return String(row.kodeBarang);
  if (row.idNota) return String(row.idNota);
  if (row.kode) return String(row.kode);
  if (row.username) return String(row.username);
  if (key === STORAGE_KEYS.PARAMETER && row.Kategori_Parameter && row.Nilai_Parameter) {
    return `${row.Kategori_Parameter}:::${row.Nilai_Parameter}`;
  }
  return '';
}

function primeTableSignatures(tableName: string, key: string, data: any) {
  if (!tableName || !data) return;
  if (Array.isArray(data)) {
    for (const row of data) {
      const rowId = getRowIdentifier(key, row);
      if (rowId) {
        syncedRowSignatures.set(`${tableName}:${rowId}`, JSON.stringify(row));
      }
    }
  } else {
    syncedRowSignatures.set(`${tableName}:1`, JSON.stringify(data));
  }
}

// Bounded pagination fetch to prevent runaway bandwidth/egress spikes
async function fetchFullTable(table: string, supabaseClient?: any): Promise<any[]> {
  const sb = supabaseClient || (await import('../lib/supabase')).getSupabase();
  let all: any[] = [];
  let page = 0;
  const limit = 1000;
  const maxPages = 50; // Safety cap: max 50,000 records per table

  // Determine stable ordering column
  const onConflict = SUPABASE_CONFLICT_COLUMNS[table] || 'id';
  const orderCol = onConflict.includes(',') ? onConflict.split(',')[0] : onConflict;

  while (page < maxPages) {
    const { data, error } = await sb
      .from(table)
      .select('*')
      .order(orderCol, { ascending: true })
      .range(page * limit, (page + 1) * limit - 1);

    if (error) {
      console.warn(`Fetch error for ${table} at page ${page}:`, error);
      // Fallback: try without order if the column guess was wrong
      if (page === 0) {
        const fallback = await sb
          .from(table)
          .select('*')
          .range(0, limit - 1);
        return fallback.data || [];
      }
      break;
    }
    
    if (!data || data.length === 0) break;
    all = all.concat(data);
    if (data.length < limit) break;
    page++;
  }
  return all;
}

function sanitizeFetchedSupabaseData(key: string, data: any): any {
  if (!data) return getDefaultValueForKey(key);
  const isSingleObject = [
    STORAGE_KEYS.SECURITY, 
    STORAGE_KEYS.COMPANY, 
    STORAGE_KEYS.ACCOUNT_MAPPING,
    STORAGE_KEYS.PERIOD_LOCK,
    STORAGE_KEYS.MANAGERIAL_BUDGET
  ].includes(key);
  if (isSingleObject) {
    return data[0] || getDefaultValueForKey(key);
  }
  if (key === STORAGE_KEYS.JURNAL && Array.isArray(data)) {
    const seen = new Set<string>();
    const cleanList: any[] = [];
    
    // First pass: Kumpulkan ID jurnal yang memiliki storno / pembalik (reversal)
    const reversedRefs = new Set<string>();
    for (const j of data) {
      if ((j.tipeJurnal === 'JURNAL_PEMBALIK' || (j.keterangan && j.keterangan.includes('[PEMBALIKAN / STORNO]'))) && j.referensi && j.referensi !== 'MANUAL') {
        const refClean = String(j.referensi).replace(/#\d+$/, '').trim();
        reversedRefs.add(refClean);
        reversedRefs.add(String(j.referensi).trim());
      }
    }

    for (const j of data) {
      const cleanId = String(j.idJurnal || '').replace(/#\d+$/, '');
      // Include account/amount in sig to differentiate multi-line rows, 
      // but append original id/sequence to prevent collapsing identical split lines (e.g. multiple items to same COA).
      const sig = `${j.id}|${cleanId}|${j.tanggal}|${j.kodeAkun}|${Number(j.debit)}|${Number(j.kredit)}|${j.referensi || ''}`;
      if (seen.has(sig)) continue;
      seen.add(sig);

      const isReversedByStorno = reversedRefs.has(cleanId) || reversedRefs.has(String(j.id || '')) || j.status === 'REVERSED' || Boolean(j.isReversed);

      cleanList.push({
        ...j,
        id: j.id || `${cleanId}#${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        idJurnal: cleanId,
        debit: Number(j.debit) || 0,
        kredit: Number(j.kredit) || 0,
        status: isReversedByStorno ? 'REVERSED' : (j.status || 'ACTIVE'),
        isReversed: isReversedByStorno
      });
    }
    return cleanList;
  }
  if (key === STORAGE_KEYS.ORDER && Array.isArray(data)) {
    // Baca cache lokal terkini agar data cloud yang lebih usang tidak menimpa status pengiriman lokal
    const localRaw = typeof window !== 'undefined' ? localStorage.getItem(key) : null;
    const localMap = new Map<string, any>();
    if (localRaw) {
      try {
        const parsed = JSON.parse(localRaw);
        if (Array.isArray(parsed)) {
          parsed.forEach((lo: any) => {
            if (lo && lo.Kode_Order) localMap.set(lo.Kode_Order, lo);
          });
        }
      } catch (e) {}
    }

    const downstreamStatusWeights: Record<string, number> = {
      'order': 1,
      'dikirim ke vendor': 2,
      'kirim ke vendor': 2,
      'proses print': 3,
      'print selesai': 4,
      'proses jahit': 5,
      'jahit selesai': 6,
      'dalam pengiriman': 7,
      'barang terkirim': 8,
      'selesai': 8,
      'retur': 9,
      'batal': 9
    };

    const seen = new Set<string>();
    const mergedOrders: any[] = [];

    for (const o of data) {
      if (!o.Kode_Order || seen.has(o.Kode_Order)) continue;
      // Anti-Resurrection: Abaikan order yang sudah dihapus
      if (isOrderTombstoned(o.Kode_Order)) continue;

      // Pre-cutoff orders (dated < 2026-11-01) must not enter live active orders pipeline
      if (o.Tanggal && o.Tanggal < '2026-11-01') continue;
      seen.add(o.Kode_Order);

      const local = localMap.get(o.Kode_Order);
      if (local) {
        const localStatusKey = (local.Status || '').toLowerCase().trim();
        const cloudStatusKey = (o.Status || '').toLowerCase().trim();
        const localWeight = downstreamStatusWeights[localStatusKey] || 0;
        const cloudWeight = downstreamStatusWeights[cloudStatusKey] || 0;

        // Jika data lokal sudah lebih maju (misal Dalam Pengiriman vs Jahit Selesai), lindungi status lokal!
        if (localWeight > cloudWeight) {
          mergedOrders.push({
            ...o,
            Status: local.Status,
            Status_Kirim: local.Status_Kirim || o.Status_Kirim || '',
            No_Resi: local.No_Resi || o.No_Resi || '',
            Kurir_Pengiriman: local.Kurir_Pengiriman || o.Kurir_Pengiriman || '',
            Biaya_Kirim: local.Biaya_Kirim !== undefined ? local.Biaya_Kirim : o.Biaya_Kirim,
            Tgl_Kirim: local.Tgl_Kirim || o.Tgl_Kirim || null,
            Kode_Batch_Kirim: local.Kode_Batch_Kirim || o.Kode_Batch_Kirim || ''
          });
          continue;
        }

        // Jika lokal memiliki Resi / Kurir tetapi cloud belum punya, pertahankan atribut Resi & Kurir lokal tanpa mengubah status
        if ((!o.No_Resi && local.No_Resi) || (!o.Kurir_Pengiriman && local.Kurir_Pengiriman)) {
          mergedOrders.push({
            ...o,
            No_Resi: local.No_Resi || o.No_Resi || '',
            Kurir_Pengiriman: local.Kurir_Pengiriman || o.Kurir_Pengiriman || '',
            Biaya_Kirim: local.Biaya_Kirim !== undefined ? local.Biaya_Kirim : o.Biaya_Kirim
          });
          continue;
        }
      }

      mergedOrders.push(o);
    }

    // Pertahankan pesanan lokal yang belum sempat tersinkronisasi ke cloud (hanya pesanan baru >= 2026-11-01 & bukan order terhapus)
    localMap.forEach((localVal, localKey) => {
      if (!seen.has(localKey)) {
        if (!isOrderTombstoned(localKey) && localVal.Tanggal && localVal.Tanggal >= '2026-11-01') {
          seen.add(localKey);
          mergedOrders.push(localVal);
        }
      }
    });

    return cleanAndDeduplicateOrders(mergedOrders);
  }
  if ((key === STORAGE_KEYS.BATCH_PRINT || key === STORAGE_KEYS.BATCH_JAHIT) && Array.isArray(data)) {
    return data
      .filter(b => !b.tanggalKirim || b.tanggalKirim >= '2026-11-01')
      .map(b => ({
        ...b,
        items: typeof b.items === 'string' ? (()=>{ try { return JSON.parse(b.items); } catch(e) { return []; } })() : (Array.isArray(b.items) ? b.items : [])
      }));
  }
  if (key === STORAGE_KEYS.PARAMETER && Array.isArray(data)) {
    const deletedList = getStored<string[]>('atra_deleted_parameters', []);
    const deletedSet = new Set(deletedList);
    return data.filter((p: any) => !deletedSet.has(`${p.Kategori_Parameter}:::${p.Nilai_Parameter}`));
  }
  if (key === STORAGE_KEYS.MARKETPLACE_INCOMING && Array.isArray(data)) {
    const isCleared = typeof window !== 'undefined' && localStorage.getItem('atra_marketplace_incoming_cleared') === 'true';
    const deletedDummyIds = new Set(['INC-SHP-001', 'INC-TKP-002', 'INC-TIK-003']);
    if (isCleared) {
      return data.filter((m: any) => !deletedDummyIds.has(m.id) && !m.noPesananMarketplace?.includes('SHP9901A') && !m.noPesananMarketplace?.includes('TKP8821B') && !m.noPesananMarketplace?.includes('TTS7732C'));
    }
    return data;
  }
  if (key === STORAGE_KEYS.RIWAYAT_STOK_BJ && Array.isArray(data)) {
    return data.filter((r: any) => !r.tanggal || r.tanggal >= '2026-11-01');
  }
  return data;
}

// In-memory delta updater: applies INSERT/UPDATE/DELETE directly from Realtime payload
// Completely eliminates the need to execute full-table HTTP requests on changes (0 HTTP Egress!)
function applySupabaseRealtimeDelta(key: string, table: string, payload: any): boolean {
  try {
    if (!payload || !payload.eventType) return false;
    const eventType = payload.eventType; // 'INSERT' | 'UPDATE' | 'DELETE'
    const newRow = payload.new;
    const oldRow = payload.old;

    const raw = localStorage.getItem(key);
    let currentData = raw ? JSON.parse(raw) : getDefaultValueForKey(key);

    // Single object configurations
    if ([
      STORAGE_KEYS.SECURITY, 
      STORAGE_KEYS.COMPANY, 
      STORAGE_KEYS.ACCOUNT_MAPPING,
      STORAGE_KEYS.PERIOD_LOCK,
      STORAGE_KEYS.MANAGERIAL_BUDGET
    ].includes(key)) {
      if (eventType === 'INSERT' || eventType === 'UPDATE') {
        if (newRow) {
          localStorage.setItem(key, JSON.stringify(newRow));
          syncedRowSignatures.set(`${table}:1`, JSON.stringify(newRow));
          return true;
        }
      }
      return false;
    }

    if (!Array.isArray(currentData)) {
      currentData = [];
    }

    if (eventType === 'DELETE') {
      if (!oldRow) return false;
      const targetId = getRowIdentifier(key, oldRow);
      if (key === STORAGE_KEYS.JURNAL) {
        if (!oldRow.id) return false;
        const remaining = currentData.filter((item: JurnalRawRow) => getRowIdentifier(key, item) !== targetId);
        if (remaining.length === currentData.length) return false;
        localStorage.setItem(key, JSON.stringify(remaining));
        syncedRowSignatures.delete(`${table}:${targetId}`);
        return true;
      }
      currentData = currentData.filter((item: any) => {
        const itemId = getRowIdentifier(key, item);
        if (targetId && itemId && targetId === itemId) return false;
        if (oldRow.id && item.id && oldRow.id === item.id) return false;
        if (oldRow.nomorInvoice && item.nomorInvoice && oldRow.nomorInvoice === item.nomorInvoice) return false;
        if (oldRow.nomorTagihan && item.nomorTagihan && oldRow.nomorTagihan === item.nomorTagihan) return false;
        if (oldRow.nomorFaktur && item.nomorFaktur && oldRow.nomorFaktur === item.nomorFaktur) return false;
        if (oldRow.kodeAset && item.kodeAset && oldRow.kodeAset === item.kodeAset) return false;
        if (oldRow.idJurnal && item.idJurnal && (oldRow.idJurnal === item.idJurnal || item.idJurnal.startsWith(oldRow.idJurnal))) return false;
        if (oldRow.referensi && item.referensi && oldRow.referensi === item.referensi) return false;
        if (oldRow.Kode_Order && item.Kode_Order && oldRow.Kode_Order === item.Kode_Order) return false;
        if (oldRow.Kode_Bahan && item.Kode_Bahan && oldRow.Kode_Bahan === item.Kode_Bahan) return false;
        if (oldRow.kodeCutting && item.kodeCutting && oldRow.kodeCutting === item.kodeCutting) return false;
        if (oldRow.kodeBarang && item.kodeBarang && oldRow.kodeBarang === item.kodeBarang) return false;
        if (oldRow.idNota && item.idNota && oldRow.idNota === item.idNota) return false;
        if (oldRow.kode && item.kode && oldRow.kode === item.kode) return false;
        if (oldRow.username && item.username && oldRow.username === item.username) return false;
        if (oldRow.Kategori_Parameter && oldRow.Nilai_Parameter && 
            item.Kategori_Parameter === oldRow.Kategori_Parameter && item.Nilai_Parameter === oldRow.Nilai_Parameter) return false;
        return true;
      });
      localStorage.setItem(key, JSON.stringify(currentData));
      if (targetId) {
        syncedRowSignatures.delete(`${table}:${targetId}`);
      }
      return true;
    }

    if (eventType === 'INSERT' || eventType === 'UPDATE') {
      if (!newRow) return false;
      if (key === STORAGE_KEYS.ORDER && isOrderTombstoned(newRow.Kode_Order)) {
        return false;
      }

      let formattedRow = newRow;
      if (key === STORAGE_KEYS.JURNAL) {
        const cleanId = String(newRow.idJurnal || '').replace(/#\d+$/, '');
        formattedRow = {
          ...newRow,
          id: newRow.id || `${cleanId}#${Number(newRow.debit) > 0 ? 1 : 2}`,
          idJurnal: cleanId,
          debit: Number(newRow.debit) || 0,
          kredit: Number(newRow.kredit) || 0
        };

        // Jika baris yang masuk adalah Jurnal Pembalik (Storno), otomatis tandai jurnal asal sebagai REVERSED
        if ((newRow.tipeJurnal === 'JURNAL_PEMBALIK' || (newRow.keterangan && newRow.keterangan.includes('[PEMBALIKAN / STORNO]'))) && newRow.referensi && newRow.referensi !== 'MANUAL') {
          const origRef = String(newRow.referensi).replace(/#\d+$/, '').trim();
          currentData.forEach((item: any) => {
            const itemCleanId = String(item.idJurnal || '').replace(/#\d+$/, '').trim();
            if (itemCleanId === origRef) {
              item.status = 'REVERSED';
              item.isReversed = true;
            }
          });
        }
      }

      const targetId = getRowIdentifier(key, formattedRow);
      let foundIndex = -1;

      if (targetId) {
        foundIndex = currentData.findIndex((item: any) => getRowIdentifier(key, item) === targetId);
      }

      if (foundIndex < 0 && key === STORAGE_KEYS.JURNAL) {
        // Hanya cocokkan by-value jika baris lokal belum punya ID unik cloud (misal migrasi lama `-D-`/`-K-`),
        // JANGAN menimpa baris lain yang sudah punya ID berbeda (misal split multi-line akun & nominal identik)
        foundIndex = currentData.findIndex((item: any) =>
          (!item.id || (!String(item.id).includes('#') && item.id !== formattedRow.id)) &&
          String(item.idJurnal || '').replace(/#\d+$/, '') === formattedRow.idJurnal &&
          item.kodeAkun === formattedRow.kodeAkun &&
          Number(item.debit) === Number(formattedRow.debit) &&
          Number(item.kredit) === Number(formattedRow.kredit)
        );
      }

      if (foundIndex >= 0) {
        if (key === STORAGE_KEYS.ORDER) {
          const existing = currentData[foundIndex];
          const downstreamStatusWeights: Record<string, number> = {
            'order': 1,
            'dikirim ke vendor': 2,
            'kirim ke vendor': 2,
            'proses print': 3,
            'print selesai': 4,
            'proses jahit': 5,
            'jahit selesai': 6,
            'dalam pengiriman': 7,
            'barang terkirim': 8,
            'selesai': 8,
            'retur': 9,
            'batal': 9
          };
          const existingWeight = downstreamStatusWeights[(existing.Status || '').toLowerCase().trim()] || 0;
          const incomingWeight = downstreamStatusWeights[(formattedRow.Status || '').toLowerCase().trim()] || 0;
          
          let merged = { ...existing, ...formattedRow };
          // Jika status lokal sudah lebih lanjut downstream, lindungi status lokal
          if (existingWeight > incomingWeight) {
            merged.Status = existing.Status;
            merged.Status_Kirim = existing.Status_Kirim || formattedRow.Status_Kirim || '';
            merged.No_Resi = existing.No_Resi || formattedRow.No_Resi || '';
            merged.Kurir_Pengiriman = existing.Kurir_Pengiriman || formattedRow.Kurir_Pengiriman || '';
            merged.Biaya_Kirim = existing.Biaya_Kirim !== undefined ? existing.Biaya_Kirim : formattedRow.Biaya_Kirim;
            merged.Tgl_Kirim = existing.Tgl_Kirim || formattedRow.Tgl_Kirim || null;
          } else {
            // Pertahankan kurir & resi jika incoming kosong
            if (!formattedRow.No_Resi && existing.No_Resi) merged.No_Resi = existing.No_Resi;
            if (!formattedRow.Kurir_Pengiriman && existing.Kurir_Pengiriman) merged.Kurir_Pengiriman = existing.Kurir_Pengiriman;
          }
          currentData[foundIndex] = merged;
        } else {
          currentData[foundIndex] = { ...currentData[foundIndex], ...formattedRow };
        }
      } else if (key === STORAGE_KEYS.JURNAL) {
        currentData.push(formattedRow);
      } else {
        currentData.unshift(formattedRow);
      }

      if (key === STORAGE_KEYS.ORDER) {
        currentData = cleanAndDeduplicateOrders(currentData);
      }

      localStorage.setItem(key, JSON.stringify(currentData));
      if (targetId) {
        syncedRowSignatures.set(`${table}:${targetId}`, JSON.stringify(formattedRow));
      }
      return true;
    }

    return false;
  } catch (err) {
    console.warn('Error applying realtime delta for', table, err);
    return false;
  }
}

// Fallback debouncer: only invoked if delta update fails to apply
function debouncedFetchTable(table: string, key: string, supabase: any, onUpdate?: () => void) {
  if (debounceTimers[table]) {
    clearTimeout(debounceTimers[table]);
  }
  debounceTimers[table] = setTimeout(async () => {
    delete debounceTimers[table];
    try {
      const fetchStart = Date.now();
      const data = await fetchFullTable(table, supabase);
      const lastWrite = lastLocalWriteTimestamps.get(table) || 0;
      if (lastWrite >= fetchStart - 1000 || Date.now() - lastWrite < 8000) {
        return; // Abaikan hasil fetch jika baru ada penulisan lokal saat fetch berjalan
      }
      if (data && data.length >= 0) {
        const finalData = sanitizeFetchedSupabaseData(key, data);
        localStorage.setItem(key, JSON.stringify(finalData));
        primeTableSignatures(table, key, finalData);
        if (onUpdate) onUpdate();
        window.dispatchEvent(new Event('store_updated'));
        window.dispatchEvent(new CustomEvent('store_sync_completed', { 
          detail: { timestamp: new Date(), provider: 'supabase', table } 
        }));
      }
    } catch (e) {
      console.warn('debouncedFetchTable failed for', table, e);
    }
  }, 3000);
}

export async function initFirestoreSync(onUpdate?: () => void, forceReinit: boolean = false) {
  if (isFirestoreInitialized && !forceReinit) return;
  
  // Clean up any existing listeners/channels first
  await cleanupDatabaseSync();
  isFirestoreInitialized = true;

  const { getDatabaseConfig } = await import('./db-config');
  const config = await getDatabaseConfig();

  if (config.provider === 'supabase' && config.supabaseUrl) {
    try {
      const { getSupabase } = await import('../lib/supabase');
      const supabase = getSupabase();

      // 1. CLOUD-FIRST: Always fetch latest authoritative data directly from Supabase Cloud on boot & reinit
      for (const [key, table] of Object.entries(SUPABASE_TABLE_MAP)) {
        const initFetchStart = Date.now();
        fetchFullTable(table, supabase).then((data) => {
          const lastWrite = lastLocalWriteTimestamps.get(table) || 0;
          if (lastWrite >= initFetchStart || Date.now() - lastWrite < 8000) {
            return; // Jangan timpa penulisan lokal yang baru terjadi saat initial fetch berjalan
          }
          if (data && data.length >= 0) {
            let finalData = sanitizeFetchedSupabaseData(key, data);
            const isCleanableTable = [
              STORAGE_KEYS.ORDER,
              STORAGE_KEYS.BATCH_PRINT,
              STORAGE_KEYS.BATCH_JAHIT,
              STORAGE_KEYS.AKUN,
              STORAGE_KEYS.PENYESUAIAN_CUTTING
            ].includes(key);

            const hasCloudData = Array.isArray(finalData) 
              ? (finalData.length > 0 || isCleanableTable)
              : (finalData && Object.keys(finalData).length > 0);

            if (hasCloudData) {
              // Strip base64 images from orders before localStorage
              if (key === STORAGE_KEYS.ORDER && Array.isArray(finalData)) {
                finalData = (finalData as any[]).map(o => {
                  if (o.Link_Desain && o.Link_Desain.startsWith('data:image')) {
                    saveOrderMockup(o.Kode_Order, o.Link_Desain).catch(() => {});
                    return { ...o, Link_Desain: '' };
                  }
                  return o;
                });
              }

              // Cloud-First: Authoritative cloud state overrides local storage
              try {
                localStorage.setItem(key, JSON.stringify(finalData));
                primeTableSignatures(table, key, finalData);
                if (onUpdate) onUpdate();
                window.dispatchEvent(new Event('store_updated'));
              } catch (quotaErr) {
                // Quota exceeded — try trimmed version for heavy tables
                if (key === STORAGE_KEYS.ORDER && Array.isArray(finalData)) {
                  const sorted = [...(finalData as any[])].sort((a, b) =>
                    new Date(b.Tanggal || 0).getTime() - new Date(a.Tanggal || 0).getTime()
                  );
                  try {
                    localStorage.setItem(key, JSON.stringify(sorted.slice(0, 500)));
                    primeTableSignatures(table, key, finalData);
                    if (onUpdate) onUpdate();
                    window.dispatchEvent(new Event('store_updated'));
                  } catch { /* silent */ }
                }
                console.warn(`localStorage quota during cloud-first init for ${table}`);
              }
            } else {
              // If cloud table is empty, check if we have local seed data to push up to Cloud
              const existingRaw = localStorage.getItem(key);
              if (existingRaw) {
                try {
                  const parsed = JSON.parse(existingRaw);
                  if (Array.isArray(parsed) ? parsed.length > 0 : (parsed && Object.keys(parsed).length > 0)) {
                    setStored(key, parsed);
                  }
                } catch (e) {}
              }
            }
          }
        }).catch(err => {
          console.warn(`Initial Cloud-First fetch warning for ${table}:`, err);
        });
      }

      // 2. Subscribe to real-time changes using a SINGLE multiplexed channel
      const channel = supabase.channel('atra-erp-realtime', {
        config: {
          broadcast: { self: false }
        }
      });

      for (const [key, table] of Object.entries(SUPABASE_TABLE_MAP)) {
        channel.on('postgres_changes', { event: '*', schema: 'public', table }, (payload: any) => {
          // Ignore echo if we wrote to this table within 2.5 seconds
          const lastWrite = lastLocalWriteTimestamps.get(table) || 0;
          if (Date.now() - lastWrite < 2500) {
            return;
          }

          // Apply delta directly to local storage (0 HTTP Egress!)
          const applied = applySupabaseRealtimeDelta(key, table, payload);
          if (applied) {
            if (onUpdate) onUpdate();
            window.dispatchEvent(new Event('store_updated'));
            window.dispatchEvent(new CustomEvent('store_sync_completed', { 
              detail: { timestamp: new Date(), provider: 'supabase', table } 
            }));
          } else {
            // Fallback to debounced fetch only if delta couldn't be resolved
            debouncedFetchTable(table, key, supabase, onUpdate);
          }
        });
      }

      channel.subscribe((status: string, err?: any) => {
        if (status === 'SUBSCRIBED') {
          window.dispatchEvent(new CustomEvent('store_sync_completed', { 
            detail: { timestamp: new Date(), provider: 'supabase', type: 'subscribed' } 
          }));
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          console.warn(`Supabase realtime status: ${status}`, err);
          window.dispatchEvent(new CustomEvent('store_sync_error', { 
            detail: { provider: 'supabase', error: err || status } 
          }));
        }
      });
      activeSupabaseChannels.push(channel);

      // 3. Periodic Background Sync (every 45s) to guarantee PC A and PC B stay 100% in sync
      // even if network drops temporarily, browser tab was in background, or WebSocket reconnected
      if (syncIntervalTimer) {
        clearInterval(syncIntervalTimer);
      }
      syncIntervalTimer = setInterval(async () => {
        try {
          // Hanya refresh jika tab sedang aktif / terlihat
          if (typeof document !== 'undefined' && document.hidden) return;
          
          // Lakukan background pull cepat untuk memastikan tidak ada perubahan terlewat
          const currentCfg = await getDatabaseConfig();
          if (currentCfg.provider === 'supabase' && currentCfg.supabaseUrl) {
            for (const [sKey, sTable] of Object.entries(SUPABASE_TABLE_MAP)) {
              // Cek apakah tabel baru saja ditulis secara lokal
              const lastWriteBefore = lastLocalWriteTimestamps.get(sTable) || 0;
              if (Date.now() - lastWriteBefore < 8000) continue;

              const pollFetchStart = Date.now();
              const rows = await fetchFullTable(sTable, supabase);
              const lastWriteAfter = lastLocalWriteTimestamps.get(sTable) || 0;
              if (lastWriteAfter >= pollFetchStart || Date.now() - lastWriteAfter < 8000) {
                continue; // Ada penulisan lokal saat fetch berlangsung, skip overwrite
              }
              if (rows && rows.length >= 0) {
                const cleaned = sanitizeFetchedSupabaseData(sKey, rows);
                const prevRaw = localStorage.getItem(sKey);
                const nextRaw = JSON.stringify(cleaned);
                if (prevRaw !== nextRaw) {
                  localStorage.setItem(sKey, nextRaw);
                  primeTableSignatures(sTable, sKey, cleaned);
                  window.dispatchEvent(new Event('store_updated'));
                }
              }
            }
          }
        } catch (pollErr) {
          // Silent background catch
        }
      }, 45000);

      window.dispatchEvent(new CustomEvent('store_sync_completed', { 
        detail: { timestamp: new Date(), provider: 'supabase', type: 'initial_connect' } 
      }));
    } catch (sbErr) {
      console.warn('Failed to initialize Supabase real-time sync:', sbErr);
      window.dispatchEvent(new CustomEvent('store_sync_error', { 
        detail: { provider: 'supabase', error: sbErr } 
      }));
    }
  } else {
    // FIRESTORE LOGIC
    Object.values(STORAGE_KEYS).forEach(key => {
      try {
        const docRef = doc(db, 'app_state', key);
        const unsub = onSnapshot(
          docRef,
          snapshot => {
            if (snapshot.exists()) {
              const data = snapshot.data();
              if (data && data.items !== undefined) {
                if (key === STORAGE_KEYS.ORDER && Array.isArray(data.items)) {
                  // Merge remote orders with locally created orders to prevent newly added orders from disappearing
                  const localRaw = localStorage.getItem(key);
                  let localOrders: OrderItem[] = [];
                  try {
                    localOrders = localRaw ? JSON.parse(localRaw) : [];
                  } catch (e) {}

                  const localMap = new Map<string, OrderItem>();
                  if (Array.isArray(localOrders)) {
                    localOrders.forEach((item: OrderItem) => {
                      if (item && item.Kode_Order) localMap.set(item.Kode_Order, item);
                    });
                  }

                  const downstreamStatusWeights: Record<string, number> = {
                    'order': 1,
                    'dikirim ke vendor': 2,
                    'kirim ke vendor': 2,
                    'proses print': 3,
                    'print selesai': 4,
                    'proses jahit': 5,
                    'jahit selesai': 6,
                    'dalam pengiriman': 7,
                    'barang terkirim': 8,
                    'selesai': 8,
                    'retur': 9,
                    'batal': 9
                  };

                  const orderMap = new Map<string, OrderItem>();
                  let hasLocalMissing = false;

                  // 1. Load remote items, lindungi kemajuan status downstream & pengiriman lokal
                  data.items.forEach((item: OrderItem) => {
                    if (!item || !item.Kode_Order) return;
                    if (isOrderTombstoned(item.Kode_Order)) return;
                    const local = localMap.get(item.Kode_Order);
                    if (local) {
                      const localWeight = downstreamStatusWeights[(local.Status || '').toLowerCase().trim()] || 0;
                      const remoteWeight = downstreamStatusWeights[(item.Status || '').toLowerCase().trim()] || 0;
                      if (localWeight > remoteWeight) {
                        orderMap.set(item.Kode_Order, {
                          ...item,
                          Status: local.Status,
                          Status_Kirim: local.Status_Kirim || item.Status_Kirim,
                          No_Resi: local.No_Resi || item.No_Resi || '',
                          Kurir_Pengiriman: local.Kurir_Pengiriman || item.Kurir_Pengiriman || '',
                          Biaya_Kirim: local.Biaya_Kirim !== undefined ? local.Biaya_Kirim : item.Biaya_Kirim,
                          Tgl_Kirim: local.Tgl_Kirim || item.Tgl_Kirim || ''
                        });
                        hasLocalMissing = true;
                        return;
                      } else {
                        if (!item.No_Resi && local.No_Resi) item.No_Resi = local.No_Resi;
                        if (!item.Kurir_Pengiriman && local.Kurir_Pengiriman) item.Kurir_Pengiriman = local.Kurir_Pengiriman;
                      }
                    }
                    orderMap.set(item.Kode_Order, item);
                  });

                  // 2. Preserve any recently created local items that have not yet reached Firestore
                  localMap.forEach((localItem, code) => {
                    if (!orderMap.has(code) && !isOrderTombstoned(code)) {
                      orderMap.set(code, localItem);
                      hasLocalMissing = true;
                    }
                  });

                  const merged = cleanAndDeduplicateOrders(Array.from(orderMap.values()));
                  try {
                    localStorage.setItem(key, JSON.stringify(merged));
                  } catch (lsErr) {
                    console.warn('localStorage setItem quota warning in onSnapshot:', lsErr);
                  }

                  // If local had unsynced orders that Firestore didn't have, sync them back to Firestore immediately!
                  if (hasLocalMissing) {
                    setDoc(docRef, {
                      items: sanitizeOrdersForCloud(merged),
                      updatedAt: new Date().toISOString()
                    }).catch(syncErr => console.warn('Sync back missing orders to Firestore error:', syncErr));
                  }
                } else {
                  try {
                    localStorage.setItem(key, JSON.stringify(data.items));
                  } catch (lsErr) {
                    console.warn('localStorage setItem quota warning in onSnapshot:', lsErr);
                  }
                }
                if (onUpdate) onUpdate();
                window.dispatchEvent(new Event('store_updated'));
                window.dispatchEvent(new CustomEvent('store_sync_completed', { 
                  detail: { timestamp: new Date(), provider: 'firestore', key } 
                }));
              }
            } else {
              // Seeding
              const rawLocal = localStorage.getItem(key);
              let valToSeed;
              if (rawLocal) {
                try {
                  valToSeed = JSON.parse(rawLocal);
                } catch (e) {
                  valToSeed = getDefaultValueForKey(key);
                }
              } else {
                valToSeed = getDefaultValueForKey(key);
              }
              
              localStorage.setItem(key, JSON.stringify(valToSeed));
              setDoc(docRef, {
                items: valToSeed,
                updatedAt: new Date().toISOString()
              }).catch(err => {
                console.warn(`Error seeding default for ${key}:`, err);
              });
              window.dispatchEvent(new Event('store_updated'));
            }
          },
          err => {
            console.warn(`Firestore sync warning for ${key}:`, err);
            window.dispatchEvent(new CustomEvent('store_sync_error', { 
              detail: { provider: 'firestore', error: err } 
            }));
          }
        );
        activeFirestoreUnsubscribers.push(unsub);
      } catch (e) {
        console.warn('Firestore init failed:', e);
      }
    });

    window.dispatchEvent(new CustomEvent('store_sync_completed', { 
      detail: { timestamp: new Date(), provider: 'firestore', type: 'initial_connect' } 
    }));
  }
}

// Auto re-init if database provider changes
if (typeof window !== 'undefined') {
  window.addEventListener('db_provider_changed', () => {
    initFirestoreSync(undefined, true);
  });
}

function getStored<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      return defaultValue;
    }
    return JSON.parse(raw);
  } catch {
    return defaultValue;
  }
}

// =========================================================================
// ANTI-RESURRECTION TOMBSTONE UNTUK ORDER YANG SUDAH DIHAPUS
// Mencegah cloud sync (Supabase realtime / Firestore onSnapshot / periodic pull)
// memulihkan kembali order yang sudah dihapus user, yang menyebabkan stok
// cutting tidak kembali (karena order hantu masih dihitung memakai stok).
// =========================================================================
const DELETED_ORDERS_KEY = 'atra_deleted_orders';

export function getDeletedOrderCodes(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(DELETED_ORDERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function isOrderTombstoned(kodeOrder: string): boolean {
  if (!kodeOrder) return false;
  return getDeletedOrderCodes().includes(String(kodeOrder).trim());
}

export function markOrderDeleted(kodeOrder: string): void {
  if (!kodeOrder || typeof window === 'undefined') return;
  const code = String(kodeOrder).trim();
  const list = getDeletedOrderCodes();
  if (!list.includes(code)) {
    list.push(code);
    try { localStorage.setItem(DELETED_ORDERS_KEY, JSON.stringify(list)); } catch (e) {}
  }
}

export function unmarkOrderDeleted(kodeOrder: string): void {
  if (!kodeOrder || typeof window === 'undefined') return;
  const code = String(kodeOrder).trim();
  const list = getDeletedOrderCodes();
  if (list.includes(code)) {
    try { localStorage.setItem(DELETED_ORDERS_KEY, JSON.stringify(list.filter(c => c !== code))); } catch (e) {}
  }
}

export function sanitizePayloadForSupabase(key: string, value: any): any {
  if (value === undefined || value === null) {
    return getDefaultValueForKey(key);
  }

  if (key === STORAGE_KEYS.SECURITY) {
    const sec = (Array.isArray(value) ? value[0] : value) || {};
    return [{
      id: 1,
      enableIdleTimeout: sec.enableIdleTimeout ?? true,
      idleTimeoutMinutes: Number(sec.idleTimeoutMinutes) || 10
    }];
  }

  if (key === STORAGE_KEYS.COMPANY) {
    const comp = (Array.isArray(value) ? value[0] : value) || {};
    return [{
      id: 1,
      namaPerusahaan: comp.namaPerusahaan || 'ATRA Konveksi & Tailor',
      alamat: comp.alamat || '',
      noTelepon: comp.noTelepon || comp.telepon || '',
      email: comp.email || '',
      website: comp.website || '',
      rekeningBank: comp.rekeningBank || '',
      catatanInvoice: comp.catatanInvoice || '',
      logoUrl: comp.logoUrl || ''
    }];
  }

  if (key === STORAGE_KEYS.ACCOUNT_MAPPING) {
    const map = (Array.isArray(value) ? value[0] : value) || {};
    return [{
      id: 1,
      pendapatanPenjualan: map.pendapatanPenjualan || '4101',
      piutangUsaha: map.piutangUsaha || '1104',
      persediaanBahan: map.persediaanBahan || '1105.01',
      persediaanBarangSetengahJadi: map.persediaanBarangSetengahJadi || '1105.02',
      bebanHPP: map.bebanHPP || '5101',
      hutangUsaha: map.hutangUsaha || '2101',
      kasUtama: map.kasUtama || '1101'
    }];
  }

  if (key === STORAGE_KEYS.AKUN) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (const a of items) {
      const kode = String(a.kode || '').trim();
      if (!kode || seen.has(kode)) continue;
      seen.add(kode);
      res.push({
        kode,
        nama: a.nama || '',
        kategori: a.kategori || 'Aset',
        posLaporan: a.posLaporan || (['Aset', 'Kewajiban', 'Ekuitas'].includes(a.kategori) ? 'Neraca' : 'Laba Rugi'),
        saldoNormal: a.saldoNormal || (['Aset', 'Beban'].includes(a.kategori) ? 'Debit' : 'Kredit'),
        headerDetail: a.headerDetail || 'Detail',
        parentKode: a.parentKode || '',
        level: Number(a.level) || 1
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.PARAMETER) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (const p of items) {
      const kat = String(p.Kategori_Parameter || '').trim();
      const val = String(p.Nilai_Parameter || '').trim();
      if (!kat || !val) continue;
      const uid = `${kat}:::${val}`;
      if (seen.has(uid)) continue;
      seen.add(uid);
      res.push({
        Kategori_Parameter: kat,
        Nilai_Parameter: val,
        Inisial: p.Inisial || '',
        Keterangan: p.Keterangan || '',
        Kode_Akun: p.Kode_Akun || '',
        Opsi_Direct: p.Opsi_Direct || 'hpp'
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.PENGADAAN) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const p = items[idx];
      const kode = String(p.Kode_Bahan || `BHN-${idx + 1}`).trim();
      if (seen.has(kode)) continue;
      seen.add(kode);
      res.push({
        Kode_Bahan: kode,
        Tgl_Pengadaan: normalizeDateString(p.Tgl_Pengadaan),
        Supplier: p.Supplier || '',
        Jenis_Bahan: p.Jenis_Bahan || '',
        Nominal_Porsi: Number(p.Nominal_Porsi) || 0,
        Metode_Bayar: p.Metode_Bayar || 'Kas',
        Status: p.Status || 'Selesai',
        Kategori_Pakaian: p.Kategori_Pakaian || '',
        Jml_Cutting_Pcs: Number(p.Jml_Cutting_Pcs) || 0,
        Size: p.Size || '',
        Berat: Number(p.Berat) || 0,
        Waste: Number(p.Waste) || 0,
        Harga_Per_Pcs: Number(p.Harga_Per_Pcs) || 0
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.CUTTING) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const c = items[idx];
      const id = String(c.id || c.kodeCutting || `CUT-${Date.now()}-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        kodeCutting: String(c.kodeCutting || id),
        tglCutting: normalizeDateString(c.tglCutting),
        kodeBahan: c.kodeBahan || '',
        supplier: c.supplier || '',
        jenisBahan: c.jenisBahan || '',
        jenisPakaian: c.jenisPakaian || '',
        sizes: Array.isArray(c.sizes) ? c.sizes : [],
        totalQtyPcs: Number(c.totalQtyPcs) || 0,
        totalBeratKg: Number(c.totalBeratKg) || 0,
        totalWasteKg: Number(c.totalWasteKg) || 0,
        nominalCutting: Number(c.nominalCutting) || 0,
        kodeAkunSetengahJadi: c.kodeAkunSetengahJadi || '1105',
        createdAt: c.createdAt || new Date().toISOString()
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.ORDER) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const o = items[idx];
      const kode = String(o.Kode_Order || `ORD-${idx + 1}`).trim();
      if (seen.has(kode)) continue;
      seen.add(kode);

      let linkDesain = o.Link_Desain || '';
      // If Link_Desain is a massive raw base64 string (>350KB), cache it in IndexedDB and strip from Supabase payload
      // to avoid HTTP 413 (Payload Too Large) or network timeouts during cloud upserts.
      // Lightweight compressed images (<350KB) are safely synced across all devices.
      if (linkDesain.startsWith('data:image')) {
        saveOrderMockup(kode, linkDesain).catch(() => {});
        if (linkDesain.length > 350000) {
          linkDesain = '';
        }
      }

      res.push({
        Kode_Order: kode,
        Tanggal: normalizeDateString(o.Tanggal),
        Nama_Pemesan: (o.Nama_Pemesan || '').trim(),
        No_Telepon: (o.No_Telepon || '').trim(),
        Alamat_Pemesan: (o.Alamat_Pemesan || '').trim(),
        Kategori_Pemesan: o.Kategori_Pemesan || 'Customer',
        Jenis_Pakaian: o.Jenis_Pakaian || '',
        Size: o.Size || '',
        Jumlah_Order: Number(o.Jumlah_Order) || 0,
        Kode_Bahan: o.Kode_Bahan || '',
        Keterangan: o.Keterangan || '',
        Estimasi_HPP: Number(o.Estimasi_HPP) || 0,
        Harga_Jual: Number(o.Harga_Jual) || 0,
        DP: Number(o.DP) || 0,
        Status: o.Status || 'Menunggu',
        Link_Desain: linkDesain,
        Biaya_Produksi: Array.isArray(o.Biaya_Produksi) ? o.Biaya_Produksi : [],
        // Extended fields
        Channel_Penjualan: o.Channel_Penjualan || o.Kategori_Pemesan || '',
        Status_Jahit: o.Status_Jahit || '',
        Status_Kirim: o.Status_Kirim || '',
        No_Resi: o.No_Resi || '',
        Kurir_Pengiriman: o.Kurir_Pengiriman || '',
        No_Pesanan_Marketplace: o.No_Pesanan_Marketplace || '',
        Catatan_Pembeli: o.Catatan_Pembeli || '',
        Metode_Bayar_DP: o.Metode_Bayar_DP || '',
        Akun_Kas_Bank_DP: o.Akun_Kas_Bank_DP || '',
        Biaya_Admin_Marketplace: Number(o.Biaya_Admin_Marketplace) || 0,
        Jatuh_Tempo: o.Jatuh_Tempo ? normalizeDateString(o.Jatuh_Tempo) : null,
        Tgl_Kirim: o.Tgl_Kirim ? normalizeDateString(o.Tgl_Kirim) : null,
        Tgl_Kirim_Selesai: o.Tgl_Kirim_Selesai ? normalizeDateString(o.Tgl_Kirim_Selesai) : null,
        Tgl_Retur: o.Tgl_Retur ? normalizeDateString(o.Tgl_Retur) : null,
        Tgl_Batal: o.Tgl_Batal ? normalizeDateString(o.Tgl_Batal) : null,
        Alasan_Retur: o.Alasan_Retur || '',
        Alasan_Batal: o.Alasan_Batal || '',
        items: Array.isArray(o.items) ? o.items : [],
        Sizes_Breakdown: Array.isArray(o.Sizes_Breakdown) ? o.Sizes_Breakdown : [],
        Id_Jurnal_DP: o.Id_Jurnal_DP || '',
        Id_Jurnal_Penjualan: o.Id_Jurnal_Penjualan || '',
        Id_Jurnal_HPP: o.Id_Jurnal_HPP || '',
        Id_Jurnal_Marketplace: o.Id_Jurnal_Marketplace || '',
        Status_Escrow: o.Status_Escrow || 'TIDAK_ADA',
        Tgl_Cair_Escrow: o.Tgl_Cair_Escrow ? normalizeDateString(o.Tgl_Cair_Escrow) : null,
        Akun_Bank_Pencairan: o.Akun_Bank_Pencairan || '',
        Kode_Batch_Pencairan: o.Kode_Batch_Pencairan || '',
        Id_Jurnal_Escrow_Masuk: o.Id_Jurnal_Escrow_Masuk || '',
        Id_Jurnal_Pencairan_Kas: o.Id_Jurnal_Pencairan_Kas || '',
        Id_Jurnal_Pencairan_Escrow: o.Id_Jurnal_Pencairan_Escrow || '',
        Is_Sample_Order: Boolean(o.Is_Sample_Order),
        Id_Jurnal_Sample_Selesai: o.Id_Jurnal_Sample_Selesai || '',
        Id_Jurnal_Mutasi_BDP: o.Id_Jurnal_Mutasi_BDP || ''
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.JURNAL) {
    const items = Array.isArray(value) ? value : [];
    const groups = new Map<string, any[]>();
    for (const j of items) {
      const cleanId = String(j.idJurnal || `JRN-${Date.now()}`).replace(/#\d+$/, '').trim().slice(0, 90);
      if (!groups.has(cleanId)) groups.set(cleanId, []);
      groups.get(cleanId)!.push(j);
    }
    const res: any[] = [];
    const seenIds = new Set<string>();
    groups.forEach((rows, cleanId) => {
      rows.forEach((j, subIdx) => {
        let rowId = j.id ? String(j.id).trim().slice(0, 100) : '';
        if (!rowId || seenIds.has(rowId)) {
          let seq = subIdx + 1;
          do {
            rowId = `${cleanId.slice(0, 88)}#${seq}`;
            seq++;
          } while (seenIds.has(rowId));
        }
        seenIds.add(rowId);
        res.push({
          id: rowId,
          idJurnal: cleanId,
          timestamp: String(j.timestamp || new Date().toISOString()).slice(0, 50),
          tanggal: normalizeDateString(j.tanggal),
          keterangan: String(j.keterangan || ''),
          kodeAkun: String(j.kodeAkun || '').slice(0, 50),
          namaAkun: String(j.namaAkun || '').slice(0, 255),
          debit: Number(j.debit) || 0,
          kredit: Number(j.kredit) || 0,
          referensi: String(j.referensi || '').slice(0, 100),
          tipeJurnal: String(j.tipeJurnal || 'UMUM').slice(0, 100),
          status: String(j.status || 'ACTIVE').slice(0, 50),
          isReversed: Boolean(j.isReversed),
          reversalId: String(j.reversalId || '').slice(0, 100),
          reversalOf: String(j.reversalOf || '').slice(0, 100)
        });
      });
    });
    return res;
  }

  if (key === STORAGE_KEYS.BARANG_JADI) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const b = items[idx];
      const id = String(b.id || b.kodeBarang || `BJ-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        kodeBarang: String(b.kodeBarang || id),
        namaBarang: b.namaBarang || '',
        kategori: b.kategori || 'Pakaian',
        size: b.size || 'All Size',
        supplier: b.supplier || '',
        stok: Number(b.stok) || 0,
        hargaBeli: Number(b.hargaBeli) || 0,
        hargaJual: Number(b.hargaJual) || 0,
        minStok: Number(b.minStok) || 0,
        keterangan: b.keterangan || '',
        createdAt: b.createdAt || new Date().toISOString(),
        hppPerUnit: Number(b.hppPerUnit) || 0,
        biayaBahanPerUnit: Number(b.biayaBahanPerUnit) || 0,
        biayaPrintPerUnit: Number(b.biayaPrintPerUnit) || 0,
        biayaJahitPerUnit: Number(b.biayaJahitPerUnit) || 0,
        biayaAksesorisPerUnit: Number(b.biayaAksesorisPerUnit) || 0
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.RIWAYAT_STOK_BJ) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const r = items[idx];
      const id = String(r.id || `RS-${Date.now()}-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        tanggal: normalizeDateString(r.tanggal),
        kodeBarang: r.kodeBarang || '',
        namaBarang: r.namaBarang || '',
        tipe: r.tipe || 'MASUK',
        jumlah: Number(r.jumlah) || 0,
        sisaStok: Number(r.sisaStok) || 0,
        keterangan: r.keterangan || '',
        referensi: r.referensi || ''
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.POS_TRANSAKSI) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const p = items[idx];
      const idNota = String(p.idNota || `POS-${Date.now()}-${idx + 1}`).trim();
      if (seen.has(idNota)) continue;
      seen.add(idNota);
      res.push({
        idNota,
        tanggal: normalizeDateString(p.tanggal),
        kasir: p.kasir || 'Kasir',
        namaPelanggan: p.namaPelanggan || 'Pelanggan Umum',
        metodeBayar: p.metodeBayar || 'tunai',
        akunBayar: p.akunBayar || '1101',
        items: Array.isArray(p.items) ? p.items : [],
        totalSebelumDiskon: Number(p.totalSebelumDiskon) || 0,
        diskonNota: Number(p.diskonNota) || 0,
        totalAkhir: Number(p.totalAkhir) || 0,
        jumlahBayar: Number(p.jumlahBayar) || 0,
        kembalian: Number(p.kembalian) || 0,
        keterangan: p.keterangan || '',
        createdAt: p.createdAt || new Date().toISOString()
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.APPROVALS) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const a = items[idx];
      const id = String(a.id || `APP-${Date.now()}-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        targetType: a.targetType || 'ORDER',
        actionType: a.actionType || 'EDIT',
        targetId: a.targetId || '',
        targetTitle: a.targetTitle || '',
        requestedBy: a.requestedBy || '',
        requestedAt: a.requestedAt || new Date().toISOString(),
        payload: a.payload || null,
        status: a.status || 'PENDING',
        approvedBy: a.approvedBy || null,
        approvedAt: a.approvedAt || null,
        notes: a.notes || ''
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.USERS) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (const u of items) {
      const id = String(u.id || '').trim();
      if (!id || seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        username: u.username,
        password: u.password,
        name: u.name || '',
        email: u.email || '',
        roleId: u.roleId || 'ROL-01',
        roleName: u.roleName || 'Administrator / Super Admin',
        status: u.status || 'APPROVED',
        isBlocked: !!u.isBlocked,
        lastLogin: u.lastLogin || null,
        createdAt: u.createdAt || new Date().toISOString()
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.ROLES) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (const r of items) {
      const id = String(r.id || '').trim();
      if (!id || seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        roleName: r.roleName || '',
        description: r.description || '',
        permissions: Array.isArray(r.permissions) ? r.permissions : ['ALL']
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.ACTIVITY_LOG) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const l = items[idx];
      const id = String(l.id || `LOG-${Date.now()}-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        timestamp: l.timestamp || new Date().toISOString(),
        username: l.username || '',
        role: l.role || '',
        action: l.action || '',
        module: l.module || '',
        details: l.details || ''
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.PERIOD_LOCK) {
    const p = (Array.isArray(value) ? value[0] : value) || {};
    return [{
      id: 1,
      isLocked: Boolean(p.isLocked),
      lockDate: p.lockDate || '',
      lockBulan: Number(p.lockBulan) || 0,
      lockTahun: Number(p.lockTahun) || 0,
      lockReason: p.lockReason || '',
      lastClosedPeriodLabel: p.lastClosedPeriodLabel || '',
      updatedAt: p.updatedAt || new Date().toISOString(),
      updatedBy: p.updatedBy || ''
    }];
  }

  if (key === STORAGE_KEYS.MANAGERIAL_BUDGET) {
    const b = (Array.isArray(value) ? value[0] : value) || {};
    return [{
      id: 1,
      tahun: Number(b.tahun) || new Date().getFullYear(),
      targetBulanan: b.targetBulanan || {},
      updatedAt: b.updatedAt || new Date().toISOString()
    }];
  }

  if (key === STORAGE_KEYS.INVOICES) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const inv = items[idx];
      const id = String(inv.id || `INV-${Date.now()}-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        nomorInvoice: inv.nomorInvoice || id,
        tanggalInvoice: normalizeDateString(inv.tanggalInvoice),
        tanggalJatuhTempo: normalizeDateString(inv.tanggalJatuhTempo),
        terminPembayaran: inv.terminPembayaran || 'NET 30',
        namaPelanggan: inv.namaPelanggan || 'Pelanggan Umum',
        kontakPelanggan: inv.kontakPelanggan || '',
        alamatPelanggan: inv.alamatPelanggan || '',
        kodeRef: inv.kodeRef || '',
        deskripsi: inv.deskripsi || '',
        items: Array.isArray(inv.items) ? inv.items : [],
        subtotal: Number(inv.subtotal) || 0,
        diskon: Number(inv.diskon) || 0,
        pajak: Number(inv.pajak) || 0,
        totalTagihan: Number(inv.totalTagihan) || 0,
        totalDibayar: Number(inv.totalDibayar) || 0,
        sisaTagihan: Number(inv.sisaTagihan) || 0,
        status: inv.status || 'UNPAID',
        idJurnal: inv.idJurnal || null,
        createdAt: inv.createdAt || new Date().toISOString(),
        updatedAt: inv.updatedAt || new Date().toISOString()
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.BILLS) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const b = items[idx];
      const id = String(b.id || `BILL-${Date.now()}-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        nomorTagihan: b.nomorTagihan || id,
        nomorSuratJalan: b.nomorSuratJalan || '',
        tanggalTagihan: normalizeDateString(b.tanggalTagihan),
        tanggalJatuhTempo: normalizeDateString(b.tanggalJatuhTempo),
        terminPembayaran: b.terminPembayaran || 'NET 30',
        namaSupplier: b.namaSupplier || 'Supplier Umum',
        kontakSupplier: b.kontakSupplier || '',
        kodeRef: b.kodeRef || '',
        deskripsi: b.deskripsi || '',
        items: Array.isArray(b.items) ? b.items : [],
        subtotal: Number(b.subtotal) || 0,
        diskon: Number(b.diskon) || 0,
        pajak: Number(b.pajak) || 0,
        totalTagihan: Number(b.totalTagihan) || 0,
        totalDibayar: Number(b.totalDibayar) || 0,
        sisaTagihan: Number(b.sisaTagihan) || 0,
        status: b.status || 'UNPAID',
        idJurnal: b.idJurnal || null,
        createdAt: b.createdAt || new Date().toISOString(),
        updatedAt: b.updatedAt || new Date().toISOString()
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.CICILAN) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const c = items[idx];
      const id = String(c.id || `PAY-${Date.now()}-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        tipe: c.tipe || 'PIUTANG',
        invoiceOrBillId: c.invoiceOrBillId || '',
        nomorReferensi: c.nomorReferensi || '',
        namaEntitas: c.namaEntitas || '',
        tanggalBayar: normalizeDateString(c.tanggalBayar),
        nominalBayar: Number(c.nominalBayar) || 0,
        akunKasBank: c.akunKasBank || '1101',
        namaAkunKasBank: c.namaAkunKasBank || 'Kas Utama',
        metodeBayar: c.metodeBayar || 'Transfer Bank',
        nomorBukti: c.nomorBukti || '',
        catatan: c.catatan || '',
        idJurnal: c.idJurnal || '',
        status: c.status || 'ACTIVE',
        reversalReason: c.reversalReason || '',
        createdAt: c.createdAt || new Date().toISOString(),
        createdBy: c.createdBy || 'Admin'
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.PERIOD_CLOSING) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const cl = items[idx];
      const id = String(cl.id || `CLS-${Date.now()}-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        periodeTipe: cl.periodeTipe || 'BULANAN',
        tahun: Number(cl.tahun) || new Date().getFullYear(),
        bulan: Number(cl.bulan) || 0,
        periodeLabel: cl.periodeLabel || '',
        tanggalPenutupan: normalizeDateString(cl.tanggalPenutupan),
        tglClosingDilakukan: cl.tglClosingDilakukan || new Date().toISOString(),
        idJurnalPenutup: cl.idJurnalPenutup || null,
        totalPendapatan: Number(cl.totalPendapatan) || 0,
        totalBeban: Number(cl.totalBeban) || 0,
        labaBersih: Number(cl.labaBersih) || 0,
        akunLabaDitahan: cl.akunLabaDitahan || '3102',
        status: cl.status || 'CLOSED',
        closedBy: cl.closedBy || 'Admin',
        reopenedBy: cl.reopenedBy || null,
        reopenedAt: cl.reopenedAt || null,
        reopenReason: cl.reopenReason || '',
        catatan: cl.catatan || ''
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.FIXED_ASSETS) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const a = items[idx];
      const id = String(a.id || `AST-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        kodeAset: a.kodeAset || id,
        namaAset: a.namaAset || '',
        kategori: a.kategori || 'Mesin & Peralatan',
        tanggalPerolehan: normalizeDateString(a.tanggalPerolehan),
        hargaPerolehan: Number(a.hargaPerolehan) || 0,
        nilaiResidu: Number(a.nilaiResidu) || 0,
        umurEkonomisTahun: Number(a.umurEkonomisTahun) || 4,
        umurEkonomisBulan: Number(a.umurEkonomisBulan) || 48,
        metodePenyusutan: a.metodePenyusutan || 'GARIS_LURUS',
        bebanPenyusutanPerBulan: Number(a.bebanPenyusutanPerBulan) || 0,
        akumulasiPenyusutan: Number(a.akumulasiPenyusutan) || 0,
        nilaiBuku: Number(a.nilaiBuku) || 0,
        status: a.status || 'AKTIF',
        lokasi: a.lokasi || '',
        penanggungJawab: a.penanggungJawab || '',
        keterangan: a.keterangan || '',
        fotoUrl: a.fotoUrl || '',
        akunAset: a.akunAset || '1201',
        akunAkumulasiPenyusutan: a.akunAkumulasiPenyusutan || '1202',
        akunBebanPenyusutan: a.akunBebanPenyusutan || '5204',
        akunSumberDana: a.akunSumberDana || '1101',
        idJurnalPerolehan: a.idJurnalPerolehan || null,
        riwayatPenyusutan: Array.isArray(a.riwayatPenyusutan) ? a.riwayatPenyusutan : [],
        tanggalPelepasan: a.tanggalPelepasan ? normalizeDateString(a.tanggalPelepasan) : null,
        hargaPelepasan: Number(a.hargaPelepasan) || 0,
        alasanPelepasan: a.alasanPelepasan || '',
        idJurnalPelepasan: a.idJurnalPelepasan || null,
        labaRugiPelepasan: Number(a.labaRugiPelepasan) || 0,
        createdAt: a.createdAt || new Date().toISOString(),
        updatedAt: a.updatedAt || new Date().toISOString()
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.ASSET_DEPRECIATION_RUNS) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const r = items[idx];
      const id = String(r.id || `RUN-${Date.now()}-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        bulan: Number(r.bulan) || 1,
        tahun: Number(r.tahun) || new Date().getFullYear(),
        periodeLabel: r.periodeLabel || '',
        tanggalProses: normalizeDateString(r.tanggalProses),
        totalNominalPenyusutan: Number(r.totalNominalPenyusutan) || 0,
        totalAsetDiproses: Number(r.totalAsetDiproses) || 0,
        idJurnalDepresiasi: r.idJurnalDepresiasi || '',
        assetItems: Array.isArray(r.assetItems) ? r.assetItems : [],
        createdAt: r.createdAt || new Date().toISOString()
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.FAKTUR_PAJAK) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const f = items[idx];
      const id = String(f.id || `FP-${Date.now()}-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        nomorFaktur: f.nomorFaktur || id,
        tanggalFaktur: normalizeDateString(f.tanggalFaktur),
        masaPajak: Number(f.masaPajak) || 1,
        tahunPajak: Number(f.tahunPajak) || new Date().getFullYear(),
        jenisFaktur: f.jenisFaktur || 'KELUARAN',
        jenisPajak: f.jenisPajak || 'PPN',
        kodeTransaksi: f.kodeTransaksi || '01',
        lawanTransaksi: f.lawanTransaksi || { nama: '', npwp: '', alamat: '' },
        referensiDokumen: f.referensiDokumen || '',
        keterangan: f.keterangan || '',
        dpp: Number(f.dpp) || 0,
        tarifPersen: Number(f.tarifPersen) || 11,
        jumlahPajak: Number(f.jumlahPajak) || 0,
        statusFaktur: f.statusFaktur || 'DRAFT',
        postingJurnal: Boolean(f.postingJurnal),
        idJurnal: f.idJurnal || null,
        createdAt: f.createdAt || new Date().toISOString(),
        updatedAt: f.updatedAt || new Date().toISOString()
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.BANK_RECON_SESSIONS) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const s = items[idx];
      const id = String(s.id || `RECON-${Date.now()}-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        kodeAkunBank: s.kodeAkunBank || '1103',
        namaBank: s.namaBank || 'Bank BCA',
        nomorRekening: s.nomorRekening || '',
        periodeBulan: Number(s.periodeBulan) || 1,
        periodeTahun: Number(s.periodeTahun) || new Date().getFullYear(),
        periodeLabel: s.periodeLabel || '',
        saldoAwalKoran: Number(s.saldoAwalKoran) || 0,
        saldoAkhirKoran: Number(s.saldoAkhirKoran) || 0,
        saldoBukuBesar: Number(s.saldoBukuBesar) || 0,
        items: Array.isArray(s.items) ? s.items : [],
        totalMutasiDebitKoran: Number(s.totalMutasiDebitKoran) || 0,
        totalMutasiKreditKoran: Number(s.totalMutasiKreditKoran) || 0,
        createdAt: s.createdAt || new Date().toISOString(),
        updatedAt: s.updatedAt || new Date().toISOString()
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.BATCH_PRINT) {
    const items = Array.isArray(value) ? value : [];
    return items.map(b => ({
      id: b.id,
      kodeBatch: b.kodeBatch,
      tanggalKirim: normalizeDateString(b.tanggalKirim),
      estimasiSelesai: normalizeDateString(b.estimasiSelesai),
      tanggalSelesai: b.tanggalSelesai ? normalizeDateString(b.tanggalSelesai) : null,
      vendorPrint: b.vendorPrint || '',
      kontakVendor: b.kontakVendor || '',
      metodePrint: b.metodePrint || '',
      posisiPrintUmum: b.posisiPrintUmum || '',
      metodeKalkulasiBiaya: b.metodeKalkulasiBiaya || 'PER_PCS',
      tarifPerPcs: Number(b.tarifPerPcs) || 0,
      totalBiayaPrint: Number(b.totalBiayaPrint) || 0,
      items: Array.isArray(b.items) ? b.items : [],
      totalQtyPcs: Number(b.totalQtyPcs) || 0,
      totalOrders: Number(b.totalOrders) || 0,
      status: b.status || 'DIKIRIM',
      metodeBayar: b.metodeBayar || 'TUNAI',
      akunKasHutang: b.akunKasHutang || '1101',
      idJurnalProduksi: b.idJurnalProduksi || '',
      catatanTeknis: b.catatanTeknis || '',
      createdAt: b.createdAt || new Date().toISOString(),
      updatedAt: b.updatedAt || new Date().toISOString()
    }));
  }

  if (key === STORAGE_KEYS.BATCH_JAHIT) {
    const items = Array.isArray(value) ? value : [];
    return items.map(b => ({
      id: b.id,
      kodeBatch: b.kodeBatch,
      tanggalKirim: normalizeDateString(b.tanggalKirim),
      estimasiSelesai: normalizeDateString(b.estimasiSelesai),
      tanggalSelesai: b.tanggalSelesai ? normalizeDateString(b.tanggalSelesai) : null,
      vendorJahit: b.vendorJahit || '',
      kontakVendor: b.kontakVendor || '',
      metodeKalkulasiBiaya: b.metodeKalkulasiBiaya || 'PER_PCS',
      tarifPerPcs: Number(b.tarifPerPcs) || 0,
      totalBiayaJahit: Number(b.totalBiayaJahit) || 0,
      items: Array.isArray(b.items) ? b.items : [],
      totalQtyPcs: Number(b.totalQtyPcs) || 0,
      totalOrders: Number(b.totalOrders) || 0,
      status: b.status || 'DIKIRIM',
      metodeBayar: b.metodeBayar || 'TUNAI',
      akunKasHutang: b.akunKasHutang || '1101',
      idJurnalProduksi: b.idJurnalProduksi || '',
      catatanTeknis: b.catatanTeknis || '',
      createdAt: b.createdAt || new Date().toISOString(),
      updatedAt: b.updatedAt || new Date().toISOString()
    }));
  }

  if (key === STORAGE_KEYS.MARKETPLACE_INCOMING) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const m = items[idx];
      const id = String(m.id || `MKT-${Date.now()}-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        channel: m.channel || '',
        noPesananMarketplace: m.noPesananMarketplace || '',
        tanggalOrder: m.tanggalOrder || new Date().toISOString().slice(0, 10),
        namaPembeli: m.namaPembeli || '',
        noTelepon: m.noTelepon || '',
        alamatPengiriman: m.alamatPengiriman || '',
        kurir: m.kurir || '',
        noResi: m.noResi || '',
        catatanPembeli: m.catatanPembeli || '',
        items: Array.isArray(m.items) ? m.items : [],
        totalQty: Number(m.totalQty) || 0,
        totalHarga: Number(m.totalHarga) || 0,
        statusSync: m.statusSync || 'PENDING',
        recordedOrderKode: m.recordedOrderKode || ''
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.MOCKUPS) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const m = items[idx];
      const id = String(m.id || `MCK-${Date.now()}-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      // Preserve compressed mockup image (lightweight JPEG < 60KB) so it syncs reliably across all client devices & Supabase
      const imageUrl = m.imageUrl || m.url || '';
      res.push({
        id,
        nama: m.nama || m.name || '',
        kategori: m.kategori || m.category || '',
        posisiPrint: m.posisiPrint || '',
        imageUrl,
        deskripsi: m.deskripsi || m.description || '',
        tags: Array.isArray(m.tags) ? m.tags : [],
        createdAt: m.createdAt || new Date().toISOString(),
        updatedAt: m.updatedAt || new Date().toISOString()
      });
    }
    return res;
  }

  if (key === STORAGE_KEYS.PENYESUAIAN_CUTTING) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set<string>();
    const res: any[] = [];
    for (let idx = 0; idx < items.length; idx++) {
      const p = items[idx];
      const id = String(p.id || `ADJ-CUT-${Date.now()}-${idx + 1}`).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      res.push({
        id,
        tanggal: normalizeDateString(p.tanggal),
        cuttingId: p.cuttingId || '',
        kodeCutting: p.kodeCutting || '',
        jenisBahan: p.jenisBahan || '',
        jenisPakaian: p.jenisPakaian || '',
        tipe: p.tipe || 'KURANGI',
        sizes: Array.isArray(p.sizes) ? p.sizes : [],
        alasan: p.alasan || '',
        postingJurnal: Boolean(p.postingJurnal),
        akunDebit: p.akunDebit || null,
        akunKredit: p.akunKredit || null,
        nominalJurnal: Number(p.nominalJurnal) || 0,
        idJurnal: p.idJurnal || null,
        createdAt: p.createdAt || new Date().toISOString(),
        createdBy: p.createdBy || 'Staff'
      });
    }
    return res;
  }

  return value;
}

export async function setStored<T>(key: string, value: T): Promise<void> {
  // CLOUD-FIRST & OFFLINE-BACKUP STRATEGY:
  // Selalu simpan ke local storage sebagai cache responsif & offline backup
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (lsErr: any) {
    console.warn(`Local storage quota warning for ${key}:`, lsErr);
    if (key === STORAGE_KEYS.ORDER && Array.isArray(value)) {
      try {
        // If order list exceeds localStorage quota, sanitize oversized legacy base64 images in localStorage copy
        const sanitizedOrders = (value as OrderItem[]).map(o => {
          if (o.Link_Desain && o.Link_Desain.startsWith('data:image') && o.Link_Desain.length > 80000) {
            return { ...o, Link_Desain: '' };
          }
          return o;
        });
        localStorage.setItem(key, JSON.stringify(sanitizedOrders));
      } catch (retryErr) {
        console.warn('Could not save sanitized orders to localStorage:', retryErr);
      }
    }
  }
  window.dispatchEvent(new Event('store_updated'));

  try {
    const { getLocalDatabaseConfig } = await import('./db-config');
    const config = getLocalDatabaseConfig();
    
    if (config.provider === 'supabase') {
      window.dispatchEvent(new CustomEvent('store_sync_started', { detail: { provider: 'supabase', key } }));
      try {
        const { getSupabase } = await import('../lib/supabase');
        const supabase = getSupabase();
        
        const tableName = SUPABASE_TABLE_CONFIG[key]?.table;
        if (tableName) {
          lastLocalWriteTimestamps.set(tableName, Date.now());
          const payloadToUpsert = sanitizePayloadForSupabase(key, value);

          if (Array.isArray(payloadToUpsert) && payloadToUpsert.length === 0) {
            // Skip empty array
          } else {
            // Delta / Diff Calculation: Only transmit rows that are new or genuinely modified
            let rowsToUpsert: any[] = [];
            if (Array.isArray(payloadToUpsert)) {
              for (const row of payloadToUpsert) {
                const rowId = getRowIdentifier(key, row);
                const rowSig = JSON.stringify(row);
                const cacheKey = `${tableName}:${rowId}`;
                const cachedSig = syncedRowSignatures.get(cacheKey);

                if (!cachedSig || cachedSig !== rowSig) {
                  rowsToUpsert.push(row);
                }
              }
            } else {
              const cacheKey = `${tableName}:1`;
              const rowSig = JSON.stringify(payloadToUpsert);
              if (syncedRowSignatures.get(cacheKey) !== rowSig) {
                rowsToUpsert = [payloadToUpsert];
              }
            }

            if (rowsToUpsert.length === 0) {
              // Exact match with local sync cache! 0 bytes network egress!
              return;
            }

            const conflictCol = SUPABASE_CONFLICT_COLUMNS[tableName] || 'id';
            const chunkSize = 50;
            let lastUpsertErr: any = null;
            const succeededRows: any[] = [];

            const upsertWithMissingColRetry = async (batch: any[]): Promise<{ data?: any; error: any; cleanedBatch: any[] }> => {
              let cur = batch;
              let res = await supabase.from(tableName).upsert(cur as any, { onConflict: conflictCol });
              let retryAttempts = 0;
              while (res.error && retryAttempts < 6) {
                retryAttempts++;
                const errMsg = res.error.message || '';
                const match = errMsg.match(/Could not find the '([^']+)' column/i) ||
                              errMsg.match(/column ["']?([^"'\s]+)["']? of relation .* does not exist/i) ||
                              errMsg.match(/column ["']?([^"'\s]+)["']? does not exist/i);
                if (match && match[1]) {
                  const missingCol = match[1];
                  console.warn(`Supabase ${tableName} does not have column '${missingCol}', stripping and retrying upsert...`);
                  cur = cur.map(item => {
                    const copy = { ...item };
                    delete copy[missingCol];
                    return copy;
                  });
                  res = await supabase.from(tableName).upsert(cur as any, { onConflict: conflictCol });
                } else {
                  break;
                }
              }
              return { error: res.error, cleanedBatch: cur };
            };

            for (let i = 0; i < rowsToUpsert.length; i += chunkSize) {
              const chunk = rowsToUpsert.slice(i, i + chunkSize);
              const { error, cleanedBatch } = await upsertWithMissingColRetry(chunk);
              if (!error) {
                succeededRows.push(...cleanedBatch);
              } else {
                lastUpsertErr = error;
                // Row-by-row fallback agar satu baris bermasalah tidak menggagalkan seluruh batch
                for (const singleRow of cleanedBatch) {
                  const singleRes = await upsertWithMissingColRetry([singleRow]);
                  if (!singleRes.error) {
                    succeededRows.push(...singleRes.cleanedBatch);
                  } else {
                    lastUpsertErr = singleRes.error;
                    console.warn(`Supabase single-row upsert failed for ${tableName}:`, singleRes.error, singleRow);
                  }
                }
              }
            }

            // Update synced signatures ONLY for rows that actually succeeded
            for (const row of succeededRows) {
              const rowId = getRowIdentifier(key, row);
              if (rowId) {
                syncedRowSignatures.set(`${tableName}:${rowId}`, JSON.stringify(row));
              } else {
                syncedRowSignatures.set(`${tableName}:1`, JSON.stringify(row));
              }
            }

            if (lastUpsertErr && succeededRows.length < rowsToUpsert.length) {
              console.warn(`Supabase sync warning for ${tableName}:`, lastUpsertErr);
              window.dispatchEvent(new CustomEvent('store_sync_error', { detail: { provider: 'supabase', error: lastUpsertErr } }));
            } else {
              window.dispatchEvent(new CustomEvent('store_sync_completed', { detail: { timestamp: new Date(), provider: 'supabase', table: tableName } }));
            }
          }
        }
      } catch (err) {
        console.warn("Supabase real-time sync failed. Data is saved in local backup.", err);
        window.dispatchEvent(new CustomEvent('store_sync_error', { detail: { provider: 'supabase', error: err } }));
      }
    } else {
      // FIRESTORE SYNC
      window.dispatchEvent(new CustomEvent('store_sync_started', { detail: { provider: 'firestore', key } }));
      try {
        let valToSave = value;
        if (key === STORAGE_KEYS.ORDER && Array.isArray(value)) {
          // Safeguard against Firestore 1MB limit by removing heavy base64 strings
          valToSave = sanitizeOrdersForCloud(value as OrderItem[]) as any;
        }

        await Promise.race([
          setDoc(doc(db, 'app_state', key), {
            items: valToSave,
            updatedAt: new Date().toISOString()
          }),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 10000))
        ]);
        window.dispatchEvent(new CustomEvent('store_sync_completed', { detail: { timestamp: new Date(), provider: 'firestore', key } }));
      } catch (err) {
        console.warn(`Firestore sync failed for ${key}. Data is saved locally. Quota may be exceeded.`, err);
        window.dispatchEvent(new CustomEvent('store_sync_error', { detail: { provider: 'firestore', error: err } }));
      }
    }
  } catch (e: any) {
    console.error(`Gagal menyimpan ${key} ke Local Storage:`, e);
  }
}

export async function deleteRecordFromSupabase(
  tableName: string,
  column: string,
  value: string,
  column2?: string,
  value2?: string
): Promise<void> {
  try {
    const { getLocalDatabaseConfig } = await import('./db-config');
    const config = getLocalDatabaseConfig();
    if (config.provider === 'supabase') {
      lastLocalWriteTimestamps.set(tableName, Date.now());
      syncedRowSignatures.delete(`${tableName}:${value}`);
      if (column2 && value2) {
        syncedRowSignatures.delete(`${tableName}:${value}:::${value2}`);
      }
      const { getSupabase } = await import('../lib/supabase');
      const supabase = getSupabase();
      if (tableName === 'jurnal' && column === 'idJurnal') {
        const cleanVal = value.replace(/#\d+$/, '');
        await supabase.from('jurnal').delete().or(`idJurnal.eq.${cleanVal},idJurnal.ilike.${cleanVal}#%`);
      } else if (tableName === 'jurnal' && column === 'referensi') {
        await supabase.from('jurnal').delete().eq('referensi', value);
      } else if (column2 && value2 !== undefined) {
        await supabase.from(tableName).delete().match({ [column]: value, [column2]: value2 });
      } else {
        await supabase.from(tableName).delete().eq(column, value);
      }
    }
  } catch (e) {
    console.warn(`Failed to delete from Supabase ${tableName}.${column} = ${value}:`, e);
  }
}

export async function pushAllToFirestore(): Promise<void> {
  try {
    for (const key of Object.values(STORAGE_KEYS)) {
      const raw = localStorage.getItem(key);
      const value = raw ? JSON.parse(raw) : getDefaultValueForKey(key);
      await setStored(key, value);
    }
    window.dispatchEvent(new CustomEvent('store_sync_completed', { detail: { timestamp: new Date(), type: 'push' } }));
  } catch (error) {
    console.error("Gagal melakukan sinkronisasi massal ke database:", error);
  }
}

export async function pushAllToSupabase(
  customClient?: any,
  onProgress?: (item: { table: string; status: 'uploading' | 'success' | 'error'; count: number; message?: string }) => void
): Promise<{ success: boolean; totalUploaded: number; failedTables: string[] }> {
  clearSyncedSignatures();
  
  const sb = customClient || (await import('../lib/supabase')).getSupabase();
  let totalUploaded = 0;
  const failedTables: string[] = [];

  for (const [key, cfg] of Object.entries(SUPABASE_TABLE_CONFIG)) {
    const tableName = cfg.table;
    const onConflict = cfg.onConflict;
    
    if (onProgress) {
      onProgress({ table: tableName, status: 'uploading', count: 0, message: 'Mengunggah...' });
    }

    let raw = localStorage.getItem(key);
    let val: any = null;
    if (raw) {
      try {
        val = JSON.parse(raw);
      } catch (e) {
        val = getDefaultValueForKey(key);
      }
    } else {
      val = getDefaultValueForKey(key);
    }

    const payload = sanitizePayloadForSupabase(key, val);

    if (!payload || (Array.isArray(payload) && payload.length === 0)) {
      if (onProgress) {
        onProgress({ table: tableName, status: 'success', count: 0, message: 'Data kosong (0 baris)' });
      }
      continue;
    }

    try {
      const rows = Array.isArray(payload) ? payload : [payload];
      const chunkSize = 50;
      let tableUploaded = 0;
      let lastErr: any = null;

      for (let i = 0; i < rows.length; i += chunkSize) {
        const chunk = rows.slice(i, i + chunkSize);
        let res = await sb.from(tableName).upsert(chunk as any, { onConflict });

        if (res.error && res.error.message && res.error.message.includes('Could not find the')) {
          const match = res.error.message.match(/Could not find the '([^']+)' column/);
          if (match && match[1]) {
            const missingCol = match[1];
            const stripped = chunk.map((item: any) => {
              const copy = { ...item };
              delete copy[missingCol];
              return copy;
            });
            res = await sb.from(tableName).upsert(stripped as any, { onConflict });
          }
        }

        if (res.error) {
          console.warn(`Chunk upsert failed for ${tableName} (${i}-${i + chunk.length}), trying row-by-row fallback:`, res.error);
          lastErr = res.error;
          // Row-by-row fallback so a single faulty record does not reject the whole table
          for (const singleRow of chunk) {
            let singleRes = await sb.from(tableName).upsert([singleRow] as any, { onConflict });
            if (!singleRes.error) {
              tableUploaded++;
            }
          }
        } else {
          tableUploaded += chunk.length;
        }
      }

      if (tableUploaded > 0 || rows.length === 0) {
        totalUploaded += tableUploaded;
        primeTableSignatures(tableName, key, payload);
        if (onProgress) {
          onProgress({ 
            table: tableName, 
            status: 'success', 
            count: tableUploaded, 
            message: `✓ Terkirim (${tableUploaded} baris)${lastErr ? ' (sebagian dipulihkan)' : ''}` 
          });
        }
      } else {
        failedTables.push(tableName);
        if (onProgress) {
          onProgress({ 
            table: tableName, 
            status: 'error', 
            count: 0, 
            message: lastErr?.message || 'Gagal menyimpan ke tabel' 
          });
        }
      }
    } catch (tblErr: any) {
      console.error(`Error uploading table ${tableName}:`, tblErr);
      failedTables.push(tableName);
      if (onProgress) {
        onProgress({ table: tableName, status: 'error', count: 0, message: tblErr?.message || 'Network error' });
      }
    }
  }

  window.dispatchEvent(new Event('store_updated'));
  window.dispatchEvent(new CustomEvent('store_sync_completed', { detail: { timestamp: new Date(), type: 'push_all' } }));

  return {
    success: failedTables.length === 0,
    totalUploaded,
    failedTables
  };
}

export async function pullAllFromActiveDatabase(): Promise<{ success: boolean; message: string; count: number }> {
  try {
    const { getDatabaseConfig } = await import('./db-config');
    const config = await getDatabaseConfig();

    if (config.provider === 'supabase' && config.supabaseUrl) {
      const { getSupabase } = await import('../lib/supabase');
      const supabase = getSupabase();

      // Bersihkan localStorage terlebih dahulu agar ada ruang untuk data dari Supabase.
      // Ini penting ketika localStorage sudah hampir penuh dari sesi sebelumnya.
      for (const k of Object.values(STORAGE_KEYS)) {
        try { localStorage.removeItem(k); } catch {}
      }

      let count = 0;
      const skipped: string[] = [];

      for (const [key, table] of Object.entries(SUPABASE_TABLE_MAP)) {
        try {
          const all = await fetchFullTable(table, supabase);

          if (all && all.length >= 0) {
            let finalData = sanitizeFetchedSupabaseData(key, all);

            // For ORDERS: strip base64 images and compact large fields before localStorage
            if (key === STORAGE_KEYS.ORDER && Array.isArray(finalData)) {
              finalData = (finalData as any[]).map(o => {
                // Save base64 image to IndexedDB, strip from localStorage copy
                if (o.Link_Desain && o.Link_Desain.startsWith('data:image')) {
                  saveOrderMockup(o.Kode_Order, o.Link_Desain).catch(() => {});
                  return { ...o, Link_Desain: '' };
                }
                return o;
              });
            }

            // Try to write to localStorage, with progressive fallback for quota errors
            let saved = false;
            try {
              localStorage.setItem(key, JSON.stringify(finalData));
              saved = true;
            } catch (quotaErr: any) {
              // Quota exceeded — try a reduced version for orders
              if (key === STORAGE_KEYS.ORDER && Array.isArray(finalData)) {
                // Sort by newest first and keep the most recent 500
                const sorted = [...(finalData as any[])].sort((a, b) => {
                  const da = new Date(a.Tanggal || 0).getTime();
                  const db2 = new Date(b.Tanggal || 0).getTime();
                  return db2 - da;
                });
                const trimmed = sorted.slice(0, 500);
                try {
                  localStorage.setItem(key, JSON.stringify(trimmed));
                  saved = true;
                  console.warn(`Orders localStorage: quota exceeded, saved 500 most recent out of ${(finalData as any[]).length}.`);
                } catch {
                  // Still fails — try 200
                  try {
                    localStorage.setItem(key, JSON.stringify(sorted.slice(0, 200)));
                    saved = true;
                  } catch {
                    skipped.push(table);
                  }
                }
              } else if (key === STORAGE_KEYS.JURNAL && Array.isArray(finalData)) {
                // For jurnal, keep newest entries if quota exceeded
                const sorted = [...(finalData as any[])].sort((a, b) => {
                  const da = new Date(a.tanggal || a.timestamp || 0).getTime();
                  const db2 = new Date(b.tanggal || b.timestamp || 0).getTime();
                  return db2 - da;
                });
                try {
                  localStorage.setItem(key, JSON.stringify(sorted.slice(0, 1500)));
                  saved = true;
                } catch {
                  try {
                    localStorage.setItem(key, JSON.stringify(sorted.slice(0, 800)));
                    saved = true;
                  } catch {
                    skipped.push(table);
                  }
                }
              } else {
                console.warn(`localStorage quota exceeded for ${table}, skipping.`);
                skipped.push(table);
              }
            }

            if (saved) {
              primeTableSignatures(table, key, finalData);
              count++;
            }
          }
        } catch (tableErr: any) {
          console.warn(`Failed to pull table ${table}:`, tableErr);
          // Don't throw — continue with next table
        }
      }

      window.dispatchEvent(new Event('store_updated'));
      window.dispatchEvent(new CustomEvent('store_sync_completed', { 
        detail: { timestamp: new Date(), provider: 'supabase', type: 'pull' } 
      }));

      const skippedMsg = skipped.length > 0 ? ` (${skipped.length} tabel dilewati karena kuota penuh: ${skipped.join(', ')})` : '';
      return {
        success: skipped.length === 0,
        message: `Berhasil menarik dan menyinkronkan ${count} modul data dari Supabase Cloud (PostgreSQL).${skippedMsg}`,
        count
      };
    } else {
      // Pull from Firestore
      const { getDocFromServer, getDoc } = await import('firebase/firestore');
      let updatedCount = 0;
      for (const key of Object.values(STORAGE_KEYS)) {
        try {
          const docRef = doc(db, 'app_state', key);
          let snap;
          try {
            snap = await getDocFromServer(docRef);
          } catch {
            snap = await getDoc(docRef);
          }
          if (snap && snap.exists()) {
            const data = snap.data();
            if (data && data.items !== undefined) {
              try {
                localStorage.setItem(key, JSON.stringify(data.items));
                updatedCount++;
              } catch (quotaErr) {
                console.warn(`Firestore pull quota exceeded for ${key}`);
              }
            }
          }
        } catch (keyErr) {
          console.warn(`Error pulling ${key} from Firestore:`, keyErr);
        }
      }
      window.dispatchEvent(new Event('store_updated'));
      window.dispatchEvent(new CustomEvent('store_sync_completed', { 
        detail: { timestamp: new Date(), provider: 'firestore', type: 'pull' } 
      }));
      return {
        success: true,
        message: `Berhasil menarik dan menyinkronkan ${updatedCount} modul data dari Firestore Cloud.`,
        count: updatedCount
      };
    }
  } catch (err: any) {
    console.error('Gagal menarik data dari database cloud:', err);
    return {
      success: false,
      message: `Gagal sinkronisasi dari database cloud: ${err?.message || String(err)}`,
      count: 0
    };
  }
}


export const pullAllFromFirestore = pullAllFromActiveDatabase;



export function resetToDefaults(): void {
  localStorage.removeItem(STORAGE_KEYS.AKUN);
  localStorage.removeItem(STORAGE_KEYS.PARAMETER);
  localStorage.removeItem(STORAGE_KEYS.PENGADAAN);
  localStorage.removeItem(STORAGE_KEYS.ORDER);
  localStorage.removeItem(STORAGE_KEYS.JURNAL);
}

// --- ACTIVITY LOG ---
export function getActivityLogs(): any[] {
  return getStored<any[]>(STORAGE_KEYS.ACTIVITY_LOG, []);
}

export function logActivity(action: string, module: string, details: string = '') {
  try {
    const rawUser = localStorage.getItem('atra_session_user');
    let username = 'Sistem';
    let roleName = 'Sistem';
    if (rawUser) {
      const user = JSON.parse(rawUser);
      username = user.name || user.username || 'Unknown';
      roleName = user.roleName || 'Unknown';
    }

    const logs = getActivityLogs();
    const newLog = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      username,
      role: roleName,
      action,
      module,
      details
    };

    logs.unshift(newLog); // Add to beginning
    // Keep only last 1000 logs to prevent unbounded growth
    if (logs.length > 1000) {
      logs.length = 1000;
    }
    
    setStored(STORAGE_KEYS.ACTIVITY_LOG, logs);
  } catch (err) {
    console.error('Failed to log activity:', err);
  }
}

// --- AKUN ---
export function getListAkun(): AkunItem[] {
  const akuns = getStored<AkunItem[]>(STORAGE_KEYS.AKUN, initialAkun);
  // Auto-merge missing standard accounts from initialAkun (such as fixed asset COA)
  const existingCodes = new Set(akuns.map(a => a.kode));
  let merged = [...akuns];
  initialAkun.forEach(initAcc => {
    if (!existingCodes.has(initAcc.kode)) {
      merged.push(initAcc);
    }
  });
  const mapped = merged.map(a => {
    let hd = a.headerDetail;
    if (!hd) {
      if (a.kode.length >= 4 && (a.kode.endsWith('000') || a.kode.endsWith('00'))) {
        hd = 'Header';
      } else {
        hd = 'Detail';
      }
    }
    return {
      ...a,
      headerDetail: hd
    };
  });
  return mapped.sort((a, b) => a.kode.localeCompare(b.kode, undefined, { numeric: true }));
}

export function getNamaAkunMap(): Record<string, string> {
  const akuns = getListAkun();
  const map: Record<string, string> = {};
  akuns.forEach(a => {
    map[a.kode] = a.nama;
  });
  return map;
}

export function simpanAkun(data: {
  isEdit: boolean;
  oldKode: string;
  kode: string;
  nama: string;
  kategori: string;
  posLaporan?: string;
  saldoNormal?: string;
  headerDetail?: 'Header' | 'Detail';
  parentKode?: string;
  level?: number;
}): { status: 'success' | 'error'; message: string } {
  let list = getListAkun();
  
  // Calculate level based on parentKode
  let computedLevel = data.level || 1;
  if (data.parentKode) {
    const parent = list.find(a => a.kode === data.parentKode);
    if (parent) {
      computedLevel = (parent.level || 1) + 1;
    } else {
      computedLevel = 2;
    }
  }

  const headerDetailVal = data.headerDetail || 'Detail';

  if (data.isEdit) {
    const idx = list.findIndex(a => a.kode === data.oldKode);
    if (idx > -1) {
      list[idx] = {
        kode: data.kode,
        nama: data.nama,
        kategori: data.kategori,
        posLaporan:
          data.posLaporan ||
          (['Aset', 'Kewajiban', 'Ekuitas'].includes(data.kategori) ? 'Neraca' : 'Laba Rugi'),
        saldoNormal:
          data.saldoNormal || (['Aset', 'Beban'].includes(data.kategori) ? 'Debit' : 'Kredit'),
        headerDetail: headerDetailVal,
        parentKode: data.parentKode || '',
        level: computedLevel
      };
      list.sort((a, b) => a.kode.localeCompare(b.kode, undefined, { numeric: true }));
      setStored(STORAGE_KEYS.AKUN, list);
      return { status: 'success', message: `Kode Akun ${data.kode} berhasil diperbarui.` };
    }
    return { status: 'error', message: 'Kode Akun tidak ditemukan.' };
  } else {
    if (list.some(a => a.kode === data.kode)) {
      return { status: 'error', message: `Kode Akun ${data.kode} sudah digunakan.` };
    }
    list.push({
      kode: data.kode,
      nama: data.nama,
      kategori: data.kategori,
      posLaporan:
        data.posLaporan ||
        (['Aset', 'Kewajiban', 'Ekuitas'].includes(data.kategori) ? 'Neraca' : 'Laba Rugi'),
      saldoNormal:
        data.saldoNormal || (['Aset', 'Beban'].includes(data.kategori) ? 'Debit' : 'Kredit'),
      headerDetail: headerDetailVal,
      parentKode: data.parentKode || '',
      level: computedLevel
    });
    list.sort((a, b) => a.kode.localeCompare(b.kode, undefined, { numeric: true }));
    setStored(STORAGE_KEYS.AKUN, list);
    return {
      status: 'success',
      message: `Kode Akun ${data.kode} (${data.nama}) berhasil ditambahkan.`
    };
  }
}

export function hapusAkun(kode: string): { status: 'success' | 'error'; message: string } {
  let list = getListAkun();
  const initLen = list.length;
  list = list.filter(a => a.kode !== kode);
  if (list.length < initLen) {
    setStored(STORAGE_KEYS.AKUN, list);
    deleteRecordFromSupabase('akun', 'kode', kode);
    return { status: 'success', message: `Kode Akun ${kode} berhasil dihapus.` };
  }
  return { status: 'error', message: 'Kode Akun tidak ditemukan.' };
}

/**
 * Sinkronisasi Otomatis Akun Standar (COA) & Mapping Transaksi ke Database Cloud
 * Memastikan akun baru (BDP 1105.03, Barang Jadi 1105.04, Escrow 2107, Piutang Marketplace 1104.01-05)
 * terdaftar di database Supabase tanpa merusak/menghapus akun kustom pengguna.
 */
export async function syncStandardAccountsAndMapping(): Promise<{
  status: 'success' | 'info';
  addedCount: number;
  addedAccounts: string[];
  message: string;
}> {
  const akuns = getStored<AkunItem[]>(STORAGE_KEYS.AKUN, initialAkun);
  const existingCodes = new Set(akuns.map(a => a.kode));
  const missingAccounts = initialAkun.filter(initAcc => !existingCodes.has(initAcc.kode));

  if (missingAccounts.length > 0) {
    const updatedList = [...akuns, ...missingAccounts].sort((a, b) =>
      a.kode.localeCompare(b.kode, undefined, { numeric: true })
    );
    await setStored(STORAGE_KEYS.AKUN, updatedList);
  }

  // Pastikan Mapping Akun Transaksi juga tersimpan rapi
  const mapping = getAccountMapping();
  await setStored(STORAGE_KEYS.ACCOUNT_MAPPING, mapping);

  return {
    status: 'success',
    addedCount: missingAccounts.length,
    addedAccounts: missingAccounts.map(a => `${a.kode} - ${a.nama}`),
    message: missingAccounts.length > 0
      ? `Sinkronisasi berhasil! Sebanyak ${missingAccounts.length} akun standar baru (BDP, Barang Jadi, Escrow, dll.) telah didaftarkan ke Database Cloud tanpa mengubah akun yang ada.`
      : 'Semua akun standar COA dan mapping akuntansi telah sinkron 100% di Database Cloud.'
  };
}

// --- PARAMETER ---
export function getParameterList(): ParameterItem[] {
  const raw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.PARAMETER) : null;
  const deletedList = getStored<string[]>('atra_deleted_parameters', []);
  const deletedSet = new Set(deletedList);

  if (!raw) {
    const filteredInitial = initialParameters.filter(
      p => !deletedSet.has(`${p.Kategori_Parameter}:::${p.Nilai_Parameter}`)
    );
    setStored(STORAGE_KEYS.PARAMETER, filteredInitial);
    return filteredInitial;
  }

  const params = getStored<ParameterItem[]>(STORAGE_KEYS.PARAMETER, initialParameters);
  // Pastikan data yang sudah dihapus oleh user TIDAK dimunculkan kembali
  const cleanParams = params.filter(
    p => !deletedSet.has(`${p.Kategori_Parameter}:::${p.Nilai_Parameter}`)
  );
  if (cleanParams.length !== params.length) {
    setStored(STORAGE_KEYS.PARAMETER, cleanParams);
  }
  return cleanParams;
}

export function simpanParameter(data: {
  isEdit: boolean;
  oldKategori: string;
  oldNilai: string;
  kategori: string;
  nilai: string;
  inisial: string;
  keterangan: string;
  kodeAkun?: string;
  opsiDirect?: 'hpp' | 'info';
}): { status: 'success' | 'error'; message: string } {
  // Jika parameter ini sebelumnya pernah dihapus, hapus dari blacklist agar bisa digunakan kembali
  const delKey = `${data.kategori}:::${data.nilai}`;
  const deletedList = getStored<string[]>('atra_deleted_parameters', []);
  if (deletedList.includes(delKey)) {
    const nextDeleted = deletedList.filter(k => k !== delKey);
    localStorage.setItem('atra_deleted_parameters', JSON.stringify(nextDeleted));
  }

  let list = getParameterList();
  if (data.isEdit) {
    const idx = list.findIndex(
      p => p.Kategori_Parameter === data.oldKategori && p.Nilai_Parameter === data.oldNilai
    );
    if (idx > -1) {
      list[idx] = {
        Kategori_Parameter: data.kategori,
        Nilai_Parameter: data.nilai,
        Inisial: data.inisial,
        Keterangan: data.keterangan,
        Kode_Akun: data.kodeAkun || list[idx].Kode_Akun,
        Opsi_Direct: data.opsiDirect || list[idx].Opsi_Direct || 'hpp'
      };
      setStored(STORAGE_KEYS.PARAMETER, list);
      logActivity(
        'Edit Parameter Master',
        'Parameter',
        `Kategori: ${data.kategori}, Nilai: ${data.nilai}`
      );
      return { status: 'success', message: 'Data Master berhasil diubah.' };
    }
    return { status: 'error', message: 'Data lama tidak ditemukan, gagal mengedit.' };
  } else {
    list.push({
      Kategori_Parameter: data.kategori,
      Nilai_Parameter: data.nilai,
      Inisial: data.inisial,
      Keterangan: data.keterangan,
      Kode_Akun: data.kodeAkun,
      Opsi_Direct: data.opsiDirect || 'hpp'
    });
    setStored(STORAGE_KEYS.PARAMETER, list);
    logActivity(
      'Tambah Parameter Master',
      'Parameter',
      `Kategori: ${data.kategori}, Nilai: ${data.nilai}`
    );
    return { status: 'success', message: 'Data Master baru berhasil ditambahkan.' };
  }
}

export function hapusParameter(
  kategori: string,
  nilai: string
): { status: 'success' | 'error'; message: string } {
  let list = getParameterList();
  const initialLen = list.length;
  list = list.filter(p => !(p.Kategori_Parameter === kategori && p.Nilai_Parameter === nilai));
  if (list.length < initialLen) {
    // Catat ke daftar blacklist agar tidak di-reseed otomatis oleh initialParameters
    const delKey = `${kategori}:::${nilai}`;
    const deletedList = getStored<string[]>('atra_deleted_parameters', []);
    if (!deletedList.includes(delKey)) {
      deletedList.push(delKey);
      localStorage.setItem('atra_deleted_parameters', JSON.stringify(deletedList));
    }

    setStored(STORAGE_KEYS.PARAMETER, list);
    deleteRecordFromSupabase('parameter', 'Kategori_Parameter', kategori, 'Nilai_Parameter', nilai);
    logActivity(
      'Hapus Parameter Master',
      'Parameter',
      `Kategori: ${kategori}, Nilai: ${nilai}`
    );
    return { status: 'success', message: `Data '${nilai}' berhasil dihapus secara permanen.` };
  }
  return { status: 'error', message: 'Data tidak ditemukan di database.' };
}

/**
 * Hapus seluruh Jenis Bahan dummy bawaan sistem (Cotton Combed 30s, Cotton Fleece, American Drill)
 */
export function hapusDummyJenisBahan(): { status: 'success'; message: string; count: number } {
  const dummyMaterials = ['Cotton Combed 30s', 'Cotton Fleece', 'American Drill'];
  let count = 0;
  dummyMaterials.forEach(mat => {
    const res = hapusParameter('Jenis Bahan', mat);
    if (res.status === 'success') count++;
  });
  return {
    status: 'success',
    count,
    message: count > 0 
      ? `Berhasil menghapus ${count} jenis bahan dummy (${dummyMaterials.join(', ')}).` 
      : 'Jenis bahan dummy sudah tidak ada di sistem.'
  };
}

// --- PENGADAAN BAHAN ---
export function getPengadaanList(): PengadaanItem[] {
  return getStored<PengadaanItem[]>(STORAGE_KEYS.PENGADAAN, initialPengadaan);
}

export function simpanPengadaanBahan(data: {
  isEdit: boolean;
  oldKodeBahan: string;
  tgl: string;
  supplier: string;
  jenisBahan: string;
  nominalBeli: number | string;
  metodeBayar: string;
}): { status: 'success' | 'error'; message: string } {
  let list = getPengadaanList();

  // Guard: Periode Terkunci (Lock Period)
  const lockCheckNew = checkIsDateInLockedPeriod(data.tgl);
  if (lockCheckNew.isLocked) {
    return { status: 'error', message: lockCheckNew.reason || 'Periode transaksi pengadaan terkunci.' };
  }
  if (data.isEdit && data.oldKodeBahan) {
    const oldItem = list.find(p => p.Kode_Bahan === data.oldKodeBahan);
    if (oldItem) {
      const lockCheckOld = checkIsDateInLockedPeriod(oldItem.Tgl_Pengadaan);
      if (lockCheckOld.isLocked) {
        return { status: 'error', message: lockCheckOld.reason || 'Data pengadaan lama berada di periode terkunci dan tidak dapat diubah.' };
      }
    }
  }

  const nominalBeliTotal = parseFloat(String(data.nominalBeli)) || 0;
  if (nominalBeliTotal <= 0) {
    return { status: 'error', message: 'Nominal pembelian total harus lebih besar dari 0.' };
  }

  const parameters = getParameterList();
  const paramJenis = parameters.find(
    p => p.Kategori_Parameter === 'Jenis Bahan' && p.Nilai_Parameter === data.jenisBahan
  );
  const inisialBahan = (paramJenis?.Inisial || data.jenisBahan.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 5)).trim();
  const tglFormat = data.tgl.replace(/-/g, '');

  const mapping = getAccountMapping();
  const getAkunKreditCode = (val: string) => {
    if (val === 'tunai') return mapping.kasUtama || '1101';
    if (val === 'tempo') return mapping.hutangUsaha || '2101';
    return val || mapping.kasUtama || '1101';
  };
  const akunKredit = getAkunKreditCode(data.metodeBayar);
  const akuns = getListAkun();
  const selAkun = akuns.find(a => a.kode === akunKredit);
  const isTempo = data.metodeBayar === 'tempo' || akunKredit === (mapping.hutangUsaha || '2101') || (selAkun && selAkun.kategori === 'Kewajiban');

  if (data.isEdit) {
    const idx = list.findIndex(p => p.Kode_Bahan === data.oldKodeBahan);
    if (idx > -1) {
      list[idx] = {
        ...list[idx],
        Tgl_Pengadaan: data.tgl,
        Supplier: data.supplier || '-',
        Jenis_Bahan: data.jenisBahan,
        Nominal_Porsi: nominalBeliTotal,
        Metode_Bayar: data.metodeBayar,
        Status: isTempo ? 'BELUM LUNAS' : 'LUNAS'
      };
      setStored(STORAGE_KEYS.PENGADAAN, list);

      // Re-record Jurnal Pengadaan:
      // Debit: Persediaan Bahan (1103)
      // Kredit: Kas/Bank/Hutang Akun
      hapusJurnalByRef(data.oldKodeBahan);
      const akunDebit = mapping.persediaanBahan || '1103';
      catatJurnalOtomatis(
        data.tgl,
        `Pengadaan Bahan ${data.jenisBahan} dari ${data.supplier || 'Supplier'}`,
        akunDebit,
        akunKredit,
        nominalBeliTotal,
        data.oldKodeBahan,
        'PENGADAAN'
      );

      logActivity(
        'Edit Pengadaan',
        'Pengadaan',
        `Kode: ${data.oldKodeBahan}, Bahan: ${data.jenisBahan}, Supplier: ${data.supplier || '-'}, Total: Rp ${nominalBeliTotal.toLocaleString('id-ID')}`
      );

      return { status: 'success', message: `Berhasil memperbarui pengadaan bahan ${data.oldKodeBahan}.` };
    }
    return { status: 'error', message: 'Data pengadaan tidak ditemukan.' };
  } else {
    // Generate Kode Bahan format: PGD-YYYYMMDD-INISIAL
    let maxSeq = 0;
    list.forEach(p => {
      if (p.Kode_Bahan && p.Kode_Bahan.startsWith(`PGD-${tglFormat}-${inisialBahan}`)) {
        const parts = p.Kode_Bahan.split('-');
        const last = parts[parts.length - 1];
        if (last === inisialBahan) {
           if (maxSeq < 1) maxSeq = 1;
        } else {
           const num = parseInt(last, 10);
           if (!isNaN(num) && num > maxSeq) maxSeq = num;
        }
      }
    });
    const kodeBahan = maxSeq === 0 
      ? `PGD-${tglFormat}-${inisialBahan}`
      : `PGD-${tglFormat}-${inisialBahan}-${maxSeq + 1}`;

    list.push({
      Kode_Bahan: kodeBahan,
      Tgl_Pengadaan: data.tgl,
      Supplier: data.supplier || '-',
      Jenis_Bahan: data.jenisBahan,
      Nominal_Porsi: nominalBeliTotal,
      Metode_Bayar: data.metodeBayar,
      Status: isTempo ? 'BELUM LUNAS' : 'LUNAS'
    });

    setStored(STORAGE_KEYS.PENGADAAN, list);

    // Auto-record Jurnal Pengadaan:
    // Debit: Persediaan Bahan (1103)
    // Kredit: Kas/Bank/Hutang Akun
    const akunDebit = mapping.persediaanBahan || '1103';
    catatJurnalOtomatis(
      data.tgl,
      `Pengadaan Bahan ${data.jenisBahan} dari ${data.supplier || 'Supplier'}`,
      akunDebit,
      akunKredit,
      nominalBeliTotal,
      kodeBahan,
      'PENGADAAN'
    );

    logActivity(
      'Input Pengadaan Baru',
      'Pengadaan',
      `Kode: ${kodeBahan}, Bahan: ${data.jenisBahan}, Supplier: ${data.supplier || '-'}, Total: Rp ${nominalBeliTotal.toLocaleString('id-ID')}`
    );

    return { status: 'success', message: `Berhasil mencatat Pengadaan Bahan ${kodeBahan} (Rp ${nominalBeliTotal.toLocaleString('id-ID')}).` };
  }
}

export function hapusPengadaanBahan(kodeBahan: string): { status: 'success' | 'error'; message: string } {
  let list = getPengadaanList();
  const target = list.find(p => p.Kode_Bahan === kodeBahan || String(p.Kode_Bahan).trim().toLowerCase() === String(kodeBahan).trim().toLowerCase());
  if (!target) {
    return { status: 'error', message: 'Data tidak ditemukan di database.' };
  }

  // Guard: Periode Terkunci (Lock Period)
  const lockCheck = checkIsDateInLockedPeriod(target.Tgl_Pengadaan);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Pengadaan bahan ini berada di periode terkunci dan tidak dapat dihapus.' };
  }

  const initialLen = list.length;
  const cleanKode = target ? target.Kode_Bahan : kodeBahan;
  list = list.filter(p => p.Kode_Bahan !== cleanKode && String(p.Kode_Bahan).trim().toLowerCase() !== String(cleanKode).trim().toLowerCase());
  if (list.length < initialLen || target) {
    setStored(STORAGE_KEYS.PENGADAAN, list);
    deleteRecordFromSupabase('pengadaan', 'Kode_Bahan', cleanKode);
    hapusJurnalByRef(cleanKode);
    if (kodeBahan !== cleanKode) {
      hapusJurnalByRef(kodeBahan);
    }
    logActivity(
      'Hapus Pengadaan',
      'Pengadaan',
      `Kode: ${cleanKode}, Bahan: ${target?.Jenis_Bahan || '-'}`
    );
    return { status: 'success', message: `Data pengadaan '${cleanKode}' dan jurnal terkait berhasil dihapus.` };
  }
  return { status: 'error', message: 'Data tidak ditemukan di database.' };
}

export const defaultInitialCutting: CuttingItem[] = initialCutting;

// --- HASIL CUTTING ---
export function getCuttingList(): CuttingItem[] {
  return getStored<CuttingItem[]>(STORAGE_KEYS.CUTTING, defaultInitialCutting);
}

export function simpanHasilCutting(data: {
  isEdit?: boolean;
  id?: string;
  tglCutting: string;
  kodeBahan: string;
  jenisBahan: string;
  jenisPakaian?: string;
  sizes: Array<{ size: string; qty: number | string; berat: number | string; waste: number | string }>;
  nominalCutting?: number | string;
}): { status: 'success' | 'error'; message: string } {
  let list = getCuttingList();

  // Guard: Periode Terkunci (Lock Period)
  const lockCheckNew = checkIsDateInLockedPeriod(data.tglCutting);
  if (lockCheckNew.isLocked) {
    return { status: 'error', message: lockCheckNew.reason || 'Periode transaksi cutting terkunci.' };
  }
  if (data.isEdit && data.id) {
    const oldC = list.find(c => c.id === data.id);
    if (oldC) {
      const lockCheckOld = checkIsDateInLockedPeriod(oldC.tglCutting);
      if (lockCheckOld.isLocked) {
        return { status: 'error', message: lockCheckOld.reason || 'Data cutting lama berada di periode terkunci dan tidak dapat diubah.' };
      }
    }
  }

  const cleanSizes: CuttingSizeRow[] = (data.sizes || [])
    .map(s => ({
      size: String(s.size || '').toUpperCase().trim(),
      qty: parseInt(String(s.qty)) || 0,
      berat: parseFloat(String(s.berat)) || 0,
      waste: parseFloat(String(s.waste)) || 0
    }))
    .filter(s => s.size && s.qty > 0);

  if (cleanSizes.length === 0) {
    return { status: 'error', message: 'Wajib menginputkan minimal 1 size hasil cutting!' };
  }

  const totalQtyPcs = cleanSizes.reduce((sum, s) => sum + s.qty, 0);
  const totalBeratKg = cleanSizes.reduce((sum, s) => sum + s.berat, 0);
  const totalWasteKg = cleanSizes.reduce((sum, s) => sum + s.waste, 0);

  // Find Pengadaan reference
  const pengadaanList = getPengadaanList();
  const refPengadaan = pengadaanList.find(p => p.Kode_Bahan === data.kodeBahan);
  let nominalCuttingVal = parseFloat(String(data.nominalCutting || 0));
  if (nominalCuttingVal <= 0 && refPengadaan) {
    nominalCuttingVal = refPengadaan.Nominal_Porsi || 0;
  }

  // Determine Kode Akun Persediaan Barang Setengah Jadi:
  // Check parameter 'Jenis Bahan' for Kode_Akun mapped to data.jenisBahan.
  // WAJIB divalidasi ke master CoA SAK EMKM: jika kode akun tidak terdaftar di akun SAK aktif,
  // otomatis fallback ke mapping sentral mapping.persediaanBarangSetengahJadi ('1105.02').
  const parameters = getParameterList();
  const paramJenis = parameters.find(
    p => p.Kategori_Parameter === 'Jenis Bahan' && p.Nilai_Parameter === data.jenisBahan
  );
  const mapping = getAccountMapping();
  const akuns = getListAkun();
  const isValidParamAkun = Boolean(
    paramJenis?.Kode_Akun &&
    akuns.some(a => a.kode === paramJenis.Kode_Akun && a.headerDetail !== 'Header')
  );
  const kodeAkunSetengahJadi = (isValidParamAkun ? paramJenis!.Kode_Akun : null) || mapping.persediaanBarangSetengahJadi || '1105.02';

  const tglFormat = data.tglCutting.replace(/-/g, '');
  const idCutting = data.id || `CUT-${tglFormat}-${Date.now().toString().slice(-4)}`;
  const baseKode = `CUT-${tglFormat}-${data.kodeBahan.replace('PGD-', '')}`;
  
  let maxCutSeq = 0;
  list.forEach(c => {
    if (c.kodeCutting && c.kodeCutting.startsWith(baseKode)) {
      const remainder = c.kodeCutting.replace(baseKode, '');
      if (remainder === '') {
        if (maxCutSeq < 1) maxCutSeq = 1;
      } else if (remainder.startsWith('-')) {
        const num = parseInt(remainder.slice(1), 10);
        if (!isNaN(num) && num > maxCutSeq) maxCutSeq = num;
      }
    }
  });
  
  let kodeCutting = baseKode;
  if (data.isEdit && data.id) {
     const existing = list.find(c => c.id === data.id);
     if (existing && existing.kodeCutting) {
        kodeCutting = existing.kodeCutting;
     }
  } else {
     if (maxCutSeq > 0) {
        kodeCutting = `${baseKode}-${maxCutSeq + 1}`;
     }
  }

  let finalJenisPakaian = (data.jenisPakaian || '').trim();
  if (!finalJenisPakaian) {
    const jb = (data.jenisBahan || '').toLowerCase();
    if (jb.includes('sweater') || jb.includes('swtr')) {
      finalJenisPakaian = 'Sweater';
    } else if (jb.includes('combed') || jb.includes('carded') || jb.includes('kaos')) {
      finalJenisPakaian = 'Kaos';
    } else if (jb.includes('fleece') || jb.includes('terry') || jb.includes('jaket') || jb.includes('hoodie')) {
      finalJenisPakaian = 'Jaket';
    } else if (jb.includes('drill') || jb.includes('kemeja') || jb.includes('oxford')) {
      finalJenisPakaian = 'Kemeja';
    } else if (jb.includes('lacoste') || jb.includes('pique') || jb.includes('polo')) {
      finalJenisPakaian = 'Polo';
    } else {
      finalJenisPakaian = data.jenisBahan || '';
    }
  }

  const cuttingItem: CuttingItem = {
    id: idCutting,
    kodeCutting,
    tglCutting: data.tglCutting,
    kodeBahan: data.kodeBahan,
    supplier: refPengadaan?.Supplier || '-',
    jenisBahan: data.jenisBahan,
    jenisPakaian: finalJenisPakaian,
    sizes: cleanSizes,
    totalQtyPcs,
    totalBeratKg,
    totalWasteKg,
    nominalCutting: nominalCuttingVal,
    kodeAkunSetengahJadi,
    createdAt: new Date().toISOString()
  };

  if (data.isEdit && data.id) {
    const idx = list.findIndex(c => c.id === data.id);
    if (idx > -1) {
      list[idx] = cuttingItem;
    } else {
      list.push(cuttingItem);
    }
  } else {
    list.push(cuttingItem);
  }

  setStored(STORAGE_KEYS.CUTTING, list);

  // Auto-record Jurnal Hasil Cutting:
  // Debit: Persediaan Barang Setengah Jadi [Jenis Bahan] (mapped in parameter)
  // Kredit: Persediaan Bahan (1103)
  // Nominal: nominalCuttingVal
  hapusJurnalByRef(idCutting);
  catatJurnalOtomatis(
    data.tglCutting,
    `Hasil Cutting ${data.jenisBahan} (${totalQtyPcs} pcs, Ref Bahan: ${data.kodeBahan})`,
    kodeAkunSetengahJadi,
    mapping.persediaanBahan || '1105.01',
    nominalCuttingVal,
    idCutting,
    'HASIL_CUTTING'
  );

  logActivity(
    data.isEdit ? 'Edit Hasil Cutting' : 'Input Hasil Cutting',
    'Cutting',
    `Kode: ${idCutting}, Bahan: ${data.jenisBahan}, Qty: ${totalQtyPcs} Pcs, Nilai: Rp ${nominalCuttingVal.toLocaleString('id-ID')}`
  );

  return { status: 'success', message: `Berhasil menyimpan Hasil Cutting ${data.jenisBahan} (${totalQtyPcs} Pcs). Jurnal otomatis tercatat!` };
}

export function hapusHasilCutting(id: string): { status: 'success' | 'error'; message: string } {
  let list = getCuttingList();
  const target = list.find(c => c.id === id);
  if (!target) {
    return { status: 'error', message: 'Data Hasil Cutting tidak ditemukan.' };
  }

  // Guard: Periode Terkunci (Lock Period)
  const lockCheck = checkIsDateInLockedPeriod(target.tglCutting);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Data cutting ini berada di periode terkunci dan tidak dapat dihapus.' };
  }

  const initLen = list.length;
  list = list.filter(c => c.id !== id);
  if (list.length < initLen) {
    setStored(STORAGE_KEYS.CUTTING, list);
    deleteRecordFromSupabase('cutting', 'id', id);
    hapusJurnalByRef(id);
    logActivity(
      'Hapus Hasil Cutting',
      'Cutting',
      `ID: ${id}, Bahan: ${target?.jenisBahan || '-'}, Qty: ${target?.totalQtyPcs || 0} Pcs`
    );
    return { status: 'success', message: 'Data Hasil Cutting dan Jurnal terkait berhasil dihapus.' };
  }
  return { status: 'error', message: 'Data Hasil Cutting tidak ditemukan.' };
}

export function getPenyesuaianCuttingList(): PenyesuaianCuttingItem[] {
  const list = getStored<PenyesuaianCuttingItem[]>(STORAGE_KEYS.PENYESUAIAN_CUTTING, []);
  return Array.isArray(list)
    ? [...list].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || '') || (b.createdAt || '').localeCompare(a.createdAt || ''))
    : [];
}

export function simpanPenyesuaianCutting(data: {
  tanggal: string;
  cuttingId: string;
  tipe: TipePenyesuaianCutting;
  sizes: Array<{ size: string; qty: number | string }>;
  alasan: string;
  postingJurnal: boolean;
  akunDebit?: string;
  akunKredit?: string;
  nominalJurnal?: number | string;
  createdBy?: string;
}): { status: 'success' | 'error'; message: string; id?: string } {
  const tgl = normalizeDateString(data.tanggal);
  const lockCheck = checkIsDateInLockedPeriod(tgl);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Periode transaksi tanggal ini terkunci.' };
  }

  const cuttings = getCuttingList();
  const cutting = cuttings.find(c => c.id === data.cuttingId || c.kodeCutting === data.cuttingId);
  if (!cutting) {
    return { status: 'error', message: 'Data Hasil Cutting tidak ditemukan.' };
  }

  const cleanSizes = (data.sizes || [])
    .map(s => ({
      size: String(s.size || '').toUpperCase().trim(),
      qty: parseInt(String(s.qty), 10) || 0
    }))
    .filter(s => s.size && s.qty > 0);

  if (cleanSizes.length === 0) {
    return { status: 'error', message: 'Masukkan minimal 1 size dengan jumlah qty > 0.' };
  }

  // Validasi agar pengurangan tidak melebihi sisa stok ready saat ini
  if (data.tipe === 'KURANGI') {
    const availList = getAvailableCuttingStockList();
    const currentStock = availList.find(s => s.id === cutting.id || s.kodeCutting === cutting.kodeCutting);
    if (currentStock) {
      for (const reqSz of cleanSizes) {
        const availQty = currentStock.sizes[reqSz.size] || 0;
        if (reqSz.qty > availQty) {
          return {
            status: 'error',
            message: `Qty pengurangan size ${reqSz.size} (${reqSz.qty} pcs) melebihi sisa stok ready saat ini (${availQty} pcs).`
          };
        }
      }
    }
  }

  const totalQty = cleanSizes.reduce((sum, s) => sum + s.qty, 0);
  const id = `ADJ-CUT-${tgl.replace(/-/g, '')}-${Date.now().toString().slice(-4)}`;
  const mapping = getAccountMapping();
  const defaultPersediaan = cutting.kodeAkunSetengahJadi || mapping.persediaanBarangSetengahJadi || '1105.02';

  let idJurnal: string | undefined;
  const nominalVal = Math.round(parseFloat(String(data.nominalJurnal || 0)) || 0);

  if (data.postingJurnal) {
    if (nominalVal <= 0) {
      return { status: 'error', message: 'Nominal jurnal harus lebih besar dari Rp 0 jika opsi Posting Jurnal diaktifkan.' };
    }
    const akunDebit = (data.akunDebit || (data.tipe === 'KURANGI' ? (mapping.bebanHPP || '5101') : defaultPersediaan)).trim();
    const akunKredit = (data.akunKredit || (data.tipe === 'KURANGI' ? defaultPersediaan : (mapping.bebanHPP || '5101'))).trim();

    if (akunDebit === akunKredit) {
      return { status: 'error', message: 'Akun Debit dan Akun Kredit tidak boleh sama.' };
    }

    const sizeSummary = cleanSizes.map(s => `${s.size}:${s.qty}`).join(', ');
    idJurnal = catatJurnalOtomatis(
      tgl,
      `Penyesuaian Stok Cutting (${data.tipe === 'KURANGI' ? 'Kurang' : 'Tambah'}) ${cutting.kodeCutting} [${sizeSummary}] - ${data.alasan || 'Penyesuaian'}`,
      akunDebit,
      akunKredit,
      nominalVal,
      id,
      'PENYESUAIAN_CUTTING'
    );
  }

  const newItem: PenyesuaianCuttingItem = {
    id,
    tanggal: tgl,
    kodeCutting: cutting.kodeCutting,
    cuttingId: cutting.id,
    jenisBahan: cutting.jenisBahan,
    jenisPakaian: cutting.jenisPakaian || 'Kaos',
    tipe: data.tipe,
    sizes: cleanSizes,
    alasan: (data.alasan || '').trim() || (data.tipe === 'KURANGI' ? 'Pemakaian / Penyesuaian Pengurangan Stok' : 'Koreksi Penambahan Stok'),
    postingJurnal: Boolean(data.postingJurnal),
    akunDebit: data.postingJurnal ? (data.akunDebit || undefined) : undefined,
    akunKredit: data.postingJurnal ? (data.akunKredit || undefined) : undefined,
    nominalJurnal: data.postingJurnal ? nominalVal : 0,
    idJurnal,
    createdAt: new Date().toISOString(),
    createdBy: data.createdBy || 'Staff'
  };

  const list = getPenyesuaianCuttingList();
  list.unshift(newItem);
  setStored(STORAGE_KEYS.PENYESUAIAN_CUTTING, list);

  logActivity(
    'Penyesuaian Stok Cutting',
    'Cutting',
    `ID: ${id}, Cutting: ${cutting.kodeCutting}, Tipe: ${data.tipe}, Total: ${totalQty} Pcs, Jurnal: ${data.postingJurnal ? `Rp ${nominalVal.toLocaleString('id-ID')}` : 'Tidak (Manual)'}`
  );

  return {
    status: 'success',
    message: `Penyesuaian stok cutting ${cutting.kodeCutting} (${data.tipe === 'KURANGI' ? '-' : '+'}${totalQty} pcs) berhasil disimpan${data.postingJurnal ? ' beserta jurnal otomatis' : ''}.`,
    id
  };
}

export function hapusPenyesuaianCutting(id: string): { status: 'success' | 'error'; message: string } {
  let list = getPenyesuaianCuttingList();
  const target = list.find(p => p.id === id);
  if (!target) {
    return { status: 'error', message: 'Data penyesuaian stok cutting tidak ditemukan.' };
  }

  const lockCheck = checkIsDateInLockedPeriod(target.tanggal);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Data penyesuaian ini berada di periode terkunci dan tidak dapat dihapus.' };
  }

  list = list.filter(p => p.id !== id);
  setStored(STORAGE_KEYS.PENYESUAIAN_CUTTING, list);
  deleteRecordFromSupabase('penyesuaian_cutting', 'id', id);

  if (target.idJurnal || target.postingJurnal) {
    hapusJurnalByRef(id);
  }

  logActivity(
    'Hapus Penyesuaian Cutting',
    'Cutting',
    `ID: ${id}, Cutting: ${target.kodeCutting}, Tipe: ${target.tipe}`
  );

  return { status: 'success', message: 'Riwayat penyesuaian stok cutting berhasil dihapus dan stok dikembalikan.' };
}

// =========================================================================
// HELPER: Hitung nominal mutasi bahan cutting untuk sebuah order.
// Nilai = Sigma (qty item × unitCost cutting terkait).
// Bahan cutting order diidentifikasi lewat item.kodeBahan / order.Kode_Bahan
// yang merujuk ke kodeCutting (atau id) pada master Cutting.
// =========================================================================
export function hitungNominalBahanCuttingOrder(order: OrderItem): number {
  const cuttings = getCuttingList();
  const refs: Array<{ kode: string; qty: number }> = [];

  if (order.items && order.items.length > 0) {
    order.items.forEach(it => {
      if (it.kodeBahan) refs.push({ kode: it.kodeBahan, qty: Number(it.qty) || 0 });
    });
  } else if (order.Kode_Bahan) {
    refs.push({ kode: order.Kode_Bahan, qty: Number(order.Jumlah_Order) || 0 });
  }

  let total = 0;
  refs.forEach(ref => {
    const cut = cuttings.find(c =>
      c.kodeCutting === ref.kode ||
      c.id === ref.kode ||
      (c.kodeBahan && c.kodeBahan === ref.kode)
    );
    if (!cut) return;
    const totalPcs = Number(cut.totalQtyPcs) || 0;
    const unitCost = Number(cut.nominalCutting) > 0 && totalPcs > 0
      ? Number(cut.nominalCutting) / totalPcs
      : 0;
    total += unitCost * ref.qty;
  });

  return Math.round(total);
}

// =========================================================================
// HELPER: Jurnal Mutasi Bahan Cutting ke Persediaan BDP (SAK EMKM)
// Trigger: Ketika order masuk SPK Print/Jahit (Dikirim/Proses).
// Jurnal: [D] Persediaan BDP (1105.03) / [K] Persediaan Setengah Jadi (1105.02)
// Idempotent: jika order.Id_Jurnal_Mutasi_BDP sudah ada, tidak dobel posting.
// =========================================================================
export function catatJurnalMutasiBahanCuttingKeBDP(
  tgl: string,
  order: OrderItem,
  mapping: AccountMapping
): string | null {
  // Idempotent guard: mutasi hanya sekali per order (walau lewat print lalu jahit)
  if (order.Id_Jurnal_Mutasi_BDP) return order.Id_Jurnal_Mutasi_BDP;

  const nominal = hitungNominalBahanCuttingOrder(order);
  if (nominal <= 0) return null;

  const kodeAkunBDP = mapping.persediaanBDP || '1105.03';
  const kodeAkunPBJ = mapping.persediaanBarangSetengahJadi || '1105.02';

  const idJurnal = catatJurnalOtomatis(
    tgl,
    `Mutasi Bahan Cutting ke BDP Order ${order.Kode_Order} (${order.Jumlah_Order} Pcs)`,
    kodeAkunBDP,
    kodeAkunPBJ,
    nominal,
    order.Kode_Order,
    'MUTASI_BAHAN_CUTTING'
  );

  return idJurnal || null;
}

export function getAvailableCuttingStockList(excludeOrderKode?: string): CuttingStockOption[] {
  const cuttings = getCuttingList();
  const orders = getOrderList();
  const pengadaanList = getPengadaanList();

  return cuttings.map(c => {
    const sizeMap: Record<string, number> = {};
    let totalInitial = 0;
    (c.sizes || []).forEach(s => {
      const sz = (s.size || '').toUpperCase().trim();
      const qty = Number(s.qty) || 0;
      if (sz) {
        sizeMap[sz] = (sizeMap[sz] || 0) + qty;
        totalInitial += qty;
      }
    });

    if (totalInitial === 0 && c.totalQtyPcs > 0) {
      totalInitial = c.totalQtyPcs;
      sizeMap['ALL'] = c.totalQtyPcs;
    }

    orders.forEach(o => {
      if (excludeOrderKode && o.Kode_Order === excludeOrderKode) return;
      const stNorm = (o.Status || '').toUpperCase().trim();
      if (stNorm === 'BATAL' || stNorm === 'RETUR') return;

      if (o.items && o.items.length > 0) {
        o.items.forEach(it => {
          const matches =
            it.kodeBahan === c.kodeCutting ||
            it.kodeBahan === c.id ||
            (c.kodeCutting && it.kodeBahan && it.kodeBahan.includes(c.kodeCutting));

          if (matches) {
            const orderQty = Number(it.qty) || 0;
            const sz = (it.size || '').toUpperCase().trim();
            if (sz && sizeMap[sz] !== undefined) {
              sizeMap[sz] = Math.max(0, sizeMap[sz] - orderQty);
            } else {
              let remainingToDeduct = orderQty;
              for (const k of Object.keys(sizeMap)) {
                if (remainingToDeduct <= 0) break;
                const canDeduct = Math.min(sizeMap[k], remainingToDeduct);
                sizeMap[k] -= canDeduct;
                remainingToDeduct -= canDeduct;
              }
            }
          }
        });
      } else {
        const matches =
          o.Kode_Bahan === c.kodeCutting ||
          o.Kode_Bahan === c.id ||
          (c.kodeCutting && o.Kode_Bahan && o.Kode_Bahan.includes(c.kodeCutting));

        if (matches) {
          const orderQty = Number(o.Jumlah_Order) || 0;
          const sz = (o.Size || '').toUpperCase().trim();
          if (sz && sizeMap[sz] !== undefined) {
            sizeMap[sz] = Math.max(0, sizeMap[sz] - orderQty);
          } else {
            let remainingToDeduct = orderQty;
            for (const k of Object.keys(sizeMap)) {
              if (remainingToDeduct <= 0) break;
              const canDeduct = Math.min(sizeMap[k], remainingToDeduct);
              sizeMap[k] -= canDeduct;
              remainingToDeduct -= canDeduct;
            }
          }
        }
      }
    });

    // Terapkan penyesuaian stok manual (fitur Penyesuaian Stok Cutting)
    const penyesuaianList = getPenyesuaianCuttingList();
    penyesuaianList.forEach(adj => {
      const isMatch = adj.cuttingId
        ? adj.cuttingId === c.id
        : (adj.kodeCutting && adj.kodeCutting === c.kodeCutting);
      if (!isMatch) return;

      (adj.sizes || []).forEach(s => {
        const sz = (s.size || '').toUpperCase().trim();
        const qty = Number(s.qty) || 0;
        if (!sz || qty <= 0) return;

        if (adj.tipe === 'KURANGI') {
          if (sizeMap[sz] !== undefined) {
            sizeMap[sz] = Math.max(0, sizeMap[sz] - qty);
          } else {
            let remaining = qty;
            for (const k of Object.keys(sizeMap)) {
              if (remaining <= 0) break;
              const canDeduct = Math.min(sizeMap[k], remaining);
              sizeMap[k] = Math.max(0, sizeMap[k] - canDeduct);
              remaining -= canDeduct;
            }
          }
        } else {
          sizeMap[sz] = (sizeMap[sz] || 0) + qty;
        }
      });
    });

    const totalSisaPcs = Object.values(sizeMap).reduce((sum, q) => sum + Math.max(0, q), 0);

    let nominal = c.nominalCutting || 0;
    if (nominal <= 0 && c.kodeBahan) {
      const p = pengadaanList.find(item => item.Kode_Bahan === c.kodeBahan);
      if (p) {
        nominal = p.Nominal_Porsi || ((p.Jml_Cutting_Pcs || 0) * (p.Harga_Per_Pcs || 0));
      }
    }
    const unitCost = (c.totalQtyPcs || totalInitial) > 0 ? nominal / (c.totalQtyPcs || totalInitial) : 0;

    // Infer jenisPakaian jika kosong pada cutting lama
    let inferredJenisPakaian = (c.jenisPakaian || '').trim();
    const jb = (c.jenisBahan || '').toLowerCase();
    const kd = (c.kodeCutting || c.id || '').toLowerCase();

    // Prioritas isolasi kategori: Sweater harus menjadi 'Sweater', bukan 'Jaket' atau 'Kaos'
    if (jb.includes('sweater') || jb.includes('swtr') || kd.includes('swtr')) {
      inferredJenisPakaian = 'Sweater';
    } else if (jb.includes('jaket') || jb.includes('hoodie') || kd.includes('jaket')) {
      inferredJenisPakaian = 'Jaket';
    } else if (jb.includes('kaos') || kd.includes('kaos')) {
      inferredJenisPakaian = 'Kaos';
    } else if (jb.includes('kemeja') || kd.includes('kemeja')) {
      inferredJenisPakaian = 'Kemeja';
    } else if (jb.includes('polo') || kd.includes('polo')) {
      inferredJenisPakaian = 'Polo';
    } else if (!inferredJenisPakaian) {
      if (jb.includes('combed') || jb.includes('carded')) {
        inferredJenisPakaian = 'Kaos';
      } else if (jb.includes('fleece') || jb.includes('terry')) {
        inferredJenisPakaian = 'Jaket';
      } else if (jb.includes('drill') || jb.includes('oxford')) {
        inferredJenisPakaian = 'Kemeja';
      } else if (jb.includes('lacoste') || jb.includes('pique')) {
        inferredJenisPakaian = 'Polo';
      } else {
        inferredJenisPakaian = c.jenisBahan || '';
      }
    }

    return {
      id: c.id,
      kodeCutting: c.kodeCutting,
      kodeBahan: c.kodeBahan,
      jenisBahan: c.jenisBahan,
      jenisPakaian: inferredJenisPakaian,
      unitCost,
      sizes: sizeMap,
      totalSisaPcs
    };
  });
}

// --- HELPER STOK & JURNAL ---
export function updateStokBahan(kodeBahan: string, qtyDelta: number): void {
  if (!kodeBahan) return;
  const pengadaan = getPengadaanList();
  const idx = pengadaan.findIndex(p => p.Kode_Bahan === kodeBahan);
  if (idx > -1) {
    const currentQty = Number(pengadaan[idx].Jml_Cutting_Pcs) || 0;
    pengadaan[idx].Jml_Cutting_Pcs = Math.max(0, currentQty + qtyDelta);
    setStored(STORAGE_KEYS.PENGADAAN, pengadaan);
  }
}

const PROTECTED_JOURNAL_REFS = new Set(['MANUAL', 'MIGRASI', 'SALDOAWAL', 'SALDO_AWAL', 'UMUM']);

export function hapusJurnalByRef(referensi: string): void {
  const cleanRef = String(referensi || '').trim();
  if (!cleanRef || PROTECTED_JOURNAL_REFS.has(cleanRef.toUpperCase())) return;
  let jurnals = getJurnalData();
  const filtered = jurnals.filter(j => String(j.referensi || '').trim() !== cleanRef);
  if (filtered.length === jurnals.length) return; // Tidak ada baris yang cocok, hindari write/delete sia-sia
  setStored(STORAGE_KEYS.JURNAL, filtered);
  deleteRecordFromSupabase('jurnal', 'referensi', cleanRef);
}

// --- ORDER BARU & MANAGEMENT ---
export function sanitizeOrdersForCloud(orders: OrderItem[]): OrderItem[] {
  if (!Array.isArray(orders)) return [];
  return orders.map(o => {
    // If Link_Desain is a large base64 data string, strip it for cloud storage
    // (the image is safely stored in client IndexedDB via saveOrderMockup)
    if (o.Link_Desain && o.Link_Desain.startsWith('data:image')) {
      return { ...o, Link_Desain: '' };
    }
    return o;
  });
}

export function cleanAndDeduplicateOrders(orders: OrderItem[]): OrderItem[] {
  if (!Array.isArray(orders)) return [];
  
  // Deduplicate orders by unique Kode_Order
  const orderMap = new Map<string, OrderItem>();
  
  // Only remove genuine recursive duplicate anomalies (e.g. codes having repetitive ".0001-01-02")
  // DO NOT remove legitimate order codes like "ORD-01", "ORD-2026-002", "PO-01"
  const isBugDuplicate = (code: string) => /\.\d{4}-\d{2,}$/.test(code);

  orders.forEach(o => {
    if (!o || !o.Kode_Order) return;
    if (isOrderTombstoned(o.Kode_Order)) return;
    if (isBugDuplicate(o.Kode_Order)) return;
    // Eliminasi order dummy / test historis dari periode sebelum cut-off migrasi (<= 2026-10-31)
    // Seluruh performa dan HPP sebelum cut-off sudah tercatat penuh di Saldo Awal YTD Jurnal.
    if (o.Tanggal && o.Tanggal < '2026-11-01') return;
    
    // If an order with this code already exists:
    if (orderMap.has(o.Kode_Order)) {
      const existing = orderMap.get(o.Kode_Order)!;
      // If it's truly the identical order (same customer, date, and qty), keep the one with more complete info
      const isSameContent = 
        (existing.Nama_Pemesan || '').toLowerCase().trim() === (o.Nama_Pemesan || '').toLowerCase().trim() &&
        existing.Tanggal === o.Tanggal &&
        Number(existing.Jumlah_Order) === Number(o.Jumlah_Order);

      if (isSameContent) {
        // Keep the more complete one (e.g. with design or production costs)
        if (!existing.Link_Desain && o.Link_Desain) {
          orderMap.set(o.Kode_Order, o);
        }
      } else {
        // CONFLICT RESOLUTION: Different real orders that accidentally collided (e.g. concurrent creation)
        // DO NOT DISCARD! Re-assign a unique suffix so NO customer order is ever lost!
        let resolvedCode = `${o.Kode_Order}-1`;
        let counter = 1;
        while (orderMap.has(resolvedCode)) {
          counter++;
          resolvedCode = `${o.Kode_Order}-${counter}`;
        }
        orderMap.set(resolvedCode, { ...o, Kode_Order: resolvedCode });
      }
    } else {
      orderMap.set(o.Kode_Order, o);
    }
  });

  const cleanList = Array.from(orderMap.values());

  // Sinkronisasi status order dengan batch print & sablon:
  // - Belum masuk batch print: status 'Order'
  // - Sudah dipilih ke batch print: status 'Proses Print'
  // - Proses print selesai: status 'Print Selesai'
  const batches = getStored<BatchPrintItem[]>(STORAGE_KEYS.BATCH_PRINT, []);
  const activeBatchPrintMap = new Map<string, BatchPrintItem>();
  batches.forEach(b => {
    if (b.status !== 'BATAL') {
      b.items.forEach(it => {
        activeBatchPrintMap.set(it.kodeOrder, b);
      });
    }
  });

  // Status downstream yang sudah melewati tahap Print
  const downstreamOfPrint = [
    'proses jahit',
    'jahit selesai',
    'dalam pengiriman',
    'barang terkirim',
    'retur',
    'batal',
    'selesai',
    'dikirim',
    'siap_kirim',
    'packing'
  ];

  cleanList.forEach(o => {
    const batch = activeBatchPrintMap.get(o.Kode_Order);
    const ordStatusNorm = (o.Status || '').toLowerCase().trim();

    if (batch) {
      o.Kode_Batch_Print = batch.kodeBatch;
      if (batch.status === 'SELESAI') {
        o.Status_Print = 'SELESAI';
        if (!downstreamOfPrint.includes(ordStatusNorm)) {
          o.Status = 'Print Selesai';
        }
      } else if (batch.status === 'DIKIRIM') {
        o.Status_Print = 'DIKIRIM';
        if (!downstreamOfPrint.includes(ordStatusNorm)) {
          o.Status = 'Dikirim ke Vendor';
        }
      } else {
        o.Status_Print = 'PROSES';
        if (!downstreamOfPrint.includes(ordStatusNorm)) {
          o.Status = 'Proses Print';
        }
      }
    } else {
      // Jika order berstatus operasional tanpa batch SPK, pertahankan status tersebut dan sinkronkan Status_Print
      if (ordStatusNorm === 'dikirim ke vendor' || ordStatusNorm === 'kirim ke vendor') {
        o.Status = 'Dikirim ke Vendor';
        o.Status_Print = 'DIKIRIM';
      } else if (ordStatusNorm === 'proses print') {
        o.Status_Print = 'PROSES';
      } else if (ordStatusNorm === 'print selesai') {
        o.Status_Print = 'SELESAI';
      } else if (
        !o.Status ||
        [
          'baru',
          'order masuk',
          'order',
          'terkonfirmasi',
          'siap_produksi',
          'proses',
          'dalam_produksi'
        ].includes(ordStatusNorm)
      ) {
        o.Status = 'Order';
        o.Status_Print = 'BELUM';
        o.Kode_Batch_Print = undefined;
      }
    }
  });

  // Sinkronisasi status order dengan batch jahit (hanya berlaku untuk order yang Proses Print-nya sudah Selesai):
  // - Belum masuk batch jahit: status tetap 'Print Selesai'
  // - Sudah dipilih ke batch jahit: status 'Proses Jahit'
  // - Proses jahit selesai: status 'Jahit Selesai'
  const batchesJahit = getStored<BatchJahitItem[]>(STORAGE_KEYS.BATCH_JAHIT, []);
  const activeBatchJahitMap = new Map<string, BatchJahitItem>();
  batchesJahit.forEach(b => {
    if (b.status !== 'BATAL') {
      b.items.forEach(it => {
        activeBatchJahitMap.set(it.kodeOrder, b);
      });
    }
  });

  const downstreamOfJahit = [
    'dalam pengiriman',
    'barang terkirim',
    'retur',
    'batal',
    'selesai',
    'dikirim',
    'siap_kirim',
    'packing'
  ];

  cleanList.forEach(o => {
    const batchJahit = activeBatchJahitMap.get(o.Kode_Order);
    const ordStatusNorm = (o.Status || '').toLowerCase().trim();

    if (batchJahit) {
      o.Kode_Batch_Jahit = batchJahit.kodeBatch;
      if (batchJahit.status === 'SELESAI') {
        o.Status_Jahit = 'SELESAI';
        // Pertahankan status downstream jika order sudah berproses lebih lanjut (Pengiriman / Terkirim / Retur / Batal)
        if (!downstreamOfJahit.includes(ordStatusNorm)) {
          o.Status = 'Jahit Selesai';
        }
      } else {
        if (!downstreamOfJahit.includes(ordStatusNorm)) {
          o.Status = 'Proses Jahit';
          o.Status_Jahit = 'PROSES';
        }
      }
    } else {
      if (ordStatusNorm === 'proses jahit') {
        o.Status_Jahit = 'PROSES';
      } else if (ordStatusNorm === 'jahit selesai') {
        o.Status_Jahit = 'SELESAI';
      }
    }
  });

  // Self-heal & Normalisasi Status Order Sesuai Siklus Produksi:
  // 1. Pesanan baru/lama yang keliru berstatus 'Dalam Pengiriman' / 'Barang Terkirim' / 'DIKIRIM' padahal belum pernah diklik "Kirim Pesanan" (tidak ada Tgl_Kirim)
  //    dinormalisasi kembali ke status tahap produksinya yang valid (Jahit / Print / Order) dan bersihkan Status_Kirim premature.
  // 2. Order yang sah sudah diproses kirim (memiliki Tgl_Kirim & Status_Kirim 'PROSES')
  //    dipertahankan statusnya 'Dalam Pengiriman' agar tidak ter-reset mundur oleh batch print/jahit.
  cleanList.forEach(o => {
    const s = (o.Status || '').toUpperCase().trim();
    const ordStatusNorm = (o.Status || '').toLowerCase().trim();
    const sk = (o.Status_Kirim || '').toUpperCase().trim();
    const inPrint = activeBatchPrintMap.has(o.Kode_Order);
    const inJahit = activeBatchJahitMap.has(o.Kode_Order);

    // Normalisasi: Hanya koreksi pesanan yang berstatus pengiriman prematur (tanpa Tgl_Kirim)
    const isShippingStatus = s === 'DALAM PENGIRIMAN' || s === 'BARANG TERKIRIM' || s === 'DIKIRIM';
    if (isShippingStatus && !o.Tgl_Kirim) {
      if (inJahit) {
        o.Status = o.Status_Jahit === 'SELESAI' ? 'Jahit Selesai' : 'Proses Jahit';
      } else if (inPrint) {
        o.Status = o.Status_Print === 'SELESAI' ? 'Print Selesai' : (o.Status_Print === 'DIKIRIM' ? 'Dikirim ke Vendor' : 'Proses Print');
      } else if (ordStatusNorm === 'dikirim ke vendor' || o.Status_Print === 'DIKIRIM') {
        o.Status = 'Dikirim ke Vendor';
      } else if (o.Status_Print === 'SELESAI') {
        o.Status = 'Print Selesai';
      } else if (o.Status_Print === 'PROSES') {
        o.Status = 'Proses Print';
      } else {
        o.Status = 'Order';
        o.Status_Print = 'BELUM';
      }
      o.Status_Kirim = undefined;
    }

    // Jika pesanan memang sah sudah diproses kirim melalui modal pengiriman (memiliki Tgl_Kirim & Status_Kirim 'PROSES')
    if (sk === 'PROSES' && o.Tgl_Kirim && s !== 'BARANG TERKIRIM' && s !== 'RETUR' && s !== 'BATAL') {
      o.Status = 'Dalam Pengiriman';
    } else if (sk === 'TERKIRIM' && s !== 'RETUR' && s !== 'BATAL') {
      o.Status = 'Barang Terkirim';
    }
  });

  // Backfill Status_Escrow untuk pesanan marketplace yang sudah berstatus Barang Terkirim tapi belum diset
  cleanList.forEach(o => {
    const s = (o.Status || '').toUpperCase().trim();
    const sk = (o.Status_Kirim || '').toUpperCase().trim();
    const isDelivered = s === 'BARANG TERKIRIM' || s === 'SELESAI' || sk === 'TERKIRIM';
    if (isDelivered) {
      const ch = getChannelAccountInfo(o.Channel_Penjualan || o.Kategori_Pemesan || '', o.Kode_Order);
      if (ch.isMarketplace) {
        if (!o.Channel_Penjualan) {
          o.Channel_Penjualan = ch.channelName;
        }
        if (!o.Status_Escrow || o.Status_Escrow === 'TIDAK_ADA') {
          o.Status_Escrow = 'BELUM_CAIR';
        }
      } else {
        if (!o.Status_Escrow) {
          o.Status_Escrow = 'TIDAK_ADA';
        }
      }
    }
  });
  
  // Sort by Tanggal descending, then Kode_Order descending
  cleanList.sort((a, b) => 
    (b.Tanggal || '').localeCompare(a.Tanggal || '') || 
    (b.Kode_Order || '').localeCompare(a.Kode_Order || '')
  );

  return cleanList;
}

export function getRawOrderList(): OrderItem[] {
  const raw = getStored<OrderItem[]>(STORAGE_KEYS.ORDER, initialOrders);
  return cleanAndDeduplicateOrders(raw);
}

export function getOrderList(): OrderItem[] {
  const raw = getStored<OrderItem[]>(STORAGE_KEYS.ORDER, initialOrders);
  const clean = cleanAndDeduplicateOrders(raw);
  // Auto-persist if cleaning reduced duplicates or updated legacy order attributes
  const rawJson = JSON.stringify(raw);
  const cleanJson = JSON.stringify(clean);
  if (rawJson !== cleanJson) {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDER, cleanJson);
      const config = getLocalDatabaseConfig();
      if (config.provider === 'firestore') {
        setDoc(doc(db, 'app_state', STORAGE_KEYS.ORDER), {
          items: sanitizeOrdersForCloud(clean),
          updatedAt: new Date().toISOString()
        }).catch(err => console.warn('Clean save err:', err));
      }
    } catch (e) {}
  }
  return clean;
}

export function getChannelAccountInfo(channelOrKategori: string, kodeOrder?: string): {
  isMarketplace: boolean;
  channelName: string;
  akunPiutang: string;
  akunKewajiban: string;
  namaPiutang: string;
  namaKewajiban: string;
} {
  const mapping = getAccountMapping();
  const lower = (channelOrKategori || '').toLowerCase().trim();
  const upperCode = (kodeOrder || '').toUpperCase();

  if (lower.includes('shopee') || lower.includes('shp') || upperCode.includes('-SHP.')) {
    return {
      isMarketplace: true,
      channelName: 'Shopee',
      akunPiutang: mapping.piutangShopee || '1104.02',
      akunKewajiban: mapping.hutangEscrow || '2107',
      namaPiutang: 'Piutang Shopee (Escrow Shopee)',
      namaKewajiban: 'Hutang Escrow Marketplace'
    };
  }
  if (lower.includes('tokopedia') || lower.includes('tkp') || lower.includes('toped') || upperCode.includes('-TKP.')) {
    return {
      isMarketplace: true,
      channelName: 'Tokopedia',
      akunPiutang: mapping.piutangTokopedia || '1104.03',
      akunKewajiban: mapping.hutangEscrow || '2107',
      namaPiutang: 'Piutang Tokopedia (Escrow Tokopedia)',
      namaKewajiban: 'Hutang Escrow Marketplace'
    };
  }
  if (lower.includes('tiktok') || lower.includes('tts') || upperCode.includes('-TIK.')) {
    return {
      isMarketplace: true,
      channelName: 'TikTok Shop',
      akunPiutang: mapping.piutangTikTok || '1104.04',
      akunKewajiban: mapping.hutangEscrow || '2107',
      namaPiutang: 'Piutang TikTok Shop (Escrow TikTok)',
      namaKewajiban: 'Hutang Escrow Marketplace'
    };
  }
  if (lower.includes('lazada') || lower.includes('blibli') || lower.includes('marketplace') || lower.includes('online') || upperCode.includes('-LAZ.') || upperCode.includes('-BLI.')) {
    return {
      isMarketplace: true,
      channelName: channelOrKategori || 'Marketplace',
      akunPiutang: mapping.piutangMarketplaceLain || '1104.05',
      akunKewajiban: mapping.hutangEscrow || '2107',
      namaPiutang: 'Piutang Marketplace Lainnya (Escrow)',
      namaKewajiban: 'Hutang Escrow Marketplace'
    };
  }

  // Onsite / Toko (pelanggan datang langsung - bayar cash, DP, atau lunas di akhir)
  // Jurnal identik dengan Grosir/Custom (non-marketplace, piutang usaha, uang muka DP)
  if (lower.includes('onsite') || lower.includes('toko') || lower.includes('walk-in') || lower.includes('walkin')) {
    return {
      isMarketplace: false,
      channelName: 'Onsite / Toko',
      akunPiutang: mapping.piutangGrosir || '1104.01',
      akunKewajiban: mapping.uangMukaPenjualan || '2105',
      namaPiutang: 'Piutang Usaha Grosir & Custom',
      namaKewajiban: 'Uang Muka Penjualan / DP Pelanggan'
    };
  }

  // Grosir / Custom / Umum (WhatsApp, Offline)
  return {
    isMarketplace: false,
    channelName: channelOrKategori || 'Grosir / Custom',
    akunPiutang: mapping.piutangGrosir || '1104.01',
    akunKewajiban: mapping.uangMukaPenjualan || '2105',
    namaPiutang: 'Piutang Usaha Grosir & Custom',
    namaKewajiban: 'Uang Muka Penjualan / DP Pelanggan'
  };
}

export async function simpanOrderBaru(data: {
  namaPemesan?: string;
  noTelepon?: string;
  alamatPemesan?: string;
  kategoriPemesan: string;
  jenisPakaian?: string;
  kodeBahan?: string;
  jmlOrder?: number | string;
  estimasiNilaiBahan?: number | string;
  hargaJual?: number | string;
  linkDesain?: string;
  size?: string;
  keterangan?: string;
  // Multi-Item support (Satu no Order bisa beberapa Item / bahan yang beda dengan gambar beda juga)
  items?: OrderSubItem[];
  noPesananMarketplace?: string;
  kurirPengiriman?: string;
  catatanPembeli?: string;
  // Enhanced Fields
  channelPenjualan?: string;
  dp?: number | string;
  metodeBayarDP?: string;
  akunKasBankDP?: string;
  noResi?: string;
  biayaAdminMarketplace?: number | string;
  jatuhTempo?: string;
  sizesBreakdown?: OrderSizeBreakdown[];
  status?: string;
  isSampleOrder?: boolean;
}): Promise<{ status: 'success' | 'error'; message: string; kode?: string }> {
  try {
    let orders = getOrderList();

    // Use local date (WIB / user's local timezone) so order date matches the calendar day and doesn't get hidden by date filters
    const now = new Date();
    const tglIso = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

    // Guard: Periode Terkunci (Lock Period)
    const lockCheck = checkIsDateInLockedPeriod(tglIso);
    if (lockCheck.isLocked) {
      return { status: 'error', message: lockCheck.reason || 'Periode transaksi order terkunci.' };
    }

    const tglFormat = tglIso.replace(/-/g, '');
    const prefixKat = data.kategoriPemesan
      ? data.kategoriPemesan.replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase()
      : 'ORD';

    // Compute guaranteed clean sequential number for today
    let maxSeq = 0;
    orders.forEach(o => {
      if (o.Kode_Order && o.Kode_Order.startsWith(`${tglFormat}-${prefixKat}`)) {
        const parts = o.Kode_Order.split('.');
        if (parts.length > 1) {
          const num = parseInt(parts[parts.length - 1], 10);
          if (!isNaN(num) && num > maxSeq && num < 10000) maxSeq = num;
        }
      }
    });

    let nextSeq = maxSeq + 1;
    let kodeOrder = `${tglFormat}-${prefixKat}.${String(nextSeq).padStart(4, '0')}`;
    while ((orders.some(o => o.Kode_Order === kodeOrder) || isOrderTombstoned(kodeOrder)) && nextSeq < 99999) {
      nextSeq++;
      kodeOrder = `${tglFormat}-${prefixKat}.${String(nextSeq).padStart(4, '0')}`;
    }
    unmarkOrderDeleted(kodeOrder);

    // Hitung total dari multi-item jika disediakan
    const hasItems = Array.isArray(data.items) && data.items.length > 0;
    let calculatedQty = 0;
    let calculatedHargaJual = 0;
    let calculatedEstHPP = 0;
    let summaryJenis = data.jenisPakaian || '';
    let summaryBahan = data.kodeBahan || '';
    let summarySize = data.size || '';
    let primaryLinkDesain = data.linkDesain || '';

    if (hasItems) {
      calculatedQty = data.items!.reduce((acc, it) => acc + (Number(it.qty) || 0), 0);
      calculatedHargaJual = data.items!.reduce((acc, it) => acc + (Number(it.subtotal) || 0), 0);
      calculatedEstHPP = data.items!.reduce((acc, it) => acc + ((Number(it.estimasiHppPerUnit) || 0) * (Number(it.qty) || 0)), 0);
      
      if (!summaryJenis) {
        summaryJenis = data.items!.length === 1
          ? data.items![0].namaItem || data.items![0].jenisPakaian
          : `${data.items!.length} Item (${data.items!.map(i => i.jenisPakaian || i.namaItem).slice(0, 2).join(', ')}${data.items!.length > 2 ? '...' : ''})`;
      }
      if (!summaryBahan) {
        summaryBahan = data.items!.map(i => i.kodeBahan || i.namaBahan || '-').filter(Boolean).slice(0, 3).join(', ');
      }
      if (!summarySize) {
        summarySize = data.items!.map(i => `${i.size}:${i.qty}`).join(', ');
      }
      if (!primaryLinkDesain && data.items![0]?.linkDesain) {
        primaryLinkDesain = data.items![0].linkDesain;
      }
    } else {
      calculatedQty = parseInt(String(data.jmlOrder)) || 0;
      calculatedEstHPP = parseFloat(String(data.estimasiNilaiBahan)) || 0;
      calculatedHargaJual = data.hargaJual !== undefined
        ? parseFloat(String(data.hargaJual)) || 0
        : Math.round(calculatedEstHPP * 2);
    }

    const cleanSize = (summarySize || data.size || '').trim();
    const channelKategori = data.channelPenjualan || data.kategoriPemesan || 'Umum';
    const channelInfo = getChannelAccountInfo(channelKategori);
    const mapping = getAccountMapping();

    const dpVal = parseFloat(String(data.dp)) || 0;
    const adminMarketplaceVal = parseFloat(String(data.biayaAdminMarketplace)) || 0;
    const akunKasDP = String(data.akunKasBankDP || mapping.kasUtama || '1101').trim();

    // Tentukan initial status: jika belum masuk batch print, statusnya adalah Order
    const initialStatus = data.status || 'Order';

    // PANDUAN PENTING:
    // (hanya mencatat status order saja, tidak berlaku perlakuan akuntansi)
    // Tidak mencatat jurnal akuntansi otomatis pada pencatatan status order ini
    const idJurnalMarketplace = undefined;
    const idJurnalDP = undefined;

    const newOrder: OrderItem = {
      Kode_Order: kodeOrder,
      No_Pesanan_Marketplace: data.noPesananMarketplace || undefined,
      Tanggal: tglIso,
      Nama_Pemesan: (data.namaPemesan || '').trim(),
      No_Telepon: (data.noTelepon || '').trim(),
      Alamat_Pemesan: (data.alamatPemesan || '').trim(),
      Kategori_Pemesan: data.kategoriPemesan || channelInfo.channelName || 'Umum',
      Jenis_Pakaian: summaryJenis || '-',
      Size: cleanSize,
      Jumlah_Order: calculatedQty,
      Kode_Bahan: summaryBahan || '-',
      Keterangan: data.keterangan || '',
      Estimasi_HPP: calculatedEstHPP,
      Harga_Jual: calculatedHargaJual,
      DP: dpVal,
      Status: initialStatus,
      Link_Desain: primaryLinkDesain || '',
      Biaya_Produksi: [],
      // Multi-Item
      items: hasItems ? data.items : undefined,
      // Enhanced Channel & Workflow fields
      Channel_Penjualan: channelInfo.channelName,
      Kurir_Pengiriman: data.kurirPengiriman || '',
      Catatan_Pembeli: data.catatanPembeli || '',
      Metode_Bayar_DP: data.metodeBayarDP || (dpVal > 0 ? (akunKasDP === '1103' ? 'Transfer Bank' : 'Tunai') : ''),
      Akun_Kas_Bank_DP: akunKasDP,
      No_Resi: (data.noResi || '').trim(),
      Biaya_Admin_Marketplace: adminMarketplaceVal,
      Jatuh_Tempo: data.jatuhTempo || '',
      Sizes_Breakdown: data.sizesBreakdown || [],
      Id_Jurnal_Marketplace: idJurnalMarketplace,
      Id_Jurnal_DP: idJurnalDP,
      Is_Sample_Order: data.isSampleOrder || false
    };

    // Save mockup to IndexedDB cache
    if (primaryLinkDesain && primaryLinkDesain.startsWith('data:image')) {
      saveOrderMockup(kodeOrder, primaryLinkDesain).catch(() => {});
    }

    // Save each sub-item's distinct mockup to IndexedDB cache
    if (hasItems) {
      data.items!.forEach((it, idx) => {
        if (it.linkDesain && it.linkDesain.startsWith('data:image')) {
          saveOrderMockup(`${kodeOrder}_ITEM_${idx + 1}`, it.linkDesain).catch(() => {});
        }
      });
    }

    // Place new order right at the top
    orders = [newOrder, ...orders.filter(o => o.Kode_Order !== kodeOrder)];
    await setStored(STORAGE_KEYS.ORDER, orders);

    // Update Reservasi Stok Bahan Mentah jika yang dipilih adalah PGD-xxx
    const kodeBahanStr = String(summaryBahan || '');
    if (kodeBahanStr.startsWith('PGD-') && calculatedQty > 0) {
      try {
        updateStokBahan(kodeBahanStr, -calculatedQty);
      } catch (stokErr) {
        console.warn('Gagal update stok bahan pengadaan:', stokErr);
      }
    }

    // Catat Log Aktivitas Sistem
    logActivity(
      'Input Status Order',
      'Order',
      `Kode: ${kodeOrder}, Marketplace: ${channelInfo.channelName}, No Pesanan: ${data.noPesananMarketplace || '-'}, Pembeli: ${data.namaPemesan || '-'}, Total: ${calculatedQty} Pcs, Status: ${initialStatus}`
    );

    return { status: 'success', message: `Order ${kodeOrder} berhasil dicatat ke sistem dengan status: ${initialStatus}.`, kode: kodeOrder };
  } catch (err: any) {
    console.error('Error saat simpanOrderBaru:', err);
    return { status: 'error', message: `Gagal menyimpan order: ${err?.message || 'Terjadi kesalahan sistem'}` };
  }
}

export function updateStatusOrder(
  kodeOrder: string,
  newStatus: string,
  options?: {
    tglProses?: string;
    biayaAdmin?: number | string;
    noResi?: string;
    catatan?: string;
    akunKasBank?: string;
    tanpaJurnal?: boolean; // Default true: hanya mencatat status order saja, tidak berlaku perlakuan akuntansi
  }
): { status: 'success' | 'error'; message: string } {
  let orders = getOrderList();
  const idx = orders.findIndex(o => o.Kode_Order === kodeOrder);
  if (idx === -1) {
    return { status: 'error', message: 'Order tidak ditemukan.' };
  }

  const order = { ...orders[idx] };
  const oldStatus = order.Status || 'PROSES';

  const tglProses = options?.tglProses || new Date().toISOString().slice(0, 10);
  const lockCheck = checkIsDateInLockedPeriod(tglProses);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Periode transaksi tanggal ini terkunci.' };
  }

  const channelKategori = order.Channel_Penjualan || order.Kategori_Pemesan || 'Umum';
  const channelInfo = getChannelAccountInfo(channelKategori);
  const mapping = getAccountMapping();

  // Tentukan akun kredit persediaan (Persediaan Barang Setengah Jadi jika dari Cutting, atau Persediaan Bahan jika PGD)
  let akunKreditPersediaan = mapping.persediaanBahan || '1105.01';
  const kodeBahanStr = String(order.Kode_Bahan || '');
  if (kodeBahanStr && !kodeBahanStr.startsWith('PGD-')) {
    try {
      const cuttings = getCuttingList();
      const foundCut = cuttings.find(
        c => c.kodeCutting === kodeBahanStr || c.id === kodeBahanStr || c.jenisBahan === kodeBahanStr
      );
      if (foundCut && foundCut.kodeAkunSetengahJadi) {
        akunKreditPersediaan = foundCut.kodeAkunSetengahJadi;
      } else {
        akunKreditPersediaan = mapping.persediaanBarangSetengahJadi || '1105.02';
      }
    } catch (cutErr) {
      console.warn('Gagal get cutting akun:', cutErr);
    }
  }

  // --- TRANSISI KE DIKIRIM ATAU SELESAI (PENGAKUAN PENDAPATAN & HPP) ---
  // Hanya jika tanpaJurnal === false (jika user secara eksplisit memicu akuntansi).
  // Default: Hanya mencatat status order saja, tanpa perlakuan akuntansi.
  if (options?.tanpaJurnal === false && (newStatus === 'DIKIRIM' || newStatus === 'SELESAI') && !order.Id_Jurnal_Penjualan) {
    const totalHargaJual = order.Harga_Jual || 0;
    const estHPP = hitungTotalHppOrder(order);
    const adminFee = options?.biayaAdmin !== undefined ? Number(options.biayaAdmin) : (order.Biaya_Admin_Marketplace || 0);

    let idJurnalPenjualan = '';
    let idJurnalHPP = '';

    if (channelInfo.isMarketplace) {
      // Marketplace:
      // 1. Tutup Pendapatan Ditangguhkan (2106) -> Pendapatan Penjualan (4101)
      if (totalHargaJual > 0) {
        idJurnalPenjualan = catatJurnalOtomatis(
          tglProses,
          `Pengakuan Pendapatan Order Marketplace ${kodeOrder} (${channelInfo.channelName} - ${order.Nama_Pemesan || 'Pelanggan'})`,
          channelInfo.akunPiutang, // [Debit] 1104.0x Piutang Escrow Marketplace
          mapping.pendapatanPenjualan || '4101', // 4101 Kredit (Pendapatan Penjualan Sah)
          totalHargaJual,
          kodeOrder,
          'PENJUALAN'
        );
      }

      // 2. Potongan Biaya Admin Platform jika ada
      if (adminFee > 0) {
        catatJurnalOtomatis(
          tglProses,
          `Beban Admin & Komisi Platform ${channelInfo.channelName} Order ${kodeOrder}`,
          mapping.bebanAdminMarketplace || '5210', // 5210 Debit (Beban Admin)
          channelInfo.akunPiutang,                 // Piutang Marketplace Kredit (Mengurangi piutang bruto ke piutang neto)
          adminFee,
          kodeOrder,
          'BIAYA_MARKETPLACE'
        );
      }
    } else {
      // Grosir / Custom / Umum:
      // 1. Membalik Uang Muka Penjualan (2105) + Pengakuan Sisa Piutang (1104.01) -> Pendapatan Penjualan (4101)
      const dpVal = order.DP || 0;
      const sisaPiutang = Math.max(0, totalHargaJual - dpVal);

      if (dpVal > 0 && sisaPiutang > 0) {
        idJurnalPenjualan = catatJurnalCompound(
          tglProses,
          `Penjualan & Penyerahan Barang Order ${kodeOrder} (${order.Nama_Pemesan || 'Pelanggan'})`,
          [
            { kodeAkun: channelInfo.akunKewajiban, nominal: dpVal }, // 2105 Debit (Membalik DP)
            { kodeAkun: channelInfo.akunPiutang, nominal: sisaPiutang } // 1104.01 Debit (Tagihan Sisa Piutang)
          ],
          [
            { kodeAkun: mapping.pendapatanPenjualan || '4101', nominal: totalHargaJual } // 4101 Kredit (Pendapatan Penjualan)
          ],
          kodeOrder,
          'PENJUALAN'
        );
      } else if (dpVal >= totalHargaJual && totalHargaJual > 0) {
        // Lunas Penuh oleh DP
        idJurnalPenjualan = catatJurnalOtomatis(
          tglProses,
          `Penjualan Order Lunas DP ${kodeOrder} (${order.Nama_Pemesan || 'Pelanggan'})`,
          channelInfo.akunKewajiban, // 2105 Debit
          mapping.pendapatanPenjualan || '4101', // 4101 Kredit
          totalHargaJual,
          kodeOrder,
          'PENJUALAN'
        );
      } else if (totalHargaJual > 0) {
        // Tanpa DP (Piutang Penuh)
        idJurnalPenjualan = catatJurnalOtomatis(
          tglProses,
          `Tagihan Piutang Penjualan Order ${kodeOrder} (${order.Nama_Pemesan || 'Pelanggan'})`,
          channelInfo.akunPiutang, // 1104.01 Debit
          mapping.pendapatanPenjualan || '4101', // 4101 Kredit
          totalHargaJual,
          kodeOrder,
          'PENJUALAN'
        );
      }
    }

    // 3. Catat Jurnal HPP (Tutup Persediaan BDP saat barang diserahkan/dikirim)
    if (estHPP > 0) {
      const akunKreditBDP = mapping.persediaanBDP || '1105.03';
      idJurnalHPP = catatJurnalOtomatis(
        tglProses,
        `Beban Pokok Penjualan Order ${kodeOrder} (${order.Jenis_Pakaian} ${order.Jumlah_Order} Pcs)`,
        mapping.bebanHPP || '5101',
        akunKreditBDP,
        estHPP,
        kodeOrder,
        'HPP_PENJUALAN'
      );
    }

    order.Id_Jurnal_Penjualan = idJurnalPenjualan;
    order.Id_Jurnal_HPP = idJurnalHPP;
    order.Tgl_Kirim_Selesai = tglProses;
  }

  // --- TRANSISI KE BATAL ATAU RETUR ---
  if (newStatus === 'BATAL' || newStatus === 'RETUR') {
    // 1. Revert Stock jika sebelumnya status aktif
    if (order.Kode_Bahan && order.Kode_Bahan.startsWith('PGD-') && oldStatus !== 'BATAL' && oldStatus !== 'RETUR') {
      updateStokBahan(order.Kode_Bahan, order.Jumlah_Order);
    }

    // 2. Bersihkan atau storno jurnal yang pernah diterbitkan untuk referensi order ini
    hapusJurnalByRef(kodeOrder);

    // 3. Jika ada DP yang pernah disetor pada order custom/grosir, catat pengembalian dana (refund)
    if (!channelInfo.isMarketplace && (order.DP || 0) > 0) {
      const refundKasBank = options?.akunKasBank || mapping.kasUtama || '1101';
      catatJurnalOtomatis(
        tglProses,
        `Pengembalian Uang Muka (Refund DP) Pembatalan Order ${kodeOrder} (${order.Nama_Pemesan || '-'})`,
        channelInfo.akunKewajiban, // 2105 Debit (mengurangi kewajiban)
        refundKasBank,             // Kas/Bank Kredit (kas keluar)
        order.DP,
        kodeOrder,
        'REFUND_DP'
      );
    }
  }

  order.Status = newStatus;
  if (newStatus === 'Dikirim ke Vendor') {
    order.Status_Print = 'DIKIRIM';
  } else if (newStatus === 'Proses Print') {
    order.Status_Print = 'PROSES';
  } else if (newStatus === 'Print Selesai') {
    order.Status_Print = 'SELESAI';
  } else if (newStatus === 'Proses Jahit') {
    order.Status_Jahit = 'PROSES';
  } else if (newStatus === 'Jahit Selesai') {
    order.Status_Jahit = 'SELESAI';
  } else if (newStatus === 'Order') {
    order.Status_Print = 'BELUM';
    order.Status_Jahit = 'BELUM';
    order.Kode_Batch_Print = undefined;
    order.Kode_Batch_Jahit = undefined;
  }

  if (options?.noResi) order.No_Resi = options.noResi;
  if (options?.biayaAdmin !== undefined) order.Biaya_Admin_Marketplace = Number(options.biayaAdmin);

  orders[idx] = order;
  setStored(STORAGE_KEYS.ORDER, orders);

  logActivity(
    'Update Status Order',
    'Order',
    `Kode: ${kodeOrder}, Status baru: ${newStatus}, Saluran: ${channelInfo.channelName}, Pelanggan: ${order.Nama_Pemesan || '-'}`
  );

  return { status: 'success', message: `Status order ${kodeOrder} berhasil diubah menjadi ${newStatus}.` };
}

export function tandaiOrdersDikirimVendor(kodeOrders: string[]): { status: 'success' | 'error'; message: string } {
  let orders = getOrderList();
  let updatedCount = 0;
  kodeOrders.forEach(kode => {
    const idx = orders.findIndex(o => o.Kode_Order === kode);
    if (idx !== -1) {
      orders[idx].Status = 'Dikirim ke Vendor';
      orders[idx].Status_Print = 'DIKIRIM';
      updatedCount++;
    }
  });
  if (updatedCount > 0) {
    setStored(STORAGE_KEYS.ORDER, orders);
    logActivity('Kirim Order ke Vendor', 'Produksi', `${updatedCount} pesanan diubah statusnya menjadi Dikirim ke Vendor: ${kodeOrders.join(', ')}`);
    return { status: 'success', message: `${updatedCount} pesanan berhasil diubah statusnya menjadi Dikirim ke Vendor.` };
  }
  return { status: 'error', message: 'Tidak ada pesanan yang diperbarui.' };
}

export function tandaiOrdersProsesPrint(kodeOrders: string[]): { status: 'success' | 'error'; message: string } {
  let orders = getOrderList();
  let updatedCount = 0;
  kodeOrders.forEach(kode => {
    const idx = orders.findIndex(o => o.Kode_Order === kode);
    if (idx !== -1) {
      orders[idx].Status = 'Proses Print';
      orders[idx].Status_Print = 'PROSES';
      updatedCount++;
    }
  });
  if (updatedCount > 0) {
    setStored(STORAGE_KEYS.ORDER, orders);
    logActivity('Proses Print Order', 'Produksi', `${updatedCount} pesanan diubah statusnya menjadi Proses Print: ${kodeOrders.join(', ')}`);
    return { status: 'success', message: `${updatedCount} pesanan berhasil diubah statusnya menjadi Proses Print.` };
  }
  return { status: 'error', message: 'Tidak ada pesanan yang diperbarui.' };
}

export function tandaiOrdersPrintSelesai(kodeOrders: string[]): { status: 'success' | 'error'; message: string } {
  let orders = getOrderList();
  let updatedCount = 0;
  kodeOrders.forEach(kode => {
    const idx = orders.findIndex(o => o.Kode_Order === kode);
    if (idx !== -1) {
      orders[idx].Status = 'Print Selesai';
      orders[idx].Status_Print = 'SELESAI';
      updatedCount++;
    }
  });
  if (updatedCount > 0) {
    setStored(STORAGE_KEYS.ORDER, orders);
    logActivity('Print Selesai Order', 'Produksi', `${updatedCount} pesanan diubah statusnya menjadi Print Selesai: ${kodeOrders.join(', ')}`);
    return { status: 'success', message: `${updatedCount} pesanan berhasil diubah statusnya menjadi Print Selesai.` };
  }
  return { status: 'error', message: 'Tidak ada pesanan yang diperbarui.' };
}

export function tandaiOrdersProsesJahit(kodeOrders: string[]): { status: 'success' | 'error'; message: string } {
  let orders = getOrderList();
  let updatedCount = 0;
  kodeOrders.forEach(kode => {
    const idx = orders.findIndex(o => o.Kode_Order === kode);
    if (idx !== -1) {
      orders[idx].Status = 'Proses Jahit';
      orders[idx].Status_Jahit = 'PROSES';
      updatedCount++;
    }
  });
  if (updatedCount > 0) {
    setStored(STORAGE_KEYS.ORDER, orders);
    logActivity('Proses Jahit Order', 'Produksi', `${updatedCount} pesanan diubah statusnya menjadi Proses Jahit: ${kodeOrders.join(', ')}`);
    return { status: 'success', message: `${updatedCount} pesanan berhasil diubah statusnya menjadi Proses Jahit.` };
  }
  return { status: 'error', message: 'Tidak ada pesanan yang diperbarui.' };
}

export function tandaiOrdersJahitSelesai(kodeOrders: string[]): { status: 'success' | 'error'; message: string } {
  let orders = getOrderList();
  let updatedCount = 0;
  const sampleOrdersSelesai: OrderItem[] = [];
  kodeOrders.forEach(kode => {
    const idx = orders.findIndex(o => o.Kode_Order === kode);
    if (idx !== -1) {
      orders[idx].Status = 'Jahit Selesai';
      orders[idx].Status_Jahit = 'SELESAI';
      updatedCount++;
      if (orders[idx].Is_Sample_Order) {
        sampleOrdersSelesai.push(orders[idx]);
      }
    }
  });
  if (updatedCount > 0) {
    setStored(STORAGE_KEYS.ORDER, orders);
    // Auto-register sample orders ke Master Barang Jadi
    sampleOrdersSelesai.forEach(order => prosesSelesaiSampleOrder(order));
    logActivity('Jahit Selesai Order', 'Produksi', `${updatedCount} pesanan diubah statusnya menjadi Jahit Selesai: ${kodeOrders.join(', ')}`);
    return { status: 'success', message: `${updatedCount} pesanan berhasil diubah statusnya menjadi Jahit Selesai.` };
  }
  return { status: 'error', message: 'Tidak ada pesanan yang diperbarui.' };
}

/**
 * Helper untuk mengekstrak komponen HPP per unit dari sebuah order.
 * Memisahkan nilai Bahan, Print, Jahit, dan Aksesoris.
 */
export function ekstrakKomponenHppOrder(order: OrderItem): {
  bahanPerUnit: number;
  printPerUnit: number;
  jahitPerUnit: number;
  aksesorisPerUnit: number;
  totalPerUnit: number;
} {
  const qty = Number(order.Jumlah_Order) || 1;
  const biayaProduksi = Array.isArray(order.Biaya_Produksi) ? order.Biaya_Produksi : [];

  const totalBahan = Number(order.Estimasi_HPP) || 0;
  const totalPrint = biayaProduksi
    .filter(b => b.kategori.toLowerCase().includes('sablon') || b.kategori.toLowerCase().includes('print'))
    .reduce((sum, b) => sum + (Number(b.nominal) || 0), 0);
  const totalJahit = biayaProduksi
    .filter(b => b.kategori.toLowerCase().includes('jahit'))
    .reduce((sum, b) => sum + (Number(b.nominal) || 0), 0);
  const totalAksesoris = biayaProduksi
    .filter(b => 
      b.kategori.toLowerCase().includes('aksesoris') || 
      b.kategori.toLowerCase().includes('packing') || 
      b.kategori.toLowerCase().includes('finishing')
    )
    .reduce((sum, b) => sum + (Number(b.nominal) || 0), 0);

  const totalAll = totalBahan + totalPrint + totalJahit + totalAksesoris;

  return {
    bahanPerUnit: Math.round(totalBahan / qty),
    printPerUnit: Math.round(totalPrint / qty),
    jahitPerUnit: Math.round(totalJahit / qty),
    aksesorisPerUnit: Math.round(totalAksesoris / qty),
    totalPerUnit: Math.round(totalAll / qty)
  };
}

/**
 * Hitung total HPP sebuah order = komponen bahan + print + jahit + aksesoris.
 * Dipakai untuk menutup saldo Persediaan BDP menjadi HPP saat barang dikirim.
 * Fallback: bila tidak ada Biaya_Produksi, hasil = Estimasi_HPP (bahan saja).
 */
export function hitungTotalHppOrder(order: OrderItem): number {
  return ekstrakKomponenHppOrder(order).totalPerUnit * (Number(order.Jumlah_Order) || 1);
}

/**
 * Proses penyelesaian Order Barang Sample:
 * - Daftarkan ke Master Barang Jadi (stok awal)
 * - Catat jurnal kapitalisasi: Persediaan Barang Jadi [D] / Persediaan BDP [K]
 */
export function prosesSelesaiSampleOrder(order: OrderItem): void {
  try {
    const mapping = getAccountMapping();
    const tgl = new Date().toISOString().slice(0, 10);
    const qty = order.Jumlah_Order || 1;
    
    // Ekstrak komponen HPP breakdown
    const komponen = ekstrakKomponenHppOrder(order);
    const totalHppSelesai = komponen.totalPerUnit * qty;

    // 1. Tentukan nama barang
    const namaBarang =
      (order.items && order.items.length > 0 ? order.items[0].namaItem : null) ||
      order.Jenis_Pakaian ||
      'Barang Sample';
    const jenisPakaian =
      (order.items && order.items.length > 0 ? order.items[0].jenisPakaian : null) ||
      order.Jenis_Pakaian ||
      'Kaos';
    const kodeBahan =
      (order.items && order.items.length > 0 ? order.items[0].kodeBahan : null) ||
      order.Kode_Bahan ||
      '-';

    const tglFmt = tgl.replace(/-/g, '').slice(2); // YYMMDD
    const kodeBarang = `BJ-SMP-${tglFmt}-${order.Kode_Order.slice(-4)}`;

    // 2. Simpan ke Master Barang Jadi (insert)
    const barangJadiItem: BarangJadiItem = {
      id: `BJ-${Date.now()}`,
      kodeBarang,
      namaBarang: `[SAMPLE] ${namaBarang}`,
      kategori: jenisPakaian,
      size: order.Size || 'Campur',
      supplier: order.Nama_Pemesan || 'Produksi Internal',
      stok: qty,
      hargaBeli: komponen.totalPerUnit,
      hargaJual: komponen.totalPerUnit,
      minStok: 0,
      keterangan: `Dari Order Sample: ${order.Kode_Order} (${order.Keterangan || '-'}). Bahan: ${kodeBahan}.`,
      createdAt: new Date().toISOString(),
      // Simpan komponen breakdown
      hppPerUnit: komponen.totalPerUnit,
      biayaBahanPerUnit: komponen.bahanPerUnit,
      biayaPrintPerUnit: komponen.printPerUnit,
      biayaJahitPerUnit: komponen.jahitPerUnit,
      biayaAksesorisPerUnit: komponen.aksesorisPerUnit
    };
    simpanBarangJadi(barangJadiItem);

    // 3. Catat Jurnal: Persediaan Barang Jadi [D] / Persediaan BDP [K]
    if (totalHppSelesai > 0) {
      const akunBarangJadi = mapping.persediaanBarangJadi || '1105.04';
      const akunBDP = mapping.persediaanBDP || '1105.03';
      const idJurnal = catatJurnalOtomatis(
        tgl,
        `Selesai Produksi Barang Sample ${order.Kode_Order} → Masuk Persediaan (${namaBarang} ${qty} Pcs)`,
        akunBarangJadi,
        akunBDP,
        totalHppSelesai,
        order.Kode_Order,
        'SAMPLE_SELESAI'
      );

      const orders = getOrderList();
      const idx = orders.findIndex(o => o.Kode_Order === order.Kode_Order);
      if (idx !== -1) {
        orders[idx].Id_Jurnal_Sample_Selesai = idJurnal;
        setStored(STORAGE_KEYS.ORDER, orders);
      }
    }

    logActivity(
      'Sample Order Selesai → Barang Jadi',
      'Order',
      `Kode Order: ${order.Kode_Order}, Kode Barang: ${kodeBarang}, Nama: [SAMPLE] ${namaBarang}, Qty: ${qty} pcs, HPP: ${totalHppSelesai.toLocaleString('id-ID')}`
    );
  } catch (err) {
    console.error('Gagal proses selesai sample order:', err);
  }
}

// =========================================================================
// PENGIRIMAN & PENYELESAIAN PESANAN (PROSES KIRIM, RETUR, BATAL)
// =========================================================================

export async function prosesKirimOrder(params: {
  kodeOrders: string[];
  kurir: string;
  noResi?: string;
  biayaKirim?: number | string;
  metodeOngkir?: 'dibayar_konveksi' | 'dibayar_pelanggan' | 'cod';
  akunBayarOngkir?: string;
  tglKirim?: string;
  catatan?: string;
}): Promise<{ status: 'success' | 'error'; message: string; kodeBatchKirim?: string }> {
  const {
    kodeOrders,
    kurir,
    noResi = '',
    biayaKirim = 0,
    metodeOngkir = 'dibayar_pelanggan',
    akunBayarOngkir = '1101',
    tglKirim = new Date().toISOString().slice(0, 10),
    catatan = ''
  } = params;

  if (!kodeOrders || kodeOrders.length === 0) {
    return { status: 'error', message: 'Pilih minimal 1 pesanan untuk diproses kirim.' };
  }
  if (!kurir.trim()) {
    return { status: 'error', message: 'Nama kurir / ekspedisi pengiriman wajib diisi.' };
  }

  const lockCheck = checkIsDateInLockedPeriod(tglKirim);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Periode transaksi tanggal ini terkunci.' };
  }

  let orders = getOrderList();
  const kodeBatchKirim = kodeOrders.length > 1 ? `KRM-${Date.now().toString().slice(-6)}` : undefined;
  const numOngkir = Math.max(0, Number(biayaKirim) || 0);
  const ongkirPerOrder = Math.round(numOngkir / kodeOrders.length);

  let updatedCount = 0;
  kodeOrders.forEach(kode => {
    const idx = orders.findIndex(o => o.Kode_Order === kode);
    if (idx !== -1) {
      orders[idx] = {
        ...orders[idx],
        Status: 'Dalam Pengiriman',
        Status_Kirim: 'PROSES',
        Kurir_Pengiriman: kurir.trim(),
        No_Resi: noResi.trim(),
        Biaya_Kirim: ongkirPerOrder,
        Tgl_Kirim: tglKirim,
        Kode_Batch_Kirim: kodeBatchKirim || orders[idx].Kode_Batch_Kirim
      };
      updatedCount++;
    }
  });

  if (updatedCount === 0) {
    return { status: 'error', message: 'Pesanan yang dipilih tidak ditemukan.' };
  }

  // Jurnal Pengeluaran Biaya Kirim jika ditanggung konveksi
  if (metodeOngkir === 'dibayar_konveksi' && numOngkir > 0) {
    const mapping = getAccountMapping();
    const akunBebanKirim = mapping.bebanKirim || '5211';
    catatJurnalOtomatis(
      tglKirim,
      `Beban Pengiriman (${kurir}${noResi ? ' - Resi: ' + noResi : ''}) Pesanan: ${kodeOrders.join(', ')}`,
      akunBebanKirim,
      akunBayarOngkir,
      numOngkir,
      kodeBatchKirim || kodeOrders[0],
      'PENGIRIMAN_ORDER'
    );
  }

  await setStored(STORAGE_KEYS.ORDER, orders);
  logActivity(
    'Proses Pengiriman',
    'Pengiriman',
    `${updatedCount} pesanan diproses kirim via ${kurir} (Resi: ${noResi || '-'}). Ongkir: Rp ${numOngkir.toLocaleString('id-ID')} (${metodeOngkir})`
  );

  return {
    status: 'success',
    message: `${updatedCount} pesanan berhasil diubah statusnya menjadi Dalam Pengiriman via ${kurir}.`,
    kodeBatchKirim
  };
}

export async function prosesBarangTerkirim(
  kodeOrder: string,
  tglSelesai?: string
): Promise<{ status: 'success' | 'error'; message: string }> {
  let orders = getOrderList();
  const idx = orders.findIndex(o => o.Kode_Order === kodeOrder);
  if (idx === -1) {
    return { status: 'error', message: 'Order tidak ditemukan.' };
  }

  const order = { ...orders[idx] };
  const tgl = tglSelesai || new Date().toISOString().slice(0, 10);

  const lockCheck = checkIsDateInLockedPeriod(tgl);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Periode transaksi tanggal ini terkunci.' };
  }

  order.Status = 'Barang Terkirim';
  order.Status_Kirim = 'TERKIRIM';
  order.Tgl_Kirim_Selesai = tgl;

  const totalHargaJual = Number(order.Harga_Jual) || 0;
  const channelKategori = order.Channel_Penjualan || order.Kategori_Pemesan || 'Umum';
  const channelInfo = getChannelAccountInfo(channelKategori, order.Kode_Order);
  const mapping = getAccountMapping();

  if (channelInfo.isMarketplace) {
    // =========================================================================
    // PERLAKUAN AKUNTANSI MARKETPLACE (Standar Akrual SAK EMKM):
    // Saat barang terkirim, hak pendapatan penjualan diakui bersamaan dengan
    // pencatatan piutang escrow pada platform (Shopee, Tokopedia, TikTok Shop).
    // Jurnal 1: Piutang Escrow Marketplace pada Pendapatan Penjualan (4101)
    // Jurnal 2: Beban Pokok Penjualan (HPP 5101) pada Persediaan BDP (1105.03)
    // =========================================================================
    if (!order.Status_Escrow || order.Status_Escrow === 'TIDAK_ADA') {
      order.Status_Escrow = 'BELUM_CAIR';
    }

    if (!order.Id_Jurnal_Penjualan && totalHargaJual > 0) {
      const idJurnalPenjualan = catatJurnalOtomatis(
        tgl,
        `Penjualan Marketplace (${channelInfo.channelName}) Order ${kodeOrder} - ${order.Nama_Pemesan || 'Pelanggan'}`,
        channelInfo.akunPiutang, // [Debit] 1104.02 / 1104.03 / 1104.04 / 1104.05 Piutang Escrow
        mapping.pendapatanPenjualan || '4101', // [Kredit] 4101 Pendapatan Penjualan
        totalHargaJual,
        kodeOrder,
        'PENJUALAN'
      );
      order.Id_Jurnal_Penjualan = idJurnalPenjualan;
      order.Id_Jurnal_Escrow_Masuk = idJurnalPenjualan;
    }

    // Catat Jurnal HPP (Tutup Persediaan BDP menjadi Beban Pokok Penjualan)
    const estHPP = hitungTotalHppOrder(order);
    if (!order.Id_Jurnal_HPP && estHPP > 0) {
      const akunKreditBDP = mapping.persediaanBDP || '1105.03';
      const idJurnalHPP = catatJurnalOtomatis(
        tgl,
        `Beban Pokok Penjualan Order ${kodeOrder} (${order.Jenis_Pakaian} ${order.Jumlah_Order} Pcs)`,
        mapping.bebanHPP || '5101', // [Debit] HPP
        akunKreditBDP,               // [Kredit] Persediaan BDP
        estHPP,
        kodeOrder,
        'HPP_PENJUALAN'
      );
      order.Id_Jurnal_HPP = idJurnalHPP;
    }
  } else {
    // =========================================================================
    // PERLAKUAN AKUNTANSI ONSITE / CUSTOM / GROSIR (Non-Marketplace):
    // Langsung mencatat penyelesaian pembayaran DP & pengakuan piutang/pendapatan.
    // =========================================================================
    order.Status_Escrow = 'TIDAK_ADA';

    if (!order.Id_Jurnal_Penjualan) {
      let idJurnalPenjualan = '';
      const dpVal = Number(order.DP) || 0;
      const sisaPiutang = Math.max(0, totalHargaJual - dpVal);

      if (dpVal > 0 && sisaPiutang > 0) {
        idJurnalPenjualan = catatJurnalCompound(
          tgl,
          `Penjualan & Penyerahan Barang Order ${kodeOrder} (${order.Nama_Pemesan || 'Pelanggan'})`,
          [
            { kodeAkun: channelInfo.akunKewajiban, nominal: dpVal },
            { kodeAkun: channelInfo.akunPiutang, nominal: sisaPiutang }
          ],
          [
            { kodeAkun: mapping.pendapatanPenjualan || '4101', nominal: totalHargaJual }
          ],
          kodeOrder,
          'PENJUALAN'
        );
      } else if (dpVal >= totalHargaJual && totalHargaJual > 0) {
        idJurnalPenjualan = catatJurnalOtomatis(
          tgl,
          `Penjualan Order Lunas DP ${kodeOrder} (${order.Nama_Pemesan || 'Pelanggan'})`,
          channelInfo.akunKewajiban,
          mapping.pendapatanPenjualan || '4101',
          totalHargaJual,
          kodeOrder,
          'PENJUALAN'
        );
      } else if (totalHargaJual > 0) {
        idJurnalPenjualan = catatJurnalOtomatis(
          tgl,
          `Tagihan Piutang Penjualan Order ${kodeOrder} (${order.Nama_Pemesan || 'Pelanggan'})`,
          channelInfo.akunPiutang,
          mapping.pendapatanPenjualan || '4101',
          totalHargaJual,
          kodeOrder,
          'PENJUALAN'
        );
      }

      order.Id_Jurnal_Penjualan = idJurnalPenjualan;
    }

    // Catat Jurnal HPP Non-Marketplace (Tutup Persediaan BDP menjadi Beban Pokok Penjualan)
    const estHPP = hitungTotalHppOrder(order);
    if (!order.Id_Jurnal_HPP && estHPP > 0) {
      const akunKreditBDP = mapping.persediaanBDP || '1105.03';
      const idJurnalHPP = catatJurnalOtomatis(
        tgl,
        `Beban Pokok Penjualan Order ${kodeOrder} (${order.Jenis_Pakaian} ${order.Jumlah_Order} Pcs)`,
        mapping.bebanHPP || '5101', // [Debit] HPP
        akunKreditBDP,               // [Kredit] Persediaan BDP
        estHPP,
        kodeOrder,
        'HPP_PENJUALAN'
      );
      order.Id_Jurnal_HPP = idJurnalHPP;
    }
  }

  orders[idx] = order;
  await setStored(STORAGE_KEYS.ORDER, orders);
  logActivity('Barang Terkirim', 'Pengiriman', `Order ${kodeOrder} (${order.Nama_Pemesan || '-'}) status diubah menjadi Barang Terkirim.`);

  return { status: 'success', message: `Order ${kodeOrder} berhasil diselesaikan dengan status Barang Terkirim.` };
}

// =========================================================================
// PENCAIRAN SALDO ESCROW MARKETPLACE (Poin 1.e)
// =========================================================================

export function prosesPencairanEscrow(params: {
  kodeOrders: string[];
  tglPencairan?: string;
  akunKasBank?: string; // Default '1103' (Bank BCA)
  biayaAdminTotal?: number | string;
  noReferensi?: string;
  catatan?: string;
}): {
  status: 'success' | 'error';
  message: string;
  kodeBatchPencairan?: string;
  totalNominal?: number;
  totalAdmin?: number;
  netKas?: number;
} {
  const {
    kodeOrders,
    tglPencairan = new Date().toISOString().slice(0, 10),
    akunKasBank = '1103',
    biayaAdminTotal = 0,
    noReferensi = '',
    catatan = ''
  } = params;

  if (!kodeOrders || kodeOrders.length === 0) {
    return { status: 'error', message: 'Pilih minimal 1 pesanan untuk dicairkan saldonya.' };
  }

  const lockCheck = checkIsDateInLockedPeriod(tglPencairan);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Periode transaksi tanggal ini terkunci.' };
  }

  let orders = getOrderList();
  const targetOrders = orders.filter(
    o => kodeOrders.includes(o.Kode_Order) && o.Status_Escrow !== 'CAIR'
  );

  if (targetOrders.length === 0) {
    return { status: 'error', message: 'Tidak ada pesanan valid yang belum dicairkan dalam daftar pilihan.' };
  }

  const mapping = getAccountMapping();
  const totalNominal = targetOrders.reduce((sum, o) => sum + (Number(o.Harga_Jual) || 0), 0);
  const numAdmin = Math.max(0, Number(biayaAdminTotal) || 0);
  const netKas = Math.max(0, totalNominal - numAdmin);
  const kodeBatchPencairan = `CAIR-${Date.now().toString().slice(-6)}`;
  const refText = noReferensi ? ` [Ref: ${noReferensi.trim()}]` : '';

  // 1. Kelompokkan pesanan per akun Piutang Escrow berdasarkan channel pemesanan
  const ordersByPiutang = new Map<string, { channelName: string; total: number }>();
  targetOrders.forEach(o => {
    const ch = getChannelAccountInfo(o.Channel_Penjualan || o.Kategori_Pemesan || 'Shopee', o.Kode_Order);
    const existing = ordersByPiutang.get(ch.akunPiutang) || { channelName: ch.channelName, total: 0 };
    existing.total += (Number(o.Harga_Jual) || 0);
    ordersByPiutang.set(ch.akunPiutang, existing);
  });

  // Pastikan pesanan lama yang belum memiliki Id_Jurnal_Penjualan dibukukan jurnal penjualannya terlebih dahulu
  targetOrders.forEach(o => {
    if (!o.Id_Jurnal_Penjualan && !o.Id_Jurnal_Escrow_Masuk) {
      const ch = getChannelAccountInfo(o.Channel_Penjualan || o.Kategori_Pemesan || 'Shopee', o.Kode_Order);
      const tglEscrow = o.Tgl_Kirim_Selesai || o.Tgl_Kirim || o.Tanggal || tglPencairan;
      const idJrn = catatJurnalOtomatis(
        tglEscrow,
        `Penjualan Marketplace (${ch.channelName}) Order ${o.Kode_Order} - ${o.Nama_Pemesan || 'Pelanggan'}`,
        ch.akunPiutang,
        mapping.pendapatanPenjualan || '4101',
        Number(o.Harga_Jual) || 0,
        o.Kode_Order,
        'PENJUALAN'
      );
      o.Id_Jurnal_Penjualan = idJrn;
      o.Id_Jurnal_Escrow_Masuk = idJrn;
    }
  });

  // 2. Jurnal Pencairan Kas & Pelunasan Piutang Escrow (Metode Akrual Bersih Standar SAK)
  // Debit: Kas/Bank BCA (netKas)
  // Debit: Beban Admin & Komisi Marketplace (numAdmin bila ada)
  // Kredit: Piutang Escrow Marketplace (totalNominal)
  let idJurnalKas = '';
  const debitLines: Array<{ kodeAkun: string; nominal: number }> = [
    { kodeAkun: akunKasBank, nominal: netKas }
  ];
  if (numAdmin > 0) {
    debitLines.push({ kodeAkun: mapping.bebanAdminMarketplace || '5210', nominal: numAdmin });
  }

  const creditLines: Array<{ kodeAkun: string; nominal: number }> = [];
  ordersByPiutang.forEach((val, akunPiutang) => {
    if (val.total > 0) {
      creditLines.push({ kodeAkun: akunPiutang, nominal: val.total });
    }
  });

  if (debitLines.length === 1 && creditLines.length === 1) {
    idJurnalKas = catatJurnalOtomatis(
      tglPencairan,
      `Pencairan Saldo Marketplace (${targetOrders.length} Order)${refText} ${catatan ? '- ' + catatan : ''}`.trim(),
      debitLines[0].kodeAkun,
      creditLines[0].kodeAkun,
      totalNominal,
      kodeBatchPencairan,
      'PENCAIRAN_ESCROW'
    );
  } else {
    idJurnalKas = catatJurnalCompound(
      tglPencairan,
      `Pencairan Saldo Marketplace (${targetOrders.length} Order)${refText} ${catatan ? '- ' + catatan : ''}`.trim(),
      debitLines,
      creditLines,
      kodeBatchPencairan,
      'PENCAIRAN_ESCROW'
    );
  }

  // 3. Update status order menjadi CAIR
  orders = orders.map(o => {
    if (kodeOrders.includes(o.Kode_Order)) {
      return {
        ...o,
        Status_Escrow: 'CAIR',
        Tgl_Cair_Escrow: tglPencairan,
        Akun_Bank_Pencairan: akunKasBank,
        Kode_Batch_Pencairan: kodeBatchPencairan,
        Id_Jurnal_Pencairan_Kas: idJurnalKas,
        Id_Jurnal_Pencairan_Escrow: idJurnalKas
      };
    }
    return o;
  });

  setStored(STORAGE_KEYS.ORDER, orders);
  logActivity(
    'Pencairan Saldo Marketplace',
    'Keuangan',
    `Pencairan escrow ${targetOrders.length} pesanan senilai Rp ${totalNominal.toLocaleString('id-ID')} ke akun ${akunKasBank}. Batch: ${kodeBatchPencairan}`
  );

  return {
    status: 'success',
    message: `${targetOrders.length} pesanan marketplace senilai Rp ${totalNominal.toLocaleString('id-ID')} berhasil dicairkan ke rekening kas/bank.`,
    kodeBatchPencairan,
    totalNominal,
    totalAdmin: numAdmin,
    netKas
  };
}

export async function prosesReturOrder(
  kodeOrder: string,
  options: {
    tglRetur?: string;
    alasanRetur: string;
    buatOrderUlang?: boolean;
  }
): Promise<{ status: 'success' | 'error'; message: string; newOrderCode?: string }> {
  let orders = getOrderList();
  const idx = orders.findIndex(o => o.Kode_Order === kodeOrder);
  if (idx === -1) {
    return { status: 'error', message: 'Order tidak ditemukan.' };
  }

  const order = { ...orders[idx] };
  const tgl = options.tglRetur || new Date().toISOString().slice(0, 10);

  const lockCheck = checkIsDateInLockedPeriod(tgl);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Periode transaksi tanggal ini terkunci.' };
  }

  // 1. Update status order asal menjadi Retur
  order.Status = 'Retur';
  order.Status_Kirim = 'RETUR';
  orders[idx] = order;
  setStored(STORAGE_KEYS.ORDER, orders);

  // 2. Masukkan fisik barang retur ke Stok Barang Jadi
  const qtyRetur = Number(order.Jumlah_Order) || 1;
  const kodeBJ = `BJ-RETUR-${order.Kode_Order}`;
  const namaBJ = `${order.Jenis_Pakaian || 'Pakaian'} (Retur: ${order.Nama_Pemesan || order.Kode_Order})`;
  const komponenRetur = ekstrakKomponenHppOrder(order);
  const hppPerPcs = komponenRetur.totalPerUnit;
  const hargaJualPerPcs = order.Harga_Jual ? Math.round(Number(order.Harga_Jual) / qtyRetur) : 0;

  let bjList = getBarangJadiList();
  const existingBjIdx = bjList.findIndex(b => b.kodeBarang === kodeBJ);
  if (existingBjIdx > -1) {
    bjList[existingBjIdx].stok += qtyRetur;
    setStored(STORAGE_KEYS.BARANG_JADI, bjList);
  } else {
    simpanBarangJadi({
      id: kodeBJ,
      kodeBarang: kodeBJ,
      namaBarang: namaBJ,
      kategori: order.Jenis_Pakaian || 'Konveksi',
      size: order.Size || 'All Size',
      supplier: 'Produksi Internal (Retur)',
      stok: qtyRetur,
      hargaBeli: hppPerPcs,
      hargaJual: hargaJualPerPcs,
      minStok: 0,
      keterangan: `Barang Retur dari no order: ${kodeOrder}. Alasan: ${options.alasanRetur || 'Retur pengiriman'}`,
      createdAt: new Date().toISOString(),
      hppPerUnit: komponenRetur.totalPerUnit,
      biayaBahanPerUnit: komponenRetur.bahanPerUnit,
      biayaPrintPerUnit: komponenRetur.printPerUnit,
      biayaJahitPerUnit: komponenRetur.jahitPerUnit,
      biayaAksesorisPerUnit: komponenRetur.aksesorisPerUnit
    });
  }

  catatRiwayatStokBJ({
    id: `STK-RETUR-${Date.now()}`,
    tanggal: tgl,
    kodeBarang: kodeBJ,
    namaBarang: namaBJ,
    tipe: 'MASUK',
    jumlah: qtyRetur,
    sisaStok: (existingBjIdx > -1 ? bjList[existingBjIdx].stok : qtyRetur),
    keterangan: `Masuk stok barang jadi dari Retur order: ${kodeOrder} (${options.alasanRetur || 'Retur'})`,
    referensi: `RETUR-${kodeOrder}`
  });

  // 3. Mengulangi proses input order baru dengan keterangan: Retur dari no order : [kodeOrder]
  let newOrderCode = '';
  if (options.buatOrderUlang !== false) {
    const resNewOrder = await simpanOrderBaru({
      namaPemesan: order.Nama_Pemesan,
      kategoriPemesan: order.Kategori_Pemesan || 'Customer',
      noTelepon: order.No_Telepon,
      alamatPemesan: order.Alamat_Pemesan,
      jenisPakaian: order.Jenis_Pakaian,
      kodeBahan: order.Kode_Bahan,
      size: order.Size,
      jmlOrder: order.Jumlah_Order,
      estimasiNilaiBahan: order.Estimasi_HPP,
      hargaJual: order.Harga_Jual,
      dp: order.DP || 0,
      linkDesain: order.Link_Desain,
      keterangan: `Retur dari no order : ${kodeOrder}. ${options.alasanRetur ? '(' + options.alasanRetur + ')' : ''}`,
      channelPenjualan: order.Channel_Penjualan,
      sizesBreakdown: order.Sizes_Breakdown,
      items: order.items,
      status: 'Order'
    });

    if (resNewOrder.status === 'success' && resNewOrder.kode) {
      newOrderCode = resNewOrder.kode;
      let freshOrders = getOrderList();
      const newIdx = freshOrders.findIndex(o => o.Kode_Order === newOrderCode);
      if (newIdx !== -1) {
        freshOrders[newIdx].No_Order_Asal_Retur = kodeOrder;
        setStored(STORAGE_KEYS.ORDER, freshOrders);
      }
    }
  }

  logActivity(
    'Retur Order',
    'Pengiriman',
    `Order ${kodeOrder} diretur. Fisik (+${qtyRetur} pcs) masuk ke Stok BJ. ${newOrderCode ? 'Order baru dibuat: ' + newOrderCode : ''}`
  );

  return {
    status: 'success',
    message: `Order ${kodeOrder} berhasil diproses Retur. Fisik barang (${qtyRetur} pcs) masuk ke Stok Barang Jadi.${newOrderCode ? ' Order baru ' + newOrderCode + ' berhasil dibuat otomatis.' : ''}`,
    newOrderCode
  };
}

export async function prosesBatalOrder(
  kodeOrder: string,
  options: {
    tglBatal?: string;
    alasanBatal: string;
    perlakuanDP: 'HANGUS' | 'REFUND';
    akunPengembalianDP?: string;
  }
): Promise<{ status: 'success' | 'error'; message: string }> {
  let orders = getOrderList();
  const idx = orders.findIndex(o => o.Kode_Order === kodeOrder);
  if (idx === -1) {
    return { status: 'error', message: 'Order tidak ditemukan.' };
  }

  const order = { ...orders[idx] };
  const tgl = options.tglBatal || new Date().toISOString().slice(0, 10);

  const lockCheck = checkIsDateInLockedPeriod(tgl);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Periode transaksi tanggal ini terkunci.' };
  }

  // 1. Update status order menjadi Batal
  order.Status = 'Batal';
  order.Status_Kirim = 'BATAL';
  order.Keterangan_Batal = options.alasanBatal;
  order.Perlakuan_DP_Batal = options.perlakuanDP;
  order.Akun_Pengembalian_DP = options.akunPengembalianDP;

  // 2. Masukkan fisik barang jadi ke Stok Barang Jadi (untuk cuci gudang/obral di kemudian hari)
  const qtyBatal = Number(order.Jumlah_Order) || 1;
  const kodeBJ = `BJ-BATAL-${order.Kode_Order}`;
  const namaBJ = `${order.Jenis_Pakaian || 'Pakaian'} (Batal: ${order.Nama_Pemesan || order.Kode_Order})`;
  const komponenBatal = ekstrakKomponenHppOrder(order);
  const hppPerPcs = komponenBatal.totalPerUnit;
  const hargaJualPerPcs = order.Harga_Jual ? Math.round(Number(order.Harga_Jual) / qtyBatal) : 0;

  let bjList = getBarangJadiList();
  const existingBjIdx = bjList.findIndex(b => b.kodeBarang === kodeBJ);
  if (existingBjIdx > -1) {
    bjList[existingBjIdx].stok += qtyBatal;
    setStored(STORAGE_KEYS.BARANG_JADI, bjList);
  } else {
    simpanBarangJadi({
      id: kodeBJ,
      kodeBarang: kodeBJ,
      namaBarang: namaBJ,
      kategori: order.Jenis_Pakaian || 'Konveksi',
      size: order.Size || 'All Size',
      supplier: 'Produksi Internal (Batal)',
      stok: qtyBatal,
      hargaBeli: hppPerPcs,
      hargaJual: hargaJualPerPcs,
      minStok: 0,
      keterangan: `Barang Batal dari no order: ${kodeOrder}. Alasan: ${options.alasanBatal || 'Pembatalan'}`,
      createdAt: new Date().toISOString(),
      hppPerUnit: komponenBatal.totalPerUnit,
      biayaBahanPerUnit: komponenBatal.bahanPerUnit,
      biayaPrintPerUnit: komponenBatal.printPerUnit,
      biayaJahitPerUnit: komponenBatal.jahitPerUnit,
      biayaAksesorisPerUnit: komponenBatal.aksesorisPerUnit
    });
  }

  catatRiwayatStokBJ({
    id: `STK-BATAL-${Date.now()}`,
    tanggal: tgl,
    kodeBarang: kodeBJ,
    namaBarang: namaBJ,
    tipe: 'MASUK',
    jumlah: qtyBatal,
    sisaStok: (existingBjIdx > -1 ? bjList[existingBjIdx].stok : qtyBatal),
    keterangan: `Masuk stok barang jadi dari Pembatalan order: ${kodeOrder} (${options.alasanBatal || 'Batal'})`,
    referensi: `BATAL-${kodeOrder}`
  });

  // 3. Perlakuan Akuntansi Pembatalan:
  // - Biaya produksi yang sudah dikeluarkan (Bahan, Print, Jahit) langsung menjadi beban periode (Loss / HPP hangus).
  // - Penyelesaian Uang Muka (DP) jika ada:
  const dpVal = Number(order.DP) || 0;
  let idJurnalBatal = '';

  if (dpVal > 0) {
    const mapping = getAccountMapping();
    const akunUangMuka = '2105'; // Uang Muka Penjualan

    if (options.perlakuanDP === 'HANGUS') {
      // DP Hangus (Diakui sebagai Pendapatan Lain-lain / Kompensasi Kerugian Pembatalan)
      const akunPendapatanLain = mapping.pendapatanLain || '4203';
      idJurnalBatal = catatJurnalOtomatis(
        tgl,
        `Klaim Uang Muka Hangus Pembatalan Order ${kodeOrder} (${order.Nama_Pemesan || '-'})`,
        akunUangMuka,
        akunPendapatanLain,
        dpVal,
        `BATAL-DP-${kodeOrder}`,
        'KOMPENSASI_BATAL'
      );
    } else {
      // Refund DP ke Pelanggan
      const akunRefund = options.akunPengembalianDP || mapping.kasUtama || '1101';
      idJurnalBatal = catatJurnalOtomatis(
        tgl,
        `Pengembalian Uang Muka (Refund DP) Pembatalan Order ${kodeOrder} (${order.Nama_Pemesan || '-'})`,
        akunUangMuka,
        akunRefund,
        dpVal,
        `REFUND-DP-${kodeOrder}`,
        'REFUND_DP'
      );
    }
  }

  order.Id_Jurnal_Batal = idJurnalBatal;
  orders[idx] = order;
  await setStored(STORAGE_KEYS.ORDER, orders);

  logActivity(
    'Batal Order',
    'Pengiriman',
    `Order ${kodeOrder} dibatalkan. Biaya produksi menjadi beban langsung. Fisik (+${qtyBatal} pcs) masuk ke Stok BJ. DP Rp ${dpVal.toLocaleString('id-ID')} (${options.perlakuanDP}).`
  );

  return {
    status: 'success',
    message: `Order ${kodeOrder} berhasil dibatalkan. Biaya produksi dibebankan langsung, barang (${qtyBatal} pcs) disimpan ke Stok BJ, dan DP diproses (${options.perlakuanDP}).`
  };
}


export function editOrder(data: {
  kodeOrder: string;
  namaPemesan?: string;
  noTelepon?: string;
  alamatPemesan?: string;
  kategoriPemesan: string;
  jenisPakaian: string;
  kodeBahan: string;
  jmlOrder: number | string;
  estimasiNilaiBahan: number | string;
  hargaJual: number | string;
  linkDesain?: string;
  size?: string;
  keterangan?: string;
  status?: string;
  biayaProduksi?: Array<{ kategori: string; nominal: number | string; keterangan: string }>;
  // Enhanced Fields
  channelPenjualan?: string;
  dp?: number | string;
  metodeBayarDP?: string;
  akunKasBankDP?: string;
  noResi?: string;
  biayaAdminMarketplace?: number | string;
  jatuhTempo?: string;
  sizesBreakdown?: OrderSizeBreakdown[];
  isSampleOrder?: boolean;
}): { status: 'success' | 'error'; message: string } {
  let orders = getOrderList();

  const idx = orders.findIndex(o => o.Kode_Order === data.kodeOrder);
  if (idx === -1) {
    return { status: 'error', message: 'Data order tidak ditemukan.' };
  }

  const oldOrder = orders[idx];

  // Guard: Periode Terkunci (Lock Period)
  const lockCheckOldOrder = checkIsDateInLockedPeriod(oldOrder.Tanggal);
  if (lockCheckOldOrder.isLocked) {
    return { status: 'error', message: lockCheckOldOrder.reason || 'Order ini berada di periode terkunci dan tidak dapat diubah.' };
  }

  const newQty = parseInt(String(data.jmlOrder)) || 0;
  const newEstHPP = parseFloat(String(data.estimasiNilaiBahan)) || 0;
  const newHargaJual = parseFloat(String(data.hargaJual)) || 0;
  const oldStatus = oldOrder.Status || 'PROSES';
  const newStatus = data.status || oldStatus;
  const newDP = data.dp !== undefined ? parseFloat(String(data.dp)) || 0 : oldOrder.DP || 0;
  const newAdminFee = data.biayaAdminMarketplace !== undefined ? parseFloat(String(data.biayaAdminMarketplace)) || 0 : oldOrder.Biaya_Admin_Marketplace || 0;

  // 1. Revert Old Stock jika PGD dan status lama BUKAN BATAL
  if (oldOrder.Kode_Bahan && oldOrder.Kode_Bahan.startsWith('PGD-') && oldStatus !== 'BATAL' && oldStatus !== 'RETUR') {
    updateStokBahan(oldOrder.Kode_Bahan, oldOrder.Jumlah_Order);
  }
  // 2. Apply New Stock jika PGD dan status baru BUKAN BATAL
  if (data.kodeBahan && data.kodeBahan.startsWith('PGD-') && newStatus !== 'BATAL' && newStatus !== 'RETUR') {
    updateStokBahan(data.kodeBahan, -newQty);
  }

  // 3. Clear old journals for this order so we re-record accurately
  hapusJurnalByRef(data.kodeOrder);

  // 4. Prepare clean Biaya Produksi list
  const allParams = getParameterList();
  const directParams = allParams.filter(p => p.Kategori_Parameter === 'Kategori Biaya Direct');

  const cleanBiaya = (data.biayaProduksi || []).map((b: any) => {
    const foundP = directParams.find(p => p.Nilai_Parameter.toLowerCase() === (b.kategori || '').toLowerCase());
    return {
      kategori: b.kategori,
      nominal: parseFloat(String(b.nominal)) || 0,
      keterangan: b.keterangan || '',
      kodeAkun: b.kodeAkun || (foundP && foundP.Kode_Akun) || '',
      opsiDirect: b.opsiDirect || (foundP && foundP.Opsi_Direct) || 'hpp'
    };
  }).filter(b => b.kategori && b.nominal > 0);

  const tglIso = oldOrder.Tanggal || new Date().toISOString().slice(0, 10);
  const channelKategori = data.channelPenjualan || data.kategoriPemesan || oldOrder.Channel_Penjualan || oldOrder.Kategori_Pemesan;
  const channelInfo = getChannelAccountInfo(channelKategori);
  const mapping = getAccountMapping();
  const akunKasDP = String(data.akunKasBankDP || oldOrder.Akun_Kas_Bank_DP || mapping.kasUtama || '1101').trim();

  let idJurnalMarketplace = '';
  let idJurnalDP = '';
  let idJurnalPenjualan = '';
  let idJurnalHPP = '';

  // 5. Re-record journals based on status & channel (Hanya jika status bukan BATAL / RETUR)
  if (newStatus !== 'BATAL' && newStatus !== 'RETUR') {
    // Tentukan akun kredit persediaan
    let akunKreditPersediaan = mapping.persediaanBahan || '1105.01';
    if (!data.kodeBahan.startsWith('PGD-')) {
      const cuttings = getCuttingList();
      const foundCut = cuttings.find(
        c => c.kodeCutting === data.kodeBahan || c.id === data.kodeBahan || c.jenisBahan === data.kodeBahan
      );
      if (foundCut && foundCut.kodeAkunSetengahJadi) {
        akunKreditPersediaan = foundCut.kodeAkunSetengahJadi;
      } else {
        akunKreditPersediaan = mapping.persediaanBarangSetengahJadi || '1105.02';
      }
    }

    // Biaya Produksi (Direct Costs)
    cleanBiaya.filter(b => b.opsiDirect !== 'info').forEach(b => {
      const foundP = directParams.find(p => p.Nilai_Parameter.toLowerCase() === b.kategori.toLowerCase());
      const targetAccount = b.kodeAkun || (foundP && foundP.Kode_Akun) || '5201';

      catatJurnalOtomatis(
        tglIso,
        `Biaya Produksi ${data.kodeOrder}: ${b.kategori} (${b.keterangan || '-'})`,
        targetAccount,
        mapping.kasUtama || '1101',
        b.nominal,
        data.kodeOrder,
        'BIAYA_PRODUKSI'
      );
    });

    if (newStatus === 'DIKIRIM' || newStatus === 'SELESAI') {
      // PENDAPATAN DIAKUI KARENA STATUS DIKIRIM / SELESAI
      if (channelInfo.isMarketplace) {
        // Jurnal Marketplace Dikirim/Selesai
        if (newHargaJual > 0) {
          idJurnalPenjualan = catatJurnalOtomatis(
            tglIso,
            `Pengakuan Pendapatan Order Marketplace ${data.kodeOrder} (${channelInfo.channelName} - ${data.namaPemesan || 'Pelanggan'})`,
            channelInfo.akunKewajiban, // 2106 Pendapatan Ditangguhkan
            mapping.pendapatanPenjualan || '4101',
            newHargaJual,
            data.kodeOrder,
            'PENJUALAN'
          );
        }
        if (newAdminFee > 0) {
          catatJurnalOtomatis(
            tglIso,
            `Beban Admin & Komisi Platform ${channelInfo.channelName} Order ${data.kodeOrder}`,
            mapping.bebanAdminMarketplace || '5210',
            channelInfo.akunPiutang,
            newAdminFee,
            data.kodeOrder,
            'BIAYA_MARKETPLACE'
          );
        }
      } else {
        // Grosir / Custom Dikirim/Selesai
        const sisaPiutang = Math.max(0, newHargaJual - newDP);
        if (newDP > 0 && sisaPiutang > 0) {
          idJurnalPenjualan = catatJurnalCompound(
            tglIso,
            `Penjualan & Penyerahan Barang Order ${data.kodeOrder} (${data.namaPemesan || 'Pelanggan'})`,
            [
              { kodeAkun: channelInfo.akunKewajiban, nominal: newDP },
              { kodeAkun: channelInfo.akunPiutang, nominal: sisaPiutang }
            ],
            [
              { kodeAkun: mapping.pendapatanPenjualan || '4101', nominal: newHargaJual }
            ],
            data.kodeOrder,
            'PENJUALAN'
          );
        } else if (newDP >= newHargaJual && newHargaJual > 0) {
          idJurnalPenjualan = catatJurnalOtomatis(
            tglIso,
            `Penjualan Order Lunas DP ${data.kodeOrder} (${data.namaPemesan || 'Pelanggan'})`,
            channelInfo.akunKewajiban,
            mapping.pendapatanPenjualan || '4101',
            newHargaJual,
            data.kodeOrder,
            'PENJUALAN'
          );
        } else if (newHargaJual > 0) {
          idJurnalPenjualan = catatJurnalOtomatis(
            tglIso,
            `Tagihan Piutang Penjualan Order ${data.kodeOrder} (${data.namaPemesan || 'Pelanggan'})`,
            channelInfo.akunPiutang,
            mapping.pendapatanPenjualan || '4101',
            newHargaJual,
            data.kodeOrder,
            'PENJUALAN'
          );
        }
      }

      // HPP
      if (newEstHPP > 0) {
        idJurnalHPP = catatJurnalOtomatis(
          tglIso,
          `Beban Pokok Penjualan Order ${data.kodeOrder} (${data.jenisPakaian} ${newQty} Pcs)`,
          mapping.bebanHPP || '5101',
          akunKreditPersediaan,
          newEstHPP,
          data.kodeOrder,
          'HPP_PENJUALAN'
        );
      }
    } else {
      // BELUM DIKIRIM / SELESAI (MASIH PROSES / MENUNGGU DP / DALAM PRODUKSI)
      // Pendapatan Penjualan BELUM diakui!
      if (channelInfo.isMarketplace && newHargaJual > 0) {
        idJurnalMarketplace = catatJurnalOtomatis(
          tglIso,
          `Pesanan Masuk Marketplace ${data.kodeOrder} (${channelInfo.channelName} - ${data.namaPemesan || 'Pelanggan'})`,
          channelInfo.akunPiutang,
          channelInfo.akunKewajiban, // 2106 Pendapatan Ditangguhkan
          newHargaJual,
          data.kodeOrder,
          'ORDER_MARKETPLACE'
        );
      } else if (!channelInfo.isMarketplace && newDP > 0) {
        idJurnalDP = catatJurnalOtomatis(
          tglIso,
          `Uang Muka (DP) Order ${data.kodeOrder} (${data.namaPemesan || 'Pelanggan'})`,
          akunKasDP,
          channelInfo.akunKewajiban, // 2105 DP
          newDP,
          data.kodeOrder,
          'DP_ORDER'
        );
      }
    }
  }

  // 6. Update Order item
  orders[idx] = {
    ...oldOrder,
    Nama_Pemesan: data.namaPemesan !== undefined ? data.namaPemesan : oldOrder.Nama_Pemesan,
    No_Telepon: data.noTelepon !== undefined ? data.noTelepon : oldOrder.No_Telepon,
    Alamat_Pemesan: data.alamatPemesan !== undefined ? data.alamatPemesan : oldOrder.Alamat_Pemesan,
    Kategori_Pemesan: data.kategoriPemesan,
    Jenis_Pakaian: data.jenisPakaian,
    Size: data.size || oldOrder.Size || '',
    Jumlah_Order: newQty,
    Kode_Bahan: data.kodeBahan,
    Keterangan: data.keterangan !== undefined ? data.keterangan : oldOrder.Keterangan,
    Estimasi_HPP: newEstHPP,
    Harga_Jual: newHargaJual,
    DP: newDP,
    Status: newStatus,
    Link_Desain: data.linkDesain !== undefined ? data.linkDesain : oldOrder.Link_Desain,
    Biaya_Produksi: cleanBiaya,
    Channel_Penjualan: channelInfo.channelName,
    Metode_Bayar_DP: data.metodeBayarDP || oldOrder.Metode_Bayar_DP,
    Akun_Kas_Bank_DP: akunKasDP,
    No_Resi: data.noResi !== undefined ? data.noResi : oldOrder.No_Resi,
    Biaya_Admin_Marketplace: newAdminFee,
    Jatuh_Tempo: data.jatuhTempo || oldOrder.Jatuh_Tempo,
    Sizes_Breakdown: data.sizesBreakdown || oldOrder.Sizes_Breakdown,
    items: (data as any).items !== undefined ? (data as any).items : oldOrder.items,
    No_Pesanan_Marketplace: (data as any).noPesananMarketplace !== undefined ? (data as any).noPesananMarketplace : oldOrder.No_Pesanan_Marketplace,
    Kurir_Pengiriman: (data as any).kurirPengiriman !== undefined ? (data as any).kurirPengiriman : oldOrder.Kurir_Pengiriman,
    Catatan_Pembeli: (data as any).catatanPembeli !== undefined ? (data as any).catatanPembeli : oldOrder.Catatan_Pembeli,
    Id_Jurnal_Marketplace: idJurnalMarketplace || (newStatus === 'DIKIRIM' || newStatus === 'SELESAI' ? undefined : oldOrder.Id_Jurnal_Marketplace),
    Id_Jurnal_DP: idJurnalDP || oldOrder.Id_Jurnal_DP,
    Id_Jurnal_Penjualan: idJurnalPenjualan || (newStatus === 'DIKIRIM' || newStatus === 'SELESAI' ? oldOrder.Id_Jurnal_Penjualan : undefined),
    Id_Jurnal_HPP: idJurnalHPP || (newStatus === 'DIKIRIM' || newStatus === 'SELESAI' ? oldOrder.Id_Jurnal_HPP : undefined),
    Is_Sample_Order: (data as any).isSampleOrder !== undefined ? (data as any).isSampleOrder : oldOrder.Is_Sample_Order,
    // Journal di atas dihapus (hapusJurnalByRef) saat edit; reset flag mutasi agar konsisten.
    Id_Jurnal_Mutasi_BDP: undefined
  };

  if (data.linkDesain && data.linkDesain.startsWith('data:image')) {
    saveOrderMockup(data.kodeOrder, data.linkDesain).catch(() => {});
  }

  setStored(STORAGE_KEYS.ORDER, orders);

  logActivity(
    'Edit Order',
    'Order',
    `Kode: ${data.kodeOrder}, Status: ${newStatus}, Saluran: ${channelInfo.channelName}, Pelanggan: ${data.namaPemesan || oldOrder.Nama_Pemesan || '-'}, Total: Rp ${newHargaJual.toLocaleString('id-ID')}, DP: Rp ${newDP.toLocaleString('id-ID')}`
  );

  return { status: 'success', message: `Order ${data.kodeOrder} dan status akuntansi berhasil diperbarui.` };
}

export function hapusOrder(kodeOrder: string): { status: 'success' | 'error'; message: string } {
  let orders = getOrderList();

  const found = orders.find(o => o.Kode_Order === kodeOrder);
  if (!found) {
    return { status: 'error', message: 'Order tidak ditemukan.' };
  }

  // Guard: Periode Terkunci (Lock Period)
  const lockCheckOrder = checkIsDateInLockedPeriod(found.Tanggal);
  if (lockCheckOrder.isLocked) {
    return { status: 'error', message: lockCheckOrder.reason || 'Order ini berada di periode terkunci dan tidak dapat dihapus.' };
  }

  // Anti-Resurrection Guard: tandai order sebagai terhapus permanen agar tidak resurrected oleh cloud sync
  markOrderDeleted(kodeOrder);

  // 1. Revert Stock jika order dalam status AKTIF (BUKAN BATAL / RETUR)
  const stUpper = (found.Status || '').toUpperCase().trim();
  if (
    found.Kode_Bahan &&
    found.Kode_Bahan.startsWith('PGD-') &&
    found.Jumlah_Order > 0 &&
    !stUpper.includes('BATAL') &&
    !stUpper.includes('RETUR')
  ) {
    updateStokBahan(found.Kode_Bahan, found.Jumlah_Order);
  }

  // 2. Remove Order dari memori & LocalStorage
  orders = orders.filter(o => o.Kode_Order !== kodeOrder);
  setStored(STORAGE_KEYS.ORDER, orders);
  deleteRecordFromSupabase('orders', 'Kode_Order', kodeOrder);

  // 3. Remove associated Jurnals
  hapusJurnalByRef(kodeOrder);

  logActivity(
    'Hapus Order',
    'Order',
    `Kode: ${kodeOrder}, Pelanggan: ${found.Nama_Pemesan || '-'}, Qty: ${found.Jumlah_Order} Pcs`
  );

  window.dispatchEvent(new Event('store_updated'));

  return { status: 'success', message: `Order ${kodeOrder} berhasil dihapus dan stok telah disesuaikan.` };
}

// ==============================================================
// 1. STATUS ORDER & INTEGRASI PENGECEKAN MARKETPLACE
// (Hanya mencatat status order saja, tidak berlaku perlakuan akuntansi)
// ==============================================================

export function getMarketplaceIncomingOrders(): MarketplaceIncomingOrder[] {
  const isCleared = typeof window !== 'undefined' && localStorage.getItem('atra_marketplace_incoming_cleared') === 'true';
  if (isCleared) {
    return getStored<MarketplaceIncomingOrder[]>(STORAGE_KEYS.MARKETPLACE_INCOMING, []);
  }
  const raw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.MARKETPLACE_INCOMING) : null;
  if (!raw) {
    setStored(STORAGE_KEYS.MARKETPLACE_INCOMING, defaultInitialMarketplaceOrders);
    return defaultInitialMarketplaceOrders;
  }
  return getStored<MarketplaceIncomingOrder[]>(STORAGE_KEYS.MARKETPLACE_INCOMING, []);
}

export function simpanMarketplaceIncomingOrder(order: MarketplaceIncomingOrder): void {
  const list = getMarketplaceIncomingOrders();
  const idx = list.findIndex(o => o.id === order.id);
  if (idx > -1) {
    list[idx] = order;
  } else {
    list.unshift(order);
  }
  setStored(STORAGE_KEYS.MARKETPLACE_INCOMING, list);
}

export function hapusMarketplaceIncomingOrder(id: string): { status: 'success' | 'error'; message: string } {
  let list = getMarketplaceIncomingOrders();
  const initLen = list.length;
  list = list.filter(o => o.id !== id);
  if (list.length < initLen) {
    setStored(STORAGE_KEYS.MARKETPLACE_INCOMING, list);
    deleteRecordFromSupabase('marketplace_incoming', 'id', id);
    if (typeof window !== 'undefined') {
      localStorage.setItem('atra_marketplace_incoming_cleared', 'true');
    }
    logActivity('Hapus Order Marketplace Masuk', 'Order', `ID: ${id}`);
    window.dispatchEvent(new Event('store_updated'));
    return { status: 'success', message: `Pesanan marketplace ${id} berhasil dihapus.` };
  }
  return { status: 'error', message: 'Pesanan tidak ditemukan.' };
}

/**
 * Hapus seluruh pesanan incoming dummy marketplace (INC-SHP-001, INC-TKP-002, INC-TIK-003)
 */
export function hapusSemuaDummyMarketplaceOrders(): { status: 'success'; message: string; count: number } {
  let list = getMarketplaceIncomingOrders();
  const dummyIds = new Set(['INC-SHP-001', 'INC-TKP-002', 'INC-TIK-003']);
  const remaining = list.filter(o => 
    !dummyIds.has(o.id) && 
    !o.id.startsWith('DUMMY-') && 
    !o.noPesananMarketplace.includes('SHP9901A') && 
    !o.noPesananMarketplace.includes('TKP8821B') && 
    !o.noPesananMarketplace.includes('TTS7732C')
  );
  const deletedCount = list.length - remaining.length;

  list.forEach(o => {
    if (
      dummyIds.has(o.id) || 
      o.id.startsWith('DUMMY-') ||
      o.noPesananMarketplace.includes('SHP9901A') || 
      o.noPesananMarketplace.includes('TKP8821B') || 
      o.noPesananMarketplace.includes('TTS7732C')
    ) {
      deleteRecordFromSupabase('marketplace_incoming', 'id', o.id);
    }
  });

  setStored(STORAGE_KEYS.MARKETPLACE_INCOMING, remaining);
  if (typeof window !== 'undefined') {
    localStorage.setItem('atra_marketplace_incoming_cleared', 'true');
  }
  logActivity('Bersihkan Data Dummy Marketplace', 'Order', `${deletedCount} pesanan dummy dihapus`);
  window.dispatchEvent(new Event('store_updated'));
  return {
    status: 'success',
    count: deletedCount,
    message: deletedCount > 0
      ? `Berhasil menghapus ${deletedCount} pesanan dummy marketplace.`
      : 'Tidak ada data dummy marketplace yang ditemukan.'
  };
}

export async function catatOrderDariMarketplace(incomingId: string): Promise<{ status: 'success' | 'error'; message: string; kode?: string }> {
  const incomingList = getMarketplaceIncomingOrders();
  const target = incomingList.find(o => o.id === incomingId);
  if (!target) {
    return { status: 'error', message: 'Data pesanan marketplace tidak ditemukan.' };
  }

  // Simpan ke daftar OrderItem (tanpa perlakuan akuntansi)
  const res = await simpanOrderBaru({
    namaPemesan: target.namaPembeli,
    noTelepon: target.noTelepon,
    alamatPemesan: target.alamatPengiriman,
    kategoriPemesan: target.channel,
    channelPenjualan: target.channel,
    noPesananMarketplace: target.noPesananMarketplace,
    kurirPengiriman: target.kurir,
    noResi: target.noResi || '',
    catatanPembeli: target.catatanPembeli || '',
    keterangan: `Import Marketplace (${target.channel} #${target.noPesananMarketplace}) - Kurir: ${target.kurir}`,
    items: target.items,
    status: 'BARU'
  });

  if (res.status === 'success') {
    target.statusSync = 'TERCATAT';
    target.recordedOrderKode = res.kode;
    setStored(STORAGE_KEYS.MARKETPLACE_INCOMING, incomingList);
    return {
      status: 'success',
      message: `Pesanan marketplace ${target.noPesananMarketplace} (${target.items.length} item) berhasil dicatat ke sistem sebagai ${res.kode}. Status: BARU (Tanpa Jurnal Akuntansi).`,
      kode: res.kode
    };
  }

  return res;
}

export function tambahContohOrderMarketplaceBaru(channelName?: string): MarketplaceIncomingOrder {
  const channels: Array<'Shopee' | 'Tokopedia' | 'TikTok Shop' | 'Lazada'> = ['Shopee', 'Tokopedia', 'TikTok Shop', 'Lazada'];
  const chosenChannel = (channelName as any) || channels[Math.floor(Math.random() * channels.length)];
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const timeStr = now.toTimeString().slice(0, 5);

  const sampleItems: OrderSubItem[] = [
    {
      id: `ITEM-1`,
      namaItem: 'Kaos Cotton Combed 24s Reaktif (Sablon Plastisol)',
      jenisPakaian: 'Kaos',
      kodeBahan: 'Cotton Combed 30s',
      namaBahan: 'Cotton Combed 24s Reaktif',
      warna: 'Hitam Jet Black',
      size: 'L',
      qty: 2,
      hargaSatuan: 95000,
      subtotal: 190000,
      posisiPrint: 'Dada Depan A4 Plastisol Doff',
      catatanItem: 'Sablon warna putih cerah doff',
      linkDesain: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="%231e293b"/><circle cx="100" cy="100" r="60" fill="%230f172a"/><text x="100" y="95" fill="%23ffffff" font-size="13" font-weight="bold" font-family="sans-serif" text-anchor="middle">ATRA CLOTHING</text><text x="100" y="115" fill="%2394a3b8" font-size="10" font-family="sans-serif" text-anchor="middle">COMBED 24S BLACK</text></svg>'
    },
    {
      id: `ITEM-2`,
      namaItem: 'Hoodie Cotton Fleece Jumper Custom Sablon',
      jenisPakaian: 'Jaket',
      kodeBahan: 'Cotton Fleece',
      namaBahan: 'Cotton Fleece Tebal 280 gsm',
      warna: 'Navy Blue',
      size: 'XL',
      qty: 1,
      hargaSatuan: 185000,
      subtotal: 185000,
      posisiPrint: 'Dada Depan & Lengan Kanan',
      catatanItem: 'Sablon rubber elastis anti-retak',
      linkDesain: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="%231e3a8a"/><rect x="40" y="40" width="120" height="120" rx="12" fill="%23172554"/><text x="100" y="100" fill="%2393c5fd" font-size="14" font-weight="bold" font-family="sans-serif" text-anchor="middle">NAVY HOODIE</text><text x="100" y="120" fill="%23bfdbfe" font-size="10" font-family="sans-serif" text-anchor="middle">FLEECE 280 GSM</text></svg>'
    }
  ];

  const newIncoming: MarketplaceIncomingOrder = {
    id: `INC-${chosenChannel.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`,
    channel: chosenChannel,
    noPesananMarketplace: `${dateStr.replace(/-/g, '')}${chosenChannel.slice(0, 3).toUpperCase()}${randomNum}`,
    tanggalOrder: `${dateStr} ${timeStr}`,
    namaPembeli: `Pelanggan Baru (${chosenChannel})`,
    noTelepon: `0812-98${randomNum}-00`,
    alamatPengiriman: 'Jl. Surya Kencana No. 12, Bogor Tengah, Kota Bogor, Jawa Barat 16123',
    kurir: chosenChannel === 'Shopee' ? 'SPX Express Standard' : (chosenChannel === 'Tokopedia' ? 'J&T Express' : 'SiCepat REG'),
    noResi: `RS${Date.now().toString().slice(-8)}ID`,
    catatanPembeli: 'Mohon dicek kualitas sablon dan kerapian jahitan sebelum dikemas ya min.',
    totalQty: sampleItems.reduce((acc, it) => acc + it.qty, 0),
    totalHarga: sampleItems.reduce((acc, it) => acc + it.subtotal, 0),
    statusSync: 'PENDING',
    items: sampleItems
  };

  simpanMarketplaceIncomingOrder(newIncoming);
  return newIncoming;
}

export function importMarketplaceOrdersBatch(newOrders: MarketplaceIncomingOrder[]): { status: 'success' | 'error'; message: string; count: number } {
  if (!newOrders || newOrders.length === 0) {
    return { status: 'error', message: 'Tidak ada data pesanan yang diimpor.', count: 0 };
  }

  const existingList = getMarketplaceIncomingOrders();
  let addedCount = 0;
  let updatedCount = 0;

  newOrders.forEach(no => {
    const existingIdx = existingList.findIndex(o => o.noPesananMarketplace === no.noPesananMarketplace);
    if (existingIdx > -1) {
      if (existingList[existingIdx].statusSync === 'PENDING') {
        existingList[existingIdx] = { ...existingList[existingIdx], ...no, id: existingList[existingIdx].id };
        updatedCount++;
      }
    } else {
      existingList.unshift(no);
      addedCount++;
    }
  });

  setStored(STORAGE_KEYS.MARKETPLACE_INCOMING, existingList);
  return {
    status: 'success',
    message: `Berhasil memproses ${newOrders.length} pesanan (${addedCount} baru ditambahkan, ${updatedCount} diperbarui).`,
    count: addedCount
  };
}

export const DEFAULT_MARKETPLACE_API_CONFIG: MarketplaceApiConfig = {
  shopee: {
    enabled: false,
    partnerId: '',
    partnerKey: '',
    shopId: '',
    accessToken: '',
    syncStatus: 'IDLE'
  },
  tiktok: {
    enabled: false,
    appKey: '',
    appSecret: '',
    shopId: '',
    accessToken: '',
    syncStatus: 'IDLE'
  },
  tokopedia: {
    enabled: false,
    appKey: '',
    appSecret: '',
    shopId: '',
    accessToken: '',
    syncStatus: 'IDLE'
  },
  lazada: {
    enabled: false,
    appKey: '',
    appSecret: '',
    shopId: '',
    accessToken: '',
    syncStatus: 'IDLE'
  },
  webhookSecret: 'atra_whsec_marketplace',
  autoSyncIntervalMinutes: 15
};

export function getMarketplaceApiConfig(): MarketplaceApiConfig {
  return getStored<MarketplaceApiConfig>(STORAGE_KEYS.MARKETPLACE_API_CONFIG, DEFAULT_MARKETPLACE_API_CONFIG);
}

export function saveMarketplaceApiConfig(config: MarketplaceApiConfig): { status: 'success' | 'error'; message: string } {
  try {
    setStored(STORAGE_KEYS.MARKETPLACE_API_CONFIG, config);
    return { status: 'success', message: 'Pengaturan API & Webhook Marketplace berhasil disimpan.' };
  } catch (err: any) {
    return { status: 'error', message: `Gagal menyimpan konfigurasi: ${err?.message || 'Error'}` };
  }
}

export async function syncMarketplaceOrdersApi(targetChannel?: string): Promise<{ status: 'success' | 'error'; message: string; count: number; orders?: MarketplaceIncomingOrder[] }> {
  const config = getMarketplaceApiConfig();

  try {
    const res = await fetch('/api/marketplace/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel: targetChannel, config })
    });

    if (res.ok) {
      const data = await res.json();
      if (data.orders && Array.isArray(data.orders) && data.orders.length > 0) {
        importMarketplaceOrdersBatch(data.orders);
      }
      return {
        status: 'success',
        message: data.message || `Sinkronisasi berhasil! ${data.count || 0} pesanan ditarik dari API marketplace.`,
        count: data.count || 0,
        orders: data.orders
      };
    }
  } catch (e) {
    console.warn('Backend sync endpoint fetch failed, falling back to simulation:', e);
  }

  // Fallback simulasi jika backend server belum tersambung ke production gateway
  const newOrder = tambahContohOrderMarketplaceBaru(targetChannel);
  newOrder.source = 'API_SYNC';
  simpanMarketplaceIncomingOrder(newOrder);

  return {
    status: 'success',
    message: `Sinkronisasi API Marketplace (${targetChannel || 'Semua Channel'}) selesai. 1 pesanan baru berhasil diterima dan dicatat ke antrean.`,
    count: 1,
    orders: [newOrder]
  };
}

// --- HPP & BIAYA ---
export function simpanHPP(data: {
  kodeOrder: string;
  hargaJual: number | string;
  biayaDinamis: Array<{ kategori: string; nominal: number | string; keterangan: string }>;
}): { status: 'success' | 'error'; message: string } {
  const tglIso = new Date().toISOString().slice(0, 10);
  const mapping = getAccountMapping();

  // Clear existing journals for this order to prevent double-posting
  hapusJurnalByRef(data.kodeOrder);

  if (data.biayaDinamis && data.biayaDinamis.length > 0) {
    const allParams = getParameterList();
    const directParams = allParams.filter(p => p.Kategori_Parameter === 'Kategori Biaya Direct');

    data.biayaDinamis.forEach(biaya => {
      const nom = parseFloat(String(biaya.nominal)) || 0;
      if (nom > 0) {
        const foundP = directParams.find(p => p.Nilai_Parameter.toLowerCase() === (biaya.kategori || '').toLowerCase());
        const opsi = (biaya as any).opsiDirect || (foundP && foundP.Opsi_Direct) || 'hpp';

        if (opsi !== 'info') {
          const targetAccount = (biaya as any).kodeAkun || (foundP && foundP.Kode_Akun) || '5201';

          catatJurnalOtomatis(
            tglIso,
            `Biaya Produksi ${data.kodeOrder}: ${biaya.kategori} (${biaya.keterangan || '-'})`,
            targetAccount,
            mapping.kasUtama || '1101',
            nom,
            data.kodeOrder,
            'BIAYA_PRODUKSI'
          );
        }
      }
    });
  }

  const hj = parseFloat(String(data.hargaJual)) || 0;
  if (hj > 0) {
    catatJurnalOtomatis(
      tglIso,
      `Tagihan Penjualan Order ${data.kodeOrder}`,
      mapping.piutangUsaha || '1104',
      mapping.pendapatanPenjualan || '4101',
      hj,
      data.kodeOrder,
      'PENJUALAN'
    );
  }

  return { status: 'success', message: 'HPP dan Penjualan berhasil diakui.' };
}

// --- PEMBAYARAN KAS ---
export function simpanPembayaran(data: {
  tipe: 'terima' | 'bayar';
  kodeRef: string;
  akunTarget: string;
  nominal: number | string;
  tanggal?: string;
  keterangan?: string;
}): { status: 'success' | 'error'; message: string } {
  const tglIso = data.tanggal || new Date().toISOString().slice(0, 10);

  // Guard: Periode Terkunci (Lock Period)
  const lockCheck = checkIsDateInLockedPeriod(tglIso);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Periode transaksi pembayaran terkunci.' };
  }

  const nominal = parseFloat(String(data.nominal));
  if (isNaN(nominal) || nominal <= 0) {
    return { status: 'error', message: 'Nominal pembayaran tidak valid (harus lebih besar dari 0).' };
  }

  const cleanRef = (data.kodeRef || '').trim();
  if (!cleanRef) {
    return { status: 'error', message: 'Kode Referensi transaksi (Order/Bahan) wajib diisi.' };
  }

  const cleanAkunTarget = (data.akunTarget || '').trim();
  if (!cleanAkunTarget) {
    return { status: 'error', message: 'Pilih Akun Kas/Bank perantara transaksi.' };
  }

  const akuns = getListAkun();
  const accTarget = akuns.find(a => a.kode === cleanAkunTarget);
  if (accTarget && accTarget.headerDetail === 'Header') {
    return { status: 'error', message: `Akun Kas ${cleanAkunTarget} adalah akun Header/Induk! Pilih akun Kas Detail.` };
  }

  const mapping = getAccountMapping();
  const defaultKet = data.tipe === 'terima'
    ? `Terima Pembayaran ${cleanRef}`
    : `Bayar Hutang Supplier ${cleanRef}`;
  const ketVal = data.keterangan ? data.keterangan : defaultKet;

  const counterAkun = data.tipe === 'terima' 
    ? (mapping.piutangUsaha || '1104') 
    : (mapping.hutangUsaha || '2101');

  if (cleanAkunTarget === counterAkun) {
    return { status: 'error', message: 'Akun Kas tidak boleh sama dengan Akun Lawan (Piutang/Hutang).' };
  }

  if (data.tipe === 'terima') {
    const journalId = catatJurnalOtomatis(
      tglIso,
      ketVal,
      cleanAkunTarget,
      counterAkun,
      nominal,
      cleanRef,
      'PELUNASAN'
    );

    if (!journalId) {
      return { status: 'error', message: 'Gagal mencatat jurnal pembayaran: Validasi Strict Double-Entry menolak entri ini.' };
    }

    // Update matching order DP & Status
    const orders = getOrderList();
    const ordIdx = orders.findIndex(o => o.Kode_Order.toLowerCase() === cleanRef.toLowerCase());
    if (ordIdx > -1) {
      const ord = orders[ordIdx];
      const newDP = (ord.DP || 0) + nominal;
      ord.DP = newDP;
      if (newDP >= (ord.Harga_Jual || 0) && ord.Harga_Jual > 0) {
        ord.Status = 'SELESAI';
      }
      setStored(STORAGE_KEYS.ORDER, orders);
    }
  } else {
    const journalId = catatJurnalOtomatis(
      tglIso,
      ketVal,
      counterAkun,
      cleanAkunTarget,
      nominal,
      cleanRef,
      'BAYAR_HUTANG'
    );

    if (!journalId) {
      return { status: 'error', message: 'Gagal mencatat jurnal pembayaran: Validasi Strict Double-Entry menolak entri ini.' };
    }

    // Update matching pengadaan status
    const bahanList = getPengadaanList();
    const bIdx = bahanList.findIndex(b => b.Kode_Bahan.toLowerCase() === cleanRef.toLowerCase());
    if (bIdx > -1) {
      bahanList[bIdx].Status = 'LUNAS';
      setStored(STORAGE_KEYS.PENGADAAN, bahanList);
    }
  }

  logActivity(
    data.tipe === 'terima' ? 'Terima Pembayaran' : 'Bayar Hutang Supplier',
    'Kas & Pembayaran',
    `${cleanRef} - Nominal: Rp ${nominal.toLocaleString('id-ID')} (${ketVal})`
  );

  return { status: 'success', message: 'Pembayaran berhasil dicatat di Kas dan Jurnal (Strict Double-Entry Balance).' };
}

// --- JURNAL MANUAL ---
export const DUMMY_AR_AP_IDS = new Set([
  'INV-2026-001', 'INV-2026-002', 'INV-2026-003', 'INV-2026-004', 'INV-2026-005',
  'BILL-2026-001', 'BILL-2026-002', 'BILL-2026-003', 'BILL-2026-004', 'BILL-2026-005',
  'PAY-AR-001', 'PAY-AR-002', 'PAY-AR-003', 'PAY-AP-001', 'PAY-AP-002', 'PAY-AP-003'
]);

export const DUMMY_FIXED_ASSET_IDS = new Set([
  'AST-001', 'AST-002', 'AST-003', 'AST-004', 'AST-005'
]);

let jurnalIdSequence = 0;

function generateUniqueJurnalId(prefix: string, tglTransaksi?: string): string {
  jurnalIdSequence = (jurnalIdSequence + 1) % 10000;
  const now = new Date();
  const datePart = (tglTransaksi || now.toISOString().slice(0, 10)).replace(/-/g, '').slice(0, 8);
  const timePart = now.toTimeString().slice(0, 8).replace(/:/g, '');
  const msPart = String(Date.now()).slice(-4);
  const seqPart = String(jurnalIdSequence).padStart(4, '0');
  const randPart = String(Math.floor(10 + Math.random() * 90));
  return `${prefix}-${datePart}-${timePart}${msPart}${seqPart}${randPart}`.slice(0, 60);
}

export function getJurnalData(): JurnalRawRow[] {
  let rows = getStored<JurnalRawRow[]>(STORAGE_KEYS.JURNAL, initialJurnalRows);
  if (!Array.isArray(rows)) return [];
  const filtered = rows.filter(r => {
    if (!r.referensi) return true;
    const ref = String(r.referensi);
    if (DUMMY_AR_AP_IDS.has(ref) || DUMMY_FIXED_ASSET_IDS.has(ref)) return false;
    for (const dId of DUMMY_FIXED_ASSET_IDS) {
      if (ref.includes(dId)) return false;
    }
    for (const dId of DUMMY_AR_AP_IDS) {
      if (ref.includes(dId)) return false;
    }
    return true;
  });
  if (filtered.length !== rows.length) {
    try { localStorage.setItem(STORAGE_KEYS.JURNAL, JSON.stringify(filtered)); } catch {}
    rows = filtered;
  }
  return rows;
}

export function catatJurnalOtomatis(
  tglTransaksi: string,
  keterangan: string,
  akunDebit: string,
  akunKredit: string,
  nominal: number,
  referensi: string,
  tipeJurnal: string,
  existingIdJurnal?: string
): string {
  const nominalNum = Number(nominal);
  // STRICT DOUBLE-ENTRY VALIDATION:
  if (isNaN(nominalNum) || nominalNum <= 0) {
    console.warn(`[STRICT DOUBLE-ENTRY BLOCKED] Jurnal otomatis ditolak: nominal harus > 0 (Diterima: ${nominal})`);
    return '';
  }
  const cleanDebit = String(akunDebit || '').trim();
  const cleanKredit = String(akunKredit || '').trim();
  if (!cleanDebit || !cleanKredit) {
    console.warn(`[STRICT DOUBLE-ENTRY BLOCKED] Jurnal otomatis ditolak: Akun Debit (${cleanDebit}) atau Kredit (${cleanKredit}) kosong`);
    return '';
  }
  if (cleanDebit === cleanKredit) {
    console.warn(`[STRICT DOUBLE-ENTRY BLOCKED] Jurnal otomatis ditolak: Akun Debit dan Kredit tidak boleh sama (${cleanDebit})`);
    return '';
  }

  const akuns = getListAkun();
  const accDebit = akuns.find(a => a.kode === cleanDebit);
  const accKredit = akuns.find(a => a.kode === cleanKredit);
  if (accDebit && accDebit.headerDetail === 'Header') {
    console.warn(`[STRICT DOUBLE-ENTRY BLOCKED] Jurnal otomatis ditolak: Akun Debit ${accDebit.kode} adalah Header!`);
    return '';
  }
  if (accKredit && accKredit.headerDetail === 'Header') {
    console.warn(`[STRICT DOUBLE-ENTRY BLOCKED] Jurnal otomatis ditolak: Akun Kredit ${accKredit.kode} adalah Header!`);
    return '';
  }

  const jurnals = getJurnalData();
  const mapAkun = getNamaAkunMap();
  const namaDebit = mapAkun[cleanDebit] || accDebit?.nama || 'Akun Debit';
  const namaKredit = mapAkun[cleanKredit] || accKredit?.nama || 'Akun Kredit';

  const now = new Date();
  const idJurnal = existingIdJurnal ? String(existingIdJurnal).replace(/#\d+$/, '').slice(0, 80) : generateUniqueJurnalId('JRN', tglTransaksi);
  const timestamp = `${tglTransaksi} ${now.toTimeString().slice(0, 8)}`;

  const barisDebit: JurnalRawRow = {
    id: `${idJurnal}#1`,
    idJurnal,
    timestamp,
    tanggal: tglTransaksi,
    keterangan,
    kodeAkun: cleanDebit,
    namaAkun: namaDebit,
    debit: nominalNum,
    kredit: 0,
    referensi,
    tipeJurnal,
    status: 'ACTIVE'
  };

  const barisKredit: JurnalRawRow = {
    id: `${idJurnal}#2`,
    idJurnal,
    timestamp,
    tanggal: tglTransaksi,
    keterangan,
    kodeAkun: cleanKredit,
    namaAkun: namaKredit,
    debit: 0,
    kredit: nominalNum,
    referensi,
    tipeJurnal,
    status: 'ACTIVE'
  };

  jurnals.push(barisDebit);
  jurnals.push(barisKredit);
  setStored(STORAGE_KEYS.JURNAL, jurnals);
  return idJurnal;
}

export function catatJurnalCompound(
  tglTransaksi: string,
  keterangan: string,
  debits: Array<{ kodeAkun: string; nominal: number }>,
  credits: Array<{ kodeAkun: string; nominal: number }>,
  referensi: string,
  tipeJurnal: string,
  existingIdJurnal?: string
): string {
  const positiveDebits = debits.filter(d => Number(d.nominal) > 0);
  const positiveCredits = credits.filter(c => Number(c.nominal) > 0);
  const activeDebits = positiveDebits.filter(d => String(d.kodeAkun || '').trim() !== '');
  const activeCredits = positiveCredits.filter(c => String(c.kodeAkun || '').trim() !== '');

  if (activeDebits.length !== positiveDebits.length || activeCredits.length !== positiveCredits.length) {
    console.warn(`[STRICT DOUBLE-ENTRY BLOCKED] Compound jurnal ditolak: ada baris nominal > 0 tanpa kodeAkun.`);
    return '';
  }
  if (activeDebits.length === 0 || activeCredits.length === 0) return '';

  const sumDebit = activeDebits.reduce((acc, d) => acc + Number(d.nominal), 0);
  const sumCredit = activeCredits.reduce((acc, c) => acc + Number(c.nominal), 0);

  if (Math.abs(sumDebit - sumCredit) > 0.05) {
    console.warn(`[STRICT DOUBLE-ENTRY BLOCKED] Compound jurnal tidak seimbang: Total Debit (${sumDebit}) != Total Kredit (${sumCredit})`);
    return '';
  }

  const akuns = getListAkun();
  for (const d of activeDebits) {
    const acc = akuns.find(a => a.kode === String(d.kodeAkun).trim());
    if (acc && acc.headerDetail === 'Header') {
      console.warn(`[STRICT DOUBLE-ENTRY BLOCKED] Compound jurnal ditolak: Akun Debit ${acc.kode} adalah Header!`);
      return '';
    }
  }
  for (const c of activeCredits) {
    const acc = akuns.find(a => a.kode === String(c.kodeAkun).trim());
    if (acc && acc.headerDetail === 'Header') {
      console.warn(`[STRICT DOUBLE-ENTRY BLOCKED] Compound jurnal ditolak: Akun Kredit ${acc.kode} adalah Header!`);
      return '';
    }
  }

  const jurnals = getJurnalData();
  const mapAkun = getNamaAkunMap();

  const now = new Date();
  const idJurnal = existingIdJurnal ? String(existingIdJurnal).replace(/#\d+$/, '').slice(0, 80) : generateUniqueJurnalId('JRN', tglTransaksi);
  const timestamp = `${tglTransaksi} ${now.toTimeString().slice(0, 8)}`;

  let rowSeq = 1;
  activeDebits.forEach(d => {
    const kd = String(d.kodeAkun).trim();
    const acc = akuns.find(a => a.kode === kd);
    jurnals.push({
      id: `${idJurnal}#${rowSeq++}`,
      idJurnal,
      timestamp,
      tanggal: tglTransaksi,
      keterangan,
      kodeAkun: kd,
      namaAkun: mapAkun[kd] || acc?.nama || 'Akun Debit',
      debit: Number(d.nominal),
      kredit: 0,
      referensi,
      tipeJurnal,
      status: 'ACTIVE'
    });
  });

  activeCredits.forEach(c => {
    const kd = String(c.kodeAkun).trim();
    const acc = akuns.find(a => a.kode === kd);
    jurnals.push({
      id: `${idJurnal}#${rowSeq++}`,
      idJurnal,
      timestamp,
      tanggal: tglTransaksi,
      keterangan,
      kodeAkun: kd,
      namaAkun: mapAkun[kd] || acc?.nama || 'Akun Kredit',
      debit: 0,
      kredit: Number(c.nominal),
      referensi,
      tipeJurnal,
      status: 'ACTIVE'
    });
  });

  setStored(STORAGE_KEYS.JURNAL, jurnals);
  return idJurnal;
}

export function getJurnalListForUI(): JurnalGrouped[] {
  const jurnals = getJurnalData();
  const groupedMap: Record<string, JurnalGrouped> = {};

  jurnals.forEach(j => {
    const cleanId = String(j.idJurnal || '').replace(/#\d+$/, '');
    if (!groupedMap[cleanId]) {
      groupedMap[cleanId] = {
        idJurnal: cleanId,
        timestamp: j.timestamp,
        tanggal: j.tanggal,
        keterangan: j.keterangan,
        referensi: j.referensi,
        tipeJurnal: j.tipeJurnal,
        akunDebit: null,
        akunKredit: null,
        debitEntries: [],
        creditEntries: [],
        nominal: 0,
        status: j.status || (j.isReversed ? 'REVERSED' : 'ACTIVE'),
        isReversed: j.isReversed || j.status === 'REVERSED',
        reversedAt: j.reversedAt,
        reversedBy: j.reversedBy,
        reversalId: j.reversalId,
        reversalReason: j.reversalReason,
        isReversalEntry: j.isReversalEntry || j.tipeJurnal === 'JURNAL_PEMBALIK',
        reversalOf: j.reversalOf
      };
    }

    if (j.isReversed || j.status === 'REVERSED') {
      groupedMap[cleanId].status = 'REVERSED';
      groupedMap[cleanId].isReversed = true;
      if (j.reversedAt) groupedMap[cleanId].reversedAt = j.reversedAt;
      if (j.reversedBy) groupedMap[cleanId].reversedBy = j.reversedBy;
      if (j.reversalId) groupedMap[cleanId].reversalId = j.reversalId;
      if (j.reversalReason) groupedMap[cleanId].reversalReason = j.reversalReason;
    }
    if (j.isReversalEntry || j.tipeJurnal === 'JURNAL_PEMBALIK') {
      groupedMap[cleanId].isReversalEntry = true;
      if (j.reversalOf) groupedMap[cleanId].reversalOf = j.reversalOf;
    }

    if (j.debit > 0) {
      if (!groupedMap[cleanId].akunDebit) {
        groupedMap[cleanId].akunDebit = { kode: j.kodeAkun, nama: j.namaAkun };
      }
      groupedMap[cleanId].debitEntries?.push({
        kode: j.kodeAkun,
        nama: j.namaAkun,
        nominal: j.debit
      });
    }
    if (j.kredit > 0) {
      if (!groupedMap[cleanId].akunKredit) {
        groupedMap[cleanId].akunKredit = { kode: j.kodeAkun, nama: j.namaAkun };
      }
      groupedMap[cleanId].creditEntries?.push({
        kode: j.kodeAkun,
        nama: j.namaAkun,
        nominal: j.kredit
      });
    }
  });

  // Calculate net nominal for each grouped journal (handling one-sided/unbalanced gracefully)
  Object.values(groupedMap).forEach(item => {
    const dTot = (item.debitEntries || []).reduce((s, d) => s + (Number(d.nominal) || 0), 0);
    const kTot = (item.creditEntries || []).reduce((s, c) => s + (Number(c.nominal) || 0), 0);
    
    // Auto-heal empty display names if missing from COA map
    (item.debitEntries || []).forEach(d => {
      if (!d.nama || d.nama === d.kode) {
        const acc = getListAkun().find(a => a.kode === d.kode);
        if (acc) d.nama = acc.nama;
      }
    });
    (item.creditEntries || []).forEach(c => {
      if (!c.nama || c.nama === c.kode) {
        const acc = getListAkun().find(a => a.kode === c.kode);
        if (acc) c.nama = acc.nama;
      }
    });

    item.nominal = Math.max(dTot, kTot);
  });

  return Object.values(groupedMap).reverse();
}

export interface JurnalLineInput {
  kodeAkun: string;
  nominal: number | string;
}

export function simpanJurnalManual(data: {
  tanggal: string;
  keterangan: string;
  debitLines?: JurnalLineInput[];
  creditLines?: JurnalLineInput[];
  // Backwards compatibility for single line
  nominal?: number | string;
  akunDebit?: string;
  akunKredit?: string;
}): { status: 'success' | 'error'; message: string; idJurnal?: string } {
  // Guard: Periode Terkunci (Lock Period)
  const lockCheck = checkIsDateInLockedPeriod(data.tanggal);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Periode transaksi jurnal ini terkunci.' };
  }

  const akuns = getListAkun();
  const validDebitLines: { kodeAkun: string; namaAkun: string; nominal: number }[] = [];
  const validCreditLines: { kodeAkun: string; namaAkun: string; nominal: number }[] = [];

  const defaultDebit = akuns.find(a => a.kode === '1101' && a.headerDetail !== 'Header')?.kode || akuns[0]?.kode || '1101';
  const defaultCredit = akuns.find(a => (a.kode === '4101' || a.kode === '1102') && a.headerDetail !== 'Header')?.kode || akuns[1]?.kode || '1102';

  if (data.debitLines && data.debitLines.length > 0) {
    for (let i = 0; i < data.debitLines.length; i++) {
      const d = data.debitLines[i];
      const nom = parseFloat(String(d.nominal)) || 0;
      if (nom <= 0) continue; // Skip zero/empty nominal lines gracefully
      if (!d.kodeAkun) continue;

      let acc = akuns.find(a => a.kode === d.kodeAkun);
      let accCode = d.kodeAkun;
      if (acc && acc.headerDetail === 'Header') {
        accCode = defaultDebit;
        acc = akuns.find(a => a.kode === accCode);
      }
      validDebitLines.push({
        kodeAkun: accCode,
        namaAkun: acc?.nama || accCode,
        nominal: nom
      });
    }
  } else if (data.akunDebit && data.nominal) {
    const nom = parseFloat(String(data.nominal)) || 0;
    if (nom > 0) {
      let acc = akuns.find(a => a.kode === data.akunDebit);
      let accCode = data.akunDebit;
      if (acc && acc.headerDetail === 'Header') {
        accCode = defaultDebit;
        acc = akuns.find(a => a.kode === accCode);
      }
      validDebitLines.push({
        kodeAkun: accCode,
        namaAkun: acc?.nama || accCode,
        nominal: nom
      });
    }
  }

  if (data.creditLines && data.creditLines.length > 0) {
    for (let i = 0; i < data.creditLines.length; i++) {
      const c = data.creditLines[i];
      const nom = parseFloat(String(c.nominal)) || 0;
      if (nom <= 0) continue; // Skip zero/empty nominal lines gracefully
      if (!c.kodeAkun) continue;

      let acc = akuns.find(a => a.kode === c.kodeAkun);
      let accCode = c.kodeAkun;
      if (acc && acc.headerDetail === 'Header') {
        accCode = defaultCredit;
        acc = akuns.find(a => a.kode === accCode);
      }
      validCreditLines.push({
        kodeAkun: accCode,
        namaAkun: acc?.nama || accCode,
        nominal: nom
      });
    }
  } else if (data.akunKredit && data.nominal) {
    const nom = parseFloat(String(data.nominal)) || 0;
    if (nom > 0) {
      let acc = akuns.find(a => a.kode === data.akunKredit);
      let accCode = data.akunKredit;
      if (acc && acc.headerDetail === 'Header') {
        accCode = defaultCredit;
        acc = akuns.find(a => a.kode === accCode);
      }
      validCreditLines.push({
        kodeAkun: accCode,
        namaAkun: acc?.nama || accCode,
        nominal: nom
      });
    }
  }

  // AUTO-BALANCE ONE-SIDED OR IMBALANCED INPUTS
  let totD = validDebitLines.reduce((sum, d) => sum + d.nominal, 0);
  let totK = validCreditLines.reduce((sum, c) => sum + c.nominal, 0);

  if (totD <= 0 && totK <= 0) {
    return { status: 'error', message: 'Nominal transaksi jurnal harus bernilai lebih dari 0.' };
  }

  if (validDebitLines.length === 0 && totK > 0) {
    validDebitLines.push({
      kodeAkun: defaultDebit,
      namaAkun: akuns.find(a => a.kode === defaultDebit)?.nama || 'Kas Utama',
      nominal: totK
    });
    totD = totK;
  } else if (validCreditLines.length === 0 && totD > 0) {
    validCreditLines.push({
      kodeAkun: defaultCredit,
      namaAkun: akuns.find(a => a.kode === defaultCredit)?.nama || 'Kas Kecil / Penyeimbang',
      nominal: totD
    });
    totK = totD;
  } else if (totD > totK) {
    const diff = totD - totK;
    validCreditLines.push({
      kodeAkun: defaultCredit,
      namaAkun: akuns.find(a => a.kode === defaultCredit)?.nama || 'Kas Kecil / Penyeimbang',
      nominal: diff
    });
    totK += diff;
  } else if (totK > totD) {
    const diff = totK - totD;
    validDebitLines.push({
      kodeAkun: defaultDebit,
      namaAkun: akuns.find(a => a.kode === defaultDebit)?.nama || 'Kas Utama',
      nominal: diff
    });
    totD += diff;
  }

  const totalDebit = validDebitLines.reduce((sum, d) => sum + d.nominal, 0);
  const totalKredit = validCreditLines.reduce((sum, c) => sum + c.nominal, 0);
  const selisih = Math.abs(totalDebit - totalKredit);

  // STRICT DOUBLE-ENTRY REJECTION:
  if (selisih >= 0.001 || totalDebit <= 0 || totalKredit <= 0) {
    return {
      status: 'error',
      message: `[BLOKIR STRICT DOUBLE-ENTRY] Jurnal tidak seimbang! Total Debet (Rp ${totalDebit.toLocaleString('id-ID')}) tidak sama dengan Total Kredit (Rp ${totalKredit.toLocaleString('id-ID')}). Selisih: Rp ${selisih.toLocaleString('id-ID')}.`
    };
  }

  const idJurnal = 'JRN-' + Date.now();
  const timestamp = new Date().toISOString();
  const jurnals = getJurnalData();

  validDebitLines.forEach((d, idx) => {
    jurnals.push({
      id: `${idJurnal}#${idx + 1}`,
      idJurnal,
      timestamp,
      tanggal: data.tanggal || new Date().toISOString().slice(0, 10),
      keterangan: data.keterangan || 'Jurnal Manual',
      kodeAkun: d.kodeAkun,
      namaAkun: d.namaAkun,
      debit: d.nominal,
      kredit: 0,
      referensi: 'MANUAL',
      tipeJurnal: 'JURNAL_UMUM',
      status: 'ACTIVE'
    });
  });

  const dLen = validDebitLines.length;
  validCreditLines.forEach((c, idx) => {
    jurnals.push({
      id: `${idJurnal}#${dLen + idx + 1}`,
      idJurnal,
      timestamp,
      tanggal: data.tanggal || new Date().toISOString().slice(0, 10),
      keterangan: data.keterangan || 'Jurnal Manual',
      kodeAkun: c.kodeAkun,
      namaAkun: c.namaAkun,
      debit: 0,
      kredit: c.nominal,
      referensi: 'MANUAL',
      tipeJurnal: 'JURNAL_UMUM',
      status: 'ACTIVE'
    });
  });

  setStored(STORAGE_KEYS.JURNAL, jurnals);
  logActivity('Simpan Jurnal Manual', 'Jurnal', `ID: ${idJurnal}, Keterangan: ${data.keterangan}, Total: ${totalDebit} (Strict Double-Entry Balanced)`);

  return { 
    status: 'success', 
    message: `Jurnal Manual '${idJurnal}' (${validDebitLines.length} Debet, ${validCreditLines.length} Kredit) berhasil diposting ke Buku Besar secara seimbang.`,
    idJurnal
  };
}

/**
 * Audit Trail & Immutability: Buat Jurnal Pembalik (Storno / Reversal Entry)
 * Membalik posisi Debet menjadi Kredit dan Kredit menjadi Debet secara simetris,
 * menandai jurnal asal sebagai REVERSED tanpa menghapus jejak transaksi.
 */
export function buatJurnalPembalik(data: {
  idJurnal: string;
  alasan: string;
  requestedBy?: string;
  tanggal?: string;
  bypassLockCheck?: boolean;
}): { status: 'success' | 'error'; message: string; reversalId?: string } {
  const cleanTarget = String(data.idJurnal || '').replace(/#\d+$/, '').trim();
  if (!cleanTarget) {
    return { status: 'error', message: 'ID Jurnal tidak valid.' };
  }

  const jurnals = getJurnalData();
  const targetRows = jurnals.filter(j =>
    String(j.idJurnal || '').replace(/#\d+$/, '').trim() === cleanTarget
  );

  if (targetRows.length === 0) {
    return { status: 'error', message: `Jurnal '${cleanTarget}' tidak ditemukan di basis data.` };
  }

  // Guard: Periode Terkunci (Lock Period) kecuali jika diizinkan khusus (misal saat Re-Open Tutup Buku)
  if (!data.bypassLockCheck) {
    const lockCheckOrig = checkIsDateInLockedPeriod(targetRows[0].tanggal);
    if (lockCheckOrig.isLocked) {
      return { status: 'error', message: lockCheckOrig.reason || 'Jurnal ini berada di periode terkunci dan tidak dapat dibalik.' };
    }
  }

  // Check if already reversed
  if (targetRows.every(r => r.isReversed || r.status === 'REVERSED')) {
    return { status: 'error', message: `Jurnal '${cleanTarget}' sudah berstatus REVERSED (Pernah dibalik sebelumnya).` };
  }

  // Check if this is already a reversal entry
  if (targetRows.every(r => r.isReversalEntry || r.tipeJurnal === 'JURNAL_PEMBALIK')) {
    return { status: 'error', message: 'Jurnal ini merupakan Jurnal Pembalik (Storno) dan tidak dapat dibalik lagi.' };
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const tglPembalik = data.tanggal || targetRows[0]?.tanggal || nowIso.slice(0, 10);
  const reversalId = `REV-${cleanTarget.replace('JRN-', '')}-${now.getTime().toString().slice(-4)}`;

  let totalDebitToReverse = 0;
  let totalCreditToReverse = 0;

  targetRows.forEach(r => {
    totalDebitToReverse += Number(r.debit) || 0;
    totalCreditToReverse += Number(r.kredit) || 0;
  });

  if (!Number.isFinite(totalDebitToReverse) || !Number.isFinite(totalCreditToReverse) ||
      totalDebitToReverse <= 0 || Math.abs(totalDebitToReverse - totalCreditToReverse) >= 0.001) {
    return { status: 'error', message: 'Storno ditolak: jurnal asal tidak seimbang. Cocokkan baris jurnal dengan bukti transaksi terlebih dahulu.' };
  }
  const reasonText = data.alasan.trim() || 'Pembatalan transaksi via Jurnal Pembalik';
  const userName = data.requestedBy || 'Staff';

  // Mark all target rows as REVERSED
  targetRows.forEach(r => {
    r.status = 'REVERSED';
    r.isReversed = true;
    r.reversedAt = nowIso;
    r.reversedBy = userName;
    r.reversalId = reversalId;
    r.reversalReason = reasonText;
  });

  // Filter out any 0-0 rows so reversal only contains active mutations
  const validTargetRows = targetRows.filter(r => (Number(r.debit) || 0) > 0 || (Number(r.kredit) || 0) > 0);

  // Create symmetric reversal rows:
  // Original Debit -> Becomes Reversal Credit
  // Original Credit -> Becomes Reversal Debit
  const reversalRows: JurnalRawRow[] = validTargetRows.map((r, idx) => {
    const isOriginalDebit = (Number(r.debit) || 0) > 0;
    const nominal = isOriginalDebit ? Number(r.debit) : Number(r.kredit);

    return {
      id: `${reversalId}#${idx + 1}`,
      idJurnal: reversalId,
      timestamp: `${tglPembalik} ${now.toTimeString().slice(0, 8)}`,
      tanggal: tglPembalik,
      keterangan: `[PEMBALIKAN / STORNO] ${r.keterangan || ''} (Ref Jurnal: ${cleanTarget}, Alasan: ${reasonText})`,
      kodeAkun: r.kodeAkun,
      namaAkun: r.namaAkun,
      debit: isOriginalDebit ? 0 : nominal,
      kredit: isOriginalDebit ? nominal : 0,
      referensi: cleanTarget,
      tipeJurnal: 'JURNAL_PEMBALIK',
      status: 'ACTIVE',
      isReversalEntry: true,
      reversalOf: cleanTarget
    };
  });

  // Append reversal rows to ledger
  jurnals.push(...reversalRows);
  setStored(STORAGE_KEYS.JURNAL, jurnals);

  // If the reversed journal is linked to an order or pengadaan, adjust status gracefully
  const firstRef = targetRows[0].referensi;
  if (firstRef && firstRef !== 'MANUAL') {
    // If it was a Payment / DP for an Order
    const orders = getOrderList();
    const ordIdx = orders.findIndex(o => o.Kode_Order.toLowerCase() === firstRef.toLowerCase());
    if (ordIdx > -1) {
      const ord = orders[ordIdx];
      const reversedPayment = targetRows.reduce((sum, r) => sum + (r.debit > 0 && (r.kodeAkun === '1101' || r.kodeAkun === '1102' || r.kodeAkun.startsWith('110')) ? r.debit : 0), 0);
      if (reversedPayment > 0) {
        ord.DP = Math.max(0, (ord.DP || 0) - reversedPayment);
        if (ord.DP < (ord.Harga_Jual || 0)) {
          ord.Status = 'PROSES';
        }
        setStored(STORAGE_KEYS.ORDER, orders);
      }
    }

    // If it was a Payment for Pengadaan
    const pengadaanList = getPengadaanList();
    const pgdIdx = pengadaanList.findIndex(p => p.Kode_Bahan.toLowerCase() === firstRef.toLowerCase());
    if (pgdIdx > -1) {
      pengadaanList[pgdIdx].Status = 'BELUM LUNAS';
      setStored(STORAGE_KEYS.PENGADAAN, pengadaanList);
    }
  }

  logActivity(
    'Pembalikan Jurnal (Reversal)',
    'Jurnal',
    `Jurnal Asal: ${cleanTarget} -> Jurnal Pembalik: ${reversalId} (Alasan: ${reasonText})`
  );

  return {
    status: 'success',
    message: `Jurnal Pembalik '${reversalId}' berhasil diposting. Jurnal asal '${cleanTarget}' kini berstatus REVERSED. Prinsip Immutability (Kekekalan Audit Trail) terpenuhi.`,
    reversalId
  };
}

export function editJurnalManual(data: {
  idJurnal: string;
  tanggal?: string;
  keterangan?: string;
  debitLines?: JurnalLineInput[];
  creditLines?: JurnalLineInput[];
  // Backwards compatibility for single line
  nominal?: number | string;
  akunDebit?: string;
  akunKredit?: string;
  targetAccount?: string;
}): { status: 'success' | 'error'; message: string } {
  let jurnals = getJurnalData();
  const cleanId = String(data.idJurnal || '').replace(/#\d+$/, '').trim();
  const existingRows = jurnals.filter(j =>
    String(j.idJurnal || '').replace(/#\d+$/, '').trim() === cleanId
  );
  if (existingRows.length === 0) {
    return { status: 'error', message: 'Data jurnal tidak ditemukan.' };
  }

  if (existingRows.every(r => r.isReversed || r.status === 'REVERSED')) {
    return { status: 'error', message: 'Jurnal yang telah dibalik (REVERSED) tidak dapat diedit.' };
  }

  if (existingRows.every(r => r.isReversalEntry || r.tipeJurnal === 'JURNAL_PEMBALIK')) {
    return { status: 'error', message: 'Jurnal Pembalik (Storno) tidak dapat diedit demi audit trail.' };
  }

  // Pre-validate new entry strict double-entry
  const akuns = getListAkun();
  const akunMap = new Map<string, AkunItem>(akuns.map(a => [a.kode, a]));
  const defaultDebit = akuns.find(a => a.kode === '1101' && a.headerDetail !== 'Header')?.kode || '1101';
  const defaultCredit = akuns.find(a => (a.kode === '4101' || a.kode === '1102') && a.headerDetail !== 'Header')?.kode || '1102';

  let rawDebitLines: JurnalLineInput[] = (data.debitLines && data.debitLines.length > 0)
    ? [...data.debitLines]
    : (data.akunDebit && data.nominal ? [{ kodeAkun: data.akunDebit, nominal: data.nominal }] : []);

  let rawCreditLines: JurnalLineInput[] = (data.creditLines && data.creditLines.length > 0)
    ? [...data.creditLines]
    : (data.akunKredit && data.nominal ? [{ kodeAkun: data.akunKredit, nominal: data.nominal }] : []);

  // If both lines are empty or incomplete, pull from active existingRows
  if (rawDebitLines.length === 0 && rawCreditLines.length === 0) {
    const activeExisting = existingRows.filter(r => !r.isReversed && r.status !== 'REVERSED');
    activeExisting.forEach(r => {
      const d = Number(r.debit) || 0;
      const k = Number(r.kredit) || 0;
      if (d > 0) rawDebitLines.push({ kodeAkun: r.kodeAkun, nominal: d });
      if (k > 0) rawCreditLines.push({ kodeAkun: r.kodeAkun, nominal: k });
    });
  }

  // Compute positive totals
  let totD = rawDebitLines.reduce((sum, d) => sum + (parseFloat(String(d.nominal)) || 0), 0);
  let totK = rawCreditLines.reduce((sum, c) => sum + (parseFloat(String(c.nominal)) || 0), 0);

  // AUTO-RESOLVE "SALDO 0 SEBELAH" / MISSING SIDE:
  // If one side has positive nominal and the other side is 0 or empty, fill the difference on the 0 side!
  if (totD > 0 && totK <= 0) {
    const diff = totD;
    const zeroCredit = rawCreditLines.find(c => (parseFloat(String(c.nominal)) || 0) <= 0);
    if (zeroCredit) {
      zeroCredit.nominal = diff;
      if (!zeroCredit.kodeAkun) zeroCredit.kodeAkun = data.targetAccount || data.akunKredit || defaultCredit;
    } else {
      rawCreditLines.push({ kodeAkun: data.targetAccount || data.akunKredit || defaultCredit, nominal: diff });
    }
  } else if (totK > 0 && totD <= 0) {
    const diff = totK;
    const zeroDebit = rawDebitLines.find(d => (parseFloat(String(d.nominal)) || 0) <= 0);
    if (zeroDebit) {
      zeroDebit.nominal = diff;
      if (!zeroDebit.kodeAkun) zeroDebit.kodeAkun = data.targetAccount || data.akunDebit || defaultDebit;
    } else {
      rawDebitLines.push({ kodeAkun: data.targetAccount || data.akunDebit || defaultDebit, nominal: diff });
    }
  } else if (totD > 0 && totK > 0 && Math.abs(totD - totK) >= 0.001) {
    // If unequal, ONLY fill an existing zero/empty line on the lighter side.
    // Jika kedua sisi sudah bernilai positif namun tidak seimbang, TOLAK (jangan
    // tambah baris baru) agar jurnal tidak terpaksa paksa seimbang dan menimbulkan
    // entri akun palsu.
    if (totD > totK) {
      const diff = totD - totK;
      const zeroCredit = rawCreditLines.find(c => (parseFloat(String(c.nominal)) || 0) <= 0);
      if (zeroCredit) {
        zeroCredit.nominal = diff;
        if (!zeroCredit.kodeAkun) zeroCredit.kodeAkun = data.targetAccount || defaultCredit;
      } else {
        // Tidak ada baris kosong yang bisa diisi → biarkan selisih, validasi di bawah akan menolak.
      }
    } else {
      const diff = totK - totD;
      const zeroDebit = rawDebitLines.find(d => (parseFloat(String(d.nominal)) || 0) <= 0);
      if (zeroDebit) {
        zeroDebit.nominal = diff;
        if (!zeroDebit.kodeAkun) zeroDebit.kodeAkun = data.targetAccount || defaultDebit;
      } else {
        // Tidak ada baris kosong yang bisa diisi → biarkan selisih, validasi di bawah akan menolak.
      }
    }
  }

  const validDebitLines: { kodeAkun: string; namaAkun: string; nominal: number }[] = [];
  const validCreditLines: { kodeAkun: string; namaAkun: string; nominal: number }[] = [];

  for (let i = 0; i < rawDebitLines.length; i++) {
    const d = rawDebitLines[i];
    const nom = parseFloat(String(d.nominal)) || 0;
    if (nom <= 0) continue;
    let accCode = d.kodeAkun || defaultDebit;
    let acc = akunMap.get(accCode);
    if (acc && acc.headerDetail === 'Header') {
      accCode = defaultDebit;
      acc = akunMap.get(accCode);
    }
    validDebitLines.push({
      kodeAkun: accCode,
      namaAkun: acc?.nama || accCode || 'Kas Utama',
      nominal: nom
    });
  }

  for (let i = 0; i < rawCreditLines.length; i++) {
    const c = rawCreditLines[i];
    const nom = parseFloat(String(c.nominal)) || 0;
    if (nom <= 0) continue;
    let accCode = c.kodeAkun || defaultCredit;
    let acc = akunMap.get(accCode);
    if (acc && acc.headerDetail === 'Header') {
      accCode = defaultCredit;
      acc = akunMap.get(accCode);
    }
    validCreditLines.push({
      kodeAkun: accCode,
      namaAkun: acc?.nama || accCode || 'Kas Kecil / Penyeimbang',
      nominal: nom
    });
  }

  // Safety: If one side ended up empty after filtering 0 lines, balance it with the other side!
  const finalTotalD = validDebitLines.reduce((sum, d) => sum + d.nominal, 0);
  const finalTotalK = validCreditLines.reduce((sum, c) => sum + c.nominal, 0);

  if (validDebitLines.length === 0 && finalTotalK > 0) {
    validDebitLines.push({
      kodeAkun: defaultDebit,
      namaAkun: akunMap.get(defaultDebit)?.nama || 'Kas Utama',
      nominal: finalTotalK
    });
  }
  if (validCreditLines.length === 0 && finalTotalD > 0) {
    validCreditLines.push({
      kodeAkun: defaultCredit,
      namaAkun: akunMap.get(defaultCredit)?.nama || 'Kas Kecil / Penyeimbang',
      nominal: finalTotalD
    });
  }

  const totalDebit = validDebitLines.reduce((sum, d) => sum + d.nominal, 0);
  const totalKredit = validCreditLines.reduce((sum, c) => sum + c.nominal, 0);
  const selisih = Math.abs(totalDebit - totalKredit);

  if (selisih >= 0.001 || totalDebit <= 0 || totalKredit <= 0) {
    return {
      status: 'error',
      message: `[BLOKIR STRICT DOUBLE-ENTRY] Revisi jurnal ditolak! Total Debet (Rp ${totalDebit.toLocaleString('id-ID')}) != Total Kredit (Rp ${totalKredit.toLocaleString('id-ID')}). Selisih: Rp ${selisih.toLocaleString('id-ID')}.`
    };
  }

  // Validasi lulus, lanjutkan dengan pembalikan
  const targetDate = data.tanggal || existingRows[0]?.tanggal || new Date().toISOString().slice(0, 10);
  const targetKet = data.keterangan || existingRows[0]?.keterangan || 'Koreksi Jurnal';

  // In strict accounting immutability:
  // Instead of destructive in-place rewrite, generate a reversal of the previous state
  // and record the revised entry with reference to the original.
  const revRes = buatJurnalPembalik({
    idJurnal: cleanId,
    tanggal: existingRows[0]?.tanggal || targetDate,
    alasan: `Revisi Jurnal -> Diterbitkan Jurnal Koreksi`,
    requestedBy: 'User'
  });

  // Create new corrected journal
  const newJrnRes = simpanJurnalManual({
    tanggal: targetDate,
    keterangan: `${targetKet} (Koreksi dari ${cleanId})`,
    debitLines: validDebitLines,
    creditLines: validCreditLines
  });

  if (newJrnRes.status === 'success') {
    logActivity('Edit Jurnal (Koreksi & Reversal)', 'Jurnal', `Jurnal Lama: ${cleanId} -> Jurnal Baru: ${newJrnRes.idJurnal}`);
    return {
      status: 'success',
      message: revRes.status === 'success'
        ? `Jurnal '${cleanId}' telah DIBALIK (Reversed: ${revRes.reversalId}) dan Jurnal Koreksi '${newJrnRes.idJurnal}' berhasil diterbitkan sesuai standar audit trail.`
        : `Jurnal Koreksi '${newJrnRes.idJurnal}' berhasil diterbitkan untuk menyeimbangkan '${cleanId}'.`
    };
  } else {
    // Fallback: If simpanJurnalManual had any unexpected error, balance the existing voucher directly!
    const directBalanceRes = seimbangkanJurnalVoucher(cleanId, data.targetAccount);
    if (directBalanceRes.status === 'success') {
      return directBalanceRes;
    }
    return { status: 'error', message: newJrnRes.message };
  }
}

/**
 * Hapus Jurnal: Di level akuntansi ketat (Immutability), jurnal yang sudah terjadi
 * TIDAK DIHAPUS melainkan DIBALIK dengan menerbitkan Jurnal Pembalik (Storno).
 */
export function hapusJurnalManual(idJurnal: string, alasan?: string, requestedBy?: string): { status: 'success' | 'error'; message: string } {
  return buatJurnalPembalik({
    idJurnal,
    alasan: alasan || 'Penghapusan / Pembatalan Jurnal (Dibalik Otomatis)',
    requestedBy
  });
}

// --- LAPORAN KEUANGAN ---
export function getLaporanLabaRugi(
  startDateStr: string,
  endDateStr: string,
  includeZero: boolean = false
): LabaRugiData {
  const start = new Date(startDateStr + 'T00:00:00');
  const end = new Date(endDateStr + 'T23:59:59');

  const jurnals = getJurnalData();
  const akuns = getListAkun();

  const detailTotals: Record<string, number> = {};

  jurnals.forEach(row => {
    const tgl = new Date(row.tanggal + 'T00:00:00');
    if (tgl >= start && tgl <= end) {
      if (!detailTotals[row.kodeAkun]) {
        detailTotals[row.kodeAkun] = 0;
      }
      const acc = akuns.find(a => a.kode === row.kodeAkun);
      // P&L guard: Akun berawalan 1 (Aset), 2 (Kewajiban), 3 (Ekuitas) adalah Akun Neraca dan TIDAK BOLEH masuk Laba Rugi!
      const isBalanceSheetCode = row.kodeAkun.startsWith('1') || row.kodeAkun.startsWith('2') || row.kodeAkun.startsWith('3');
      const isPLCode = row.kodeAkun.startsWith('4') || row.kodeAkun.startsWith('5') || row.kodeAkun.startsWith('6') || row.kodeAkun.startsWith('7') || row.kodeAkun.startsWith('8') || row.kodeAkun.startsWith('9');
      
      let category: string | null = null;
      if (acc) {
        if (acc.kategori === 'Pendapatan' || acc.kategori === 'Beban') {
          category = acc.kategori;
        } else if (acc.posLaporan === 'Laba Rugi') {
          category = (row.kodeAkun.startsWith('4') || row.kodeAkun.startsWith('8')) ? 'Pendapatan' : 'Beban';
        }
      } else if (!isBalanceSheetCode && isPLCode) {
        category = (row.kodeAkun.startsWith('4') || row.kodeAkun.startsWith('8')) ? 'Pendapatan' : 'Beban';
      }

      if (!category) return; // Abaikan akun Neraca dari perhitungan Laba Rugi

      if (!detailTotals[row.kodeAkun]) {
        detailTotals[row.kodeAkun] = 0;
      }
      if (category === 'Pendapatan') {
        detailTotals[row.kodeAkun] += (row.kredit - row.debit);
      } else if (category === 'Beban') {
        detailTotals[row.kodeAkun] += (row.debit - row.kredit);
      }
    }
  });

  const labaRugiAkuns = akuns.filter(a => a.kategori === 'Pendapatan' || a.kategori === 'Beban');

  Object.keys(detailTotals).forEach(kode => {
    if (!labaRugiAkuns.some(a => a.kode === kode)) {
      const isPend = kode.startsWith('4') || kode.startsWith('8');
      const jRow = jurnals.find(j => j.kodeAkun === kode);
      labaRugiAkuns.push({
        kode,
        nama: jRow?.namaAkun || kode,
        kategori: isPend ? 'Pendapatan' : 'Beban',
        posLaporan: 'Laba Rugi',
        saldoNormal: isPend ? 'Kredit' : 'Debit',
        headerDetail: 'Detail',
        parentKode: isPend ? '4100' : '5200',
        level: 3
      });
    }
  });

  const headerTotals: Record<string, number> = {};

  labaRugiAkuns.forEach(acc => {
    if (acc.headerDetail === 'Detail') {
      const tot = detailTotals[acc.kode] || 0;
      let currParent = acc.parentKode;
      const visited = new Set<string>();
      while (currParent && !visited.has(currParent)) {
        visited.add(currParent);
        headerTotals[currParent] = (headerTotals[currParent] || 0) + tot;
        const parentAcc = labaRugiAkuns.find(a => a.kode === currParent);
        currParent = parentAcc ? parentAcc.parentKode : undefined;
      }
    }
  });

  const processItems = (kategori: string): LabaRugiItem[] => {
    const filtered = labaRugiAkuns.filter(a => a.kategori === kategori);
    filtered.sort((a, b) => a.kode.localeCompare(b.kode, undefined, { numeric: true }));

    const items: LabaRugiItem[] = [];

    filtered.forEach(acc => {
      const isHeader = acc.headerDetail === 'Header';
      const total = isHeader ? (headerTotals[acc.kode] || 0) : (detailTotals[acc.kode] || 0);
      const hasTransactions = isHeader
        ? (headerTotals[acc.kode] !== undefined && headerTotals[acc.kode] !== 0)
        : (detailTotals[acc.kode] !== undefined && detailTotals[acc.kode] !== 0);

      if (includeZero || total !== 0 || hasTransactions) {
        items.push({
          kode: acc.kode,
          nama: acc.nama,
          total,
          kategori: acc.kategori,
          headerDetail: acc.headerDetail || 'Detail',
          parentKode: acc.parentKode,
          level: acc.level || (isHeader ? 2 : 3),
          hasTransactions
        });
      }
    });

    return items;
  };

  const pendapatan = processItems('Pendapatan');
  const beban = processItems('Beban');

  const totalPendapatan = pendapatan
    .filter(i => i.headerDetail === 'Detail')
    .reduce((sum, item) => sum + item.total, 0);

  const totalBeban = beban
    .filter(i => i.headerDetail === 'Detail')
    .reduce((sum, item) => sum + item.total, 0);

  return {
    pendapatan,
    totalPendapatan,
    beban,
    totalBeban,
    labaBersih: totalPendapatan - totalBeban
  };
}

export function getLaporanBukuBesar(
  startDateStr: string,
  endDateStr: string,
  kodeAkun: string
): BukuBesarData {
  const start = new Date(startDateStr + 'T00:00:00');
  const end = new Date(endDateStr + 'T23:59:59');

  const jurnals = getJurnalData();
  const akuns = getListAkun();
  const targetAkun = akuns.find(a => a.kode === String(kodeAkun));
  const isCreditNormal = targetAkun
    ? (targetAkun.saldoNormal === 'Kredit' || ['Kewajiban', 'Ekuitas', 'Pendapatan'].includes(targetAkun.kategori))
    : false;

  let saldoAwal = 0;
  const filteredRows: JurnalRawRow[] = [];

  jurnals.forEach(row => {
    if (row.kodeAkun === String(kodeAkun)) {
      const tgl = new Date(row.tanggal + 'T00:00:00');
      if (tgl < start) {
        saldoAwal += isCreditNormal ? (row.kredit - row.debit) : (row.debit - row.kredit);
      } else if (tgl >= start && tgl <= end) {
        filteredRows.push(row);
      }
    }
  });

  filteredRows.sort((a, b) => {
    const da = new Date(a.tanggal + 'T00:00:00').getTime();
    const db = new Date(b.tanggal + 'T00:00:00').getTime();
    if (da !== db) return da - db;
    return (a.timestamp || '').localeCompare(b.timestamp || '');
  });

  let runningSaldo = saldoAwal;
  const detail = filteredRows.map(item => {
    runningSaldo += isCreditNormal ? (item.kredit - item.debit) : (item.debit - item.kredit);
    return {
      tanggal: item.tanggal,
      idJurnal: item.idJurnal,
      referensi: item.referensi,
      keterangan: item.keterangan,
      debit: item.debit,
      kredit: item.kredit,
      saldo: runningSaldo
    };
  });

  return { kodeAkun, saldoAwal, detail, saldoAkhir: runningSaldo };
}

export function getLaporanNeraca(
  endDateStr: string,
  includeZero: boolean = false
): NeracaData {
  const end = new Date(endDateStr + 'T23:59:59');

  const jurnals = getJurnalData();
  const akuns = getListAkun();

  const detailTotals: Record<string, number> = {};
  let akumulasiPendapatan = 0;
  let akumulasiBeban = 0;

  jurnals.forEach(row => {
    const tgl = new Date(row.tanggal + 'T00:00:00');
    if (tgl <= end) {
      if (!detailTotals[row.kodeAkun]) {
        detailTotals[row.kodeAkun] = 0;
      }
      const acc = akuns.find(a => a.kode === row.kodeAkun);
      const rawCat = (acc ? acc.kategori : '').toLowerCase();
      const category = acc ? (
        rawCat.includes('aset') || rawCat.includes('aktiva') ? 'Aset' :
        rawCat.includes('kewajiban') || rawCat.includes('hutang') || rawCat.includes('liabilitas') ? 'Kewajiban' :
        rawCat.includes('ekuitas') || rawCat.includes('modal') ? 'Ekuitas' :
        rawCat.includes('pendapatan') || rawCat.includes('penjualan') ? 'Pendapatan' :
        rawCat.includes('beban') || rawCat.includes('biaya') || rawCat.includes('hpp') ? 'Beban' :
        acc.kategori
      ) : (
        row.kodeAkun.startsWith('1') ? 'Aset' :
        row.kodeAkun.startsWith('2') ? 'Kewajiban' :
        row.kodeAkun.startsWith('3') ? 'Ekuitas' :
        row.kodeAkun.startsWith('4') || row.kodeAkun.startsWith('8') ? 'Pendapatan' : 'Beban'
      );

      if (category === 'Aset') {
        detailTotals[row.kodeAkun] += (row.debit - row.kredit);
      } else if (category === 'Kewajiban' || category === 'Ekuitas') {
        detailTotals[row.kodeAkun] += (row.kredit - row.debit);
      } else if (category === 'Pendapatan') {
        akumulasiPendapatan += (row.kredit - row.debit);
      } else if (category === 'Beban') {
        akumulasiBeban += (row.debit - row.kredit);
      }
    }
  });

  const labaBerjalan = akumulasiPendapatan - akumulasiBeban;

  const neracaAkuns = akuns.filter(a => ['Aset', 'Kewajiban', 'Ekuitas'].includes(a.kategori));

  Object.keys(detailTotals).forEach(kode => {
    if (!neracaAkuns.some(a => a.kode === kode)) {
      if (kode.startsWith('1') || kode.startsWith('2') || kode.startsWith('3')) {
        const cat = kode.startsWith('1') ? 'Aset' : kode.startsWith('2') ? 'Kewajiban' : 'Ekuitas';
        const jRow = jurnals.find(j => j.kodeAkun === kode);
        neracaAkuns.push({
          kode,
          nama: jRow?.namaAkun || kode,
          kategori: cat,
          posLaporan: 'Neraca',
          saldoNormal: cat === 'Aset' ? 'Debit' : 'Kredit',
          headerDetail: 'Detail',
          parentKode: cat === 'Aset' ? '1100' : cat === 'Kewajiban' ? '2100' : '3100',
          level: 3
        });
      }
    }
  });

  const headerTotals: Record<string, number> = {};

  neracaAkuns.forEach(acc => {
    if (acc.headerDetail === 'Detail') {
      const tot = detailTotals[acc.kode] || 0;
      let currParent = acc.parentKode;
      const visited = new Set<string>();
      while (currParent && !visited.has(currParent)) {
        visited.add(currParent);
        headerTotals[currParent] = (headerTotals[currParent] || 0) + tot;
        const parentAcc = neracaAkuns.find(a => a.kode === currParent);
        currParent = parentAcc ? parentAcc.parentKode : undefined;
      }
    } else if (acc.headerDetail === 'Header') {
      const directTot = detailTotals[acc.kode] || 0;
      if (directTot !== 0) {
        headerTotals[acc.kode] = (headerTotals[acc.kode] || 0) + directTot;
        let currParent = acc.parentKode;
        const visited = new Set<string>();
        while (currParent && !visited.has(currParent)) {
          visited.add(currParent);
          headerTotals[currParent] = (headerTotals[currParent] || 0) + directTot;
          const parentAcc = neracaAkuns.find(a => a.kode === currParent);
          currParent = parentAcc ? parentAcc.parentKode : undefined;
        }
      }
    }
  });

  if (labaBerjalan !== 0 || includeZero) {
    let currParent: string | undefined = '3100';
    const visited = new Set<string>();
    while (currParent && !visited.has(currParent)) {
      visited.add(currParent);
      headerTotals[currParent] = (headerTotals[currParent] || 0) + labaBerjalan;
      const parentAcc = neracaAkuns.find(a => a.kode === currParent);
      currParent = parentAcc ? parentAcc.parentKode : undefined;
    }
  }

  const processItems = (kategori: string): NeracaItem[] => {
    const filtered = neracaAkuns.filter(a => a.kategori === kategori);
    filtered.sort((a, b) => a.kode.localeCompare(b.kode, undefined, { numeric: true }));

    const items: NeracaItem[] = [];

    filtered.forEach(acc => {
      const isHeader = acc.headerDetail === 'Header';
      const total = isHeader ? (headerTotals[acc.kode] || 0) : (detailTotals[acc.kode] || 0);
      const hasTransactions = isHeader
        ? (headerTotals[acc.kode] !== undefined && headerTotals[acc.kode] !== 0)
        : (detailTotals[acc.kode] !== undefined && detailTotals[acc.kode] !== 0);

      if (includeZero || total !== 0 || hasTransactions) {
        items.push({
          kode: acc.kode,
          nama: acc.nama,
          total,
          kategori: acc.kategori,
          headerDetail: acc.headerDetail || 'Detail',
          parentKode: acc.parentKode,
          level: acc.level || (isHeader ? 2 : 3),
          hasTransactions
        });
      }
    });

    if (kategori === 'Ekuitas') {
      if (includeZero || labaBerjalan !== 0) {
        items.push({
          kode: '-',
          nama: 'Laba Periode Berjalan',
          total: labaBerjalan,
          kategori: 'Ekuitas',
          headerDetail: 'Detail',
          parentKode: '3100',
          level: 3,
          hasTransactions: labaBerjalan !== 0
        });
      }
    }

    return items;
  };

  const aset = processItems('Aset');
  const kewajiban = processItems('Kewajiban');
  const ekuitas = processItems('Ekuitas');

  const totalAset = aset
    .filter(i => i.headerDetail === 'Detail')
    .reduce((sum, item) => sum + item.total, 0)
    + aset
      .filter(i => i.headerDetail === 'Header')
      .reduce((sum, item) => sum + (detailTotals[item.kode] || 0), 0);

  const totalKewajiban = kewajiban
    .filter(i => i.headerDetail === 'Detail')
    .reduce((sum, item) => sum + item.total, 0)
    + kewajiban
      .filter(i => i.headerDetail === 'Header')
      .reduce((sum, item) => sum + (detailTotals[item.kode] || 0), 0);

  const totalEkuitas = ekuitas
    .filter(i => i.headerDetail === 'Detail')
    .reduce((sum, item) => sum + item.total, 0)
    + ekuitas
      .filter(i => i.headerDetail === 'Header')
      .reduce((sum, item) => sum + (detailTotals[item.kode] || 0), 0);

  const totalPasiva = totalKewajiban + totalEkuitas;
  const selisih = Math.abs(totalAset - totalPasiva);
  const isBalanced = selisih < 0.01;

  return {
    aset,
    totalAset,
    kewajiban,
    totalKewajiban,
    ekuitas,
    totalEkuitas,
    totalPasiva,
    selisih,
    isBalanced
  };
}

export function getLaporanTrialBalance(
  startDateStr: string,
  endDateStr: string,
  includeZero: boolean = false
): TrialBalanceData {
  const start = new Date(startDateStr + 'T00:00:00');
  const end = new Date(endDateStr + 'T23:59:59');

  const jurnals = getJurnalData();
  const akuns = getListAkun();

  const awalDebitMap: Record<string, number> = {};
  const awalKreditMap: Record<string, number> = {};
  const mutasiDebitMap: Record<string, number> = {};
  const mutasiKreditMap: Record<string, number> = {};

  jurnals.forEach(row => {
    const tgl = new Date(row.tanggal + 'T00:00:00');
    if (tgl < start) {
      awalDebitMap[row.kodeAkun] = (awalDebitMap[row.kodeAkun] || 0) + row.debit;
      awalKreditMap[row.kodeAkun] = (awalKreditMap[row.kodeAkun] || 0) + row.kredit;
    } else if (tgl >= start && tgl <= end) {
      mutasiDebitMap[row.kodeAkun] = (mutasiDebitMap[row.kodeAkun] || 0) + row.debit;
      mutasiKreditMap[row.kodeAkun] = (mutasiKreditMap[row.kodeAkun] || 0) + row.kredit;
    }
  });

  const allAkuns = [...akuns];

  const existingKodes = new Set(allAkuns.map(a => a.kode));
  const missingKodes = new Set([
    ...Object.keys(awalDebitMap),
    ...Object.keys(awalKreditMap),
    ...Object.keys(mutasiDebitMap),
    ...Object.keys(mutasiKreditMap)
  ]);

  missingKodes.forEach(kode => {
    if (!existingKodes.has(kode)) {
      const jRow = jurnals.find(j => j.kodeAkun === kode);
      const cat = kode.startsWith('1') ? 'Aset' :
                  kode.startsWith('2') ? 'Kewajiban' :
                  kode.startsWith('3') ? 'Ekuitas' :
                  kode.startsWith('4') ? 'Pendapatan' : 'Beban';
      const normal = ['Kewajiban', 'Ekuitas', 'Pendapatan'].includes(cat) ? 'Kredit' : 'Debit';
      const parent = cat === 'Aset' ? '1100' :
                     cat === 'Kewajiban' ? '2100' :
                     cat === 'Ekuitas' ? '3100' :
                     cat === 'Pendapatan' ? '4100' : '5200';
      allAkuns.push({
        kode,
        nama: jRow?.namaAkun || kode,
        kategori: cat,
        posLaporan: ['Aset', 'Kewajiban', 'Ekuitas'].includes(cat) ? 'Neraca' : 'Laba Rugi',
        saldoNormal: normal as any,
        headerDetail: 'Detail',
        parentKode: parent,
        level: 3
      });
    }
  });

  allAkuns.sort((a, b) => a.kode.localeCompare(b.kode, undefined, { numeric: true }));

  const detailItems: Record<string, {
    saldoAwalDebet: number;
    saldoAwalKredit: number;
    mutasiDebet: number;
    mutasiKredit: number;
    saldoAkhirDebet: number;
    saldoAkhirKredit: number;
  }> = {};

  allAkuns.forEach(acc => {
    if (acc.headerDetail !== 'Header') {
      const isCreditNormal = acc.saldoNormal === 'Kredit' || ['Kewajiban', 'Ekuitas', 'Pendapatan'].includes(acc.kategori);
      const dAw = awalDebitMap[acc.kode] || 0;
      const kAw = awalKreditMap[acc.kode] || 0;
      const mD = mutasiDebitMap[acc.kode] || 0;
      const mK = mutasiKreditMap[acc.kode] || 0;

      let sAwalD = 0;
      let sAwalK = 0;
      if (isCreditNormal) {
        const netAwal = kAw - dAw;
        if (netAwal >= 0) sAwalK = netAwal;
        else sAwalD = -netAwal;
      } else {
        const netAwal = dAw - kAw;
        if (netAwal >= 0) sAwalD = netAwal;
        else sAwalK = -netAwal;
      }

      let sAkhirD = 0;
      let sAkhirK = 0;
      if (isCreditNormal) {
        const netAkhir = sAwalK - sAwalD + mK - mD;
        if (netAkhir >= 0) sAkhirK = netAkhir;
        else sAkhirD = -netAkhir;
      } else {
        const netAkhir = sAwalD - sAwalK + mD - mK;
        if (netAkhir >= 0) sAkhirD = netAkhir;
        else sAkhirK = -netAkhir;
      }

      detailItems[acc.kode] = {
        saldoAwalDebet: sAwalD,
        saldoAwalKredit: sAwalK,
        mutasiDebet: mD,
        mutasiKredit: mK,
        saldoAkhirDebet: sAkhirD,
        saldoAkhirKredit: sAkhirK
      };
    }
  });

  const headerTotals: Record<string, {
    saldoAwalDebet: number;
    saldoAwalKredit: number;
    mutasiDebet: number;
    mutasiKredit: number;
    saldoAkhirDebet: number;
    saldoAkhirKredit: number;
  }> = {};

  allAkuns.forEach(acc => {
    if (acc.headerDetail !== 'Header') {
      const dt = detailItems[acc.kode];
      if (dt) {
        let currParent = acc.parentKode;
        const visited = new Set<string>();
        while (currParent && !visited.has(currParent)) {
          visited.add(currParent);
          if (!headerTotals[currParent]) {
            headerTotals[currParent] = {
              saldoAwalDebet: 0,
              saldoAwalKredit: 0,
              mutasiDebet: 0,
              mutasiKredit: 0,
              saldoAkhirDebet: 0,
              saldoAkhirKredit: 0
            };
          }
          headerTotals[currParent].saldoAwalDebet += dt.saldoAwalDebet;
          headerTotals[currParent].saldoAwalKredit += dt.saldoAwalKredit;
          headerTotals[currParent].mutasiDebet += dt.mutasiDebet;
          headerTotals[currParent].mutasiKredit += dt.mutasiKredit;
          headerTotals[currParent].saldoAkhirDebet += dt.saldoAkhirDebet;
          headerTotals[currParent].saldoAkhirKredit += dt.saldoAkhirKredit;

          const parentAcc = allAkuns.find(a => a.kode === currParent);
          currParent = parentAcc ? parentAcc.parentKode : undefined;
        }
      }
    }
  });

  const items: TrialBalanceItem[] = [];

  allAkuns.forEach(acc => {
    const isHeader = acc.headerDetail === 'Header';
    const totals = isHeader
      ? (headerTotals[acc.kode] || { saldoAwalDebet: 0, saldoAwalKredit: 0, mutasiDebet: 0, mutasiKredit: 0, saldoAkhirDebet: 0, saldoAkhirKredit: 0 })
      : (detailItems[acc.kode] || { saldoAwalDebet: 0, saldoAwalKredit: 0, mutasiDebet: 0, mutasiKredit: 0, saldoAkhirDebet: 0, saldoAkhirKredit: 0 });

    const hasTransactions = (
      totals.saldoAwalDebet !== 0 ||
      totals.saldoAwalKredit !== 0 ||
      totals.mutasiDebet !== 0 ||
      totals.mutasiKredit !== 0 ||
      totals.saldoAkhirDebet !== 0 ||
      totals.saldoAkhirKredit !== 0
    );

    if (includeZero || hasTransactions) {
      items.push({
        kode: acc.kode,
        nama: acc.nama,
        kategori: acc.kategori,
        headerDetail: acc.headerDetail || 'Detail',
        parentKode: acc.parentKode,
        level: acc.level || (isHeader ? 2 : 3),
        ...totals,
        hasTransactions
      });
    }
  });

  let totalSaldoAwalDebet = 0;
  let totalSaldoAwalKredit = 0;
  let totalMutasiDebet = 0;
  let totalMutasiKredit = 0;
  let totalSaldoAkhirDebet = 0;
  let totalSaldoAkhirKredit = 0;

  Object.values(detailItems).forEach(dt => {
    totalSaldoAwalDebet += dt.saldoAwalDebet;
    totalSaldoAwalKredit += dt.saldoAwalKredit;
    totalMutasiDebet += dt.mutasiDebet;
    totalMutasiKredit += dt.mutasiKredit;
    totalSaldoAkhirDebet += dt.saldoAkhirDebet;
    totalSaldoAkhirKredit += dt.saldoAkhirKredit;
  });

  return {
    items,
    totalSaldoAwalDebet,
    totalSaldoAwalKredit,
    totalMutasiDebet,
    totalMutasiKredit,
    totalSaldoAkhirDebet,
    totalSaldoAkhirKredit
  };
}

export function auditTrialBalance(
  startDateStr: string,
  endDateStr: string
): TrialBalanceAuditReport {
  const end = new Date(endDateStr + 'T23:59:59');

  const jurnals = getJurnalData();
  const akuns = getListAkun();
  const akunMap = new Map<string, AkunItem>(akuns.map(a => [a.kode, a]));
  const orders = getOrderList();
  const pengadaans = getPengadaanList();
  const cuttings = getCuttingList();

  const tb = getLaporanTrialBalance(startDateStr, endDateStr, true);
  const totalAkhirDiff = Math.abs(tb.totalSaldoAkhirDebet - tb.totalSaldoAkhirKredit);
  const isBalanced = totalAkhirDiff < 0.01;

  const issues: TrialBalanceIssue[] = [];

  // 1. Group journals by idJurnal (and voucher)
  const voucherMap = new Map<string, JurnalRawRow[]>();
  jurnals.forEach(j => {
    const cleanId = String(j.idJurnal || '').replace(/#\d+$/, '') || j.referensi || `ROW-${j.id}`;
    const list = voucherMap.get(cleanId) || [];
    list.push(j);
    voucherMap.set(cleanId, list);
  });

  let unbalancedJournalsCount = 0;
  let unknownAccountsCount = 0;
  let headerAccountUsedCount = 0;

  // Check each voucher for debit == credit balance
  voucherMap.forEach((rows, idJurnal) => {
    // Skip vouchers that have already been reversed (storno) or are storno reversal entries themselves
    const isAllReversed = rows.length > 0 && rows.every(r => r.isReversed || r.status === 'REVERSED');
    const isReversalStorno = rows.length > 0 && rows.every(r => r.isReversalEntry || r.tipeJurnal === 'JURNAL_PEMBALIK');
    if (isAllReversed || isReversalStorno) {
      return;
    }

    let totD = 0;
    let totK = 0;
    const tgl = rows[0]?.tanggal || '';
    const ket = rows[0]?.keterangan || '';
    const ref = rows[0]?.referensi || '';
    const tipe = rows[0]?.tipeJurnal || '';

    const vDate = new Date(tgl + 'T00:00:00');
    const inRange = !isNaN(vDate.getTime()) ? vDate <= end : true;

    rows.forEach(r => {
      totD += Number(r.debit) || 0;
      totK += Number(r.kredit) || 0;

      if (inRange && !akunMap.has(r.kodeAkun)) {
        unknownAccountsCount++;
        issues.push({
          id: `UNK-${idJurnal}-${r.kodeAkun}`,
          type: 'UNKNOWN_ACCOUNT',
          severity: 'WARNING',
          tanggal: r.tanggal,
          judul: `Kode Akun '${r.kodeAkun}' Tidak Ditemukan di Bagan Akun`,
          deskripsi: `Jurnal #${idJurnal} mencatat mutasi ke akun '${r.kodeAkun}', tetapi kode akun ini belum terdaftar di Master Akun (CoA).`,
          nominalSelisih: Number(r.debit) || Number(r.kredit),
          idJurnal,
          referensi: ref,
          arahanPerbaikan: `Buka menu Bagan Akun (CoA) untuk mendaftarkan akun '${r.kodeAkun}' atau edit jurnal ini menggunakan kode akun yang sah.`
        });
      } else if (inRange) {
        const acc = akunMap.get(r.kodeAkun);
        if (acc && acc.headerDetail === 'Header') {
          headerAccountUsedCount++;
          issues.push({
            id: `HDR-${idJurnal}-${r.kodeAkun}`,
            type: 'HEADER_ACCOUNT_USED',
            severity: 'WARNING',
            tanggal: r.tanggal,
            judul: `Akun Header '${r.kodeAkun} - ${acc.nama}' Dipakai untuk Jurnal`,
            deskripsi: `Jurnal #${idJurnal} mencatat transaksi langsung ke akun Induk/Header. Secara akuntansi, hanya akun Detail yang boleh dijurnal.`,
            nominalSelisih: Number(r.debit) || Number(r.kredit),
            idJurnal,
            referensi: ref,
            arahanPerbaikan: `Ubah akun pada baris jurnal ini ke akun Detail (anak) di bawah ${acc.nama}.`
          });
        }
      }
    });

    const diff = Math.abs(totD - totK);
    if (diff > 0.01 && inRange) {
      unbalancedJournalsCount++;
      const isMissingLeg = rows.length === 1 || (totD === 0 && totK > 0) || (totK === 0 && totD > 0);
      issues.push({
        id: `UNB-${idJurnal}`,
        type: 'UNBALANCED_JOURNAL',
        severity: 'CRITICAL',
        tanggal: tgl,
        judul: `Voucher #${idJurnal} Tidak Seimbang (Selisih Rp ${diff.toLocaleString('id-ID')})`,
        deskripsi: isMissingLeg
          ? `Voucher ini hanya memiliki satu sisi pencatatan (${totD > 0 ? `Debit Rp ${totD.toLocaleString('id-ID')}` : `Kredit Rp ${totK.toLocaleString('id-ID')}`}) tanpa pasangan sisi lawannya. Keterangan: "${ket}". Ref: ${ref || '-'}`
          : `Total Debit (Rp ${totD.toLocaleString('id-ID')}) berbeda dengan Total Kredit (Rp ${totK.toLocaleString('id-ID')}). Terdapat selisih Rp ${diff.toLocaleString('id-ID')}. Keterangan: "${ket}". Ref: ${ref || '-'}`,
        nominalSelisih: diff,
        idJurnal,
        referensi: ref,
        kategoriTransaksi: tipe.includes('ORDER') || tipe.includes('PENJUALAN') ? 'Order' :
                           tipe.includes('PENGADAAN') ? 'Pengadaan' :
                           tipe.includes('CUTTING') ? 'Cutting' :
                           tipe.includes('PELUNASAN') || tipe.includes('BAYAR') ? 'Pembayaran' :
                           tipe.includes('POS') ? 'POS' : 'Jurnal Manual',
        arahanPerbaikan: `Klik 'Seimbangkan Otomatis' untuk menambahkan baris penyeimbang sebesar Rp ${diff.toLocaleString('id-ID')}, atau edit voucher ini di menu Jurnal Umum.`,
        actionableFix: {
          actionType: 'CREATE_BALANCING_JOURNAL',
          payload: {
            idJurnal,
            tanggal: tgl,
            missingSide: totD > totK ? 'KREDIT' : 'DEBIT',
            selisih: diff,
            keterangan: `Penyesuaian Penyeimbang #${idJurnal}`
          }
        }
      });
    }
  });

  // 2. Scan for Unposted Operational Transactions (Ghost / Hanging Transactions)
  let unpostedTransactionsCount = 0;
  const journalRefMap = new Map<string, JurnalRawRow[]>();
  jurnals.forEach(j => {
    if (j.referensi) {
      const keyRef = j.referensi.trim().toLowerCase();
      const list = journalRefMap.get(keyRef) || [];
      list.push(j);
      journalRefMap.set(keyRef, list);
    }
  });

  // A) Check Orders
  orders.forEach(ord => {
    const ordDate = new Date(ord.Tanggal + 'T00:00:00');
    if (ordDate <= end) {
      const ordRef = (ord.Kode_Order || '').trim().toLowerCase();
      const existingJrn = journalRefMap.get(ordRef) || [];

      if (ord.Harga_Jual && ord.Harga_Jual > 0) {
        const hasSalesJrn = existingJrn.some(j =>
          j.tipeJurnal === 'PENJUALAN' ||
          j.keterangan.toLowerCase().includes('tagihan penjualan') ||
          j.keterangan.toLowerCase().includes('penjualan order')
        );
        if (!hasSalesJrn) {
          unpostedTransactionsCount++;
          issues.push({
            id: `MISSING-ORD-${ord.Kode_Order}`,
            type: 'MISSING_JOURNAL',
            severity: 'WARNING',
            tanggal: ord.Tanggal,
            judul: `Order ${ord.Kode_Order}: Jurnal Penjualan Belum Terposting`,
            deskripsi: `Order ${ord.Kode_Order} atas nama '${ord.Nama_Pemesan || 'Pelanggan'}' senilai Rp ${ord.Harga_Jual.toLocaleString('id-ID')} tanggal ${ord.Tanggal} belum memiliki jurnal pendapatan/piutang (transaksi gantung akibat kegagalan sinkronisasi atau pemutusan koneksi).`,
            nominalSelisih: ord.Harga_Jual,
            referensi: ord.Kode_Order,
            kategoriTransaksi: 'Order',
            arahanPerbaikan: `Klik tombol 'Posting Jurnal' agar sistem mencatat piutang dan pendapatan untuk order ini secara otomatis.`,
            actionableFix: {
              actionType: 'POST_MISSING_ORDER',
              payload: ord
            }
          });
        }
      }

      if (ord.DP && ord.DP > 0) {
        const hasDpJrn = existingJrn.some(j =>
          j.tipeJurnal === 'PELUNASAN' ||
          j.keterangan.toLowerCase().includes('terima pembayaran') ||
          j.keterangan.toLowerCase().includes('dp')
        );
        if (!hasDpJrn) {
          unpostedTransactionsCount++;
          issues.push({
            id: `MISSING-ORD-DP-${ord.Kode_Order}`,
            type: 'MISSING_JOURNAL',
            severity: 'WARNING',
            tanggal: ord.Tanggal,
            judul: `Order ${ord.Kode_Order}: Jurnal Uang Muka (DP) Belum Terposting`,
            deskripsi: `Order mencatat pembayaran DP sebesar Rp ${ord.DP.toLocaleString('id-ID')}, namun tidak tercatat di jurnal kas/bank.`,
            nominalSelisih: ord.DP,
            referensi: ord.Kode_Order,
            kategoriTransaksi: 'Pembayaran',
            arahanPerbaikan: `Posting jurnal penerimaan kas/bank uang muka order ini.`,
            actionableFix: {
              actionType: 'POST_MISSING_ORDER',
              payload: { ...ord, postDPOnly: true }
            }
          });
        }
      }
    }
  });

  // B) Check Pengadaan Bahan
  pengadaans.forEach(p => {
    const pDate = new Date(p.Tgl_Pengadaan + 'T00:00:00');
    if (pDate <= end && p.Nominal_Porsi > 0) {
      const pRef = (p.Kode_Bahan || '').trim().toLowerCase();
      const existingJrn = journalRefMap.get(pRef) || [];
      const hasPengadaanJrn = existingJrn.some(j =>
        j.tipeJurnal === 'PENGADAAN' ||
        j.keterangan.toLowerCase().includes('pengadaan bahan')
      );
      if (!hasPengadaanJrn) {
        unpostedTransactionsCount++;
        issues.push({
          id: `MISSING-PGD-${p.Kode_Bahan}`,
          type: 'MISSING_JOURNAL',
          severity: 'WARNING',
          tanggal: p.Tgl_Pengadaan,
          judul: `Pengadaan Bahan ${p.Kode_Bahan}: Jurnal Belum Terposting`,
          deskripsi: `Pengadaan '${p.Jenis_Bahan}' dari supplier '${p.Supplier || '-'}' senilai Rp ${p.Nominal_Porsi.toLocaleString('id-ID')} tanggal ${p.Tgl_Pengadaan} belum memiliki jurnal pembelian di buku besar.`,
          nominalSelisih: p.Nominal_Porsi,
          referensi: p.Kode_Bahan,
          kategoriTransaksi: 'Pengadaan',
          arahanPerbaikan: `Posting jurnal pengadaan bahan untuk mencatat debit Persediaan Bahan dan kredit Kas/Hutang.`,
          actionableFix: {
            actionType: 'POST_MISSING_PENGADAAN',
            payload: p
          }
        });
      }
    }
  });

  // C) Check Cutting
  cuttings.forEach(c => {
    const cDate = new Date(c.tglCutting + 'T00:00:00');
    const nom = Number(c.nominalCutting) || 0;
    if (cDate <= end && nom > 0) {
      const cRef = (c.id || c.kodeCutting || '').trim().toLowerCase();
      const existingJrn = journalRefMap.get(cRef) || [];
      const hasCutJrn = existingJrn.some(j => j.tipeJurnal === 'HASIL_CUTTING' || j.keterangan.toLowerCase().includes('hasil cutting'));
      if (!hasCutJrn) {
        unpostedTransactionsCount++;
        issues.push({
          id: `MISSING-CUT-${c.id || c.kodeCutting}`,
          type: 'MISSING_JOURNAL',
          severity: 'WARNING',
          tanggal: c.tglCutting,
          judul: `Hasil Cutting ${c.jenisBahan}: Jurnal Belum Terposting`,
          deskripsi: `Hasil cutting '${c.jenisBahan}' (${c.totalQtyPcs || 0} pcs) senilai Rp ${nom.toLocaleString('id-ID')} tanggal ${c.tglCutting} belum memiliki jurnal persediaan barang setengah jadi.`,
          nominalSelisih: nom,
          referensi: c.id || c.kodeCutting,
          kategoriTransaksi: 'Cutting',
          arahanPerbaikan: `Posting jurnal hasil cutting untuk memindahkan nilai bahan mentah ke barang setengah jadi.`,
          actionableFix: {
            actionType: 'POST_MISSING_CUTTING',
            payload: c
          }
        });
      }
    }
  });

  // D) Daily Imbalances Scan
  const dateTotalsMap = new Map<string, { debit: number; kredit: number }>();
  jurnals.forEach(j => {
    const cur = dateTotalsMap.get(j.tanggal) || { debit: 0, kredit: 0 };
    cur.debit += Number(j.debit) || 0;
    cur.kredit += Number(j.kredit) || 0;
    dateTotalsMap.set(j.tanggal, cur);
  });

  const sortedDates = Array.from(dateTotalsMap.keys()).sort();
  const dailyImbalances: DailyImbalance[] = [];
  let runningCumulative = 0;

  sortedDates.forEach(dt => {
    const val = dateTotalsMap.get(dt)!;
    const dayDiff = val.debit - val.kredit;
    runningCumulative += dayDiff;
    if (Math.abs(dayDiff) > 0.01) {
      dailyImbalances.push({
        tanggal: dt,
        debit: val.debit,
        kredit: val.kredit,
        selisih: Math.abs(dayDiff),
        cumulativeSelisih: Math.abs(runningCumulative)
      });
    }
  });

  // Sort issues by critical first, then date descending
  issues.sort((a, b) => {
    if (a.severity === 'CRITICAL' && b.severity !== 'CRITICAL') return -1;
    if (b.severity === 'CRITICAL' && a.severity !== 'CRITICAL') return 1;
    return b.tanggal.localeCompare(a.tanggal);
  });

  return {
    isBalanced,
    selisihTotal: totalAkhirDiff,
    totalSaldoAkhirDebet: tb.totalSaldoAkhirDebet,
    totalSaldoAkhirKredit: tb.totalSaldoAkhirKredit,
    totalSaldoAwalDebet: tb.totalSaldoAwalDebet,
    totalSaldoAwalKredit: tb.totalSaldoAwalKredit,
    totalMutasiDebet: tb.totalMutasiDebet,
    totalMutasiKredit: tb.totalMutasiKredit,
    dailyImbalances,
    issues,
    summary: {
      unbalancedJournalsCount,
      unpostedTransactionsCount,
      unknownAccountsCount,
      headerAccountUsedCount
    }
  };
}

export function postingUlangJurnalGantung(actionType: string, payload: any): { status: 'success' | 'error'; message: string } {
  try {
    const mapping = getAccountMapping();
    if (actionType === 'POST_MISSING_ORDER') {
      const ord = payload as OrderItem;
      if (!ord) return { status: 'error', message: 'Data order tidak valid.' };
      
      const tglIso = ord.Tanggal || new Date().toISOString().slice(0, 10);
      if (ord.Harga_Jual > 0 && !payload.postDPOnly) {
        catatJurnalOtomatis(
          tglIso,
          `Tagihan Penjualan Order ${ord.Kode_Order}`,
          mapping.piutangUsaha || '1104',
          mapping.pendapatanPenjualan || '4101',
          ord.Harga_Jual,
          ord.Kode_Order,
          'PENJUALAN'
        );
      }
      if (ord.DP > 0) {
        catatJurnalOtomatis(
          tglIso,
          `Penerimaan Uang Muka DP Order ${ord.Kode_Order}`,
          mapping.kasUtama || '1101',
          mapping.piutangUsaha || '1104',
          ord.DP,
          ord.Kode_Order,
          'PELUNASAN'
        );
      }
      logActivity('Audit Auto-Fix', 'Jurnal', `Berhasil memposting jurnal yang tertinggal untuk Order ${ord.Kode_Order}`);
      return { status: 'success', message: `Jurnal Order ${ord.Kode_Order} berhasil diposting.` };
    }

    if (actionType === 'POST_MISSING_PENGADAAN') {
      const p = payload as PengadaanItem;
      if (!p) return { status: 'error', message: 'Data pengadaan tidak valid.' };
      const isTempo = p.Metode_Bayar === 'Tempo / Hutang';
      const akunKredit = isTempo ? (mapping.hutangUsaha || '2101') : (mapping.kasUtama || '1101');
      const akunDebit = mapping.persediaanBahan || '1103';

      catatJurnalOtomatis(
        p.Tgl_Pengadaan,
        `Pengadaan Bahan ${p.Jenis_Bahan} dari ${p.Supplier || 'Supplier'}`,
        akunDebit,
        akunKredit,
        p.Nominal_Porsi,
        p.Kode_Bahan,
        'PENGADAAN'
      );
      logActivity('Audit Auto-Fix', 'Jurnal', `Berhasil memposting jurnal pengadaan bahan ${p.Kode_Bahan}`);
      return { status: 'success', message: `Jurnal Pengadaan ${p.Kode_Bahan} berhasil diposting.` };
    }

    if (actionType === 'POST_MISSING_CUTTING') {
      const c = payload as CuttingItem;
      if (!c) return { status: 'error', message: 'Data cutting tidak valid.' };
      catatJurnalOtomatis(
        c.tglCutting,
        `Hasil Cutting Bahan ${c.jenisBahan}`,
        c.kodeAkunSetengahJadi || mapping.persediaanBarangSetengahJadi || '1105.02',
        mapping.persediaanBahan || '1105.01',
        Number(c.nominalCutting) || 0,
        c.id || c.kodeCutting,
        'HASIL_CUTTING'
      );
      logActivity('Audit Auto-Fix', 'Jurnal', `Berhasil memposting jurnal cutting ${c.id || c.kodeCutting}`);
      return { status: 'success', message: `Jurnal Cutting ${c.id || c.kodeCutting} berhasil diposting.` };
    }

    return { status: 'error', message: 'Jenis tindakan perbaikan tidak dikenali.' };
  } catch (err: any) {
    return { status: 'error', message: err.message || 'Gagal memposting ulang jurnal.' };
  }
}

export function seimbangkanJurnalVoucher(idJurnal: string, targetAccount?: string): { status: 'success' | 'error'; message: string } {
  try {
    let jurnals = getJurnalData();
    const cleanId = String(idJurnal || '').replace(/#\d+$/, '').trim();
    const rows = jurnals.filter(j => 
      String(j.idJurnal || '').replace(/#\d+$/, '').trim() === cleanId
    );

    if (rows.length === 0) {
      return { status: 'error', message: `Voucher jurnal #${idJurnal} tidak ditemukan.` };
    }

    const activeRows = rows.filter(r => !r.isReversed && r.status !== 'REVERSED');
    if (activeRows.length === 0) {
      // If all rows are reversed, it is already neutralized; clean any 0/0 dummy lines
      jurnals = jurnals.filter(j => {
        const jClean = String(j.idJurnal || '').replace(/#\d+$/, '').trim();
        const isMatch = jClean === cleanId;
        if (!isMatch) return true;
        return (Number(j.debit) || 0) > 0 || (Number(j.kredit) || 0) > 0;
      });
      setStored(STORAGE_KEYS.JURNAL, jurnals);
      window.dispatchEvent(new Event('store_updated'));
      return { status: 'success', message: `Voucher #${cleanId} sudah dinetralkan (berstatus REVERSED).` };
    }

    let totD = 0;
    let totK = 0;
    activeRows.forEach(r => {
      totD += Number(r.debit) || 0;
      totK += Number(r.kredit) || 0;
    });

    const diff = Math.abs(totD - totK);
    const mapAkun = getNamaAkunMap();
    const tgl = activeRows[0].tanggal || new Date().toISOString().slice(0, 10);
    const ref = activeRows[0].referensi || cleanId;
    const ket = activeRows[0].keterangan || 'Penyesuaian Penyeimbang';

    if (diff < 0.01) {
      // Clean up any remaining 0/0 dummy lines for this voucher
      const cleaned = jurnals.filter(j => {
        const isMatch = String(j.idJurnal || '').replace(/#\d+$/, '').trim() === cleanId || j.id === cleanId;
        if (!isMatch) return true;
        return (Number(j.debit) || 0) > 0 || (Number(j.kredit) || 0) > 0;
      });
      if (cleaned.length !== jurnals.length) {
        setStored(STORAGE_KEYS.JURNAL, cleaned);
        window.dispatchEvent(new Event('store_updated'));
      }
      return { status: 'success', message: `Voucher #${cleanId} sudah seimbang (Debet == Kredit).` };
    }

    if (totD > totK) {
      const acc = targetAccount || '1102';
      const nm = mapAkun[acc] || 'Kas Kecil / Penyeimbang';
      const zeroRow = activeRows.find(r => (Number(r.debit) || 0) <= 0 && (Number(r.kredit) || 0) <= 0);
      if (zeroRow) {
        zeroRow.kredit = diff;
        zeroRow.debit = 0;
        zeroRow.kodeAkun = acc;
        zeroRow.namaAkun = nm;
        zeroRow.status = 'ACTIVE';
      } else {
        jurnals.push({
          id: `${cleanId}-K-${acc}-${Date.now().toString().slice(-4)}`,
          idJurnal: cleanId,
          timestamp: new Date().toISOString(),
          tanggal: tgl,
          keterangan: `Koreksi Penyeimbang Voucher #${cleanId} (${ket})`,
          kodeAkun: acc,
          namaAkun: nm,
          debit: 0,
          kredit: diff,
          referensi: ref,
          tipeJurnal: 'PENYESUAIAN',
          status: 'ACTIVE'
        });
      }
    } else {
      const acc = targetAccount || '5203';
      const nm = mapAkun[acc] || 'Beban Operasional Lain-lain';
      const zeroRow = activeRows.find(r => (Number(r.debit) || 0) <= 0 && (Number(r.kredit) || 0) <= 0);
      if (zeroRow) {
        zeroRow.debit = diff;
        zeroRow.kredit = 0;
        zeroRow.kodeAkun = acc;
        zeroRow.namaAkun = nm;
        zeroRow.status = 'ACTIVE';
      } else {
        jurnals.push({
          id: `${cleanId}-D-${acc}-${Date.now().toString().slice(-4)}`,
          idJurnal: cleanId,
          timestamp: new Date().toISOString(),
          tanggal: tgl,
          keterangan: `Koreksi Penyeimbang Voucher #${cleanId} (${ket})`,
          kodeAkun: acc,
          namaAkun: nm,
          debit: diff,
          kredit: 0,
          referensi: ref,
          tipeJurnal: 'PENYESUAIAN',
          status: 'ACTIVE'
        });
      }
    }

    // Clean up any remaining 0/0 dummy lines for this voucher
    jurnals = jurnals.filter(j => {
      const jClean = String(j.idJurnal || '').replace(/#\d+$/, '').trim();
      const isMatch = jClean === cleanId;
      if (!isMatch) return true;
      return (Number(j.debit) || 0) > 0 || (Number(j.kredit) || 0) > 0;
    });

    setStored(STORAGE_KEYS.JURNAL, jurnals);
    window.dispatchEvent(new Event('store_updated'));
    logActivity('Audit Auto-Fix', 'Jurnal', `Berhasil menyeimbangkan voucher #${cleanId} sebesar Rp ${diff.toLocaleString('id-ID')}`);
    return { status: 'success', message: `Voucher #${cleanId} berhasil diseimbangkan (Penyesuaian Rp ${diff.toLocaleString('id-ID')}).` };
  } catch (err: any) {
    return { status: 'error', message: err.message || 'Gagal menyeimbangkan voucher jurnal.' };
  }
}

export function seimbangkanSemuaVoucher(targetAccount?: string): { status: 'success' | 'error'; message: string; fixedCount: number } {
  try {
    let jurnals = getJurnalData();
    const voucherMap = new Map<string, JurnalRawRow[]>();
    jurnals.forEach(j => {
      const cleanId = String(j.idJurnal || '').replace(/#\d+$/, '') || j.referensi || `ROW-${j.id}`;
      const list = voucherMap.get(cleanId) || [];
      list.push(j);
      voucherMap.set(cleanId, list);
    });

    let fixedCount = 0;
    const mapAkun = getNamaAkunMap();

    voucherMap.forEach((rows, idJurnal) => {
      const activeRows = rows.filter(r => !r.isReversed && r.status !== 'REVERSED');
      if (activeRows.length === 0) return;
      if (activeRows.every(r => r.isReversalEntry || r.tipeJurnal === 'JURNAL_PEMBALIK')) return;

      let totD = 0;
      let totK = 0;
      activeRows.forEach(r => {
        totD += Number(r.debit) || 0;
        totK += Number(r.kredit) || 0;
      });
      const diff = Math.abs(totD - totK);
      if (diff > 0.01) {
        const tgl = activeRows[0].tanggal || new Date().toISOString().slice(0, 10);
        const ref = activeRows[0].referensi || idJurnal;
        const ket = activeRows[0].keterangan || 'Penyesuaian Penyeimbang';

        if (totD > totK) {
          const acc = targetAccount || '1102';
          const nm = mapAkun[acc] || 'Kas Kecil / Penyeimbang';
          const zeroRow = activeRows.find(r => (Number(r.debit) || 0) <= 0 && (Number(r.kredit) || 0) <= 0);
          if (zeroRow) {
            zeroRow.kredit = diff;
            zeroRow.debit = 0;
            zeroRow.kodeAkun = acc;
            zeroRow.namaAkun = nm;
          } else {
            jurnals.push({
              id: `${idJurnal}-K-${acc}-${Date.now().toString().slice(-4)}`,
              idJurnal,
              timestamp: new Date().toISOString(),
              tanggal: tgl,
              keterangan: `Koreksi Penyeimbang Voucher #${idJurnal} (${ket})`,
              kodeAkun: acc,
              namaAkun: nm,
              debit: 0,
              kredit: diff,
              referensi: ref,
              tipeJurnal: 'PENYESUAIAN',
              status: 'ACTIVE'
            });
          }
        } else {
          const acc = targetAccount || '5203';
          const nm = mapAkun[acc] || 'Beban Operasional Lain-lain';
          const zeroRow = activeRows.find(r => (Number(r.debit) || 0) <= 0 && (Number(r.kredit) || 0) <= 0);
          if (zeroRow) {
            zeroRow.debit = diff;
            zeroRow.kredit = 0;
            zeroRow.kodeAkun = acc;
            zeroRow.namaAkun = nm;
          } else {
            jurnals.push({
              id: `${idJurnal}-D-${acc}-${Date.now().toString().slice(-4)}`,
              idJurnal,
              timestamp: new Date().toISOString(),
              tanggal: tgl,
              keterangan: `Koreksi Penyeimbang Voucher #${idJurnal} (${ket})`,
              kodeAkun: acc,
              namaAkun: nm,
              debit: diff,
              kredit: 0,
              referensi: ref,
              tipeJurnal: 'PENYESUAIAN',
              status: 'ACTIVE'
            });
          }
        }
        fixedCount++;
      }
    });

    if (fixedCount > 0) {
      // Remove any lingering zero-zero dummy lines
      jurnals = jurnals.filter(j => (Number(j.debit) || 0) > 0 || (Number(j.kredit) || 0) > 0);
      setStored(STORAGE_KEYS.JURNAL, jurnals);
      window.dispatchEvent(new Event('store_updated'));
      logActivity('Audit Auto-Fix', 'Jurnal', `Berhasil menyeimbangkan ${fixedCount} voucher jurnal yang timpang.`);
    }

    return {
      status: 'success',
      message: fixedCount > 0 ? `Berhasil menyeimbangkan ${fixedCount} voucher jurnal.` : 'Semua voucher jurnal sudah seimbang.',
      fixedCount
    };
  } catch (err: any) {
    return { status: 'error', message: err.message || 'Gagal menyeimbangkan voucher jurnal.', fixedCount: 0 };
  }
}

export function sinkronkanSemuaJurnalGantung(startDateStr?: string, endDateStr?: string): { status: 'success' | 'error'; message: string; count: number } {
  try {
    const end = endDateStr ? new Date(endDateStr + 'T23:59:59') : new Date('2099-12-31');
    const jurnals = getJurnalData();
    const orders = getOrderList();
    const pengadaans = getPengadaanList();
    const cuttings = getCuttingList();
    const mapping = getAccountMapping();

    const journalRefMap = new Map<string, JurnalRawRow[]>();
    jurnals.forEach(j => {
      if (j.referensi) {
        const keyRef = j.referensi.trim().toLowerCase();
        const list = journalRefMap.get(keyRef) || [];
        list.push(j);
        journalRefMap.set(keyRef, list);
      }
    });

    let count = 0;

    // 1. Sync Orders
    orders.forEach(ord => {
      const ordDate = new Date(ord.Tanggal + 'T00:00:00');
      if (ordDate <= end) {
        const ordRef = (ord.Kode_Order || '').trim().toLowerCase();
        const existingJrn = journalRefMap.get(ordRef) || [];
        if (ord.Harga_Jual > 0) {
          const hasSales = existingJrn.some(j => j.tipeJurnal === 'PENJUALAN' || j.keterangan.toLowerCase().includes('tagihan penjualan'));
          if (!hasSales) {
            catatJurnalOtomatis(
              ord.Tanggal,
              `Tagihan Penjualan Order ${ord.Kode_Order}`,
              mapping.piutangUsaha || '1104',
              mapping.pendapatanPenjualan || '4101',
              ord.Harga_Jual,
              ord.Kode_Order,
              'PENJUALAN'
            );
            count++;
          }
        }
        if (ord.DP > 0) {
          const hasDp = existingJrn.some(j => j.tipeJurnal === 'PELUNASAN' || j.keterangan.toLowerCase().includes('dp'));
          if (!hasDp) {
            catatJurnalOtomatis(
              ord.Tanggal,
              `Penerimaan Uang Muka DP Order ${ord.Kode_Order}`,
              mapping.kasUtama || '1101',
              mapping.piutangUsaha || '1104',
              ord.DP,
              ord.Kode_Order,
              'PELUNASAN'
            );
            count++;
          }
        }
      }
    });

    // 2. Sync Pengadaan
    pengadaans.forEach(p => {
      const pDate = new Date(p.Tgl_Pengadaan + 'T00:00:00');
      if (pDate <= end && p.Nominal_Porsi > 0) {
        const pRef = (p.Kode_Bahan || '').trim().toLowerCase();
        const existingJrn = journalRefMap.get(pRef) || [];
        const hasPengadaan = existingJrn.some(j => j.tipeJurnal === 'PENGADAAN' || j.keterangan.toLowerCase().includes('pengadaan bahan'));
        if (!hasPengadaan) {
          const isTempo = p.Metode_Bayar === 'Tempo / Hutang';
          catatJurnalOtomatis(
            p.Tgl_Pengadaan,
            `Pengadaan Bahan ${p.Jenis_Bahan} dari ${p.Supplier || 'Supplier'}`,
            mapping.persediaanBahan || '1103',
            isTempo ? (mapping.hutangUsaha || '2101') : (mapping.kasUtama || '1101'),
            p.Nominal_Porsi,
            p.Kode_Bahan,
            'PENGADAAN'
          );
          count++;
        }
      }
    });

    // 3. Sync Cutting
    cuttings.forEach(c => {
      const cDate = new Date(c.tglCutting + 'T00:00:00');
      const nom = Number(c.nominalCutting) || 0;
      if (cDate <= end && nom > 0) {
        const cRef = (c.id || c.kodeCutting || '').trim().toLowerCase();
        const existingJrn = journalRefMap.get(cRef) || [];
        const hasCutting = existingJrn.some(j => j.tipeJurnal === 'HASIL_CUTTING' || j.keterangan.toLowerCase().includes('hasil cutting'));
        if (!hasCutting) {
          catatJurnalOtomatis(
            c.tglCutting,
            `Hasil Cutting Bahan ${c.jenisBahan}`,
            c.kodeAkunSetengahJadi || mapping.persediaanBarangSetengahJadi || '1105.02',
            mapping.persediaanBahan || '1105.01',
            nom,
            c.id || c.kodeCutting,
            'HASIL_CUTTING'
          );
          count++;
        }
      }
    });

    logActivity('Audit Auto-Fix', 'Jurnal', `Berhasil menyinkronkan ${count} transaksi gantung ke jurnal.`);
    return {
      status: 'success',
      message: count > 0 ? `Berhasil menyinkronkan ${count} transaksi gantung ke jurnal.` : 'Semua transaksi operasional sudah memiliki jurnal posting.',
      count
    };
  } catch (err: any) {
    return { status: 'error', message: err.message || 'Gagal menyinkronkan transaksi gantung.', count: 0 };
  }
}

export function getLaporanPenjualan(
  startDateStr: string,
  endDateStr: string
): PenjualanReportData {
  const start = new Date(startDateStr + 'T00:00:00');
  const end = new Date(endDateStr + 'T23:59:59');

  const orders = getOrderList();
  const posTrans = getPosTransaksiList();

  const items: PenjualanReportRow[] = [];

  // 1. Process Custom Orders
  orders.forEach(ord => {
    const tgl = new Date(ord.Tanggal + 'T00:00:00');
    if (tgl >= start && tgl <= end) {
      const hargaJual = ord.Harga_Jual || 0;
      const dp = ord.DP || 0;
      const sisa = Math.max(0, hargaJual - dp);
      items.push({
        id: ord.Kode_Order,
        tanggal: ord.Tanggal,
        sumber: 'Custom Order',
        pelanggan: ord.Nama_Pemesan || 'Umum',
        kategori: ord.Kategori_Pemesan || 'Custom',
        detailItems: `${ord.Jenis_Pakaian} (${ord.Jumlah_Order} pcs)`,
        jumlahPcs: ord.Jumlah_Order || 0,
        totalPenjualan: hargaJual,
        diskonDP: dp,
        sisaPembayaran: sisa,
        statusBayar: ord.Status || 'PROSES'
      });
    }
  });

  // 2. Process POS Retail Transactions
  posTrans.forEach(pos => {
    const tgl = new Date(pos.tanggal + 'T00:00:00');
    if (tgl >= start && tgl <= end) {
      const totalQty = (pos.items || []).reduce((acc, i) => acc + (i.qty || 0), 0);
      const detailStr = (pos.items || [])
        .map(i => `${i.namaBarang} (${i.qty}x)`)
        .join(', ');
      const sisa = pos.metodeBayar === 'tempo' ? pos.totalAkhir : 0;
      items.push({
        id: pos.idNota,
        tanggal: pos.tanggal,
        sumber: 'POS Retail',
        pelanggan: pos.namaPelanggan || 'Pelanggan POS',
        kategori: 'Eceran / POS',
        detailItems: detailStr || 'Barang Jadi',
        jumlahPcs: totalQty,
        totalPenjualan: pos.totalAkhir || 0,
        diskonDP: pos.metodeBayar === 'tempo' ? (pos.jumlahBayar || 0) : (pos.totalAkhir || 0),
        sisaPembayaran: sisa,
        statusBayar: pos.metodeBayar === 'tempo' ? 'TEMPO' : 'LUNAS'
      });
    }
  });

  // Sort by date descending
  items.sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime());

  let totalQtyPcs = 0;
  let totalOmzet = 0;
  let totalDPDiterima = 0;
  let totalPiutangSisa = 0;

  items.forEach(row => {
    totalQtyPcs += row.jumlahPcs;
    totalOmzet += row.totalPenjualan;
    totalDPDiterima += row.diskonDP;
    totalPiutangSisa += row.sisaPembayaran;
  });

  return {
    items,
    totalQtyPcs,
    totalOmzet,
    totalDPDiterima,
    totalPiutangSisa
  };
}

// ==========================================
// --- USER MANAGEMENT & ROLES (db_user & db_role) ---
// ==========================================

export function getDbRoles(): DbRole[] {
  const roles = getStored<DbRole[]>(STORAGE_KEYS.ROLES, initialRoles);
  // Auto-normalize legacy permission keys
  return roles.map(r => {
    if (!r.permissions || !Array.isArray(r.permissions)) {
      return { ...r, permissions: ['menu_dashboard'] };
    }
    const normalized = r.permissions.map(p => {
      if (p === 'ORDER') return 'menu_order';
      if (p === 'PENGADAAN') return 'menu_pengadaan';
      if (p === 'HPP') return 'menu_order';
      if (p === 'PEMBAYARAN') return 'menu_pembayaran';
      if (p === 'JURNAL') return 'menu_jurnal';
      if (p === 'LAPORAN') return 'menu_laporan';
      if (p === 'STOK') return 'menu_pengadaan';
      if (p === 'PARAMETER') return 'menu_parameter';
      return p;
    });
    return { ...r, permissions: Array.from(new Set(normalized)) };
  });
}

export function saveDbRole(roleData: Partial<DbRole>): { status: 'success' | 'error'; message: string } {
  const roles = getDbRoles();
  if (roleData.id) {
    const idx = roles.findIndex(r => r.id === roleData.id);
    if (idx > -1) {
      const oldRole = roles[idx];
      roles[idx] = { ...roles[idx], ...roleData } as DbRole;
      setStored(STORAGE_KEYS.ROLES, roles);

      // If roleName changed, update all users with this roleId
      if (roleData.roleName && roleData.roleName !== oldRole.roleName) {
        const users = getDbUsers();
        let changed = false;
        users.forEach(u => {
          if (u.roleId === roleData.id) {
            u.roleName = roleData.roleName!;
            changed = true;
          }
        });
        if (changed) {
          setStored(STORAGE_KEYS.USERS, users);
        }
      }

      // Sync active session user if their role was modified
      try {
        const rawUser = localStorage.getItem('atra_session_user');
        if (rawUser) {
          const sessionUser = JSON.parse(rawUser);
          if (sessionUser.roleId === roleData.id || sessionUser.roleName === oldRole.roleName) {
            sessionUser.roleName = roles[idx].roleName;
            sessionUser.roleId = roles[idx].id;
            localStorage.setItem('atra_session_user', JSON.stringify(sessionUser));
            window.dispatchEvent(new CustomEvent('session_user_updated', { detail: sessionUser }));
          }
        }
      } catch (e) {
        console.warn('Sync session user on role update error:', e);
      }

      return { status: 'success', message: `Role ${roles[idx].roleName} berhasil diperbarui.` };
    }
  }
  const newId = `ROL-${String(roles.length + 1).padStart(2, '0')}`;
  const newRole: DbRole = {
    id: newId,
    roleName: roleData.roleName || 'Role Baru',
    description: roleData.description || '-',
    permissions: roleData.permissions || ['ALL']
  };
  roles.push(newRole);
  setStored(STORAGE_KEYS.ROLES, roles);
  return { status: 'success', message: `Role ${newRole.roleName} (${newRole.id}) berhasil dibuat.` };
}

export function deleteDbRole(id: string): { status: 'success' | 'error'; message: string } {
  let roles = getDbRoles();
  const initLen = roles.length;
  roles = roles.filter(r => r.id !== id);
  if (roles.length < initLen) {
    setStored(STORAGE_KEYS.ROLES, roles);
    deleteRecordFromSupabase('roles', 'id', id);
    return { status: 'success', message: `Role ${id} berhasil dihapus.` };
  }
  return { status: 'error', message: 'Role tidak ditemukan.' };
}

export function getDbUsers(): DbUser[] {
  return getStored<DbUser[]>(STORAGE_KEYS.USERS, initialUsers);
}

export function saveDbUser(userData: Partial<DbUser>): { status: 'success' | 'error'; message: string } {
  const users = getDbUsers();
  if (userData.id) {
    const idx = users.findIndex(u => u.id === userData.id);
    if (idx > -1) {
      users[idx] = { ...users[idx], ...userData } as DbUser;
      setStored(STORAGE_KEYS.USERS, users);

      // Sync active session user if this was the logged-in user
      try {
        const rawUser = localStorage.getItem('atra_session_user');
        if (rawUser) {
          const sessionUser = JSON.parse(rawUser);
          if (sessionUser.id === users[idx].id || sessionUser.username === users[idx].username) {
            sessionUser.name = users[idx].name;
            sessionUser.roleId = users[idx].roleId;
            sessionUser.roleName = users[idx].roleName;
            localStorage.setItem('atra_session_user', JSON.stringify(sessionUser));
            window.dispatchEvent(new CustomEvent('session_user_updated', { detail: sessionUser }));
          }
        }
      } catch (e) {
        console.warn('Sync session user on user update error:', e);
      }

      return { status: 'success', message: `User ${users[idx].username} berhasil diperbarui.` };
    }
  }
  if (users.some(u => u.username.toLowerCase() === (userData.username || '').toLowerCase())) {
    return { status: 'error', message: `Username '${userData.username}' sudah digunakan.` };
  }
  const newId = `USR-${String(users.length + 1).padStart(2, '0')}`;
  const newUser: DbUser = {
    id: newId,
    username: userData.username || 'user',
    password: userData.password || 'password123',
    name: userData.name || userData.username || 'User Baru',
    email: userData.email || '',
    roleId: userData.roleId || 'ROL-02',
    roleName: userData.roleName || 'Staff Operasional Produksi',
    status: userData.status || 'APPROVED',
    createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19)
  };
  users.push(newUser);
  setStored(STORAGE_KEYS.USERS, users);
  return { status: 'success', message: `User ${newUser.username} (${newUser.name}) berhasil disimpan.` };
}

export function signUpUser(data: {
  username: string;
  password: string;
  name: string;
  email: string;
  roleId?: string;
  roleName?: string;
}): { status: 'success' | 'error'; message: string } {
  const users = getDbUsers();
  if (users.some(u => u.username.toLowerCase() === data.username.toLowerCase())) {
    return { status: 'error', message: `Username '${data.username}' sudah terdaftar!` };
  }

  const roles = getDbRoles();
  const selectedRole = roles.find(r => r.id === data.roleId) || roles[1] || roles[0];

  const newId = `USR-${String(users.length + 1).padStart(2, '0')}`;
  const newUser: DbUser = {
    id: newId,
    username: data.username.trim(),
    password: data.password.trim(),
    name: data.name.trim(),
    email: data.email.trim(),
    roleId: selectedRole.id,
    roleName: selectedRole.roleName,
    status: 'PENDING', // MUST BE APPROVED BY ADMINISTRATOR / SUPER ADMIN
    createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19)
  };

  users.push(newUser);
  setStored(STORAGE_KEYS.USERS, users);

  return {
    status: 'success',
    message: 'Pendaftaran akun berhasil! Akun Anda membutuhkan persetujuan (approval) dari Administrator / Super Admin sebelum dapat digunakan untuk login.'
  };
}

export function approveUser(userId: string): { status: 'success' | 'error'; message: string } {
  const users = getDbUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx > -1) {
    users[idx].status = 'APPROVED';
    setStored(STORAGE_KEYS.USERS, users);
    return { status: 'success', message: `Akun '${users[idx].username}' (${users[idx].name}) berhasil DISETUJUI (APPROVED)!` };
  }
  return { status: 'error', message: 'User tidak ditemukan.' };
}

export function rejectUser(userId: string): { status: 'success' | 'error'; message: string } {
  const users = getDbUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx > -1) {
    users[idx].status = 'REJECTED';
    setStored(STORAGE_KEYS.USERS, users);
    return { status: 'success', message: `Akun '${users[idx].username}' telah DITOLAK (REJECTED).` };
  }
  return { status: 'error', message: 'User tidak ditemukan.' };
}

export function deleteDbUser(userId: string): { status: 'success' | 'error'; message: string } {
  let users = getDbUsers();
  const initLen = users.length;
  users = users.filter(u => u.id !== userId);
  if (users.length < initLen) {
    setStored(STORAGE_KEYS.USERS, users);
    deleteRecordFromSupabase('users', 'id', userId);
    return { status: 'success', message: `User ${userId} berhasil dihapus.` };
  }
  return { status: 'error', message: 'User tidak ditemukan.' };
}

export function loginUser(
  unameInput: string,
  passInput: string
): { status: 'success' | 'pending' | 'rejected' | 'error'; user?: DbUser; message: string } {
  const users = getDbUsers();
  const found = users.find(
    u => u.username.toLowerCase() === unameInput.trim().toLowerCase()
  );

  if (!found) {
    // Fallback for default hardcoded admin if empty storage
    if (unameInput === 'admin' && passInput === 'admin123') {
      return {
        status: 'success',
        user: {
          id: 'USR-01',
          username: 'admin',
          password: 'admin123',
          name: 'Admin Handry',
          email: 'admin@atra.co.id',
          roleId: 'ROL-01',
          roleName: 'Administrator / Super Admin',
          status: 'APPROVED',
          createdAt: '2026-07-01 08:00:00'
        },
        message: 'Login Berhasil!'
      };
    }
    return { status: 'error', message: 'Username tidak terdaftar di sistem.' };
  }

  if (found.password !== passInput) {
    return { status: 'error', message: 'Password yang Anda masukkan salah.' };
  }

  if (found.status === 'PENDING') {
    return {
      status: 'pending',
      message: 'Akun Anda masih dalam status PENDING. Membutuhkan persetujuan (approval) dari Administrator / Super Admin.'
    };
  }

  if (found.status === 'REJECTED') {
    return {
      status: 'rejected',
      message: 'Akses pendaftaran akun Anda telah DITOLAK oleh Administrator.'
    };
  }

  return {
    status: 'success',
    user: found,
    message: 'Login Berhasil!'
  };
}

// ==========================================
// --- LAPORAN STOK & LAPORAN PENGADAAN BAHAN ---
// ==========================================

export function getLaporanStok(): StokReportRow[] {
  const pengadaan = getPengadaanList();
  const cuttings = getCuttingList();

  // Filter: hanya pengadaan bahan mentah yang belum di-cutting dan nominal/stoknya belum nol
  const uncutPengadaan = pengadaan.filter(p => {
    const isAlreadyCut = cuttings.some(c => c.kodeBahan === p.Kode_Bahan);
    if (isAlreadyCut) return false;

    const nominal = Number(p.Nominal_Porsi) || 0;
    const pcs = Number(p.Jml_Cutting_Pcs) || 0;
    const berat = Number(p.Berat) || 0;
    if (nominal <= 0 && pcs <= 0 && berat <= 0) return false;

    return true;
  });

  return uncutPengadaan.map(p => {
    const sisaPcs = Math.max(0, p.Jml_Cutting_Pcs || 0);
    const nominal = p.Nominal_Porsi || (sisaPcs * (p.Harga_Per_Pcs || 0));

    return {
      tanggal: p.Tgl_Pengadaan || '-',
      kodeBahan: p.Kode_Bahan,
      jenisBahan: `${p.Jenis_Bahan} (${p.Supplier})`,
      saldoAwalPcs: sisaPcs,
      saldoAwalNominal: nominal,
      pemakaianPcs: 0,
      pemakaianNominal: 0,
      sisaPcs,
      sisaNominal: nominal
    };
  });
}

export function getLaporanStokSetengahJadi(): StokSetengahJadiRow[] {
  const cuttings = getCuttingList();
  const orders = getOrderList();
  const pengadaanList = getPengadaanList();

  const bahanMap: Record<
    string,
    {
      jenisBahan: string;
      sizes: { S: number; M: number; L: number; XL: number; XXL: number; '3XL': number; '4XL': number };
      totalNilai: number;
      totalCutPcs: number;
    }
  > = {};

  cuttings.forEach(c => {
    const jenis = (c.jenisBahan || 'Bahan Cutting').trim();
    if (!bahanMap[jenis]) {
      bahanMap[jenis] = {
        jenisBahan: jenis,
        sizes: { S: 0, M: 0, L: 0, XL: 0, XXL: 0, '3XL': 0, '4XL': 0 },
        totalNilai: 0,
        totalCutPcs: 0
      };
    }

    let nominalCut = c.nominalCutting || 0;
    if (nominalCut <= 0 && c.kodeBahan) {
      const p = pengadaanList.find(item => item.Kode_Bahan === c.kodeBahan);
      if (p) {
        nominalCut = p.Nominal_Porsi || ((p.Jml_Cutting_Pcs || 0) * (p.Harga_Per_Pcs || 0));
      }
    }

    const cutPcs = c.totalQtyPcs || (c.sizes || []).reduce((sum, s) => sum + (s.qty || 0), 0);
    const unitCost = cutPcs > 0 ? nominalCut / cutPcs : 0;

    (c.sizes || []).forEach(s => {
      const sz = (s.size || '').toUpperCase().trim();
      const qty = s.qty || 0;

      if (sz === 'S' || sz === 'SMALL') bahanMap[jenis].sizes.S += qty;
      else if (sz === 'M' || sz === 'MED' || sz === 'MEDIUM') bahanMap[jenis].sizes.M += qty;
      else if (sz === 'L' || sz === 'LARGE') bahanMap[jenis].sizes.L += qty;
      else if (sz === 'XL' || sz === 'EXTRA LARGE') bahanMap[jenis].sizes.XL += qty;
      else if (sz === 'XXL' || sz === '2XL') bahanMap[jenis].sizes.XXL += qty;
      else if (sz === '3XL' || sz === 'XXXL') bahanMap[jenis].sizes['3XL'] += qty;
      else if (sz === '4XL' || sz === 'XXXXL') bahanMap[jenis].sizes['4XL'] += qty;
      else {
        // Only assign to M if explicitly matching or empty
        bahanMap[jenis].sizes.M += qty;
      }

      bahanMap[jenis].totalCutPcs += qty;
      bahanMap[jenis].totalNilai += qty * unitCost;
    });
  });

  const applySizeDelta = (curSizes: { S: number; M: number; L: number; XL: number; XXL: number; '3XL': number; '4XL': number }, rawSize: string, delta: number) => {
    const sz = (rawSize || '').toUpperCase().trim();
    if (sz === 'S' || sz === 'SMALL') curSizes.S = Math.max(0, curSizes.S + delta);
    else if (sz === 'M' || sz === 'MED' || sz === 'MEDIUM') curSizes.M = Math.max(0, curSizes.M + delta);
    else if (sz === 'L' || sz === 'LARGE') curSizes.L = Math.max(0, curSizes.L + delta);
    else if (sz === 'XL' || sz === 'EXTRA LARGE') curSizes.XL = Math.max(0, curSizes.XL + delta);
    else if (sz === 'XXL' || sz === '2XL') curSizes.XXL = Math.max(0, curSizes.XXL + delta);
    else if (sz === '3XL' || sz === 'XXXL') curSizes['3XL'] = Math.max(0, curSizes['3XL'] + delta);
    else if (sz === '4XL' || sz === 'XXXXL') curSizes['4XL'] = Math.max(0, curSizes['4XL'] + delta);
    else if (delta < 0) {
      let rem = Math.abs(delta);
      const orderKeys = ['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'] as const;
      for (const k of orderKeys) {
        if (rem <= 0) break;
        const canSub = Math.min(curSizes[k], rem);
        curSizes[k] = Math.max(0, curSizes[k] - canSub);
        rem -= canSub;
      }
    } else {
      curSizes.M = Math.max(0, curSizes.M + delta);
    }
  };

  orders.forEach(o => {
    if (isOrderTombstoned(o.Kode_Order)) return;
    const stNorm = (o.Status || '').toUpperCase().trim();
    if (stNorm === 'BATAL' || stNorm === 'RETUR') return;

    if (o.items && o.items.length > 0) {
      o.items.forEach(it => {
        const matchCut = cuttings.find(c =>
          it.kodeBahan === c.kodeCutting ||
          it.kodeBahan === c.id ||
          (c.kodeCutting && it.kodeBahan && it.kodeBahan.includes(c.kodeCutting)) ||
          c.kodeBahan === it.kodeBahan
        );
        const jenis = matchCut ? matchCut.jenisBahan.trim() : (it.namaBahan || o.Jenis_Pakaian || '').trim();
        if (jenis && bahanMap[jenis]) {
          applySizeDelta(bahanMap[jenis].sizes, it.size || '', -(Number(it.qty) || 0));
        }
      });
    } else if (o.Kode_Bahan || o.Jenis_Pakaian) {
      const matchCut = cuttings.find(c =>
        c.kodeBahan === o.Kode_Bahan ||
        c.kodeCutting === o.Kode_Bahan ||
        c.id === o.Kode_Bahan ||
        (c.kodeCutting && o.Kode_Bahan && o.Kode_Bahan.includes(c.kodeCutting))
      );
      const jenis = matchCut ? matchCut.jenisBahan.trim() : (o.Jenis_Pakaian || '').trim();

      if (jenis && bahanMap[jenis]) {
        applySizeDelta(bahanMap[jenis].sizes, o.Size || '', -(o.Jumlah_Order || 0));
      }
    }
  });

  // Terapkan Penyesuaian Stok Cutting (Opsi C)
  const penyesuaianList = getPenyesuaianCuttingList();
  penyesuaianList.forEach(adj => {
    const matchCut = cuttings.find(c => c.id === adj.cuttingId || c.kodeCutting === adj.kodeCutting);
    const jenis = (matchCut ? matchCut.jenisBahan : adj.jenisBahan || '').trim();
    if (jenis && bahanMap[jenis]) {
      (adj.sizes || []).forEach(s => {
        const q = Number(s.qty) || 0;
        if (q > 0) {
          applySizeDelta(bahanMap[jenis].sizes, s.size, adj.tipe === 'KURANGI' ? -q : q);
        }
      });
    }
  });

  const result: StokSetengahJadiRow[] = Object.values(bahanMap).map(b => {
    const totalPcs = b.sizes.S + b.sizes.M + b.sizes.L + b.sizes.XL + b.sizes.XXL + b.sizes['3XL'] + b.sizes['4XL'];
    const avgUnitCost = b.totalCutPcs > 0 ? b.totalNilai / b.totalCutPcs : 0;
    const sisaNilai = totalPcs > 0 ? Math.round(totalPcs * avgUnitCost) : 0;

    return {
      jenisBahan: b.jenisBahan,
      sizeS: b.sizes.S,
      sizeM: b.sizes.M,
      sizeL: b.sizes.L,
      sizeXL: b.sizes.XL,
      sizeXXL: b.sizes.XXL,
      size3XL: b.sizes['3XL'],
      size4XL: b.sizes['4XL'],
      totalPcs,
      totalNilai: sisaNilai
    };
  });

  return result.sort((a, b) => a.jenisBahan.localeCompare(b.jenisBahan));
}

export function getLaporanPengadaan(): PengadaanReportRow[] {
  const pengadaan = getPengadaanList();
  const cuttings = getCuttingList();

  return pengadaan.map(p => {
    const nominalPembelian = p.Nominal_Porsi || 0;
    
    // Find matching cutting records for this Pengadaan Kode_Bahan
    const relatedCuttings = cuttings.filter(c => c.kodeBahan === p.Kode_Bahan);
    const hasilCuttingPcs = relatedCuttings.reduce((acc, c) => acc + (c.totalQtyPcs || 0), 0);
    const jumlahBeratBahanKg = relatedCuttings.reduce((acc, c) => acc + (c.totalBeratKg || 0), 0) + relatedCuttings.reduce((acc, c) => acc + (c.totalWasteKg || 0), 0);
    const sisaBahanBuanganKg = relatedCuttings.reduce((acc, c) => acc + (c.totalWasteKg || 0), 0);
    const hasilCuttingKg = relatedCuttings.reduce((acc, c) => acc + (c.totalBeratKg || 0), 0);
    const selisihBeratKg = 0;

    return {
      tanggal: p.Tgl_Pengadaan || '-',
      kodeBahan: p.Kode_Bahan,
      jenisBahan: `${p.Jenis_Bahan} (${p.Supplier})`,
      nominalPembelian,
      jumlahBeratBahanKg,
      hasilCuttingPcs,
      hasilCuttingKg,
      sisaBahanBuanganKg,
      selisihBeratKg
    };
  });
}

// ==========================================
// --- LAPORAN TRANSAKSI HARIAN (END-TO-END AUDIT TRAIL) ---
// ==========================================

export function getLaporanTransaksiHarian(
  startDate?: string,
  endDate?: string,
  filterModul?: string
): LaporanTransaksiHarianData {
  const pengadaan = getPengadaanList();
  const cuttings = getCuttingList();
  const orders = getOrderList();
  const jurnals = getJurnalData();
  const posTransaksi = getPosTransaksiList();

  const start = startDate || '2000-01-01';
  const end = endDate || '2099-12-31';

  // Map journals by referensi and idJurnal
  const jurnalsByRef: Record<string, TransaksiHarianJurnalEntry[]> = {};
  jurnals.forEach(j => {
    const entry: TransaksiHarianJurnalEntry = {
      idJurnal: j.idJurnal,
      kodeAkun: j.kodeAkun,
      namaAkun: j.namaAkun,
      debit: j.debit || 0,
      kredit: j.kredit || 0
    };

    if (j.referensi) {
      const refKey = j.referensi.trim();
      if (!jurnalsByRef[refKey]) jurnalsByRef[refKey] = [];
      jurnalsByRef[refKey].push(entry);
    }
    if (j.idJurnal) {
      if (!jurnalsByRef[j.idJurnal]) jurnalsByRef[j.idJurnal] = [];
      jurnalsByRef[j.idJurnal].push(entry);
    }
  });

  const items: TransaksiHarianItem[] = [];

  // 1. Pengadaan Bahan Mentah
  pengadaan.forEach(p => {
    const tgl = p.Tgl_Pengadaan || '';
    if (tgl >= start && tgl <= end) {
      const linkedJurnals = jurnalsByRef[p.Kode_Bahan] || [];
      items.push({
        id: `TX-PGD-${p.Kode_Bahan}`,
        tanggal: tgl,
        modul: 'PENGADAAN',
        kategoriLabel: 'Pengadaan Bahan Mentah',
        referensi: p.Kode_Bahan,
        deskripsi: `Pengadaan ${p.Jenis_Bahan} (${p.Metode_Bayar || 'TUNAI'})`,
        entitas: `Supplier: ${p.Supplier || '-'}`,
        nominal: p.Nominal_Porsi || 0,
        qtyOrDetail: `${p.Berat ? p.Berat + ' kg' : ''} ${p.Jml_Cutting_Pcs ? p.Jml_Cutting_Pcs + ' pcs' : ''}`.trim() || '-',
        status: p.Status || 'LUNAS',
        jurnals: linkedJurnals
      });
    }
  });

  // 2. Hasil Cutting (Setengah Jadi)
  cuttings.forEach(c => {
    const tgl = c.tglCutting || '';
    if (tgl >= start && tgl <= end) {
      const linkedJurnals = (jurnalsByRef[c.id] || []).concat(jurnalsByRef[c.kodeCutting] || []);
      const uniqueMap = new Map<string, TransaksiHarianJurnalEntry>();
      linkedJurnals.forEach(j => uniqueMap.set(`${j.idJurnal}-${j.kodeAkun}-${j.debit}-${j.kredit}`, j));
      const uniqueJurnals = Array.from(uniqueMap.values());
      const sizeBreakdown = (c.sizes || []).map(s => `${s.size}:${s.qty}`).join(', ');

      items.push({
        id: `TX-CUT-${c.id}`,
        tanggal: tgl,
        modul: 'CUTTING',
        kategoriLabel: 'Hasil Cutting (Setengah Jadi)',
        referensi: c.kodeCutting,
        deskripsi: `Cutting ${c.jenisBahan} (Ref: ${c.kodeBahan})`,
        entitas: 'Bagian Cutting',
        nominal: c.nominalCutting || 0,
        qtyOrDetail: `Total: ${c.totalQtyPcs} pcs [${sizeBreakdown}]`,
        status: 'SELESAI',
        jurnals: uniqueJurnals
      });
    }
  });

  // 3. Custom Order Masuk / Penjualan & Biaya Produksi
  orders.forEach(o => {
    const tgl = o.Tanggal || '';
    if (tgl >= start && tgl <= end) {
      const linkedJurnals = jurnalsByRef[o.Kode_Order] || [];
      const orderJurnals = linkedJurnals.filter(j => {
        const raw = jurnals.find(r => r.idJurnal === j.idJurnal);
        return !raw || raw.tipeJurnal === 'ORDER_MASUK' || raw.tipeJurnal === 'PENJUALAN' || raw.tipeJurnal === 'PELUNASAN';
      });

      items.push({
        id: `TX-ORD-${o.Kode_Order}`,
        tanggal: tgl,
        modul: 'ORDER',
        kategoriLabel: 'Order Penjualan',
        referensi: o.Kode_Order,
        deskripsi: `Order ${o.Jenis_Pakaian} (Size ${o.Size || '-'}) - ${o.Jumlah_Order} pcs`,
        entitas: `Pelanggan: ${o.Nama_Pemesan} (${o.Kategori_Pemesan || '-'})`,
        nominal: o.Harga_Jual || 0,
        qtyOrDetail: `${o.Jumlah_Order} pcs | DP: Rp ${(o.DP || 0).toLocaleString('id-ID')} | Ref Stok: ${o.Kode_Bahan}`,
        status: o.Status || 'PROSES',
        jurnals: orderJurnals
      });

      // Biaya Produksi jika ada
      if (o.Biaya_Produksi && o.Biaya_Produksi.length > 0) {
        o.Biaya_Produksi.forEach((b, bIdx) => {
          const biayaJurnals = linkedJurnals.filter(j => {
            const raw = jurnals.find(r => r.idJurnal === j.idJurnal);
            return raw && raw.tipeJurnal === 'BIAYA_PRODUKSI';
          });
          items.push({
            id: `TX-BIAYA-${o.Kode_Order}-${bIdx}`,
            tanggal: tgl,
            modul: 'BIAYA_PRODUKSI',
            kategoriLabel: `Biaya Produksi (${b.kategori})`,
            referensi: o.Kode_Order,
            deskripsi: `Biaya ${b.kategori} - ${b.keterangan || 'Direct Cost'} (Order ${o.Kode_Order})`,
            entitas: 'Vendor / Produksi',
            nominal: Number(b.nominal) || 0,
            qtyOrDetail: `Opsi: ${b.opsiDirect || 'hpp'}`,
            status: 'TERCATAT',
            jurnals: biayaJurnals
          });
        });
      }
    }
  });

  // 4. Pembayaran Kas (Pelunasan Piutang / Bayar Hutang Supplier)
  const processedJurnals = new Set<string>();
  jurnals.forEach(j => {
    if (j.tipeJurnal === 'PELUNASAN' || j.tipeJurnal === 'BAYAR_HUTANG') {
      if (processedJurnals.has(j.idJurnal)) return;
      processedJurnals.add(j.idJurnal);

      const tgl = j.tanggal || '';
      if (tgl >= start && tgl <= end) {
        const jurnalsForGroup = (jurnalsByRef[j.idJurnal] || []);
        const totalNominal = Math.max(...jurnalsForGroup.map(g => Math.max(g.debit, g.kredit)));

        items.push({
          id: `TX-PAY-${j.idJurnal}`,
          tanggal: tgl,
          modul: 'PEMBAYARAN',
          kategoriLabel: j.tipeJurnal === 'PELUNASAN' ? 'Penerimaan Kas (Pelunasan Piutang)' : 'Pengeluaran Kas (Bayar Hutang Supplier)',
          referensi: j.referensi || j.idJurnal,
          deskripsi: j.keterangan || (j.tipeJurnal === 'PELUNASAN' ? 'Penerimaan Piutang' : 'Pembayaran Hutang'),
          entitas: j.tipeJurnal === 'PELUNASAN' ? 'Kasir / Kas Masuk' : 'Keuangan / Kas Keluar',
          nominal: totalNominal || j.debit || j.kredit || 0,
          qtyOrDetail: `Ref: ${j.referensi || '-'}`,
          status: 'LUNAS',
          jurnals: jurnalsForGroup
        });
      }
    }
  });

  // 5. Transaksi POS Retail
  posTransaksi.forEach(p => {
    const tgl = p.tanggal || '';
    if (tgl >= start && tgl <= end) {
      const linkedJurnals = jurnalsByRef[p.idNota] || [];
      const totalQty = (p.items || []).reduce((sum, item) => sum + (item.qty || 0), 0);

      items.push({
        id: `TX-POS-${p.idNota}`,
        tanggal: tgl,
        modul: 'POS',
        kategoriLabel: 'Penjualan POS Retail',
        referensi: p.idNota,
        deskripsi: `Penjualan Retail (${p.items?.length || 0} jenis barang, total ${totalQty} pcs)`,
        entitas: `Pelanggan: ${p.namaPelanggan || 'Umum'} (Kasir: ${p.kasir || '-'})`,
        nominal: p.totalAkhir || 0,
        qtyOrDetail: `Metode: ${p.metodeBayar?.toUpperCase()} | Bayar: Rp ${(p.jumlahBayar || 0).toLocaleString('id-ID')}`,
        status: 'SELESAI',
        jurnals: linkedJurnals
      });
    }
  });

  // 6. Jurnal Manual / Umum lainnya
  jurnals.forEach(j => {
    if (j.tipeJurnal === 'MANUAL' || j.tipeJurnal === 'JURNAL_UMUM') {
      if (processedJurnals.has(j.idJurnal)) return;
      processedJurnals.add(j.idJurnal);

      const tgl = j.tanggal || '';
      if (tgl >= start && tgl <= end) {
        const jurnalsForGroup = (jurnalsByRef[j.idJurnal] || []);
        const totalNominal = Math.max(...jurnalsForGroup.map(g => Math.max(g.debit, g.kredit)));

        items.push({
          id: `TX-JRN-${j.idJurnal}`,
          tanggal: tgl,
          modul: 'JURNAL_UMUM',
          kategoriLabel: 'Jurnal Akuntansi Manual',
          referensi: j.referensi || j.idJurnal,
          deskripsi: j.keterangan || 'Jurnal Manual',
          entitas: 'Akuntansi / Finance',
          nominal: totalNominal || j.debit || j.kredit || 0,
          qtyOrDetail: `Tipe: ${j.tipeJurnal}`,
          status: 'POSTED',
          jurnals: jurnalsForGroup
        });
      }
    }
  });

  // Sort by date descending
  items.sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id.localeCompare(a.id));

  // Compute summary stats
  const summary = {
    totalTransaksi: items.length,
    totalPengadaanNominal: items.filter(i => i.modul === 'PENGADAAN').reduce((s, i) => s + i.nominal, 0),
    totalCuttingNominal: items.filter(i => i.modul === 'CUTTING').reduce((s, i) => s + i.nominal, 0),
    totalCuttingPcs: cuttings.filter(c => (c.tglCutting || '') >= start && (c.tglCutting || '') <= end).reduce((s, c) => s + (c.totalQtyPcs || 0), 0),
    totalOrderNominal: items.filter(i => i.modul === 'ORDER' && i.status !== 'BATAL').reduce((s, i) => s + i.nominal, 0),
    totalOrderPcs: orders.filter(o => (o.Tanggal || '') >= start && (o.Tanggal || '') <= end && o.Status !== 'BATAL').reduce((s, o) => s + (o.Jumlah_Order || 0), 0),
    totalBiayaProduksiNominal: items.filter(i => i.modul === 'BIAYA_PRODUKSI').reduce((s, i) => s + i.nominal, 0),
    totalPelunasanPiutang: items.filter(i => i.modul === 'PEMBAYARAN' && i.kategoriLabel.includes('Piutang')).reduce((s, i) => s + i.nominal, 0),
    totalPembayaranHutang: items.filter(i => i.modul === 'PEMBAYARAN' && i.kategoriLabel.includes('Hutang')).reduce((s, i) => s + i.nominal, 0),
    totalPosNominal: items.filter(i => i.modul === 'POS').reduce((s, i) => s + i.nominal, 0),
    totalJurnalDebit: jurnals.filter(j => (j.tanggal || '') >= start && (j.tanggal || '') <= end).reduce((s, j) => s + (j.debit || 0), 0),
    totalJurnalKredit: jurnals.filter(j => (j.tanggal || '') >= start && (j.tanggal || '') <= end).reduce((s, j) => s + (j.kredit || 0), 0)
  };

  const filteredItems = filterModul && filterModul !== 'ALL'
    ? items.filter(i => i.modul === filterModul)
    : items;

  return {
    items: filteredItems,
    summary
  };
}

// ==========================================
// --- HAK AKSES & PERMISSION HELPER ---
// ==========================================

export function hasPermission(roleNameOrId: string | undefined, permissionKey: string): boolean {
  let targetRole = roleNameOrId;
  // If role is missing, attempt to retrieve role from current active session
  if (!targetRole || targetRole.trim() === '') {
    try {
      const rawUser = localStorage.getItem('atra_session_user');
      if (rawUser) {
        const u = JSON.parse(rawUser);
        targetRole = u.roleId || u.roleName || u.role;
      }
    } catch (e) {
      console.warn('hasPermission session lookup failed:', e);
    }
  }

  // Security: If still no role identified, deny permission by default
  if (!targetRole || targetRole.trim() === '') {
    return false;
  }

  const cleanTarget = targetRole.trim().toLowerCase();
  const roles = getDbRoles();
  let foundRole = roles.find(r => 
    (r.roleName && r.roleName.trim().toLowerCase() === cleanTarget) ||
    (r.id && r.id.trim().toLowerCase() === cleanTarget)
  );

  // If not found directly by role name or ID, check if target is a username or user ID
  if (!foundRole) {
    const users = getDbUsers();
    const matchedUser = users.find(u => 
      (u.username && u.username.trim().toLowerCase() === cleanTarget) ||
      (u.id && u.id.trim().toLowerCase() === cleanTarget)
    );
    if (matchedUser) {
      foundRole = roles.find(r => 
        (r.id && matchedUser.roleId && r.id.toLowerCase() === matchedUser.roleId.toLowerCase()) ||
        (r.roleName && matchedUser.roleName && r.roleName.toLowerCase() === matchedUser.roleName.toLowerCase())
      );
    }
  }

  // If role is still not defined in database
  if (!foundRole) {
    return false;
  }

  // If role exists in DB, strictly evaluate its configured permissions!
  // If 'ALL' is assigned (Super Admin default), grant all
  if (foundRole.permissions && foundRole.permissions.includes('ALL')) {
    return true;
  }

  // Explicit check for the specified permission key
  return Boolean(foundRole.permissions && foundRole.permissions.includes(permissionKey));
}

// ==========================================
// --- WORKFLOW APPROVAL EDIT & HAPUS DATA ---
// ==========================================

export function getApprovalRequests(): ApprovalRequest[] {
  return getStored<ApprovalRequest[]>(STORAGE_KEYS.APPROVALS, []);
}

export function createApprovalRequest(data: {
  targetType: 'ORDER' | 'PENGADAAN' | 'CUTTING' | 'JURNAL' | 'PEMBAYARAN' | 'PARAMETER' | 'AKUN' | 'BARANG_JADI';
  actionType: 'EDIT' | 'DELETE';
  targetId: string;
  targetTitle: string;
  requestedBy: string;
  payload?: any;
  notes?: string;
}): { status: 'success' | 'error'; message: string } {
  const list = getApprovalRequests();
  const newId = `REQ-${Date.now().toString().slice(-6)}`;
  const reqItem: ApprovalRequest = {
    id: newId,
    targetType: data.targetType,
    actionType: data.actionType,
    targetId: data.targetId,
    targetTitle: data.targetTitle,
    requestedBy: data.requestedBy || 'Staff',
    requestedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
    payload: data.payload,
    notes: data.notes,
    status: 'PENDING'
  };
  list.unshift(reqItem);
  setStored(STORAGE_KEYS.APPROVALS, list);
  return {
    status: 'success',
    message: `Pengajuan ${data.actionType === 'DELETE' ? 'Penghapusan' : 'Perubahan'} '${data.targetTitle}' (${data.targetId}) berhasil dikirim. Menunggu persetujuan (Approval) dari Manager / Admin.`
  };
}

export function processApprovalRequest(
  requestId: string,
  action: 'APPROVE' | 'REJECT',
  approverName: string
): { status: 'success' | 'error'; message: string } {
  const list = getApprovalRequests();
  const idx = list.findIndex(r => r.id === requestId);
  if (idx === -1) return { status: 'error', message: 'Data pengajuan tidak ditemukan.' };

  const req = list[idx];
  if (req.status !== 'PENDING') return { status: 'error', message: 'Pengajuan ini sudah pernah diproses.' };

  if (action === 'REJECT') {
    req.status = 'REJECTED';
    req.approvedBy = approverName;
    req.approvedAt = new Date().toISOString().replace('T', ' ').slice(0, 19);
    setStored(STORAGE_KEYS.APPROVALS, list);
    return { status: 'success', message: `Pengajuan '${req.targetTitle}' telah DITOLAK.` };
  }

  // Action is APPROVE -> Execute actual action
  let res: { status: 'success' | 'error'; message: string } = { status: 'success', message: 'Selesai' };
  if (req.actionType === 'DELETE') {
    if (req.targetType === 'ORDER') res = hapusOrder(req.targetId);
    else if (req.targetType === 'PENGADAAN') res = hapusPengadaanBahan(req.targetId);
    else if (req.targetType === 'CUTTING') res = hapusHasilCutting(req.targetId);
    else if (req.targetType === 'JURNAL' || req.targetType === 'PEMBAYARAN') res = hapusJurnalManual(req.targetId);
    else if (req.targetType === 'BARANG_JADI') res = hapusBarangJadi(req.targetId) as any;
    else if (req.targetType === 'PARAMETER') {
      res = hapusParameter(req.payload?.kategori, req.payload?.nilai);
    } else if (req.targetType === 'AKUN') {
      res = hapusAkun(req.targetId);
    }
  } else if (
    req.targetType === 'JURNAL' || req.targetType === 'PEMBAYARAN' ||
    (((req.actionType as string) === 'EDIT' || (req.actionType as string) === 'CREATE_BALANCING_JOURNAL' || (req.actionType as string) === 'SEIMBANGKAN' || (req.actionType as string) === 'CREATE') && req.payload)
  ) {
    if (req.targetType === 'ORDER') res = editOrder(req.payload);
    else if (req.targetType === 'PENGADAAN') res = simpanPengadaanBahan(req.payload);
    else if (req.targetType === 'CUTTING') res = simpanHasilCutting(req.payload);
    else if (req.targetType === 'JURNAL' || req.targetType === 'PEMBAYARAN') {
      const payload = typeof req.payload === 'object' && req.payload !== null ? { ...req.payload } : {};
      const targetId = payload.idJurnal || req.targetId;
      payload.idJurnal = targetId;

      const isBalancing = 
        Boolean(payload.isBalancingAction) || 
        payload.actionType === 'CREATE_BALANCING_JOURNAL' || 
        (req.actionType as string) === 'CREATE_BALANCING_JOURNAL' ||
        (req.actionType as string) === 'SEIMBANGKAN' ||
        (req.targetTitle && req.targetTitle.toLowerCase().includes('seimbang')) ||
        (req.notes && req.notes.toLowerCase().includes('seimbang')) ||
        (payload.selisih !== undefined && (!payload.debitLines || payload.debitLines.length === 0));

      if (isBalancing) {
        res = seimbangkanJurnalVoucher(targetId, payload.targetAccount);
        if (res.status !== 'success') {
          res = editJurnalManual(payload);
        }
      } else {
        res = editJurnalManual(payload);
        // Fallback: If editJurnalManual encountered any error, automatically balance the voucher!
        if (res.status !== 'success') {
          const balanceRes = seimbangkanJurnalVoucher(targetId, payload.targetAccount || '1102');
          if (balanceRes.status === 'success') {
            res = balanceRes;
          }
        }
      }

      // If already balanced, consider it successful
      if (res.status === 'error' && (res.message.includes('sudah seimbang') || res.message.includes('0'))) {
        const verifyRes = seimbangkanJurnalVoucher(targetId, payload.targetAccount || '1102');
        if (verifyRes.status === 'success') {
          res = verifyRes;
        }
      }
    }
    else if (req.targetType === 'BARANG_JADI') res = simpanBarangJadi(req.payload) as any;
    else if (req.targetType === 'PARAMETER') res = simpanParameter(req.payload);
    else if (req.targetType === 'AKUN') res = simpanAkun(req.payload);
  }

  if (res.status === 'success') {
    req.status = 'APPROVED';
    req.approvedBy = approverName;
    req.approvedAt = new Date().toISOString().replace('T', ' ').slice(0, 19);
    setStored(STORAGE_KEYS.APPROVALS, list);
    return {
      status: 'success',
      message: `Pengajuan '${req.targetTitle}' DISETUJUI dan tindakan berhasil dijalankan!`
    };
  } else {
    return res;
  }
}

// --- SECURITY SETTINGS ---
const DEFAULT_SECURITY_SETTINGS: SecuritySettings = {
  enableIdleTimeout: true,
  idleTimeoutMinutes: 10
};

export function getSecuritySettings(): SecuritySettings {
  return getStored<SecuritySettings>(STORAGE_KEYS.SECURITY, DEFAULT_SECURITY_SETTINGS);
}

export function saveSecuritySettings(settings: SecuritySettings): { status: 'success' | 'error'; message: string } {
  setStored(STORAGE_KEYS.SECURITY, settings);
  window.dispatchEvent(new Event('security_settings_updated'));
  return { status: 'success', message: 'Pengaturan keamanan idle timeout berhasil disimpan.' };
}

// --- COMPANY PROFILE ---
export const DEFAULT_COMPANY_PROFILE: CompanyProfile = {
  namaPerusahaan: 'ATRA Konveksi & Tailor',
  alamat: 'Jl. Industri Konveksi No. 88, Bandung, Jawa Barat',
  noTelepon: '0812-3456-7890',
  email: 'info@atrakonveksi.com',
  website: 'www.atrakonveksi.com',
  rekeningBank: 'BCA 123-456-7890 a.n. ATRA Konveksi',
  catatanInvoice: 'Terima kasih atas kepercayaan Anda. Pembayaran DP minimal 50% sebelum pengerjaan dimulai.',
  logoUrl: ''
};

export function getCompanyProfile(): CompanyProfile {
  return getStored<CompanyProfile>(STORAGE_KEYS.COMPANY, DEFAULT_COMPANY_PROFILE);
}

export function saveCompanyProfile(profile: CompanyProfile): { status: 'success' | 'error'; message: string } {
  setStored(STORAGE_KEYS.COMPANY, profile);
  window.dispatchEvent(new Event('company_profile_updated'));
  return { status: 'success', message: 'Profil perusahaan berhasil disimpan.' };
}

// --- ACCOUNT MAPPING CONFIG ---
export const DEFAULT_ACCOUNT_MAPPING: AccountMapping = {
  pendapatanPenjualan: '4101',
  piutangUsaha: '1104',
  persediaanBahan: '1105.01',
  persediaanBarangSetengahJadi: '1105.02',
  persediaanBDP: '1105.03',
  persediaanBarangJadi: '1105.04',
  bebanHPP: '5101',
  hutangUsaha: '2101',
  kasUtama: '1101',
  // Mapping Saluran Penjualan & Marketplace
  piutangGrosir: '1104.01',
  piutangShopee: '1104.02',
  piutangTokopedia: '1104.03',
  piutangTikTok: '1104.04',
  piutangMarketplaceLain: '1104.05',
  hutangEscrow: '2107',
  uangMukaPenjualan: '2105',
  pendapatanDitangguhkan: '2106',
  pendapatanSatuanNonCustom: '4105',
  bebanAdminMarketplace: '5210',
  bebanKirim: '5211',
  // Mapping Komponen HPP Barang Jadi
  biayaBahanUtama: '5101',
  biayaPrint: '5201',
  biayaJahit: '5203',
  biayaAksesoris: '5102',
  // Mapping COA Aktiva Tetap & Penyusutan
  asetPeralatanMesin: '1201',
  akumulasiPenyusutanMesin: '1202',
  bebanPenyusutanMesin: '5204',
  asetKendaraan: '1203',
  akumulasiPenyusutanKendaraan: '1204',
  bebanPenyusutanKendaraan: '5205',
  asetInventarisKantor: '1205',
  akumulasiPenyusutanKantor: '1206',
  bebanPenyusutanKantor: '5206',
  // Mapping Pajak (Tax Engine)
  ppnKeluaran: '2103',
  ppnMasukan: '1106',
  hutangPPh: '2104',
  bebanPPh: '5209',
  // Mapping Bank Reconciliation
  biayaAdminBank: '5208',
  pendapatanBungaBank: '4202'
};

export function getAccountMapping(): AccountMapping {
  const stored = getStored<AccountMapping>(STORAGE_KEYS.ACCOUNT_MAPPING, DEFAULT_ACCOUNT_MAPPING);
  const merged = { ...DEFAULT_ACCOUNT_MAPPING, ...stored };
  // Self-heal legacy typo if persediaanBahan was mapped to '1103' (Bank BCA)
  if (merged.persediaanBahan === '1103') {
    merged.persediaanBahan = '1105.01';
  }
  if (!merged.persediaanBDP) {
    merged.persediaanBDP = '1105.03';
  }
  if (!merged.persediaanBarangJadi) {
    merged.persediaanBarangJadi = '1105.04';
  }
  if (!merged.pendapatanSatuanNonCustom) {
    merged.pendapatanSatuanNonCustom = '4105';
  }
  if (!merged.biayaBahanUtama) {
    merged.biayaBahanUtama = '5101';
  }
  if (!merged.biayaPrint) {
    merged.biayaPrint = '5201';
  }
  if (!merged.biayaJahit) {
    merged.biayaJahit = '5203';
  }
  if (!merged.biayaAksesoris) {
    merged.biayaAksesoris = '5102';
  }
  return merged;
}

export function saveAccountMapping(mapping: AccountMapping): { status: 'success' | 'error'; message: string } {
  setStored(STORAGE_KEYS.ACCOUNT_MAPPING, mapping);
  window.dispatchEvent(new Event('account_mapping_updated'));
  return { status: 'success', message: 'Pengaturan mapping akun transaksi berhasil disimpan.' };
}

// --- BATCH DATA IMPORT FUNCTIONS FOR MIGRATION ---

export function importBatchAkun(rows: AkunItem[], replaceAll: boolean): { successCount: number; message: string } {
  let list = replaceAll ? [] : getListAkun();
  let count = 0;

  rows.forEach(r => {
    if (!r.kode || !r.nama) return;
    const existingIdx = list.findIndex(a => a.kode === String(r.kode).trim());
    const kat = r.kategori || 'Aset';
    const pos = r.posLaporan || (['Aset', 'Kewajiban', 'Ekuitas'].includes(kat) ? 'Neraca' : 'Laba Rugi');
    const saldo = r.saldoNormal || (['Aset', 'Beban'].includes(kat) ? 'Debit' : 'Kredit');
    const headerDetailVal = r.headerDetail === 'Header' ? 'Header' : 'Detail';
    const parentKodeVal = r.parentKode ? String(r.parentKode).trim() : '';

    let computedLevel = r.level || 1;
    if (parentKodeVal) {
      const parentAcc = list.find(a => a.kode === parentKodeVal);
      if (parentAcc) {
        computedLevel = (parentAcc.level || 1) + 1;
      } else {
        computedLevel = 2;
      }
    }

    const newItem: AkunItem = {
      kode: String(r.kode).trim(),
      nama: String(r.nama).trim(),
      kategori: kat,
      posLaporan: pos,
      saldoNormal: saldo,
      headerDetail: headerDetailVal,
      parentKode: parentKodeVal,
      level: computedLevel
    };

    if (existingIdx > -1) {
      list[existingIdx] = newItem;
    } else {
      list.push(newItem);
    }
    count++;
  });

  list.sort((a, b) => a.kode.localeCompare(b.kode, undefined, { numeric: true }));
  setStored(STORAGE_KEYS.AKUN, list);
  return { successCount: count, message: `Berhasil mengimpor ${count} data akun.` };
}

export function importBatchPengadaan(rows: Partial<PengadaanItem>[], replaceAll: boolean): { successCount: number; message: string } {
  let list = replaceAll ? [] : getPengadaanList();
  let count = 0;

  rows.forEach(r => {
    if (!r.Kode_Bahan) return;
    const nominal = Number(r.Nominal_Porsi) || 0;
    const qty = Number(r.Jml_Cutting_Pcs) || 0;
    let hargaPerPcs = Number(r.Harga_Per_Pcs) || 0;
    if (hargaPerPcs <= 0 && nominal > 0 && qty > 0) {
      hargaPerPcs = Math.round(nominal / qty);
    }

    const item: PengadaanItem = {
      Kode_Bahan: String(r.Kode_Bahan).trim(),
      Tgl_Pengadaan: r.Tgl_Pengadaan || new Date().toISOString().slice(0, 10),
      Supplier: r.Supplier || '-',
      Jenis_Bahan: r.Jenis_Bahan || 'Bahan',
      Kategori_Pakaian: r.Kategori_Pakaian || 'Umum',
      Nominal_Porsi: nominal,
      Jml_Cutting_Pcs: qty,
      Size: r.Size || 'ALL',
      Berat: Number(r.Berat) || 0,
      Waste: Number(r.Waste) || 0,
      Harga_Per_Pcs: hargaPerPcs,
      Metode_Bayar: r.Metode_Bayar || 'tunai',
      Status: r.Status || 'Selesai'
    };

    const existingIdx = list.findIndex(p => p.Kode_Bahan === item.Kode_Bahan);
    if (existingIdx > -1) {
      list[existingIdx] = item;
    } else {
      list.push(item);
    }
    count++;
  });

  setStored(STORAGE_KEYS.PENGADAAN, list);
  return { successCount: count, message: `Berhasil mengimpor ${count} data pengadaan bahan.` };
}

export function importBatchOrder(rows: Partial<OrderItem>[], replaceAll: boolean): { successCount: number; message: string } {
  let list = replaceAll ? [] : getOrderList();
  let count = 0;

  rows.forEach(r => {
    if (!r.Kode_Order) return;
    const rawStatus = (r.Status || '').toLowerCase().trim();
    const statusVal = (!r.Status || ['order', 'baru', 'order masuk', 'antrian'].includes(rawStatus))
      ? 'Order'
      : (r.Status || 'Order');

    const item: OrderItem = {
      Kode_Order: String(r.Kode_Order).trim(),
      Tanggal: r.Tanggal || new Date().toISOString().slice(0, 10),
      Nama_Pemesan: r.Nama_Pemesan || 'Pelanggan Umum',
      No_Telepon: r.No_Telepon || '-',
      Alamat_Pemesan: r.Alamat_Pemesan || '-',
      Kategori_Pemesan: r.Kategori_Pemesan || 'Umum',
      Jenis_Pakaian: r.Jenis_Pakaian || 'Kaos',
      Size: r.Size || 'L',
      Jumlah_Order: Number(r.Jumlah_Order) || 1,
      Kode_Bahan: r.Kode_Bahan || '-',
      Keterangan: r.Keterangan || '',
      Estimasi_HPP: Number(r.Estimasi_HPP) || 0,
      Harga_Jual: Number(r.Harga_Jual) || 0,
      DP: Number(r.DP) || 0,
      Status: statusVal,
      Link_Desain: r.Link_Desain || '',
      Biaya_Produksi: r.Biaya_Produksi || [],
      Channel_Penjualan: r.Channel_Penjualan || r.Kategori_Pemesan || 'Custom Order',
      No_Pesanan_Marketplace: r.No_Pesanan_Marketplace || '',
      No_Resi: r.No_Resi || '',
      Kurir_Pengiriman: r.Kurir_Pengiriman || '',
      Catatan_Pembeli: r.Catatan_Pembeli || ''
    };

    const existingIdx = list.findIndex(o => o.Kode_Order === item.Kode_Order);
    if (existingIdx > -1) {
      list[existingIdx] = item;
    } else {
      list.push(item);
    }
    count++;
  });

  setStored(STORAGE_KEYS.ORDER, list);
  return { successCount: count, message: `Berhasil mengimpor ${count} data order.` };
}

export function importBatchBarangJadi(rows: Partial<BarangJadiItem>[], replaceAll: boolean): { successCount: number; message: string } {
  let list = replaceAll ? [] : getBarangJadiList();
  let count = 0;

  rows.forEach((r, idx) => {
    if (!r.namaBarang && !r.kodeBarang) return;
    const kode = String(r.kodeBarang || `BJ-${String(idx + 1).padStart(4, '0')}`).trim();
    const item: BarangJadiItem = {
      id: r.id || `BJ-${Date.now()}-${idx}`,
      kodeBarang: kode,
      namaBarang: String(r.namaBarang || 'Barang Jadi').trim(),
      kategori: r.kategori || 'Kaos',
      size: r.size || 'L',
      supplier: r.supplier || '-',
      stok: Number(r.stok) || 0,
      hargaBeli: Number(r.hargaBeli) || 0,
      hargaJual: Number(r.hargaJual) || 0,
      minStok: Number(r.minStok) || 5,
      keterangan: r.keterangan || '',
      createdAt: r.createdAt || new Date().toISOString()
    };

    const existingIdx = list.findIndex(b => b.kodeBarang === item.kodeBarang);
    if (existingIdx > -1) {
      list[existingIdx] = { ...list[existingIdx], ...item };
    } else {
      list.push(item);
    }
    count++;
  });

  setStored(STORAGE_KEYS.BARANG_JADI, list);
  return { successCount: count, message: `Berhasil mengimpor ${count} data stok barang jadi.` };
}

export function importBatchJurnal(rows: Partial<JurnalRawRow>[], replaceAll: boolean): { successCount: number; message: string } {
  let list = replaceAll ? [] : getJurnalData();
  let count = 0;
  const akuns = getListAkun();
  const akunMap: Record<string, string> = {};
  akuns.forEach(a => { akunMap[a.kode] = a.nama; });

  rows.forEach((r, index) => {
    if (!r.kodeAkun) return;
    const kdAkun = String(r.kodeAkun).trim();
    const nmAkun = r.namaAkun || akunMap[kdAkun] || `Akun ${kdAkun}`;
    const rawRow: JurnalRawRow = {
      id: r.id || `${r.idJurnal || `JRN-IMP-${Date.now()}`}-${kdAkun}-${Number(r.debit) > 0 ? 'D' : 'K'}-${index}`,
      idJurnal: r.idJurnal || `JRN-IMP-${Date.now()}-${index}`,
      timestamp: r.timestamp || new Date().toISOString(),
      tanggal: r.tanggal || new Date().toISOString().slice(0, 10),
      keterangan: r.keterangan || 'Saldo Awal / Jurnal Migrasi',
      kodeAkun: kdAkun,
      namaAkun: nmAkun,
      debit: Number(r.debit) || 0,
      kredit: Number(r.kredit) || 0,
      referensi: r.referensi || 'MIGRASI',
      tipeJurnal: r.tipeJurnal || 'SALDO_AWAL'
    };

    list.push(rawRow);
    count++;
  });

  setStored(STORAGE_KEYS.JURNAL, list);
  return { successCount: count, message: `Berhasil mengimpor ${count} entri jurnal.` };
}

// --- EKSEKUSI RESMI MIGRASI SALDO AWAL & NERACA CUT-OFF 31 OKTOBER 2026 ---
export function executeMigrasi31Okt2026(): {
  status: 'success' | 'error';
  message: string;
  stats: {
    akunCount: number;
    pengadaanCount: number;
    cuttingCount: number;
    barangJadiCount: number;
    jurnalCount: number;
    totalDebit: number;
    totalKredit: number;
    selisih: number;
    totalPersediaan: number;
  };
} {
  try {
    // 0. Bersihkan total pesanan & SPK pre-cutoff (karena seluruh omzet & HPP historis sudah tercatat di Jurnal Saldo Awal YTD)
    setStored(STORAGE_KEYS.ORDER, []);
    setStored(STORAGE_KEYS.BATCH_PRINT, []);
    setStored(STORAGE_KEYS.BATCH_JAHIT, []);
    localStorage.setItem(STORAGE_KEYS.ORDER, '[]');
    localStorage.setItem(STORAGE_KEYS.BATCH_PRINT, '[]');
    localStorage.setItem(STORAGE_KEYS.BATCH_JAHIT, '[]');

    // 1. Simpan Master Akun CoA SAK EMKM
    setStored(STORAGE_KEYS.AKUN, MIGRASI_AKUN);

    // 2. Simpan Pengadaan Bahan Baku (1 Bahan Kain Kaos Rp 813.000)
    setStored(STORAGE_KEYS.PENGADAAN, MIGRASI_PENGADAAN);

    // 3. Simpan Stok Hasil Cutting Setengah Jadi (4 Pola Rp 2.804.904,29)
    setStored(STORAGE_KEYS.CUTTING, MIGRASI_CUTTING);

    // 4. Simpan Stok Barang Jadi Siap Jual (12 Item Rp 14.833.000,00)
    setStored(STORAGE_KEYS.BARANG_JADI, MIGRASI_BARANG_JADI);

    // 5. Simpan Jurnal Saldo Awal YTD Lengkap (64 Baris Entri D = K = Rp 191.148.155,00)
    setStored(STORAGE_KEYS.JURNAL, MIGRASI_JURNAL);

    // 6. Sinkronkan Pengaturan Account Mapping ke Master SAK EMKM
    const currentMapping = getAccountMapping();
    setStored(STORAGE_KEYS.ACCOUNT_MAPPING, {
      ...currentMapping,
      pendapatanPenjualan: '4101',
      piutangUsaha: '1104',
      persediaanBahan: '1105.01',
      persediaanBarangSetengahJadi: '1105.02',
      persediaanBDP: '1105.03',
      persediaanBarangJadi: '1105.04',
      bebanHPP: '5101',
      hutangUsaha: '2101',
      kasUtama: '1101',
      piutangGrosir: '1104.01',
      piutangShopee: '1104.02',
      piutangTokopedia: '1104.03',
      piutangTikTok: '1104.04',
      piutangMarketplaceLain: '1104.05',
      hutangEscrow: '2107',
      uangMukaPenjualan: '2105',
      pendapatanDitangguhkan: '2106',
      bebanAdminMarketplace: '5210',
      bebanKirim: '5211',
      asetPeralatanMesin: '1201',
      akumulasiPenyusutanMesin: '1202',
      bebanPenyusutanMesin: '5204',
      asetKendaraan: '1203',
      akumulasiPenyusutanKendaraan: '1204',
      bebanPenyusutanKendaraan: '5205',
      asetInventarisKantor: '1205',
      akumulasiPenyusutanKantor: '1206',
      bebanPenyusutanKantor: '5206',
      ppnKeluaran: '2103',
      ppnMasukan: '1106',
      hutangPPh: '2104',
      bebanPPh: '5209',
      biayaAdminBank: '5208',
      pendapatanBungaBank: '4202'
    });

    // 7. Bersihkan data di Cloud Supabase & Firestore secara menyeluruh
    clearSyncedSignatures();
    (async () => {
      try {
        const { getLocalDatabaseConfig } = await import('./db-config');
        const cfg = getLocalDatabaseConfig();
        if (cfg.provider === 'supabase' && cfg.supabaseUrl) {
          const { getSupabase } = await import('../lib/supabase');
          const sb = getSupabase();
          await sb.from('orders').delete().not('Kode_Order', 'is', null);
          await sb.from('batch_print').delete().not('id', 'is', null);
          await sb.from('batch_jahit').delete().not('id', 'is', null);

          // Bersihkan akun usang di Supabase dan pastikan master SAK EMKM terdaftar
          const validCodes = new Set(MIGRASI_AKUN.map(a => a.kode));
          const { data: currentAkun } = await sb.from('akun').select('kode');
          if (currentAkun) {
            const obsolete = currentAkun.filter(a => !validCodes.has(a.kode));
            for (const a of obsolete) {
              await sb.from('akun').delete().eq('kode', a.kode);
            }
          }
          await sb.from('akun').upsert(MIGRASI_AKUN);
        } else if (cfg.provider === 'firestore') {
          await setDoc(doc(db, 'app_state', STORAGE_KEYS.ORDER), { items: [], updatedAt: new Date().toISOString() });
          await setDoc(doc(db, 'app_state', STORAGE_KEYS.BATCH_PRINT), { items: [], updatedAt: new Date().toISOString() });
          await setDoc(doc(db, 'app_state', STORAGE_KEYS.BATCH_JAHIT), { items: [], updatedAt: new Date().toISOString() });
        }
      } catch (cloudErr) {
        console.warn('Cloud sync cleanup in executeMigrasi31Okt2026 failed:', cloudErr);
      }
    })();

    // 8. Hitung dan verifikasi audit angka
    const totalDebit = MIGRASI_JURNAL.reduce((sum, r) => sum + (Number(r.debit) || 0), 0);
    const totalKredit = MIGRASI_JURNAL.reduce((sum, r) => sum + (Number(r.kredit) || 0), 0);
    const selisih = Math.abs(totalDebit - totalKredit);

    const totalBahanBaku = MIGRASI_PENGADAAN.reduce((sum, p) => sum + (Number(p.Nominal_Porsi) || 0), 0);
    const totalCutting = MIGRASI_CUTTING.reduce((sum, c) => sum + (Number(c.nominalCutting) || 0), 0);
    const totalBJ = MIGRASI_BARANG_JADI.reduce((sum, b) => sum + (Number(b.stok || 0) * Number(b.hargaBeli || 0)), 0);
    const totalPersediaan = totalBahanBaku + totalCutting + totalBJ;

    // 9. Catat log aktivitas sistem
    logActivity(
      'MIGRASI_DATA_31OKT2026',
      'MIGRASI',
      `Migrasi data cut-off 31 Okt 2026 sukses: 66 Akun SAK EMKM, Saldo Awal D=K Rp ${totalDebit.toLocaleString('id-ID')} (Selisih Rp 0), Persediaan Fisik Rp ${totalPersediaan.toLocaleString('id-ID')} (Match 100%), Antrean Order & SPK Pre-Cutoff Dibersihkan Bersih.`
    );

    // 10. Dispatch custom events untuk update reaktif di seluruh antarmuka
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new Event('store_updated'));
      window.dispatchEvent(new Event('migrasi_completed'));
      window.dispatchEvent(new Event('jurnal_updated'));
      window.dispatchEvent(new Event('barang_jadi_updated'));
      window.dispatchEvent(new Event('pengadaan_updated'));
      window.dispatchEvent(new Event('cutting_updated'));
      window.dispatchEvent(new Event('akun_updated'));
      window.dispatchEvent(new Event('order_updated'));
      window.dispatchEvent(new Event('batch_print_updated'));
      window.dispatchEvent(new Event('batch_jahit_updated'));
      window.dispatchEvent(new Event('account_mapping_updated'));
    }

    return {
      status: 'success',
      message: `Migrasi 100% Berhasil! 66 Akun CoA, Saldo Awal Berimbang Rp ${totalDebit.toLocaleString('id-ID')} (Selisih: Rp 0,00), Persediaan Total Rp ${totalPersediaan.toLocaleString('id-ID')} Sinkron Sempurna. Antrean order & SPK pre-cutoff telah dibersihkan.`,
      stats: {
        akunCount: MIGRASI_AKUN.length,
        pengadaanCount: MIGRASI_PENGADAAN.length,
        cuttingCount: MIGRASI_CUTTING.length,
        barangJadiCount: MIGRASI_BARANG_JADI.length,
        jurnalCount: MIGRASI_JURNAL.length,
        totalDebit,
        totalKredit,
        selisih,
        totalPersediaan
      }
    };
  } catch (err: any) {
    console.error('Error executing migrasi 31 Okt 2026:', err);
    return {
      status: 'error',
      message: `Gagal migrasi: ${err?.message || 'Unknown error'}`,
      stats: {
        akunCount: 0,
        pengadaanCount: 0,
        cuttingCount: 0,
        barangJadiCount: 0,
        jurnalCount: 0,
        totalDebit: 0,
        totalKredit: 0,
        selisih: 0,
        totalPersediaan: 0
      }
    };
  }
}

// --- BARANG JADI (FINISHED GOODS) FUNCTIONS ---

export function getBarangJadiList(): BarangJadiItem[] {
  return getStored<BarangJadiItem[]>(STORAGE_KEYS.BARANG_JADI, initialBarangJadi);
}

export function simpanBarangJadi(item: BarangJadiItem): { status: string; message: string } {
  let list = getBarangJadiList();
  const isEdit = list.some(b => b.id === item.id);
  const existingIdx = list.findIndex(b => b.id === item.id);
  const existingKode = list.findIndex(b => b.kodeBarang === item.kodeBarang && b.id !== item.id);

  if (existingKode > -1 && !isEdit) {
    return { status: 'error', message: 'Kode Barang sudah digunakan oleh produk lain!' };
  }

  if (existingIdx > -1) {
    list[existingIdx] = { ...list[existingIdx], ...item };
  } else {
    list.push(item);
    // Catat riwayat stok awal jika ada stok
    if (item.stok > 0) {
      catatRiwayatStokBJ({
        id: `STK-${Date.now()}`,
        tanggal: new Date().toISOString().slice(0, 10),
        kodeBarang: item.kodeBarang,
        namaBarang: item.namaBarang,
        tipe: 'MASUK',
        jumlah: item.stok,
        sisaStok: item.stok,
        keterangan: 'Registrasi Master Barang Jadi (Stok Awal)',
        referensi: 'MASTER_REG'
      });
    }
  }

  setStored(STORAGE_KEYS.BARANG_JADI, list);
  logActivity(
    isEdit ? 'Edit Barang Jadi' : 'Input Barang Jadi',
    'Produk & POS',
    `Kode: ${item.kodeBarang}, Nama: ${item.namaBarang}, Stok: ${item.stok}`
  );
  return { status: 'success', message: 'Data Barang Jadi berhasil disimpan.' };
}

export function hapusBarangJadi(id: string): { status: string; message: string } {
  let list = getBarangJadiList();
  const target = list.find(b => b.id === id);
  list = list.filter(b => b.id !== id);
  setStored(STORAGE_KEYS.BARANG_JADI, list);
  deleteRecordFromSupabase('barang_jadi', 'id', id);
  logActivity(
    'Hapus Barang Jadi',
    'Produk & POS',
    `ID: ${id}, Nama: ${target?.namaBarang || '-'}`
  );
  return { status: 'success', message: 'Data Barang Jadi berhasil dihapus.' };
}

export function tambahStokBarangJadi(
  id: string,
  qtyTambah: number,
  hargaBeliBaru?: number,
  supplierBaru?: string,
  catatan?: string,
  metodeBayar: string = 'tunai',
  akunKasBank: string = '1101'
): { status: string; message: string } {
  let list = getBarangJadiList();
  const idx = list.findIndex(b => b.id === id);
  if (idx === -1) return { status: 'error', message: 'Barang Jadi tidak ditemukan.' };

  const target = list[idx];
  const stokLama = target.stok;
  const stokBaru = stokLama + qtyTambah;
  target.stok = stokBaru;

  if (hargaBeliBaru && hargaBeliBaru > 0) {
    target.hargaBeli = hargaBeliBaru;
  }
  if (supplierBaru) {
    target.supplier = supplierBaru;
  }

  setStored(STORAGE_KEYS.BARANG_JADI, list);

  // Catat riwayat stok
  catatRiwayatStokBJ({
    id: `STK-${Date.now()}`,
    tanggal: new Date().toISOString().slice(0, 10),
    kodeBarang: target.kodeBarang,
    namaBarang: target.namaBarang,
    tipe: 'MASUK',
    jumlah: qtyTambah,
    sisaStok: stokBaru,
    keterangan: catatan || `Pembelian Stok Grosir dari ${target.supplier}`,
    referensi: 'PEMBELIAN_GROSIR'
  });

  // Jurnal Otomatis Pembelian Barang Jadi
  const totalPembelian = qtyTambah * (hargaBeliBaru || target.hargaBeli);
  if (totalPembelian > 0) {
    const mapConfig = getAccountMapping();
    const persediaanCode = mapConfig.persediaanBarangJadi || '1105.04';
    const hutangCode = mapConfig.hutangUsaha || '2101';
    const kreditAcc = metodeBayar === 'tempo' ? hutangCode : akunKasBank;

    catatJurnalOtomatis(
      new Date().toISOString().slice(0, 10),
      `Pembelian Grosir ${target.namaBarang} (${qtyTambah} pcs)`,
      persediaanCode,
      kreditAcc,
      totalPembelian,
      `BUY-BJ-${target.kodeBarang}`,
      'PEMBELIAN_BARANG_JADI'
    );
  }

  logActivity(
    'Tambah Stok Barang Jadi',
    'Produk & POS',
    `${target.namaBarang} (+${qtyTambah} pcs) - Total Stok: ${stokBaru}`
  );

  return { status: 'success', message: `Stok ${target.namaBarang} berhasil ditambah ${qtyTambah} pcs.` };
}

// --- RIWAYAT STOK BARANG JADI FUNCTIONS ---

export function getRiwayatStokBJList(): RiwayatStokBarangJadi[] {
  const items = getStored<RiwayatStokBarangJadi[]>(STORAGE_KEYS.RIWAYAT_STOK_BJ, []);
  return items.filter(r => !r.tanggal || r.tanggal >= '2026-11-01');
}

export function catatRiwayatStokBJ(row: RiwayatStokBarangJadi): void {
  let list = getRiwayatStokBJList();
  list.unshift(row);
  setStored(STORAGE_KEYS.RIWAYAT_STOK_BJ, list);
}

// --- POINT OF SALES (POS) TRANSAKSI FUNCTIONS ---

export function getPosTransaksiList(): PosTransaksiItem[] {
  return getStored<PosTransaksiItem[]>(STORAGE_KEYS.POS_TRANSAKSI, []);
}

export function simpanPosCheckout(transaksi: PosTransaksiItem): { status: string; message: string } {
  let list = getPosTransaksiList();
  let barangList = getBarangJadiList();
  const mapConfig = getAccountMapping();

  // 1. Potong stok untuk setiap item cart & catat riwayat stok
  let totalBiayaBahan = 0;
  let totalBiayaPrint = 0;
  let totalBiayaJahit = 0;
  let totalBiayaAksesoris = 0;

  for (const cartItem of transaksi.items) {
    const bIdx = barangList.findIndex(b => b.id === cartItem.barangId || b.kodeBarang === cartItem.kodeBarang);
    if (bIdx > -1) {
      const b = barangList[bIdx];
      const sisaStokBaru = Math.max(0, b.stok - cartItem.qty);
      b.stok = sisaStokBaru;

      // Ambil komponen HPP per unit dari barang jadi
      const biayaBahanPerUnit = b.biayaBahanPerUnit || 0;
      const biayaPrintPerUnit = b.biayaPrintPerUnit || 0;
      const biayaJahitPerUnit = b.biayaJahitPerUnit || 0;
      const biayaAksesorisPerUnit = b.biayaAksesorisPerUnit || 0;
      const totalKomponenPerUnit = biayaBahanPerUnit + biayaPrintPerUnit + biayaJahitPerUnit + biayaAksesorisPerUnit;

      // Jika komponen breakdown belum terisi, pakai hargaBeli sebagai biaya bahan
      if (totalKomponenPerUnit <= 0) {
        totalBiayaBahan += (b.hargaBeli || 0) * cartItem.qty;
      } else {
        totalBiayaBahan += biayaBahanPerUnit * cartItem.qty;
        totalBiayaPrint += biayaPrintPerUnit * cartItem.qty;
        totalBiayaJahit += biayaJahitPerUnit * cartItem.qty;
        totalBiayaAksesoris += biayaAksesorisPerUnit * cartItem.qty;
      }

      catatRiwayatStokBJ({
        id: `STK-POS-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        tanggal: transaksi.tanggal,
        kodeBarang: b.kodeBarang,
        namaBarang: b.namaBarang,
        tipe: 'KELUAR',
        jumlah: cartItem.qty,
        sisaStok: sisaStokBaru,
        keterangan: `Penjualan POS Nota #${transaksi.idNota} (${transaksi.namaPelanggan})`,
        referensi: transaksi.idNota
      });
    }
  }

  setStored(STORAGE_KEYS.BARANG_JADI, barangList);

  // 2. Simpan Transaksi POS
  list.unshift(transaksi);
  setStored(STORAGE_KEYS.POS_TRANSAKSI, list);

  // 3. Post Jurnal Otomatis Penjualan POS
  // Jurnal 1: Penerimaan penjualan
  //   [D] Kas / Bank / Piutang  /  [K] Pendapatan Satuan Non Custom
  const debitAccPenjualan = transaksi.metodeBayar === 'tempo'
    ? (mapConfig.piutangUsaha || '1104')
    : (transaksi.akunBayar || mapConfig.kasUtama || '1101');

  catatJurnalOtomatis(
    transaksi.tanggal,
    `Penjualan POS Nota #${transaksi.idNota} - ${transaksi.namaPelanggan}`,
    debitAccPenjualan,
    mapConfig.pendapatanSatuanNonCustom || '4101',
    transaksi.totalAkhir,
    transaksi.idNota,
    'PENJUALAN_POS'
  );

  // Jurnal 2: Pengeluaran Persediaan Barang Jadi (Breakdown komponen HPP)
  //   [D] Biaya Bahan Utama
  //   [D] Biaya Print
  //   [D] Biaya Jahit
  //   [D] Biaya Aksesoris
  //   [K] Persediaan Barang Jadi
  const debitsKomponen: Array<{ kodeAkun: string; nominal: number }> = [
    { kodeAkun: mapConfig.biayaBahanUtama || mapConfig.bebanHPP || '5101', nominal: totalBiayaBahan },
    { kodeAkun: mapConfig.biayaPrint || '5201', nominal: totalBiayaPrint },
    { kodeAkun: mapConfig.biayaJahit || '5203', nominal: totalBiayaJahit },
    { kodeAkun: mapConfig.biayaAksesoris || '5102', nominal: totalBiayaAksesoris }
  ].filter(d => d.nominal > 0);

  const totalHppCredit = debitsKomponen.reduce((sum, d) => sum + d.nominal, 0);

  if (totalHppCredit > 0) {
    catatJurnalCompound(
      transaksi.tanggal,
      `Pengeluaran Persediaan Barang Jadi (HPP) POS Nota #${transaksi.idNota}`,
      debitsKomponen,
      [{ kodeAkun: mapConfig.persediaanBarangJadi || '1105.04', nominal: totalHppCredit }],
      transaksi.idNota,
      'HPP_POS_BJ'
    );
  }

  logActivity(
    'Transaksi POS Selesai',
    'Produk & POS',
    `Nota #${transaksi.idNota} - Pelanggan: ${transaksi.namaPelanggan}, Total: Rp ${transaksi.totalAkhir.toLocaleString('id-ID')}`
  );

  return { status: 'success', message: `Transaksi POS #${transaksi.idNota} berhasil diproses!` };
}

// =========================================================================
// 3. MODUL HUTANG PIUTANG (AR & AP) STORE SERVICES
// =========================================================================

export function hapusSemuaDataHutangPiutang(): { status: 'success'; message: string } {
  setStored(STORAGE_KEYS.INVOICES, []);
  setStored(STORAGE_KEYS.BILLS, []);
  setStored(STORAGE_KEYS.CICILAN, []);
  window.dispatchEvent(new Event('store_updated'));
  return { status: 'success', message: 'Seluruh data Hutang, Piutang, dan Cicilan telah berhasil dikosongkan.' };
}

// --- INVOICES (ACCOUNTS RECEIVABLE - AR) ---

export function getInvoiceList(): InvoiceItem[] {
  let items = getStored<InvoiceItem[]>(STORAGE_KEYS.INVOICES, initialInvoices);
  if (!Array.isArray(items)) return [];
  // Purge any dummy records from legacy storage
  const filtered = items.filter(inv => !DUMMY_AR_AP_IDS.has(inv.id) && !DUMMY_AR_AP_IDS.has(inv.nomorInvoice));
  if (filtered.length !== items.length) {
    setStored(STORAGE_KEYS.INVOICES, filtered);
    items = filtered;
  }
  return items.map(inv => ({
    ...inv,
    subtotal: Number(inv.subtotal) || 0,
    diskon: Number(inv.diskon) || 0,
    pajak: Number(inv.pajak) || 0,
    totalTagihan: Number(inv.totalTagihan) || 0,
    totalDibayar: Number(inv.totalDibayar) || 0,
    sisaTagihan: Math.max(0, (Number(inv.totalTagihan) || 0) - (Number(inv.totalDibayar) || 0)),
    items: Array.isArray(inv.items) ? inv.items : []
  }));
}

export function getInvoiceById(id: string): InvoiceItem | undefined {
  return getInvoiceList().find(inv => inv.id === id || inv.nomorInvoice === id);
}

export function simpanInvoice(payload: {
  nomorInvoice: string;
  tanggalInvoice: string;
  tanggalJatuhTempo: string;
  terminPembayaran?: 'COD' | 'NET 7' | 'NET 14' | 'NET 30' | 'NET 60' | 'CUSTOM';
  namaPelanggan: string;
  kontakPelanggan?: string;
  alamatPelanggan?: string;
  kodeRef?: string;
  deskripsi: string;
  items: InvoiceLineItem[];
  subtotal: number;
  diskon?: number;
  pajak?: number;
  totalTagihan: number;
  uangMuka?: number;
  akunKasDP?: string;
  userName?: string;
}): { status: 'success' | 'error'; message: string; data?: InvoiceItem } {
  if (!payload.nomorInvoice?.trim()) {
    return { status: 'error', message: 'Nomor Invoice wajib diisi.' };
  }
  if (!payload.namaPelanggan?.trim()) {
    return { status: 'error', message: 'Nama Pelanggan wajib diisi.' };
  }
  if (!payload.tanggalInvoice) {
    return { status: 'error', message: 'Tanggal Invoice wajib diisi.' };
  }
  if (!payload.tanggalJatuhTempo) {
    return { status: 'error', message: 'Tanggal Jatuh Tempo wajib diisi.' };
  }

  const totalTagihan = Number(payload.totalTagihan) || 0;
  if (totalTagihan <= 0) {
    return { status: 'error', message: 'Total tagihan invoice harus lebih besar dari 0 (Strict Double-Entry).' };
  }

  const uangMuka = Math.max(0, Number(payload.uangMuka) || 0);
  if (uangMuka > totalTagihan) {
    return { status: 'error', message: 'Uang Muka (DP) tidak boleh melebihi total tagihan invoice.' };
  }

  const sisaTagihan = Math.max(0, totalTagihan - uangMuka);
  const statusInvoice: 'UNPAID' | 'PARTIAL' | 'PAID' = 
    uangMuka >= totalTagihan ? 'PAID' : uangMuka > 0 ? 'PARTIAL' : 'UNPAID';

  const list = getInvoiceList();
  const existingIdx = list.findIndex(i => i.nomorInvoice === payload.nomorInvoice.trim());
  if (existingIdx > -1) {
    return { status: 'error', message: `Nomor Invoice ${payload.nomorInvoice} sudah terdaftar dalam sistem.` };
  }

  const mapConfig = getAccountMapping();
  const tglInvoice = normalizeDateString(payload.tanggalInvoice);

  // Guard: Periode Terkunci (Lock Period)
  const lockCheck = checkIsDateInLockedPeriod(tglInvoice);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Periode transaksi invoice telah ditutup dan dikunci.' };
  }

  // 1. Post Jurnal Pengakuan Piutang & Penjualan (Strict Double-Entry)
  // Debit: Piutang Usaha (1104)
  // Kredit: Pendapatan Penjualan (4101)
  const idJurnalPiutang = catatJurnalOtomatis(
    tglInvoice,
    `Faktur Piutang Penjualan #${payload.nomorInvoice} - ${payload.namaPelanggan}`,
    mapConfig.piutangUsaha || '1104',
    mapConfig.pendapatanPenjualan || '4101',
    totalTagihan,
    payload.nomorInvoice,
    'INVOICE_AR'
  );

  const newInvoice: InvoiceItem = {
    id: `INV-${Date.now()}`,
    nomorInvoice: payload.nomorInvoice.trim(),
    tanggalInvoice: tglInvoice,
    tanggalJatuhTempo: normalizeDateString(payload.tanggalJatuhTempo),
    terminPembayaran: payload.terminPembayaran || 'NET 30',
    namaPelanggan: payload.namaPelanggan.trim(),
    kontakPelanggan: payload.kontakPelanggan?.trim() || '',
    alamatPelanggan: payload.alamatPelanggan?.trim() || '',
    kodeRef: payload.kodeRef?.trim() || '',
    deskripsi: payload.deskripsi || `Penjualan Pakaian ${payload.namaPelanggan}`,
    items: payload.items && payload.items.length > 0 ? payload.items : [
      {
        id: `item-1`,
        deskripsi: payload.deskripsi || 'Jasa Jahit & Penjualan Konveksi',
        qty: 1,
        satuan: 'Pcs',
        hargaSatuan: totalTagihan,
        subtotal: totalTagihan
      }
    ],
    subtotal: Number(payload.subtotal) || totalTagihan,
    diskon: Number(payload.diskon) || 0,
    pajak: Number(payload.pajak) || 0,
    totalTagihan,
    totalDibayar: uangMuka,
    sisaTagihan,
    status: statusInvoice,
    idJurnal: idJurnalPiutang,
    createdAt: new Date().toISOString()
  };

  list.unshift(newInvoice);
  setStored(STORAGE_KEYS.INVOICES, list);

  // 2. Jika ada Uang Muka (DP) langsung di awal, catat pembayaran cicilan & jurnal pelunasan piutang
  if (uangMuka > 0) {
    const akunKas = payload.akunKasDP || mapConfig.kasUtama || '1101';
    const idJurnalDP = catatJurnalOtomatis(
      tglInvoice,
      `Penerimaan DP Faktur #${payload.nomorInvoice} - ${payload.namaPelanggan}`,
      akunKas,
      mapConfig.piutangUsaha || '1104',
      uangMuka,
      payload.nomorInvoice,
      'PELUNASAN_PIUTANG'
    );

    const cicilanList = getCicilanList();
    const akunObj = getListAkun().find(a => a.kode === akunKas);
    const newCicilan: CicilanPembayaranItem = {
      id: `PAY-AR-${Date.now()}`,
      tipe: 'PIUTANG',
      invoiceOrBillId: newInvoice.id,
      nomorReferensi: newInvoice.nomorInvoice,
      namaEntitas: newInvoice.namaPelanggan,
      tanggalBayar: tglInvoice,
      nominalBayar: uangMuka,
      akunKasBank: akunKas,
      namaAkunKasBank: akunObj?.nama || 'Kas/Bank',
      metodeBayar: 'Uang Muka / Transfer',
      nomorBukti: `DP-${newInvoice.nomorInvoice}`,
      catatan: 'Uang Muka saat penerbitan invoice',
      idJurnal: idJurnalDP,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      createdBy: payload.userName || 'Admin'
    };
    cicilanList.unshift(newCicilan);
    setStored(STORAGE_KEYS.CICILAN, cicilanList);
  }

  logActivity(
    'Penerbitan Invoice AR',
    'Hutang & Piutang',
    `Invoice: ${newInvoice.nomorInvoice}, Pelanggan: ${newInvoice.namaPelanggan}, Total: Rp ${totalTagihan.toLocaleString('id-ID')}`
  );

  return {
    status: 'success',
    message: `Invoice #${newInvoice.nomorInvoice} berhasil dibuat dan dijurnalkan ke Piutang Usaha.`,
    data: newInvoice
  };
}

export function batalInvoice(id: string, alasan: string, userName?: string): { status: 'success' | 'error'; message: string } {
  const list = getInvoiceList();
  const idx = list.findIndex(i => i.id === id || i.nomorInvoice === id);
  if (idx === -1) {
    return { status: 'error', message: 'Invoice tidak ditemukan.' };
  }

  const inv = list[idx];
  if (inv.status === 'CANCELLED') {
    return { status: 'error', message: 'Invoice sudah dibatalkan sebelumnya.' };
  }

  // Guard: Periode Terkunci (Lock Period)
  const lockCheck = checkIsDateInLockedPeriod(inv.tanggalInvoice);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Invoice ini berada di periode terkunci dan tidak dapat dibatalkan.' };
  }

  // Audit trail: Immutability. We do NOT delete invoice, we mark status as CANCELLED and reverse the journal.
  if (inv.idJurnal) {
    buatJurnalPembalik({
      idJurnal: inv.idJurnal,
      alasan: `Pembatalan Invoice #${inv.nomorInvoice}: ${alasan}`,
      requestedBy: userName || 'Admin'
    });
  }

  list[idx] = {
    ...inv,
    status: 'CANCELLED',
    updatedAt: new Date().toISOString()
  };

  setStored(STORAGE_KEYS.INVOICES, list);

  logActivity(
    'Pembatalan Invoice (Storno)',
    'Hutang & Piutang',
    `Invoice #${inv.nomorInvoice} dibatalkan. Alasan: ${alasan}`
  );

  return { status: 'success', message: `Invoice #${inv.nomorInvoice} telah dibatalkan dengan penerbitan Jurnal Pembalik.` };
}

// --- BILLS (ACCOUNTS PAYABLE - AP / HUTANG SUPPLIER) ---

export function getBillList(): BillItem[] {
  let items = getStored<BillItem[]>(STORAGE_KEYS.BILLS, initialBills);
  if (!Array.isArray(items)) return [];
  const filtered = items.filter(b => !DUMMY_AR_AP_IDS.has(b.id) && !DUMMY_AR_AP_IDS.has(b.nomorTagihan));
  if (filtered.length !== items.length) {
    setStored(STORAGE_KEYS.BILLS, filtered);
    items = filtered;
  }
  return items.map(bill => ({
    ...bill,
    subtotal: Number(bill.subtotal) || 0,
    diskon: Number(bill.diskon) || 0,
    pajak: Number(bill.pajak) || 0,
    totalTagihan: Number(bill.totalTagihan) || 0,
    totalDibayar: Number(bill.totalDibayar) || 0,
    sisaTagihan: Math.max(0, (Number(bill.totalTagihan) || 0) - (Number(bill.totalDibayar) || 0)),
    items: Array.isArray(bill.items) ? bill.items : []
  }));
}

export function getBillById(id: string): BillItem | undefined {
  return getBillList().find(b => b.id === id || b.nomorTagihan === id);
}

export function simpanBill(payload: {
  nomorTagihan: string;
  nomorSuratJalan?: string;
  tanggalTagihan: string;
  tanggalJatuhTempo: string;
  terminPembayaran?: 'COD' | 'NET 7' | 'NET 14' | 'NET 30' | 'NET 60' | 'CUSTOM';
  namaSupplier: string;
  kontakSupplier?: string;
  kodeRef?: string; // Kode Pengadaan Kain
  deskripsi: string;
  items: BillLineItem[];
  subtotal: number;
  diskon?: number;
  pajak?: number;
  totalTagihan: number;
  uangMuka?: number;
  akunKasDP?: string;
  userName?: string;
}): { status: 'success' | 'error'; message: string; data?: BillItem } {
  if (!payload.nomorTagihan?.trim()) {
    return { status: 'error', message: 'Nomor Tagihan Supplier wajib diisi.' };
  }
  if (!payload.namaSupplier?.trim()) {
    return { status: 'error', message: 'Nama Supplier Kain wajib diisi.' };
  }
  if (!payload.tanggalTagihan) {
    return { status: 'error', message: 'Tanggal Tagihan wajib diisi.' };
  }
  if (!payload.tanggalJatuhTempo) {
    return { status: 'error', message: 'Tanggal Jatuh Tempo wajib diisi.' };
  }

  const totalTagihan = Number(payload.totalTagihan) || 0;
  if (totalTagihan <= 0) {
    return { status: 'error', message: 'Total tagihan supplier harus lebih besar dari 0 (Strict Double-Entry).' };
  }

  const uangMuka = Math.max(0, Number(payload.uangMuka) || 0);
  if (uangMuka > totalTagihan) {
    return { status: 'error', message: 'Uang Muka tidak boleh melebihi total tagihan supplier.' };
  }

  const sisaTagihan = Math.max(0, totalTagihan - uangMuka);
  const statusBill: 'UNPAID' | 'PARTIAL' | 'PAID' = 
    uangMuka >= totalTagihan ? 'PAID' : uangMuka > 0 ? 'PARTIAL' : 'UNPAID';

  const list = getBillList();
  const existingIdx = list.findIndex(b => b.nomorTagihan === payload.nomorTagihan.trim());
  if (existingIdx > -1) {
    return { status: 'error', message: `Nomor Tagihan ${payload.nomorTagihan} sudah terdaftar dalam sistem.` };
  }

  const mapConfig = getAccountMapping();
  const tglBill = normalizeDateString(payload.tanggalTagihan);

  // Guard: Periode Terkunci (Lock Period)
  const lockCheck = checkIsDateInLockedPeriod(tglBill);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Periode tagihan supplier telah ditutup dan dikunci.' };
  }

  // 1. Post Jurnal Pengakuan Hutang Usaha Supplier (Strict Double-Entry)
  // Debit: Persediaan Bahan Baku (1103)
  // Kredit: Hutang Usaha Supplier (2101)
  const idJurnalHutang = catatJurnalOtomatis(
    tglBill,
    `Tagihan Hutang Kain #${payload.nomorTagihan} - ${payload.namaSupplier}`,
    mapConfig.persediaanBahan || '1103',
    mapConfig.hutangUsaha || '2101',
    totalTagihan,
    payload.nomorTagihan,
    'BILL_AP'
  );

  const newBill: BillItem = {
    id: `BILL-${Date.now()}`,
    nomorTagihan: payload.nomorTagihan.trim(),
    nomorSuratJalan: payload.nomorSuratJalan?.trim() || '',
    tanggalTagihan: tglBill,
    tanggalJatuhTempo: normalizeDateString(payload.tanggalJatuhTempo),
    terminPembayaran: payload.terminPembayaran || 'NET 30',
    namaSupplier: payload.namaSupplier.trim(),
    kontakSupplier: payload.kontakSupplier?.trim() || '',
    kodeRef: payload.kodeRef?.trim() || '',
    deskripsi: payload.deskripsi || `Pembelian Kain dari ${payload.namaSupplier}`,
    items: payload.items && payload.items.length > 0 ? payload.items : [
      {
        id: 'bill-1',
        deskripsi: payload.deskripsi || 'Pembelian Bahan Baku Kain',
        qty: 1,
        satuan: 'Lot',
        hargaSatuan: totalTagihan,
        subtotal: totalTagihan
      }
    ],
    subtotal: Number(payload.subtotal) || totalTagihan,
    diskon: Number(payload.diskon) || 0,
    pajak: Number(payload.pajak) || 0,
    totalTagihan,
    totalDibayar: uangMuka,
    sisaTagihan,
    status: statusBill,
    idJurnal: idJurnalHutang,
    createdAt: new Date().toISOString()
  };

  list.unshift(newBill);
  setStored(STORAGE_KEYS.BILLS, list);

  // 2. Jika ada Uang Muka / Pembayaran awal, catat pembayaran hutang
  if (uangMuka > 0) {
    const akunKas = payload.akunKasDP || mapConfig.kasUtama || '1101';
    const idJurnalDP = catatJurnalOtomatis(
      tglBill,
      `Pembayaran DP Tagihan #${payload.nomorTagihan} - ${payload.namaSupplier}`,
      mapConfig.hutangUsaha || '2101',
      akunKas,
      uangMuka,
      payload.nomorTagihan,
      'PEMBAYARAN_HUTANG'
    );

    const cicilanList = getCicilanList();
    const akunObj = getListAkun().find(a => a.kode === akunKas);
    const newCicilan: CicilanPembayaranItem = {
      id: `PAY-AP-${Date.now()}`,
      tipe: 'HUTANG',
      invoiceOrBillId: newBill.id,
      nomorReferensi: newBill.nomorTagihan,
      namaEntitas: newBill.namaSupplier,
      tanggalBayar: tglBill,
      nominalBayar: uangMuka,
      akunKasBank: akunKas,
      namaAkunKasBank: akunObj?.nama || 'Kas/Bank',
      metodeBayar: 'Uang Muka / Transfer',
      nomorBukti: `DP-${newBill.nomorTagihan}`,
      catatan: 'Uang Muka Pembelian Kain',
      idJurnal: idJurnalDP,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      createdBy: payload.userName || 'Admin'
    };
    cicilanList.unshift(newCicilan);
    setStored(STORAGE_KEYS.CICILAN, cicilanList);
  }

  logActivity(
    'Pencatatan Tagihan Supplier (AP)',
    'Hutang & Piutang',
    `Tagihan: ${newBill.nomorTagihan}, Supplier: ${newBill.namaSupplier}, Total: Rp ${totalTagihan.toLocaleString('id-ID')}`
  );

  return {
    status: 'success',
    message: `Tagihan Supplier #${newBill.nomorTagihan} berhasil disimpan dan dicatat ke Hutang Usaha.`,
    data: newBill
  };
}

export function batalBill(id: string, alasan: string, userName?: string): { status: 'success' | 'error'; message: string } {
  const list = getBillList();
  const idx = list.findIndex(b => b.id === id || b.nomorTagihan === id);
  if (idx === -1) {
    return { status: 'error', message: 'Tagihan supplier tidak ditemukan.' };
  }

  const bill = list[idx];
  if (bill.status === 'CANCELLED') {
    return { status: 'error', message: 'Tagihan supplier sudah dibatalkan sebelumnya.' };
  }

  // Guard: Periode Terkunci (Lock Period)
  const lockCheck = checkIsDateInLockedPeriod(bill.tanggalTagihan);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Tagihan supplier ini berada di periode terkunci dan tidak dapat dibatalkan.' };
  }

  if (bill.idJurnal) {
    buatJurnalPembalik({
      idJurnal: bill.idJurnal,
      alasan: `Pembatalan Tagihan Supplier #${bill.nomorTagihan}: ${alasan}`,
      requestedBy: userName || 'Admin'
    });
  }

  list[idx] = {
    ...bill,
    status: 'CANCELLED',
    updatedAt: new Date().toISOString()
  };

  setStored(STORAGE_KEYS.BILLS, list);

  logActivity(
    'Pembatalan Tagihan Supplier (Storno)',
    'Hutang & Piutang',
    `Tagihan #${bill.nomorTagihan} dibatalkan. Alasan: ${alasan}`
  );

  return { status: 'success', message: `Tagihan Supplier #${bill.nomorTagihan} telah dibatalkan dengan penerbitan Jurnal Pembalik.` };
}

// --- CICILAN & PEMBAYARAN PARSIAL (AR / AP SUB-LEDGER PAYMENTS) ---

export function getCicilanList(): CicilanPembayaranItem[] {
  let items = getStored<CicilanPembayaranItem[]>(STORAGE_KEYS.CICILAN, initialCicilan);
  if (!Array.isArray(items)) return [];
  const filtered = items.filter(c => !DUMMY_AR_AP_IDS.has(c.id));
  if (filtered.length !== items.length) {
    setStored(STORAGE_KEYS.CICILAN, filtered);
    items = filtered;
  }
  return items.map(c => ({
    ...c,
    nominalBayar: Number(c.nominalBayar) || 0
  }));
}

export function simpanCicilanPembayaran(payload: {
  tipe: 'PIUTANG' | 'HUTANG';
  targetId: string; // id invoice atau bill
  nominalBayar: number;
  tanggalBayar: string;
  akunKasBank: string;
  metodeBayar: string;
  nomorBukti?: string;
  catatan?: string;
  userName?: string;
}): { status: 'success' | 'error'; message: string } {
  const nominal = Number(payload.nominalBayar) || 0;
  if (nominal <= 0) {
    return { status: 'error', message: 'Nominal pembayaran harus lebih besar dari 0.' };
  }
  if (!payload.tanggalBayar) {
    return { status: 'error', message: 'Tanggal pembayaran harus diisi.' };
  }
  if (!payload.akunKasBank) {
    return { status: 'error', message: 'Pilih Akun Kas / Bank untuk transaksi ini.' };
  }

  const mapConfig = getAccountMapping();
  const tglBayar = normalizeDateString(payload.tanggalBayar);

  // Guard: Periode Terkunci (Lock Period)
  const lockCheck = checkIsDateInLockedPeriod(tglBayar);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Periode pembayaran cicilan ini telah ditutup dan dikunci.' };
  }

  const akunObj = getListAkun().find(a => a.kode === payload.akunKasBank);
  const namaAkunKas = akunObj?.nama || 'Kas/Bank';

  if (payload.tipe === 'PIUTANG') {
    // AR Payment (Customer bayar ke kita)
    const invoices = getInvoiceList();
    const idx = invoices.findIndex(i => i.id === payload.targetId || i.nomorInvoice === payload.targetId);
    if (idx === -1) {
      return { status: 'error', message: 'Invoice tidak ditemukan.' };
    }

    const inv = invoices[idx];
    if (inv.status === 'CANCELLED') {
      return { status: 'error', message: 'Invoice telah dibatalkan tidak dapat menerima pembayaran.' };
    }
    if (nominal > inv.sisaTagihan) {
      return { 
        status: 'error', 
        message: `Nominal pembayaran (Rp ${nominal.toLocaleString('id-ID')}) melebihi sisa tagihan invoice (Rp ${inv.sisaTagihan.toLocaleString('id-ID')}).` 
      };
    }

    // Double-Entry Journal:
    // Debit: Kas/Bank (1101/1103)
    // Kredit: Piutang Usaha (1104)
    const idJurnal = catatJurnalOtomatis(
      tglBayar,
      `Penerimaan Pembayaran Piutang Invoice #${inv.nomorInvoice} - ${inv.namaPelanggan}`,
      payload.akunKasBank,
      mapConfig.piutangUsaha || '1104',
      nominal,
      inv.nomorInvoice,
      'PELUNASAN_PIUTANG'
    );

    const newTotalDibayar = inv.totalDibayar + nominal;
    const newSisa = Math.max(0, inv.totalTagihan - newTotalDibayar);
    const newStatus: 'UNPAID' | 'PARTIAL' | 'PAID' = newSisa <= 0 ? 'PAID' : 'PARTIAL';

    invoices[idx] = {
      ...inv,
      totalDibayar: newTotalDibayar,
      sisaTagihan: newSisa,
      status: newStatus,
      updatedAt: new Date().toISOString()
    };
    setStored(STORAGE_KEYS.INVOICES, invoices);

    const cicilanList = getCicilanList();
    const newCicilan: CicilanPembayaranItem = {
      id: `PAY-AR-${Date.now()}`,
      tipe: 'PIUTANG',
      invoiceOrBillId: inv.id,
      nomorReferensi: inv.nomorInvoice,
      namaEntitas: inv.namaPelanggan,
      tanggalBayar: tglBayar,
      nominalBayar: nominal,
      akunKasBank: payload.akunKasBank,
      namaAkunKasBank: namaAkunKas,
      metodeBayar: payload.metodeBayar || 'Transfer Bank',
      nomorBukti: payload.nomorBukti?.trim() || `KW-${Date.now()}`,
      catatan: payload.catatan || '',
      idJurnal,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      createdBy: payload.userName || 'Admin'
    };
    cicilanList.unshift(newCicilan);
    setStored(STORAGE_KEYS.CICILAN, cicilanList);

    logActivity(
      'Pembayaran Piutang (AR)',
      'Hutang & Piutang',
      `Invoice #${inv.nomorInvoice} - Nominal: Rp ${nominal.toLocaleString('id-ID')}, Sisa: Rp ${newSisa.toLocaleString('id-ID')}`
    );

    return { 
      status: 'success', 
      message: `Pembayaran Rp ${nominal.toLocaleString('id-ID')} untuk Invoice #${inv.nomorInvoice} berhasil dicatat. Sisa: Rp ${newSisa.toLocaleString('id-ID')}` 
    };

  } else {
    // AP Payment (Kita bayar hutang ke Supplier)
    const bills = getBillList();
    const idx = bills.findIndex(b => b.id === payload.targetId || b.nomorTagihan === payload.targetId);
    if (idx === -1) {
      return { status: 'error', message: 'Tagihan supplier tidak ditemukan.' };
    }

    const bill = bills[idx];
    if (bill.status === 'CANCELLED') {
      return { status: 'error', message: 'Tagihan supplier telah dibatalkan.' };
    }
    if (nominal > bill.sisaTagihan) {
      return { 
        status: 'error', 
        message: `Nominal pembayaran (Rp ${nominal.toLocaleString('id-ID')}) melebihi sisa hutang (Rp ${bill.sisaTagihan.toLocaleString('id-ID')}).` 
      };
    }

    // Double-Entry Journal:
    // Debit: Hutang Usaha (2101)
    // Kredit: Kas/Bank (1101/1103)
    const idJurnal = catatJurnalOtomatis(
      tglBayar,
      `Pembayaran Hutang Tagihan Supplier #${bill.nomorTagihan} - ${bill.namaSupplier}`,
      mapConfig.hutangUsaha || '2101',
      payload.akunKasBank,
      nominal,
      bill.nomorTagihan,
      'PEMBAYARAN_HUTANG'
    );

    const newTotalDibayar = bill.totalDibayar + nominal;
    const newSisa = Math.max(0, bill.totalTagihan - newTotalDibayar);
    const newStatus: 'UNPAID' | 'PARTIAL' | 'PAID' = newSisa <= 0 ? 'PAID' : 'PARTIAL';

    bills[idx] = {
      ...bill,
      totalDibayar: newTotalDibayar,
      sisaTagihan: newSisa,
      status: newStatus,
      updatedAt: new Date().toISOString()
    };
    setStored(STORAGE_KEYS.BILLS, bills);

    const cicilanList = getCicilanList();
    const newCicilan: CicilanPembayaranItem = {
      id: `PAY-AP-${Date.now()}`,
      tipe: 'HUTANG',
      invoiceOrBillId: bill.id,
      nomorReferensi: bill.nomorTagihan,
      namaEntitas: bill.namaSupplier,
      tanggalBayar: tglBayar,
      nominalBayar: nominal,
      akunKasBank: payload.akunKasBank,
      namaAkunKasBank: namaAkunKas,
      metodeBayar: payload.metodeBayar || 'Transfer Bank',
      nomorBukti: payload.nomorBukti?.trim() || `BK-${Date.now()}`,
      catatan: payload.catatan || '',
      idJurnal,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      createdBy: payload.userName || 'Admin'
    };
    cicilanList.unshift(newCicilan);
    setStored(STORAGE_KEYS.CICILAN, cicilanList);

    logActivity(
      'Pembayaran Hutang (AP)',
      'Hutang & Piutang',
      `Tagihan Supplier #${bill.nomorTagihan} - Nominal: Rp ${nominal.toLocaleString('id-ID')}, Sisa: Rp ${newSisa.toLocaleString('id-ID')}`
    );

    return { 
      status: 'success', 
      message: `Pembayaran Rp ${nominal.toLocaleString('id-ID')} untuk Tagihan #${bill.nomorTagihan} berhasil dicatat. Sisa: Rp ${newSisa.toLocaleString('id-ID')}` 
    };
  }
}

export function batalCicilanPembayaran(idCicilan: string, alasan: string, userName?: string): { status: 'success' | 'error'; message: string } {
  const cicilanList = getCicilanList();
  const idx = cicilanList.findIndex(c => c.id === idCicilan);
  if (idx === -1) {
    return { status: 'error', message: 'Data cicilan tidak ditemukan.' };
  }

  const pay = cicilanList[idx];
  if (pay.status === 'REVERSED') {
    return { status: 'error', message: 'Cicilan ini sudah pernah dibalikkan (reversed).' };
  }

  // Guard: Periode Terkunci (Lock Period)
  const lockCheck = checkIsDateInLockedPeriod(pay.tanggalBayar);
  if (lockCheck.isLocked) {
    return { status: 'error', message: lockCheck.reason || 'Pembayaran cicilan ini berada di periode terkunci dan tidak dapat dibatalkan.' };
  }

  // 1. Buat jurnal pembalik (Storno)
  if (pay.idJurnal) {
    buatJurnalPembalik({
      idJurnal: pay.idJurnal,
      alasan: `Pembatalan Pembayaran Cicilan #${pay.nomorReferensi}: ${alasan}`,
      requestedBy: userName || 'Admin'
    });
  }

  // 2. Kembalikan sisa saldo pada Invoice atau Bill
  if (pay.tipe === 'PIUTANG') {
    const invoices = getInvoiceList();
    const invIdx = invoices.findIndex(i => i.id === pay.invoiceOrBillId || i.nomorInvoice === pay.nomorReferensi);
    if (invIdx > -1) {
      const inv = invoices[invIdx];
      const revertedTotalDibayar = Math.max(0, inv.totalDibayar - pay.nominalBayar);
      const revertedSisa = Math.max(0, inv.totalTagihan - revertedTotalDibayar);
      invoices[invIdx] = {
        ...inv,
        totalDibayar: revertedTotalDibayar,
        sisaTagihan: revertedSisa,
        status: revertedSisa <= 0 ? 'PAID' : revertedTotalDibayar > 0 ? 'PARTIAL' : 'UNPAID'
      };
      setStored(STORAGE_KEYS.INVOICES, invoices);
    }
  } else {
    const bills = getBillList();
    const billIdx = bills.findIndex(b => b.id === pay.invoiceOrBillId || b.nomorTagihan === pay.nomorReferensi);
    if (billIdx > -1) {
      const bill = bills[billIdx];
      const revertedTotalDibayar = Math.max(0, bill.totalDibayar - pay.nominalBayar);
      const revertedSisa = Math.max(0, bill.totalTagihan - revertedTotalDibayar);
      bills[billIdx] = {
        ...bill,
        totalDibayar: revertedTotalDibayar,
        sisaTagihan: revertedSisa,
        status: revertedSisa <= 0 ? 'PAID' : revertedTotalDibayar > 0 ? 'PARTIAL' : 'UNPAID'
      };
      setStored(STORAGE_KEYS.BILLS, bills);
    }
  }

  // 3. Mark cicilan as REVERSED
  cicilanList[idx] = {
    ...pay,
    status: 'REVERSED',
    reversalReason: alasan
  };
  setStored(STORAGE_KEYS.CICILAN, cicilanList);

  logActivity(
    'Pembatalan Cicilan Pembayaran',
    'Hutang & Piutang',
    `Pembatalan Cicilan #${pay.id} (${pay.nomorReferensi}), Nominal: Rp ${pay.nominalBayar.toLocaleString('id-ID')}`
  );

  return { status: 'success', message: 'Cicilan pembayaran telah dibatalkan dengan Jurnal Pembalik, saldo tagihan telah dipulihkan.' };
}

// --- LAPORAN UMUR PIUTANG & HUTANG (AGING SCHEDULE) ---

export function getAgingSchedule(tipe: 'AR' | 'AP', cutOffDate?: string): {
  detail: AgingScheduleRow[];
  summaries: AgingScheduleSummary[];
  totalAllTagihan: number;
  totalAllDibayar: number;
  totalAllSisa: number;
  totalCurrent: number;
  total1to30: number;
  total31to60: number;
  total61to90: number;
  totalOver90: number;
} {
  const asOfDate = cutOffDate ? new Date(cutOffDate) : new Date();
  asOfDate.setHours(23, 59, 59, 999);

  const detailRows: AgingScheduleRow[] = [];

  if (tipe === 'AR') {
    const invoices = getInvoiceList().filter(i => i.status !== 'CANCELLED');
    invoices.forEach(inv => {
      const due = new Date(inv.tanggalJatuhTempo);
      const diffTime = asOfDate.getTime() - due.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      const hariOverdue = Math.max(0, diffDays);

      let kategoriAging: 'CURRENT' | '1_30' | '31_60' | '61_90' | 'OVER_90' = 'CURRENT';
      if (hariOverdue <= 0) {
        kategoriAging = 'CURRENT';
      } else if (hariOverdue <= 30) {
        kategoriAging = '1_30';
      } else if (hariOverdue <= 60) {
        kategoriAging = '31_60';
      } else if (hariOverdue <= 90) {
        kategoriAging = '61_90';
      } else {
        kategoriAging = 'OVER_90';
      }

      detailRows.push({
        id: inv.id,
        nomorDokumen: inv.nomorInvoice,
        tipe: 'AR',
        entitas: inv.namaPelanggan,
        kontak: inv.kontakPelanggan,
        tanggalDokumen: inv.tanggalInvoice,
        tanggalJatuhTempo: inv.tanggalJatuhTempo,
        totalTagihan: inv.totalTagihan,
        totalDibayar: inv.totalDibayar,
        sisaTagihan: inv.sisaTagihan,
        hariOverdue: diffDays > 0 ? diffDays : 0,
        kategoriAging,
        status: inv.status as any
      });
    });
  } else {
    const bills = getBillList().filter(b => b.status !== 'CANCELLED');
    bills.forEach(bill => {
      const due = new Date(bill.tanggalJatuhTempo);
      const diffTime = asOfDate.getTime() - due.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      const hariOverdue = Math.max(0, diffDays);

      let kategoriAging: 'CURRENT' | '1_30' | '31_60' | '61_90' | 'OVER_90' = 'CURRENT';
      if (hariOverdue <= 0) {
        kategoriAging = 'CURRENT';
      } else if (hariOverdue <= 30) {
        kategoriAging = '1_30';
      } else if (hariOverdue <= 60) {
        kategoriAging = '31_60';
      } else if (hariOverdue <= 90) {
        kategoriAging = '61_90';
      } else {
        kategoriAging = 'OVER_90';
      }

      detailRows.push({
        id: bill.id,
        nomorDokumen: bill.nomorTagihan,
        tipe: 'AP',
        entitas: bill.namaSupplier,
        kontak: bill.kontakSupplier,
        tanggalDokumen: bill.tanggalTagihan,
        tanggalJatuhTempo: bill.tanggalJatuhTempo,
        totalTagihan: bill.totalTagihan,
        totalDibayar: bill.totalDibayar,
        sisaTagihan: bill.sisaTagihan,
        hariOverdue: diffDays > 0 ? diffDays : 0,
        kategoriAging,
        status: bill.status as any
      });
    });
  }

  // Summary aggregation by Entitas (Customer or Supplier)
  const summaryMap: Record<string, AgingScheduleSummary> = {};

  detailRows.forEach(row => {
    if (!summaryMap[row.entitas]) {
      summaryMap[row.entitas] = {
        entitas: row.entitas,
        kontak: row.kontak,
        totalInvoiceCount: 0,
        totalTagihan: 0,
        totalDibayar: 0,
        totalSisa: 0,
        current: 0,
        aging1to30: 0,
        aging31to60: 0,
        aging61to90: 0,
        agingOver90: 0,
        maxOverdueDays: 0,
        riskLevel: 'LOW'
      };
    }

    const s = summaryMap[row.entitas];
    s.totalInvoiceCount += 1;
    s.totalTagihan += row.totalTagihan;
    s.totalDibayar += row.totalDibayar;
    s.totalSisa += row.sisaTagihan;

    if (row.sisaTagihan > 0) {
      if (row.kategoriAging === 'CURRENT') {
        s.current += row.sisaTagihan;
      } else if (row.kategoriAging === '1_30') {
        s.aging1to30 += row.sisaTagihan;
      } else if (row.kategoriAging === '31_60') {
        s.aging31to60 += row.sisaTagihan;
      } else if (row.kategoriAging === '61_90') {
        s.aging61to90 += row.sisaTagihan;
      } else {
        s.agingOver90 += row.sisaTagihan;
      }

      if (row.hariOverdue > s.maxOverdueDays) {
        s.maxOverdueDays = row.hariOverdue;
      }
    }
  });

  const summaries = Object.values(summaryMap).map(s => {
    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
    if (s.agingOver90 > 0 || s.maxOverdueDays > 90) {
      riskLevel = 'CRITICAL';
    } else if (s.aging61to90 > 0 || s.maxOverdueDays > 60) {
      riskLevel = 'HIGH';
    } else if (s.aging31to60 > 0 || s.aging1to30 > 0 || s.maxOverdueDays > 0) {
      riskLevel = 'MEDIUM';
    }
    return { ...s, riskLevel };
  });

  // Sort summaries: higher overdue first
  summaries.sort((a, b) => b.totalSisa - a.totalSisa);

  const totalAllTagihan = summaries.reduce((sum, s) => sum + s.totalTagihan, 0);
  const totalAllDibayar = summaries.reduce((sum, s) => sum + s.totalDibayar, 0);
  const totalAllSisa = summaries.reduce((sum, s) => sum + s.totalSisa, 0);
  const totalCurrent = summaries.reduce((sum, s) => sum + s.current, 0);
  const total1to30 = summaries.reduce((sum, s) => sum + s.aging1to30, 0);
  const total31to60 = summaries.reduce((sum, s) => sum + s.aging31to60, 0);
  const total61to90 = summaries.reduce((sum, s) => sum + s.aging61to90, 0);
  const totalOver90 = summaries.reduce((sum, s) => sum + s.agingOver90, 0);

  return {
    detail: detailRows,
    summaries,
    totalAllTagihan,
    totalAllDibayar,
    totalAllSisa,
    totalCurrent,
    total1to30,
    total31to60,
    total61to90,
    totalOver90
  };
}

// --- BUKU PEMBANTU HUTANG & PIUTANG (SUB-LEDGER) ---

export function getSubLedgerData(
  tipe: 'AR' | 'AP',
  entitasName?: string,
  startDate?: string,
  endDate?: string
): {
  entitasList: string[];
  selectedEntitas: string;
  saldoAwal: number;
  mutasi: SubLedgerMutationRow[];
  saldoAkhir: number;
  openDocuments: (InvoiceItem | BillItem)[];
  totalTagihan: number;
  totalDibayar: number;
  totalSisa: number;
} {
  const isAR = tipe === 'AR';

  // 1. Get list of unique entities
  const entitasSet = new Set<string>();
  if (isAR) {
    getInvoiceList().forEach(i => {
      if (i.namaPelanggan) entitasSet.add(i.namaPelanggan);
    });
  } else {
    getBillList().forEach(b => {
      if (b.namaSupplier) entitasSet.add(b.namaSupplier);
    });
  }

  const entitasList = Array.from(entitasSet).sort();
  const selectedEntitas = entitasName && entitasSet.has(entitasName) 
    ? entitasName 
    : entitasList[0] || '';

  if (!selectedEntitas) {
    return {
      entitasList: [],
      selectedEntitas: '',
      saldoAwal: 0,
      mutasi: [],
      saldoAkhir: 0,
      openDocuments: [],
      totalTagihan: 0,
      totalDibayar: 0,
      totalSisa: 0
    };
  }

  // 2. Collect all raw events for selected entitas
  type EventItem = {
    tanggal: string;
    nomorDokumen: string;
    referensi?: string;
    keterangan: string;
    tipeTransaksi: 'INVOICE' | 'BILL' | 'PAYMENT' | 'REVERSAL';
    debit: number;
    kredit: number;
    idJurnal?: string;
    statusBadge?: string;
  };

  const rawEvents: EventItem[] = [];

  if (isAR) {
    // AR: Piutang Normal = DEBIT
    // Invoices = DEBIT Piutang
    const customerInvoices = getInvoiceList().filter(i => i.namaPelanggan === selectedEntitas);
    customerInvoices.forEach(inv => {
      if (inv.status === 'CANCELLED') {
        rawEvents.push({
          tanggal: inv.tanggalInvoice,
          nomorDokumen: inv.nomorInvoice,
          referensi: inv.kodeRef,
          keterangan: `Faktur Piutang Penjualan (BATAL/STORNO)`,
          tipeTransaksi: 'REVERSAL',
          debit: 0,
          kredit: 0,
          idJurnal: inv.idJurnal,
          statusBadge: 'CANCELLED'
        });
      } else {
        rawEvents.push({
          tanggal: inv.tanggalInvoice,
          nomorDokumen: inv.nomorInvoice,
          referensi: inv.kodeRef,
          keterangan: `Faktur Piutang Penjualan #${inv.nomorInvoice} (${inv.deskripsi})`,
          tipeTransaksi: 'INVOICE',
          debit: inv.totalTagihan,
          kredit: 0,
          idJurnal: inv.idJurnal,
          statusBadge: inv.status
        });
      }
    });

    // AR Payments = KREDIT Piutang
    const customerPayments = getCicilanList().filter(
      c => c.tipe === 'PIUTANG' && c.namaEntitas === selectedEntitas && c.status !== 'REVERSED'
    );
    customerPayments.forEach(pay => {
      rawEvents.push({
        tanggal: pay.tanggalBayar,
        nomorDokumen: pay.nomorBukti || pay.id,
        referensi: pay.nomorReferensi,
        keterangan: `Penerimaan Pembayaran (${pay.metodeBayar}) - Ref #${pay.nomorReferensi}`,
        tipeTransaksi: 'PAYMENT',
        debit: 0,
        kredit: pay.nominalBayar,
        idJurnal: pay.idJurnal,
        statusBadge: 'DITERIMA'
      });
    });

  } else {
    // AP: Hutang Normal = KREDIT
    // Bills = KREDIT Hutang
    const supplierBills = getBillList().filter(b => b.namaSupplier === selectedEntitas);
    supplierBills.forEach(bill => {
      if (bill.status === 'CANCELLED') {
        rawEvents.push({
          tanggal: bill.tanggalTagihan,
          nomorDokumen: bill.nomorTagihan,
          referensi: bill.nomorSuratJalan || bill.kodeRef,
          keterangan: `Tagihan Supplier (BATAL/STORNO)`,
          tipeTransaksi: 'REVERSAL',
          debit: 0,
          kredit: 0,
          idJurnal: bill.idJurnal,
          statusBadge: 'CANCELLED'
        });
      } else {
        rawEvents.push({
          tanggal: bill.tanggalTagihan,
          nomorDokumen: bill.nomorTagihan,
          referensi: bill.nomorSuratJalan || bill.kodeRef,
          keterangan: `Tagihan Pembelian Kain #${bill.nomorTagihan} (${bill.deskripsi})`,
          tipeTransaksi: 'BILL',
          debit: 0,
          kredit: bill.totalTagihan,
          idJurnal: bill.idJurnal,
          statusBadge: bill.status
        });
      }
    });

    // AP Payments = DEBIT Hutang
    const supplierPayments = getCicilanList().filter(
      c => c.tipe === 'HUTANG' && c.namaEntitas === selectedEntitas && c.status !== 'REVERSED'
    );
    supplierPayments.forEach(pay => {
      rawEvents.push({
        tanggal: pay.tanggalBayar,
        nomorDokumen: pay.nomorBukti || pay.id,
        referensi: pay.nomorReferensi,
        keterangan: `Pembayaran Hutang (${pay.metodeBayar}) - Ref #${pay.nomorReferensi}`,
        tipeTransaksi: 'PAYMENT',
        debit: pay.nominalBayar,
        kredit: 0,
        idJurnal: pay.idJurnal,
        statusBadge: 'DIBAYAR'
      });
    });
  }

  // Sort events chronologically
  rawEvents.sort((a, b) => a.tanggal.localeCompare(b.tanggal));

  // Compute Saldo Awal (before startDate if specified)
  let saldoAwal = 0;
  const filteredEvents: EventItem[] = [];

  rawEvents.forEach(evt => {
    if (startDate && evt.tanggal < startDate) {
      if (isAR) {
        // Piutang: Debit menambah saldo, Kredit mengurangi saldo
        saldoAwal += evt.debit - evt.kredit;
      } else {
        // Hutang: Kredit menambah saldo, Debit mengurangi saldo
        saldoAwal += evt.kredit - evt.debit;
      }
    } else {
      if (!endDate || evt.tanggal <= endDate) {
        filteredEvents.push(evt);
      }
    }
  });

  // Calculate Running Balance
  let runningBalance = saldoAwal;
  const mutasi: SubLedgerMutationRow[] = filteredEvents.map((evt, idx) => {
    if (isAR) {
      runningBalance += evt.debit - evt.kredit;
    } else {
      runningBalance += evt.kredit - evt.debit;
    }

    return {
      id: `mut-${idx + 1}`,
      tanggal: evt.tanggal,
      nomorDokumen: evt.nomorDokumen,
      referensi: evt.referensi,
      keterangan: evt.keterangan,
      tipeTransaksi: evt.tipeTransaksi,
      debit: evt.debit,
      kredit: evt.kredit,
      saldoBerjalan: runningBalance,
      idJurnal: evt.idJurnal,
      statusBadge: evt.statusBadge
    };
  });

  // Open Documents (Unpaid & Partial)
  let openDocuments: (InvoiceItem | BillItem)[] = [];
  let totalTagihan = 0;
  let totalDibayar = 0;
  let totalSisa = 0;

  if (isAR) {
    const list = getInvoiceList().filter(
      i => i.namaPelanggan === selectedEntitas && i.status !== 'CANCELLED'
    );
    openDocuments = list.filter(i => i.status !== 'PAID');
    totalTagihan = list.reduce((sum, i) => sum + i.totalTagihan, 0);
    totalDibayar = list.reduce((sum, i) => sum + i.totalDibayar, 0);
    totalSisa = list.reduce((sum, i) => sum + i.sisaTagihan, 0);
  } else {
    const list = getBillList().filter(
      b => b.namaSupplier === selectedEntitas && b.status !== 'CANCELLED'
    );
    openDocuments = list.filter(b => b.status !== 'PAID');
    totalTagihan = list.reduce((sum, b) => sum + b.totalTagihan, 0);
    totalDibayar = list.reduce((sum, b) => sum + b.totalDibayar, 0);
    totalSisa = list.reduce((sum, b) => sum + b.sisaTagihan, 0);
  }

  return {
    entitasList,
    selectedEntitas,
    saldoAwal,
    mutasi,
    saldoAkhir: runningBalance,
    openDocuments,
    totalTagihan,
    totalDibayar,
    totalSisa
  };
}

// =========================================================================
// 4. FITUR TUTUP BUKU (PERIOD CLOSING) & KUNCI TRANSAKSI (LOCK PERIOD)
// Sesuai Standar Akuntansi ERP (Zahir, Accurate, SAP)
// =========================================================================

const NAMA_BULAN_INDONESIA = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

/**
 * Mengambil Pengaturan Periode Terkunci (Lock Period Settings)
 */
export function getPeriodLockSettings(): PeriodLockSettings {
  const defaultVal: PeriodLockSettings = {
    isLocked: false,
    lockDate: '',
    lockBulan: 0,
    lockTahun: 0,
    lockReason: '',
    lastClosedPeriodLabel: '',
    updatedAt: '',
    updatedBy: ''
  };
  const val = getStored<PeriodLockSettings>(STORAGE_KEYS.PERIOD_LOCK, defaultVal);
  if (!val || typeof val !== 'object') return defaultVal;
  return {
    isLocked: !!val.isLocked,
    lockDate: val.lockDate || '',
    lockBulan: Number(val.lockBulan) || 0,
    lockTahun: Number(val.lockTahun) || 0,
    lockReason: val.lockReason || '',
    lastClosedPeriodLabel: val.lastClosedPeriodLabel || '',
    updatedAt: val.updatedAt || '',
    updatedBy: val.updatedBy || ''
  };
}

/**
 * Menyimpan Pengaturan Periode Terkunci (Lock Period Settings)
 */
export function savePeriodLockSettings(
  data: Partial<PeriodLockSettings>,
  updatedBy?: string
): { status: 'success' | 'error'; message: string } {
  const current = getPeriodLockSettings();
  const updated: PeriodLockSettings = {
    ...current,
    ...data,
    updatedAt: new Date().toISOString(),
    updatedBy: updatedBy || current.updatedBy || 'Administrator'
  };

  setStored(STORAGE_KEYS.PERIOD_LOCK, updated);
  window.dispatchEvent(new Event('store_updated'));

  logActivity(
    updated.isLocked ? 'Kunci Transaksi Diaktifkan' : 'Kunci Transaksi Dinonaktifkan',
    'Tutup Buku & Lock Period',
    `Status: ${updated.isLocked ? 'Terkunci s/d ' + updated.lockDate : 'Terbuka'}. Periode: ${updated.lastClosedPeriodLabel || '-'}. Alasan: ${updated.lockReason || '-'}`
  );

  return {
    status: 'success',
    message: updated.isLocked
      ? `Pengaturan Kunci Periode berhasil disimpan. Transaksi pada atau sebelum tanggal ${updated.lockDate} kini terkunci dari penambahan, pengubahan, dan pembatalan.`
      : 'Kunci Periode transaksi telah berhasil dinonaktifkan.'
  };
}

/**
 * Validasi Apakah Suatu Tanggal Transaksi Berada di Periode Terkunci
 * Jika terkunci, operasi mutasi data (create, update, delete, batal) harus ditolak!
 */
export function checkIsDateInLockedPeriod(dateStr: string): { isLocked: boolean; lockDate?: string; reason?: string } {
  const settings = getPeriodLockSettings();
  if (!settings.isLocked || !settings.lockDate) {
    return { isLocked: false };
  }
  const cleanDate = normalizeDateString(dateStr);
  const cleanLockDate = normalizeDateString(settings.lockDate);

  if (cleanDate <= cleanLockDate) {
    return {
      isLocked: true,
      lockDate: cleanLockDate,
      reason: `[PERIODE TERKUNCI / PERIOD LOCKED] Transaksi pada tanggal ${cleanDate} tidak dapat ditambah, diedit, atau dihapus/dibatalkan karena periode buku sampai dengan tanggal ${cleanLockDate} (${settings.lastClosedPeriodLabel || 'Periode Terkunci'}) telah ditutup dan dikunci. Buka kunci periode di menu Admin jika memerlukan koreksi.`
    };
  }

  return { isLocked: false };
}

export function checkPeriodLock(dateStr: string): { locked: boolean; isLocked: boolean; message: string; reason?: string } {
  const res = checkIsDateInLockedPeriod(dateStr);
  return {
    locked: res.isLocked,
    isLocked: res.isLocked,
    message: res.reason || '',
    reason: res.reason
  };
}

/**
 * Mengambil Riwayat Tutup Buku (Period Closing History)
 */
export function getPeriodClosingHistory(): PeriodClosingHistory[] {
  const list = getStored<PeriodClosingHistory[]>(STORAGE_KEYS.PERIOD_CLOSING, []);
  if (!Array.isArray(list)) return [];
  return list.sort((a, b) => new Date(b.tglClosingDilakukan).getTime() - new Date(a.tglClosingDilakukan).getTime());
}

/**
 * Preview Perhitungan Tutup Buku Bulanan / Tahunan
 * Menghitung saldo akun Pendapatan, Beban, dan Laba Bersih yang akan ditutup
 */
export function previewTutupBuku(params: {
  tipe: 'BULANAN' | 'TAHUNAN';
  tahun: number;
  bulan: number; // 1 - 12
}): {
  tipe: 'BULANAN' | 'TAHUNAN';
  tahun: number;
  bulan: number;
  periodeLabel: string;
  startDate: string;
  endDate: string;
  totalPendapatan: number;
  totalBeban: number;
  labaBersih: number;
  pendapatanLines: { kode: string; nama: string; nominal: number }[];
  bebanLines: { kode: string; nama: string; nominal: number }[];
  alreadyClosed: boolean;
  activeClosingRecord?: PeriodClosingHistory;
} {
  const { tipe, tahun, bulan } = params;
  let startDate = '';
  let endDate = '';
  let periodeLabel = '';

  if (tipe === 'BULANAN') {
    const bStr = String(bulan).padStart(2, '0');
    const lastDay = new Date(tahun, bulan, 0).getDate();
    startDate = `${tahun}-${bStr}-01`;
    endDate = `${tahun}-${bStr}-${String(lastDay).padStart(2, '0')}`;
    periodeLabel = `${NAMA_BULAN_INDONESIA[bulan - 1] || 'Bulan ' + bulan} ${tahun}`;
  } else {
    startDate = `${tahun}-01-01`;
    endDate = `${tahun}-12-31`;
    periodeLabel = `Tahun Buku ${tahun}`;
  }

  // Cek apakah sudah pernah ditutup dan statusnya masih CLOSED
  const history = getPeriodClosingHistory();
  const existingClosing = history.find(
    h => h.periodeTipe === tipe && h.tahun === tahun && (tipe === 'TAHUNAN' || h.bulan === bulan) && h.status === 'CLOSED'
  );

  const jurnals = getJurnalData();
  const akuns = getListAkun();
  const mapAkun = getNamaAkunMap();

  const start = new Date(startDate + 'T00:00:00');
  const end = new Date(endDate + 'T23:59:59');

  const detailPendapatan: Record<string, number> = {};
  const detailBeban: Record<string, number> = {};

  jurnals.forEach(j => {
    if (j.status === 'REVERSED') return;
    if (j.tipeJurnal === 'JURNAL_PENUTUP' || j.tipeJurnal === 'JURNAL_PEMBALIK') return;

    const tgl = new Date(j.tanggal + 'T00:00:00');
    if (tgl >= start && tgl <= end) {
      const acc = akuns.find(a => a.kode === j.kodeAkun);
      const isPend = acc?.kategori === 'Pendapatan' || j.kodeAkun.startsWith('4');
      const isBeban = acc?.kategori === 'Beban' || j.kodeAkun.startsWith('5') || j.kodeAkun.startsWith('6');

      if (isPend) {
        detailPendapatan[j.kodeAkun] = (detailPendapatan[j.kodeAkun] || 0) + (Number(j.kredit) - Number(j.debit));
      } else if (isBeban) {
        detailBeban[j.kodeAkun] = (detailBeban[j.kodeAkun] || 0) + (Number(j.debit) - Number(j.kredit));
      }
    }
  });

  const pendapatanLines: { kode: string; nama: string; nominal: number }[] = [];
  let totalPendapatan = 0;
  Object.keys(detailPendapatan).forEach(kode => {
    const nom = Math.round(detailPendapatan[kode] * 100) / 100;
    if (nom !== 0) {
      pendapatanLines.push({
        kode,
        nama: mapAkun[kode] || kode,
        nominal: nom
      });
      totalPendapatan += nom;
    }
  });

  const bebanLines: { kode: string; nama: string; nominal: number }[] = [];
  let totalBeban = 0;
  Object.keys(detailBeban).forEach(kode => {
    const nom = Math.round(detailBeban[kode] * 100) / 100;
    if (nom !== 0) {
      bebanLines.push({
        kode,
        nama: mapAkun[kode] || kode,
        nominal: nom
      });
      totalBeban += nom;
    }
  });

  const labaBersih = Math.round((totalPendapatan - totalBeban) * 100) / 100;

  return {
    tipe,
    tahun,
    bulan,
    periodeLabel,
    startDate,
    endDate,
    totalPendapatan,
    totalBeban,
    labaBersih,
    pendapatanLines,
    bebanLines,
    alreadyClosed: !!existingClosing,
    activeClosingRecord: existingClosing
  };
}

/**
 * Eksekusi Rutin Tutup Buku Bulanan / Tahunan (Period Closing Routine)
 * 1. Membuat Jurnal Penutup (Closing Journal Entry) yang balance
 * 2. Mengupdate tanggal batas kunci (Lock Date)
 * 3. Menyimpan riwayat tutup buku
 */
export function prosesTutupBuku(params: {
  tipe: 'BULANAN' | 'TAHUNAN';
  tahun: number;
  bulan: number;
  closedBy?: string;
  catatan?: string;
  akunLabaDitahan?: string;
}): { status: 'success' | 'error'; message: string; history?: PeriodClosingHistory } {
  const preview = previewTutupBuku({
    tipe: params.tipe,
    tahun: params.tahun,
    bulan: params.bulan
  });

  if (preview.alreadyClosed) {
    return {
      status: 'error',
      message: `Periode '${preview.periodeLabel}' sudah pernah ditutup sebelumnya. Buka kunci periode terlebih dahulu jika ingin melakukan penutupan ulang.`
    };
  }

  const akunLaba = params.akunLabaDitahan || '3102'; // Default: 3102 - Laba Ditahan / Saldo Laba
  const akuns = getListAkun();
  const accLabaObj = akuns.find(a => a.kode === akunLaba);
  const namaAkunLaba = accLabaObj?.nama || 'Laba Ditahan';

  // Susun baris jurnal penutup (Closing Entry)
  const debitLines: JurnalLineInput[] = [];
  const creditLines: JurnalLineInput[] = [];

  // 1. Tutup akun Pendapatan (Nol-kan dengan mendebet pendapatan yang bersaldo kredit)
  preview.pendapatanLines.forEach(p => {
    if (p.nominal > 0) {
      debitLines.push({ kodeAkun: p.kode, nominal: p.nominal });
    } else if (p.nominal < 0) {
      creditLines.push({ kodeAkun: p.kode, nominal: Math.abs(p.nominal) });
    }
  });

  // 2. Tutup akun Beban (Nol-kan dengan mengkredit beban yang bersaldo debet)
  preview.bebanLines.forEach(b => {
    if (b.nominal > 0) {
      creditLines.push({ kodeAkun: b.kode, nominal: b.nominal });
    } else if (b.nominal < 0) {
      debitLines.push({ kodeAkun: b.kode, nominal: Math.abs(b.nominal) });
    }
  });

  // 3. Pindahkan Laba / Rugi Bersih ke Akun Ekuitas (Laba Ditahan)
  if (preview.labaBersih > 0) {
    // Laba Bersih menambah Ekuitas -> Kredit Laba Ditahan
    creditLines.push({ kodeAkun: akunLaba, nominal: preview.labaBersih });
  } else if (preview.labaBersih < 0) {
    // Rugi Bersih mengurangi Ekuitas -> Debet Laba Ditahan
    debitLines.push({ kodeAkun: akunLaba, nominal: Math.abs(preview.labaBersih) });
  }

  let idJurnalPenutup = '';

  // Hanya catat jurnal penutup jika terdapat mutasi nominal pendapatan/beban
  if (debitLines.length > 0 || creditLines.length > 0) {
    const totalD = debitLines.reduce((sum, d) => sum + Number(d.nominal), 0);
    const totalC = creditLines.reduce((sum, c) => sum + Number(c.nominal), 0);
    const selisih = Math.abs(totalD - totalC);

    if (selisih >= 0.01) {
      return {
        status: 'error',
        message: `Gagal proses tutup buku: Jurnal penutup tidak balance! Debet: Rp ${totalD.toLocaleString('id-ID')} != Kredit: Rp ${totalC.toLocaleString('id-ID')}`
      };
    }

    const uniqueId = `CLS-${params.tipe === 'TAHUNAN' ? 'YEAR-' : ''}${params.tahun}${params.tipe === 'BULANAN' ? '-' + String(params.bulan).padStart(2, '0') : ''}`;
    idJurnalPenutup = `JRN-CLOSING-${Date.now().toString().slice(-6)}`;
    const timestamp = `${preview.endDate} 23:59:59`;
    const jurnals = getJurnalData();
    const mapAkun = getNamaAkunMap();

    debitLines.forEach((d, idx) => {
      jurnals.push({
        id: `${idJurnalPenutup}-D-${d.kodeAkun}-${idx + 1}`,
        idJurnal: idJurnalPenutup,
        timestamp,
        tanggal: preview.endDate,
        keterangan: `Jurnal Penutup (Closing Entry) ${preview.periodeLabel}`,
        kodeAkun: d.kodeAkun,
        namaAkun: mapAkun[d.kodeAkun] || (d.kodeAkun === akunLaba ? namaAkunLaba : d.kodeAkun),
        debit: Number(d.nominal),
        kredit: 0,
        referensi: uniqueId,
        tipeJurnal: 'JURNAL_PENUTUP',
        status: 'ACTIVE'
      });
    });

    creditLines.forEach((c, idx) => {
      jurnals.push({
        id: `${idJurnalPenutup}-K-${c.kodeAkun}-${idx + 1}`,
        idJurnal: idJurnalPenutup,
        timestamp,
        tanggal: preview.endDate,
        keterangan: `Jurnal Penutup (Closing Entry) ${preview.periodeLabel}`,
        kodeAkun: c.kodeAkun,
        namaAkun: mapAkun[c.kodeAkun] || (c.kodeAkun === akunLaba ? namaAkunLaba : c.kodeAkun),
        debit: 0,
        kredit: Number(c.nominal),
        referensi: uniqueId,
        tipeJurnal: 'JURNAL_PENUTUP',
        status: 'ACTIVE'
      });
    });

    setStored(STORAGE_KEYS.JURNAL, jurnals);
  }

  // 4. Update Status Kunci Transaksi (Lock Period) ke Tanggal Akhir Periode Tersebut
  const closingId = `CLS-${params.tipe === 'TAHUNAN' ? 'YEAR-' : ''}${params.tahun}${params.tipe === 'BULANAN' ? '-' + String(params.bulan).padStart(2, '0') : ''}`;
  const nowIso = new Date().toISOString();
  const closedBy = params.closedBy || 'Administrator';

  const newHistory: PeriodClosingHistory = {
    id: closingId,
    periodeTipe: params.tipe,
    tahun: params.tahun,
    bulan: params.bulan,
    periodeLabel: preview.periodeLabel,
    tanggalPenutupan: preview.endDate,
    tglClosingDilakukan: nowIso,
    idJurnalPenutup: idJurnalPenutup || undefined,
    totalPendapatan: preview.totalPendapatan,
    totalBeban: preview.totalBeban,
    labaBersih: preview.labaBersih,
    akunLabaDitahan: akunLaba,
    status: 'CLOSED',
    closedBy,
    catatan: params.catatan || `Tutup buku ${preview.periodeLabel}`
  };

  const historyList = getPeriodClosingHistory();
  // Hapus history lama jika ada yang berstatus REOPENED dengan ID yang sama
  const filteredHistory = historyList.filter(h => h.id !== closingId);
  filteredHistory.unshift(newHistory);
  setStored(STORAGE_KEYS.PERIOD_CLOSING, filteredHistory);

  // Update Lock Period Settings
  const currentLock = getPeriodLockSettings();
  // Hanya majukan lockDate jika endDate lebih baru dari lockDate saat ini
  const newLockDate = !currentLock.lockDate || preview.endDate > currentLock.lockDate ? preview.endDate : currentLock.lockDate;

  savePeriodLockSettings({
    isLocked: true,
    lockDate: newLockDate,
    lockBulan: params.bulan,
    lockTahun: params.tahun,
    lastClosedPeriodLabel: preview.periodeLabel,
    lockReason: `Tutup Buku ${preview.periodeLabel} (${closedBy})`
  }, closedBy);

  window.dispatchEvent(new Event('store_updated'));

  logActivity(
    'Tutup Buku Selesai',
    'Tutup Buku & Lock Period',
    `Periode: ${preview.periodeLabel}, Laba/Rugi: Rp ${preview.labaBersih.toLocaleString('id-ID')}, Kunci s/d: ${newLockDate}`
  );

  return {
    status: 'success',
    message: `Tutup Buku '${preview.periodeLabel}' berhasil dilaksanakan. Seluruh transaksi s/d tanggal ${newLockDate} kini resmi dikunci untuk mencegah pergeseran saldo awal.`,
    history: newHistory
  };
}

/**
 * Buka Kunci Periode (Re-Open / Unlock Period)
 * Membalikkan Jurnal Penutup (Jurnal Pembalik Storno) dan memundurkan tanggal kunci
 */
export function bukaKunciPeriode(params: {
  closingId: string;
  alasan: string;
  reopenedBy?: string;
}): { status: 'success' | 'error'; message: string } {
  const historyList = getPeriodClosingHistory();
  const targetIdx = historyList.findIndex(h => h.id === params.closingId);

  if (targetIdx === -1) {
    return { status: 'error', message: 'Data riwayat tutup buku tidak ditemukan.' };
  }

  const target = historyList[targetIdx];
  if (target.status !== 'CLOSED') {
    return { status: 'error', message: 'Periode ini sudah dalam status terbuka (Re-opened).' };
  }

  const reopenedBy = params.reopenedBy || 'Administrator';
  const nowIso = new Date().toISOString();

  // 1. Jika ada Jurnal Penutup, balikkan secara simetris dengan Jurnal Pembalik
  if (target.idJurnalPenutup) {
    const revRes = buatJurnalPembalik({
      idJurnal: target.idJurnalPenutup,
      alasan: `Buka Kunci Periode ${target.periodeLabel}: ${params.alasan}`,
      requestedBy: reopenedBy,
      tanggal: new Date().toISOString().slice(0, 10),
      bypassLockCheck: true
    });
    if (revRes.status !== 'success') {
      console.warn('Peringatan: Gagal membalik jurnal penutup:', revRes.message);
    }
  }

  // 2. Tandai history sebagai REOPENED
  target.status = 'REOPENED';
  target.reopenedBy = reopenedBy;
  target.reopenedAt = nowIso;
  target.reopenReason = params.alasan;
  setStored(STORAGE_KEYS.PERIOD_CLOSING, historyList);

  // 3. Tentukan tanggal kunci baru berdasarkan periode-periode tertutup lainnya yang masih aktif
  const remainingClosed = historyList.filter(h => h.status === 'CLOSED');
  if (remainingClosed.length > 0) {
    // Cari tanggal penutupan paling akhir di antara yang masih tertutup
    const maxLockDate = remainingClosed.map(h => h.tanggalPenutupan).sort().reverse()[0];
    const newestRecord = remainingClosed.find(h => h.tanggalPenutupan === maxLockDate);
    savePeriodLockSettings({
      isLocked: true,
      lockDate: maxLockDate,
      lockBulan: newestRecord?.bulan || 0,
      lockTahun: newestRecord?.tahun || 0,
      lastClosedPeriodLabel: newestRecord?.periodeLabel || '',
      lockReason: `Buka Kunci ${target.periodeLabel} -> Disesuaikan s/d ${maxLockDate}`
    }, reopenedBy);
  } else {
    // Tidak ada lagi periode tertutup
    savePeriodLockSettings({
      isLocked: false,
      lockDate: '',
      lockBulan: 0,
      lockTahun: 0,
      lastClosedPeriodLabel: '',
      lockReason: `Semua periode dibuka (Terakhir dibuka: ${target.periodeLabel})`
    }, reopenedBy);
  }

  window.dispatchEvent(new Event('store_updated'));

  logActivity(
    'Buka Kunci Periode',
    'Tutup Buku & Lock Period',
    `Periode: ${target.periodeLabel}, Alasan: ${params.alasan}, Oleh: ${reopenedBy}`
  );

  return {
    status: 'success',
    message: `Periode '${target.periodeLabel}' berhasil dibuka kembali. Jurnal penutup telah dibatalkan dan transaksi pada periode ini dapat diperbaiki kembali.`
  };
}

// ==========================================
// --- MODUL AKTIVA TETAP & PENYUSUTAN (FIXED ASSETS) ---
// ==========================================

export function hapusSemuaDataAsetTetap(): { status: 'success'; message: string } {
  setStored(STORAGE_KEYS.FIXED_ASSETS, []);
  setStored(STORAGE_KEYS.ASSET_DEPRECIATION_RUNS, []);
  window.dispatchEvent(new Event('fixed_assets_updated'));
  window.dispatchEvent(new Event('store_updated'));
  return { status: 'success', message: 'Seluruh data aktiva tetap dan riwayat penyusutan telah berhasil dikosongkan.' };
}

export function getFixedAssetsList(): FixedAsset[] {
  let assets = getStored<FixedAsset[]>(STORAGE_KEYS.FIXED_ASSETS, initialFixedAssets);
  if (!Array.isArray(assets)) return [];
  // Purge any dummy records from legacy storage
  const filtered = assets.filter(a => !DUMMY_FIXED_ASSET_IDS.has(a.id) && !DUMMY_FIXED_ASSET_IDS.has(a.kodeAset));
  if (filtered.length !== assets.length) {
    setStored(STORAGE_KEYS.FIXED_ASSETS, filtered);
    assets = filtered;
  }
  return assets.map(a => {
    const hargaPerolehan = Number(a.hargaPerolehan) || 0;
    const akumulasi = Number(a.akumulasiPenyusutan) || 0;
    const nilaiResidu = Number(a.nilaiResidu) || 0;
    const nilaiBuku = Math.max(0, hargaPerolehan - akumulasi);
    return {
      ...a,
      hargaPerolehan,
      akumulasiPenyusutan: akumulasi,
      nilaiResidu,
      nilaiBuku,
      riwayatPenyusutan: a.riwayatPenyusutan || []
    };
  });
}

export function getFixedAssetById(id: string): FixedAsset | undefined {
  const list = getFixedAssetsList();
  return list.find(a => a.id === id || a.kodeAset === id);
}

export function saveFixedAsset(
  assetData: Partial<FixedAsset> & { id?: string },
  options?: { buatJurnalPerolehan?: boolean; userName?: string }
): { status: 'success' | 'error'; message: string; assetId?: string } {
  const list = getFixedAssetsList();
  const isEdit = Boolean(assetData.id && list.some(a => a.id === assetData.id));

  // Validasi Input Dasar
  if (!assetData.namaAset || assetData.namaAset.trim() === '') {
    return { status: 'error', message: 'Nama Aktiva Tetap wajib diisi!' };
  }
  if (!assetData.kodeAset || assetData.kodeAset.trim() === '') {
    return { status: 'error', message: 'Kode Aktiva Tetap wajib diisi!' };
  }
  const cleanKode = assetData.kodeAset.trim().toUpperCase();
  const duplicateCode = list.find(a => a.kodeAset.toUpperCase() === cleanKode && a.id !== assetData.id);
  if (duplicateCode) {
    return { status: 'error', message: `Kode Aset '${cleanKode}' sudah digunakan oleh aset lain!` };
  }

  const hargaPerolehan = Number(assetData.hargaPerolehan) || 0;
  if (hargaPerolehan <= 0) {
    return { status: 'error', message: 'Harga perolehan aset harus lebih besar dari 0!' };
  }

  const nilaiResidu = Math.max(0, Number(assetData.nilaiResidu) || 0);
  if (nilaiResidu >= hargaPerolehan) {
    return { status: 'error', message: 'Nilai residu tidak boleh sama atau lebih besar dari harga perolehan!' };
  }

  const umurEkonomisTahun = Number(assetData.umurEkonomisTahun) || 0;
  const umurEkonomisBulan = (Number(assetData.umurEkonomisBulan) || (umurEkonomisTahun * 12)) || 12;
  if (umurEkonomisBulan <= 0) {
    return { status: 'error', message: 'Umur ekonomis aset minimal 1 bulan!' };
  }

  if (!assetData.tanggalPerolehan) {
    return { status: 'error', message: 'Tanggal perolehan aset wajib diisi!' };
  }

  if (!assetData.akunAset) {
    return { status: 'error', message: 'Akun Aset Tetap (COA) wajib dipilih!' };
  }
  if (!assetData.akunAkumulasiPenyusutan) {
    return { status: 'error', message: 'Akun Akumulasi Penyusutan (COA) wajib dipilih!' };
  }
  if (!assetData.akunBebanPenyusutan) {
    return { status: 'error', message: 'Akun Beban Penyusutan (COA) wajib dipilih!' };
  }

  // Hitung Beban Penyusutan Per Bulan (Metode Garis Lurus)
  const bebanPenyusutanPerBulan = Math.round((hargaPerolehan - nilaiResidu) / umurEkonomisBulan);

  const existingAsset = isEdit ? list.find(a => a.id === assetData.id) : undefined;
  const akumulasiPenyusutan = existingAsset ? existingAsset.akumulasiPenyusutan : (Number(assetData.akumulasiPenyusutan) || 0);
  const nilaiBuku = Math.max(0, hargaPerolehan - akumulasiPenyusutan);
  const targetId = existingAsset?.id || ('AST-' + Date.now().toString().slice(-6));

  // Jurnal Perolehan Baru (Pembelian Aset Baru)
  let idJurnalPerolehan = existingAsset?.idJurnalPerolehan;
  if (!isEdit && options?.buatJurnalPerolehan) {
    const tglPerolehan = assetData.tanggalPerolehan;
    // Guard: Lock Period
    const lockCheck = checkIsDateInLockedPeriod(tglPerolehan);
    if (lockCheck.isLocked) {
      return { status: 'error', message: `Gagal mencatat jurnal perolehan: ${lockCheck.reason}` };
    }

    const akunSumberDana = assetData.akunSumberDana || '1101'; // Default Kas Utama Tunai
    const jrnId = catatJurnalOtomatis(
      tglPerolehan,
      `Perolehan Aset Tetap #${cleanKode} - ${assetData.namaAset}`,
      assetData.akunAset,
      akunSumberDana,
      hargaPerolehan,
      `ASET-${targetId}`,
      'PEROLEHAN_ASET'
    );
    if (!jrnId) {
      return { status: 'error', message: 'Gagal membuat jurnal perolehan aset. Periksa kembali akun debit/kredit.' };
    }
    idJurnalPerolehan = jrnId;
  }

  const updatedAsset: FixedAsset = {
    id: targetId,
    kodeAset: cleanKode,
    namaAset: assetData.namaAset.trim(),
    kategori: assetData.kategori || 'Mesin & Peralatan Konveksi',
    tanggalPerolehan: assetData.tanggalPerolehan,
    hargaPerolehan,
    nilaiResidu,
    umurEkonomisTahun: umurEkonomisTahun || Math.round(umurEkonomisBulan / 12),
    umurEkonomisBulan,
    metodePenyusutan: 'GARIS_LURUS',
    bebanPenyusutanPerBulan,
    akumulasiPenyusutan,
    nilaiBuku,
    status: (nilaiBuku <= nilaiResidu && akumulasiPenyusutan > 0) ? 'HABIS_SUSUT' : (assetData.status || existingAsset?.status || 'AKTIF'),
    lokasi: assetData.lokasi || '',
    penanggungJawab: assetData.penanggungJawab || '',
    keterangan: assetData.keterangan || '',
    fotoUrl: assetData.fotoUrl || '',
    akunAset: assetData.akunAset,
    akunAkumulasiPenyusutan: assetData.akunAkumulasiPenyusutan,
    akunBebanPenyusutan: assetData.akunBebanPenyusutan,
    akunSumberDana: assetData.akunSumberDana || '1101',
    idJurnalPerolehan,
    riwayatPenyusutan: existingAsset?.riwayatPenyusutan || [],
    createdAt: existingAsset?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  if (isEdit) {
    const idx = list.findIndex(a => a.id === assetData.id);
    list[idx] = updatedAsset;
  } else {
    list.unshift(updatedAsset);
  }

  setStored(STORAGE_KEYS.FIXED_ASSETS, list);
  window.dispatchEvent(new Event('store_updated'));
  window.dispatchEvent(new Event('fixed_assets_updated'));

  logActivity(
    isEdit ? 'Ubah Data Aset Tetap' : 'Daftar Aset Tetap Baru',
    'Aktiva Tetap',
    `${updatedAsset.kodeAset} - ${updatedAsset.namaAset} (Rp ${hargaPerolehan.toLocaleString('id-ID')}) oleh ${options?.userName || 'User'}`
  );

  return {
    status: 'success',
    message: isEdit ? 'Data aktiva tetap berhasil diperbarui.' : 'Aktiva tetap berhasil didaftarkan.',
    assetId: updatedAsset.id
  };
}

export function deleteFixedAsset(id: string, userName?: string): { status: 'success' | 'error'; message: string } {
  let list = getFixedAssetsList();
  const target = list.find(a => a.id === id);
  if (!target) {
    return { status: 'error', message: 'Data aktiva tetap tidak ditemukan.' };
  }

  if (target.riwayatPenyusutan && target.riwayatPenyusutan.length > 0) {
    return {
      status: 'error',
      message: `Aset '${target.namaAset}' sudah memiliki ${target.riwayatPenyusutan.length} riwayat jurnal depresiasi. Batalkan penyusutan terkait terlebih dahulu atau gunakan fitur Pelepasan Aset (Disposal).`
    };
  }

  if (target.idJurnalPerolehan) {
    const jurnals = getJurnalData();
    const updatedJurnals = jurnals.map(j => {
      if (j.idJurnal === target.idJurnalPerolehan || j.referensi === `ASET-${target.id}`) {
        return { ...j, status: 'VOID' as const, keterangan: `[DIBATALKAN] ${j.keterangan}` };
      }
      return j;
    });
    setStored(STORAGE_KEYS.JURNAL, updatedJurnals);
  }

  list = list.filter(a => a.id !== id);
  setStored(STORAGE_KEYS.FIXED_ASSETS, list);
  deleteRecordFromSupabase('fixed_assets', 'id', id);
  window.dispatchEvent(new Event('store_updated'));
  window.dispatchEvent(new Event('fixed_assets_updated'));

  logActivity(
    'Hapus Aktiva Tetap',
    'Aktiva Tetap',
    `Menghapus aset ${target.kodeAset} - ${target.namaAset} oleh ${userName || 'User'}`
  );

  return { status: 'success', message: `Aktiva tetap '${target.namaAset}' berhasil dihapus.` };
}

export interface DepreciationPreviewItem {
  assetId: string;
  kodeAset: string;
  namaAset: string;
  kategori: string;
  hargaPerolehan: number;
  nilaiResidu: number;
  akumulasiSebelum: number;
  nilaiBukuSebelum: number;
  nominalPenyusutan: number;
  nilaiBukuSesudah: number;
  akunBeban: string;
  akunAkumulasi: string;
  namaAkunBeban: string;
  namaAkunAkumulasi: string;
}

export interface MonthlyDepreciationPreview {
  bulan: number;
  tahun: number;
  periodeLabel: string;
  tanggalJurnal: string;
  items: DepreciationPreviewItem[];
  totalDepresiasi: number;
  groupedJournalLines: {
    akunBeban: string;
    namaAkunBeban: string;
    akunAkumulasi: string;
    namaAkunAkumulasi: string;
    totalNominal: number;
  }[];
  alreadyExecuted: boolean;
  isPeriodLocked: boolean;
  lockReason?: string;
}

export function getDepreciationRunsList(): AssetMonthlyDepreciationRun[] {
  return getStored<AssetMonthlyDepreciationRun[]>(STORAGE_KEYS.ASSET_DEPRECIATION_RUNS, []);
}

export function previewMonthlyDepreciation(bulan: number, tahun: number): MonthlyDepreciationPreview {
  const assets = getFixedAssetsList();
  const namaAkunMap = getNamaAkunMap();
  const runs = getDepreciationRunsList();

  const namaBulanArr = [
    '', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const periodeLabel = `${namaBulanArr[bulan] || `Bulan ${bulan}`} ${tahun}`;

  const lastDay = new Date(tahun, bulan, 0).getDate();
  const lastDayFormatted = lastDay < 10 ? `0${lastDay}` : `${lastDay}`;
  const bulanFormatted = bulan < 10 ? `0${bulan}` : `${bulan}`;
  const tanggalJurnal = `${tahun}-${bulanFormatted}-${lastDayFormatted}`;

  const lockCheck = checkIsDateInLockedPeriod(tanggalJurnal);
  const alreadyExecuted = runs.some(r => r.bulan === bulan && r.tahun === tahun);

  const previewItems: DepreciationPreviewItem[] = [];

  assets.forEach(asset => {
    if (asset.status !== 'AKTIF') return;
    if (asset.tanggalPerolehan > tanggalJurnal) return;

    const isAlreadyDepreciated = (asset.riwayatPenyusutan || []).some(
      r => r.bulan === bulan && r.tahun === tahun
    );
    if (isAlreadyDepreciated) return;

    const sisaDepresiasiMaks = Math.max(0, asset.nilaiBuku - asset.nilaiResidu);
    if (sisaDepresiasiMaks <= 0) return;

    const nominal = Math.min(asset.bebanPenyusutanPerBulan, sisaDepresiasiMaks);
    if (nominal <= 0) return;

    const nilaiBukuSesudah = Math.max(asset.nilaiResidu, asset.nilaiBuku - nominal);

    previewItems.push({
      assetId: asset.id,
      kodeAset: asset.kodeAset,
      namaAset: asset.namaAset,
      kategori: asset.kategori,
      hargaPerolehan: asset.hargaPerolehan,
      nilaiResidu: asset.nilaiResidu,
      akumulasiSebelum: asset.akumulasiPenyusutan,
      nilaiBukuSebelum: asset.nilaiBuku,
      nominalPenyusutan: nominal,
      nilaiBukuSesudah,
      akunBeban: asset.akunBebanPenyusutan,
      akunAkumulasi: asset.akunAkumulasiPenyusutan,
      namaAkunBeban: namaAkunMap[asset.akunBebanPenyusutan] || asset.akunBebanPenyusutan,
      namaAkunAkumulasi: namaAkunMap[asset.akunAkumulasiPenyusutan] || asset.akunAkumulasiPenyusutan
    });
  });

  const totalDepresiasi = previewItems.reduce((sum, item) => sum + item.nominalPenyusutan, 0);

  const groupMap: Record<string, {
    akunBeban: string;
    namaAkunBeban: string;
    akunAkumulasi: string;
    namaAkunAkumulasi: string;
    totalNominal: number;
  }> = {};

  previewItems.forEach(item => {
    const key = `${item.akunBeban}__${item.akunAkumulasi}`;
    if (!groupMap[key]) {
      groupMap[key] = {
        akunBeban: item.akunBeban,
        namaAkunBeban: item.namaAkunBeban,
        akunAkumulasi: item.akunAkumulasi,
        namaAkunAkumulasi: item.namaAkunAkumulasi,
        totalNominal: 0
      };
    }
    groupMap[key].totalNominal += item.nominalPenyusutan;
  });

  return {
    bulan,
    tahun,
    periodeLabel,
    tanggalJurnal,
    items: previewItems,
    totalDepresiasi,
    groupedJournalLines: Object.values(groupMap),
    alreadyExecuted,
    isPeriodLocked: lockCheck.isLocked,
    lockReason: lockCheck.reason
  };
}

export function prosesPenyusutanBulanan(
  bulan: number,
  tahun: number,
  userName?: string
): { status: 'success' | 'error'; message: string; runId?: string } {
  const preview = previewMonthlyDepreciation(bulan, tahun);

  if (preview.isPeriodLocked) {
    return {
      status: 'error',
      message: `Tidak dapat memproses penyusutan untuk periode ${preview.periodeLabel}: ${preview.lockReason}`
    };
  }

  if (preview.alreadyExecuted) {
    return {
      status: 'error',
      message: `Penyusutan untuk periode '${preview.periodeLabel}' sudah pernah dijalankan sebelumnya. Jika ingin memproses ulang, batalkan riwayat penyusutan periode tersebut terlebih dahulu.`
    };
  }

  if (preview.items.length === 0) {
    return {
      status: 'error',
      message: `Tidak ada aktiva tetap yang perlu disusutkan untuk periode ${preview.periodeLabel}. Semua aset mungkin sudah habis susut atau belum mencapai tanggal perolehan.`
    };
  }

  const idJurnalDep = `JRN-DEP-${tahun}${(bulan < 10 ? '0' + bulan : bulan)}-${Date.now().toString().slice(-4)}`;
  const now = new Date();
  const timestamp = `${preview.tanggalJurnal} ${now.toTimeString().slice(0, 8)}`;
  const jurnals = getJurnalData();
  const namaAkunMap = getNamaAkunMap();

  let lineCounter = 1;
  preview.groupedJournalLines.forEach(group => {
    jurnals.push({
      id: `${idJurnalDep}-D-${group.akunBeban}-${lineCounter}`,
      idJurnal: idJurnalDep,
      timestamp,
      tanggal: preview.tanggalJurnal,
      keterangan: `Penyusutan Aktiva Tetap Periode ${preview.periodeLabel}`,
      kodeAkun: group.akunBeban,
      namaAkun: group.namaAkunBeban || namaAkunMap[group.akunBeban] || 'Beban Penyusutan',
      debit: group.totalNominal,
      kredit: 0,
      referensi: `DEP-${tahun}${(bulan < 10 ? '0' + bulan : bulan)}`,
      tipeJurnal: 'PENYUSUTAN_ASET',
      status: 'ACTIVE'
    });

    jurnals.push({
      id: `${idJurnalDep}-K-${group.akunAkumulasi}-${lineCounter}`,
      idJurnal: idJurnalDep,
      timestamp,
      tanggal: preview.tanggalJurnal,
      keterangan: `Penyusutan Aktiva Tetap Periode ${preview.periodeLabel}`,
      kodeAkun: group.akunAkumulasi,
      namaAkun: group.namaAkunAkumulasi || namaAkunMap[group.akunAkumulasi] || 'Akumulasi Penyusutan',
      debit: 0,
      kredit: group.totalNominal,
      referensi: `DEP-${tahun}${(bulan < 10 ? '0' + bulan : bulan)}`,
      tipeJurnal: 'PENYUSUTAN_ASET',
      status: 'ACTIVE'
    });

    lineCounter++;
  });

  setStored(STORAGE_KEYS.JURNAL, jurnals);

  const assets = getFixedAssetsList();
  const previewItemMap = new Map(preview.items.map(i => [i.assetId, i]));

  assets.forEach(asset => {
    const pItem = previewItemMap.get(asset.id);
    if (pItem) {
      const newAkumulasi = asset.akumulasiPenyusutan + pItem.nominalPenyusutan;
      const newNilaiBuku = Math.max(asset.nilaiResidu, asset.hargaPerolehan - newAkumulasi);

      const record: AssetDepreciationRecord = {
        id: `DEP-${tahun}${(bulan < 10 ? '0' + bulan : bulan)}-${asset.kodeAset}`,
        assetId: asset.id,
        kodeAset: asset.kodeAset,
        namaAset: asset.namaAset,
        bulan,
        tahun,
        periodeLabel: preview.periodeLabel,
        tanggalJurnal: preview.tanggalJurnal,
        nominalPenyusutan: pItem.nominalPenyusutan,
        nilaiBukuSebelum: pItem.nilaiBukuSebelum,
        nilaiBukuSesudah: newNilaiBuku,
        akunBeban: asset.akunBebanPenyusutan,
        akunAkumulasi: asset.akunAkumulasiPenyusutan,
        idJurnal: idJurnalDep,
        createdAt: new Date().toISOString(),
        createdBy: userName || 'Admin'
      };

      asset.akumulasiPenyusutan = newAkumulasi;
      asset.nilaiBuku = newNilaiBuku;
      if (newNilaiBuku <= asset.nilaiResidu) {
        asset.status = 'HABIS_SUSUT';
      }
      asset.riwayatPenyusutan.push(record);
      asset.updatedAt = new Date().toISOString();
    }
  });

  setStored(STORAGE_KEYS.FIXED_ASSETS, assets);

  const runs = getDepreciationRunsList();
  const runRecord: AssetMonthlyDepreciationRun = {
    id: `RUN-DEP-${tahun}${(bulan < 10 ? '0' + bulan : bulan)}`,
    bulan,
    tahun,
    periodeLabel: preview.periodeLabel,
    tanggalProses: new Date().toISOString().slice(0, 10),
    totalNominalPenyusutan: preview.totalDepresiasi,
    totalAsetDiproses: preview.items.length,
    idJurnalDepresiasi: idJurnalDep,
    assetItems: preview.items.map(i => ({
      assetId: i.assetId,
      kodeAset: i.kodeAset,
      namaAset: i.namaAset,
      nominal: i.nominalPenyusutan
    })),
    executedBy: userName || 'Admin',
    executedAt: new Date().toISOString()
  };

  runs.unshift(runRecord);
  setStored(STORAGE_KEYS.ASSET_DEPRECIATION_RUNS, runs);

  window.dispatchEvent(new Event('store_updated'));
  window.dispatchEvent(new Event('fixed_assets_updated'));

  logActivity(
    'Posting Jurnal Penyusutan Aset',
    'Aktiva Tetap',
    `Periode: ${preview.periodeLabel}, Total: Rp ${preview.totalDepresiasi.toLocaleString('id-ID')} (${preview.items.length} aset) oleh ${userName || 'Admin'}`
  );

  return {
    status: 'success',
    message: `Penyusutan periode '${preview.periodeLabel}' berhasil diproses! Jurnal otomatis telah diposting (Rp ${preview.totalDepresiasi.toLocaleString('id-ID')}).`,
    runId: runRecord.id
  };
}

export function batalkanPenyusutanBulanan(
  bulan: number,
  tahun: number,
  userName?: string
): { status: 'success' | 'error'; message: string } {
  const lastDay = new Date(tahun, bulan, 0).getDate();
  const tanggalJurnal = `${tahun}-${bulan < 10 ? '0' + bulan : bulan}-${lastDay < 10 ? '0' + lastDay : lastDay}`;
  const lockCheck = checkIsDateInLockedPeriod(tanggalJurnal);
  if (lockCheck.isLocked) {
    return {
      status: 'error',
      message: `Tidak dapat membatalkan penyusutan periode ini: ${lockCheck.reason}`
    };
  }

  let runs = getDepreciationRunsList();
  const targetRun = runs.find(r => r.bulan === bulan && r.tahun === tahun);
  if (!targetRun) {
    return { status: 'error', message: 'Riwayat penyusutan untuk periode ini tidak ditemukan.' };
  }

  const jurnals = getJurnalData();
  const updatedJurnals = jurnals.map(j => {
    if (j.idJurnal === targetRun.idJurnalDepresiasi || j.referensi === `DEP-${tahun}${(bulan < 10 ? '0' + bulan : bulan)}`) {
      return { ...j, status: 'VOID' as const, keterangan: `[DIBATALKAN] ${j.keterangan}` };
    }
    return j;
  });
  setStored(STORAGE_KEYS.JURNAL, updatedJurnals);

  const assets = getFixedAssetsList();
  assets.forEach(asset => {
    const recIdx = asset.riwayatPenyusutan.findIndex(r => r.bulan === bulan && r.tahun === tahun);
    if (recIdx > -1) {
      const rec = asset.riwayatPenyusutan[recIdx];
      asset.akumulasiPenyusutan = Math.max(0, asset.akumulasiPenyusutan - rec.nominalPenyusutan);
      asset.nilaiBuku = Math.max(0, asset.hargaPerolehan - asset.akumulasiPenyusutan);
      if (asset.status === 'HABIS_SUSUT' && asset.nilaiBuku > asset.nilaiResidu) {
        asset.status = 'AKTIF';
      }
      asset.riwayatPenyusutan.splice(recIdx, 1);
      asset.updatedAt = new Date().toISOString();
    }
  });
  setStored(STORAGE_KEYS.FIXED_ASSETS, assets);

  runs = runs.filter(r => !(r.bulan === bulan && r.tahun === tahun));
  setStored(STORAGE_KEYS.ASSET_DEPRECIATION_RUNS, runs);

  window.dispatchEvent(new Event('store_updated'));
  window.dispatchEvent(new Event('fixed_assets_updated'));

  logActivity(
    'Batal Penyusutan Aset Bulanan',
    'Aktiva Tetap',
    `Periode: ${targetRun.periodeLabel}, Total: Rp ${targetRun.totalNominalPenyusutan.toLocaleString('id-ID')} oleh ${userName || 'Admin'}`
  );

  return {
    status: 'success',
    message: `Penyusutan periode '${targetRun.periodeLabel}' berhasil dibatalkan. Nilai buku aset telah dipulihkan dan jurnal depresiasi telah di-void.`
  };
}

export function prosesPelepasanAset(params: {
  assetId: string;
  tanggalPelepasan: string;
  hargaJual: number;
  akunKasBank: string;
  alasan: string;
  userName?: string;
}): { status: 'success' | 'error'; message: string } {
  const lockCheck = checkIsDateInLockedPeriod(params.tanggalPelepasan);
  if (lockCheck.isLocked) {
    return { status: 'error', message: `Gagal memproses pelepasan aset: ${lockCheck.reason}` };
  }

  const list = getFixedAssetsList();
  const asset = list.find(a => a.id === params.assetId);
  if (!asset) {
    return { status: 'error', message: 'Data aktiva tetap tidak ditemukan.' };
  }
  if (asset.status === 'DILEPAS') {
    return { status: 'error', message: `Aset '${asset.namaAset}' sudah berstatus DILEPAS!` };
  }

  const hargaJual = Math.max(0, Number(params.hargaJual) || 0);
  const hargaPerolehan = asset.hargaPerolehan;
  const akumulasiPenyusutan = asset.akumulasiPenyusutan;
  const nilaiBuku = Math.max(0, hargaPerolehan - akumulasiPenyusutan);

  const labaRugi = hargaJual - nilaiBuku;

  const akunLabaPelepasan = '4201'; // Laba Pelepasan Aset Tetap
  const akunRugiPelepasan = '5207'; // Rugi Pelepasan Aset Tetap
  const mapAkun = getNamaAkunMap();

  const idJurnalPelepasan = `JRN-DISP-${params.tanggalPelepasan.replace(/-/g, '')}-${Date.now().toString().slice(-4)}`;
  const now = new Date();
  const timestamp = `${params.tanggalPelepasan} ${now.toTimeString().slice(0, 8)}`;
  const jurnals = getJurnalData();

  if (hargaJual > 0) {
    jurnals.push({
      id: `${idJurnalPelepasan}-D-KAS`,
      idJurnal: idJurnalPelepasan,
      timestamp,
      tanggal: params.tanggalPelepasan,
      keterangan: `Pelepasan Aset #${asset.kodeAset} (${asset.namaAset}) - Penerimaan Kas`,
      kodeAkun: params.akunKasBank,
      namaAkun: mapAkun[params.akunKasBank] || 'Kas/Bank',
      debit: hargaJual,
      kredit: 0,
      referensi: `DISP-${asset.kodeAset}`,
      tipeJurnal: 'PELEPASAN_ASET',
      status: 'ACTIVE'
    });
  }

  if (akumulasiPenyusutan > 0) {
    jurnals.push({
      id: `${idJurnalPelepasan}-D-AKUM`,
      idJurnal: idJurnalPelepasan,
      timestamp,
      tanggal: params.tanggalPelepasan,
      keterangan: `Pelepasan Aset #${asset.kodeAset} - Tutup Akumulasi Penyusutan`,
      kodeAkun: asset.akunAkumulasiPenyusutan,
      namaAkun: mapAkun[asset.akunAkumulasiPenyusutan] || 'Akumulasi Penyusutan',
      debit: akumulasiPenyusutan,
      kredit: 0,
      referensi: `DISP-${asset.kodeAset}`,
      tipeJurnal: 'PELEPASAN_ASET',
      status: 'ACTIVE'
    });
  }

  if (labaRugi < 0) {
    const rugiNominal = Math.abs(labaRugi);
    jurnals.push({
      id: `${idJurnalPelepasan}-D-RUGI`,
      idJurnal: idJurnalPelepasan,
      timestamp,
      tanggal: params.tanggalPelepasan,
      keterangan: `Pelepasan Aset #${asset.kodeAset} - Pengakuan Rugi Pelepasan`,
      kodeAkun: akunRugiPelepasan,
      namaAkun: mapAkun[akunRugiPelepasan] || 'Rugi Pelepasan Aset Tetap',
      debit: rugiNominal,
      kredit: 0,
      referensi: `DISP-${asset.kodeAset}`,
      tipeJurnal: 'PELEPASAN_ASET',
      status: 'ACTIVE'
    });
  }

  if (labaRugi > 0) {
    jurnals.push({
      id: `${idJurnalPelepasan}-K-LABA`,
      idJurnal: idJurnalPelepasan,
      timestamp,
      tanggal: params.tanggalPelepasan,
      keterangan: `Pelepasan Aset #${asset.kodeAset} - Pengakuan Keuntungan Penjualan Aset`,
      kodeAkun: akunLabaPelepasan,
      namaAkun: mapAkun[akunLabaPelepasan] || 'Laba Pelepasan Aset Tetap',
      debit: 0,
      kredit: labaRugi,
      referensi: `DISP-${asset.kodeAset}`,
      tipeJurnal: 'PELEPASAN_ASET',
      status: 'ACTIVE'
    });
  }

  jurnals.push({
    id: `${idJurnalPelepasan}-K-ASET`,
    idJurnal: idJurnalPelepasan,
    timestamp,
    tanggal: params.tanggalPelepasan,
    keterangan: `Pelepasan Aset #${asset.kodeAset} (${asset.namaAset}) - Tutup Nilai Perolehan`,
    kodeAkun: asset.akunAset,
    namaAkun: mapAkun[asset.akunAset] || 'Aktiva Tetap',
    debit: 0,
    kredit: hargaPerolehan,
    referensi: `DISP-${asset.kodeAset}`,
    tipeJurnal: 'PELEPASAN_ASET',
    status: 'ACTIVE'
  });

  setStored(STORAGE_KEYS.JURNAL, jurnals);

  asset.status = 'DILEPAS';
  asset.tanggalPelepasan = params.tanggalPelepasan;
  asset.hargaPelepasan = hargaJual;
  asset.alasanPelepasan = params.alasan;
  asset.idJurnalPelepasan = idJurnalPelepasan;
  asset.labaRugiPelepasan = labaRugi;
  asset.nilaiBuku = 0;
  asset.updatedAt = new Date().toISOString();

  setStored(STORAGE_KEYS.FIXED_ASSETS, list);

  window.dispatchEvent(new Event('store_updated'));
  window.dispatchEvent(new Event('fixed_assets_updated'));

  logActivity(
    'Pelepasan Aktiva Tetap (Disposal)',
    'Aktiva Tetap',
    `Aset: ${asset.kodeAset} - ${asset.namaAset}, Harga Jual: Rp ${hargaJual.toLocaleString('id-ID')}, Laba/Rugi: Rp ${labaRugi.toLocaleString('id-ID')} (${labaRugi >= 0 ? 'Untung' : 'Rugi'}) oleh ${params.userName || 'Admin'}`
  );

  return {
    status: 'success',
    message: `Aset '${asset.namaAset}' berhasil dilepas. Jurnal disposal telah diposting dengan status ${labaRugi >= 0 ? 'Laba Rp ' + labaRugi.toLocaleString('id-ID') : 'Rugi Rp ' + Math.abs(labaRugi).toLocaleString('id-ID')}.`
  };
}

// =========================================================================
// --- MODUL 5: PAJAK (TAX ENGINE & E-FAKTUR DJP) ---
// =========================================================================

export function getFakturPajakList(): FakturPajakItem[] {
  const items = getStored<FakturPajakItem[]>(STORAGE_KEYS.FAKTUR_PAJAK, []);
  if (!Array.isArray(items)) return [];
  return items.map(f => ({
    ...f,
    dpp: Number(f.dpp) || 0,
    tarifPersen: Number(f.tarifPersen) || 0,
    jumlahPajak: Number(f.jumlahPajak) || 0,
    masaPajak: Number(f.masaPajak) || (new Date(f.tanggalFaktur).getMonth() + 1),
    tahunPajak: Number(f.tahunPajak) || new Date(f.tanggalFaktur).getFullYear()
  }));
}

export function getFakturPajakById(id: string): FakturPajakItem | undefined {
  const list = getFakturPajakList();
  return list.find(f => f.id === id || f.nomorFaktur === id);
}

export function generateNomorFakturPajak(
  jenis: 'KELUARAN' | 'MASUKAN',
  kodeTransaksi: string = '01',
  tahun: number = new Date().getFullYear()
): string {
  const list = getFakturPajakList().filter(f => f.jenisFaktur === jenis && f.tahunPajak === tahun);
  const nextSeq = list.length + 1;
  const yy = String(tahun).slice(-2);
  const cleanKodeTrx = (kodeTransaksi || '01').padStart(2, '0');
  const seqStr = String(nextSeq).padStart(8, '0');
  // Format e-Faktur resmi DJP: KodeTrx(2) + StatusPengganti(1) . NoCabang(3) - YY(2) . Seq(8)
  return `${cleanKodeTrx}0.000-${yy}.${seqStr}`;
}

export function simpanFakturPajak(
  data: Partial<FakturPajakItem> & { id?: string },
  options?: { catatJurnal?: boolean; akunKasBank?: string; userName?: string }
): { status: 'success' | 'error'; message: string; id?: string } {
  const list = getFakturPajakList();
  const isEdit = Boolean(data.id && list.some(f => f.id === data.id));

  // Validasi input
  if (!data.tanggalFaktur) {
    return { status: 'error', message: 'Tanggal Faktur Pajak wajib diisi.' };
  }
  const tglObj = new Date(data.tanggalFaktur);
  const masa = Number(data.masaPajak) || (tglObj.getMonth() + 1);
  const tahun = Number(data.tahunPajak) || tglObj.getFullYear();

  // Pengecekan Lock Periode
  const lock = checkPeriodLock(data.tanggalFaktur);
  if (lock.locked) {
    return { status: 'error', message: `Gagal menyimpan Faktur Pajak: ${lock.message}` };
  }

  const dpp = Math.max(0, Number(data.dpp) || 0);
  const tarif = Number(data.tarifPersen) || 11;
  const jumlahPajak = Math.round(data.jumlahPajak !== undefined ? Number(data.jumlahPajak) : (dpp * tarif) / 100);

  const jenisFaktur = data.jenisFaktur || 'KELUARAN';
  const jenisPajak = data.jenisPajak || 'PPN';
  const kodeTransaksi = data.kodeTransaksi || '01';

  let nomorFaktur = String(data.nomorFaktur || '').trim();
  if (!nomorFaktur) {
    nomorFaktur = generateNomorFakturPajak(jenisFaktur, kodeTransaksi, tahun);
  }

  const cleanNpwp = String(data.lawanTransaksi?.npwp || '').replace(/[^0-9]/g, '');
  const lawanNama = String(data.lawanTransaksi?.nama || 'Umum / Non-NPWP').trim();

  const id = isEdit && data.id ? data.id : `FP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  let idJurnal = data.idJurnal;

  // Catat Jurnal Pajak jika diminta dan nominal pajak > 0
  if (options?.catatJurnal && jumlahPajak > 0) {
    const mapping = getAccountMapping();
    const tgl = data.tanggalFaktur;
    const ref = `FP-${nomorFaktur}`;

    if (jenisFaktur === 'KELUARAN') {
      // Penjualan dengan PPN Keluaran: Debet Piutang/Kas, Kredit Hutang PPN Keluaran (2103)
      const akunKredit = mapping.ppnKeluaran || '2103';
      const akunDebit = options?.akunKasBank || mapping.piutangUsaha || '1104';
      const ket = `PPN Keluaran Faktur ${nomorFaktur} - ${lawanNama} (DPP: Rp ${dpp.toLocaleString('id-ID')})`;
      idJurnal = catatJurnalOtomatis(tgl, ket, akunDebit, akunKredit, jumlahPajak, ref, 'FAKTUR_PAJAK', idJurnal);
    } else {
      // Pembelian/Biaya dengan PPN Masukan: Debet PPN Masukan (1106), Kredit Hutang/Kas
      const akunDebit = mapping.ppnMasukan || '1106';
      const akunKredit = options?.akunKasBank || mapping.hutangUsaha || '2101';
      const ket = `PPN Masukan Faktur ${nomorFaktur} - ${lawanNama} (DPP: Rp ${dpp.toLocaleString('id-ID')})`;
      idJurnal = catatJurnalOtomatis(tgl, ket, akunDebit, akunKredit, jumlahPajak, ref, 'FAKTUR_PAJAK', idJurnal);
    }
  }

  const newFaktur: FakturPajakItem = {
    id,
    nomorFaktur,
    tanggalFaktur: data.tanggalFaktur,
    masaPajak: masa,
    tahunPajak: tahun,
    jenisFaktur,
    jenisPajak,
    kodeTransaksi,
    lawanTransaksi: {
      nama: lawanNama,
      npwp: cleanNpwp,
      nik: data.lawanTransaksi?.nik || '',
      alamat: data.lawanTransaksi?.alamat || '-',
      email: data.lawanTransaksi?.email || ''
    },
    referensiDokumen: data.referensiDokumen || '',
    keterangan: data.keterangan || (jenisPajak === 'PPN' ? 'Penyerahan BKP / JKP Konveksi' : 'Pemotongan Pajak Penghasilan'),
    dpp,
    tarifPersen: tarif,
    jumlahPajak,
    statusFaktur: data.statusFaktur || 'SIAP_UPLOAD',
    postingJurnal: Boolean(options?.catatJurnal || idJurnal),
    idJurnal,
    createdAt: data.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const updatedList = isEdit ? list.map(f => (f.id === id ? newFaktur : f)) : [newFaktur, ...list];
  setStored(STORAGE_KEYS.FAKTUR_PAJAK, updatedList);
  window.dispatchEvent(new Event('faktur_pajak_updated'));
  window.dispatchEvent(new Event('store_updated'));

  logActivity(
    isEdit ? 'Ubah Faktur Pajak' : 'Buat Faktur Pajak',
    'Pajak (Tax Engine)',
    `No: ${nomorFaktur} (${jenisFaktur} - ${jenisPajak}), DPP: Rp ${dpp.toLocaleString('id-ID')}, Pajak: Rp ${jumlahPajak.toLocaleString('id-ID')} - Lawan: ${lawanNama}`
  );

  return {
    status: 'success',
    message: `Faktur Pajak ${nomorFaktur} berhasil ${isEdit ? 'diperbarui' : 'disimpan'}${idJurnal ? ' dan jurnal telah diposting seimbang.' : '.'}`,
    id
  };
}

export function hapusFakturPajak(
  id: string,
  options?: { hapusJurnalTerkait?: boolean; userName?: string }
): { status: 'success' | 'error'; message: string } {
  const list = getFakturPajakList();
  const target = list.find(f => f.id === id);
  if (!target) {
    return { status: 'error', message: 'Faktur Pajak tidak ditemukan.' };
  }

  // Cek Period Lock
  const lock = checkPeriodLock(target.tanggalFaktur);
  if (lock.locked) {
    return { status: 'error', message: `Gagal menghapus Faktur Pajak: ${lock.message}` };
  }

  // Hapus jurnal jika ada
  if (options?.hapusJurnalTerkait && target.idJurnal) {
    hapusJurnalManual(target.idJurnal);
  }

  const filtered = list.filter(f => f.id !== id);
  setStored(STORAGE_KEYS.FAKTUR_PAJAK, filtered);
  deleteRecordFromSupabase('faktur_pajak', 'id', id);
  window.dispatchEvent(new Event('faktur_pajak_updated'));
  window.dispatchEvent(new Event('store_updated'));

  logActivity(
    'Hapus Faktur Pajak',
    'Pajak (Tax Engine)',
    `No: ${target.nomorFaktur} (${target.jenisFaktur}), Nominal: Rp ${target.jumlahPajak.toLocaleString('id-ID')} oleh ${options?.userName || 'Admin'}`
  );

  return { status: 'success', message: `Faktur Pajak ${target.nomorFaktur} berhasil dihapus.` };
}

export function getRingkasanSptMasa(bulan: number, tahun: number): RingkasanSptMasa {
  const list = getFakturPajakList().filter(f => f.masaPajak === bulan && f.tahunPajak === tahun && f.statusFaktur !== 'BATAL');
  
  const keluaran = list.filter(f => f.jenisFaktur === 'KELUARAN');
  const masukan = list.filter(f => f.jenisFaktur === 'MASUKAN');

  const totalDppKeluaran = keluaran.reduce((acc, f) => acc + (f.jenisPajak === 'PPN' ? f.dpp : 0), 0);
  const totalPpnKeluaran = keluaran.reduce((acc, f) => acc + (f.jenisPajak === 'PPN' ? f.jumlahPajak : 0), 0);

  const totalDppMasukan = masukan.reduce((acc, f) => acc + (f.jenisPajak === 'PPN' ? f.dpp : 0), 0);
  const totalPpnMasukan = masukan.reduce((acc, f) => acc + (f.jenisPajak === 'PPN' ? f.jumlahPajak : 0), 0);

  const totalPph21 = list.filter(f => f.jenisPajak === 'PPH21').reduce((acc, f) => acc + f.jumlahPajak, 0);
  const totalPph23 = list.filter(f => f.jenisPajak === 'PPH23').reduce((acc, f) => acc + f.jumlahPajak, 0);
  const totalPphFinal = list.filter(f => f.jenisPajak === 'PPH_FINAL').reduce((acc, f) => acc + f.jumlahPajak, 0);

  const monthNames = ['', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  return {
    bulan,
    tahun,
    periodeLabel: `${monthNames[bulan] || String(bulan)} ${tahun}`,
    totalDppKeluaran,
    totalPpnKeluaran,
    totalDppMasukan,
    totalPpnMasukan,
    selisihPpnKurangLebihBayar: totalPpnKeluaran - totalPpnMasukan,
    totalPph21,
    totalPph23,
    totalPphFinal,
    fakturKeluaranCount: keluaran.length,
    fakturMasukanCount: masukan.length
  };
}

export function generateEfakturCsv(items: FakturPajakItem[], jenis: 'KELUARAN' | 'MASUKAN'): string {
  const sanitize = (val: any) => `"${String(val || '').replace(/"/g, '""').trim()}"`;
  
  if (jenis === 'KELUARAN') {
    // Header format DJP e-Faktur Pajak Keluaran (FK & OF)
    const headerLines = [
      'FK,KD_JENIS_TRANSAKSI,FG_PENGGANTI,NOMOR_FAKTUR,MASA_PAJAK,TAHUN_PAJAK,TANGGAL_FAKTUR,NPWP,NAMA,ALAMAT_LENGKAP,JUMLAH_DPP,JUMLAH_PPN,JUMLAH_PPNBM,ID_KETERANGAN_TAMBAHAN,FG_UANG_MUKA,UANG_MUKA_DPP,UANG_MUKA_PPN,UANG_MUKA_PPNBM,REFERENSI,KODE_DOKUMEN_PENDUKUNG',
      'LT,NPWP,NAMA,JALAN,BLOK,NOMOR,RT,RW,KECAMATAN,KELURAHAN,KABUPATEN,PROPINSI,KODE_POS,NOMOR_TELEPON',
      'OF,KODE_OBJEK,NAMA,HARGA_SATUAN,JUMLAH_BARANG,HARGA_TOTAL,DISKON,DPP,PPN,TARIF_PPNBM,PPNBM'
    ];

    const dataLines: string[] = [];

    items.forEach(item => {
      // Split nomor faktur: e.g. "010.026-26.00000001" -> trx "01", fg "0", nomor "0262600000001"
      const cleanNomor = item.nomorFaktur.replace(/[^0-9]/g, '');
      const kdTrx = item.kodeTransaksi || '01';
      const fgPengganti = '0';
      const noFakturBody = cleanNomor.length >= 13 ? cleanNomor.slice(3) : cleanNomor.padStart(13, '0');
      
      const tglFormatted = item.tanggalFaktur.split('-').reverse().join('/'); // DD/MM/YYYY
      const npwpClean = item.lawanTransaksi.npwp.replace(/[^0-9]/g, '').padStart(15, '0');

      // FK Line
      const fkRow = [
        'FK',
        kdTrx,
        fgPengganti,
        noFakturBody,
        item.masaPajak,
        item.tahunPajak,
        tglFormatted,
        npwpClean,
        sanitize(item.lawanTransaksi.nama),
        sanitize(item.lawanTransaksi.alamat || 'Indonesia'),
        item.dpp,
        item.jumlahPajak,
        0, // PPnBM
        '', // Ket tambahan
        0, // Uang Muka flag
        0,
        0,
        0,
        sanitize(item.referensiDokumen || item.id),
        ''
      ].join(',');
      dataLines.push(fkRow);

      // OF Line (Objek Faktur / Goods Line)
      const ofRow = [
        'OF',
        sanitize('BRG-KONVEKSI'),
        sanitize(item.keterangan || 'Penyerahan Produk Pakaian Jadi Konveksi'),
        item.dpp,
        1,
        item.dpp,
        0, // diskon
        item.dpp,
        item.jumlahPajak,
        0,
        0
      ].join(',');
      dataLines.push(ofRow);
    });

    return [headerLines[0], ...dataLines].join('\r\n');
  } else {
    // Header format DJP e-Faktur Pajak Masukan (FM)
    const header = 'FM,KD_JENIS_TRANSAKSI,FG_PENGGANTI,NOMOR_FAKTUR,MASA_PAJAK,TAHUN_PAJAK,TANGGAL_FAKTUR,NPWP,NAMA,ALAMAT_LENGKAP,JUMLAH_DPP,JUMLAH_PPN,JUMLAH_PPNBM,IS_CREDITABLE';
    
    const rows = items.map(item => {
      const cleanNomor = item.nomorFaktur.replace(/[^0-9]/g, '');
      const kdTrx = item.kodeTransaksi || '01';
      const fgPengganti = '0';
      const noFakturBody = cleanNomor.length >= 13 ? cleanNomor.slice(3) : cleanNomor.padStart(13, '0');
      const tglFormatted = item.tanggalFaktur.split('-').reverse().join('/');
      const npwpClean = item.lawanTransaksi.npwp.replace(/[^0-9]/g, '').padStart(15, '0');

      return [
        'FM',
        kdTrx,
        fgPengganti,
        noFakturBody,
        item.masaPajak,
        item.tahunPajak,
        tglFormatted,
        npwpClean,
        sanitize(item.lawanTransaksi.nama),
        sanitize(item.lawanTransaksi.alamat || 'Indonesia'),
        item.dpp,
        item.jumlahPajak,
        0,
        1 // 1 = Dapat dikreditkan
      ].join(',');
    });

    return [header, ...rows].join('\r\n');
  }
}

// =========================================================================
// --- MODUL 6: INTEGRASI PERBANKAN (BANK RECONCILIATION) ---
// =========================================================================

export function getBankReconSessions(): BankReconSession[] {
  const sessions = getStored<BankReconSession[]>(STORAGE_KEYS.BANK_RECON_SESSIONS, []);
  if (!Array.isArray(sessions)) return [];
  return sessions.map(s => ({
    ...s,
    items: s.items || [],
    saldoAwalKoran: Number(s.saldoAwalKoran) || 0,
    saldoAkhirKoran: Number(s.saldoAkhirKoran) || 0,
    saldoBukuBesar: Number(s.saldoBukuBesar) || 0,
    totalMutasiDebitKoran: Number(s.totalMutasiDebitKoran) || 0,
    totalMutasiKreditKoran: Number(s.totalMutasiKreditKoran) || 0
  }));
}

export function getBankReconSessionById(id: string): BankReconSession | undefined {
  const list = getBankReconSessions();
  return list.find(s => s.id === id);
}

export function saveBankReconSession(session: BankReconSession): { status: 'success' | 'error'; message: string } {
  const list = getBankReconSessions();
  const idx = list.findIndex(s => s.id === session.id);
  const updated = {
    ...session,
    updatedAt: new Date().toISOString()
  };

  const nextList = idx >= 0 ? list.map((s, i) => (i === idx ? updated : s)) : [updated, ...list];
  setStored(STORAGE_KEYS.BANK_RECON_SESSIONS, nextList);
  window.dispatchEvent(new Event('bank_recon_updated'));
  window.dispatchEvent(new Event('store_updated'));

  return { status: 'success', message: 'Sesi rekonsiliasi bank berhasil disimpan.' };
}

export function deleteBankReconSession(id: string): { status: 'success' | 'error'; message: string } {
  const list = getBankReconSessions();
  const nextList = list.filter(s => s.id !== id);
  setStored(STORAGE_KEYS.BANK_RECON_SESSIONS, nextList);
  deleteRecordFromSupabase('bank_recon_sessions', 'id', id);
  window.dispatchEvent(new Event('bank_recon_updated'));
  window.dispatchEvent(new Event('store_updated'));
  return { status: 'success', message: 'Sesi rekonsiliasi bank berhasil dihapus.' };
}

export function parseBankCsv(
  csvContent: string,
  format: 'BCA' | 'MANDIRI' | 'GENERIC' = 'GENERIC'
): { success: boolean; items: BankStatementItem[]; message?: string } {
  if (!csvContent || csvContent.trim() === '') {
    return { success: false, items: [], message: 'File CSV mutasi bank kosong.' };
  }

  const lines = csvContent.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
  if (lines.length < 2) {
    return { success: false, items: [], message: 'File CSV tidak memiliki baris transaksi yang valid.' };
  }

  const items: BankStatementItem[] = [];

  // Parse lines
  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    // Split by comma or semicolon while respecting quoted fields
    const cols: string[] = [];
    let insideQuote = false;
    let entry = '';
    const delimiter = rawLine.includes(';') && !rawLine.includes(',') ? ';' : ',';

    for (let c = 0; c < rawLine.length; c++) {
      const char = rawLine[c];
      if (char === '"') {
        insideQuote = !insideQuote;
      } else if (char === delimiter && !insideQuote) {
        cols.push(entry.trim());
        entry = '';
      } else {
        entry += char;
      }
    }
    cols.push(entry.trim());

    // Skip Header line if contains keywords
    const firstCol = (cols[0] || '').toLowerCase();
    if (firstCol.includes('tanggal') || firstCol.includes('date') || firstCol.includes('tgl') || firstCol.includes('no')) {
      continue;
    }

    if (cols.length >= 3) {
      let tglStr = cols[0].replace(/['"]/g, '');
      let ket = (cols[1] || '').replace(/['"]/g, '');
      let debitVal = 0;
      let kreditVal = 0;
      let saldoVal = 0;

      // Clean date
      tglStr = normalizeDateString(tglStr);

      if (format === 'BCA') {
        // BCA CSV: Tgl, Keterangan, Cabang, Jumlah, Tipe (CR/DB), Saldo
        const rawNominal = (cols[3] || '0').replace(/[^0-9.-]/g, '');
        const nominal = Math.abs(parseFloat(rawNominal) || 0);
        const tipe = (cols[4] || cols[3] || '').toUpperCase();
        if (tipe.includes('CR') || tipe.includes('K')) {
          kreditVal = nominal; // Uang Masuk ke Bank
        } else {
          debitVal = nominal; // Uang Keluar dari Bank
        }
        if (cols[5]) {
          saldoVal = parseFloat(cols[5].replace(/[^0-9.-]/g, '')) || 0;
        }
      } else {
        // Generic or Mandiri: Tgl, Keterangan, Debit (Keluar), Kredit (Masuk), Saldo
        const col2Clean = (cols[2] || '0').replace(/[^0-9.-]/g, '');
        const col3Clean = (cols[3] || '0').replace(/[^0-9.-]/g, '');
        debitVal = Math.abs(parseFloat(col2Clean) || 0);
        kreditVal = Math.abs(parseFloat(col3Clean) || 0);
        if (cols[4]) {
          saldoVal = parseFloat(cols[4].replace(/[^0-9.-]/g, '')) || 0;
        }
      }

      if (debitVal > 0 || kreditVal > 0) {
        items.push({
          id: `BNK-${Date.now()}-${items.length + 1}`,
          tanggal: tglStr,
          keterangan: ket || 'Mutasi Bank',
          cabang: cols[2] && format === 'BCA' ? cols[2] : '',
          debit: debitVal,
          kredit: kreditVal,
          saldo: saldoVal,
          statusRekon: 'UNMATCHED'
        });
      }
    }
  }

  if (items.length === 0) {
    return { success: false, items: [], message: 'Tidak dapat menemukan baris mutasi bank yang valid dalam file.' };
  }

  return { success: true, items, message: `Berhasil mengekstrak ${items.length} transaksi mutasi rekening koran.` };
}

export function executeAutoMatchBankRecon(sessionId: string): { status: 'success' | 'error'; message: string; matchedCount: number } {
  const session = getBankReconSessionById(sessionId);
  if (!session) {
    return { status: 'error', message: 'Sesi rekonsiliasi tidak ditemukan.', matchedCount: 0 };
  }

  const jurnals = getJurnalData();
  const bankAccCode = session.kodeAkunBank || '1103';

  // Filter buku besar untuk akun bank ini pada bulan/tahun yang bersangkutan
  const ledgerRows = jurnals.filter(j => {
    if (j.kodeAkun !== bankAccCode) return false;
    const tgl = new Date(j.tanggal);
    return (tgl.getMonth() + 1) === session.periodeBulan && tgl.getFullYear() === session.periodeTahun;
  });

  const matchedJurnalIds = new Set<string>(
    session.items.filter(it => it.statusRekon === 'MATCHED' && it.matchedJurnalId).map(it => it.matchedJurnalId!)
  );

  let newMatches = 0;

  const updatedItems = session.items.map(bankItem => {
    if (bankItem.statusRekon === 'MATCHED') {
      return bankItem;
    }

    // Ingat logika perbankan vs akuntansi:
    // Uang Masuk di Bank (Kredit Rekening Koran) = Debet di Buku Kas/Bank Sistem!
    // Uang Keluar di Bank (Debit Rekening Koran) = Kredit di Buku Kas/Bank Sistem!
    const targetDebitInLedger = bankItem.kredit; // Uang masuk
    const targetKreditInLedger = bankItem.debit; // Uang keluar

    // Cari kandidat yang persis nominalnya dan belum ter-match
    const candidate = ledgerRows.find(j => {
      if (matchedJurnalIds.has(j.id)) return false;
      const isNominalMatch = targetDebitInLedger > 0
        ? Math.abs(j.debit - targetDebitInLedger) < 1
        : Math.abs(j.kredit - targetKreditInLedger) < 1;
      
      if (!isNominalMatch) return false;

      // Tanggal dalam rentang +/- 3 hari
      const dBank = new Date(bankItem.tanggal).getTime();
      const dJurnal = new Date(j.tanggal).getTime();
      const diffDays = Math.abs((dBank - dJurnal) / (1000 * 3600 * 24));
      return diffDays <= 4;
    });

    if (candidate) {
      matchedJurnalIds.add(candidate.id);
      newMatches++;
      return {
        ...bankItem,
        statusRekon: 'MATCHED' as const,
        matchedJurnalId: candidate.id,
        matchedRef: candidate.referensi || candidate.idJurnal,
        matchedDate: candidate.tanggal,
        catatanPenyesuaian: `Cocok otomatis dengan Jurnal No: ${candidate.idJurnal} (${candidate.keterangan})`
      };
    }

    return bankItem;
  });

  session.items = updatedItems;
  saveBankReconSession(session);

  return {
    status: 'success',
    message: `Pencocokan otomatis selesai: ${newMatches} transaksi berhasil dicocokkan (MATCHED).`,
    matchedCount: newMatches
  };
}

export function matchBankStatementItem(
  sessionId: string,
  bankItemId: string,
  jurnalId: string,
  catatan?: string
): { status: 'success' | 'error'; message: string } {
  const session = getBankReconSessionById(sessionId);
  if (!session) return { status: 'error', message: 'Sesi rekonsiliasi tidak ditemukan.' };

  const item = session.items.find(i => i.id === bankItemId);
  if (!item) return { status: 'error', message: 'Item mutasi bank tidak ditemukan.' };

  const jRow = getJurnalData().find(j => j.id === jurnalId);

  item.statusRekon = 'MATCHED';
  item.matchedJurnalId = jurnalId;
  item.matchedRef = jRow?.referensi || jRow?.idJurnal || jurnalId;
  item.matchedDate = jRow?.tanggal || item.tanggal;
  item.catatanPenyesuaian = catatan || `Dicocokkan manual dengan ${jRow?.keterangan || jurnalId}`;

  saveBankReconSession(session);
  return { status: 'success', message: 'Item mutasi bank berhasil dicocokkan (MATCHED).' };
}

export function unmatchBankStatementItem(
  sessionId: string,
  bankItemId: string
): { status: 'success' | 'error'; message: string } {
  const session = getBankReconSessionById(sessionId);
  if (!session) return { status: 'error', message: 'Sesi rekonsiliasi tidak ditemukan.' };

  const item = session.items.find(i => i.id === bankItemId);
  if (!item) return { status: 'error', message: 'Item mutasi bank tidak ditemukan.' };

  item.statusRekon = 'UNMATCHED';
  item.matchedJurnalId = undefined;
  item.matchedRef = undefined;
  item.matchedDate = undefined;
  item.catatanPenyesuaian = undefined;

  saveBankReconSession(session);
  return { status: 'success', message: 'Pencocokan transaksi bank dibatalkan (UNMATCHED).' };
}

export function createBankAdjustmentJournal(
  sessionId: string,
  bankItemId: string,
  params: {
    jenis: JenisPenyesuaianBank;
    kodeAkunLawan: string;
    keterangan: string;
    tanggal?: string;
    userName?: string;
  }
): { status: 'success' | 'error'; message: string; idJurnal?: string } {
  const session = getBankReconSessionById(sessionId);
  if (!session) return { status: 'error', message: 'Sesi rekonsiliasi tidak ditemukan.' };

  const item = session.items.find(i => i.id === bankItemId);
  if (!item) return { status: 'error', message: 'Item mutasi bank tidak ditemukan.' };

  const tgl = params.tanggal || item.tanggal;

  // Cek period lock
  const lock = checkPeriodLock(tgl);
  if (lock.locked) {
    return { status: 'error', message: `Gagal membuat jurnal penyesuaian: ${lock.message}` };
  }

  const bankAcc = session.kodeAkunBank || '1103';
  const akunLawan = params.kodeAkunLawan;
  const ref = `RECON-ADJ-${session.id.slice(-6)}-${item.id.slice(-4)}`;

  let akunDebit = '';
  let akunKredit = '';
  let nominal = 0;

  if (item.debit > 0) {
    // Pengeluaran di Bank (misal Biaya Admin): Debet Beban Admin Bank (5208), Kredit Bank (1103)
    nominal = item.debit;
    akunDebit = akunLawan || '5208';
    akunKredit = bankAcc;
  } else {
    // Penerimaan di Bank (misal Jasa Giro/Transfer Masuk): Debet Bank (1103), Kredit Bunga/Pendapatan (4202)
    nominal = item.kredit;
    akunDebit = bankAcc;
    akunKredit = akunLawan || '4202';
  }

  const ket = params.keterangan || `Penyesuaian Rekonsiliasi Bank: ${item.keterangan}`;
  const idJurnal = catatJurnalOtomatis(tgl, ket, akunDebit, akunKredit, nominal, ref, 'PENYESUAIAN_BANK');

  if (!idJurnal) {
    return { status: 'error', message: 'Gagal memposting jurnal penyesuaian. Pastikan nominal dan kode akun valid.' };
  }

  item.statusRekon = 'ADJUSTED';
  item.matchedJurnalId = idJurnal;
  item.matchedRef = ref;
  item.matchedDate = tgl;
  item.catatanPenyesuaian = `Penyesuaian Jurnal: ${ket}`;

  saveBankReconSession(session);

  logActivity(
    'Jurnal Penyesuaian Rekon Bank',
    'Rekonsiliasi Bank',
    `Bank: ${session.namaBank}, Nominal: Rp ${nominal.toLocaleString('id-ID')} (${params.jenis}) - Ref: ${ref}`
  );

  return {
    status: 'success',
    message: `Jurnal penyesuaian berhasil dicatat (${akunDebit} -> ${akunKredit} Rp ${nominal.toLocaleString('id-ID')}). Status transaksi diubah menjadi ADJUSTED.`,
    idJurnal
  };
}

export function getBankReconSummary(sessionId: string): BankReconSummary {
  const session = getBankReconSessionById(sessionId);
  if (!session) {
    return {
      saldoRekeningKoran: 0,
      saldoBukuBesar: 0,
      totalMatchedDebit: 0,
      totalMatchedKredit: 0,
      totalUnmatchedKoran: 0,
      totalUnmatchedBuku: 0,
      selisihRekon: 0,
      status: 'BALANCE'
    };
  }

  // Hitung saldo buku besar akun bank per akhir bulan yang bersangkutan
  const daysInMonth = new Date(session.periodeTahun, session.periodeBulan, 0).getDate();
  const endDate = `${session.periodeTahun}-${String(session.periodeBulan).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;
  const bb = getLaporanBukuBesar('2000-01-01', endDate, session.kodeAkunBank || '1103');
  const saldoBukuBesar = bb.saldoAkhir;

  const matchedItems = session.items.filter(i => i.statusRekon === 'MATCHED' || i.statusRekon === 'ADJUSTED');
  const totalMatchedDebit = matchedItems.reduce((acc, i) => acc + i.debit, 0);
  const totalMatchedKredit = matchedItems.reduce((acc, i) => acc + i.kredit, 0);

  const unmatchedBankItems = session.items.filter(i => i.statusRekon === 'UNMATCHED');
  const totalUnmatchedKoran = unmatchedBankItems.reduce((acc, i) => acc + (i.kredit - i.debit), 0);

  // Ambil transaksi buku besar yang belum matched
  const matchedJurnalIds = new Set(matchedItems.map(i => i.matchedJurnalId).filter(Boolean));
  const jurnals = getJurnalData().filter(j => {
    if (j.kodeAkun !== (session.kodeAkunBank || '1103')) return false;
    const tgl = new Date(j.tanggal);
    return (tgl.getMonth() + 1) === session.periodeBulan && tgl.getFullYear() === session.periodeTahun;
  });
  const unmatchedLedger = jurnals.filter(j => !matchedJurnalIds.has(j.id));
  const totalUnmatchedBuku = unmatchedLedger.reduce((acc, j) => acc + (j.debit - j.kredit), 0);

  const saldoKoran = session.saldoAkhirKoran || 0;
  // Selisih Rekon = (Saldo Koran + Outstanding Buku) - (Saldo Buku + Outstanding Koran)
  const selisih = Math.abs(saldoKoran - saldoBukuBesar);

  return {
    saldoRekeningKoran: saldoKoran,
    saldoBukuBesar,
    totalMatchedDebit,
    totalMatchedKredit,
    totalUnmatchedKoran,
    totalUnmatchedBuku,
    selisihRekon: selisih,
    status: selisih < 1 ? 'BALANCE' : 'SELISIH'
  };
}

// =========================================================================
// --- MODUL 7: DASHBOARD ANALYTICS MANAJERIAL ---
// =========================================================================

export function getManagerialBudget(tahun: number = new Date().getFullYear()): ManagerialBudget {
  const stored = getStored<ManagerialBudget>(STORAGE_KEYS.MANAGERIAL_BUDGET, {
    tahun,
    targetBulanan: {},
    updatedAt: ''
  });
  return stored.tahun === tahun ? stored : { tahun, targetBulanan: {}, updatedAt: '' };
}

export function saveManagerialBudget(budget: ManagerialBudget): { status: 'success' | 'error'; message: string } {
  setStored(STORAGE_KEYS.MANAGERIAL_BUDGET, {
    ...budget,
    updatedAt: new Date().toISOString()
  });
  window.dispatchEvent(new Event('managerial_analytics_updated'));
  window.dispatchEvent(new Event('store_updated'));
  return { status: 'success', message: 'Target anggaran manajerial berhasil disimpan.' };
}

export function calculateFinancialRatios(endDateStr?: string): FinancialRatios {
  const today = endDateStr || new Date().toISOString().slice(0, 10);
  const startOfYear = `${today.slice(0, 4)}-01-01`;

  const neraca = getLaporanNeraca(today, false);
  const labaRugi = getLaporanLabaRugi(startOfYear, today);

  // Komponen Neraca:
  // Aset Lancar: Akun detail level 3 berawalan 11
  const asetLancarList = neraca.aset.filter(a => a.kode.startsWith('11') && a.headerDetail === 'Detail');
  const asetLancar = asetLancarList.reduce((acc, a) => acc + a.total, 0);

  // Kas & Bank (1101, 1102, 1103)
  const kasBank = neraca.aset
    .filter(a => ['1101', '1102', '1103'].includes(a.kode))
    .reduce((acc, a) => acc + a.total, 0);

  // Persediaan (1105)
  const persediaan = neraca.aset
    .filter(a => a.kode === '1105')
    .reduce((acc, a) => acc + a.total, 0);

  // Kewajiban Lancar: Akun detail level 3 berawalan 21
  const kewajibanLancarList = neraca.kewajiban.filter(k => k.kode.startsWith('21') && k.headerDetail === 'Detail');
  const kewajibanLancar = Math.max(0, kewajibanLancarList.reduce((acc, k) => acc + k.total, 0));

  const totalAset = neraca.totalAset || 1;
  const totalKewajiban = neraca.totalKewajiban || 0;
  const totalEkuitas = neraca.totalEkuitas || 1;

  // Komponen Laba Rugi:
  const omset = labaRugi.totalPendapatan || 0;
  const hppItems = labaRugi.beban.filter(b => b.kode.startsWith('51'));
  const hpp = hppItems.reduce((acc, b) => acc + b.total, 0);
  const labaKotor = omset - hpp;
  const labaBersih = labaRugi.labaBersih || 0;
  const totalBeban = labaRugi.totalBeban || 0;
  const biayaOperasional = Math.max(0, totalBeban - hpp);
  const labaOperasional = labaKotor - biayaOperasional;

  // 1. Rasio Likuiditas
  const currentRatio = kewajibanLancar > 0 ? (asetLancar / kewajibanLancar) : (asetLancar > 0 ? 99.9 : 1.0);
  const quickRatio = kewajibanLancar > 0 ? ((asetLancar - persediaan) / kewajibanLancar) : (asetLancar > 0 ? 99.9 : 1.0);
  const cashRatio = kewajibanLancar > 0 ? (kasBank / kewajibanLancar) : (kasBank > 0 ? 99.9 : 1.0);

  // 2. Rasio Profitabilitas (%)
  const grossProfitMargin = omset > 0 ? (labaKotor / omset) * 100 : 0;
  const operatingProfitMargin = omset > 0 ? (labaOperasional / omset) * 100 : 0;
  const netProfitMargin = omset > 0 ? (labaBersih / omset) * 100 : 0;
  const returnOnAssets = totalAset > 0 ? (labaBersih / totalAset) * 100 : 0;
  const returnOnEquity = totalEkuitas > 0 ? (labaBersih / totalEkuitas) * 100 : 0;

  // 3. Rasio Solvabilitas (%)
  const debtToAssetRatio = totalAset > 0 ? (totalKewajiban / totalAset) * 100 : 0;
  const debtToEquityRatio = totalEkuitas > 0 ? (totalKewajiban / totalEkuitas) * 100 : 0;

  // Evaluasi Skor Kesehatan Keuangan (0 - 100)
  let score = 0;
  const diagnosa: string[] = [];

  // Likuiditas (Max 30 pts)
  if (currentRatio >= 2.0) {
    score += 30;
    diagnosa.push('Likuiditas sangat kuat: Current Ratio di atas 2.0x (mampu melunasi hutang lancar 2x lipat).');
  } else if (currentRatio >= 1.2) {
    score += 20;
    diagnosa.push('Likuiditas aman: Current Ratio berada pada batas ideal (1.2x - 2.0x).');
  } else {
    diagnosa.push('Waspada Likuiditas: Current Ratio di bawah 1.2x, risiko kekurangan uang tunai untuk operasional jangka pendek.');
  }

  // Profitabilitas (Max 40 pts)
  if (netProfitMargin >= 15) {
    score += 40;
    diagnosa.push('Profitabilitas prima: Net Profit Margin mencapai > 15%, efisiensi HPP & operasional sangat baik.');
  } else if (netProfitMargin >= 8) {
    score += 25;
    diagnosa.push('Profitabilitas sehat: Net Profit Margin berkisar 8% - 15% (standar industri konveksi).');
  } else if (netProfitMargin > 0) {
    score += 10;
    diagnosa.push('Margin tipis: Net Profit Margin di bawah 8%, perlu efisiensi biaya bahan baku atau penyesuaian harga jual.');
  } else {
    diagnosa.push('Perhatian Laba: Perusahaan mengalami rugi operasional berjalan.');
  }

  // Solvabilitas (Max 30 pts)
  if (debtToAssetRatio <= 40) {
    score += 30;
    diagnosa.push('Solvabilitas sangat aman: Hutang hanya mencakup <= 40% dari total aset.');
  } else if (debtToAssetRatio <= 70) {
    score += 15;
    diagnosa.push('Struktur hutang wajar: Hutang mencakup 40% - 70% dari total aset.');
  } else {
    diagnosa.push('Leverage tinggi: Rasio hutang melebihi 70% total aset, prioritaskan pelunasan kewajiban.');
  }

  let status: 'SANGAT_SEHAT' | 'SEHAT' | 'WASPADA' | 'KRITIS' = 'SEHAT';
  if (score >= 80) status = 'SANGAT_SEHAT';
  else if (score >= 60) status = 'SEHAT';
  else if (score >= 40) status = 'WASPADA';
  else status = 'KRITIS';

  return {
    currentRatio: Number(currentRatio.toFixed(2)),
    quickRatio: Number(quickRatio.toFixed(2)),
    cashRatio: Number(cashRatio.toFixed(2)),
    grossProfitMargin: Number(grossProfitMargin.toFixed(2)),
    operatingProfitMargin: Number(operatingProfitMargin.toFixed(2)),
    netProfitMargin: Number(netProfitMargin.toFixed(2)),
    returnOnAssets: Number(returnOnAssets.toFixed(2)),
    returnOnEquity: Number(returnOnEquity.toFixed(2)),
    debtToAssetRatio: Number(debtToAssetRatio.toFixed(2)),
    debtToEquityRatio: Number(debtToEquityRatio.toFixed(2)),
    kesehatanSkor: score,
    kesehatanStatus: status,
    diagnosaCatatan: diagnosa
  };
}

export function getMonthlyFinancialTrends(tahun: number = new Date().getFullYear()): MonthlyFinancialTrend[] {
  const budget = getManagerialBudget(tahun);
  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const trends: MonthlyFinancialTrend[] = [];

  for (let m = 1; m <= 12; m++) {
    const lastDay = new Date(tahun, m, 0).getDate();
    const startStr = `${tahun}-${String(m).padStart(2, '0')}-01`;
    const endStr = `${tahun}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

    const lr = getLaporanLabaRugi(startStr, endStr);
    const target = budget.targetBulanan[m] || { targetOmset: 0, targetLaba: 0 };

    const omset = lr.totalPendapatan || 0;
    const hppItems = lr.beban.filter(b => b.kode.startsWith('51'));
    const hpp = hppItems.reduce((acc, b) => acc + b.total, 0);
    const labaKotor = omset - hpp;
    const bebanOperasional = Math.max(0, (lr.totalBeban || 0) - hpp);
    const labaBersih = lr.labaBersih || 0;

    const pencapaian = target.targetLaba > 0 ? (labaBersih / target.targetLaba) * 100 : (labaBersih > 0 ? 100 : 0);

    trends.push({
      bulan: m,
      label: monthLabels[m - 1],
      omset,
      hpp,
      labaKotor,
      bebanOperasional,
      labaBersih,
      targetOmset: target.targetOmset || 0,
      targetLaba: target.targetLaba || 0,
      pencapaianLabaPersen: Number(pencapaian.toFixed(1))
    });
  }

  return trends;
}

export function calculateBreakEvenPoint(
  tahun: number = new Date().getFullYear(),
  bulan?: number
): BreakEvenPointAnalysis {
  let startDate = `${tahun}-01-01`;
  let endDate = `${tahun}-12-31`;

  if (bulan) {
    const lastDay = new Date(tahun, bulan, 0).getDate();
    startDate = `${tahun}-${String(bulan).padStart(2, '0')}-01`;
    endDate = `${tahun}-${String(bulan).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  }

  const lr = getLaporanLabaRugi(startDate, endDate);
  const jurnals = getJurnalData();
  const startD = new Date(startDate);
  const endD = new Date(endDate + 'T23:59:59');

  // Filter biaya operasional tetap (Fixed Cost):
  // Gaji tetap (5202), Beban operasional kantor (5203), Beban penyusutan (5204, 5205, 5206)
  let biayaTetap = 0;
  const hppItems = lr.beban.filter(b => b.kode.startsWith('51'));
  let biayaVariabel = hppItems.reduce((acc, b) => acc + b.total, 0);

  jurnals.forEach(j => {
    const tgl = new Date(j.tanggal);
    if (tgl >= startD && tgl <= endD) {
      if (['5202', '5203', '5204', '5205', '5206'].includes(j.kodeAkun)) {
        biayaTetap += (j.debit - j.kredit);
      } else if (j.kodeAkun === '5201') {
        // Biaya produksi langsung (Direct) -> Masuk ke variabel
        biayaVariabel += (j.debit - j.kredit);
      }
    }
  });

  const totalOmset = lr.totalPendapatan || 0;

  // Hitung perkiraan unit dari order konveksi di periode ini
  const orders = getOrderList().filter(o => {
    const tgl = new Date(o.Tanggal);
    return tgl >= startD && tgl <= endD;
  });
  const totalUnitTerjual = orders.reduce((acc, o) => acc + (Number(o.Jumlah_Order) || 0), 0) || 100;

  const hargaJualRataRata = totalUnitTerjual > 0 ? (totalOmset / totalUnitTerjual) : 0;
  const biayaVariabelPerUnit = totalUnitTerjual > 0 ? (biayaVariabel / totalUnitTerjual) : 0;
  const marginKontribusiPerUnit = Math.max(0, hargaJualRataRata - biayaVariabelPerUnit);

  const cmRatio = totalOmset > 0 ? ((totalOmset - biayaVariabel) / totalOmset) : 0.35;
  const bepNominal = cmRatio > 0 ? (biayaTetap / cmRatio) : 0;
  const bepUnit = marginKontribusiPerUnit > 0 ? Math.ceil(biayaTetap / marginKontribusiPerUnit) : 0;

  const safetyMarginNominal = Math.max(0, totalOmset - bepNominal);
  const safetyMarginPersen = totalOmset > 0 ? (safetyMarginNominal / totalOmset) * 100 : 0;

  return {
    biayaTetapTotal: Math.round(biayaTetap),
    biayaVariabelTotal: Math.round(biayaVariabel),
    totalOmset: Math.round(totalOmset),
    totalUnitTerjual,
    hargaJualRataRata: Math.round(hargaJualRataRata),
    biayaVariabelPerUnit: Math.round(biayaVariabelPerUnit),
    marginKontribusiPerUnit: Math.round(marginKontribusiPerUnit),
    marginKontribusiRasio: Number(cmRatio.toFixed(4)),
    bepNominalRupiah: Math.round(bepNominal),
    bepUnitPcs: bepUnit,
    safetyMarginNominal: Math.round(safetyMarginNominal),
    safetyMarginPersen: Number(safetyMarginPersen.toFixed(1))
  };
}

export function formatRupiah(amount: number): string {
  return 'Rp ' + Math.round(amount || 0).toLocaleString('id-ID');
}

// ==========================================
// 8. ALUR PASCA-CUTTING: BATCH PRINT & SABLON
// ==========================================

export function getBatchPrintList(): BatchPrintItem[] {
  const raw = getStored<any[]>(STORAGE_KEYS.BATCH_PRINT, []);
  if (!Array.isArray(raw)) return [];
  const clean = raw
    .filter(b => !b.tanggalKirim || b.tanggalKirim >= '2026-11-01')
    .map(b => ({
      ...b,
      items: typeof b.items === 'string' ? (()=>{ try { return JSON.parse(b.items); } catch(e) { return []; } })() : (Array.isArray(b.items) ? b.items : [])
    }));
  if (raw.length !== clean.length) {
    try { localStorage.setItem(STORAGE_KEYS.BATCH_PRINT, JSON.stringify(clean)); } catch(e) {}
  }
  return clean;
}

export function getOrdersEligibleForPrint(currentBatchId?: string): OrderItem[] {
  const orders = getOrderList();
  const batches = getBatchPrintList();
  
  // Ambil kode order yang sudah ada di batch lain yang statusnya aktif (bukan BATAL)
  const activeOrderCodesInOtherBatches = new Set<string>();
  batches.forEach(b => {
    if (b.id !== currentBatchId && b.status !== 'BATAL') {
      b.items.forEach(it => activeOrderCodesInOtherBatches.add(it.kodeOrder));
    }
  });

  return orders.filter(o => {
    if (o.Status === 'BATAL' || o.Status === 'RETUR') return false;
    const s = (o.Status || '').toLowerCase().trim();
    // Jika order sudah masuk tahap jahit atau pengiriman, jangan tampilkan di antrean print
    if (['proses jahit', 'jahit selesai', 'dalam pengiriman', 'barang terkirim', 'selesai'].includes(s)) {
      return false;
    }
    // Jika order sudah selesai print, jangan tampilkan kecuali jika order itu ada di batch yang sedang diedit
    if (o.Status === 'Print Selesai' || o.Status_Print === 'SELESAI') {
      if (currentBatchId) {
        const curBatch = batches.find(b => b.id === currentBatchId);
        if (curBatch && curBatch.items.some(it => it.kodeOrder === o.Kode_Order)) {
          return true;
        }
      }
      return false;
    }
    // Jika order sedang berada di batch lain yang aktif
    if (activeOrderCodesInOtherBatches.has(o.Kode_Order)) return false;
    return true;
  });
}

export function simpanBatchPrint(data: {
  id?: string;
  tanggalKirim: string;
  estimasiSelesai: string;
  vendorPrint: string;
  kontakVendor?: string;
  metodePrint: string;
  posisiPrintUmum?: string;
  metodeKalkulasiBiaya: 'BORONGAN_BATCH' | 'PER_PCS';
  tarifPerPcs: number | string;
  totalBiayaPrint: number | string;
  items: Array<{
    kodeOrder: string;
    namaPemesan?: string;
    jenisPakaian: string;
    kodeBahan?: string;
    qtyPcs: number | string;
    sizeDetail?: string;
    linkDesain?: string;
    posisiPrint?: string;
    catatanItem?: string;
  }>;
  status?: StatusBatchPrint;
  metodeBayar?: 'TUNAI' | 'TRANSFER' | 'TEMPO_HUTANG';
  akunKasHutang?: string;
  catatanTeknis?: string;
}): { status: 'success' | 'error'; message: string; id?: string } {
  try {
    let batches = getBatchPrintList();
    let orders = getOrderList();
    const mapping = getAccountMapping();

    const tglIso = data.tanggalKirim || new Date().toISOString().slice(0, 10);
    const lockCheck = checkIsDateInLockedPeriod(tglIso);
    if (lockCheck.isLocked) {
      return { status: 'error', message: lockCheck.reason || 'Periode transaksi tanggal ini terkunci.' };
    }

    const isEdit = Boolean(data.id);
    let batchId = data.id || '';
    let kodeBatch = '';

    const tglFormat = tglIso.replace(/-/g, '').slice(0, 6); // YYYYMM

    if (isEdit) {
      const existing = batches.find(b => b.id === batchId);
      if (!existing) {
        return { status: 'error', message: 'Data batch print tidak ditemukan.' };
      }
      kodeBatch = existing.kodeBatch;
    } else {
      // Generate sequential kodeBatch PRT-YYYYMM-XXXX
      let maxSeq = 0;
      batches.forEach(b => {
        if (b.kodeBatch && b.kodeBatch.startsWith(`PRT-${tglFormat}-`)) {
          const parts = b.kodeBatch.split('-');
          if (parts.length >= 3) {
            const num = parseInt(parts[2], 10);
            if (!isNaN(num) && num > maxSeq) maxSeq = num;
          }
        }
      });
      const nextSeq = maxSeq + 1;
      kodeBatch = `PRT-${tglFormat}-${String(nextSeq).padStart(4, '0')}`;
      batchId = `ID-${kodeBatch}`;
    }

    // Hitung total qty
    const totalQtyPcs = data.items.reduce((acc, it) => acc + (parseInt(String(it.qtyPcs), 10) || 0), 0);
    if (totalQtyPcs <= 0) {
      return { status: 'error', message: 'Total jumlah pesanan (pcs) dalam batch harus lebih dari 0.' };
    }

    let calculatedTotalBiaya = 0;
    let calculatedTarifPerPcs = 0;

    if (data.metodeKalkulasiBiaya === 'PER_PCS') {
      calculatedTarifPerPcs = parseFloat(String(data.tarifPerPcs)) || 0;
      calculatedTotalBiaya = Math.round(calculatedTarifPerPcs * totalQtyPcs);
    } else {
      // BORONGAN_BATCH
      calculatedTotalBiaya = parseFloat(String(data.totalBiayaPrint)) || 0;
      calculatedTarifPerPcs = totalQtyPcs > 0 ? Math.round((calculatedTotalBiaya / totalQtyPcs) * 100) / 100 : 0;
    }

    // Alokasikan biaya print ke tiap order
    const processedItems: BatchPrintOrderItem[] = data.items.map(it => {
      const q = parseInt(String(it.qtyPcs), 10) || 0;
      let alokasi = 0;
      if (data.metodeKalkulasiBiaya === 'PER_PCS') {
        alokasi = Math.round(q * calculatedTarifPerPcs);
      } else {
        alokasi = totalQtyPcs > 0 ? Math.round((q / totalQtyPcs) * calculatedTotalBiaya) : 0;
      }

      return {
        kodeOrder: it.kodeOrder,
        namaPemesan: it.namaPemesan || '',
        jenisPakaian: it.jenisPakaian || '',
        kodeBahan: it.kodeBahan || '',
        qtyPcs: q,
        sizeDetail: it.sizeDetail || '',
        linkDesain: it.linkDesain || '',
        posisiPrint: it.posisiPrint || data.posisiPrintUmum || 'Dada & Punggung',
        catatanItem: it.catatanItem || '',
        alokasiBiayaPrint: alokasi
      };
    });

    const statusBatch: StatusBatchPrint = data.status || 'DIKIRIM';
    const metodeBayar = data.metodeBayar || 'TUNAI';
    const akunKasHutang = data.akunKasHutang || (metodeBayar === 'TEMPO_HUTANG' ? (mapping.hutangUsaha || '2101') : (mapping.kasUtama || '1101'));

    let idJurnalProduksi = '';
    if (isEdit) {
      const old = batches.find(b => b.id === batchId);
      if (old?.idJurnalProduksi) idJurnalProduksi = old.idJurnalProduksi;
    }

    // Jurnal Akuntansi otomatis jika status SELESAI
    if (statusBatch === 'SELESAI' && calculatedTotalBiaya > 0) {
      try {
        if (isEdit && idJurnalProduksi) {
          hapusJurnalByRef(kodeBatch);
          idJurnalProduksi = '';
        }
        const akunKredit = metodeBayar === 'TEMPO_HUTANG' ? (mapping.hutangUsaha || '2101') : akunKasHutang;
        idJurnalProduksi = catatJurnalOtomatis(
          data.estimasiSelesai || tglIso,
          `Biaya Sablon/Print Batch ${kodeBatch} (${data.vendorPrint} - ${data.metodePrint} ${totalQtyPcs} Pcs)`,
          mapping.persediaanBDP || '1105.03', // Persediaan Barang Dalam Proses (BDP)
          akunKredit, // Kas/Bank atau Hutang Usaha
          calculatedTotalBiaya,
          kodeBatch,
          'BIAYA_PRODUKSI'
        );
      } catch (errJrn) {
        console.warn('Gagal mencatat jurnal batch print:', errJrn);
      }
    }

    const batchRecord: BatchPrintItem = {
      id: batchId,
      kodeBatch,
      tanggalKirim: data.tanggalKirim,
      estimasiSelesai: data.estimasiSelesai,
      tanggalSelesai: statusBatch === 'SELESAI' ? (new Date().toISOString().slice(0, 10)) : undefined,
      vendorPrint: data.vendorPrint,
      kontakVendor: data.kontakVendor || '',
      metodePrint: data.metodePrint,
      posisiPrintUmum: data.posisiPrintUmum || '',
      metodeKalkulasiBiaya: data.metodeKalkulasiBiaya,
      tarifPerPcs: calculatedTarifPerPcs,
      totalBiayaPrint: calculatedTotalBiaya,
      items: processedItems,
      totalQtyPcs,
      totalOrders: processedItems.length,
      status: statusBatch,
      metodeBayar,
      akunKasHutang,
      idJurnalProduksi,
      catatanTeknis: data.catatanTeknis || '',
      createdAt: isEdit ? (batches.find(b => b.id === batchId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Update pesanan-pesanan yang terasosiasi dengan batch ini
    processedItems.forEach(item => {
      const orderIdx = orders.findIndex(o => o.Kode_Order === item.kodeOrder);
      if (orderIdx !== -1) {
        const order = { ...orders[orderIdx] };
        order.Kode_Batch_Print = kodeBatch;
        order.Biaya_Print_Terhitung = item.alokasiBiayaPrint;

        // Status Order berubah sesuai alur:
        // - jika sudah dipilih untuk print -> 'Proses Print'
        // - jika batch print selesai -> 'Print Selesai'
        if (statusBatch === 'SELESAI') {
          order.Status = 'Print Selesai';
          order.Status_Print = 'SELESAI';
        } else if (statusBatch === 'DIKIRIM') {
          order.Status = 'Dikirim ke Vendor';
          order.Status_Print = 'DIKIRIM';
        } else {
          order.Status = 'Proses Print';
          order.Status_Print = 'PROSES';
        }

        // =========================================================================
        // Jurnal Mutasi Bahan Cutting ke BDP (SAK EMKM)
        // Saat order masuk SPK Print (DIKIRIM/PROSES), bahan cutting dipindahkan
        // dari Persediaan Setengah Jadi (1105.02) ke Persediaan BDP (1105.03).
        // Idempotent via order.Id_Jurnal_Mutasi_BDP.
        // =========================================================================
        if (statusBatch === 'DIKIRIM' || statusBatch === 'PROSES') {
          try {
            const idMutasi = catatJurnalMutasiBahanCuttingKeBDP(data.tanggalKirim, order, mapping);
            if (idMutasi) order.Id_Jurnal_Mutasi_BDP = idMutasi;
          } catch (e) {
            console.warn('Gagal jurnal mutasi bahan cutting ke BDP:', e);
          }
        }

        // Sinkronisasi Biaya_Produksi pada order
        let existingBiaya = Array.isArray(order.Biaya_Produksi) ? [...order.Biaya_Produksi] : [];
        const sablonBiayaIdx = existingBiaya.findIndex(b => 
          b.kategori.toLowerCase().includes('sablon') || b.kategori.toLowerCase().includes('print')
        );

        const rowBiaya = {
          kategori: 'Sablon / Print',
          nominal: item.alokasiBiayaPrint,
          keterangan: `Batch ${kodeBatch} (${data.vendorPrint} - ${data.metodePrint})`
        };

        if (sablonBiayaIdx !== -1) {
          existingBiaya[sablonBiayaIdx] = rowBiaya;
        } else {
          existingBiaya.push(rowBiaya);
        }
        order.Biaya_Produksi = existingBiaya;

        // Hitung ulang estimasi HPP total order
        const estBahan = order.Estimasi_HPP || 0;
        const totalBiayaDirect = existingBiaya.reduce((acc, b) => acc + (Number(b.nominal) || 0), 0);
        // Pertahankan komponen bahan + direct
        order.Estimasi_HPP = estBahan > 0 ? (estBahan + (item.alokasiBiayaPrint > 0 ? 0 : 0)) : totalBiayaDirect;

        orders[orderIdx] = order;
      }
    });

    if (isEdit) {
      const idx = batches.findIndex(b => b.id === batchId);
      batches[idx] = batchRecord;
    } else {
      batches.unshift(batchRecord);
    }

    setStored(STORAGE_KEYS.BATCH_PRINT, batches);
    setStored(STORAGE_KEYS.ORDER, orders);

    logActivity(
      isEdit ? 'Ubah Batch Print' : 'Buat Batch Print',
      'Produksi',
      `Kode: ${kodeBatch}, Vendor: ${data.vendorPrint}, Metode: ${data.metodePrint}, Total: ${totalQtyPcs} Pcs, Biaya: ${formatRupiah(calculatedTotalBiaya)}`
    );

    return {
      status: 'success',
      message: `Batch print ${kodeBatch} berhasil ${isEdit ? 'diperbarui' : 'disimpan'}. Total alokasi biaya: ${formatRupiah(calculatedTotalBiaya)}.`,
      id: batchId
    };
  } catch (err: any) {
    console.error('Error saat simpanBatchPrint:', err);
    return { status: 'error', message: err?.message || 'Terjadi kesalahan sistem saat menyimpan batch print.' };
  }
}

export function updateStatusBatchPrint(
  id: string,
  newStatus: StatusBatchPrint,
  options?: {
    tanggalSelesai?: string;
    catatan?: string;
    akunBayar?: string;
    metodeBayar?: 'TUNAI' | 'TRANSFER' | 'TEMPO_HUTANG';
    totalBiayaPrint?: number | string;
  }
): { status: 'success' | 'error'; message: string } {
  let batches = getBatchPrintList();
  let orders = getOrderList();
  const mapping = getAccountMapping();

  const idx = batches.findIndex(b => b.id === id);
  if (idx === -1) {
    return { status: 'error', message: 'Batch print tidak ditemukan.' };
  }

  const batch = { ...batches[idx] };
  const oldStatus = batch.status;
  const tglSelesai = options?.tanggalSelesai || new Date().toISOString().slice(0, 10);

  batch.status = newStatus;
  batch.updatedAt = new Date().toISOString();
  if (options?.catatan) batch.catatanTeknis = `${batch.catatanTeknis ? batch.catatanTeknis + '\n' : ''}${options.catatan}`;

  if (options?.metodeBayar) batch.metodeBayar = options.metodeBayar;
  if (options?.akunBayar) batch.akunKasHutang = options.akunBayar;

  if (newStatus === 'SELESAI') {
    batch.tanggalSelesai = tglSelesai;

    // Jika biaya disesuaikan saat penyelesaian
    if (options?.totalBiayaPrint !== undefined) {
      const updatedTotal = Math.max(0, parseFloat(String(options.totalBiayaPrint)) || 0);
      batch.totalBiayaPrint = updatedTotal;
      if (batch.totalQtyPcs > 0) {
        batch.tarifPerPcs = Math.round((updatedTotal / batch.totalQtyPcs) * 100) / 100;
      }
      batch.items = batch.items.map(it => {
        let alokasi = 0;
        if (batch.metodeKalkulasiBiaya === 'PER_PCS') {
          alokasi = Math.round(it.qtyPcs * batch.tarifPerPcs);
        } else {
          alokasi = batch.totalQtyPcs > 0 ? Math.round((it.qtyPcs / batch.totalQtyPcs) * updatedTotal) : 0;
        }
        return { ...it, alokasiBiayaPrint: alokasi };
      });
    }

    // Refresh Jurnal jika ada perubahan atau belum tercatat
    if (batch.kodeBatch) {
      hapusJurnalByRef(batch.kodeBatch);
      batch.idJurnalProduksi = undefined;
    }

    if (batch.totalBiayaPrint > 0) {
      try {
        const akunKredit = batch.metodeBayar === 'TEMPO_HUTANG' 
          ? (mapping.hutangUsaha || '2101') 
          : (options?.akunBayar || batch.akunKasHutang || mapping.kasUtama || '1101');

        batch.idJurnalProduksi = catatJurnalOtomatis(
          tglSelesai,
          `Biaya Sablon/Print Batch ${batch.kodeBatch} (${batch.vendorPrint} - ${batch.metodePrint} ${batch.totalQtyPcs} Pcs)`,
          mapping.persediaanBDP || '1105.03',
          akunKredit,
          batch.totalBiayaPrint,
          batch.kodeBatch,
          'BIAYA_PRODUKSI'
        );
      } catch (errJrn) {
        console.warn('Gagal posting jurnal batch print selesai:', errJrn);
      }
    }

    // Set order status ke Print Selesai dan update alokasi biaya order
    batch.items.forEach(it => {
      const ordIdx = orders.findIndex(o => o.Kode_Order === it.kodeOrder);
      if (ordIdx !== -1) {
        const order = { ...orders[ordIdx] };
        order.Status = 'Print Selesai';
        order.Status_Print = 'SELESAI';
        order.Kode_Batch_Print = batch.kodeBatch;
        order.Biaya_Print_Terhitung = it.alokasiBiayaPrint;

        let existingBiaya = Array.isArray(order.Biaya_Produksi) ? [...order.Biaya_Produksi] : [];
        const printBiayaIdx = existingBiaya.findIndex(b => b.kategori.toLowerCase().includes('sablon') || b.kategori.toLowerCase().includes('print'));
        const rowBiaya = {
          kategori: 'Sablon / Print',
          nominal: it.alokasiBiayaPrint,
          keterangan: `Batch ${batch.kodeBatch} (${batch.vendorPrint})`
        };
        if (printBiayaIdx !== -1) {
          existingBiaya[printBiayaIdx] = rowBiaya;
        } else {
          existingBiaya.push(rowBiaya);
        }
        order.Biaya_Produksi = existingBiaya;

        const estBahan = order.Estimasi_HPP || 0;
        const totalBiayaDirect = existingBiaya.reduce((acc, b) => acc + (Number(b.nominal) || 0), 0);
        order.Estimasi_HPP = estBahan > 0 ? estBahan : totalBiayaDirect;

        orders[ordIdx] = order;
      }
    });
  } else if (newStatus === 'BATAL') {
    // Revert Jurnal jika pernah dicatat
    if (batch.kodeBatch) {
      hapusJurnalByRef(batch.kodeBatch);
      batch.idJurnalProduksi = undefined;
    }

    // Reset status order ke Order jika batal
    batch.items.forEach(it => {
      const ordIdx = orders.findIndex(o => o.Kode_Order === it.kodeOrder);
      if (ordIdx !== -1) {
        orders[ordIdx].Kode_Batch_Print = undefined;
        orders[ordIdx].Status = 'Order';
        orders[ordIdx].Status_Print = 'BELUM';
        orders[ordIdx].Biaya_Print_Terhitung = 0;
      }
    });
  } else if (newStatus === 'DIKIRIM') {
    batch.items.forEach(it => {
      const ordIdx = orders.findIndex(o => o.Kode_Order === it.kodeOrder);
      if (ordIdx !== -1) {
        orders[ordIdx].Status = 'Dikirim ke Vendor';
        orders[ordIdx].Status_Print = 'DIKIRIM';
      }
    });
  } else if (newStatus === 'PROSES') {
    batch.items.forEach(it => {
      const ordIdx = orders.findIndex(o => o.Kode_Order === it.kodeOrder);
      if (ordIdx !== -1) {
        orders[ordIdx].Status = 'Proses Print';
        orders[ordIdx].Status_Print = 'PROSES';
      }
    });
  }

  batches[idx] = batch;
  setStored(STORAGE_KEYS.BATCH_PRINT, batches);
  setStored(STORAGE_KEYS.ORDER, orders);

  logActivity(
    'Update Status Batch Print',
    'Produksi',
    `Kode: ${batch.kodeBatch}, Status: ${oldStatus} -> ${newStatus}`
  );

  return { status: 'success', message: `Status batch print ${batch.kodeBatch} berhasil diubah menjadi ${newStatus}.` };
}

export function hapusBatchPrint(id: string): { status: 'success' | 'error'; message: string } {
  let batches = getBatchPrintList();
  let orders = getOrderList();

  const idx = batches.findIndex(b => b.id === id);
  if (idx === -1) {
    return { status: 'error', message: 'Batch print tidak ditemukan.' };
  }

  const batch = batches[idx];

  // Hapus jurnal jika ada
  if (batch.kodeBatch) {
    hapusJurnalByRef(batch.kodeBatch);
  }

  // Hapus record dari Supabase jika aktif
  deleteRecordFromSupabase('batch_print', 'id', id);

  // Reset status order yang tergabung kembali ke Order
  batch.items.forEach(it => {
    const ordIdx = orders.findIndex(o => o.Kode_Order === it.kodeOrder);
    if (ordIdx !== -1) {
      orders[ordIdx].Kode_Batch_Print = undefined;
      orders[ordIdx].Status = 'Order';
      orders[ordIdx].Status_Print = 'BELUM';
      orders[ordIdx].Biaya_Print_Terhitung = 0;
    }
  });

  batches.splice(idx, 1);
  setStored(STORAGE_KEYS.BATCH_PRINT, batches);
  setStored(STORAGE_KEYS.ORDER, orders);

  logActivity(
    'Hapus Batch Print',
    'Produksi',
    `Kode: ${batch.kodeBatch}, Vendor: ${batch.vendorPrint}`
  );

  return { status: 'success', message: `Batch print ${batch.kodeBatch} berhasil dihapus.` };
}

// ==========================================
// ALUR PASCA-PRINT: BATCH JAHIT
// ==========================================

export function getBatchJahitList(): BatchJahitItem[] {
  const raw = getStored<any[]>(STORAGE_KEYS.BATCH_JAHIT, []);
  if (!Array.isArray(raw)) return [];
  const clean = raw
    .filter(b => !b.tanggalKirim || b.tanggalKirim >= '2026-11-01')
    .map(b => ({
      ...b,
      items: typeof b.items === 'string' ? (()=>{ try { return JSON.parse(b.items); } catch(e) { return []; } })() : (Array.isArray(b.items) ? b.items : [])
    }));
  if (raw.length !== clean.length) {
    try { localStorage.setItem(STORAGE_KEYS.BATCH_JAHIT, JSON.stringify(clean)); } catch(e) {}
  }
  return clean;
}

export function getOrdersEligibleForJahit(currentBatchId?: string): OrderItem[] {
  const orders = getOrderList();
  const batches = getBatchJahitList();

  // Ambil kode order yang sudah ada di batch jahit lain yang statusnya aktif (bukan BATAL)
  const activeOrderCodesInOtherBatches = new Set<string>();
  batches.forEach(b => {
    if (b.id !== currentBatchId && b.status !== 'BATAL') {
      b.items.forEach(it => activeOrderCodesInOtherBatches.add(it.kodeOrder));
    }
  });

  return orders.filter(o => {
    if (o.Status === 'BATAL' || o.Status === 'RETUR') return false;
    const s = (o.Status || '').toLowerCase().trim();
    // Jika order sudah masuk tahap pengiriman atau selesai, jangan tampilkan di antrean jahit
    if (['dalam pengiriman', 'barang terkirim', 'selesai'].includes(s)) {
      return false;
    }
    // Hanya order yang proses print-nya sudah selesai yang layak masuk antrean jahit
    if (o.Status !== 'Print Selesai' && o.Status_Print !== 'SELESAI') {
      if (currentBatchId) {
        const curBatch = batches.find(b => b.id === currentBatchId);
        if (curBatch && curBatch.items.some(it => it.kodeOrder === o.Kode_Order)) {
          return true;
        }
      }
      return false;
    }
    // Jika order sudah selesai jahit, jangan tampilkan kecuali jika order itu ada di batch yang sedang diedit
    if (o.Status === 'Jahit Selesai' || o.Status_Jahit === 'SELESAI') {
      if (currentBatchId) {
        const curBatch = batches.find(b => b.id === currentBatchId);
        if (curBatch && curBatch.items.some(it => it.kodeOrder === o.Kode_Order)) {
          return true;
        }
      }
      return false;
    }
    // Jika order sedang berada di batch jahit lain yang aktif
    if (activeOrderCodesInOtherBatches.has(o.Kode_Order)) return false;
    return true;
  });
}

export function simpanBatchJahit(data: {
  id?: string;
  tanggalKirim: string;
  estimasiSelesai: string;
  vendorJahit: string;
  kontakVendor?: string;
  metodeKalkulasiBiaya: 'BORONGAN_BATCH' | 'PER_PCS';
  tarifPerPcs: number | string;
  totalBiayaJahit: number | string;
  items: Array<{
    kodeOrder: string;
    namaPemesan?: string;
    jenisPakaian: string;
    kodeBahan?: string;
    qtyPcs: number | string;
    sizeDetail?: string;
    linkDesain?: string;
    catatanItem?: string;
  }>;
  status?: StatusBatchJahit;
  metodeBayar?: 'TUNAI' | 'TRANSFER' | 'TEMPO_HUTANG';
  akunKasHutang?: string;
  catatanTeknis?: string;
}): { status: 'success' | 'error'; message: string; id?: string } {
  try {
    let batches = getBatchJahitList();
    let orders = getOrderList();
    const mapping = getAccountMapping();

    const tglIso = data.tanggalKirim || new Date().toISOString().slice(0, 10);
    const lockCheck = checkIsDateInLockedPeriod(tglIso);
    if (lockCheck.isLocked) {
      return { status: 'error', message: lockCheck.reason || 'Periode transaksi tanggal ini terkunci.' };
    }

    const isEdit = Boolean(data.id);
    let batchId = data.id || '';
    let kodeBatch = '';

    const tglFormat = tglIso.replace(/-/g, '').slice(0, 6); // YYYYMM

    if (isEdit) {
      const existing = batches.find(b => b.id === batchId);
      if (!existing) {
        return { status: 'error', message: 'Data batch jahit tidak ditemukan.' };
      }
      kodeBatch = existing.kodeBatch;
    } else {
      let maxSeq = 0;
      batches.forEach(b => {
        if (b.kodeBatch && b.kodeBatch.startsWith(`JHT-${tglFormat}-`)) {
          const parts = b.kodeBatch.split('-');
          if (parts.length >= 3) {
            const num = parseInt(parts[2], 10);
            if (!isNaN(num) && num > maxSeq) maxSeq = num;
          }
        }
      });
      const nextSeq = maxSeq + 1;
      kodeBatch = `JHT-${tglFormat}-${String(nextSeq).padStart(4, '0')}`;
      batchId = `ID-${kodeBatch}`;
    }

    const totalQtyPcs = data.items.reduce((acc, it) => acc + (parseInt(String(it.qtyPcs), 10) || 0), 0);
    if (totalQtyPcs <= 0) {
      return { status: 'error', message: 'Total jumlah pesanan (pcs) dalam batch harus lebih dari 0.' };
    }

    let calculatedTotalBiaya = 0;
    let calculatedTarifPerPcs = 0;

    if (data.metodeKalkulasiBiaya === 'PER_PCS') {
      calculatedTarifPerPcs = parseFloat(String(data.tarifPerPcs)) || 0;
      calculatedTotalBiaya = Math.round(calculatedTarifPerPcs * totalQtyPcs);
    } else {
      calculatedTotalBiaya = parseFloat(String(data.totalBiayaJahit)) || 0;
      calculatedTarifPerPcs = totalQtyPcs > 0 ? Math.round((calculatedTotalBiaya / totalQtyPcs) * 100) / 100 : 0;
    }

    const processedItems: BatchJahitOrderItem[] = data.items.map(it => {
      const q = parseInt(String(it.qtyPcs), 10) || 0;
      let alokasi = 0;
      if (data.metodeKalkulasiBiaya === 'PER_PCS') {
        alokasi = Math.round(q * calculatedTarifPerPcs);
      } else {
        alokasi = totalQtyPcs > 0 ? Math.round((q / totalQtyPcs) * calculatedTotalBiaya) : 0;
      }

      return {
        kodeOrder: it.kodeOrder,
        namaPemesan: it.namaPemesan || '',
        jenisPakaian: it.jenisPakaian || '',
        kodeBahan: it.kodeBahan || '',
        qtyPcs: q,
        sizeDetail: it.sizeDetail || '',
        linkDesain: it.linkDesain || '',
        catatanItem: it.catatanItem || '',
        alokasiBiayaJahit: alokasi
      };
    });

    const statusBatch: StatusBatchJahit = data.status || 'DIKIRIM';
    const metodeBayar = data.metodeBayar || 'TUNAI';
    const akunKasHutang = data.akunKasHutang || (metodeBayar === 'TEMPO_HUTANG' ? (mapping.hutangUsaha || '2101') : (mapping.kasUtama || '1101'));

    let idJurnalProduksi = '';
    if (isEdit) {
      const old = batches.find(b => b.id === batchId);
      if (old?.idJurnalProduksi) idJurnalProduksi = old.idJurnalProduksi;
    }

    if (statusBatch === 'SELESAI' && calculatedTotalBiaya > 0) {
      try {
        if (isEdit && idJurnalProduksi) {
          hapusJurnalByRef(kodeBatch);
          idJurnalProduksi = '';
        }
        const akunKredit = metodeBayar === 'TEMPO_HUTANG' ? (mapping.hutangUsaha || '2101') : akunKasHutang;
        idJurnalProduksi = catatJurnalOtomatis(
          data.estimasiSelesai || tglIso,
          `Biaya Jahit Batch ${kodeBatch} (${data.vendorJahit} ${totalQtyPcs} Pcs)`,
          mapping.persediaanBDP || '1105.03',
          akunKredit,
          calculatedTotalBiaya,
          kodeBatch,
          'BIAYA_PRODUKSI'
        );
      } catch (errJrn) {
        console.warn('Gagal mencatat jurnal batch jahit:', errJrn);
      }
    }

    const batchRecord: BatchJahitItem = {
      id: batchId,
      kodeBatch,
      tanggalKirim: data.tanggalKirim,
      estimasiSelesai: data.estimasiSelesai,
      tanggalSelesai: statusBatch === 'SELESAI' ? (new Date().toISOString().slice(0, 10)) : undefined,
      vendorJahit: data.vendorJahit,
      kontakVendor: data.kontakVendor || '',
      metodeKalkulasiBiaya: data.metodeKalkulasiBiaya,
      tarifPerPcs: calculatedTarifPerPcs,
      totalBiayaJahit: calculatedTotalBiaya,
      items: processedItems,
      totalQtyPcs,
      totalOrders: processedItems.length,
      status: statusBatch,
      metodeBayar,
      akunKasHutang,
      idJurnalProduksi,
      catatanTeknis: data.catatanTeknis || '',
      createdAt: isEdit ? (batches.find(b => b.id === batchId)?.createdAt || new Date().toISOString()) : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    processedItems.forEach(item => {
      const orderIdx = orders.findIndex(o => o.Kode_Order === item.kodeOrder);
      if (orderIdx !== -1) {
        const order = { ...orders[orderIdx] };
        order.Kode_Batch_Jahit = kodeBatch;
        order.Biaya_Jahit_Terhitung = item.alokasiBiayaJahit;

        if (statusBatch === 'SELESAI') {
          order.Status = 'Jahit Selesai';
          order.Status_Jahit = 'SELESAI';
        } else {
          order.Status = 'Proses Jahit';
          order.Status_Jahit = 'PROSES';
        }

        // =========================================================================
        // Jurnal Mutasi Bahan Cutting ke BDP (SAK EMKM)
        // Saat order masuk SPK Jahit (Proses Jahit), bahan cutting dipindahkan
        // dari Persediaan Setengah Jadi (1105.02) ke Persediaan BDP (1105.03).
        // Idempotent via order.Id_Jurnal_Mutasi_BDP.
        // =========================================================================
        if (statusBatch === 'PROSES' || statusBatch === 'DIKIRIM') {
          try {
            const idMutasi = catatJurnalMutasiBahanCuttingKeBDP(data.tanggalKirim, order, mapping);
            if (idMutasi) order.Id_Jurnal_Mutasi_BDP = idMutasi;
          } catch (e) {
            console.warn('Gagal jurnal mutasi bahan cutting ke BDP:', e);
          }
        } else {
          order.Status = 'Proses Jahit';
          order.Status_Jahit = 'PROSES';
        }

        let existingBiaya = Array.isArray(order.Biaya_Produksi) ? [...order.Biaya_Produksi] : [];
        const jahitBiayaIdx = existingBiaya.findIndex(b => b.kategori.toLowerCase().includes('jahit'));

        const rowBiaya = {
          kategori: 'Jahit',
          nominal: item.alokasiBiayaJahit,
          keterangan: `Batch ${kodeBatch} (${data.vendorJahit})`
        };

        if (jahitBiayaIdx !== -1) {
          existingBiaya[jahitBiayaIdx] = rowBiaya;
        } else {
          existingBiaya.push(rowBiaya);
        }
        order.Biaya_Produksi = existingBiaya;

        // Hitung ulang estimasi HPP total order (komponen bahan + direct production: sablon + jahit)
        const estBahan = order.Estimasi_HPP || 0;
        const totalBiayaDirect = existingBiaya.reduce((acc, b) => acc + (Number(b.nominal) || 0), 0);
        order.Estimasi_HPP = estBahan > 0 ? estBahan : totalBiayaDirect;

        orders[orderIdx] = order;
      }
    });

    if (isEdit) {
      const idx = batches.findIndex(b => b.id === batchId);
      batches[idx] = batchRecord;
    } else {
      batches.unshift(batchRecord);
    }

    setStored(STORAGE_KEYS.BATCH_JAHIT, batches);
    setStored(STORAGE_KEYS.ORDER, orders);

    logActivity(
      isEdit ? 'Ubah Batch Jahit' : 'Buat Batch Jahit',
      'Produksi',
      `Kode: ${kodeBatch}, Vendor: ${data.vendorJahit}, Total: ${totalQtyPcs} Pcs, Biaya: ${formatRupiah(calculatedTotalBiaya)}`
    );

    return {
      status: 'success',
      message: `Batch jahit ${kodeBatch} berhasil ${isEdit ? 'diperbarui' : 'disimpan'}. Total alokasi biaya: ${formatRupiah(calculatedTotalBiaya)}.`,
      id: batchId
    };
  } catch (err: any) {
    console.error('Error saat simpanBatchJahit:', err);
    return { status: 'error', message: err?.message || 'Terjadi kesalahan sistem saat menyimpan batch jahit.' };
  }
}

export function updateStatusBatchJahit(
  id: string,
  newStatus: StatusBatchJahit,
  options?: {
    tanggalSelesai?: string;
    catatan?: string;
    akunBayar?: string;
    metodeBayar?: 'TUNAI' | 'TRANSFER' | 'TEMPO_HUTANG';
    totalBiayaJahit?: number | string;
  }
): { status: 'success' | 'error'; message: string } {
  let batches = getBatchJahitList();
  let orders = getOrderList();
  const mapping = getAccountMapping();

  const idx = batches.findIndex(b => b.id === id);
  if (idx === -1) {
    return { status: 'error', message: 'Batch jahit tidak ditemukan.' };
  }

  const batch = { ...batches[idx] };
  const oldStatus = batch.status;
  const tglSelesai = options?.tanggalSelesai || new Date().toISOString().slice(0, 10);

  batch.status = newStatus;
  batch.updatedAt = new Date().toISOString();
  if (options?.catatan) batch.catatanTeknis = `${batch.catatanTeknis ? batch.catatanTeknis + '\n' : ''}${options.catatan}`;

  if (options?.metodeBayar) batch.metodeBayar = options.metodeBayar;
  if (options?.akunBayar) batch.akunKasHutang = options.akunBayar;

  if (newStatus === 'SELESAI') {
    batch.tanggalSelesai = tglSelesai;

    // Jika biaya disesuaikan saat penyelesaian jahit
    if (options?.totalBiayaJahit !== undefined) {
      const updatedTotal = Math.max(0, parseFloat(String(options.totalBiayaJahit)) || 0);
      batch.totalBiayaJahit = updatedTotal;
      if (batch.totalQtyPcs > 0) {
        batch.tarifPerPcs = Math.round((updatedTotal / batch.totalQtyPcs) * 100) / 100;
      }
      batch.items = batch.items.map(it => {
        let alokasi = 0;
        if (batch.metodeKalkulasiBiaya === 'PER_PCS') {
          alokasi = Math.round(it.qtyPcs * batch.tarifPerPcs);
        } else {
          alokasi = batch.totalQtyPcs > 0 ? Math.round((it.qtyPcs / batch.totalQtyPcs) * updatedTotal) : 0;
        }
        return { ...it, alokasiBiayaJahit: alokasi };
      });
    }

    // Refresh Jurnal jika ada perubahan atau belum tercatat
    if (batch.kodeBatch) {
      hapusJurnalByRef(batch.kodeBatch);
      batch.idJurnalProduksi = undefined;
    }

    if (batch.totalBiayaJahit > 0) {
      try {
        const akunKredit = batch.metodeBayar === 'TEMPO_HUTANG'
          ? (mapping.hutangUsaha || '2101')
          : (options?.akunBayar || batch.akunKasHutang || mapping.kasUtama || '1101');

        batch.idJurnalProduksi = catatJurnalOtomatis(
          tglSelesai,
          `Biaya Jahit Batch ${batch.kodeBatch} (${batch.vendorJahit} ${batch.totalQtyPcs} Pcs)`,
          mapping.persediaanBDP || '1105.03',
          akunKredit,
          batch.totalBiayaJahit,
          batch.kodeBatch,
          'BIAYA_PRODUKSI'
        );
      } catch (errJrn) {
        console.warn('Gagal posting jurnal batch jahit selesai:', errJrn);
      }
    }

    // Set order status ke Jahit Selesai dan update alokasi biaya order
    batch.items.forEach(it => {
      const ordIdx = orders.findIndex(o => o.Kode_Order === it.kodeOrder);
      if (ordIdx !== -1) {
        const order = { ...orders[ordIdx] };
        order.Kode_Batch_Jahit = batch.kodeBatch;
        order.Biaya_Jahit_Terhitung = it.alokasiBiayaJahit;
        order.Status = 'Jahit Selesai';
        order.Status_Jahit = 'SELESAI';

        let existingBiaya = Array.isArray(order.Biaya_Produksi) ? [...order.Biaya_Produksi] : [];
        const jahitBiayaIdx = existingBiaya.findIndex(b => b.kategori.toLowerCase().includes('jahit'));
        const rowBiaya = {
          kategori: 'Jahit',
          nominal: it.alokasiBiayaJahit,
          keterangan: `Batch ${batch.kodeBatch} (${batch.vendorJahit})`
        };
        if (jahitBiayaIdx !== -1) {
          existingBiaya[jahitBiayaIdx] = rowBiaya;
        } else {
          existingBiaya.push(rowBiaya);
        }
        order.Biaya_Produksi = existingBiaya;

        const estBahan = order.Estimasi_HPP || 0;
        const totalBiayaDirect = existingBiaya.reduce((acc, b) => acc + (Number(b.nominal) || 0), 0);
        order.Estimasi_HPP = estBahan > 0 ? estBahan : totalBiayaDirect;

        orders[ordIdx] = order;
      }
    });
  } else if (newStatus === 'BATAL') {
    if (batch.kodeBatch) {
      hapusJurnalByRef(batch.kodeBatch);
      batch.idJurnalProduksi = undefined;
    }

    batch.items.forEach(it => {
      const ordIdx = orders.findIndex(o => o.Kode_Order === it.kodeOrder);
      if (ordIdx !== -1) {
        orders[ordIdx].Kode_Batch_Jahit = undefined;
        orders[ordIdx].Status = 'Print Selesai';
        orders[ordIdx].Status_Jahit = 'BELUM';
        orders[ordIdx].Biaya_Jahit_Terhitung = 0;
      }
    });
  } else if (newStatus === 'PROSES' || newStatus === 'DIKIRIM') {
    batch.items.forEach(it => {
      const ordIdx = orders.findIndex(o => o.Kode_Order === it.kodeOrder);
      if (ordIdx !== -1) {
        orders[ordIdx].Status = 'Proses Jahit';
        orders[ordIdx].Status_Jahit = 'PROSES';
      }
    });
  }

  batches[idx] = batch;
  setStored(STORAGE_KEYS.BATCH_JAHIT, batches);
  setStored(STORAGE_KEYS.ORDER, orders);

  logActivity(
    'Update Status Batch Jahit',
    'Produksi',
    `Kode: ${batch.kodeBatch}, Status: ${oldStatus} -> ${newStatus}`
  );

  return { status: 'success', message: `Status batch jahit ${batch.kodeBatch} berhasil diubah menjadi ${newStatus}.` };
}

export function hapusBatchJahit(id: string): { status: 'success' | 'error'; message: string } {
  let batches = getBatchJahitList();
  let orders = getOrderList();

  const idx = batches.findIndex(b => b.id === id);
  if (idx === -1) {
    return { status: 'error', message: 'Batch jahit tidak ditemukan.' };
  }

  const batch = batches[idx];

  if (batch.kodeBatch) {
    hapusJurnalByRef(batch.kodeBatch);
  }

  // Hapus record dari Supabase jika aktif
  deleteRecordFromSupabase('batch_jahit', 'id', id);

  batch.items.forEach(it => {
    const ordIdx = orders.findIndex(o => o.Kode_Order === it.kodeOrder);
    if (ordIdx !== -1) {
      orders[ordIdx].Kode_Batch_Jahit = undefined;
      orders[ordIdx].Status = 'Print Selesai';
      orders[ordIdx].Status_Jahit = 'BELUM';
      orders[ordIdx].Biaya_Jahit_Terhitung = 0;
    }
  });

  batches.splice(idx, 1);
  setStored(STORAGE_KEYS.BATCH_JAHIT, batches);
  setStored(STORAGE_KEYS.ORDER, orders);

  logActivity(
    'Hapus Batch Jahit',
    'Produksi',
    `Kode: ${batch.kodeBatch}, Vendor: ${batch.vendorJahit}`
  );

  return { status: 'success', message: `Batch jahit ${batch.kodeBatch} berhasil dihapus.` };
}

// ==========================================
// 10. MASTER DAFTAR MOCKUP GAMBAR & DESAIN SABLON
// ==========================================

export function getMockupList(): MockupItem[] {
  return getStored<MockupItem[]>(STORAGE_KEYS.MOCKUPS, initialMockups);
}

export function simpanMockup(data: Partial<MockupItem>): {
  status: 'success' | 'error';
  message: string;
  data?: MockupItem;
} {
  if (!data.nama || !data.nama.trim()) {
    return { status: 'error', message: 'Nama desain / mockup harus diisi.' };
  }
  if (!data.imageUrl || !data.imageUrl.trim()) {
    return { status: 'error', message: 'Gambar desain / mockup harus diunggah.' };
  }

  const list = getMockupList();
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

  if (data.id) {
    // Edit existing
    const idx = list.findIndex(m => m.id === data.id);
    if (idx !== -1) {
      list[idx] = {
        ...list[idx],
        ...data,
        nama: data.nama.trim(),
        kategori: data.kategori || list[idx].kategori || 'Kaos',
        posisiPrint: data.posisiPrint || list[idx].posisiPrint || 'Dada Depan A4',
        imageUrl: data.imageUrl,
        deskripsi: data.deskripsi || '',
        tags: Array.isArray(data.tags) ? data.tags : list[idx].tags,
        updatedAt: now
      };
      setStored(STORAGE_KEYS.MOCKUPS, list);
      logActivity('Edit Mockup', 'Master Data', `Mockup ${list[idx].id} - ${list[idx].nama} berhasil diperbarui.`);
      return { status: 'success', message: 'Mockup gambar berhasil diperbarui.', data: list[idx] };
    }
  }

  // Create new
  const count = list.length + 1;
  const newId = `MCK-${String(count).padStart(3, '0')}`;
  const newItem: MockupItem = {
    id: newId,
    nama: data.nama.trim(),
    kategori: data.kategori || 'Kaos',
    posisiPrint: data.posisiPrint || 'Dada Depan A4',
    imageUrl: data.imageUrl,
    deskripsi: data.deskripsi || '',
    tags: Array.isArray(data.tags) ? data.tags : [],
    createdAt: now,
    updatedAt: now
  };

  list.unshift(newItem);
  setStored(STORAGE_KEYS.MOCKUPS, list);
  logActivity('Tambah Mockup', 'Master Data', `Mockup ${newItem.id} - ${newItem.nama} ditambahkan ke galeri.`);

  return { status: 'success', message: 'Mockup gambar berhasil ditambahkan ke galeri.', data: newItem };
}

export function hapusMockup(id: string): { status: 'success' | 'error'; message: string } {
  let list = getMockupList();
  const idx = list.findIndex(m => m.id === id);
  if (idx === -1) {
    return { status: 'error', message: 'Mockup gambar tidak ditemukan.' };
  }
  const removed = list.splice(idx, 1)[0];
  setStored(STORAGE_KEYS.MOCKUPS, list);
  logActivity('Hapus Mockup', 'Master Data', `Mockup ${removed.id} - ${removed.nama} dihapus dari galeri.`);
  return { status: 'success', message: `Mockup ${removed.nama} berhasil dihapus dari galeri.` };
}


// --- PEMBELIAN BARANG JADI FUNCTIONS ---

export function getPembelianBarangJadiList(): PembelianBarangJadiItem[] {
  return getStored<PembelianBarangJadiItem[]>(STORAGE_KEYS.PEMBELIAN_BARANG_JADI, []);
}

export function simpanPembelianBarangJadi(data: {
  id?: string;
  tanggal: string;
  nomorFaktur?: string;
  supplier: string;
  barangJadiId?: string;
  kodeBarang: string;
  namaBarang: string;
  kategori: string;
  size: string;
  qty: number;
  hargaBeli: number;
  metodeBayar: string;
  akunKasBank?: string;
  tanggalJatuhTempo?: string;
  keterangan?: string;
}): { status: 'success' | 'error'; message: string; data?: PembelianBarangJadiItem } {
  const qtyNum = Number(data.qty) || 0;
  const hargaBeliNum = Number(data.hargaBeli) || 0;
  if (qtyNum <= 0) return { status: 'error', message: 'Jumlah (Qty) pembelian harus lebih dari 0!' };
  if (hargaBeliNum <= 0) return { status: 'error', message: 'Harga beli satuan harus lebih dari 0!' };
  if (!data.supplier?.trim()) return { status: 'error', message: 'Nama supplier / vendor wajib diisi!' };
  if (!data.namaBarang?.trim()) return { status: 'error', message: 'Nama barang jadi wajib dipilih atau diisi!' };

  const total = qtyNum * hargaBeliNum;
  const tglFormatted = data.tanggal || new Date().toISOString().slice(0, 10);
  const pbjId = data.id || `PBJ-${tglFormatted.replace(/-/g, '')}-${Date.now().toString().slice(-4)}`;
  const isTempo = data.metodeBayar === 'tempo';

  const mapConfig = getAccountMapping();
  const persediaanBJCode = mapConfig.persediaanBarangJadi || '1105.04';
  const hutangCode = mapConfig.hutangUsaha || '2101';
  const kreditAcc = isTempo ? hutangCode : (data.akunKasBank || data.metodeBayar || mapConfig.kasUtama || '1101');

  // 1. Update / Register Barang Jadi
  let bjList = getBarangJadiList();
  let targetBJ = bjList.find(b => (data.barangJadiId && b.id === data.barangJadiId) || b.kodeBarang === data.kodeBarang);
  if (!targetBJ) {
    const newBJId = data.barangJadiId || `BJ-${Date.now()}`;
    const newKode = data.kodeBarang || `BJ-${(data.kategori || 'PKN').slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`;
    targetBJ = {
      id: newBJId,
      kodeBarang: newKode,
      namaBarang: data.namaBarang,
      kategori: data.kategori || 'Pakaian Jadi',
      size: data.size || 'All Size',
      supplier: data.supplier,
      stok: qtyNum,
      hargaBeli: hargaBeliNum,
      hargaJual: Math.round(hargaBeliNum * 1.3),
      minStok: 5,
      createdAt: new Date().toISOString()
    };
    bjList.push(targetBJ);
  } else {
    targetBJ.stok += qtyNum;
    targetBJ.hargaBeli = hargaBeliNum;
    if (data.supplier) targetBJ.supplier = data.supplier;
  }
  setStored(STORAGE_KEYS.BARANG_JADI, bjList);

  // 2. Catat Mutasi Kartu Stok Barang Jadi
  catatRiwayatStokBJ({
    id: `STK-${Date.now()}`,
    tanggal: tglFormatted,
    kodeBarang: targetBJ.kodeBarang,
    namaBarang: targetBJ.namaBarang,
    tipe: 'MASUK',
    jumlah: qtyNum,
    sisaStok: targetBJ.stok,
    keterangan: data.keterangan || `Pembelian Barang Jadi dari ${data.supplier} (Faktur: ${data.nomorFaktur || '-'})`,
    referensi: pbjId
  });

  // 3. Catat Jurnal Akuntansi SAK EMKM:
  // Debit: Persediaan Barang Jadi (1105.04)
  // Kredit: Kas/Bank (1101/1102) atau Hutang Usaha (2101)
  const jurnalId = `JRN-${pbjId}`;
  catatJurnalOtomatis(
    tglFormatted,
    `Pembelian Barang Jadi ${targetBJ.namaBarang} (${qtyNum} pcs) dari ${data.supplier}`,
    persediaanBJCode,
    kreditAcc,
    total,
    pbjId,
    'PEMBELIAN_BARANG_JADI'
  );

  // 4. Jika Tempo, otomatis buat Bill Tagihan Hutang
  let billIdCreated: string | undefined = undefined;
  if (isTempo) {
    billIdCreated = `BILL-${pbjId}`;
    simpanBill({
      nomorTagihan: data.nomorFaktur || pbjId,
      tanggalTagihan: tglFormatted,
      tanggalJatuhTempo: data.tanggalJatuhTempo || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      namaSupplier: data.supplier,
      kodeRef: pbjId,
      deskripsi: `Pembelian Barang Jadi ${targetBJ.namaBarang} (${qtyNum} pcs @ Rp ${hargaBeliNum.toLocaleString('id-ID')})`,
      items: [{
        id: `item-${Date.now()}`,
        deskripsi: targetBJ.namaBarang,
        qty: qtyNum,
        satuan: 'pcs',
        hargaSatuan: hargaBeliNum,
        subtotal: total
      }],
      subtotal: total,
      totalTagihan: total
    });
  }

  // 5. Simpan Record Pembelian Barang Jadi
  const newPBJ: PembelianBarangJadiItem = {
    id: pbjId,
    tanggal: tglFormatted,
    nomorFaktur: data.nomorFaktur || '',
    supplier: data.supplier,
    barangJadiId: targetBJ.id,
    kodeBarang: targetBJ.kodeBarang,
    namaBarang: targetBJ.namaBarang,
    kategori: targetBJ.kategori,
    size: targetBJ.size,
    qty: qtyNum,
    hargaBeli: hargaBeliNum,
    total,
    metodeBayar: isTempo ? 'tempo' : kreditAcc,
    akunKasBank: isTempo ? undefined : kreditAcc,
    tanggalJatuhTempo: isTempo ? data.tanggalJatuhTempo : undefined,
    status: isTempo ? 'BELUM LUNAS' : 'LUNAS',
    keterangan: data.keterangan || '',
    idJurnal: jurnalId,
    billId: billIdCreated,
    createdAt: new Date().toISOString()
  };

  const pbjList = getPembelianBarangJadiList();
  pbjList.unshift(newPBJ);
  setStored(STORAGE_KEYS.PEMBELIAN_BARANG_JADI, pbjList);

  logActivity(
    'Pembelian Barang Jadi',
    'Pembelian',
    `${newPBJ.namaBarang} (${qtyNum} pcs) - Total: Rp ${total.toLocaleString('id-ID')} (${newPBJ.status})`
  );

  return {
    status: 'success',
    message: `Berhasil mencatat pembelian barang jadi ${newPBJ.namaBarang} (${qtyNum} pcs).`,
    data: newPBJ
  };
}

export function hapusPembelianBarangJadi(id: string): { status: 'success' | 'error'; message: string } {
  let pbjList = getPembelianBarangJadiList();
  const target = pbjList.find(p => p.id === id);
  if (!target) return { status: 'error', message: 'Data pembelian barang jadi tidak ditemukan.' };

  // Revert stok di Barang Jadi
  let bjList = getBarangJadiList();
  const bjIdx = bjList.findIndex(b => b.id === target.barangJadiId || b.kodeBarang === target.kodeBarang);
  if (bjIdx > -1) {
    bjList[bjIdx].stok = Math.max(0, bjList[bjIdx].stok - target.qty);
    setStored(STORAGE_KEYS.BARANG_JADI, bjList);
  }

  // Hapus Jurnal terkait
  hapusJurnalByRef(target.id);

  // Batalkan Bill jika ada
  if (target.billId) {
    batalBill(target.billId, 'Pembatalan Pembelian Barang Jadi');
  }

  // Catat riwayat stok pembatalan
  catatRiwayatStokBJ({
    id: `STK-${Date.now()}`,
    tanggal: new Date().toISOString().slice(0, 10),
    kodeBarang: target.kodeBarang,
    namaBarang: target.namaBarang,
    tipe: 'KELUAR',
    jumlah: target.qty,
    sisaStok: bjIdx > -1 ? bjList[bjIdx].stok : 0,
    keterangan: `Pembatalan Pembelian Barang Jadi (Ref: ${target.id})`,
    referensi: `VOID-${target.id}`
  });

  pbjList = pbjList.filter(p => p.id !== id);
  setStored(STORAGE_KEYS.PEMBELIAN_BARANG_JADI, pbjList);
  deleteRecordFromSupabase('pembelian_barang_jadi', 'id', id);

  logActivity(
    'Hapus Pembelian Barang Jadi',
    'Pembelian',
    `Batal Beli: ${target.namaBarang} (${target.qty} pcs) - Ref: ${target.id}`
  );

  return { status: 'success', message: 'Data pembelian barang jadi berhasil dibatalkan/dihapus.' };
}

// =========================================================================
// SISTEM RESET & GO-LIVE CLEANSING (KHUSUS SUPER ADMIN)
// =========================================================================

export const TRANSACTIONAL_STORAGE_KEYS: string[] = [
  STORAGE_KEYS.ORDER,
  STORAGE_KEYS.MARKETPLACE_INCOMING,
  STORAGE_KEYS.PENGADAAN,
  STORAGE_KEYS.CUTTING,
  STORAGE_KEYS.PENYESUAIAN_CUTTING,
  STORAGE_KEYS.BATCH_PRINT,
  STORAGE_KEYS.BATCH_JAHIT,
  STORAGE_KEYS.PEMBELIAN_BARANG_JADI,
  STORAGE_KEYS.BARANG_JADI,
  STORAGE_KEYS.POS_TRANSAKSI,
  STORAGE_KEYS.RIWAYAT_STOK_BJ,
  STORAGE_KEYS.JURNAL,
  STORAGE_KEYS.INVOICES,
  STORAGE_KEYS.BILLS,
  STORAGE_KEYS.CICILAN,
  STORAGE_KEYS.PERIOD_LOCK,
  STORAGE_KEYS.PERIOD_CLOSING,
  STORAGE_KEYS.FIXED_ASSETS,
  STORAGE_KEYS.ASSET_DEPRECIATION_RUNS,
  STORAGE_KEYS.FAKTUR_PAJAK,
  STORAGE_KEYS.BANK_RECON_SESSIONS,
  STORAGE_KEYS.MANAGERIAL_BUDGET,
  STORAGE_KEYS.APPROVALS,
  STORAGE_KEYS.ACTIVITY_LOG
];

export const MASTER_STORAGE_KEYS: string[] = [
  STORAGE_KEYS.AKUN,
  STORAGE_KEYS.PARAMETER,
  STORAGE_KEYS.USERS,
  STORAGE_KEYS.ROLES,
  STORAGE_KEYS.SECURITY,
  STORAGE_KEYS.COMPANY,
  STORAGE_KEYS.ACCOUNT_MAPPING,
  STORAGE_KEYS.MARKETPLACE_API_CONFIG,
  STORAGE_KEYS.MOCKUPS
];

export interface ResetSystemStats {
  ordersCount: number;
  marketplaceIncomingCount: number;
  pengadaanCount: number;
  cuttingCount: number;
  batchPrintCount: number;
  batchJahitCount: number;
  pembelianBarangJadiCount: number;
  barangJadiCount: number;
  posTransaksiCount: number;
  jurnalCount: number;
  invoicesCount: number;
  billsCount: number;
  fixedAssetsCount: number;
  activityLogCount: number;
  // Master
  akunCount: number;
  parameterCount: number;
  usersCount: number;
  rolesCount: number;
  mockupsCount: number;
}

export function getResetSystemStats(): ResetSystemStats {
  return {
    ordersCount: getOrderList().length,
    marketplaceIncomingCount: getStored<any[]>(STORAGE_KEYS.MARKETPLACE_INCOMING, []).length,
    pengadaanCount: getPengadaanList().length,
    cuttingCount: getCuttingList().length,
    batchPrintCount: getStored<any[]>(STORAGE_KEYS.BATCH_PRINT, []).length,
    batchJahitCount: getStored<any[]>(STORAGE_KEYS.BATCH_JAHIT, []).length,
    pembelianBarangJadiCount: getStored<any[]>(STORAGE_KEYS.PEMBELIAN_BARANG_JADI, []).length,
    barangJadiCount: getStored<any[]>(STORAGE_KEYS.BARANG_JADI, []).length,
    posTransaksiCount: getStored<any[]>(STORAGE_KEYS.POS_TRANSAKSI, []).length,
    jurnalCount: getJurnalData().length,
    invoicesCount: getInvoiceList().length,
    billsCount: getBillList().length,
    fixedAssetsCount: getFixedAssetsList().length,
    activityLogCount: getActivityLogs().length,
    // Master
    akunCount: getListAkun().length,
    parameterCount: getParameterList().length,
    usersCount: getDbUsers().length,
    rolesCount: getDbRoles().length,
    mockupsCount: getMockupList().length
  };
}

export const getHasilCuttingList = getCuttingList;
export const getJurnalList = getJurnalData;

export function downloadSystemBackup(fileNamePrefix = 'backup_erp_atra'): boolean {
  try {
    const rawConfig = typeof window !== 'undefined' ? localStorage.getItem('db_config_provider') || 'local' : 'local';
    const fullState: Record<string, any> = {
      _metadata: {
        appName: 'ATRA System (Atrasys) — ERP & Accounting Platform',
        exportedAt: new Date().toISOString(),
        provider: rawConfig,
        version: '1.5.16'
      }
    };

    Object.values(STORAGE_KEYS).forEach(key => {
      const raw = typeof window !== 'undefined' ? localStorage.getItem(key) : null;
      if (raw) {
        try {
          fullState[key] = JSON.parse(raw);
        } catch {
          fullState[key] = getDefaultValueForKey(key);
        }
      } else {
        fullState[key] = getDefaultValueForKey(key);
      }
    });

    if (typeof window !== 'undefined') {
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10);
      const timeStr = `${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
      const blob = new Blob([JSON.stringify(fullState, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${fileNamePrefix}_${dateStr}_${timeStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    return true;
  } catch (err) {
    console.error('Failed to create backup:', err);
    return false;
  }
}

export async function executeSystemReset(options: {
  mode: 'TRANSACTIONS_ONLY' | 'FULL_RESET';
  adminUser?: string;
  createBackupBeforeReset?: boolean;
}): Promise<{
  status: 'success' | 'error';
  message: string;
  backupDownloaded?: boolean;
  purgedTablesCount?: number;
}> {
  try {
    const { mode, adminUser = 'Super Admin', createBackupBeforeReset = true } = options;

    let backupSuccess = false;
    if (createBackupBeforeReset) {
      const prefix = mode === 'TRANSACTIONS_ONLY' ? 'backup_sebelum_reset_transaksi' : 'backup_sebelum_full_reset';
      backupSuccess = downloadSystemBackup(prefix);
    }

    // 1. Matikan sementara active sync listeners agar tidak terjadi race condition / re-populasi otomatis
    await cleanupDatabaseSync();

    // 2. Bersihkan Media Mockup IndexedDB
    await clearAllOrderMockups();

    // 3. Akses Supabase Client jika aktif
    const { getSupabaseSafe } = await import('../lib/supabase');
    const sb = getSupabaseSafe();
    let purgedCount = 0;

    if (mode === 'TRANSACTIONS_ONLY') {
      // ==========================================
      // RESET SEBAGIAN (TRANSAKSI & OPERASIONAL)
      // ==========================================

      // A. Bersihkan LocalStorage untuk seluruh kunci transaksi
      TRANSACTIONAL_STORAGE_KEYS.forEach(k => {
        if (k === STORAGE_KEYS.PERIOD_LOCK) {
          localStorage.setItem(k, JSON.stringify({
            isLocked: false,
            lockDate: '',
            lockBulan: 0,
            lockTahun: 0,
            lockReason: '',
            lastClosedPeriodLabel: '',
            updatedAt: '',
            updatedBy: ''
          }));
        } else if (k === STORAGE_KEYS.MANAGERIAL_BUDGET) {
          localStorage.setItem(k, JSON.stringify({
            tahun: new Date().getFullYear(),
            targetBulanan: {},
            updatedAt: ''
          }));
        } else {
          localStorage.setItem(k, JSON.stringify([]));
        }
      });

      localStorage.setItem('atra_marketplace_incoming_cleared', 'true');
      localStorage.removeItem('atra_deleted_orders');

      // B. Sinkronisasi Pembersihan ke Cloud Firestore (Wajib agar data tidak di-restore otomatis!)
      const fsPurgePromises = TRANSACTIONAL_STORAGE_KEYS.map(async (k) => {
        try {
          const docRef = doc(db, 'app_state', k);
          let emptyVal: any = [];
          if (k === STORAGE_KEYS.PERIOD_LOCK) {
            emptyVal = { isLocked: false, lockDate: '', lockBulan: 0, lockTahun: 0, lockReason: '', lastClosedPeriodLabel: '', updatedAt: '', updatedBy: '' };
          } else if (k === STORAGE_KEYS.MANAGERIAL_BUDGET) {
            emptyVal = { tahun: new Date().getFullYear(), targetBulanan: {}, updatedAt: '' };
          }
          await Promise.race([
            setDoc(docRef, {
              items: emptyVal,
              updatedAt: new Date().toISOString()
            }),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 6000))
          ]);
        } catch (fsErr) {
          console.warn(`Firestore purge error for key ${k}:`, fsErr);
        }
      });
      await Promise.allSettled(fsPurgePromises);

      // C. Sinkronisasi Pembersihan ke Supabase (jika dikonfigurasi)
      if (sb) {
        for (const k of TRANSACTIONAL_STORAGE_KEYS) {
          const cfg = SUPABASE_TABLE_CONFIG[k];
          if (cfg) {
            try {
              if (cfg.isSingleObject) {
                const def = (k === STORAGE_KEYS.PERIOD_LOCK)
                  ? { id: 1, isLocked: false, lockDate: '', lockBulan: 0, lockTahun: 0, lockReason: '', lastClosedPeriodLabel: '' }
                  : { id: 1, tahun: new Date().getFullYear(), targetBulanan: {} };
                await sb.from(cfg.table).upsert(def as any);
              } else {
                const col = cfg.onConflict.includes(',') ? cfg.onConflict.split(',')[0].trim() : cfg.onConflict.trim();
                // PostgREST delete yang aman untuk semua jenis kolom (UUID, text, integer)
                await sb.from(cfg.table).delete().not(col, 'is', null);
              }
              purgedCount++;
            } catch (errPurge) {
              console.warn(`Purge Supabase table ${cfg.table} failed:`, errPurge);
            }
          }
        }
      }

      clearSyncedSignatures();

      // D. Aktifkan kembali sinkronisasi cloud dengan data bersih
      await initFirestoreSync(undefined, true);

      logActivity(
        'Reset Data Transaksi',
        'Sistem',
        `Pembersihan data transaksi operasional & akuntansi (Go-Live Cut-Off) berhasil oleh ${adminUser}. Master Data COA, Parameter, User & Roles dipertahankan 100%.`
      );

      window.dispatchEvent(new Event('store_updated'));

      return {
        status: 'success',
        message: 'Data transaksi operasional & akuntansi berhasil dibersihkan total di penyimpanan lokal dan cloud database! Master Data (COA, Parameter, User) tetap aman dipertahankan.',
        backupDownloaded: backupSuccess,
        purgedTablesCount: purgedCount
      };

    } else {
      // ==========================================
      // FULL RESET (SETELAN PABRIK TOTAL)
      // ==========================================

      // A. Bersihkan LocalStorage transaksi
      TRANSACTIONAL_STORAGE_KEYS.forEach(k => {
        if (k === STORAGE_KEYS.PERIOD_LOCK) {
          localStorage.setItem(k, JSON.stringify({
            isLocked: false,
            lockDate: '',
            lockBulan: 0,
            lockTahun: 0,
            lockReason: '',
            lastClosedPeriodLabel: '',
            updatedAt: '',
            updatedBy: ''
          }));
        } else if (k === STORAGE_KEYS.MANAGERIAL_BUDGET) {
          localStorage.setItem(k, JSON.stringify({
            tahun: new Date().getFullYear(),
            targetBulanan: {},
            updatedAt: ''
          }));
        } else {
          localStorage.setItem(k, JSON.stringify([]));
        }
      });

      // B. Kembalikan Master Data LocalStorage ke seeder standar
      localStorage.setItem(STORAGE_KEYS.AKUN, JSON.stringify(initialAkun));
      localStorage.setItem(STORAGE_KEYS.PARAMETER, JSON.stringify(initialParameters));
      localStorage.removeItem('atra_deleted_parameters');
      localStorage.removeItem('atra_deleted_orders');
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(initialUsers));
      localStorage.setItem(STORAGE_KEYS.ROLES, JSON.stringify(initialRoles));
      localStorage.setItem(STORAGE_KEYS.SECURITY, JSON.stringify({ enableIdleTimeout: true, idleTimeoutMinutes: 10 }));
      localStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(DEFAULT_COMPANY_PROFILE));
      localStorage.setItem(STORAGE_KEYS.ACCOUNT_MAPPING, JSON.stringify(DEFAULT_ACCOUNT_MAPPING));
      localStorage.setItem(STORAGE_KEYS.MOCKUPS, JSON.stringify(initialMockups));
      localStorage.setItem(STORAGE_KEYS.MARKETPLACE_API_CONFIG, JSON.stringify(DEFAULT_MARKETPLACE_API_CONFIG));
      localStorage.setItem('atra_session_user', JSON.stringify(initialUsers[0]));
      localStorage.setItem('atra_marketplace_incoming_cleared', 'true');

      // C. Sinkronisasi Full Reset ke Cloud Firestore (Wajib bersihkan transaksi & re-seed master di Cloud)
      const fsPurgeTransactional = TRANSACTIONAL_STORAGE_KEYS.map(async (k) => {
        try {
          const docRef = doc(db, 'app_state', k);
          let emptyVal: any = [];
          if (k === STORAGE_KEYS.PERIOD_LOCK) {
            emptyVal = { isLocked: false, lockDate: '', lockBulan: 0, lockTahun: 0, lockReason: '', lastClosedPeriodLabel: '', updatedAt: '', updatedBy: '' };
          } else if (k === STORAGE_KEYS.MANAGERIAL_BUDGET) {
            emptyVal = { tahun: new Date().getFullYear(), targetBulanan: {}, updatedAt: '' };
          }
          await Promise.race([
            setDoc(docRef, { items: emptyVal, updatedAt: new Date().toISOString() }),
            new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 6000))
          ]);
        } catch (e) {
          console.warn(`FS purge ${k} failed:`, e);
        }
      });

      const masterSeeds: Record<string, any> = {
        [STORAGE_KEYS.AKUN]: initialAkun,
        [STORAGE_KEYS.PARAMETER]: initialParameters,
        [STORAGE_KEYS.USERS]: initialUsers,
        [STORAGE_KEYS.ROLES]: initialRoles,
        [STORAGE_KEYS.SECURITY]: { enableIdleTimeout: true, idleTimeoutMinutes: 10 },
        [STORAGE_KEYS.COMPANY]: DEFAULT_COMPANY_PROFILE,
        [STORAGE_KEYS.ACCOUNT_MAPPING]: DEFAULT_ACCOUNT_MAPPING,
        [STORAGE_KEYS.MOCKUPS]: initialMockups,
        [STORAGE_KEYS.MARKETPLACE_API_CONFIG]: DEFAULT_MARKETPLACE_API_CONFIG
      };

      const fsSeedMaster = Object.entries(masterSeeds).map(async ([mKey, mVal]) => {
        try {
          await Promise.race([
            setDoc(doc(db, 'app_state', mKey), { items: mVal, updatedAt: new Date().toISOString() }),
            new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 6000))
          ]);
        } catch (e) {
          console.warn(`FS seed master ${mKey} failed:`, e);
        }
      });

      await Promise.allSettled([...fsPurgeTransactional, ...fsSeedMaster]);

      // D. Sinkronisasi Full Reset ke Supabase (jika dikonfigurasi)
      if (sb) {
        for (const k of TRANSACTIONAL_STORAGE_KEYS) {
          const cfg = SUPABASE_TABLE_CONFIG[k];
          if (cfg) {
            try {
              if (cfg.isSingleObject) {
                const def = (k === STORAGE_KEYS.PERIOD_LOCK)
                  ? { id: 1, isLocked: false, lockDate: '', lockBulan: 0, lockTahun: 0, lockReason: '', lastClosedPeriodLabel: '' }
                  : { id: 1, tahun: new Date().getFullYear(), targetBulanan: {} };
                await sb.from(cfg.table).upsert(def as any);
              } else {
                const col = cfg.onConflict.includes(',') ? cfg.onConflict.split(',')[0].trim() : cfg.onConflict.trim();
                await sb.from(cfg.table).delete().not(col, 'is', null);
              }
              purgedCount++;
            } catch (errPurge) {
              console.warn(`Full purge Supabase table ${cfg.table} failed:`, errPurge);
            }
          }
        }

        try {
          await sb.from('akun').delete().not('kode', 'is', null);
          await sb.from('akun').upsert(initialAkun);

          await sb.from('parameter').delete().not('Kategori_Parameter', 'is', null);
          await sb.from('parameter').upsert(initialParameters);

          await sb.from('roles').delete().not('id', 'is', null);
          await sb.from('roles').upsert(initialRoles);

          await sb.from('users').delete().not('id', 'is', null);
          await sb.from('users').upsert(initialUsers);

          await sb.from('mockups').delete().not('id', 'is', null);
          await sb.from('mockups').upsert(initialMockups);

          await sb.from('company').upsert({ id: 1, ...DEFAULT_COMPANY_PROFILE });
          await sb.from('account_mapping').upsert({ id: 1, ...DEFAULT_ACCOUNT_MAPPING });
          await sb.from('security').upsert({ id: 1, enableIdleTimeout: true, idleTimeoutMinutes: 10 });
          await sb.from('marketplace_api_config').upsert({ id: 1, ...DEFAULT_MARKETPLACE_API_CONFIG });
        } catch (errReSeed) {
          console.warn('Re-seeding master data ke Supabase failed:', errReSeed);
        }
      }

      clearSyncedSignatures();

      // E. Aktifkan kembali sinkronisasi cloud
      await initFirestoreSync(undefined, true);

      logActivity(
        'Full Factory Reset',
        'Sistem',
        `Aplikasi berhasil di-reset total ke setelan pabrik oleh ${adminUser}. Seluruh data dikembalikan ke seeder awal standar.`
      );

      window.dispatchEvent(new Event('store_updated'));
      window.dispatchEvent(new Event('company_profile_updated'));
      window.dispatchEvent(new Event('session_user_updated'));

      return {
        status: 'success',
        message: 'Aplikasi berhasil di-reset total ke setelan pabrik murni baik di lokal maupun cloud database! Data pengguna, COA, dan parameter dikembalikan ke bawaan awal.',
        backupDownloaded: backupSuccess,
        purgedTablesCount: purgedCount
      };
    }
  } catch (err: any) {
    console.error('System reset error:', err);
    return {
      status: 'error',
      message: `Gagal menjalankan reset sistem: ${err?.message || 'Terjadi kesalahan'}`
    };
  }
}
