import * as XLSX from 'xlsx';
import { OrderItem } from '../types';

export interface ExportLaporanOrderOptions {
  batchNumber?: string;
  filename?: string;
}

/**
 * Format date from ISO (YYYY-MM-DD) to DD/MM/YYYY
 */
function formatDateDDMMYYYY(dateStr?: string): string {
  if (!dateStr) return '';
  const clean = dateStr.slice(0, 10);
  const parts = clean.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

/**
 * Exports orders in standard ATRA Garment Production Format
 * exactly matching 'Laporan Order (Contoh Laporan)'
 */
export function exportLaporanOrderExcel(
  orders: OrderItem[],
  options?: ExportLaporanOrderOptions
): string {
  const wsData: any[][] = [];

  // Row 1: Merged Title
  wsData.push(['LAPORAN ORDER']);

  // Row 2: Nomor Batch
  wsData.push([`NOMOR BATCH : ${options?.batchNumber || ''}`]);

  // Row 3: Blank separator
  wsData.push([]);

  // Row 4: Column Headers (15 Columns)
  wsData.push([
    'Tanggal',
    'Kode Order',
    'Kategori Pemesan',
    'Jenis Pakaian',
    'Ukuran',
    'Jumlah',
    'Harga Diterima Penjual',
    'Nomor Order',
    'Catatan',
    'Bahan',
    'Print',
    'Press',
    'Jahit',
    'Kirim',
    'Retur'
  ]);

  // Helper status checks
  const getProgressFlags = (status?: string, statusJahit?: string, statusKirim?: string) => {
    const s = (status || '').toLowerCase();
    const sj = (statusJahit || '').toLowerCase();
    const sk = (statusKirim || '').toLowerCase();

    const isPressDone = s.includes('print') || s.includes('jahit') || s.includes('kirim') || s.includes('selesai') || s.includes('terkirim');
    const isJahitDone = sj === 'selesai' || s.includes('jahit selesai') || s.includes('kirim') || s.includes('terkirim');
    const isKirimDone = sk === 'selesai' || s.includes('terkirim') || s.includes('dalam pengiriman');
    const isRetur = s.includes('retur') || s.includes('batal');

    return {
      press: isPressDone ? '✓' : '',
      jahit: isJahitDone ? '✓' : '',
      kirim: isKirimDone ? '✓' : '',
      retur: isRetur ? '✓' : ''
    };
  };

  // Populate data rows (Break down multi-item orders into individual rows)
  orders.forEach(o => {
    const flags = getProgressFlags(o.Status, o.Status_Jahit, o.Status_Kirim);
    const tgl = formatDateDDMMYYYY(o.Tanggal);
    const kategori = o.Channel_Penjualan || o.Kategori_Pemesan || 'Customer';
    const noPesananMp = o.No_Pesanan_Marketplace || o.Kode_Order;

    if (o.items && o.items.length > 0) {
      o.items.forEach(it => {
        const qty = Number(it.qty) || 1;
        const subtotal = Number(it.subtotal) || (qty * (Number(it.hargaSatuan) || 0)) || 0;
        const biayaBahan = Number(it.estimasiHppPerUnit) || 0;
        const biayaPrint = o.Biaya_Print_Terhitung ? Math.round(Number(o.Biaya_Print_Terhitung) / (o.Jumlah_Order || 1)) : 0;
        const catatan = (it.catatanItem || o.Catatan_Pembeli || o.Keterangan || '').trim();

        wsData.push([
          tgl,
          o.Kode_Order,
          kategori,
          it.jenisPakaian || o.Jenis_Pakaian || 'Kaos',
          it.size || o.Size || '-',
          qty,
          subtotal,
          noPesananMp,
          catatan,
          biayaBahan,
          biayaPrint,
          flags.press,
          flags.jahit,
          flags.kirim,
          flags.retur
        ]);
      });
    } else {
      const qty = Number(o.Jumlah_Order) || 1;
      const harga = Number(o.Harga_Jual) || 0;
      const biayaBahan = Number(o.Estimasi_HPP) || 0;
      const biayaPrint = Number(o.Biaya_Print_Terhitung) || 0;
      const catatan = (o.Catatan_Pembeli || o.Keterangan || '').trim();

      wsData.push([
        tgl,
        o.Kode_Order,
        kategori,
        o.Jenis_Pakaian || 'Kaos',
        o.Size || '-',
        qty,
        harga,
        noPesananMp,
        catatan,
        biayaBahan,
        biayaPrint,
        flags.press,
        flags.jahit,
        flags.kirim,
        flags.retur
      ]);
    }
  });

  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Column widths
  ws['!cols'] = [
    { wch: 13 }, // Tanggal
    { wch: 18 }, // Kode Order
    { wch: 28 }, // Kategori Pemesan
    { wch: 16 }, // Jenis Pakaian
    { wch: 12 }, // Ukuran
    { wch: 10 }, // Jumlah
    { wch: 22 }, // Harga Diterima Penjual
    { wch: 26 }, // Nomor Order
    { wch: 28 }, // Catatan
    { wch: 16 }, // Bahan
    { wch: 16 }, // Print
    { wch: 8 },  // Press
    { wch: 8 },  // Jahit
    { wch: 8 },  // Kirim
    { wch: 8 }   // Retur
  ];

  // Merge A1:O1 for Title
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 14 } }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Laporan Order');

  const nowIso = new Date().toISOString().slice(0, 10);
  const defaultFilename = options?.filename || (options?.batchNumber 
    ? `Laporan_Order_Batch_${options.batchNumber}_${nowIso}.xlsx`
    : `Laporan_Order_${nowIso}.xlsx`
  );

  XLSX.writeFile(wb, defaultFilename);
  return defaultFilename;
}
