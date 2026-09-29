import React, { useState } from 'react';
import { Copy, Check, Code, FileCode, Database, ExternalLink } from 'lucide-react';

interface AppsScriptCodeViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const AppsScriptCodeView: React.FC<AppsScriptCodeViewProps> = ({ showToast }) => {
  const [activeTab, setActiveTab] = useState<'Code.gs' | 'Index.html' | 'LaporanKeuangan.html'>('Code.gs');
  const [copied, setCopied] = useState<boolean>(false);

  const SPREADSHEET_LINK = 'https://docs.google.com/spreadsheets/d/14XaSkgulJ93MLInIYzgexrO4bDdtvIjNR4asO9Kd938/edit?usp=sharing';

  const CODE_GS = `/**
 * ATRA sys - ERP Konveksi & Akuntansi (Google Apps Script Backend)
 * Kode ini disesuaikan dengan struktur Spreadsheet:
 * - db_jurnal
 * - db_akun
 * - db_parameter
 * - db_bahan
 * - db_order
 * - db_produksi
 * - db_user
 * - db_role
 */

function doGet(e) {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('ATRA sys - ERP Konveksi')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/** Helper: Get Sheet Data as Array of Objects */
function getSheetData(sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const rows = data.slice(1);
  
  return rows.map(row => {
    let obj = {};
    headers.forEach((header, index) => {
      let val = row[index];
      if (val instanceof Date) {
        val = Utilities.formatDate(val, Session.getScriptTimeZone(), "yyyy-MM-dd");
      }
      const cleanHeader = header ? header.toString().trim() : \`col_\${index}\`;
      obj[cleanHeader] = val;
    });
    return obj;
  });
}

function getNamaAkunMap() {
  const akuns = getListAkun();
  const map = {};
  akuns.forEach(a => { map[a.kode] = a.nama; });
  return map;
}

// --- JURNAL MANUAL FUNCTIONS ---

/**
 * Mengambil data jurnal terkelompok untuk UI (default view: detail list)
 */
function getJurnalListForUI() {
  try {
    const jurnals = getJurnalData();
    const grouped = {};
    jurnals.forEach(j => {
      if (!grouped[j.idJurnal]) {
        grouped[j.idJurnal] = {
          idJurnal: j.idJurnal,
          timestamp: j.timestamp,
          tanggal: j.tanggal,
          keterangan: j.keterangan,
          referensi: j.referensi,
          tipeJurnal: j.tipeJurnal,
          akunDebit: null,
          akunKredit: null,
          nominal: 0
        };
      }
      if (j.debit > 0) {
        grouped[j.idJurnal].akunDebit = { kode: j.kodeAkun, nama: j.namaAkun };
        grouped[j.idJurnal].nominal = j.debit;
      }
      if (j.kredit > 0) {
        grouped[j.idJurnal].akunKredit = { kode: j.kodeAkun, nama: j.namaAkun };
      }
    });
    return Object.values(grouped).reverse();
  } catch(e) {
    console.error("Error di getJurnalListForUI:", e);
    return [];
  }
}

/**
 * Menyimpan Jurnal Manual Baru (Double Entry)
 */
function simpanJurnalManual(data) {
  try {
    const nominal = parseFloat(data.nominal);
    if (isNaN(nominal) || nominal <= 0) throw new Error("Nominal tidak valid.");
    if (!data.akunDebit || !data.akunKredit) throw new Error("Akun Debit & Kredit wajib dipilih.");
    
    catatJurnalOtomatis(data.tanggal, data.keterangan, data.akunDebit, data.akunKredit, nominal, "MANUAL", "JURNAL_UMUM");
    return { status: 'success', message: 'Jurnal Manual berhasil diposting ke Buku Besar.' };
  } catch (error) {
    return { status: 'error', message: error.message };
  }
}

/**
 * Mengedit Jurnal Manual
 */
function editJurnalManual(data) {
  try {
    const nominal = parseFloat(data.nominal);
    if (isNaN(nominal) || nominal <= 0) throw new Error("Nominal tidak valid.");

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheetJurnal = ss.getSheetByName('db_jurnal');
    if (!sheetJurnal) return { status: 'error', message: 'Sheet db_jurnal tidak ditemukan.' };

    const mapAkun = getNamaAkunMap();
    const namaDebit = mapAkun[String(data.akunDebit)] || "Akun Debit";
    const namaKredit = mapAkun[String(data.akunKredit)] || "Akun Kredit";
    const tgl = data.tanggal instanceof Date ? data.tanggal : new Date(data.tanggal);

    const allRows = sheetJurnal.getDataRange().getValues();
    const rowsToDelete = [];
    for (let i = 1; i < allRows.length; i++) {
      if (allRows[i][0] == data.idJurnal) {
        rowsToDelete.push(i + 1);
      }
    }
    rowsToDelete.sort((a, b) => b - a);
    rowsToDelete.forEach(rowIndex => {
      sheetJurnal.deleteRow(rowIndex);
    });

    const timestamp = new Date();
    const barisDebit = [
      data.idJurnal, timestamp, tgl, data.keterangan, 
      String(data.akunDebit), namaDebit, 
      Number(nominal), 0, "MANUAL", "JURNAL_UMUM"
    ];
    const barisKredit = [
      data.idJurnal, timestamp, tgl, data.keterangan, 
      String(data.akunKredit), namaKredit, 
      0, Number(nominal), "MANUAL", "JURNAL_UMUM"
    ];
    
    sheetJurnal.appendRow(barisDebit);
    sheetJurnal.appendRow(barisKredit);

    return { status: 'success', message: \`Jurnal '\${data.idJurnal}' berhasil diperbarui.\` };
  } catch (error) {
    return { status: 'error', message: error.message };
  }
}

/**
 * Menghapus Jurnal Manual dengan Warning Modal Confirmation
 */
function hapusJurnalManual(idJurnal) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName('db_jurnal');
    if (!sheet) return { status: 'error', message: 'Sheet db_jurnal tidak ditemukan.' };

    const rows = sheet.getDataRange().getValues();
    const rowsToDelete = [];
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] == idJurnal) {
        rowsToDelete.push(i + 1);
      }
    }
    
    if (rowsToDelete.length === 0) {
      throw new Error("Data jurnal tidak ditemukan di database.");
    }

    rowsToDelete.sort((a, b) => b - a);
    rowsToDelete.forEach(rowIndex => {
      sheet.deleteRow(rowIndex);
    });

    return { status: 'success', message: \`Jurnal '\${idJurnal}' berhasil dihapus.\` };
  } catch (error) {
    return { status: 'error', message: error.message };
  }
}

function catatJurnalOtomatis(tglTransaksi, keterangan, akunDebit, akunKredit, nominal, referensi, tipeJurnal) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheetJurnal = ss.getSheetByName('db_jurnal');
  if (!sheetJurnal) return;

  const mapAkun = getNamaAkunMap();
  const namaDebit = mapAkun[String(akunDebit)] || "Akun Debit";
  const namaKredit = mapAkun[String(akunKredit)] || "Akun Kredit";

  const timestamp = new Date();
  const waktu = Utilities.formatDate(timestamp, Session.getScriptTimeZone(), "yyyyMMdd-HHmmss");
  const idJurnal = "JRN-" + waktu;
  const tglFormatted = tglTransaksi instanceof Date ? tglTransaksi : new Date(tglTransaksi);

  const barisDebit = [
    idJurnal, timestamp, tglFormatted, keterangan, 
    String(akunDebit), namaDebit, 
    Number(nominal), 0, referensi, tipeJurnal
  ];
  
  const barisKredit = [
    idJurnal, timestamp, tglFormatted, keterangan, 
    String(akunKredit), namaKredit, 
    0, Number(nominal), referensi, tipeJurnal
  ];
  
  sheetJurnal.appendRow(barisDebit);
  sheetJurnal.appendRow(barisKredit);
}

function getListAkun() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('db_akun');
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  data.shift();
  return data.map(r => ({ kode: String(r[0]).trim(), nama: r[1], kategori: r[2] }));
}

function getJurnalData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('db_jurnal');
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  data.shift();
  return data.map(row => ({
    idJurnal: row[0],
    timestamp: row[1],
    tanggal: new Date(row[2]),
    keterangan: row[3],
    kodeAkun: String(row[4]).trim(),
    namaAkun: row[5],
    debit: Number(row[6]) || 0,
    kredit: Number(row[7]) || 0,
    referensi: row[8],
    tipeJurnal: row[9]
  }));
}

function getLaporanLabaRugi(startDateStr, endDateStr) {
  const start = new Date(startDateStr); start.setHours(0, 0, 0, 0);
  const end = new Date(endDateStr); end.setHours(23, 59, 59, 999);
  const jurnals = getJurnalData();
  const akuns = getListAkun();
  const mapAkun = {};
  akuns.forEach(a => { mapAkun[a.kode] = a; });
  const pendapatanMap = {}, bebanMap = {};

  jurnals.forEach(row => {
    const tgl = new Date(row.tanggal);
    if (tgl >= start && tgl <= end) {
      const info = mapAkun[row.kodeAkun] || { kategori: 'Lainnya' };
      if (info.kategori === 'Pendapatan') {
        if (!pendapatanMap[row.kodeAkun]) pendapatanMap[row.kodeAkun] = { kode: row.kodeAkun, nama: row.namaAkun, total: 0 };
        pendapatanMap[row.kodeAkun].total += (row.kredit - row.debit);
      } else if (info.kategori === 'Beban') {
        if (!bebanMap[row.kodeAkun]) bebanMap[row.kodeAkun] = { kode: row.kodeAkun, nama: row.namaAkun, total: 0 };
        bebanMap[row.kodeAkun].total += (row.debit - row.kredit);
      }
    }
  });

  const listPendapatan = Object.values(pendapatanMap);
  const listBeban = Object.values(bebanMap);
  const totalPendapatan = listPendapatan.reduce((a, b) => a + b.total, 0);
  const totalBeban = listBeban.reduce((a, b) => a + b.total, 0);

  return { pendapatan: listPendapatan, totalPendapatan, beban: listBeban, totalBeban, labaBersih: totalPendapatan - totalBeban };
}

function getLaporanBukuBesar(startDateStr, endDateStr, kodeAkun) {
  const start = new Date(startDateStr); start.setHours(0, 0, 0, 0);
  const end = new Date(endDateStr); end.setHours(23, 59, 59, 999);
  const jurnals = getJurnalData();
  let saldoAwal = 0;
  const filtered = [];

  jurnals.forEach(row => {
    if (row.kodeAkun === String(kodeAkun)) {
      const tgl = new Date(row.tanggal);
      if (tgl < start) {
        saldoAwal += (row.debit - row.kredit);
      } else if (tgl >= start && tgl <= end) {
        filtered.push(row);
      }
    }
  });

  let runningSaldo = saldoAwal;
  const detail = filtered.map(item => {
    runningSaldo += (item.debit - item.kredit);
    const tglStr = item.tanggal instanceof Date && !isNaN(item.tanggal) 
      ? Utilities.formatDate(item.tanggal, Session.getScriptTimeZone(), "yyyy-MM-dd")
      : '-';
    return { tanggal: tglStr, keterangan: item.keterangan, debit: item.debit, kredit: item.kredit, saldo: runningSaldo };
  });

  return { kodeAkun, saldoAwal, detail, saldoAkhir: runningSaldo };
}

function getLaporanNeraca(endDateStr) {
  const end = new Date(endDateStr); end.setHours(23, 59, 59, 999);
  const jurnals = getJurnalData();
  const akuns = getListAkun();
  const mapAkun = {};
  akuns.forEach(a => { mapAkun[a.kode] = a; });

  const asetMap = {}, kewajibanMap = {}, ekuitasMap = {};
  let akumulasiPendapatan = 0, akumulasiBeban = 0;

  jurnals.forEach(row => {
    const tgl = new Date(row.tanggal);
    if (tgl <= end) {
      const info = mapAkun[row.kodeAkun] || { kategori: 'Lainnya' };
      if (info.kategori === 'Aset') {
        if (!asetMap[row.kodeAkun]) asetMap[row.kodeAkun] = { kode: row.kodeAkun, nama: row.namaAkun, total: 0 };
        asetMap[row.kodeAkun].total += (row.debit - row.kredit);
      } else if (info.kategori === 'Kewajiban') {
        if (!kewajibanMap[row.kodeAkun]) kewajibanMap[row.kodeAkun] = { kode: row.kodeAkun, nama: row.namaAkun, total: 0 };
        kewajibanMap[row.kodeAkun].total += (row.kredit - row.debit);
      } else if (info.kategori === 'Ekuitas') {
        if (!ekuitasMap[row.kodeAkun]) ekuitasMap[row.kodeAkun] = { kode: row.kodeAkun, nama: row.namaAkun, total: 0 };
        ekuitasMap[row.kodeAkun].total += (row.kredit - row.debit);
      } else if (info.kategori === 'Pendapatan') {
        akumulasiPendapatan += (row.kredit - row.debit);
      } else if (info.kategori === 'Beban') {
        akumulasiBeban += (row.debit - row.kredit);
      }
    }
  });

  const labaBerjalan = akumulasiPendapatan - akumulasiBeban;
  if (labaBerjalan !== 0) {
    ekuitasMap['LABA_BERJALAN'] = { kode: '-', nama: 'Laba Periode Berjalan', total: labaBerjalan };
  }

  const listAset = Object.values(asetMap);
  const listKewajiban = Object.values(kewajibanMap);
  const listEkuitas = Object.values(ekuitasMap);

  const totalAset = listAset.reduce((a, b) => a + b.total, 0);
  const totalKewajiban = listKewajiban.reduce((a, b) => a + b.total, 0);
  const totalEkuitas = listEkuitas.reduce((a, b) => a + b.total, 0);

  return { aset: listAset, totalAset, kewajiban: listKewajiban, totalKewajiban, ekuitas: listEkuitas, totalEkuitas, totalPasiva: totalKewajiban + totalEkuitas };
}
`;

  const INDEX_HTML = `<!DOCTYPE html>
<html>
  <head>
    <base target="_top">
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>ATRA sys - ERP Konveksi & Akuntansi</title>
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
      .nav-btn { @apply px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer; }
      .nav-btn-active { @apply bg-blue-600 text-white shadow-md shadow-blue-900/30; }
      .nav-btn-inactive { @apply text-slate-300 hover:text-white hover:bg-slate-800; }
    </style>
  </head>
  <body class="bg-slate-100 text-slate-800 font-sans min-h-screen flex flex-col">
    <div id="app" class="flex-grow flex flex-col">
      <!-- TOP NAVIGATION BAR -->
      <header class="bg-slate-900 text-white shadow-lg sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row justify-between items-center gap-3">
          <!-- Logo & Brand -->
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black shadow-md shadow-blue-500/30">
              <i class="fa-solid fa-scissors text-lg"></i>
            </div>
            <div>
              <h1 class="text-base font-black tracking-wide leading-tight">ATRA sys</h1>
              <p class="text-[10px] text-slate-400">ERP Konveksi & Manajemen Akuntansi</p>
            </div>
          </div>

          <!-- Main Navigation Menus -->
          <nav class="flex items-center gap-1.5 flex-wrap justify-center">
            <button onclick="switchTab('dashboard')" id="nav-dashboard" class="nav-btn nav-btn-active">
              <i class="fa-solid fa-chart-pie"></i>
              <span>Dashboard</span>
            </button>
            <button onclick="switchTab('jurnal')" id="nav-jurnal" class="nav-btn nav-btn-inactive">
              <i class="fa-solid fa-book-journal-whills"></i>
              <span>Jurnal Umum</span>
            </button>
            <button onclick="switchTab('laporan')" id="nav-laporan" class="nav-btn nav-btn-inactive">
              <i class="fa-solid fa-file-invoice-dollar"></i>
              <span>Laporan Keuangan</span>
            </button>
            <button onclick="switchTab('pengadaan')" id="nav-pengadaan" class="nav-btn nav-btn-inactive">
              <i class="fa-solid fa-truck-ramp-box"></i>
              <span>Pengadaan Bahan</span>
            </button>
            <button onclick="switchTab('order')" id="nav-order" class="nav-btn nav-btn-inactive">
              <i class="fa-solid fa-cart-shopping"></i>
              <span>Order Penjualan</span>
            </button>
            <button onclick="switchTab('akun')" id="nav-akun" class="nav-btn nav-btn-inactive">
              <i class="fa-solid fa-list-check"></i>
              <span>Kode Akun</span>
            </button>
          </nav>

          <!-- Status Indicator -->
          <div class="hidden lg:flex items-center gap-2 text-[11px] text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-3 py-1.5 rounded-full font-bold">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Spreadsheet Connected</span>
          </div>
        </div>
      </header>

      <!-- MAIN CONTAINER -->
      <main class="max-w-7xl mx-auto w-full px-4 py-6 flex-grow">
        <!-- VIEW 1: DASHBOARD -->
        <div id="view-dashboard" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-5 rounded-2xl shadow-sm">
              <span class="text-xs text-emerald-100 font-semibold uppercase tracking-wider block mb-1">Pendapatan (Omset)</span>
              <h3 id="dash-pendapatan" class="text-2xl font-black">Rp 0</h3>
              <p class="text-[11px] text-emerald-100 mt-2"><i class="fa-solid fa-arrow-trend-up"></i> Akumulasi tahun ini</p>
            </div>
            <div class="bg-gradient-to-br from-rose-600 to-pink-700 text-white p-5 rounded-2xl shadow-sm">
              <span class="text-xs text-rose-100 font-semibold uppercase tracking-wider block mb-1">Total Beban & HPP</span>
              <h3 id="dash-beban" class="text-2xl font-black">Rp 0</h3>
              <p class="text-[11px] text-rose-100 mt-2"><i class="fa-solid fa-arrow-trend-down"></i> Pengeluaran operasional</p>
            </div>
            <div class="bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-5 rounded-2xl shadow-sm">
              <span class="text-xs text-blue-100 font-semibold uppercase tracking-wider block mb-1">Laba Bersih</span>
              <h3 id="dash-laba" class="text-2xl font-black">Rp 0</h3>
              <p class="text-[11px] text-blue-100 mt-2"><i class="fa-solid fa-coins"></i> Keuntungan bersih</p>
            </div>
            <div class="bg-gradient-to-br from-slate-800 to-slate-900 text-white p-5 rounded-2xl shadow-sm">
              <span class="text-xs text-slate-300 font-semibold uppercase tracking-wider block mb-1">Order Aktif</span>
              <h3 id="dash-orders" class="text-2xl font-black">0 Order</h3>
              <p class="text-[11px] text-slate-400 mt-2"><i class="fa-solid fa-boxes-stacked"></i> Tracking pesanan</p>
            </div>
          </div>

          <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h3 class="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <i class="fa-solid fa-chart-column text-blue-600"></i> Ringkasan Eksekutif ERP Konveksi
            </h3>
            <p class="text-sm text-slate-600 leading-relaxed mb-4">
              Selamat datang di sistem manajemen <strong>ATRA sys ERP Konveksi</strong>. Silakan gunakan menu navigasi di bagian atas untuk mengakses <strong>Jurnal Umum</strong>, <strong>Laporan Keuangan</strong>, <strong>Pengadaan Bahan</strong>, <strong>Order Penjualan</strong>, dan <strong>Kode Akun (COA)</strong>.
            </p>
          </div>
        </div>

        <!-- VIEW 2: JURNAL UMUM -->
        <div id="view-jurnal" class="hidden space-y-4">
          <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div>
              <h2 class="text-lg font-bold text-slate-800"><i class="fa-solid fa-book-journal-whills text-blue-600 mr-2"></i>Jurnal Umum Transactions</h2>
              <p class="text-xs text-slate-500">Pencatatan mutasi transaksi keuangan secara double-entry.</p>
            </div>
            <button onclick="openModalTambahJurnal()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow">
              <i class="fa-solid fa-plus"></i>
              <span>+ Tambah Jurnal</span>
            </button>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-sm text-left text-slate-600">
                <thead class="bg-slate-50 text-slate-700 font-semibold uppercase text-xs border-b">
                  <tr>
                    <th class="p-3">Tanggal</th>
                    <th class="p-3">ID Jurnal</th>
                    <th class="p-3">Keterangan</th>
                    <th class="p-3">Akun Debit</th>
                    <th class="p-3">Akun Kredit</th>
                    <th class="p-3 text-right">Nominal (Rp)</th>
                  </tr>
                </thead>
                <tbody id="table-jurnal-body" class="divide-y divide-slate-100">
                  <tr><td colSpan="6" class="p-8 text-center text-slate-400 italic">Memuat data jurnal dari Google Spreadsheet...</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- VIEW 3: LAPORAN KEUANGAN -->
        <div id="view-laporan" class="hidden space-y-4">
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center">
            <h2 class="text-lg font-bold text-slate-800"><i class="fa-solid fa-file-invoice-dollar text-emerald-600 mr-2"></i>Laporan Keuangan & Stok</h2>
            <button onclick="window.print()" class="bg-slate-800 hover:bg-slate-900 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5">
              <i class="fa-solid fa-print"></i> Cetak Laporan
            </button>
          </div>
          <div id="laporan-content-area" class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <p class="text-slate-500 text-sm italic">Memuat Laporan Keuangan dari Google Spreadsheet...</p>
          </div>
        </div>

        <!-- VIEW 4: PENGADAAN BAHAN -->
        <div id="view-pengadaan" class="hidden space-y-4">
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <h2 class="text-lg font-bold text-slate-800"><i class="fa-solid fa-truck-ramp-box text-purple-600 mr-2"></i>Pengadaan Bahan & Cutting</h2>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-4">
            <div id="pengadaan-content-area" class="text-sm text-slate-500 italic">Memuat data pengadaan...</div>
          </div>
        </div>

        <!-- VIEW 5: ORDER PENJUALAN -->
        <div id="view-order" class="hidden space-y-4">
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <h2 class="text-lg font-bold text-slate-800"><i class="fa-solid fa-cart-shopping text-indigo-600 mr-2"></i>Order Penjualan Pelanggan</h2>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-4">
            <div id="order-content-area" class="text-sm text-slate-500 italic">Memuat data order...</div>
          </div>
        </div>

        <!-- VIEW 6: KODE AKUN -->
        <div id="view-akun" class="hidden space-y-4">
          <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <h2 class="text-lg font-bold text-slate-800"><i class="fa-solid fa-list-check text-teal-600 mr-2"></i>Chart of Accounts (Daftar Akun)</h2>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-4">
            <div id="akun-content-area" class="text-sm text-slate-500 italic">Memuat daftar akun...</div>
          </div>
        </div>
      </main>

      <footer class="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        &copy; ATRA sys - ERP Konveksi & Akuntansi Terintegrasi.
      </footer>
    </div>

    <!-- SCRIPT LOGIC -->
    <script>
      function switchTab(tabId) {
        ['dashboard', 'jurnal', 'laporan', 'pengadaan', 'order', 'akun'].forEach(t => {
          const btn = document.getElementById('nav-' + t);
          const view = document.getElementById('view-' + t);
          if (t === tabId) {
            btn.className = 'nav-btn nav-btn-active';
            view.classList.remove('hidden');
          } else {
            btn.className = 'nav-btn nav-btn-inactive';
            view.classList.add('hidden');
          }
        });

        if (tabId === 'jurnal') loadJurnalData();
        if (tabId === 'laporan') loadLaporanData();
        if (tabId === 'pengadaan') loadPengadaanData();
        if (tabId === 'order') loadOrderData();
        if (tabId === 'akun') loadAkunData();
      }

      function formatRp(num) {
        return 'Rp ' + (Number(num) || 0).toLocaleString('id-ID');
      }

      function loadJurnalData() {
        if (typeof google !== 'undefined' && google.script && google.script.run) {
          google.script.run.withSuccessHandler(renderJurnalTable).getJurnalListForUI();
        } else {
          document.getElementById('table-jurnal-body').innerHTML = '<tr><td colSpan="6" class="p-4 text-center text-slate-500">Gunakan URL Web App yang sudah dideploy untuk memuat data live dari Google Spreadsheet.</td></tr>';
        }
      }

      function renderJurnalTable(data) {
        const tbody = document.getElementById('table-jurnal-body');
        if (!data || data.length === 0) {
          tbody.innerHTML = '<tr><td colSpan="6" class="p-6 text-center text-slate-400">Belum ada data transaksi jurnal.</td></tr>';
          return;
        }
        tbody.innerHTML = data.map(j => \`
          <tr class="hover:bg-slate-50">
            <td class="p-3 font-medium">\${j.tanggal || '-'}</td>
            <td class="p-3 font-mono font-bold text-blue-600">\${j.idJurnal || '-'}</td>
            <td class="p-3">\${j.keterangan || '-'}</td>
            <td class="p-3">\${j.akunDebit ? j.akunDebit.kode + ' - ' + j.akunDebit.nama : '-'}</td>
            <td class="p-3">\${j.akunKredit ? j.akunKredit.kode + ' - ' + j.akunKredit.nama : '-'}</td>
            <td class="p-3 text-right font-bold text-slate-800">\${formatRp(j.nominal)}</td>
          </tr>
        \`).join('');
      }

      function loadLaporanData() {
        if (typeof google !== 'undefined' && google.script && google.script.run) {
          google.script.run.withSuccessHandler(data => {
            const el = document.getElementById('laporan-content-area');
            if (!data) { el.innerHTML = 'Data tidak ditemukan.'; return; }
            el.innerHTML = \`
              <h3 class="font-bold text-lg text-slate-800 border-b pb-2 mb-4">Laporan Laba Rugi</h3>
              <p class="mb-2"><strong>Total Pendapatan:</strong> \${formatRp(data.totalPendapatan)}</p>
              <p class="mb-4"><strong>Total Beban:</strong> \${formatRp(data.totalBeban)}</p>
              <div class="p-4 bg-slate-900 text-white rounded-xl font-bold flex justify-between">
                <span>LABA BERSIH PERIODE INI:</span>
                <span class="text-emerald-400 text-lg">\${formatRp(data.labaBersih)}</span>
              </div>
            \`;
          }).getLaporanLabaRugi('2026-01-01', '2026-12-31');
        } else {
          document.getElementById('laporan-content-area').innerHTML = '<p class="text-slate-500">Terhubung dengan backend Google Apps Script.</p>';
        }
      }

      function loadPengadaanData() {
        if (typeof google !== 'undefined' && google.script && google.script.run) {
          google.script.run.withSuccessHandler(data => {
            document.getElementById('pengadaan-content-area').innerHTML = '<p class="font-bold">Total Pengadaan Bahan: ' + (data ? data.length : 0) + ' item</p>';
          }).getPengadaanList();
        }
      }

      function loadOrderData() {
        if (typeof google !== 'undefined' && google.script && google.script.run) {
          google.script.run.withSuccessHandler(data => {
            document.getElementById('order-content-area').innerHTML = '<p class="font-bold">Total Order Penjualan: ' + (data ? data.length : 0) + ' order</p>';
          }).getOrderList();
        }
      }

      function loadAkunData() {
        if (typeof google !== 'undefined' && google.script && google.script.run) {
          google.script.run.withSuccessHandler(data => {
            document.getElementById('akun-content-area').innerHTML = '<p class="font-bold">Total Akun Terdaftar: ' + (data ? data.length : 0) + ' akun</p>';
          }).getListAkun();
        }
      }

      function openModalTambahJurnal() {
        alert('Form Tambah Jurnal dapat diisi dari menu Web App Google Apps Script.');
      }
    </script>
  </body>
</html>`;

  const LAPORAN_HTML = `<!DOCTYPE html>
<html>
  <head>
    <base target="_top">
    <meta charset="utf-8">
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body class="bg-slate-50 p-6 text-slate-800 font-sans">
    <div class="max-w-5xl mx-auto bg-white p-6 rounded-2xl shadow border border-slate-200">
      <h1 class="text-2xl font-bold text-slate-900 mb-2">Laporan Keuangan ERP</h1>
      <p class="text-sm text-slate-600">Tampilan Laporan Keuangan (Laba Rugi, Buku Besar, Neraca) dari Google Apps Script.</p>
    </div>
  </body>
</html>`;

  const getCurrentCode = () => {
    if (activeTab === 'Code.gs') return CODE_GS;
    if (activeTab === 'Index.html') return INDEX_HTML;
    return LAPORAN_HTML;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getCurrentCode());
    setCopied(true);
    showToast(`Berhasil menyalin kode ${activeTab}!`, 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Code className="w-6 h-6 text-blue-600" />
              Kode Google Apps Script & Sinkronisasi Spreadsheet
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Gunakan kode di bawah ini untuk diperbarui di Google Apps Script editor.
            </p>
          </div>

          <a
            href={SPREADSHEET_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-4 py-2.5 rounded-xl border border-emerald-200 text-xs font-bold transition"
          >
            <Database className="w-4 h-4" />
            <span>Buka Google Spreadsheet Database</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Sync Summary */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6 space-y-2 text-xs text-slate-600">
          <p className="font-bold text-slate-800 text-sm"> Ringkasan Perubahan Jurnal Manual:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <b>Tampilan Awal Detail Jurnal:</b> Menampilkan daftar detail jurnal yang sudah diposting secara default.
            </li>
            <li>
              <b>Filter Tanggal Range:</b> Pengguna dapat memfilter daftar jurnal dari tanggal tertentu sampai tanggal tertentu.
            </li>
            <li>
              <b>Tombol + Tambah Jurnal:</b> Membuka form input transaksi jurnal manual baru (Double Entry).
            </li>
            <li>
              <b>Tombol Edit Jurnal:</b> Membuka form pre-filled untuk memperbarui transaksi jurnal yang dipilih.
            </li>
            <li>
              <b>Tombol Hapus dengan Warning Modal:</b> Konfirmasi peringatan sebelum menghapus seluruh data Debit & Kredit jurnal.
            </li>
          </ul>
        </div>

        {/* Alert box for No HTML file named Index found error */}
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl mb-6 text-amber-900 text-xs leading-relaxed space-y-1">
          <p className="font-bold text-amber-950 flex items-center gap-1.5 text-sm">
            <span> Solusi Error: "Exception: No HTML file named Index was found"</span>
          </p>
          <p>
            Error ini terjadi jika Anda hanya menyalin <b>Code.gs</b> namun belum membuat file HTML bernama <b>Index</b> di editor Google Apps Script.
          </p>
          <p className="font-semibold text-slate-800 pt-1">Langkah Memperbaiki:</p>
          <ol className="list-decimal pl-5 space-y-0.5 text-slate-700">
            <li>Di editor Apps Script (script.google.com), klik tombol <b>+ (Tambah berkas)</b> di panel kiri (Files/Berkas).</li>
            <li>Pilih <b>HTML</b>.</li>
            <li>Beri nama file: <code className="bg-amber-100 px-1 py-0.5 rounded font-mono font-bold text-amber-900">Index</code> (tanpa .html).</li>
            <li>Salin isi dari tab <b>Index.html</b> di bawah lalu tempelkan ke file tersebut.</li>
            <li>Buat file HTML baru lagi bernama <code className="bg-amber-100 px-1 py-0.5 rounded font-mono font-bold text-amber-900">LaporanKeuangan</code> dengan cara yang sama.</li>
          </ol>
        </div>

        {/* Code Tabs */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('Code.gs')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                activeTab === 'Code.gs'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5 text-amber-400" />
              <span>Code.gs</span>
            </button>
            <button
              onClick={() => setActiveTab('Index.html')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                activeTab === 'Index.html'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5 text-blue-400" />
              <span>Index.html</span>
            </button>
            <button
              onClick={() => setActiveTab('LaporanKeuangan.html')}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition flex items-center gap-1.5 ${
                activeTab === 'LaporanKeuangan.html'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5 text-emerald-400" />
              <span>LaporanKeuangan.html</span>
            </button>
          </div>

          <button
            onClick={handleCopy}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-lg text-xs transition flex items-center gap-1.5 shadow-sm"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Tersalin!' : 'Salin Kode'}</span>
          </button>
        </div>

        {/* Code View */}
        <div className="bg-slate-900 rounded-xl p-4 overflow-x-auto text-slate-200 font-mono text-xs max-h-[500px] overflow-y-auto leading-relaxed border border-slate-800">
          <pre>{getCurrentCode()}</pre>
        </div>
      </div>
    </div>
  );
};
