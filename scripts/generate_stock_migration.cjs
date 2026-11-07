const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const outDir = path.join(__dirname, '..', 'data_migrasi');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// =========================================================================
// 1. DATA PENGADAAN BAHAN UTAMA (BELUM CUTTING) -> Rp 813.000
// =========================================================================
const pengadaanData = [
  {
    Kode_Bahan: 'PGD-20261029-KAOS',
    Tgl_Pengadaan: '2026-10-29',
    Supplier: 'PO gereja',
    Jenis_Bahan: 'Kain Kaos (PO gereja)',
    Kategori_Pakaian: 'Kaos',
    Nominal_Pembelian: 813000,
    Jml_Cutting_Pcs: 30, // Estimasi pcs potong
    Size: 'ALL',
    Berat_Kg: 8.5,
    Waste_Kg: 0.5,
    Harga_Per_Pcs: 27100,
    Metode_Bayar: 'tunai',
    Status: 'Selesai'
  }
];

const wbPengadaan = XLSX.utils.book_new();
const wsPengadaan = XLSX.utils.json_to_sheet(pengadaanData);
XLSX.utils.book_append_sheet(wbPengadaan, wsPengadaan, 'Stok_Bahan_Mentah');
const filePengadaan = path.join(outDir, 'Template_2_Pengadaan_Bahan_Baku_31Okt2026.xlsx');
XLSX.writeFile(wbPengadaan, filePengadaan);
console.log('File Pengadaan Created:', filePengadaan);

// =========================================================================
// 2. DATA BARANG SETENGAH JADI (HASIL CUTTING SO) -> Rp 2.804.904,29
// =========================================================================
const cuttingData = [
  {
    No: 1,
    Kode_Cutting: 'CUT-20261030-SPANDEK-F',
    Nama_Bahan: 'spandek',
    Jenis_Produk: 'kaos',
    Gender: 'female',
    Harga_Beli_Bahan: 325000,
    Total_Potong: 7,
    Harga_Satuan_HPP: 46428.57,
    Stok_Fisik_SO_Pcs: 4,
    Nilai_Persediaan_SO: 185714.29,
    Keterangan: 'Hasil SO Fisik 4 Pcs (Selisih -3 dari cutting 7)'
  },
  {
    No: 2,
    Kode_Cutting: 'CUT-20261030-BARBARA-F',
    Nama_Bahan: 'barbara',
    Jenis_Produk: 'kemeja',
    Gender: 'female',
    Harga_Beli_Bahan: 1452500,
    Total_Potong: 26,
    Harga_Satuan_HPP: 55865.38,
    Stok_Fisik_SO_Pcs: 39,
    Nilai_Persediaan_SO: 2178750.00,
    Keterangan: 'Hasil SO Fisik 39 Pcs (Selisih +13 dari cutting 26)'
  },
  {
    No: 3,
    Kode_Cutting: 'CUT-20261030-TERRY-F',
    Nama_Bahan: 'baby terry',
    Jenis_Produk: 'sweater',
    Gender: 'female',
    Harga_Beli_Bahan: 200200,
    Total_Potong: 5,
    Harga_Satuan_HPP: 40040.00,
    Stok_Fisik_SO_Pcs: 2,
    Nilai_Persediaan_SO: 80080.00,
    Keterangan: 'Hasil SO Fisik 2 Pcs'
  },
  {
    No: 4,
    Kode_Cutting: 'CUT-20261030-BYCEL-M',
    Nama_Bahan: 'bycel',
    Jenis_Produk: 'kaos',
    Gender: 'male',
    Harga_Beli_Bahan: 1141140,
    Total_Potong: 19,
    Harga_Satuan_HPP: 60060.00,
    Stok_Fisik_SO_Pcs: 6,
    Nilai_Persediaan_SO: 360360.00,
    Keterangan: 'Hasil SO Fisik 6 Pcs'
  }
];

let totCuttingSO = 0;
cuttingData.forEach(c => totCuttingSO += c.Nilai_Persediaan_SO);
console.log('Total Nilai Cutting SO:', totCuttingSO.toFixed(2));

const wbCutting = XLSX.utils.book_new();
const wsCutting = XLSX.utils.json_to_sheet(cuttingData);
XLSX.utils.book_append_sheet(wbCutting, wsCutting, 'Stok_Cutting_Setengah_Jadi');
const fileCutting = path.join(outDir, 'Template_Stok_Cutting_Setengah_Jadi_31Okt2026.xlsx');
XLSX.writeFile(wbCutting, fileCutting);
console.log('File Cutting Created:', fileCutting);

// =========================================================================
// 3. DATA BARANG JADI (MASKARDI + MIM) -> Rp 14.833.000,00
//    (Maskardi: Rp 10.818.500 + MIM: Rp 4.014.500)
// =========================================================================
const barangJadiData = [
  // --- BRAND MASKARDI (MALE) ---
  {
    Kode_Barang: 'BJ-MSK-M-001',
    Nama_Barang: 'Kaos Bycell (Male) - Maskardi',
    Kategori: 'Kaos',
    Size: 'L',
    Supplier: 'Maskardi Workshop',
    Stok_Awal: 60,
    Harga_Beli: 84000, // HPP per pcs
    Harga_Jual: 135000,
    Min_Stok: 10,
    Keterangan: 'Male - Bahan 50k, Print 25k, Jahit 9k (Maskardi)'
  },
  {
    Kode_Barang: 'BJ-MSK-M-002',
    Nama_Barang: 'Kaos Double Polka (Male) - Maskardi',
    Kategori: 'Kaos',
    Size: 'L',
    Supplier: 'Maskardi Workshop',
    Stok_Awal: 30,
    Harga_Beli: 54000,
    Harga_Jual: 95000,
    Min_Stok: 5,
    Keterangan: 'Male - Bahan 20k, Print 25k, Jahit 9k (Maskardi)'
  },
  {
    Kode_Barang: 'BJ-MSK-M-003',
    Nama_Barang: 'Kaos Double-Sleeve (Male) - Maskardi',
    Kategori: 'Kaos',
    Size: 'XL',
    Supplier: 'Maskardi Workshop',
    Stok_Awal: 3,
    Harga_Beli: 91000,
    Harga_Jual: 155000,
    Min_Stok: 2,
    Keterangan: 'Male - Bahan 55k, Print 25k, Jahit 11k (Maskardi)'
  },
  {
    Kode_Barang: 'BJ-MSK-M-004',
    Nama_Barang: 'Jaket (Male) - Maskardi',
    Kategori: 'Jaket',
    Size: 'L',
    Supplier: 'Maskardi Workshop',
    Stok_Awal: 9,
    Harga_Beli: 96500,
    Harga_Jual: 175000,
    Min_Stok: 2,
    Keterangan: 'Male - Bahan 45k, Print 25k, Jahit 17.5k, Acc 9k (Maskardi)'
  },

  // --- BRAND MASKARDI (FEMALE) ---
  {
    Kode_Barang: 'BJ-MSK-F-001',
    Nama_Barang: 'Kaos (Female) - Maskardi',
    Kategori: 'Kaos',
    Size: 'M',
    Supplier: 'Maskardi Workshop',
    Stok_Awal: 23,
    Harga_Beli: 59000,
    Harga_Jual: 99000,
    Min_Stok: 5,
    Keterangan: 'Female - Bahan 25k, Print 25k, Jahit 9k (Maskardi)'
  },
  {
    Kode_Barang: 'BJ-MSK-F-002',
    Nama_Barang: 'Kemeja (Female) - Maskardi',
    Kategori: 'Kemeja',
    Size: 'M',
    Supplier: 'Maskardi Workshop',
    Stok_Awal: 23,
    Harga_Beli: 66000,
    Harga_Jual: 120000,
    Min_Stok: 5,
    Keterangan: 'Female - Bahan 27.5k, Print 25k, Jahit 11k, Acc 2.5k (Maskardi)'
  },
  {
    Kode_Barang: 'BJ-MSK-F-003',
    Nama_Barang: 'Sweater (Female) - Maskardi',
    Kategori: 'Sweater',
    Size: 'L',
    Supplier: 'Maskardi Workshop',
    Stok_Awal: 2,
    Harga_Beli: 71000,
    Harga_Jual: 135000,
    Min_Stok: 2,
    Keterangan: 'Female - Bahan 30k, Print 25k, Jahit 11k, Acc 5k (Maskardi)'
  },

  // --- STORE METRO INDAH MALL (MIM) - MALE ---
  {
    Kode_Barang: 'BJ-MIM-M-001',
    Nama_Barang: 'Kaos (Male) - Store MIM',
    Kategori: 'Kaos',
    Size: 'L',
    Supplier: 'Store Metro Indah Mall',
    Stok_Awal: 30,
    Harga_Beli: 84000,
    Harga_Jual: 135000,
    Min_Stok: 5,
    Keterangan: 'Male - Bahan 50k, Print 25k, Jahit 9k (MIM)'
  },
  {
    Kode_Barang: 'BJ-MIM-M-002',
    Nama_Barang: 'Jaket (Male) - Store MIM',
    Kategori: 'Jaket',
    Size: 'XL',
    Supplier: 'Store Metro Indah Mall',
    Stok_Awal: 1,
    Harga_Beli: 96500,
    Harga_Jual: 175000,
    Min_Stok: 1,
    Keterangan: 'Male - Bahan 45k, Print 25k, Jahit 17.5k, Acc 9k (MIM)'
  },

  // --- STORE METRO INDAH MALL (MIM) - FEMALE ---
  {
    Kode_Barang: 'BJ-MIM-F-001',
    Nama_Barang: 'Kaos (Female) - Store MIM',
    Kategori: 'Kaos',
    Size: 'M',
    Supplier: 'Store Metro Indah Mall',
    Stok_Awal: 10,
    Harga_Beli: 59000,
    Harga_Jual: 99000,
    Min_Stok: 3,
    Keterangan: 'Female - Bahan 25k, Print 25k, Jahit 9k (MIM)'
  },
  {
    Kode_Barang: 'BJ-MIM-F-002',
    Nama_Barang: 'Kemeja (Female) - Store MIM',
    Kategori: 'Kemeja',
    Size: 'M',
    Supplier: 'Store Metro Indah Mall',
    Stok_Awal: 10,
    Harga_Beli: 66000,
    Harga_Jual: 120000,
    Min_Stok: 3,
    Keterangan: 'Female - Bahan 27.5k, Print 25k, Jahit 11k, Acc 2.5k (MIM)'
  },
  {
    Kode_Barang: 'BJ-MIM-F-003',
    Nama_Barang: 'Sweater (Female) - Store MIM',
    Kategori: 'Sweater',
    Size: 'L',
    Supplier: 'Store Metro Indah Mall',
    Stok_Awal: 2,
    Harga_Beli: 74000,
    Harga_Jual: 140000,
    Min_Stok: 1,
    Keterangan: 'Female - Bahan 30k, Print 25k, Jahit 11k, Acc 8k (MIM)'
  }
];

let totQtyBJ = 0, totValBJ = 0;
let totMaskardiVal = 0, totMIMVal = 0;
barangJadiData.forEach(b => {
  totQtyBJ += b.Stok_Awal;
  const val = b.Stok_Awal * b.Harga_Beli;
  totValBJ += val;
  if (b.Kode_Barang.includes('MSK')) totMaskardiVal += val;
  if (b.Kode_Barang.includes('MIM')) totMIMVal += val;
});

console.log('=== VERIFIKASI STOK BARANG JADI ===');
console.log('Total Pcs Barang Jadi  :', totQtyBJ, 'Pcs');
console.log('Subtotal Nilai Maskardi:', totMaskardiVal.toLocaleString('id-ID'));
console.log('Subtotal Nilai MIM     :', totMIMVal.toLocaleString('id-ID'));
console.log('Total Nilai Barang Jadi:', totValBJ.toLocaleString('id-ID'));

const wbBJ = XLSX.utils.book_new();
const wsBJ = XLSX.utils.json_to_sheet(barangJadiData);
XLSX.utils.book_append_sheet(wbBJ, wsBJ, 'Stok_Barang_Jadi');
const fileBJ = path.join(outDir, 'Template_3_Stok_Barang_Jadi_31Okt2026.xlsx');
XLSX.writeFile(wbBJ, fileBJ);
console.log('File Barang Jadi Created:', fileBJ);

