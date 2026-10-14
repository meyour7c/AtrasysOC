import * as XLSX from 'xlsx';
import { MarketplaceIncomingOrder, OrderSubItem } from '../types';

export interface ParseExcelResult {
  success: boolean;
  channel: 'Shopee' | 'Tokopedia' | 'TikTok Shop' | 'Lazada' | 'Blibli' | 'Lainnya';
  orders: MarketplaceIncomingOrder[];
  totalItems: number;
  totalOrders: number;
  errors: string[];
}

/**
 * Mendeteksi channel marketplace berdasarkan nama kolom di header file Excel/CSV.
 */
function detectMarketplaceChannel(headers: string[]): 'Shopee' | 'TikTok Shop' | 'Tokopedia' | 'Lazada' | 'Lainnya' {
  const normHeaders = headers.map(h => (h || '').toString().toLowerCase().trim());

  // Indikator Shopee
  if (
    normHeaders.some(h => h.includes('no. pesanan') || h.includes('no pesanan')) &&
    normHeaders.some(h => h.includes('opsi pengiriman') || h.includes('nama variasi') || h.includes('waktu pesanan dibuat'))
  ) {
    return 'Shopee';
  }

  // Indikator TikTok Shop
  if (
    normHeaders.some(h => h === 'order id' || h === 'order_id') &&
    normHeaders.some(h => h.includes('seller sku') || h.includes('shipping provider') || h.includes('sku unit') || h.includes('buyer message'))
  ) {
    return 'TikTok Shop';
  }

  // Indikator Tokopedia
  if (
    normHeaders.some(h => h.includes('nomor invoice') || h.includes('no invoice') || h.includes('no. invoice'))
  ) {
    return 'Tokopedia';
  }

  // Indikator Lazada
  if (normHeaders.some(h => h.includes('order item id') || h.includes('tracking code'))) {
    return 'Lazada';
  }

  return 'Lainnya';
}

/**
 * Mencari nilai kolom berdasarkan beberapa kemungkinan nama header.
 */
function getColumnValue(row: Record<string, any>, candidates: string[]): any {
  for (const cand of candidates) {
    const candNorm = cand.toLowerCase().trim();
    for (const key of Object.keys(row)) {
      if (key.toLowerCase().trim() === candNorm) {
        return row[key];
      }
    }
  }
  return undefined;
}

/**
 * Ekstraksi ukuran pakaian dari string variasi atau nama produk.
 */
function extractSize(variationText: string, productName: string): string {
  const fullText = `${variationText} ${productName}`.toUpperCase();
  const sizes = ['XXXL', '3XL', 'XXL', '2XL', 'XL', 'L', 'M', 'S', 'XS', 'ALL SIZE', 'OVERSIZE'];
  
  for (const s of sizes) {
    const regex = new RegExp(`\\b${s}\\b`, 'i');
    if (regex.test(fullText)) {
      return s === '3XL' ? 'XXXL' : (s === '2XL' ? 'XXL' : s);
    }
  }
  return 'L'; // Default size
}

/**
 * Ekstraksi jenis bahan dari teks.
 */
function extractBahan(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('combed 24s')) return 'Cotton Combed 24s';
  if (t.includes('combed 20s')) return 'Cotton Combed 20s';
  if (t.includes('fleece') || t.includes('hoodie') || t.includes('sweater')) return 'Cotton Fleece';
  if (t.includes('baby terry') || t.includes('terry')) return 'Baby Terry';
  if (t.includes('polo') || t.includes('lacoste') || t.includes('wangki')) return 'Lacoste Pique';
  if (t.includes('taslan') || t.includes('parasut')) return 'Taslan WP';
  return 'Cotton Combed 30s'; // Default konveksi
}

/**
 * Ekstraksi jenis pakaian dari teks.
 */
function extractJenisPakaian(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('hoodie')) return 'Hoodie';
  if (t.includes('jacket') || t.includes('jaket')) return 'Jaket';
  if (t.includes('sweater') || t.includes('crewneck')) return 'Sweater';
  if (t.includes('polo')) return 'Polo Shirt';
  if (t.includes('kemeja')) return 'Kemeja';
  if (t.includes('totebag') || t.includes('tote')) return 'Totebag';
  return 'Kaos'; // Default pakaian
}

/**
 * Fungsi Parser Utama: Membaca file Excel/CSV hasil export marketplace
 * dan mengelompokkan multi-item per nomor order.
 */
export async function parseMarketplaceExcel(
  file: File,
  forcedChannel?: 'Shopee' | 'Tokopedia' | 'TikTok Shop' | 'Lazada' | 'Blibli' | 'Lainnya'
): Promise<ParseExcelResult> {
  const errors: string[] = [];

  try {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true });

    if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
      return {
        success: false,
        channel: 'Lainnya',
        orders: [],
        totalItems: 0,
        totalOrders: 0,
        errors: ['File Excel kosong atau tidak memiliki lembar kerja (worksheet).']
      };
    }

    const firstSheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[firstSheetName];
    const rawData = XLSX.utils.sheet_to_json<Record<string, any>>(sheet, { defval: '', raw: false });

    if (!rawData || rawData.length === 0) {
      return {
        success: false,
        channel: 'Lainnya',
        orders: [],
        totalItems: 0,
        totalOrders: 0,
        errors: ['Tidak ada baris data transaksi yang ditemukan di sheet pertama.']
      };
    }

    // Ambil header dari baris pertama data
    const headers = Object.keys(rawData[0]);
    const detectedChannel = forcedChannel || detectMarketplaceChannel(headers);

    // Grouping baris per Nomor Pesanan
    const groupedOrders: Record<string, any[]> = {};

    for (let i = 0; i < rawData.length; i++) {
      const row = rawData[i];

      // Ambil Order ID
      const orderId = String(
        getColumnValue(row, [
          'No. Pesanan',
          'No Pesanan',
          'Order ID',
          'Order_ID',
          'Nomor Invoice',
          'No Invoice',
          'No. Invoice',
          'ID Pesanan',
          'Invoice',
          'Order Number'
        ]) || ''
      ).trim();

      // Lewati baris kosong atau baris rekapitulasi summary
      if (!orderId || orderId.toLowerCase() === 'total' || orderId.toLowerCase() === 'grand total') {
        continue;
      }

      if (!groupedOrders[orderId]) {
        groupedOrders[orderId] = [];
      }
      groupedOrders[orderId].push(row);
    }

    const orderIdKeys = Object.keys(groupedOrders);
    if (orderIdKeys.length === 0) {
      return {
        success: false,
        channel: detectedChannel,
        orders: [],
        totalItems: 0,
        totalOrders: 0,
        errors: ['Gagal menemukan kolom Nomor Pesanan / Order ID / Nomor Invoice pada file.']
      };
    }

    const batchId = `IMP-${Date.now().toString().slice(-6)}`;
    const parsedOrders: MarketplaceIncomingOrder[] = [];
    let grandTotalItems = 0;

    for (let idx = 0; idx < orderIdKeys.length; idx++) {
      const orderId = orderIdKeys[idx];
      const rows = groupedOrders[orderId];
      const firstRow = rows[0];

      // Data Penerima / Pembeli
      const namaPembeli = String(
        getColumnValue(firstRow, [
          'Nama Penerima',
          'Nama Pembeli',
          'Recipient',
          'Recipient Name',
          'Customer Name',
          'Customer',
          'Nama Lengkap'
        ]) || `Pembeli ${detectedChannel} #${orderId.slice(-4)}`
      ).trim();

      const noTelepon = String(
        getColumnValue(firstRow, [
          'No. Telepon',
          'No Telepon',
          'Phone #',
          'Phone Number',
          'Telepon',
          'No. HP',
          'No HP',
          'Mobile'
        ]) || '-'
      ).trim();

      // Alamat
      const rawAlamat = String(
        getColumnValue(firstRow, [
          'Alamat Pengiriman',
          'Detail Address',
          'Shipping Address',
          'Alamat',
          'Delivery Address',
          'Address'
        ]) || ''
      ).trim();

      const kota = String(getColumnValue(firstRow, ['Kota/Kabupaten', 'Kota', 'City', 'Kabupaten']) || '').trim();
      const provinsi = String(getColumnValue(firstRow, ['Provinsi', 'Province']) || '').trim();
      const kodePos = String(getColumnValue(firstRow, ['Kode Pos', 'Postal Code', 'Zip Code']) || '').trim();

      let alamatLengkap = rawAlamat;
      if (kota && !alamatLengkap.toLowerCase().includes(kota.toLowerCase())) alamatLengkap += `, ${kota}`;
      if (provinsi && !alamatLengkap.toLowerCase().includes(provinsi.toLowerCase())) alamatLengkap += `, ${provinsi}`;
      if (kodePos && !alamatLengkap.includes(kodePos)) alamatLengkap += ` ${kodePos}`;
      if (!alamatLengkap) alamatLengkap = 'Alamat Pengiriman Sesuai Label Marketplace';

      // Kurir & Resi
      const kurir = String(
        getColumnValue(firstRow, [
          'Opsi Pengiriman',
          'Jasa Kirim',
          'Kurir',
          'Shipping Provider Name',
          'Shipping Provider',
          'Courier',
          'Ekspedisi'
        ]) || 'Reguler Marketplace'
      ).trim();

      const noResi = String(
        getColumnValue(firstRow, [
          'No. Resi',
          'No Resi',
          'Tracking ID',
          'Tracking Number',
          'Nomor Resi',
          'Resi'
        ]) || ''
      ).trim();

      // Tanggal Order
      const rawTgl = String(
        getColumnValue(firstRow, [
          'Waktu Pesanan Dibuat',
          'Created Time',
          'Tanggal Pembayaran',
          'Tanggal Pesanan',
          'Payment Date',
          'Order Date',
          'Waktu Pembayaran'
        ]) || ''
      ).trim();

      let tanggalOrder = new Date().toISOString().slice(0, 16).replace('T', ' ');
      if (rawTgl) {
        try {
          const parsedDate = new Date(rawTgl);
          if (!isNaN(parsedDate.getTime())) {
            tanggalOrder = parsedDate.toISOString().slice(0, 16).replace('T', ' ');
          } else {
            tanggalOrder = rawTgl.slice(0, 16);
          }
        } catch {
          tanggalOrder = rawTgl.slice(0, 16);
        }
      }

      // Catatan Pembeli
      const catatanPembeli = String(
        getColumnValue(firstRow, [
          'Catatan Pembeli',
          'Pesan dari Pembeli',
          'Buyer Message',
          'Buyer Note',
          'Catatan untuk Penjual',
          'Catatan'
        ]) || ''
      ).trim();

      // Parse Multi-Item dalam Pesanan Ini
      const subItems: OrderSubItem[] = [];

      rows.forEach((r, itemIdx) => {
        const rawProductName = String(
          getColumnValue(r, [
            'Nama Produk',
            'Product Name',
            'Nama Barang',
            'Item Name',
            'Deskripsi Produk'
          ]) || `Item #${itemIdx + 1}`
        ).trim();

        const rawVariation = String(
          getColumnValue(r, [
            'Nama Variasi',
            'Variation',
            'SKU Information',
            'Variasi',
            'Option',
            'Warna/Ukuran'
          ]) || ''
        ).trim();

        // Qty
        const rawQty = getColumnValue(r, ['Jumlah', 'Quantity', 'Jumlah Produk', 'Jumlah Barang', 'Qty']);
        const qty = Math.max(1, parseInt(String(rawQty).replace(/[^0-9]/g, '') || '1', 10));

        // Harga Satuan
        const rawPrice = getColumnValue(r, [
          'Harga Setelah Diskon',
          'Deal Price',
          'Harga Awal',
          'SKU Unit Original Price',
          'Harga Jual',
          'Harga Barang',
          'Harga Satuan',
          'Unit Price'
        ]);
        const hargaSatuan = Math.max(0, parseFloat(String(rawPrice || '0').replace(/[^0-9.]/g, '')) || 0);

        // Subtotal
        const rawSubtotal = getColumnValue(r, ['Total Harga Produk', 'Subtotal', 'Total Harga']);
        let subtotal = parseFloat(String(rawSubtotal || '0').replace(/[^0-9.]/g, '')) || (qty * hargaSatuan);
        if (subtotal === 0 && hargaSatuan > 0) {
          subtotal = qty * hargaSatuan;
        }

        const size = extractSize(rawVariation, rawProductName);
        const jenisBahan = extractBahan(`${rawProductName} ${rawVariation}`);
        const jenisPakaian = extractJenisPakaian(rawProductName);

        subItems.push({
          id: `ITEM-${itemIdx + 1}`,
          namaItem: rawVariation ? `${rawProductName} (${rawVariation})` : rawProductName,
          jenisPakaian,
          kodeBahan: jenisBahan,
          namaBahan: jenisBahan,
          warna: rawVariation.split(',')[0]?.trim() || 'Standar',
          size,
          qty,
          hargaSatuan,
          subtotal,
          posisiPrint: 'Dada Depan A4',
          catatanItem: rawVariation ? `Variasi: ${rawVariation}` : ''
        });

        grandTotalItems += qty;
      });

      const totalQty = subItems.reduce((acc, it) => acc + it.qty, 0);
      const totalHarga = subItems.reduce((acc, it) => acc + it.subtotal, 0);

      parsedOrders.push({
        id: `IMP-${detectedChannel.slice(0, 3).toUpperCase()}-${orderId.slice(-6)}-${Date.now().toString().slice(-4)}`,
        channel: detectedChannel,
        noPesananMarketplace: orderId,
        tanggalOrder,
        namaPembeli,
        noTelepon,
        alamatPengiriman: alamatLengkap,
        kurir,
        noResi: noResi || undefined,
        catatanPembeli: catatanPembeli || undefined,
        items: subItems,
        totalQty,
        totalHarga,
        statusSync: 'PENDING',
        source: 'EXCEL_IMPORT',
        importBatchId: batchId
      });
    }

    return {
      success: true,
      channel: detectedChannel,
      orders: parsedOrders,
      totalItems: grandTotalItems,
      totalOrders: parsedOrders.length,
      errors
    };
  } catch (err: any) {
    console.error('Error saat parse file excel marketplace:', err);
    return {
      success: false,
      channel: forcedChannel || 'Lainnya',
      orders: [],
      totalItems: 0,
      totalOrders: 0,
      errors: [`Gagal memproses file Excel: ${err?.message || 'Format file tidak terbaca'}`]
    };
  }
}

/**
 * Menghasilkan dan men-download file template Excel sample contoh format Shopee / TikTok / Tokopedia
 */
export function downloadSampleMarketplaceTemplate(channel: 'Shopee' | 'TikTok Shop' | 'Tokopedia'): void {
  let sampleData: Record<string, any>[] = [];

  if (channel === 'Shopee') {
    sampleData = [
      {
        'No. Pesanan': '261014SHP9901A',
        'Status Pesanan': 'Perlu Dikirim',
        'Waktu Pesanan Dibuat': '2026-10-14 14:30',
        'Nama Produk': 'Kaos Cotton Combed 30s Custom Sablon Satuan',
        'Nama Variasi': 'Hitam, L',
        'Harga Awal': 85000,
        'Harga Setelah Diskon': 80000,
        'Jumlah': 2,
        'Total Harga Produk': 160000,
        'Nama Penerima': 'Ahmad Fauzi',
        'No. Telepon': '081298765432',
        'Alamat Pengiriman': 'Jl. Pajajaran No. 28, Baranangsiang',
        'Kota/Kabupaten': 'Kota Bogor',
        'Provinsi': 'Jawa Barat',
        'Opsi Pengiriman': 'SPX Express Standard',
        'No. Resi': 'SPXID029384712',
        'Catatan Pembeli': 'Sablon warna putih doff ya kak, tolong packing rapi.'
      },
      {
        'No. Pesanan': '261014SHP9901A', // Multi-item row 2 untuk pesanan yang sama
        'Status Pesanan': 'Perlu Dikirim',
        'Waktu Pesanan Dibuat': '2026-10-14 14:30',
        'Nama Produk': 'Hoodie Cotton Fleece Jumper Custom Sablon',
        'Nama Variasi': 'Navy Blue, XL',
        'Harga Awal': 185000,
        'Harga Setelah Diskon': 175000,
        'Jumlah': 1,
        'Total Harga Produk': 175000,
        'Nama Penerima': 'Ahmad Fauzi',
        'No. Telepon': '081298765432',
        'Alamat Pengiriman': 'Jl. Pajajaran No. 28, Baranangsiang',
        'Kota/Kabupaten': 'Kota Bogor',
        'Provinsi': 'Jawa Barat',
        'Opsi Pengiriman': 'SPX Express Standard',
        'No. Resi': 'SPXID029384712',
        'Catatan Pembeli': 'Sablon warna putih doff ya kak, tolong packing rapi.'
      },
      {
        'No. Pesanan': '261014SHP9902B',
        'Status Pesanan': 'Perlu Dikirim',
        'Waktu Pesanan Dibuat': '2026-10-14 15:15',
        'Nama Produk': 'Kaos Cotton Combed 24s Reaktif Sablon Plastisol',
        'Nama Variasi': 'Putih, M',
        'Harga Awal': 95000,
        'Harga Setelah Diskon': 90000,
        'Jumlah': 1,
        'Total Harga Produk': 90000,
        'Nama Penerima': 'Siti Rahmawati',
        'No. Telepon': '085712345678',
        'Alamat Pengiriman': 'Komplek Permata Hijau Blok D No. 5',
        'Kota/Kabupaten': 'Jakarta Selatan',
        'Provinsi': 'DKI Jakarta',
        'Opsi Pengiriman': 'J&T Express (Cashless)',
        'No. Resi': 'JP9988776655',
        'Catatan Pembeli': 'Untuk kado ulang tahun min, makasih.'
      }
    ];
  } else if (channel === 'TikTok Shop') {
    sampleData = [
      {
        'Order ID': '578912345678901234',
        'Order Status': 'Awaiting Shipment',
        'Created Time': '2026-10-14 11:20:00',
        'Product Name': 'Kaos Cotton Combed 30s Distro Sablon Fullprint',
        'Variation': 'Hitam Jet Black, L',
        'Seller SKU': 'K-C30-BLK-L',
        'SKU Unit Original Price': 85000,
        'Quantity': 3,
        'Subtotal': 255000,
        'Recipient': 'Budi Santoso',
        'Phone #': '081344556677',
        'Detail Address': 'Jl. Braga No. 101, Sumur Bandung',
        'City': 'Kota Bandung',
        'Province': 'Jawa Barat',
        'Shipping Provider Name': 'J&T Express',
        'Tracking ID': 'TJNT882233441',
        'Buyer Message': 'Kirim hari ini ya gan.'
      }
    ];
  } else {
    // Tokopedia
    sampleData = [
      {
        'Nomor Invoice': 'INV/20261014/MPL/345678901',
        'Tanggal Pembayaran': '2026-10-14 13:45',
        'Nama Produk': 'Kaos Polos Cotton Combed 30s Premium',
        'Nama Pembeli': 'Dewi Lestari',
        'Nama Penerima': 'Dewi Lestari',
        'No Telepon Pembeli': '081987654321',
        'Alamat Pengiriman': 'Jl. Diponegoro No. 15, Citarum',
        'Kota': 'Kota Bandung',
        'Provinsi': 'Jawa Barat',
        'Kurir': 'SiCepat REG',
        'No Resi': '002938475612',
        'Jumlah Produk': 4,
        'Harga Jual': 80000,
        'Catatan Pembeli': 'Warna Hitam 2 pcs size L, Putih 2 pcs size M.'
      }
    ];
  }

  const ws = XLSX.utils.json_to_sheet(sampleData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, `Pesanan_${channel.replace(/\s+/g, '')}`);
  XLSX.writeFile(wb, `Contoh_Template_Pesanan_${channel.replace(/\s+/g, '_')}.xlsx`);
}
