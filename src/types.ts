export interface User {
  id?: string;
  name: string;
  username?: string;
  roleName: string;
  access: string;
}

export interface DbRole {
  id: string;
  roleName: string;
  description: string;
  permissions: string[];
}

export interface DbUser {
  id: string;
  username: string;
  password: string;
  name: string;
  email: string;
  roleId: string;
  roleName: string;
  status: 'APPROVED' | 'PENDING' | 'REJECTED';
  createdAt: string;
}

export interface StokReportRow {
  tanggal: string;
  kodeBahan: string;
  jenisBahan: string;
  saldoAwalPcs: number;
  saldoAwalNominal: number;
  pemakaianPcs: number;
  pemakaianNominal: number;
  sisaPcs: number;
  sisaNominal: number;
}

export interface PengadaanReportRow {
  tanggal: string;
  kodeBahan: string;
  jenisBahan: string;
  nominalPembelian: number;
  jumlahBeratBahanKg: number;
  hasilCuttingPcs: number;
  hasilCuttingKg: number;
  sisaBahanBuanganKg: number;
  selisihBeratKg: number;
}

export interface ParameterItem {
  Kategori_Parameter: string;
  Nilai_Parameter: string;
  Inisial: string;
  Keterangan: string;
  Kode_Akun?: string;
  Opsi_Direct?: 'hpp' | 'info';
}

export interface PengadaanSizeItem {
  size: string;
  qty: number | string;
  berat: number | string;
  waste: number | string;
}

export interface PengadaanItem {
  Kode_Bahan: string;
  Tgl_Pengadaan: string;
  Supplier: string;
  Jenis_Bahan: string;
  Nominal_Porsi: number;
  Metode_Bayar: string;
  Status: string;
  Kategori_Pakaian?: string;
  Jml_Cutting_Pcs?: number;
  Size?: string;
  Berat?: number;
  Waste?: number;
  Harga_Per_Pcs?: number;
}

export interface CuttingSizeRow {
  size: string;
  qty: number;
  berat: number;
  waste: number;
}

export interface CuttingItem {
  id: string;
  kodeCutting: string;
  tglCutting: string;
  kodeBahan: string;
  supplier?: string;
  jenisBahan: string;
  jenisPakaian?: string;
  sizes: CuttingSizeRow[];
  totalQtyPcs: number;
  totalBeratKg: number;
  totalWasteKg: number;
  nominalCutting: number;
  kodeAkunSetengahJadi: string;
  createdAt: string;
}

export interface StokSetengahJadiRow {
  jenisBahan: string;
  sizeS: number;
  sizeM: number;
  sizeL: number;
  sizeXL: number;
  sizeXXL: number;
  size3XL: number;
  size4XL: number;
  totalPcs: number;
  totalNilai: number;
}

export interface CuttingStockOption {
  id: string;
  kodeCutting: string;
  kodeBahan: string;
  jenisBahan: string;
  jenisPakaian: string;
  unitCost: number;
  sizes: Record<string, number>;
  totalSisaPcs: number;
}

export type TipePenyesuaianCutting = 'KURANGI' | 'TAMBAH';

export interface PenyesuaianCuttingItem {
  id: string;
  tanggal: string; // YYYY-MM-DD
  kodeCutting: string;
  cuttingId?: string;
  jenisBahan: string;
  jenisPakaian: string;
  tipe: TipePenyesuaianCutting;
  sizes: Array<{ size: string; qty: number }>;
  alasan: string;
  postingJurnal: boolean;
  akunDebit?: string; // Akun beban (default: HPP 5101 atau Beban Bahan 5201)
  akunKredit?: string; // Akun persediaan setengah jadi (default: kodeAkunSetengahJadi cutting)
  nominalJurnal?: number;
  idJurnal?: string;
  createdAt: string;
  createdBy: string;
}

export interface OrderBiayaItem {
  kategori: string;
  nominal: number;
  keterangan: string;
  kodeAkun?: string;
  opsiDirect?: 'hpp' | 'info';
}

export interface OrderSizeBreakdown {
  size: string;
  qty: number;
  berat?: number;
}

export interface OrderSubItem {
  id: string; // e.g. "ITEM-1"
  namaItem: string; // e.g. "Kaos Cotton Combed 30s Hitam"
  jenisPakaian: string; // e.g. "Kaos", "Hoodie", "Kemeja"
  kodeBahan: string; // e.g. "PGD-2026-001" or "Cotton Combed 30s"
  namaBahan?: string;
  warna?: string;
  size: string; // e.g. "L" or "Campur"
  sizesBreakdown?: OrderSizeBreakdown[];
  qty: number; // pcs
  hargaSatuan: number;
  subtotal: number;
  estimasiHppPerUnit?: number;
  linkDesain?: string; // Gambar/mockup khusus item ini (dataUrl base64 atau URL)
  posisiPrint?: string; // e.g. "Dada A4 & Punggung A3"
  catatanItem?: string;
}

export interface MarketplaceIncomingOrder {
  id: string;
  channel: 'Shopee' | 'Tokopedia' | 'TikTok Shop' | 'Lazada' | 'Blibli' | 'Lainnya';
  noPesananMarketplace: string; // e.g. "240927ABC1234"
  tanggalOrder: string; // YYYY-MM-DD HH:mm
  namaPembeli: string;
  noTelepon: string;
  alamatPengiriman: string;
  kurir: string;
  noResi?: string;
  catatanPembeli?: string;
  items: OrderSubItem[];
  totalQty: number;
  totalHarga: number;
  statusSync: 'PENDING' | 'TERCATAT';
  recordedOrderKode?: string;
  source?: 'EXCEL_IMPORT' | 'API_SYNC' | 'WEBHOOK' | 'MANUAL_SIMULATION';
  importBatchId?: string;
}

export interface MarketplaceApiChannelConfig {
  enabled: boolean;
  partnerId?: string;
  partnerKey?: string;
  appKey?: string;
  appSecret?: string;
  shopId?: string;
  accessToken?: string;
  tokenExpiresAt?: string;
  lastSyncAt?: string;
  syncStatus?: 'IDLE' | 'SYNCING' | 'CONNECTED' | 'ERROR';
  errorMessage?: string;
}

export interface MarketplaceApiConfig {
  shopee: MarketplaceApiChannelConfig;
  tiktok: MarketplaceApiChannelConfig;
  tokopedia: MarketplaceApiChannelConfig;
  lazada: MarketplaceApiChannelConfig;
  webhookSecret?: string;
  autoSyncIntervalMinutes?: number;
}

export interface OrderItem {
  Kode_Order: string;
  No_Pesanan_Marketplace?: string;
  Tanggal: string;
  Nama_Pemesan?: string;
  No_Telepon?: string;
  Alamat_Pemesan?: string;
  Kategori_Pemesan: string;
  Jenis_Pakaian: string;
  Size: string;
  Jumlah_Order: number;
  Kode_Bahan: string;
  Keterangan: string;
  Estimasi_HPP: number;
  Harga_Jual: number;
  DP: number;
  Status: string;
  Link_Desain: string;
  Biaya_Produksi?: OrderBiayaItem[];
  
  // Multi-Item Order (Satu No Order bisa memiliki beberapa Item / Bahan & Gambar berbeda)
  items?: OrderSubItem[];

  // Channel & Workflow enhancements
  Channel_Penjualan?: string;
  Kurir_Pengiriman?: string;
  Catatan_Pembeli?: string;
  Metode_Bayar_DP?: string;
  Akun_Kas_Bank_DP?: string;
  No_Resi?: string;
  Biaya_Admin_Marketplace?: number;
  Tgl_Kirim_Selesai?: string;
  Jatuh_Tempo?: string;
  Sizes_Breakdown?: OrderSizeBreakdown[];
  Id_Jurnal_DP?: string;
  Id_Jurnal_Penjualan?: string;
  Id_Jurnal_HPP?: string;
  Id_Jurnal_Marketplace?: string;
  // Batch Production links
  Kode_Batch_Print?: string;
  Status_Print?: 'BELUM' | 'ANTRE' | 'DIKIRIM' | 'PROSES' | 'SELESAI';
  Biaya_Print_Terhitung?: number;
  Kode_Batch_Jahit?: string;
  Status_Jahit?: 'BELUM' | 'ANTRE' | 'DIKIRIM' | 'PROSES' | 'SELESAI';
  Biaya_Jahit_Terhitung?: number;
  // Shipping, Retur, & Cancellation Lifecycle
  Biaya_Kirim?: number;
  Tgl_Kirim?: string;
  Kode_Batch_Kirim?: string;
  Status_Kirim?: 'BELUM' | 'PROSES' | 'TERKIRIM' | 'RETUR' | 'BATAL';
  No_Order_Asal_Retur?: string;
  Keterangan_Batal?: string;
  Perlakuan_DP_Batal?: 'HANGUS' | 'REFUND';
  Akun_Pengembalian_DP?: string;
  Id_Jurnal_Batal?: string;
  // Escrow Marketplace Lifecycle (Poin 1.e)
  Status_Escrow?: 'BELUM_CAIR' | 'CAIR' | 'TIDAK_ADA';
  Tgl_Cair_Escrow?: string;
  Akun_Bank_Pencairan?: string;
  Kode_Batch_Pencairan?: string;
  Id_Jurnal_Escrow_Masuk?: string;
  Id_Jurnal_Pencairan_Kas?: string;
  Id_Jurnal_Pencairan_Escrow?: string;
  // Sample Order (Order Barang Sample → masuk Master Barang Jadi saat selesai)
  Is_Sample_Order?: boolean;
  Id_Jurnal_Sample_Selesai?: string; // Jurnal kapitalisasi HPP → Persediaan saat selesai
  // Mutasi Bahan Cutting → BDP (saat order masuk SPK Print/Jahit)
  Id_Jurnal_Mutasi_BDP?: string;
}

export interface CompanyProfile {
  namaPerusahaan: string;
  alamat: string;
  noTelepon: string;
  email: string;
  website?: string;
  rekeningBank?: string;
  catatanInvoice?: string;
  logoUrl?: string;
}

export interface AccountMapping {
  pendapatanPenjualan: string;
  piutangUsaha: string;
  persediaanBahan: string;
  persediaanBarangSetengahJadi?: string;
  persediaanBDP?: string;
  persediaanBarangJadi?: string;
  bebanHPP: string;
  hutangUsaha: string;
  kasUtama: string;
  // --- SALURAN PENJUALAN & MARKETPLACE ---
  piutangGrosir?: string;
  piutangShopee?: string;
  piutangTokopedia?: string;
  piutangTikTok?: string;
  piutangMarketplaceLain?: string;
  hutangEscrow?: string; // 2107 (Hutang Escrow Marketplace)
  uangMukaPenjualan?: string; // 2105 (Uang Muka Penjualan / DP)
  pendapatanDitangguhkan?: string; // 2106 (Pendapatan Ditangguhkan - Pesanan Marketplace)
  pendapatanSatuanNonCustom?: string; // 4105 (Pendapatan Satuan Non Custom / BJ Retail)
  bebanAdminMarketplace?: string; // 5210 (Beban Admin & Komisi Platform)
  // --- KOMPONEN HPP BARANG JADI (PENGELUARAN PERSEDIAAN BJ) ---
  biayaBahanUtama?: string; // 5101 (HPP Bahan Baku Utama)
  biayaPrint?: string; // 5201 (Ongkos Print & Sablon)
  biayaJahit?: string; // 5203 (Ongkos Jahit)
  biayaAksesoris?: string; // 5102 (Bahan Pelengkap & Aksesoris)
  // --- AKTIVA TETAP & PENYUSUTAN (FIXED ASSETS) ---
  asetPeralatanMesin?: string;
  akumulasiPenyusutanMesin?: string;
  bebanPenyusutanMesin?: string;
  asetKendaraan?: string;
  akumulasiPenyusutanKendaraan?: string;
  bebanPenyusutanKendaraan?: string;
  asetInventarisKantor?: string;
  akumulasiPenyusutanKantor?: string;
  bebanPenyusutanKantor?: string;
  // --- PAJAK (TAX ENGINE) ---
  ppnKeluaran?: string;
  ppnMasukan?: string;
  hutangPPh?: string;
  bebanPPh?: string;
  // --- REKONSILIASI BANK ---
  biayaAdminBank?: string;
  pendapatanBungaBank?: string;
  // --- PENGIRIMAN & PENYELESAIAN ORDER ---
  bebanKirim?: string; // 5211 (Beban Pengiriman & Ekspedisi)
  pendapatanLain?: string; // 4200 / 4203 (Pendapatan Klaim / Kompensasi Batal)
}

export type FixedAssetKategori =
  | 'Mesin & Peralatan Konveksi'
  | 'Kendaraan Operasional'
  | 'Peralatan & Komputer Kantor'
  | 'Gedung & Bangunan'
  | 'Lainnya';

export interface AssetDepreciationRecord {
  id: string; // e.g. "DEP-202609-AST-001"
  assetId: string;
  kodeAset: string;
  namaAset: string;
  bulan: number; // 1 - 12
  tahun: number; // e.g. 2026
  periodeLabel: string; // "September 2026"
  tanggalJurnal: string; // YYYY-MM-DD
  nominalPenyusutan: number;
  nilaiBukuSebelum: number;
  nilaiBukuSesudah: number;
  akunBeban: string;
  akunAkumulasi: string;
  idJurnal: string;
  createdAt: string;
  createdBy: string;
}

export interface FixedAsset {
  id: string;
  kodeAset: string;
  namaAset: string;
  kategori: FixedAssetKategori;
  tanggalPerolehan: string; // YYYY-MM-DD
  hargaPerolehan: number; // Cost
  nilaiResidu: number; // Residual / Salvage Value
  umurEkonomisTahun: number; // e.g. 4
  umurEkonomisBulan: number; // e.g. 48
  metodePenyusutan: 'GARIS_LURUS';
  bebanPenyusutanPerBulan: number; // (hargaPerolehan - nilaiResidu) / umurEkonomisBulan
  akumulasiPenyusutan: number; // Accumulated depreciation to date
  nilaiBuku: number; // hargaPerolehan - akumulasiPenyusutan
  status: 'AKTIF' | 'DILEPAS' | 'RUSAK' | 'HABIS_SUSUT';
  lokasi?: string;
  penanggungJawab?: string;
  keterangan?: string;
  fotoUrl?: string;
  // COA Accounts Mapping for this asset
  akunAset: string; // e.g. '1201'
  akunAkumulasiPenyusutan: string; // e.g. '1202'
  akunBebanPenyusutan: string; // e.g. '5204'
  akunSumberDana?: string; // e.g. '1101' Kas Utama or '1103' Bank BCA or '2101' Hutang
  idJurnalPerolehan?: string;
  riwayatPenyusutan: AssetDepreciationRecord[];
  // Pelepasan Aset (Disposal)
  tanggalPelepasan?: string;
  hargaPelepasan?: number;
  alasanPelepasan?: string;
  idJurnalPelepasan?: string;
  labaRugiPelepasan?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AssetMonthlyDepreciationRun {
  id: string;
  bulan: number;
  tahun: number;
  periodeLabel: string;
  tanggalProses: string;
  totalNominalPenyusutan: number;
  totalAsetDiproses: number;
  idJurnalDepresiasi: string;
  assetItems: {
    assetId: string;
    kodeAset: string;
    namaAset: string;
    nominal: number;
  }[];
  executedBy: string;
  executedAt: string;
}

export interface ProduksiItem {
  ID_Produksi: string;
  Kode_Order: string;
  Kategori_Biaya: string;
  Nominal: number;
  Keterangan: string;
  Tanggal: string;
}

export interface AkunItem {
  kode: string;
  nama: string;
  kategori: string;
  posLaporan?: string;
  saldoNormal?: string;
  headerDetail?: 'Header' | 'Detail';
  parentKode?: string;
  level?: number;
}

export interface JurnalRawRow {
  id?: string;
  idJurnal: string;
  timestamp: string;
  tanggal: string;
  keterangan: string;
  kodeAkun: string;
  namaAkun: string;
  debit: number;
  kredit: number;
  referensi: string;
  tipeJurnal: string;
  // Audit Trail & Immutability fields
  status?: 'ACTIVE' | 'REVERSED';
  isReversed?: boolean;
  reversedAt?: string;
  reversedBy?: string;
  reversalId?: string;
  reversalReason?: string;
  isReversalEntry?: boolean;
  reversalOf?: string;
}

export interface JurnalEntryLine {
  kode: string;
  nama: string;
  nominal: number;
}

export interface JurnalGrouped {
  idJurnal: string;
  timestamp: string;
  tanggal: string;
  keterangan: string;
  referensi: string;
  tipeJurnal: string;
  akunDebit: { kode: string; nama: string } | null;
  akunKredit: { kode: string; nama: string } | null;
  debitEntries?: JurnalEntryLine[];
  creditEntries?: JurnalEntryLine[];
  nominal: number;
  // Audit Trail & Immutability fields
  status?: 'ACTIVE' | 'REVERSED';
  isReversed?: boolean;
  reversedAt?: string;
  reversedBy?: string;
  reversalId?: string;
  reversalReason?: string;
  isReversalEntry?: boolean;
  reversalOf?: string;
}

export interface LabaRugiItem {
  kode: string;
  nama: string;
  total: number;
  kategori?: string;
  headerDetail?: 'Header' | 'Detail';
  parentKode?: string;
  level?: number;
  hasTransactions?: boolean;
}

export interface LabaRugiData {
  pendapatan: LabaRugiItem[];
  totalPendapatan: number;
  beban: LabaRugiItem[];
  totalBeban: number;
  labaBersih: number;
}

export interface BukuBesarDetailRow {
  tanggal: string;
  idJurnal?: string;
  referensi?: string;
  keterangan: string;
  debit: number;
  kredit: number;
  saldo: number;
}

export interface BukuBesarData {
  kodeAkun: string;
  saldoAwal: number;
  detail: BukuBesarDetailRow[];
  saldoAkhir: number;
}

export interface NeracaItem {
  kode: string;
  nama: string;
  total: number;
  kategori?: string;
  headerDetail?: 'Header' | 'Detail';
  parentKode?: string;
  level?: number;
  hasTransactions?: boolean;
}

export interface NeracaData {
  aset: NeracaItem[];
  totalAset: number;
  kewajiban: NeracaItem[];
  totalKewajiban: number;
  ekuitas: NeracaItem[];
  totalEkuitas: number;
  totalPasiva: number;
  selisih?: number;
  isBalanced?: boolean;
}

export interface TrialBalanceItem {
  kode: string;
  nama: string;
  kategori: string;
  headerDetail: 'Header' | 'Detail';
  parentKode?: string;
  level: number;
  saldoAwalDebet: number;
  saldoAwalKredit: number;
  mutasiDebet: number;
  mutasiKredit: number;
  saldoAkhirDebet: number;
  saldoAkhirKredit: number;
  hasTransactions: boolean;
}

export interface TrialBalanceData {
  items: TrialBalanceItem[];
  totalSaldoAwalDebet: number;
  totalSaldoAwalKredit: number;
  totalMutasiDebet: number;
  totalMutasiKredit: number;
  totalSaldoAkhirDebet: number;
  totalSaldoAkhirKredit: number;
}

export interface TrialBalanceIssue {
  id: string;
  type: 'UNBALANCED_JOURNAL' | 'MISSING_JOURNAL' | 'UNKNOWN_ACCOUNT' | 'HEADER_ACCOUNT_USED' | 'NOMINAL_MISMATCH';
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  tanggal: string;
  judul: string;
  deskripsi: string;
  nominalSelisih: number;
  referensi?: string;
  idJurnal?: string;
  kategoriTransaksi?: 'Order' | 'Pengadaan' | 'Cutting' | 'Pembayaran' | 'POS' | 'Jurnal Manual' | 'Saldo Awal';
  arahanPerbaikan: string;
  actionableFix?: {
    actionType: 'POST_MISSING_ORDER' | 'POST_MISSING_PENGADAAN' | 'POST_MISSING_CUTTING' | 'POST_MISSING_POS' | 'CREATE_BALANCING_JOURNAL' | 'OPEN_JOURNAL';
    payload: any;
  };
}

export interface DailyImbalance {
  tanggal: string;
  debit: number;
  kredit: number;
  selisih: number;
  cumulativeSelisih: number;
}

export interface TrialBalanceAuditReport {
  isBalanced: boolean;
  selisihTotal: number;
  totalSaldoAkhirDebet: number;
  totalSaldoAkhirKredit: number;
  totalSaldoAwalDebet: number;
  totalSaldoAwalKredit: number;
  totalMutasiDebet: number;
  totalMutasiKredit: number;
  dailyImbalances: DailyImbalance[];
  issues: TrialBalanceIssue[];
  summary: {
    unbalancedJournalsCount: number;
    unpostedTransactionsCount: number;
    unknownAccountsCount: number;
    headerAccountUsedCount: number;
  };
}

export interface PenjualanReportRow {
  id: string;
  tanggal: string;
  sumber: 'Custom Order' | 'POS Retail';
  pelanggan: string;
  kategori: string;
  detailItems: string;
  jumlahPcs: number;
  totalPenjualan: number;
  diskonDP: number;
  sisaPembayaran: number;
  statusBayar: string;
}

export interface PenjualanReportData {
  items: PenjualanReportRow[];
  totalQtyPcs: number;
  totalOmzet: number;
  totalDPDiterima: number;
  totalPiutangSisa: number;
}

export interface TransaksiHarianJurnalEntry {
  idJurnal: string;
  kodeAkun: string;
  namaAkun: string;
  debit: number;
  kredit: number;
}

export interface TransaksiHarianItem {
  id: string;
  tanggal: string;
  waktu?: string;
  modul: 'PENGADAAN' | 'CUTTING' | 'ORDER' | 'BIAYA_PRODUKSI' | 'PEMBAYARAN' | 'POS' | 'JURNAL_UMUM';
  kategoriLabel: string;
  referensi: string;
  deskripsi: string;
  entitas: string;
  nominal: number;
  qtyOrDetail?: string;
  status: string;
  jurnals: TransaksiHarianJurnalEntry[];
}

export interface LaporanTransaksiHarianData {
  items: TransaksiHarianItem[];
  summary: {
    totalTransaksi: number;
    totalPengadaanNominal: number;
    totalCuttingNominal: number;
    totalCuttingPcs: number;
    totalOrderNominal: number;
    totalOrderPcs: number;
    totalBiayaProduksiNominal: number;
    totalPelunasanPiutang: number;
    totalPembayaranHutang: number;
    totalPosNominal: number;
    totalJurnalDebit: number;
    totalJurnalKredit: number;
  };
}

export interface ApprovalRequest {
  id: string;
  targetType: 'ORDER' | 'PENGADAAN' | 'CUTTING' | 'JURNAL' | 'PEMBAYARAN' | 'PARAMETER' | 'AKUN' | 'BARANG_JADI';
  actionType: 'EDIT' | 'DELETE';
  targetId: string;
  targetTitle: string;
  requestedBy: string;
  requestedAt: string;
  payload?: any;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy?: string;
  approvedAt?: string;
  notes?: string;
}

export interface SecuritySettings {
  enableIdleTimeout: boolean;
  idleTimeoutMinutes: number;
}

export interface PeriodLockSettings {
  isLocked: boolean;
  lockDate: string; // YYYY-MM-DD
  lockBulan?: number;
  lockTahun?: number;
  lockReason?: string;
  lastClosedPeriodLabel?: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface PeriodClosingHistory {
  id: string; // CLS-2026-08 atau CLS-YEAR-2026
  periodeTipe: 'BULANAN' | 'TAHUNAN';
  tahun: number;
  bulan: number; // 1 - 12 (0 untuk tahunan)
  periodeLabel: string; // cth: "Agustus 2026"
  tanggalPenutupan: string; // YYYY-MM-DD
  tglClosingDilakukan: string; // ISO datetime
  idJurnalPenutup?: string;
  totalPendapatan: number;
  totalBeban: number;
  labaBersih: number;
  akunLabaDitahan: string; // Kode akun cth: 3102
  status: 'CLOSED' | 'REOPENED';
  closedBy: string;
  reopenedBy?: string;
  reopenedAt?: string;
  reopenReason?: string;
  catatan?: string;
}

export interface BarangJadiItem {
  id: string;
  kodeBarang: string;
  namaBarang: string;
  kategori: string;
  size: string;
  supplier: string;
  stok: number;
  hargaBeli: number;
  hargaJual: number;
  minStok: number;
  keterangan?: string;
  createdAt: string;
  // --- Komponen HPP (untuk laporan & jurnal) ---
  hppPerUnit?: number;        // HPP per unit (Rp)
  biayaBahanPerUnit?: number; // Biaya bahan per unit (Rp)
  biayaPrintPerUnit?: number; // Biaya print per unit (Rp)
  biayaJahitPerUnit?: number; // Biaya jahit per unit (Rp)
  biayaAksesorisPerUnit?: number; // Biaya aksesoris per unit (Rp)
}

export interface PembelianBarangJadiItem {
  id: string;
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
  total: number;
  metodeBayar: string;
  akunKasBank?: string;
  tanggalJatuhTempo?: string;
  status: 'LUNAS' | 'BELUM LUNAS';
  keterangan?: string;
  idJurnal?: string;
  billId?: string;
  createdAt: string;
}

export interface PosCartItem {
  barangId: string;
  kodeBarang: string;
  namaBarang: string;
  hargaJual: number;
  hargaBeli: number;
  qty: number;
  diskon: number;
  subtotal: number;
}

export interface PosTransaksiItem {
  idNota: string;
  tanggal: string;
  kasir: string;
  namaPelanggan: string;
  metodeBayar: 'tunai' | 'transfer' | 'tempo';
  akunBayar: string;
  items: PosCartItem[];
  totalSebelumDiskon: number;
  diskonNota: number;
  totalAkhir: number;
  jumlahBayar: number;
  kembalian: number;
  keterangan?: string;
  createdAt: string;
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  username: string;
  role: string;
  action: string;
  module: string;
  details: string;
}

export interface RiwayatStokBarangJadi {
  id: string;
  tanggal: string;
  kodeBarang: string;
  namaBarang: string;
  tipe: 'MASUK' | 'KELUAR' | 'PENYESUAIAN';
  jumlah: number;
  sisaStok: number;
  keterangan: string;
  referensi: string;
}

// ==========================================
// 3. MODUL HUTANG PIUTANG (AR & AP) TYPES
// ==========================================

export interface InvoiceLineItem {
  id: string;
  deskripsi: string;
  qty: number;
  satuan?: string;
  hargaSatuan: number;
  subtotal: number;
}

export interface InvoiceItem {
  id: string;
  nomorInvoice: string; // cth: INV-2026-001
  tanggalInvoice: string; // YYYY-MM-DD
  tanggalJatuhTempo: string; // YYYY-MM-DD
  terminPembayaran: 'COD' | 'NET 7' | 'NET 14' | 'NET 30' | 'NET 60' | 'CUSTOM';
  namaPelanggan: string;
  kontakPelanggan?: string;
  alamatPelanggan?: string;
  kodeRef?: string; // Kode Order (cth: ORD-2026-001)
  deskripsi: string;
  items: InvoiceLineItem[];
  subtotal: number;
  diskon: number;
  pajak: number;
  totalTagihan: number;
  totalDibayar: number;
  sisaTagihan: number;
  status: 'UNPAID' | 'PARTIAL' | 'PAID' | 'CANCELLED';
  idJurnal?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface BillLineItem {
  id: string;
  deskripsi: string;
  qty: number;
  satuan: string;
  hargaSatuan: number;
  subtotal: number;
}

export interface BillItem {
  id: string;
  nomorTagihan: string; // cth: BILL-2026-001 atau No Faktur Supplier
  nomorSuratJalan?: string;
  tanggalTagihan: string; // YYYY-MM-DD
  tanggalJatuhTempo: string; // YYYY-MM-DD
  terminPembayaran: 'COD' | 'NET 7' | 'NET 14' | 'NET 30' | 'NET 60' | 'CUSTOM';
  namaSupplier: string;
  kontakSupplier?: string;
  kodeRef?: string; // Kode Pengadaan Bahan (cth: PGD-2026-001)
  deskripsi: string;
  items: BillLineItem[];
  subtotal: number;
  diskon: number;
  pajak: number;
  totalTagihan: number;
  totalDibayar: number;
  sisaTagihan: number;
  status: 'UNPAID' | 'PARTIAL' | 'PAID' | 'CANCELLED';
  idJurnal?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CicilanPembayaranItem {
  id: string;
  tipe: 'PIUTANG' | 'HUTANG'; // PIUTANG (AR dari Customer) atau HUTANG (AP ke Supplier)
  invoiceOrBillId: string;
  nomorReferensi: string; // nomorInvoice atau nomorTagihan
  namaEntitas: string; // namaPelanggan atau namaSupplier
  tanggalBayar: string;
  nominalBayar: number;
  akunKasBank: string; // Kode akun cth: 1101, 1103
  namaAkunKasBank: string;
  metodeBayar: string; // Transfer Bank, Tunai, Giro
  nomorBukti?: string;
  catatan?: string;
  idJurnal: string;
  status?: 'ACTIVE' | 'REVERSED';
  reversalReason?: string;
  createdAt: string;
  createdBy?: string;
}

export interface AgingScheduleRow {
  id: string;
  nomorDokumen: string;
  tipe: 'AR' | 'AP';
  entitas: string;
  kontak?: string;
  tanggalDokumen: string;
  tanggalJatuhTempo: string;
  totalTagihan: number;
  totalDibayar: number;
  sisaTagihan: number;
  hariOverdue: number;
  kategoriAging: 'CURRENT' | '1_30' | '31_60' | '61_90' | 'OVER_90';
  status: 'UNPAID' | 'PARTIAL' | 'PAID';
}

export interface AgingScheduleSummary {
  entitas: string;
  kontak?: string;
  totalInvoiceCount: number;
  totalTagihan: number;
  totalDibayar: number;
  totalSisa: number;
  current: number;
  aging1to30: number;
  aging31to60: number;
  aging61to90: number;
  agingOver90: number;
  maxOverdueDays: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface SubLedgerMutationRow {
  id: string;
  tanggal: string;
  nomorDokumen: string;
  referensi?: string;
  keterangan: string;
  tipeTransaksi: 'INVOICE' | 'BILL' | 'PAYMENT' | 'REVERSAL';
  debit: number;
  kredit: number;
  saldoBerjalan: number;
  idJurnal?: string;
  statusBadge?: string;
}

// ==========================================
// 5. PAJAK (TAX ENGINE & E-FAKTUR DJP)
// ==========================================

export type JenisFakturPajak = 'KELUARAN' | 'MASUKAN';
export type JenisPajak = 'PPN' | 'PPH21' | 'PPH23' | 'PPH_FINAL';
export type StatusFakturPajak = 'DRAFT' | 'SIAP_UPLOAD' | 'TERLAPOR' | 'BATAL';

export interface LawanTransaksiPajak {
  nama: string;
  npwp: string; // 15 atau 16 digit (Format NIK / NPWP 16)
  nik?: string;
  alamat: string;
  email?: string;
}

export interface FakturPajakItem {
  id: string;
  nomorFaktur: string; // Format e-Faktur: 010.026-26.XXXXXXXX atau ID Bukti Potong
  tanggalFaktur: string; // YYYY-MM-DD
  masaPajak: number; // 1 - 12
  tahunPajak: number; // YYYY
  jenisFaktur: JenisFakturPajak; // KELUARAN (Sales / Out) vs MASUKAN (Purchases / In)
  jenisPajak: JenisPajak; // PPN, PPH21, PPH23, PPH_FINAL (0.5%)
  kodeTransaksi: string; // '01' (Kepada Selain Pemungut), '02' (Pemungut Bendaharawan), '03', '04', '07', '08'
  lawanTransaksi: LawanTransaksiPajak;
  referensiDokumen: string; // No Invoice (AR) / No Tagihan (AP) / No PO
  keterangan: string; // Deskripsi barang / jasa (cth: "Produksi Seragam Kaos Polo Combed 30s")
  dpp: number; // Dasar Pengenaan Pajak
  tarifPersen: number; // PPN: 11%, PPh 23: 2%, PPh Final: 0.5%
  jumlahPajak: number;
  statusFaktur: StatusFakturPajak;
  postingJurnal: boolean;
  idJurnal?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface RingkasanSptMasa {
  bulan: number;
  tahun: number;
  periodeLabel: string;
  totalDppKeluaran: number;
  totalPpnKeluaran: number;
  totalDppMasukan: number;
  totalPpnMasukan: number;
  selisihPpnKurangLebihBayar: number; // PPN Keluaran - PPN Masukan (> 0: Kurang Bayar, < 0: Lebih Bayar)
  totalPph21: number;
  totalPph23: number;
  totalPphFinal: number;
  fakturKeluaranCount: number;
  fakturMasukanCount: number;
}

// ==========================================
// 6. INTEGRASI PERBANKAN (BANK RECONCILIATION)
// ==========================================

export type StatusRekonBank = 'MATCHED' | 'UNMATCHED' | 'ADJUSTED';
export type JenisPenyesuaianBank =
  | 'BIAYA_ADMIN'
  | 'BUNGA_BANK'
  | 'PAJAK_BUNGA'
  | 'TRANSFER_MASUK'
  | 'TRANSFER_KELUAR'
  | 'LAINNYA';

export interface BankStatementItem {
  id: string;
  tanggal: string; // YYYY-MM-DD
  keterangan: string;
  cabang?: string;
  debit: number; // Mutasi Keluar dari Bank
  kredit: number; // Mutasi Masuk ke Bank
  saldo: number;
  statusRekon: StatusRekonBank;
  matchedJurnalId?: string;
  matchedRef?: string;
  matchedDate?: string;
  catatanPenyesuaian?: string;
}

export interface BankReconSession {
  id: string; // e.g. "RECON-1103-2026-09"
  kodeAkunBank: string; // e.g. "1103"
  namaBank: string; // "Bank BCA"
  nomorRekening: string;
  periodeBulan: number;
  periodeTahun: number;
  periodeLabel: string;
  saldoAwalKoran: number;
  saldoAkhirKoran: number;
  saldoBukuBesar: number;
  items: BankStatementItem[];
  totalMutasiDebitKoran: number;
  totalMutasiKreditKoran: number;
  createdAt: string;
  updatedAt: string;
}

export interface BankReconSummary {
  saldoRekeningKoran: number;
  saldoBukuBesar: number;
  totalMatchedDebit: number;
  totalMatchedKredit: number;
  totalUnmatchedKoran: number; // Transaksi di Bank tapi belum ada di Buku
  totalUnmatchedBuku: number; // Transaksi di Buku tapi belum klir di Bank (Outstanding Checks / Deposits in Transit)
  selisihRekon: number; // Harus 0 setelah semua disesuaikan
  status: 'BALANCE' | 'SELISIH';
}

// ==========================================
// 7. DASHBOARD ANALYTICS MANAJERIAL
// ==========================================

export interface FinancialRatios {
  // Likuiditas
  currentRatio: number; // Aset Lancar / Kewajiban Lancar
  quickRatio: number; // (Aset Lancar - Persediaan) / Kewajiban Lancar
  cashRatio: number; // Kas & Bank / Kewajiban Lancar
  
  // Profitabilitas
  grossProfitMargin: number; // (Penjualan - HPP) / Penjualan * 100%
  operatingProfitMargin: number; // Laba Operasional / Penjualan * 100%
  netProfitMargin: number; // Laba Bersih / Penjualan * 100%
  returnOnAssets: number; // Laba Bersih / Total Aset * 100%
  returnOnEquity: number; // Laba Bersih / Total Ekuitas * 100%
  
  // Solvabilitas
  debtToAssetRatio: number; // Total Kewajiban / Total Aset * 100%
  debtToEquityRatio: number; // Total Kewajiban / Total Ekuitas * 100%
  
  // Benchmark & Health Evaluation
  kesehatanSkor: number; // 0 - 100
  kesehatanStatus: 'SANGAT_SEHAT' | 'SEHAT' | 'WASPADA' | 'KRITIS';
  diagnosaCatatan: string[];
}

export interface MonthlyFinancialTrend {
  bulan: number;
  label: string; // "Jan", "Feb", dll
  omset: number;
  hpp: number;
  labaKotor: number;
  bebanOperasional: number;
  labaBersih: number;
  targetOmset: number;
  targetLaba: number;
  pencapaianLabaPersen: number;
}

export interface ManagerialBudget {
  tahun: number;
  targetBulanan: Record<number, { targetOmset: number; targetLaba: number }>;
  updatedAt: string;
}

export interface BreakEvenPointAnalysis {
  biayaTetapTotal: number; // Sewa gedung, gaji admin/tetap, depresiasi aktiva tetap
  biayaVariabelTotal: number; // Bahan baku, sablon, ongkos jahit per pcs
  totalOmset: number;
  totalUnitTerjual: number;
  hargaJualRataRata: number;
  biayaVariabelPerUnit: number;
  marginKontribusiPerUnit: number;
  marginKontribusiRasio: number; // CM Ratio
  bepNominalRupiah: number; // Biaya Tetap / CM Ratio
  bepUnitPcs: number; // Biaya Tetap / CM per Unit
  safetyMarginNominal: number; // Omset Realisasi - BEP
  safetyMarginPersen: number;
}

// ==========================================
// 8. ALUR PASCA-CUTTING: BATCH PRINT & SABLON
// ==========================================

export interface BatchPrintOrderItem {
  kodeOrder: string;
  namaPemesan?: string;
  jenisPakaian: string;
  kodeBahan?: string;
  qtyPcs: number;
  sizeDetail?: string; // e.g. "S: 20, M: 50, L: 30"
  linkDesain?: string;
  posisiPrint?: string; // e.g. "Dada kiri & Punggung A3"
  catatanItem?: string;
  alokasiBiayaPrint: number; // Calculated: (qtyPcs / totalQtyPcs) * totalBiayaPrint
}

export type StatusBatchPrint = 'DRAFT' | 'DIKIRIM' | 'PROSES' | 'SELESAI' | 'BATAL';

export interface BatchPrintItem {
  id: string; // e.g. "PRT-202609-0001"
  kodeBatch: string;
  tanggalKirim: string; // YYYY-MM-DD
  estimasiSelesai: string; // YYYY-MM-DD
  tanggalSelesai?: string;
  vendorPrint: string; // Nama Vendor Sablon / DTF / Sublim / In-house
  kontakVendor?: string;
  metodePrint: string; // 'Sablon Plastisol' | 'Sablon Rubber' | 'DTF Printing' | 'Sublimasi' | 'Bordir Komputer' | 'Lainnya'
  posisiPrintUmum?: string;
  
  // Costing & Allocation
  metodeKalkulasiBiaya: 'BORONGAN_BATCH' | 'PER_PCS';
  tarifPerPcs: number;
  totalBiayaPrint: number;
  
  // Orders Included
  items: BatchPrintOrderItem[];
  totalQtyPcs: number;
  totalOrders: number;
  
  // Accounting & Status
  status: StatusBatchPrint;
  metodeBayar: 'TUNAI' | 'TRANSFER' | 'TEMPO_HUTANG';
  akunKasHutang: string; // Kas/Bank (1101/1103) atau Hutang Usaha (2101)
  idJurnalProduksi?: string;
  catatanTeknis?: string;
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
}

// ==========================================
// 9. ALUR PASCA-PRINT: BATCH JAHIT
// ==========================================

export interface BatchJahitOrderItem {
  kodeOrder: string;
  namaPemesan?: string;
  jenisPakaian: string;
  kodeBahan?: string;
  qtyPcs: number;
  sizeDetail?: string; // e.g. "S: 20, M: 50, L: 30"
  linkDesain?: string;
  catatanItem?: string;
  alokasiBiayaJahit: number; // Calculated: (qtyPcs / totalQtyPcs) * totalBiayaJahit
}

export type StatusBatchJahit = 'DRAFT' | 'DIKIRIM' | 'PROSES' | 'SELESAI' | 'BATAL';

export interface BatchJahitItem {
  id: string; // e.g. "JHT-202609-0001"
  kodeBatch: string;
  tanggalKirim: string; // YYYY-MM-DD
  estimasiSelesai: string; // YYYY-MM-DD
  tanggalSelesai?: string;
  vendorJahit: string; // Nama Vendor / Penjahit / In-house
  kontakVendor?: string;
  catatanTeknis?: string;

  // Costing & Allocation
  metodeKalkulasiBiaya: 'BORONGAN_BATCH' | 'PER_PCS';
  tarifPerPcs: number;
  totalBiayaJahit: number;

  // Orders Included
  items: BatchJahitOrderItem[];
  totalQtyPcs: number;
  totalOrders: number;

  // Accounting & Status
  status: StatusBatchJahit;
  metodeBayar: 'TUNAI' | 'TRANSFER' | 'TEMPO_HUTANG';
  akunKasHutang: string; // Kas/Bank (1101/1103) atau Hutang Usaha (2101)
  idJurnalProduksi?: string;
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
}

// ==========================================
// 10. MASTER DAFTAR MOCKUP GAMBAR & DESAIN SABLON
// ==========================================

export interface MockupItem {
  id: string; // e.g. "MCK-001"
  nama: string; // Nama Desain / Mockup, e.g. "Kaos Vintage Rock Band 90s"
  kategori: string; // 'Kaos' | 'Jaket' | 'Kemeja' | 'Polo' | 'Jersey' | 'Topi' | 'Lainnya'
  posisiPrint?: string; // 'Dada Depan A4' | 'Punggung A3' | 'Dada Kiri' | dll
  imageUrl: string; // Base64 dataUrl atau link gambar
  deskripsi?: string; // Catatan teknis / spesifikasi sablon
  tags?: string[]; // e.g. ['plastisol', 'vintage', 'kaos']
  createdAt: string;
  updatedAt?: string;
}
