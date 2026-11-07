import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import {
  Download,
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Database,
  ArrowRight,
  Info,
  Layers,
  FileCheck,
  Package,
  Sparkles,
  ShieldCheck,
  Scale
} from 'lucide-react';
import {
  importBatchAkun,
  importBatchPengadaan,
  importBatchBarangJadi,
  importBatchOrder,
  importBatchJurnal,
  executeMigrasi31Okt2026
} from '../../services/store';

interface MigrasiViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

type ModuleType = 'akun' | 'pengadaan' | 'barang_jadi' | 'order' | 'jurnal';

// Helper pembersih header kolom Excel agar case-insensitive dan tahan spasi / underscore
const getVal = (row: any, candidates: string[], defaultVal = ''): string => {
  for (const key of Object.keys(row)) {
    const cleanKey = key.toLowerCase().replace(/[\s_-]+/g, '');
    for (const cand of candidates) {
      if (cleanKey === cand.toLowerCase().replace(/[\s_-]+/g, '')) {
        const v = row[key];
        return v !== undefined && v !== null ? String(v).trim() : defaultVal;
      }
    }
  }
  return defaultVal;
};

const getNum = (row: any, candidates: string[], defaultVal = 0): number => {
  const s = getVal(row, candidates, '');
  if (!s) return defaultVal;
  const clean = s.replace(/[^0-9.-]+/g, '');
  const n = parseFloat(clean);
  return isNaN(n) ? defaultVal : n;
};

export const MigrasiView: React.FC<MigrasiViewProps> = ({ showToast }) => {
  const [selectedModule, setSelectedModule] = useState<ModuleType>('akun');
  const [replaceMode, setReplaceMode] = useState<boolean>(false);
  const [fileData, setFileData] = useState<any[] | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isExecutingMigrasi, setIsExecutingMigrasi] = useState<boolean>(false);

  // --- EKSEKUSI RESMI 1-CLICK MIGRASI DATA PER 31 OKTOBER 2026 ---
  const handleExecuteMigrasi = () => {
    const isConfirm = window.confirm(
      'Apakah Anda ingin menerapkan seluruh paket data migrasi cut-off 31 Oktober 2026?\n\n' +
      'Data yang akan disinkronkan:\n' +
      '• 66 Akun Master CoA Standar SAK EMKM\n' +
      '• 1 Pengadaan Bahan Baku (Rp 813.000,00)\n' +
      '• 4 Hasil Cutting Pola Setengah Jadi (51 pcs / Rp 2.804.904,29)\n' +
      '• 12 Stok Barang Jadi Siap Jual (203 pcs / Rp 14.833.000,00)\n' +
      '• 64 Baris Jurnal Saldo Awal YTD (Debit = Kredit = Rp 191.148.155,00 | Selisih = Rp 0)\n\n' +
      'Klik OK untuk melanjutkan.'
    );

    if (!isConfirm) return;

    setIsExecutingMigrasi(true);
    setTimeout(() => {
      try {
        const result = executeMigrasi31Okt2026();
        if (result.status === 'success') {
          showToast(result.message, 'success');
        } else {
          showToast(result.message, 'error');
        }
      } catch (err: any) {
        console.error(err);
        showToast(`Gagal menerapkan migrasi: ${err?.message || 'Error'}`, 'error');
      } finally {
        setIsExecutingMigrasi(false);
      }
    }, 300);
  };

  // --- GENERATE & DOWNLOAD EXCEL TEMPLATES ---
  const downloadTemplate = (module: ModuleType) => {
    const wb = XLSX.utils.book_new();

    if (module === 'akun') {
      const sampleAkun = [
        {
          Kode_Akun: '1000',
          Nama_Akun: 'Aset',
          Tipe_Akun: 'Header',
          Parent_Kode: '',
          Kategori: 'Aset',
          Pos_Laporan: 'Neraca',
          Saldo_Normal: 'Debit'
        },
        {
          Kode_Akun: '1100',
          Nama_Akun: 'Aset Lancar',
          Tipe_Akun: 'Header',
          Parent_Kode: '1000',
          Kategori: 'Aset',
          Pos_Laporan: 'Neraca',
          Saldo_Normal: 'Debit'
        },
        {
          Kode_Akun: '1101',
          Nama_Akun: 'Kas Utama Tunai',
          Tipe_Akun: 'Detail',
          Parent_Kode: '1100',
          Kategori: 'Aset',
          Pos_Laporan: 'Neraca',
          Saldo_Normal: 'Debit'
        },
        {
          Kode_Akun: '1102',
          Nama_Akun: 'Kas Kecil Operasional',
          Tipe_Akun: 'Detail',
          Parent_Kode: '1100',
          Kategori: 'Aset',
          Pos_Laporan: 'Neraca',
          Saldo_Normal: 'Debit'
        },
        {
          Kode_Akun: '1103',
          Nama_Akun: 'Bank BCA',
          Tipe_Akun: 'Detail',
          Parent_Kode: '1100',
          Kategori: 'Aset',
          Pos_Laporan: 'Neraca',
          Saldo_Normal: 'Debit'
        },
        {
          Kode_Akun: '1104',
          Nama_Akun: 'Piutang Usaha',
          Tipe_Akun: 'Detail',
          Parent_Kode: '1100',
          Kategori: 'Aset',
          Pos_Laporan: 'Neraca',
          Saldo_Normal: 'Debit'
        },
        {
          Kode_Akun: '1105.01',
          Nama_Akun: 'Persediaan Bahan Baku (Kain & Benang)',
          Tipe_Akun: 'Detail',
          Parent_Kode: '1100',
          Kategori: 'Aset',
          Pos_Laporan: 'Neraca',
          Saldo_Normal: 'Debit'
        },
        {
          Kode_Akun: '1105.03',
          Nama_Akun: 'Persediaan Barang Dalam Proses (BDP)',
          Tipe_Akun: 'Detail',
          Parent_Kode: '1100',
          Kategori: 'Aset',
          Pos_Laporan: 'Neraca',
          Saldo_Normal: 'Debit'
        },
        {
          Kode_Akun: '1105.04',
          Nama_Akun: 'Persediaan Barang Jadi',
          Tipe_Akun: 'Detail',
          Parent_Kode: '1100',
          Kategori: 'Aset',
          Pos_Laporan: 'Neraca',
          Saldo_Normal: 'Debit'
        },
        {
          Kode_Akun: '2000',
          Nama_Akun: 'Kewajiban',
          Tipe_Akun: 'Header',
          Parent_Kode: '',
          Kategori: 'Kewajiban',
          Pos_Laporan: 'Neraca',
          Saldo_Normal: 'Kredit'
        },
        {
          Kode_Akun: '2100',
          Nama_Akun: 'Kewajiban Jangka Pendek',
          Tipe_Akun: 'Header',
          Parent_Kode: '2000',
          Kategori: 'Kewajiban',
          Pos_Laporan: 'Neraca',
          Saldo_Normal: 'Kredit'
        },
        {
          Kode_Akun: '2101',
          Nama_Akun: 'Hutang Usaha Supplier',
          Tipe_Akun: 'Detail',
          Parent_Kode: '2100',
          Kategori: 'Kewajiban',
          Pos_Laporan: 'Neraca',
          Saldo_Normal: 'Kredit'
        },
        {
          Kode_Akun: '3101',
          Nama_Akun: 'Modal Pemilik',
          Tipe_Akun: 'Detail',
          Parent_Kode: '',
          Kategori: 'Ekuitas',
          Pos_Laporan: 'Neraca',
          Saldo_Normal: 'Kredit'
        },
        {
          Kode_Akun: '4101',
          Nama_Akun: 'Pendapatan Penjualan Konveksi',
          Tipe_Akun: 'Detail',
          Parent_Kode: '',
          Kategori: 'Pendapatan',
          Pos_Laporan: 'Laba Rugi',
          Saldo_Normal: 'Kredit'
        },
        {
          Kode_Akun: '5101',
          Nama_Akun: 'Beban Pokok Penjualan (HPP)',
          Tipe_Akun: 'Detail',
          Parent_Kode: '',
          Kategori: 'Beban',
          Pos_Laporan: 'Laba Rugi',
          Saldo_Normal: 'Debit'
        }
      ];

      const ws = XLSX.utils.json_to_sheet(sampleAkun);
      XLSX.utils.book_append_sheet(wb, ws, 'Template_Akun');
      XLSX.writeFile(wb, 'Template_1_Daftar_Akun_CoA.xlsx');
      showToast('Template Excel Daftar Akun berhasil diunduh.', 'success');
    } else if (module === 'pengadaan') {
      const samplePengadaan = [
        {
          Kode_Bahan: 'BHN-001',
          Tgl_Pengadaan: '2026-01-10',
          Supplier: 'PT Toko Kain Jaya',
          Jenis_Bahan: 'Cotton Combed 30s Black',
          Kategori_Pakaian: 'Kaos',
          Nominal_Pembelian: 2500000,
          Jml_Cutting_Pcs: 100,
          Size: 'L',
          Berat_Kg: 25,
          Waste_Kg: 1.5,
          Harga_Per_Pcs: 25000,
          Metode_Bayar: 'tunai',
          Status: 'Selesai'
        },
        {
          Kode_Bahan: 'BHN-002',
          Tgl_Pengadaan: '2026-01-15',
          Supplier: 'CV Tekstil Nusantara',
          Jenis_Bahan: 'Polyester Fleece Navy',
          Kategori_Pakaian: 'Jaket',
          Nominal_Pembelian: 4800000,
          Jml_Cutting_Pcs: 80,
          Size: 'XL',
          Berat_Kg: 35,
          Waste_Kg: 2.0,
          Harga_Per_Pcs: 60000,
          Metode_Bayar: 'tempo',
          Status: 'Selesai'
        }
      ];

      const ws = XLSX.utils.json_to_sheet(samplePengadaan);
      XLSX.utils.book_append_sheet(wb, ws, 'Template_Pengadaan');
      XLSX.writeFile(wb, 'Template_2_Pengadaan_Stok_Bahan.xlsx');
      showToast('Template Excel Pengadaan Bahan berhasil diunduh.', 'success');
    } else if (module === 'barang_jadi') {
      const sampleBarangJadi = [
        {
          Kode_Barang: 'BJ-TSH-001',
          Nama_Barang: 'Kaos Polos Combed 30s Hitam L',
          Kategori: 'Kaos',
          Size: 'L',
          Supplier: 'Internal Manufaktur',
          Stok_Awal: 50,
          Harga_Beli: 35000,
          Harga_Jual: 65000,
          Min_Stok: 10,
          Keterangan: 'Stok barang jadi siap jual POS / Toko'
        },
        {
          Kode_Barang: 'BJ-JKT-002',
          Nama_Barang: 'Hoodie Cotton Fleece Navy XL',
          Kategori: 'Jaket',
          Size: 'XL',
          Supplier: 'Internal Manufaktur',
          Stok_Awal: 25,
          Harga_Beli: 95000,
          Harga_Jual: 165000,
          Min_Stok: 5,
          Keterangan: 'Stok hoodie siap jual'
        }
      ];

      const ws = XLSX.utils.json_to_sheet(sampleBarangJadi);
      XLSX.utils.book_append_sheet(wb, ws, 'Template_BarangJadi');
      XLSX.writeFile(wb, 'Template_3_Stok_Barang_Jadi.xlsx');
      showToast('Template Excel Stok Barang Jadi berhasil diunduh.', 'success');
    } else if (module === 'order') {
      const sampleOrder = [
        {
          Kode_Order: 'ORD-2026-001',
          Tanggal: '2026-02-01',
          Nama_Pemesan: 'Ahmad Faisal',
          No_Telepon: '081234567890',
          Alamat_Pemesan: 'Jl. Merdeka No 45, Jakarta',
          Kategori_Pemesan: 'Komunitas',
          Channel_Penjualan: 'Custom Order',
          Jenis_Pakaian: 'Kaos',
          Size: 'L',
          Jumlah_Order: 50,
          Kode_Bahan: 'BHN-001',
          Estimasi_HPP: 1250000,
          Harga_Jual: 2500000,
          DP: 1000000,
          Status: 'Order',
          No_Pesanan_Marketplace: '',
          Kurir_Pengiriman: 'JNE',
          No_Resi: '',
          Keterangan: 'Sablon Plastisol Depan Belakang'
        },
        {
          Kode_Order: 'ORD-2026-002',
          Tanggal: '2026-02-05',
          Nama_Pemesan: 'Siti Rahma',
          No_Telepon: '085678901234',
          Alamat_Pemesan: 'Jl. Sudirman No 12, Bandung',
          Kategori_Pemesan: 'Shopee',
          Channel_Penjualan: 'Shopee',
          Jenis_Pakaian: 'Jaket',
          Size: 'M',
          Jumlah_Order: 30,
          Kode_Bahan: 'BHN-002',
          Estimasi_HPP: 1800000,
          Harga_Jual: 3600000,
          DP: 0,
          Status: 'Order',
          No_Pesanan_Marketplace: '260205SHP8812A',
          Kurir_Pengiriman: 'J&T Express',
          No_Resi: 'JT192837465',
          Keterangan: 'Bordir Komputer Logo Depan'
        }
      ];

      const ws = XLSX.utils.json_to_sheet(sampleOrder);
      XLSX.utils.book_append_sheet(wb, ws, 'Template_Order');
      XLSX.writeFile(wb, 'Template_4_Order_Penjualan.xlsx');
      showToast('Template Excel Order Penjualan berhasil diunduh.', 'success');
    } else if (module === 'jurnal') {
      const sampleJurnal = [
        {
          No_Jurnal: 'JRN-202601-001',
          Tanggal: '2026-01-01',
          Keterangan: 'Saldo Awal Kas Utama Tunai',
          Kode_Akun: '1101',
          Nama_Akun: 'Kas Utama Tunai',
          Debit: 15000000,
          Kredit: 0,
          Referensi: 'SALDO_AWAL'
        },
        {
          No_Jurnal: 'JRN-202601-001',
          Tanggal: '2026-01-01',
          Keterangan: 'Saldo Awal Bank BCA',
          Kode_Akun: '1103',
          Nama_Akun: 'Bank BCA',
          Debit: 35000000,
          Kredit: 0,
          Referensi: 'SALDO_AWAL'
        },
        {
          No_Jurnal: 'JRN-202601-001',
          Tanggal: '2026-01-01',
          Keterangan: 'Modal Pemilik Disetor Awal',
          Kode_Akun: '3101',
          Nama_Akun: 'Modal Pemilik',
          Debit: 0,
          Kredit: 50000000,
          Referensi: 'SALDO_AWAL'
        }
      ];

      const ws = XLSX.utils.json_to_sheet(sampleJurnal);
      XLSX.utils.book_append_sheet(wb, ws, 'Template_Jurnal');
      XLSX.writeFile(wb, 'Template_5_Jurnal_SaldoAwal.xlsx');
      showToast('Template Excel Jurnal & Saldo Awal berhasil diunduh.', 'success');
    }
  };

  // --- FILE UPLOAD PARSER ---
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = evt => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const sheetName = wb.SheetNames[0];
        const ws = wb.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(ws);

        if (!data || data.length === 0) {
          showToast('File Excel kosong atau format tidak sesuai.', 'error');
          setFileData(null);
        } else {
          setFileData(data);
          showToast(`File "${file.name}" berhasil dibaca (${data.length} baris).`, 'success');
        }
      } catch (err) {
        console.error(err);
        showToast('Gagal membaca file Excel. Pastikan ekstensi .xlsx, .xls, atau .csv', 'error');
        setFileData(null);
      } finally {
        setIsProcessing(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  // --- PROCESS IMPORT TO STORE ---
  const handleProcessImport = () => {
    if (!fileData || fileData.length === 0) {
      showToast('Pilih dan upload file Excel terlebih dahulu!', 'error');
      return;
    }

    setIsProcessing(true);

    try {
      if (selectedModule === 'akun') {
        const mapped = fileData.map((row: any) => {
          const tipeRaw = getVal(row, ['Tipe_Akun', 'Tipe Akun', 'headerDetail', 'tipe', 'Type'], 'Detail').toLowerCase();
          const isHeader = tipeRaw.includes('header') || tipeRaw.includes('induk');
          const kat = getVal(row, ['Kategori', 'kategori', 'Category'], 'Aset');
          const pos = getVal(row, ['Pos_Laporan', 'Pos Laporan', 'posLaporan'], ['Aset', 'Kewajiban', 'Ekuitas'].includes(kat) ? 'Neraca' : 'Laba Rugi');
          const saldo = getVal(row, ['Saldo_Normal', 'Saldo Normal', 'saldoNormal'], ['Aset', 'Beban'].includes(kat) ? 'Debit' : 'Kredit');

          return {
            kode: getVal(row, ['Kode_Akun', 'Kode Akun', 'kode', 'Kode']),
            nama: getVal(row, ['Nama_Akun', 'Nama Akun', 'nama', 'Nama']),
            kategori: kat,
            posLaporan: pos,
            saldoNormal: saldo,
            headerDetail: isHeader ? ('Header' as const) : ('Detail' as const),
            parentKode: getVal(row, ['Parent_Kode', 'Parent Kode', 'parentKode', 'Parent'])
          };
        }).filter(a => a.kode && a.nama);

        const res = importBatchAkun(mapped, replaceMode);
        showToast(res.message, 'success');

      } else if (selectedModule === 'pengadaan') {
        const mapped = fileData.map((row: any) => {
          const nominal = getNum(row, ['Nominal_Pembelian', 'Nominal Pembelian', 'Nominal_Porsi', 'Nominal Porsi', 'nominal', 'Nominal']);
          const qty = getNum(row, ['Jml_Cutting_Pcs', 'Jml Cutting Pcs', 'Qty', 'qty', 'pcs', 'Jumlah']);
          let harga = getNum(row, ['Harga_Per_Pcs', 'Harga Per Pcs', 'Harga', 'harga']);
          if (harga <= 0 && nominal > 0 && qty > 0) {
            harga = Math.round(nominal / qty);
          }

          return {
            Kode_Bahan: getVal(row, ['Kode_Bahan', 'Kode Bahan', 'kode_bahan', 'Kode']),
            Tgl_Pengadaan: getVal(row, ['Tgl_Pengadaan', 'Tgl Pengadaan', 'Tanggal', 'tanggal'], new Date().toISOString().slice(0, 10)),
            Supplier: getVal(row, ['Supplier', 'supplier'], '-'),
            Jenis_Bahan: getVal(row, ['Jenis_Bahan', 'Jenis Bahan', 'jenis_bahan', 'Bahan'], 'Bahan'),
            Kategori_Pakaian: getVal(row, ['Kategori_Pakaian', 'Kategori Pakaian'], 'Umum'),
            Nominal_Porsi: nominal,
            Jml_Cutting_Pcs: qty,
            Size: getVal(row, ['Size', 'size'], 'ALL'),
            Berat: getNum(row, ['Berat_Kg', 'Berat Kg', 'Berat', 'berat']),
            Waste: getNum(row, ['Waste_Kg', 'Waste Kg', 'Waste', 'waste']),
            Harga_Per_Pcs: harga,
            Metode_Bayar: getVal(row, ['Metode_Bayar', 'Metode Bayar'], 'tunai').toLowerCase(),
            Status: getVal(row, ['Status', 'status'], 'Selesai')
          };
        }).filter(p => p.Kode_Bahan);

        const res = importBatchPengadaan(mapped, replaceMode);
        showToast(res.message, 'success');

      } else if (selectedModule === 'barang_jadi') {
        const mapped = fileData.map((row: any, idx: number) => {
          const kode = getVal(row, ['Kode_Barang', 'Kode Barang', 'kode', 'Kode'], `BJ-${String(idx + 1).padStart(4, '0')}`);
          const nama = getVal(row, ['Nama_Barang', 'Nama Barang', 'nama', 'Nama'], 'Barang Jadi');
          return {
            id: `BJ-MIG-${Date.now()}-${idx}`,
            kodeBarang: kode,
            namaBarang: nama,
            kategori: getVal(row, ['Kategori', 'kategori'], 'Kaos'),
            size: getVal(row, ['Size', 'size'], 'L'),
            supplier: getVal(row, ['Supplier', 'supplier'], '-'),
            stok: getNum(row, ['Stok_Awal', 'Stok Awal', 'Stok', 'stok']),
            hargaBeli: getNum(row, ['Harga_Beli', 'Harga Beli', 'harga_beli']),
            hargaJual: getNum(row, ['Harga_Jual', 'Harga Jual', 'harga_jual']),
            minStok: getNum(row, ['Min_Stok', 'Min Stok', 'min_stok'], 5),
            keterangan: getVal(row, ['Keterangan', 'keterangan'], ''),
            createdAt: new Date().toISOString()
          };
        }).filter(b => b.kodeBarang || b.namaBarang);

        const res = importBatchBarangJadi(mapped, replaceMode);
        showToast(res.message, 'success');

      } else if (selectedModule === 'order') {
        const mapped = fileData.map((row: any) => {
          const rawStatus = getVal(row, ['Status', 'status'], 'Order').toLowerCase();
          const statusVal = (!rawStatus || ['order', 'baru', 'order masuk', 'antrian'].includes(rawStatus))
            ? 'Order'
            : getVal(row, ['Status', 'status'], 'Order');

          return {
            Kode_Order: getVal(row, ['Kode_Order', 'Kode Order', 'kode_order', 'Kode']),
            Tanggal: getVal(row, ['Tanggal', 'tanggal'], new Date().toISOString().slice(0, 10)),
            Nama_Pemesan: getVal(row, ['Nama_Pemesan', 'Nama Pemesan', 'nama_pemesan'], 'Pelanggan Umum'),
            No_Telepon: getVal(row, ['No_Telepon', 'No Telepon', 'telepon'], '-'),
            Alamat_Pemesan: getVal(row, ['Alamat_Pemesan', 'Alamat Pemesan', 'alamat'], '-'),
            Kategori_Pemesan: getVal(row, ['Kategori_Pemesan', 'Kategori Pemesan'], 'Umum'),
            Channel_Penjualan: getVal(row, ['Channel_Penjualan', 'Channel Penjualan', 'Channel', 'Kategori_Pemesan', 'Kategori Pemesan'], 'Custom Order'),
            Jenis_Pakaian: getVal(row, ['Jenis_Pakaian', 'Jenis Pakaian'], 'Kaos'),
            Size: getVal(row, ['Size', 'size'], 'L'),
            Jumlah_Order: getNum(row, ['Jumlah_Order', 'Jumlah Order', 'Qty', 'qty', 'pcs'], 1),
            Kode_Bahan: getVal(row, ['Kode_Bahan', 'Kode Bahan'], '-'),
            Estimasi_HPP: getNum(row, ['Estimasi_HPP', 'Estimasi HPP', 'HPP', 'hpp']),
            Harga_Jual: getNum(row, ['Harga_Jual', 'Harga Jual', 'harga_jual', 'Harga']),
            DP: getNum(row, ['DP', 'dp', 'Uang_Muka', 'Uang Muka']),
            Status: statusVal,
            No_Pesanan_Marketplace: getVal(row, ['No_Pesanan_Marketplace', 'No Pesanan Marketplace', 'No_Pesanan', 'No Pesanan'], ''),
            Kurir_Pengiriman: getVal(row, ['Kurir_Pengiriman', 'Kurir Pengiriman', 'Kurir', 'kurir'], ''),
            No_Resi: getVal(row, ['No_Resi', 'No Resi', 'Resi', 'resi'], ''),
            Catatan_Pembeli: getVal(row, ['Catatan_Pembeli', 'Catatan Pembeli'], ''),
            Keterangan: getVal(row, ['Keterangan', 'keterangan'], '')
          };
        }).filter(o => o.Kode_Order);

        const res = importBatchOrder(mapped, replaceMode);
        showToast(res.message, 'success');

      } else if (selectedModule === 'jurnal') {
        const mapped = fileData.map((row: any, idx: number) => {
          const noJurnal = getVal(row, ['No_Jurnal', 'No Jurnal', 'Id_Jurnal', 'Id Jurnal', 'Nomor_Jurnal', 'Nomor Jurnal']);
          const tanggal = getVal(row, ['Tanggal', 'tanggal'], new Date().toISOString().slice(0, 10));
          const referensi = getVal(row, ['Referensi', 'referensi'], 'SALDO_AWAL');
          
          // Entri jurnal berpasangan (Debit & Kredit) wajib memiliki idJurnal grup yang sama agar balance dan tidak memicu audit imbalance
          const generatedIdJurnal = noJurnal || `JRN-${tanggal.replace(/-/g, '')}-${referensi}`;
          const kdAkun = getVal(row, ['Kode_Akun', 'Kode Akun', 'kode_akun', 'Kode']);

          return {
            idJurnal: generatedIdJurnal,
            timestamp: new Date().toISOString(),
            tanggal: tanggal,
            keterangan: getVal(row, ['Keterangan', 'keterangan'], 'Saldo Awal Migrasi'),
            kodeAkun: kdAkun,
            namaAkun: getVal(row, ['Nama_Akun', 'Nama Akun', 'nama_akun']),
            debit: getNum(row, ['Debit', 'debit']),
            kredit: getNum(row, ['Kredit', 'kredit']),
            referensi: referensi,
            tipeJurnal: 'SALDO_AWAL'
          };
        }).filter(j => j.kodeAkun);

        const res = importBatchJurnal(mapped, replaceMode);
        showToast(res.message, 'success');
      }

      setFileData(null);
      setFileName('');
    } catch (err: any) {
      console.error(err);
      showToast('Terjadi kesalahan saat memproses data import.', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-indigo-500/20 border border-indigo-400/30 px-3 py-1 rounded-full text-xs font-bold text-indigo-300 mb-2">
              <Database className="w-3.5 h-3.5" />
              <span>Modul Migrasi System</span>
            </div>
            <h2 className="text-2xl font-black tracking-tight">
              Migrasi Data & Upload Excel
            </h2>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Fasilitas import massal dari sistem lama ke ATRA sys. Unduh template Excel resmi, isi data usaha Anda, lalu upload untuk sinkronisasi instan ke database lokal & cloud.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => downloadTemplate(selectedModule)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-4 rounded-xl transition text-xs shadow-md flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Template ({selectedModule.toUpperCase()})</span>
            </button>
          </div>
        </div>
      </div>

      {/* 1-CLICK MIGRATION CARD (CUT-OFF 31 OKTOBER 2026) */}
      <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 rounded-2xl p-6 text-white shadow-xl border border-indigo-500/30 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Paket Migrasi Data Resmi (Cut-Off 31 Okt 2026)</span>
              </span>
              <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full text-xs font-bold">
                Standar SAK EMKM
              </span>
              <span className="px-2.5 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full text-xs font-bold">
                Pilihan 2 (YTD Lengkap)
              </span>
            </div>
            <h3 className="text-xl font-black text-white">
              Terapkan Migrasi Master CoA, Persediaan Fisik, & Saldo Awal YTD
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Seluruh data bisnis cut-off 31 Oktober 2026 telah diverifikasi dan diaudit 100% seimbang (Debit = Kredit = Rp 191.148.155,00 | Selisih = Rp 0,00). Klik tombol di samping untuk menerapkan master akun SAK, persediaan bahan kain, cutting setengah jadi, barang jadi siap jual, dan seluruh saldo awal ke database.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 backdrop-blur-sm">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Master Akun CoA</p>
                <p className="text-base font-black text-indigo-300 mt-0.5">66 Akun</p>
                <p className="text-[10px] text-slate-400">SAK EMKM Terstruktur</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 backdrop-blur-sm">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Stok Bahan Baku</p>
                <p className="text-base font-black text-emerald-300 mt-0.5">Rp 813.000</p>
                <p className="text-[10px] text-slate-400">1 Kain (PO Gereja)</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 backdrop-blur-sm">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Setengah Jadi (Cutting)</p>
                <p className="text-base font-black text-sky-300 mt-0.5">Rp 2.804.904</p>
                <p className="text-[10px] text-slate-400">4 Pola (51 pcs)</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 backdrop-blur-sm">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Barang Jadi Toko</p>
                <p className="text-base font-black text-amber-300 mt-0.5">Rp 14.833.000</p>
                <p className="text-[10px] text-slate-400">12 Item (203 pcs)</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center sm:items-end justify-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExecuteMigrasi}
              disabled={isExecutingMigrasi}
              className="w-full sm:w-auto px-6 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black text-sm rounded-xl shadow-lg hover:shadow-emerald-500/25 transition duration-200 flex items-center justify-center gap-2.5 active:scale-95 disabled:opacity-50"
            >
              {isExecutingMigrasi ? (
                <>
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Menerapkan Migrasi...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-amber-300" />
                  <span>⚡ Terapkan Seluruh Data Migrasi (1-Click)</span>
                </>
              )}
            </button>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
              <Scale className="w-3.5 h-3.5 text-emerald-400" />
              <span>Debit = Kredit = Rp 191.148.155 (Selisih: Rp 0,00)</span>
            </div>
          </div>
        </div>
      </div>

      {/* PANDUAN MIGRASI STEP-BY-STEP */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-4">
          <Info className="w-5 h-5 text-indigo-600" />
          <span>Panduan Tahapan Migrasi Data Sistem Lama</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Step 1 */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl relative">
            <span className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-xs mb-2">
              1
            </span>
            <h4 className="text-xs font-bold text-slate-800">Unduh Template Excel</h4>
            <p className="text-[11px] text-slate-500 mt-1">
              Pilih modul data yang ingin di-migrasi dan unduh file template Excel resmi dengan kolom standar.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl relative">
            <span className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-xs mb-2">
              2
            </span>
            <h4 className="text-xs font-bold text-slate-800">Isi Data Usaha</h4>
            <p className="text-[11px] text-slate-500 mt-1">
              Pindahkan data dari sistem lama ke kolom template sesuai format contoh yang disediakan.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl relative">
            <span className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-xs mb-2">
              3
            </span>
            <h4 className="text-xs font-bold text-slate-800">Upload & Preview Data</h4>
            <p className="text-[11px] text-slate-500 mt-1">
              Unggah file Excel yang telah diisi. Sistem akan menampilkan pratinjau data sebelum di-import.
            </p>
          </div>

          {/* Step 4 */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl relative">
            <span className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-xs mb-2">
              4
            </span>
            <h4 className="text-xs font-bold text-slate-800">Konfirmasi & Simpan</h4>
            <p className="text-[11px] text-slate-500 mt-1">
              Klik simpan untuk memasukkan seluruh baris data ke database ATRA sys secara otomatis.
            </p>
          </div>
        </div>
      </div>

      {/* MODUL SELECTOR & DOWNLOAD CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Card 1: Akun */}
        <div
          onClick={() => setSelectedModule('akun')}
          className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
            selectedModule === 'akun'
              ? 'bg-indigo-50 border-indigo-500 shadow-md ring-2 ring-indigo-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-lg font-bold text-[11px]">
                Modul 1
              </span>
              {selectedModule === 'akun' && (
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
              )}
            </div>
            <h4 className="font-bold text-slate-800 text-sm">Daftar Akun / CoA</h4>
            <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
              Master kode akun SAK EMKM, kategori neraca, dan saldo normal.
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              downloadTemplate('akun');
            }}
            className="mt-3.5 w-full py-1.5 bg-white border border-indigo-200 hover:bg-indigo-50 text-indigo-700 rounded-xl font-bold text-[11px] transition flex items-center justify-center gap-1"
          >
            <Download className="w-3 h-3" />
            <span>Unduh Template</span>
          </button>
        </div>

        {/* Card 2: Pengadaan Bahan */}
        <div
          onClick={() => setSelectedModule('pengadaan')}
          className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
            selectedModule === 'pengadaan'
              ? 'bg-cyan-50 border-cyan-500 shadow-md ring-2 ring-cyan-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="px-2 py-1 bg-cyan-100 text-cyan-700 rounded-lg font-bold text-[11px]">
                Modul 2
              </span>
              {selectedModule === 'pengadaan' && (
                <CheckCircle2 className="w-4 h-4 text-cyan-600" />
              )}
            </div>
            <h4 className="font-bold text-slate-800 text-sm">Bahan Baku (Kain)</h4>
            <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
              Stok awal kain, supplier, berat, waste, dan estimasi pcs cutting.
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              downloadTemplate('pengadaan');
            }}
            className="mt-3.5 w-full py-1.5 bg-white border border-cyan-200 hover:bg-cyan-50 text-cyan-700 rounded-xl font-bold text-[11px] transition flex items-center justify-center gap-1"
          >
            <Download className="w-3 h-3" />
            <span>Unduh Template</span>
          </button>
        </div>

        {/* Card 3: Barang Jadi */}
        <div
          onClick={() => setSelectedModule('barang_jadi')}
          className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
            selectedModule === 'barang_jadi'
              ? 'bg-purple-50 border-purple-500 shadow-md ring-2 ring-purple-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-lg font-bold text-[11px]">
                Modul 3
              </span>
              {selectedModule === 'barang_jadi' && (
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
              )}
            </div>
            <h4 className="font-bold text-slate-800 text-sm">Stok Barang Jadi</h4>
            <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
              Pakaian jadi siap jual POS toko, harga beli, dan harga jual.
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              downloadTemplate('barang_jadi');
            }}
            className="mt-3.5 w-full py-1.5 bg-white border border-purple-200 hover:bg-purple-50 text-purple-700 rounded-xl font-bold text-[11px] transition flex items-center justify-center gap-1"
          >
            <Download className="w-3 h-3" />
            <span>Unduh Template</span>
          </button>
        </div>

        {/* Card 4: Order */}
        <div
          onClick={() => setSelectedModule('order')}
          className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
            selectedModule === 'order'
              ? 'bg-emerald-50 border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg font-bold text-[11px]">
                Modul 4
              </span>
              {selectedModule === 'order' && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              )}
            </div>
            <h4 className="font-bold text-slate-800 text-sm">Order Penjualan</h4>
            <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
              Pesanan pelanggan, harga jual, DP, HPP, resi kurir, dan channel.
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              downloadTemplate('order');
            }}
            className="mt-3.5 w-full py-1.5 bg-white border border-emerald-200 hover:bg-emerald-50 text-emerald-700 rounded-xl font-bold text-[11px] transition flex items-center justify-center gap-1"
          >
            <Download className="w-3 h-3" />
            <span>Unduh Template</span>
          </button>
        </div>

        {/* Card 5: Jurnal */}
        <div
          onClick={() => setSelectedModule('jurnal')}
          className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
            selectedModule === 'jurnal'
              ? 'bg-amber-50 border-amber-500 shadow-md ring-2 ring-amber-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-lg font-bold text-[11px]">
                Modul 5
              </span>
              {selectedModule === 'jurnal' && (
                <CheckCircle2 className="w-4 h-4 text-amber-600" />
              )}
            </div>
            <h4 className="font-bold text-slate-800 text-sm">Jurnal & Saldo Awal</h4>
            <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
              Neraca awal kas, bank BCA, dan modal disetor berpasangan.
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              downloadTemplate('jurnal');
            }}
            className="mt-3.5 w-full py-1.5 bg-white border border-amber-200 hover:bg-amber-50 text-amber-700 rounded-xl font-bold text-[11px] transition flex items-center justify-center gap-1"
          >
            <Download className="w-3 h-3" />
            <span>Unduh Template</span>
          </button>
        </div>
      </div>

      {/* UPLOAD FORM SECTION */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Upload className="w-5 h-5 text-indigo-600" />
              <span>Upload & Import File Excel ({selectedModule.toUpperCase()})</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Pilih file <code className="bg-slate-100 px-1 rounded">.xlsx</code>, <code className="bg-slate-100 px-1 rounded">.xls</code>, atau <code className="bg-slate-100 px-1 rounded">.csv</code> yang sudah diisi.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-2 cursor-pointer bg-slate-50 p-2 rounded-xl border border-slate-200">
              <input
                type="checkbox"
                checked={replaceMode}
                onChange={e => setReplaceMode(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
              />
              <span>Timpa / Replace Semua Data Eksisting</span>
            </label>
          </div>
        </div>

        {/* DRAG AND DROP FILE INPUT */}
        <div className="border-2 border-dashed border-slate-300 hover:border-indigo-400 bg-slate-50/50 hover:bg-indigo-50/30 rounded-2xl p-8 text-center transition cursor-pointer relative">
          <input
            type="file"
            accept=".xlsx, .xls, .csv"
            onChange={handleFileUpload}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">
                {fileName ? fileName : 'Klik atau Drag & Drop file Excel di sini'}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Format didukung: XLSX, XLS, CSV (Maksimal 10MB)
              </p>
            </div>
          </div>
        </div>

        {/* PREVIEW TABLE IF FILE LOADED */}
        {fileData && fileData.length > 0 && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-emerald-600" />
                <span>Pratinjau Data ({fileData.length} baris siap di-import)</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setFileData(null);
                  setFileName('');
                }}
                className="text-xs text-rose-600 hover:underline font-bold"
              >
                Batalkan File
              </button>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-x-auto max-h-64">
              <table className="w-full text-xs text-left text-slate-700">
                <thead className="bg-slate-100 text-slate-800 font-bold sticky top-0">
                  <tr>
                    <th className="px-3 py-2 border-b">No</th>
                    {Object.keys(fileData[0] || {}).map((col, idx) => (
                      <th key={idx} className="px-3 py-2 border-b whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {fileData.slice(0, 10).map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-bold text-slate-400">{rIdx + 1}</td>
                      {Object.keys(fileData[0] || {}).map((col, cIdx) => (
                        <td key={cIdx} className="px-3 py-2 whitespace-nowrap">
                          {String(row[col] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {fileData.length > 10 && (
              <p className="text-[11px] text-slate-500 italic text-center">
                * Menampilkan 10 baris pertama dari total {fileData.length} baris data.
              </p>
            )}

            <div className="flex justify-end pt-4">
              <button
                type="button"
                onClick={handleProcessImport}
                disabled={isProcessing}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-md text-sm flex items-center gap-2"
              >
                {isProcessing ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>Konfirmasi & Import {fileData.length} Data Ke Database</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
