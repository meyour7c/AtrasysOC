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
  FileCheck
} from 'lucide-react';
import {
  importBatchAkun,
  importBatchPengadaan,
  importBatchOrder,
  importBatchJurnal
} from '../../services/store';

interface MigrasiViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

type ModuleType = 'akun' | 'pengadaan' | 'order' | 'jurnal';

export const MigrasiView: React.FC<MigrasiViewProps> = ({ showToast }) => {
  const [selectedModule, setSelectedModule] = useState<ModuleType>('akun');
  const [replaceMode, setReplaceMode] = useState<boolean>(false);
  const [fileData, setFileData] = useState<any[] | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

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
          Nama_Akun: 'Bank BCA Operasional',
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
          Nama_Akun: 'Hutang Supplier Bahan',
          Tipe_Akun: 'Detail',
          Parent_Kode: '2100',
          Kategori: 'Kewajiban',
          Pos_Laporan: 'Neraca',
          Saldo_Normal: 'Kredit'
        },
        {
          Kode_Akun: '3101',
          Nama_Akun: 'Modal Disetor',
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
    } else if (module === 'order') {
      const sampleOrder = [
        {
          Kode_Order: 'ORD-2026-001',
          Tanggal: '2026-02-01',
          Nama_Pemesan: 'Ahmad Faisal',
          No_Telepon: '081234567890',
          Alamat_Pemesan: 'Jl. Merdeka No 45, Jakarta',
          Kategori_Pemesan: 'Komunitas',
          Jenis_Pakaian: 'Kaos Event Panitia',
          Size: 'L',
          Jumlah_Order: 50,
          Kode_Bahan: 'BHN-001',
          Estimasi_HPP: 1250000,
          Harga_Jual: 2500000,
          DP: 1000000,
          Status: 'Proses',
          Keterangan: 'Sablon Plastisol Depan Belakang'
        },
        {
          Kode_Order: 'ORD-2026-002',
          Tanggal: '2026-02-05',
          Nama_Pemesan: 'Siti Rahma',
          No_Telepon: '085678901234',
          Alamat_Pemesan: 'Jl. Sudirman No 12, Bandung',
          Kategori_Pemesan: 'Instansi',
          Jenis_Pakaian: 'Jaket Almamater',
          Size: 'M',
          Jumlah_Order: 30,
          Kode_Bahan: 'BHN-002',
          Estimasi_HPP: 1800000,
          Harga_Jual: 3600000,
          DP: 2000000,
          Status: 'Antrian',
          Keterangan: 'Bordir Komputer Logo Depan'
        }
      ];

      const ws = XLSX.utils.json_to_sheet(sampleOrder);
      XLSX.utils.book_append_sheet(wb, ws, 'Template_Order');
      XLSX.writeFile(wb, 'Template_3_Order_Penjualan.xlsx');
      showToast('Template Excel Order Penjualan berhasil diunduh.', 'success');
    } else if (module === 'jurnal') {
      const sampleJurnal = [
        {
          Tanggal: '2026-01-01',
          Keterangan: 'Saldo Awal Kas Utama Tunai',
          Kode_Akun: '1101',
          Nama_Akun: 'Kas Utama Tunai',
          Debit: 15000000,
          Kredit: 0,
          Referensi: 'SALDO_AWAL'
        },
        {
          Tanggal: '2026-01-01',
          Keterangan: 'Saldo Awal Bank BCA',
          Kode_Akun: '1102',
          Nama_Akun: 'Bank BCA Operasional',
          Debit: 35000000,
          Kredit: 0,
          Referensi: 'SALDO_AWAL'
        },
        {
          Tanggal: '2026-01-01',
          Keterangan: 'Modal Disetor Awal',
          Kode_Akun: '3101',
          Nama_Akun: 'Modal Disetor',
          Debit: 0,
          Kredit: 50000000,
          Referensi: 'SALDO_AWAL'
        }
      ];

      const ws = XLSX.utils.json_to_sheet(sampleJurnal);
      XLSX.utils.book_append_sheet(wb, ws, 'Template_Jurnal');
      XLSX.writeFile(wb, 'Template_4_Jurnal_SaldoAwal.xlsx');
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
          const tipeRaw = String(row.Tipe_Akun || row.headerDetail || row.tipe || '').toLowerCase();
          const isHeader = tipeRaw.includes('header') || tipeRaw.includes('induk');
          return {
            kode: String(row.Kode_Akun || row.kode || row.Kode || '').trim(),
            nama: String(row.Nama_Akun || row.nama || row.Nama || '').trim(),
            kategori: String(row.Kategori || row.kategori || 'Aset').trim(),
            posLaporan: String(row.Pos_Laporan || row.posLaporan || '').trim(),
            saldoNormal: String(row.Saldo_Normal || row.saldoNormal || '').trim(),
            headerDetail: isHeader ? ('Header' as const) : ('Detail' as const),
            parentKode: String(row.Parent_Kode || row.parentKode || row.Parent || '').trim()
          };
        });
        const res = importBatchAkun(mapped, replaceMode);
        showToast(res.message, 'success');
      } else if (selectedModule === 'pengadaan') {
        const mapped = fileData.map((row: any) => ({
          Kode_Bahan: String(row.Kode_Bahan || row.kode_bahan || row.Kode || '').trim(),
          Tgl_Pengadaan: String(row.Tgl_Pengadaan || row.tanggal || new Date().toISOString().slice(0, 10)).trim(),
          Supplier: String(row.Supplier || row.supplier || '-').trim(),
          Jenis_Bahan: String(row.Jenis_Bahan || row.jenis_bahan || 'Bahan').trim(),
          Kategori_Pakaian: String(row.Kategori_Pakaian || 'Umum').trim(),
          Nominal_Porsi: Number(row.Nominal_Pembelian || row.nominal || 0),
          Jml_Cutting_Pcs: Number(row.Jml_Cutting_Pcs || row.pcs || 0),
          Size: String(row.Size || 'ALL').trim(),
          Berat: Number(row.Berat_Kg || row.berat || 0),
          Waste: Number(row.Waste_Kg || row.waste || 0),
          Harga_Per_Pcs: Number(row.Harga_Per_Pcs || row.harga || 0),
          Metode_Bayar: String(row.Metode_Bayar || 'tunai').toLowerCase().trim(),
          Status: String(row.Status || 'Selesai').trim()
        }));
        const res = importBatchPengadaan(mapped, replaceMode);
        showToast(res.message, 'success');
      } else if (selectedModule === 'order') {
        const mapped = fileData.map((row: any) => ({
          Kode_Order: String(row.Kode_Order || row.kode_order || '').trim(),
          Tanggal: String(row.Tanggal || row.tanggal || new Date().toISOString().slice(0, 10)).trim(),
          Nama_Pemesan: String(row.Nama_Pemesan || row.nama_pemesan || 'Pelanggan').trim(),
          No_Telepon: String(row.No_Telepon || '-').trim(),
          Alamat_Pemesan: String(row.Alamat_Pemesan || '-').trim(),
          Kategori_Pemesan: String(row.Kategori_Pemesan || 'Umum').trim(),
          Jenis_Pakaian: String(row.Jenis_Pakaian || 'Kaos').trim(),
          Size: String(row.Size || 'L').trim(),
          Jumlah_Order: Number(row.Jumlah_Order || row.qty || 1),
          Kode_Bahan: String(row.Kode_Bahan || '-').trim(),
          Estimasi_HPP: Number(row.Estimasi_HPP || 0),
          Harga_Jual: Number(row.Harga_Jual || row.harga_jual || 0),
          DP: Number(row.DP || 0),
          Status: String(row.Status || 'Antrian').trim(),
          Keterangan: String(row.Keterangan || '').trim()
        }));
        const res = importBatchOrder(mapped, replaceMode);
        showToast(res.message, 'success');
      } else if (selectedModule === 'jurnal') {
        const mapped = fileData.map((row: any, idx: number) => ({
          idJurnal: `JRN-IMP-${Date.now()}-${idx}`,
          timestamp: new Date().toISOString(),
          tanggal: String(row.Tanggal || row.tanggal || new Date().toISOString().slice(0, 10)).trim(),
          keterangan: String(row.Keterangan || row.keterangan || 'Saldo Awal Migrasi').trim(),
          kodeAkun: String(row.Kode_Akun || row.kode_akun || '').trim(),
          namaAkun: String(row.Nama_Akun || row.nama_akun || '').trim(),
          debit: Number(row.Debit || row.debit || 0),
          kredit: Number(row.Kredit || row.kredit || 0),
          referensi: String(row.Referensi || 'MIGRASI').trim(),
          tipeJurnal: 'SALDO_AWAL'
        }));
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
              Fasilitas import massal dari sistem lama ke ATRA sys. Unduh template Excel resmi, isi data usaha Anda, lalu upload untuk sinkronisasi instan.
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Card 1: Akun */}
        <div
          onClick={() => setSelectedModule('akun')}
          className={`p-5 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
            selectedModule === 'akun'
              ? 'bg-indigo-50 border-indigo-500 shadow-md ring-2 ring-indigo-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="p-2.5 bg-indigo-100 text-indigo-700 rounded-xl font-bold text-xs">
                Modul 1
              </span>
              {selectedModule === 'akun' && (
                <CheckCircle2 className="w-5 h-5 text-indigo-600" />
              )}
            </div>
            <h4 className="font-bold text-slate-800 text-sm">Daftar Akun / CoA</h4>
            <p className="text-xs text-slate-500 mt-1">
              Master kode akun, kategori aset/kewajiban/pendapatan, dan saldo normal.
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              downloadTemplate('akun');
            }}
            className="mt-4 w-full py-2 bg-white border border-indigo-200 hover:bg-indigo-50 text-indigo-700 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh Template</span>
          </button>
        </div>

        {/* Card 2: Pengadaan */}
        <div
          onClick={() => setSelectedModule('pengadaan')}
          className={`p-5 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
            selectedModule === 'pengadaan'
              ? 'bg-cyan-50 border-cyan-500 shadow-md ring-2 ring-cyan-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="p-2.5 bg-cyan-100 text-cyan-700 rounded-xl font-bold text-xs">
                Modul 2
              </span>
              {selectedModule === 'pengadaan' && (
                <CheckCircle2 className="w-5 h-5 text-cyan-600" />
              )}
            </div>
            <h4 className="font-bold text-slate-800 text-sm">Pengadaan & Stok Bahan</h4>
            <p className="text-xs text-slate-500 mt-1">
              Stok awal bahan baku, nama kain, supplier, cutting pcs, dan harga per pcs.
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              downloadTemplate('pengadaan');
            }}
            className="mt-4 w-full py-2 bg-white border border-cyan-200 hover:bg-cyan-50 text-cyan-700 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh Template</span>
          </button>
        </div>

        {/* Card 3: Order */}
        <div
          onClick={() => setSelectedModule('order')}
          className={`p-5 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
            selectedModule === 'order'
              ? 'bg-emerald-50 border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl font-bold text-xs">
                Modul 3
              </span>
              {selectedModule === 'order' && (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              )}
            </div>
            <h4 className="font-bold text-slate-800 text-sm">Order Penjualan</h4>
            <p className="text-xs text-slate-500 mt-1">
              Data pemesan, jumlah pcs, harga jual, DP, HPP, dan status pengerjaan.
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              downloadTemplate('order');
            }}
            className="mt-4 w-full py-2 bg-white border border-emerald-200 hover:bg-emerald-50 text-emerald-700 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh Template</span>
          </button>
        </div>

        {/* Card 4: Jurnal */}
        <div
          onClick={() => setSelectedModule('jurnal')}
          className={`p-5 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
            selectedModule === 'jurnal'
              ? 'bg-amber-50 border-amber-500 shadow-md ring-2 ring-amber-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="p-2.5 bg-amber-100 text-amber-700 rounded-xl font-bold text-xs">
                Modul 4
              </span>
              {selectedModule === 'jurnal' && (
                <CheckCircle2 className="w-5 h-5 text-amber-600" />
              )}
            </div>
            <h4 className="font-bold text-slate-800 text-sm">Jurnal & Saldo Awal</h4>
            <p className="text-xs text-slate-500 mt-1">
              Catatan jurnal pembukuan awal dan saldo kas/bank neraca awal.
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              downloadTemplate('jurnal');
            }}
            className="mt-4 w-full py-2 bg-white border border-amber-200 hover:bg-amber-50 text-amber-700 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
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
