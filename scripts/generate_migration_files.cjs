const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const outDir = path.join(__dirname, '..', 'data_migrasi');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// -------------------------------------------------------------------------
// 2. DATA JURNAL SALDO AWAL TAHUN BERJALAN YTD (CUT-OFF 31 OKTOBER 2026)
//    Mencakup Neraca (1xxx, 2xxx, 3xxx) + Pendapatan (4xxx) + HPP & Biaya (5xxx)
// -------------------------------------------------------------------------
const jurnalId = 'JRN-20261031-SALDOAWAL';
const tgl = '2026-10-31';
const ref = 'SALDO_AWAL_YTD';

const saldoAwalData = [
  // --- ASET LANCAR (DEBIT) ---
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Kas Kecil Operasional', Kode_Akun: '1101.01', Nama_Akun: 'Kas Kecil Operasional', Debit: 357401, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Kas Kecil (Gang Misbah)', Kode_Akun: '1101.02', Nama_Akun: 'Kas Kecil (Workshop Gang Misbah)', Debit: 18000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Bank Seabank Operasional', Kode_Akun: '1102', Nama_Akun: 'Bank Seabank Operasional', Debit: 47925, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Bank BCA Operasional', Kode_Akun: '1103', Nama_Akun: 'Bank BCA Operasional', Debit: 3213895, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Piutang Usaha Reseller', Kode_Akun: '1104.01', Nama_Akun: 'Piutang Usaha Reseller', Debit: 10504389, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Piutang Usaha Grosir & Custom', Kode_Akun: '1104.02', Nama_Akun: 'Piutang Usaha Grosir & Custom', Debit: 36000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Piutang TikTok Shop (Escrow TikTok)', Kode_Akun: '1104.04', Nama_Akun: 'Piutang TikTok Shop (Escrow TikTok)', Debit: 4161264, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Piutang Non-Escrow TikTok / Tagihan', Kode_Akun: '1104.05', Nama_Akun: 'Piutang Non-Escrow TikTok / Tagihan', Debit: 3402674, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Persediaan Bahan Baku (Kain & Benang)', Kode_Akun: '1105.01', Nama_Akun: 'Persediaan Bahan Baku (Kain & Benang)', Debit: 813000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Persediaan Barang Setengah Jadi (Cutting)', Kode_Akun: '1105.02', Nama_Akun: 'Persediaan Barang Setengah Jadi (Hasil Cutting)', Debit: 2804904.29, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Persediaan Barang Dalam Proses (BDP)', Kode_Akun: '1105.03', Nama_Akun: 'Persediaan Barang Dalam Proses (BDP)', Debit: 1401239, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Persediaan Barang Jadi - Maskardi', Kode_Akun: '1105.04.01', Nama_Akun: 'Persediaan Barang Jadi - Maskardi', Debit: 10818500, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Persediaan Barang Jadi - MIM', Kode_Akun: '1105.04.02', Nama_Akun: 'Persediaan Barang Jadi - MIM', Debit: 4014500, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Piutang Karyawan (Kas Bon)', Kode_Akun: '1106.01', Nama_Akun: 'Piutang Karyawan (Kas Bon)', Debit: 1019683, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Piutang Lain-lain & Tagihan', Kode_Akun: '1106.02', Nama_Akun: 'Piutang Lain-lain & Tagihan', Debit: 400000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Biaya Dibayar di Muka / Project Berjalan', Kode_Akun: '1106.03', Nama_Akun: 'Biaya Dibayar di Muka / Project Berjalan', Debit: 408000, Kredit: 0, Referensi: ref },

  // --- ASET TETAP & AKUMULASI PENYUSUTAN ---
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Saldo Awal Peralatan, Mesin & Kendaraan Gol. 1', Kode_Akun: '1201', Nama_Akun: 'Peralatan, Mesin & Kendaraan Gol. 1', Debit: 5655972, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Akumulasi Penyusutan Aset Tetap Gol. 1', Kode_Akun: '1202', Nama_Akun: 'Akumulasi Penyusutan Aset Tetap', Debit: 0, Kredit: 213791, Referensi: ref },

  // --- KEWAJIBAN (KREDIT) ---
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Titipan Dana Transaksi Bank', Kode_Akun: '2104', Nama_Akun: 'Titipan Dana Transaksi Bank', Debit: 0, Kredit: 90000, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Uang Muka Penjualan / DP Pelanggan', Kode_Akun: '2105', Nama_Akun: 'Uang Muka Penjualan / DP Pelanggan', Debit: 0, Kredit: 1670000, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Hutang Pembelian Mesin & Inventaris', Kode_Akun: '2201', Nama_Akun: 'Hutang Pembelian Mesin & Inventaris', Debit: 0, Kredit: 3838308, Referensi: ref },

  // --- EKUITAS (KREDIT) ---
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Modal Pemilik Disetor Awal', Kode_Akun: '3101', Nama_Akun: 'Modal Pemilik', Debit: 0, Kredit: 50000000, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Modal Pinjaman Pemilik', Kode_Akun: '3102', Nama_Akun: 'Modal Pinjaman Pemilik', Debit: 0, Kredit: 15240000, Referensi: ref },

  // --- PENDAPATAN (KREDIT) ---
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Pendapatan Penjualan - TikTok Shop YTD', Kode_Akun: '4101', Nama_Akun: 'Pendapatan Penjualan - TikTok Shop', Debit: 0, Kredit: 51764194, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Pendapatan Penjualan - Shopee YTD', Kode_Akun: '4102', Nama_Akun: 'Pendapatan Penjualan - Shopee', Debit: 0, Kredit: 34951983, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Pendapatan Penjualan - Grosir & Custom YTD', Kode_Akun: '4103', Nama_Akun: 'Pendapatan Penjualan - Grosir & Custom', Debit: 0, Kredit: 31445000, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Pendapatan Penjualan - Satuan Custom YTD', Kode_Akun: '4104', Nama_Akun: 'Pendapatan Penjualan - Satuan Custom', Debit: 0, Kredit: 1010000, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Pendapatan Penjualan - Satuan Retail YTD', Kode_Akun: '4105', Nama_Akun: 'Pendapatan Penjualan - Satuan Retail', Debit: 0, Kredit: 775000, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Pendapatan Jasa Sablon & Print DTF YTD', Kode_Akun: '4106', Nama_Akun: 'Pendapatan Jasa Sablon & Print DTF', Debit: 0, Kredit: 140000, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Pendapatan Jasa Giro & Bunga Bank YTD', Kode_Akun: '4201', Nama_Akun: 'Pendapatan Jasa Giro & Bunga Bank', Debit: 0, Kredit: 9879, Referensi: ref },

  // --- HPP & BIAYA PRODUKSI (DEBIT) ---
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Bahan Baku Utama (HPP) YTD', Kode_Akun: '5101', Nama_Akun: 'Beban Pokok Penjualan (HPP Bahan Baku Utama)', Debit: 40796035.71, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Bahan Pelengkap & Aksesoris YTD', Kode_Akun: '5102', Nama_Akun: 'Biaya Bahan Pelengkap & Aksesoris', Debit: 1131440, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya RIB & Kerah Pakaian YTD', Kode_Akun: '5103', Nama_Akun: 'Biaya RIB & Kerah Pakaian', Debit: 681800, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Bur Jaket / Sweater YTD', Kode_Akun: '5104', Nama_Akun: 'Biaya Bur Jaket / Sweater', Debit: 1597460, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Kertas Packing & Tissue YTD', Kode_Akun: '5105', Nama_Akun: 'Biaya Kertas Packing & Tissue', Debit: 1880000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Produksi - Ongkos Print & Sablon YTD', Kode_Akun: '5201', Nama_Akun: 'Biaya Produksi - Ongkos Print & Sablon', Debit: 19697031, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Produksi - Cetak DTF YTD', Kode_Akun: '5202', Nama_Akun: 'Biaya Produksi - Cetak DTF', Debit: 457000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Produksi - Ongkos Jahit YTD', Kode_Akun: '5203', Nama_Akun: 'Biaya Produksi - Ongkos Jahit', Debit: 10486500, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Aksesoris Resleting YTD', Kode_Akun: '5204', Nama_Akun: 'Biaya Aksesoris Resleting', Debit: 568000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Jasa Lubang Kancing YTD', Kode_Akun: '5205', Nama_Akun: 'Biaya Jasa Lubang Kancing', Debit: 455000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Produksi - Ongkos Potong (Cutting) YTD', Kode_Akun: '5206', Nama_Akun: 'Biaya Produksi - Ongkos Potong (Cutting)', Debit: 727000, Kredit: 0, Referensi: ref },

  // --- BEBAN OPERASIONAL (DEBIT) ---
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Pembuatan Sampel YTD', Kode_Akun: '5301', Nama_Akun: 'Biaya Pembuatan Sampel', Debit: 25000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Plastik & Packaging Pengiriman YTD', Kode_Akun: '5302', Nama_Akun: 'Biaya Plastik & Packaging Pengiriman', Debit: 1426273, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Promosi & Iklan Marketplace YTD', Kode_Akun: '5303', Nama_Akun: 'Biaya Promosi & Iklan Marketplace', Debit: 2860650, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Insentif & Komisi Penjualan YTD', Kode_Akun: '5304', Nama_Akun: 'Biaya Insentif & Komisi Penjualan', Debit: 3498000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Beban Gaji & Upah Karyawan YTD', Kode_Akun: '5401', Nama_Akun: 'Beban Gaji & Upah Karyawan', Debit: 37613000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Beban Lembur Karyawan YTD', Kode_Akun: '5402', Nama_Akun: 'Beban Lembur Karyawan', Debit: 720000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Pemeliharaan Komputer & IT YTD', Kode_Akun: '5501', Nama_Akun: 'Biaya Pemeliharaan Komputer & IT', Debit: 574000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Pemeliharaan Mesin Konveksi YTD', Kode_Akun: '5502', Nama_Akun: 'Biaya Pemeliharaan Mesin Konveksi', Debit: 915000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Pemeliharaan Kendaraan YTD', Kode_Akun: '5503', Nama_Akun: 'Biaya Pemeliharaan Kendaraan', Debit: 140000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Beban Penyusutan Inventaris & Mesin Gol. 1 YTD', Kode_Akun: '5601', Nama_Akun: 'Beban Penyusutan Inventaris & Mesin Gol. 1', Debit: 213791, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Konsumsi & Snack Karyawan YTD', Kode_Akun: '5701', Nama_Akun: 'Biaya Konsumsi & Snack Karyawan', Debit: 129000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Listrik PLN YTD', Kode_Akun: '5702', Nama_Akun: 'Biaya Listrik PLN', Debit: 6247580, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Internet & WiFi Kantor YTD', Kode_Akun: '5703', Nama_Akun: 'Biaya Internet & WiFi Kantor', Debit: 2024490, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Alat Tulis Kantor (ATK) YTD', Kode_Akun: '5704', Nama_Akun: 'Biaya Alat Tulis Kantor (ATK)', Debit: 1341600, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Bahan Bakar (Bensin) YTD', Kode_Akun: '5705', Nama_Akun: 'Biaya Bahan Bakar (Bensin)', Debit: 740000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Perlengkapan Komputer YTD', Kode_Akun: '5706', Nama_Akun: 'Biaya Perlengkapan Komputer', Debit: 257500, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Aktiva Perlengkapan Non-Inventaris YTD', Kode_Akun: '5707', Nama_Akun: 'Biaya Aktiva Perlengkapan Non-Inventaris', Debit: 1293601, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Transportasi & Ekspedisi Pengiriman YTD', Kode_Akun: '5708', Nama_Akun: 'Biaya Transportasi & Ekspedisi Pengiriman', Debit: 1790400, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Parkir & Tol YTD', Kode_Akun: '5709', Nama_Akun: 'Biaya Parkir & Tol', Debit: 47000, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Administrasi Bank YTD', Kode_Akun: '5710', Nama_Akun: 'Biaya Administrasi Bank', Debit: 107800, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Rapat & Koordinasi YTD', Kode_Akun: '5711', Nama_Akun: 'Biaya Rapat & Koordinasi', Debit: 296400, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Biaya Bunga & Layanan Pinjaman YTD', Kode_Akun: '5712', Nama_Akun: 'Biaya Bunga & Layanan Pinjaman', Debit: 8644, Kredit: 0, Referensi: ref },
  { No_Jurnal: jurnalId, Tanggal: tgl, Keterangan: 'Beban Operasional Lainnya YTD', Kode_Akun: '5899', Nama_Akun: 'Beban Operasional Lainnya', Debit: 1323813, Kredit: 0, Referensi: ref }
];

// Hitung total Debit & Kredit untuk memastikan balance
let totD = 0, totK = 0;
saldoAwalData.forEach(r => {
  totD += r.Debit;
  totK += r.Kredit;
});
console.log('=== VERIFIKASI KESEIMBANGAN JURNAL SALDO AWAL YTD ===');
console.log('Total Baris Jurnal:', saldoAwalData.length);
console.log('Total Debit       :', totD.toLocaleString('id-ID', { minimumFractionDigits: 2 }));
console.log('Total Kredit      :', totK.toLocaleString('id-ID', { minimumFractionDigits: 2 }));
console.log('Selisih (D - K)   :', (totD - totK).toFixed(2));

// Buat Workbook Saldo Awal YTD
const wbSaldo = XLSX.utils.book_new();
const wsSaldo = XLSX.utils.json_to_sheet(saldoAwalData);
XLSX.utils.book_append_sheet(wbSaldo, wsSaldo, 'Saldo_Awal_YTD_31Okt2026');

let fileSaldo = path.join(outDir, 'Template_5_Jurnal_SaldoAwal_31Okt2026.xlsx');
try {
  XLSX.writeFile(wbSaldo, fileSaldo);
  console.log('File 2 (YTD Lengkap) Created:', fileSaldo);
} catch (e) {
  if (e.code === 'EBUSY') {
    fileSaldo = path.join(outDir, 'Template_5_Jurnal_SaldoAwal_31Okt2026_YTD_Lengkap.xlsx');
    XLSX.writeFile(wbSaldo, fileSaldo);
    console.log('File 2 (YTD Lengkap) Created with new name because old file was open in Excel:', fileSaldo);
  } else {
    throw e;
  }
}
