const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const dataDir = path.join(__dirname, '..', 'data_migrasi');
const fileCoa = path.join(dataDir, 'Template_1_Daftar_Akun_CoA_SAK.xlsx');
const filePengadaan = path.join(dataDir, 'Template_2_Pengadaan_Bahan_Baku_31Okt2026.xlsx');
const fileBJ = path.join(dataDir, 'Template_3_Stok_Barang_Jadi_31Okt2026.xlsx');
const fileJurnal = path.join(dataDir, 'Template_5_Jurnal_SaldoAwal_31Okt2026_YTD_Lengkap.xlsx');

// 1. Read CoA
const wbCoa = XLSX.readFile(fileCoa);
const rawCoa = XLSX.utils.sheet_to_json(wbCoa.Sheets[wbCoa.SheetNames[0]]);
const akuns = [];
rawCoa.forEach(r => {
  const isHeader = String(r.Tipe_Akun).toLowerCase().includes('header');
  const parentKodeVal = r.Parent_Kode ? String(r.Parent_Kode).trim() : '';
  let computedLevel = 1;
  if (parentKodeVal) {
    const parent = akuns.find(a => a.kode === parentKodeVal);
    computedLevel = parent ? (parent.level || 1) + 1 : 2;
  }
  akuns.push({
    kode: String(r.Kode_Akun).trim(),
    nama: String(r.Nama_Akun).trim(),
    kategori: r.Kategori,
    posLaporan: r.Pos_Laporan,
    saldoNormal: r.Saldo_Normal,
    headerDetail: isHeader ? 'Header' : 'Detail',
    parentKode: parentKodeVal,
    level: computedLevel
  });
});

// 2. Read Pengadaan
const wbPgd = XLSX.readFile(filePengadaan);
const rawPgd = XLSX.utils.sheet_to_json(wbPgd.Sheets[wbPgd.SheetNames[0]]);
const pengadaans = rawPgd.map((r) => ({
  Kode_Bahan: String(r.Kode_Bahan).trim(),
  Tgl_Pengadaan: r.Tgl_Pengadaan || '2026-10-29',
  Supplier: r.Supplier || 'PO gereja',
  Jenis_Bahan: r.Jenis_Bahan || 'Kain Kaos',
  Kategori_Pakaian: r.Kategori_Pakaian || 'Kaos',
  Nominal_Porsi: Number(r.Nominal_Pembelian) || 813000,
  Jml_Cutting_Pcs: Number(r.Jml_Cutting_Pcs) || 30,
  Size: r.Size || 'ALL',
  Berat: Number(r.Berat_Kg) || 8.5,
  Waste: Number(r.Waste_Kg) || 0.5,
  Harga_Per_Pcs: Number(r.Harga_Per_Pcs) || 27100,
  Metode_Bayar: r.Metode_Bayar || 'tunai',
  Status: r.Status || 'Selesai'
}));

// 3. Read Barang Jadi
const wbBJ = XLSX.readFile(fileBJ);
const rawBJ = XLSX.utils.sheet_to_json(wbBJ.Sheets[wbBJ.SheetNames[0]]);
const barangJadis = rawBJ.map((r, idx) => ({
  id: `BJ-MIG-${String(idx + 1).padStart(4, '0')}`,
  kodeBarang: String(r.Kode_Barang).trim(),
  namaBarang: String(r.Nama_Barang).trim(),
  kategori: r.Kategori || 'Kaos',
  size: r.Size || 'L',
  supplier: r.Supplier || '-',
  stok: Number(r.Stok_Awal) || 0,
  hargaBeli: Number(r.Harga_Beli) || 0,
  hargaJual: Number(r.Harga_Jual) || 0,
  minStok: Number(r.Min_Stok) || 5,
  keterangan: r.Keterangan || '',
  createdAt: '2026-10-31T00:00:00.000Z'
}));

// 4. Cutting Setengah Jadi
const cuttings = [
  {
    id: 'CUT-20261030-SPANDEK-F',
    kodeCutting: 'CUT-20261030-SPANDEK',
    tglCutting: '2026-10-30',
    kodeBahan: 'PGD-20261029-KAOS',
    supplier: 'PO gereja',
    jenisBahan: 'spandek',
    jenisPakaian: 'Kaos',
    sizes: [{ size: 'M', qty: 4, berat: 0.8, waste: 0.05 }],
    totalQtyPcs: 4,
    totalBeratKg: 0.8,
    totalWasteKg: 0.05,
    nominalCutting: 185714.29,
    kodeAkunSetengahJadi: '1105.02',
    createdAt: '2026-10-30T00:00:00.000Z'
  },
  {
    id: 'CUT-20261030-BARBARA-F',
    kodeCutting: 'CUT-20261030-BARBARA',
    tglCutting: '2026-10-30',
    kodeBahan: 'PGD-20261029-KAOS',
    supplier: 'PO gereja',
    jenisBahan: 'barbara',
    jenisPakaian: 'Kemeja',
    sizes: [{ size: 'M', qty: 39, berat: 7.8, waste: 0.3 }],
    totalQtyPcs: 39,
    totalBeratKg: 7.8,
    totalWasteKg: 0.3,
    nominalCutting: 2178750.00,
    kodeAkunSetengahJadi: '1105.02',
    createdAt: '2026-10-30T00:00:00.000Z'
  },
  {
    id: 'CUT-20261030-TERRY-F',
    kodeCutting: 'CUT-20261030-TERRY',
    tglCutting: '2026-10-30',
    kodeBahan: 'PGD-20261029-KAOS',
    supplier: 'PO gereja',
    jenisBahan: 'baby terry',
    jenisPakaian: 'Sweater',
    sizes: [{ size: 'L', qty: 2, berat: 0.9, waste: 0.05 }],
    totalQtyPcs: 2,
    totalBeratKg: 0.9,
    totalWasteKg: 0.05,
    nominalCutting: 80080.00,
    kodeAkunSetengahJadi: '1105.02',
    createdAt: '2026-10-30T00:00:00.000Z'
  },
  {
    id: 'CUT-20261030-BYCEL-M',
    kodeCutting: 'CUT-20261030-BYCEL',
    tglCutting: '2026-10-30',
    kodeBahan: 'PGD-20261029-KAOS',
    supplier: 'PO gereja',
    jenisBahan: 'bycel',
    jenisPakaian: 'Kaos',
    sizes: [{ size: 'L', qty: 6, berat: 1.5, waste: 0.1 }],
    totalQtyPcs: 6,
    totalBeratKg: 1.5,
    totalWasteKg: 0.1,
    nominalCutting: 360360.00,
    kodeAkunSetengahJadi: '1105.02',
    createdAt: '2026-10-30T00:00:00.000Z'
  }
];

// 5. Read Jurnal YTD
const wbJrn = XLSX.readFile(fileJurnal);
const rawJrn = XLSX.utils.sheet_to_json(wbJrn.Sheets[wbJrn.SheetNames[0]]);
const jurnals = rawJrn.map((r, idx) => ({
  id: `JRN-20261031-SALDOAWAL-${r.Kode_Akun}-${idx}`,
  idJurnal: 'JRN-20261031-SALDOAWAL',
  timestamp: '2026-10-31T23:59:59.000Z',
  tanggal: '2026-10-31',
  keterangan: r.Keterangan || 'Saldo Awal YTD per 31 Okt 2026',
  kodeAkun: String(r.Kode_Akun).trim(),
  namaAkun: String(r.Nama_Akun).trim(),
  debit: Number(r.Debit) || 0,
  kredit: Number(r.Kredit) || 0,
  referensi: 'SALDO_AWAL_YTD',
  tipeJurnal: 'SALDO_AWAL'
}));

// Output file content
const fileContent = `// Berkas Resmi Data Migrasi per 31 Oktober 2026 (Auto-generated)
import { AkunItem, PengadaanItem, BarangJadiItem, CuttingItem, JurnalRawRow } from '../types';

export const MIGRASI_AKUN: AkunItem[] = ${JSON.stringify(akuns, null, 2)};

export const MIGRASI_PENGADAAN: PengadaanItem[] = ${JSON.stringify(pengadaans, null, 2)};

export const MIGRASI_BARANG_JADI: BarangJadiItem[] = ${JSON.stringify(barangJadis, null, 2)};

export const MIGRASI_CUTTING: CuttingItem[] = ${JSON.stringify(cuttings, null, 2)};

export const MIGRASI_JURNAL: JurnalRawRow[] = ${JSON.stringify(jurnals, null, 2)};
`;

const destPath = path.join(__dirname, '..', 'src', 'data', 'migrasiData31Okt2026.ts');
fs.writeFileSync(destPath, fileContent, 'utf-8');
console.log('Migrasi Data TS successfully generated at:', destPath);
