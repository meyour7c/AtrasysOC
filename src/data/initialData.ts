import { AkunItem, ParameterItem, PengadaanItem, OrderItem, JurnalRawRow, DbRole, DbUser, BarangJadiItem, InvoiceItem, BillItem, CicilanPembayaranItem, FixedAsset, MockupItem } from '../types';

export const initialBarangJadi: BarangJadiItem[] = [];

export const initialInvoices: InvoiceItem[] = [];

export const initialBills: BillItem[] = [];

export const initialCicilan: CicilanPembayaranItem[] = [];

export const initialAkun: AkunItem[] = [
  // ASET (1000)
  { kode: '1000', nama: 'Aset', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Header', parentKode: '', level: 1 },
  { kode: '1100', nama: 'Aset Lancar', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Header', parentKode: '1000', level: 2 },
  { kode: '1101', nama: 'Kas Utama Tunai', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1100', level: 3 },
  { kode: '1102', nama: 'Kas Kecil Operasional', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1100', level: 3 },
  { kode: '1103', nama: 'Bank BCA', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1100', level: 3 },
  { kode: '1104', nama: 'Piutang Usaha', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1100', level: 3 },
  { kode: '1104.01', nama: 'Piutang Usaha Grosir & Custom', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1100', level: 3 },
  { kode: '1104.02', nama: 'Piutang Shopee (Escrow Shopee)', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1100', level: 3 },
  { kode: '1104.03', nama: 'Piutang Tokopedia (Escrow Tokopedia)', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1100', level: 3 },
  { kode: '1104.04', nama: 'Piutang TikTok Shop (Escrow TikTok)', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1100', level: 3 },
  { kode: '1104.05', nama: 'Piutang Marketplace Lainnya (Escrow)', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1100', level: 3 },
  { kode: '1105', nama: 'Persediaan Bahan & Barang', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1100', level: 3 },
  { kode: '1105.01', nama: 'Persediaan Bahan Baku (Kain & Benang)', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1100', level: 3 },
  { kode: '1105.02', nama: 'Persediaan Barang Setengah Jadi (Hasil Cutting)', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1100', level: 3 },
  { kode: '1105.03', nama: 'Persediaan Barang Dalam Proses (BDP)', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1100', level: 3 },
  { kode: '1105.04', nama: 'Persediaan Barang Jadi (Finished Goods & Sample)', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1100', level: 3 },
  { kode: '1106', nama: 'PPN Masukan (Pajak Dibayar di Muka)', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1100', level: 3 },
  { kode: '1200', nama: 'Aset Tetap', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Header', parentKode: '1000', level: 2 },
  { kode: '1201', nama: 'Peralatan & Mesin Konveksi', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1200', level: 3 },
  { kode: '1202', nama: 'Akumulasi Penyusutan Peralatan & Mesin', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '1200', level: 3 },
  { kode: '1203', nama: 'Kendaraan Operasional', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1200', level: 3 },
  { kode: '1204', nama: 'Akumulasi Penyusutan Kendaraan', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '1200', level: 3 },
  { kode: '1205', nama: 'Inventaris & Komputer Kantor', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '1200', level: 3 },
  { kode: '1206', nama: 'Akumulasi Penyusutan Inventaris Kantor', kategori: 'Aset', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '1200', level: 3 },

  // KEWAJIBAN (2000)
  { kode: '2000', nama: 'Kewajiban', kategori: 'Kewajiban', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Header', parentKode: '', level: 1 },
  { kode: '2100', nama: 'Kewajiban Jangka Pendek', kategori: 'Kewajiban', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Header', parentKode: '2000', level: 2 },
  { kode: '2101', nama: 'Hutang Usaha Supplier', kategori: 'Kewajiban', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '2100', level: 3 },
  { kode: '2102', nama: 'Hutang Gaji & Operasional', kategori: 'Kewajiban', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '2100', level: 3 },
  { kode: '2103', nama: 'Hutang PPN Keluaran', kategori: 'Kewajiban', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '2100', level: 3 },
  { kode: '2104', nama: 'Hutang Pajak PPh (PPh 21/23/Final)', kategori: 'Kewajiban', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '2100', level: 3 },
  { kode: '2105', nama: 'Uang Muka Penjualan / DP Pelanggan', kategori: 'Kewajiban', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '2100', level: 3 },
  { kode: '2106', nama: 'Pendapatan Ditangguhkan - Pesanan Marketplace', kategori: 'Kewajiban', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '2100', level: 3 },
  { kode: '2107', nama: 'Hutang Escrow Marketplace', kategori: 'Kewajiban', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '2100', level: 3 },

  // EKUITAS (3000)
  { kode: '3000', nama: 'Ekuitas', kategori: 'Ekuitas', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Header', parentKode: '', level: 1 },
  { kode: '3100', nama: 'Modal & Saldo Laba', kategori: 'Ekuitas', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Header', parentKode: '3000', level: 2 },
  { kode: '3101', nama: 'Modal Pemilik', kategori: 'Ekuitas', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '3100', level: 3 },
  { kode: '3102', nama: 'Laba Ditahan', kategori: 'Ekuitas', posLaporan: 'Neraca', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '3100', level: 3 },

  // PENDAPATAN (4000)
  { kode: '4000', nama: 'Pendapatan', kategori: 'Pendapatan', posLaporan: 'Laba Rugi', saldoNormal: 'Kredit', headerDetail: 'Header', parentKode: '', level: 1 },
  { kode: '4100', nama: 'Pendapatan Usaha', kategori: 'Pendapatan', posLaporan: 'Laba Rugi', saldoNormal: 'Kredit', headerDetail: 'Header', parentKode: '4000', level: 2 },
  { kode: '4101', nama: 'Pendapatan Penjualan Konveksi', kategori: 'Pendapatan', posLaporan: 'Laba Rugi', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '4100', level: 3 },
  { kode: '4200', nama: 'Pendapatan Lain-lain', kategori: 'Pendapatan', posLaporan: 'Laba Rugi', saldoNormal: 'Kredit', headerDetail: 'Header', parentKode: '4000', level: 2 },
  { kode: '4201', nama: 'Laba Pelepasan Aset Tetap', kategori: 'Pendapatan', posLaporan: 'Laba Rugi', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '4200', level: 3 },
  { kode: '4202', nama: 'Pendapatan Bunga & Jasa Giro Bank', kategori: 'Pendapatan', posLaporan: 'Laba Rugi', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '4200', level: 3 },
  { kode: '4203', nama: 'Pendapatan Klaim & Kompensasi Batal', kategori: 'Pendapatan', posLaporan: 'Laba Rugi', saldoNormal: 'Kredit', headerDetail: 'Detail', parentKode: '4200', level: 3 },

  // BEBAN (5000)
  { kode: '5000', nama: 'Beban', kategori: 'Beban', posLaporan: 'Laba Rugi', saldoNormal: 'Debit', headerDetail: 'Header', parentKode: '', level: 1 },
  { kode: '5100', nama: 'Beban Pokok Penjualan', kategori: 'Beban', posLaporan: 'Laba Rugi', saldoNormal: 'Debit', headerDetail: 'Header', parentKode: '5000', level: 2 },
  { kode: '5101', nama: 'Beban Pokok Penjualan (HPP)', kategori: 'Beban', posLaporan: 'Laba Rugi', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '5100', level: 3 },
  { kode: '5200', nama: 'Beban Operasional', kategori: 'Beban', posLaporan: 'Laba Rugi', saldoNormal: 'Debit', headerDetail: 'Header', parentKode: '5000', level: 2 },
  { kode: '5201', nama: 'Beban Produksi', kategori: 'Beban', posLaporan: 'Laba Rugi', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '5200', level: 3 },
  { kode: '5202', nama: 'Beban Gaji Karyawan', kategori: 'Beban', posLaporan: 'Laba Rugi', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '5200', level: 3 },
  { kode: '5203', nama: 'Beban Operasional Kantor', kategori: 'Beban', posLaporan: 'Laba Rugi', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '5200', level: 3 },
  { kode: '5204', nama: 'Beban Penyusutan Peralatan & Mesin', kategori: 'Beban', posLaporan: 'Laba Rugi', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '5200', level: 3 },
  { kode: '5205', nama: 'Beban Penyusutan Kendaraan', kategori: 'Beban', posLaporan: 'Laba Rugi', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '5200', level: 3 },
  { kode: '5206', nama: 'Beban Penyusutan Inventaris Kantor', kategori: 'Beban', posLaporan: 'Laba Rugi', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '5200', level: 3 },
  { kode: '5207', nama: 'Rugi Pelepasan Aset Tetap', kategori: 'Beban', posLaporan: 'Laba Rugi', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '5200', level: 3 },
  { kode: '5208', nama: 'Beban Administrasi Bank', kategori: 'Beban', posLaporan: 'Laba Rugi', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '5200', level: 3 },
  { kode: '5209', nama: 'Beban Pajak Penghasilan (PPh)', kategori: 'Beban', posLaporan: 'Laba Rugi', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '5200', level: 3 },
  { kode: '5210', nama: 'Beban Administrasi & Komisi Marketplace', kategori: 'Beban', posLaporan: 'Laba Rugi', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '5200', level: 3 },
  { kode: '5211', nama: 'Beban Pengiriman & Ekspedisi', kategori: 'Beban', posLaporan: 'Laba Rugi', saldoNormal: 'Debit', headerDetail: 'Detail', parentKode: '5200', level: 3 }
];

export const initialParameters: ParameterItem[] = [
  { Kategori_Parameter: 'Kategori Pemesan', Nilai_Parameter: 'Shopee', Inisial: 'SHP', Keterangan: 'Marketplace Shopee' },
  { Kategori_Parameter: 'Kategori Pemesan', Nilai_Parameter: 'Tokopedia', Inisial: 'TKP', Keterangan: 'Marketplace Tokopedia' },
  { Kategori_Parameter: 'Kategori Pemesan', Nilai_Parameter: 'TikTok Shop', Inisial: 'TTS', Keterangan: 'Marketplace TikTok Shop' },
  { Kategori_Parameter: 'Kategori Pemesan', Nilai_Parameter: 'Grosir', Inisial: 'GRS', Keterangan: 'Pelanggan Grosir / Reseller' },
  { Kategori_Parameter: 'Kategori Pemesan', Nilai_Parameter: 'Custom Order', Inisial: 'CST', Keterangan: 'Pesanan Custom / Instansi' },
  { Kategori_Parameter: 'Kategori Pemesan', Nilai_Parameter: 'Umum', Inisial: 'UMM', Keterangan: 'Pelanggan Umum / Perorangan' },
  { Kategori_Parameter: 'Jenis Pakaian', Nilai_Parameter: 'Jaket', Inisial: 'JK', Keterangan: 'Jaket Hoodie / Bomber' },
  { Kategori_Parameter: 'Jenis Pakaian', Nilai_Parameter: 'Kaos', Inisial: 'KS', Keterangan: 'Kaos Polos / Sablon' },
  { Kategori_Parameter: 'Jenis Pakaian', Nilai_Parameter: 'Kemeja', Inisial: 'KM', Keterangan: 'Kemeja PDL / Formal' },
  { Kategori_Parameter: 'Kategori Pakaian', Nilai_Parameter: 'Male', Inisial: 'M', Keterangan: 'Pakaian Pria' },
  { Kategori_Parameter: 'Kategori Pakaian', Nilai_Parameter: 'Female', Inisial: 'F', Keterangan: 'Pakaian Wanita' },
  { Kategori_Parameter: 'Kategori Pakaian', Nilai_Parameter: 'Kids', Inisial: 'K', Keterangan: 'Pakaian Anak-anak' },
  { Kategori_Parameter: 'Size', Nilai_Parameter: 'S', Inisial: 'S', Keterangan: 'Small' },
  { Kategori_Parameter: 'Size', Nilai_Parameter: 'M', Inisial: 'M', Keterangan: 'Medium' },
  { Kategori_Parameter: 'Size', Nilai_Parameter: 'L', Inisial: 'L', Keterangan: 'Large' },
  { Kategori_Parameter: 'Size', Nilai_Parameter: 'XL', Inisial: 'XL', Keterangan: 'Extra Large' },
  { Kategori_Parameter: 'Jenis Bahan', Nilai_Parameter: 'Cotton Combed 30s', Inisial: 'CMB30', Keterangan: 'Bahan Kaos Combed 30s' },
  { Kategori_Parameter: 'Jenis Bahan', Nilai_Parameter: 'Cotton Fleece', Inisial: 'FLC', Keterangan: 'Bahan Jaket Fleece' },
  { Kategori_Parameter: 'Jenis Bahan', Nilai_Parameter: 'American Drill', Inisial: 'ADR', Keterangan: 'Bahan Seragam/Kemeja' },
  { Kategori_Parameter: 'Jasa Kirim', Nilai_Parameter: 'JNE', Inisial: 'JNE', Keterangan: 'JNE Express' },
  { Kategori_Parameter: 'Jasa Kirim', Nilai_Parameter: 'SiCepat', Inisial: 'SCP', Keterangan: 'SiCepat Express' },
  { Kategori_Parameter: 'Kategori Biaya Direct', Nilai_Parameter: 'Jahit', Inisial: 'JHT', Keterangan: 'Ongkos Jahit Produksi', Kode_Akun: '5201', Opsi_Direct: 'hpp' },
  { Kategori_Parameter: 'Kategori Biaya Direct', Nilai_Parameter: 'Sablon / Print', Inisial: 'SBL', Keterangan: 'Ongkos Sablon & Printing', Kode_Akun: '5201', Opsi_Direct: 'hpp' },
  { Kategori_Parameter: 'Kategori Biaya Direct', Nilai_Parameter: 'Bordir', Inisial: 'BDR', Keterangan: 'Ongkos Bordir Logo', Kode_Akun: '5201', Opsi_Direct: 'hpp' },
  { Kategori_Parameter: 'Kategori Biaya Direct', Nilai_Parameter: 'Finishing / Packing', Inisial: 'PCK', Keterangan: 'Biaya Aksesoris, Hangtag & Packing', Kode_Akun: '5201', Opsi_Direct: 'hpp' },
  { Kategori_Parameter: 'Kategori Biaya Direct', Nilai_Parameter: 'Obras / Overdeck', Inisial: 'OBR', Keterangan: 'Ongkos Obras & Necci', Kode_Akun: '5201', Opsi_Direct: 'hpp' }
];

export const initialPengadaan: PengadaanItem[] = [];

export const initialOrders: OrderItem[] = [];

export const initialJurnalRows: JurnalRawRow[] = [];

export const initialRoles: DbRole[] = [
  {
    id: 'ROL-01',
    roleName: 'Administrator / Super Admin',
    description: 'Akses penuh ke seluruh sistem, persetujuan user baru, dan konfigurasi master data.',
    permissions: ['ALL']
  },
  {
    id: 'ROL-02',
    roleName: 'Staff Operasional Produksi',
    description: 'Akses input order pakaian, pengadaan bahan, HPP, dan porsi produksi.',
    permissions: ['menu_dashboard', 'menu_order', 'menu_pengadaan', 'action_create']
  },
  {
    id: 'ROL-03',
    roleName: 'Staff Keuangan & Akuntansi',
    description: 'Akses penerimaan kas, pembayaran hutang supplier, invoice piutang, jurnal, dan laporan keuangan.',
    permissions: ['menu_dashboard', 'menu_pembayaran', 'menu_hutang_piutang', 'menu_jurnal', 'menu_laporan', 'action_create']
  },
  {
    id: 'ROL-04',
    roleName: 'Staff Gudang & Bahan',
    description: 'Akses monitoring stok bahan, hasil cutting, dan waste buangan.',
    permissions: ['menu_dashboard', 'menu_pengadaan', 'action_create']
  }
];

export const initialUsers: DbUser[] = [
  {
    id: 'USR-01',
    username: 'admin',
    password: 'admin123',
    name: 'Admin Handry',
    email: 'admin@atra.co.id',
    roleId: 'ROL-01',
    roleName: 'Administrator / Super Admin',
    status: 'APPROVED',
    createdAt: '2026-07-01 08:00:00'
  }
];

export const initialFixedAssets: FixedAsset[] = [];

export const initialMockups: MockupItem[] = [
  {
    id: 'MCK-001',
    nama: 'Kaos Vintage Rock Band 90s',
    kategori: 'Kaos',
    posisiPrint: 'Dada Depan A3',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" rx="16" fill="%230f172a"/><circle cx="150" cy="140" r="85" fill="%23dc2626" opacity="0.85"/><polygon points="150,65 175,120 235,125 190,165 205,225 150,190 95,225 110,165 65,125 125,120" fill="%23fbbf24"/><text x="150" y="145" fill="%23ffffff" font-size="22" font-weight="900" font-family="Impact, sans-serif" letter-spacing="2" text-anchor="middle">ROCK NOISE</text><text x="150" y="170" fill="%23fef08a" font-size="11" font-weight="bold" font-family="sans-serif" text-anchor="middle">VINTAGE TOUR 1994</text><text x="150" y="270" fill="%2394a3b8" font-size="10" font-family="monospace" text-anchor="middle">PLASTISOL DISCHARGE • COMBED 24S</text></svg>',
    deskripsi: 'Sablon plastisol discharge vintage finish 4 warna pada kaos hitam. Tinta ramah setrika.',
    tags: ['kaos', 'vintage', 'rock', 'plastisol', 'hitam'],
    createdAt: '2026-08-01 09:00:00'
  },
  {
    id: 'MCK-002',
    nama: 'Hoodie Oversize Minimalist Typography',
    kategori: 'Jaket',
    posisiPrint: 'Dada Kiri & Punggung A3',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" rx="16" fill="%23334155"/><rect x="40" y="50" width="220" height="200" rx="20" fill="%231e293b"/><text x="150" y="130" fill="%2338bdf8" font-size="24" font-weight="900" font-family="Arial Black, sans-serif" text-anchor="middle">AESTHETIC</text><text x="150" y="155" fill="%23cbd5e1" font-size="12" font-family="sans-serif" letter-spacing="4" text-anchor="middle">STUDIO ARCHIVE</text><line x1="80" y1="175" x2="220" y2="175" stroke="%2338bdf8" stroke-width="2"/><text x="150" y="200" fill="%2394a3b8" font-size="10" font-family="sans-serif" text-anchor="middle">LIMITED EDITION 2026</text><text x="150" y="275" fill="%23cbd5e1" font-size="10" font-family="monospace" text-anchor="middle">COTTON FLEECE 300 GSM</text></svg>',
    deskripsi: 'Hoodie streetwear premium warna abu gelap. Sablon rubber puff timbul presisi.',
    tags: ['hoodie', 'jaket', 'minimalis', 'streetwear', 'fleece'],
    createdAt: '2026-08-05 10:30:00'
  },
  {
    id: 'MCK-003',
    nama: 'Polo Shirt Corporate Executive Logo',
    kategori: 'Polo',
    posisiPrint: 'Dada Kiri (Bordir)',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" rx="16" fill="%23091e3a"/><circle cx="150" cy="135" r="70" fill="none" stroke="%23f59e0b" stroke-width="4"/><polygon points="150,75 195,160 105,160" fill="%23f59e0b"/><text x="150" y="145" fill="%23091e3a" font-size="16" font-weight="bold" font-family="sans-serif" text-anchor="middle">A</text><text x="150" y="225" fill="%23ffffff" font-size="16" font-weight="bold" font-family="Georgia, serif" text-anchor="middle">ATRA EXECUTIVE</text><text x="150" y="245" fill="%23fcd34d" font-size="10" font-family="sans-serif" letter-spacing="2" text-anchor="middle">BORDIR EMAS TAILOR</text></svg>',
    deskripsi: 'Bordir komputer benang emas mengkilap pada polo shirt Lacoste CVC Navy.',
    tags: ['polo', 'bordir', 'corporate', 'kemeja', 'emas'],
    createdAt: '2026-08-10 11:15:00'
  },
  {
    id: 'MCK-004',
    nama: 'Jersey Sport Wave Gradient Sublimation',
    kategori: 'Jersey',
    posisiPrint: 'Fullprint Depan Belakang',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><defs><linearGradient id="grad" x1="0%%" y1="0%%" x2="100%%" y2="100%%"><stop offset="0%%" stop-color="%236366f1"/><stop offset="50%%" stop-color="%23ec4899"/><stop offset="100%%" stop-color="%23f97316"/></linearGradient></defs><rect width="300" height="300" rx="16" fill="url(%23grad)"/><path d="M0,150 Q75,100 150,150 T300,150 L300,300 L0,300 Z" fill="%230f172a" opacity="0.45"/><text x="150" y="130" fill="%23ffffff" font-size="36" font-weight="900" font-family="sans-serif" text-anchor="middle">FC 10</text><text x="150" y="170" fill="%23ffffff" font-size="14" font-weight="bold" font-family="sans-serif" letter-spacing="3" text-anchor="middle">ESPORTS CHAMPION</text><text x="150" y="275" fill="%23f8fafc" font-size="10" font-family="monospace" text-anchor="middle">DRYFIT MILANO FULLPRINT</text></svg>',
    deskripsi: 'Fullprint sublimasi warna gradasi neon cerah untuk jersey futsal/esports bahan Dryfit Milano.',
    tags: ['jersey', 'sublimasi', 'fullprint', 'sport', 'futsal'],
    createdAt: '2026-08-15 14:00:00'
  },
  {
    id: 'MCK-005',
    nama: 'Kaos Japanese Streetwear Sakura Wave',
    kategori: 'Kaos',
    posisiPrint: 'Punggung A3 & Dada Kiri',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" rx="16" fill="%2318181b"/><circle cx="150" cy="140" r="75" fill="%23ef4444"/><circle cx="150" cy="140" r="60" fill="%23fecdd3" opacity="0.9"/><path d="M90,160 Q120,110 150,160 T210,160" stroke="%2318181b" stroke-width="6" fill="none"/><text x="150" y="145" fill="%23991b1b" font-size="18" font-weight="900" font-family="sans-serif" text-anchor="middle">東京 2026</text><text x="150" y="245" fill="%23ffffff" font-size="15" font-weight="bold" font-family="sans-serif" letter-spacing="2" text-anchor="middle">TOKYO SAKURA</text><text x="150" y="270" fill="%23a1a1aa" font-size="10" font-family="monospace" text-anchor="middle">DTF PRINTING • COMBED 30S</text></svg>',
    deskripsi: 'Desain grafis aesthetic jepang teknik DTF printing tajam & elastis pada kaos Combed 30s.',
    tags: ['kaos', 'dtf', 'jepang', 'sakura', 'streetwear'],
    createdAt: '2026-08-20 16:20:00'
  },
  {
    id: 'MCK-006',
    nama: 'Jaket Coach Windbreaker Typography',
    kategori: 'Jaket',
    posisiPrint: 'Punggung Atas (Sablon)',
    imageUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" rx="16" fill="%23064e3b"/><rect x="35" y="45" width="230" height="210" rx="14" fill="%23022c22" stroke="%2334d399" stroke-width="2"/><text x="150" y="115" fill="%2334d399" font-size="20" font-weight="900" font-family="sans-serif" text-anchor="middle">COACH JACKET</text><text x="150" y="150" fill="%23ffffff" font-size="28" font-weight="900" font-family="Impact, sans-serif" letter-spacing="3" text-anchor="middle">ATRA ATHLETICS</text><text x="150" y="185" fill="%23a7f3d0" font-size="11" font-family="sans-serif" text-anchor="middle">TASLAN WATERPROOF • REFLECTIVE</text><line x1="60" y1="205" x2="240" y2="205" stroke="%2334d399" stroke-width="2"/><text x="150" y="275" fill="%236ee7b7" font-size="10" font-family="monospace" text-anchor="middle">PARASUT TASLAN • SABLON REFLEKTIF</text></svg>',
    deskripsi: 'Jaket coach parasut taslan anti air. Sablon sablon reflektif menyala terkena cahaya lampu.',
    tags: ['jaket', 'coach', 'taslan', 'reflektif', 'waterproof'],
    createdAt: '2026-08-25 13:40:00'
  }
];


