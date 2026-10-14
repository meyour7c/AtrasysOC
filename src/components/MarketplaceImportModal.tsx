import React, { useState, useRef } from 'react';
import {
  X,
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Download,
  Layers,
  ArrowRight,
  RefreshCw,
  ShoppingBag
} from 'lucide-react';
import { MarketplaceIncomingOrder } from '../types';
import {
  parseMarketplaceExcel,
  downloadSampleMarketplaceTemplate,
  ParseExcelResult
} from '../utils/marketplaceExcelParser';
import { importMarketplaceOrdersBatch } from '../services/store';

interface MarketplaceImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (count: number, channel: string) => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const MarketplaceImportModal: React.FC<MarketplaceImportModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  showToast
}) => {
  const [selectedChannel, setSelectedChannel] = useState<'Auto' | 'Shopee' | 'TikTok Shop' | 'Tokopedia'>('Auto');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [parsedResult, setParsedResult] = useState<ParseExcelResult | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = async (file: File) => {
    if (!file) return;

    const validExts = ['.xlsx', '.xls', '.csv'];
    const fileName = file.name.toLowerCase();
    const isValid = validExts.some(ext => fileName.endsWith(ext));

    if (!isValid) {
      showToast('File harus berekstensi .xlsx, .xls, atau .csv dari Seller Center.', 'error');
      return;
    }

    setSelectedFile(file);
    setIsParsing(true);
    setParsedResult(null);

    try {
      const channelParam = selectedChannel === 'Auto' ? undefined : selectedChannel;
      const result = await parseMarketplaceExcel(file, channelParam as any);
      setParsedResult(result);

      if (result.success && result.orders.length > 0) {
        showToast(
          `Berhasil membaca ${result.orders.length} pesanan (${result.totalItems} item) dari file ${result.channel}!`,
          'success'
        );
      } else {
        showToast(
          result.errors.length > 0 ? result.errors[0] : 'Tidak ada data pesanan yang berhasil dibaca.',
          'error'
        );
      }
    } catch (err: any) {
      console.error('Error saat parsing file marketplace:', err);
      showToast(`Gagal membaca file: ${err?.message || 'Format tidak valid'}`, 'error');
    } finally {
      setIsParsing(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleConfirmImport = () => {
    if (!parsedResult || parsedResult.orders.length === 0) return;

    const res = importMarketplaceOrdersBatch(parsedResult.orders);
    if (res.status === 'success') {
      showToast(
        `Sukses! ${parsedResult.orders.length} pesanan marketplace berhasil masuk ke antrean Cek Order.`,
        'success'
      );
      onSuccess(parsedResult.orders.length, parsedResult.channel);
      handleResetAndClose();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleResetAndClose = () => {
    setParsedResult(null);
    setSelectedFile(null);
    setIsParsing(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-4xl w-full p-6 text-slate-800 relative max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-100 text-orange-600 rounded-2xl">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                Import Pesanan dari Excel / CSV Marketplace
                <span className="text-[10px] bg-orange-600 text-white font-bold px-2 py-0.5 rounded-full uppercase">
                  Shopee • TikTok • Tokopedia
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Upload laporan pesanan hasil ekspor Seller Center untuk memasukkan antrean pesanan tanpa input manual.
              </p>
            </div>
          </div>

          <button
            onClick={handleResetAndClose}
            className="text-slate-400 hover:text-slate-600 rounded-xl p-1.5 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body (Scrollable) */}
        <div className="py-4 space-y-4 overflow-y-auto flex-1 pr-1">
          {/* Target Marketplace Channel Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700">Format Platform:</span>
              <div className="inline-flex rounded-xl bg-white p-1 border border-slate-200 shadow-2xs">
                {(['Auto', 'Shopee', 'TikTok Shop', 'Tokopedia'] as const).map(ch => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setSelectedChannel(ch)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      selectedChannel === ch
                        ? 'bg-orange-500 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {ch === 'Auto' ? '⚡ Deteksi Otomatis' : ch}
                  </button>
                ))}
              </div>
            </div>

            {/* Template Download Link */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  downloadSampleMarketplaceTemplate(
                    selectedChannel === 'Auto' ? 'Shopee' : (selectedChannel as any)
                  )
                }
                className="text-xs text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 hover:underline"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Contoh Template Excel ({selectedChannel === 'Auto' ? 'Shopee' : selectedChannel})</span>
              </button>
            </div>
          </div>

          {/* Upload Drop Area */}
          {!parsedResult && (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition flex flex-col items-center justify-center gap-3 ${
                isDragging
                  ? 'border-orange-500 bg-orange-50/50'
                  : 'border-slate-300 hover:border-orange-400 bg-slate-50/50 hover:bg-orange-50/20'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={e => e.target.files?.[0] && handleFileChange(e.target.files[0])}
                className="hidden"
              />

              {isParsing ? (
                <div className="py-6 flex flex-col items-center gap-2">
                  <RefreshCw className="w-8 h-8 text-orange-500 animate-spin" />
                  <p className="text-sm font-bold text-slate-700">Sedang memproses & mengurai baris pesanan...</p>
                  <p className="text-xs text-slate-400">Mengelompokkan multi-item dan data pembeli...</p>
                </div>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shadow-xs">
                    <UploadCloud className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-800">
                      Tarik & Letakkan file Excel / CSV di sini, atau{' '}
                      <span className="text-orange-600 underline">Pilih Berkas</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Mendukung format standar ekspor pesanan dari <strong>Shopee (.xlsx)</strong>,{' '}
                      <strong>TikTok Shop (.xlsx)</strong>, dan <strong>Tokopedia (.xlsx / .csv)</strong>.
                    </p>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Preview Parsed Data */}
          {parsedResult && (
            <div className="space-y-4">
              {/* Summary Banner */}
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-emerald-950">
                      File Berhasil Dibaca: {selectedFile?.name}
                    </h4>
                    <p className="text-xs text-emerald-700">
                      Platform: <strong className="uppercase">{parsedResult.channel}</strong> • Total:{' '}
                      <strong>{parsedResult.totalOrders} Pesanan</strong> ({parsedResult.totalItems} Pcs Produk)
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setParsedResult(null);
                    setSelectedFile(null);
                  }}
                  className="px-3 py-1.5 bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Pilih File Lain</span>
                </button>
              </div>

              {/* Parsed Orders Table Preview */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                <div className="p-3 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-slate-500" />
                    Pratinjau {parsedResult.orders.length} Pesanan yang Akan Diimpor:
                  </span>
                  <span className="text-slate-500">
                    Satu No. Pesanan otomatis menampung multi-item berbeda
                  </span>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">
                  {parsedResult.orders.map((ord, idx) => (
                    <div key={ord.id} className="p-3 hover:bg-slate-50/80 transition space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-slate-900 font-mono">
                            #{idx + 1}. {ord.noPesananMarketplace}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-800">
                            {ord.channel}
                          </span>
                          <span className="text-[11px] text-slate-500">{ord.tanggalOrder}</span>
                        </div>

                        <div className="text-right">
                          <span className="font-bold text-emerald-700">
                            Rp {ord.totalHarga.toLocaleString('id-ID')}
                          </span>
                          <span className="text-slate-400 ml-1.5">({ord.totalQty} pcs)</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <div>
                          <span className="text-slate-400 block">Penerima & Alamat:</span>
                          <strong className="text-slate-800">{ord.namaPembeli}</strong>{' '}
                          <span className="text-slate-500">({ord.noTelepon})</span>
                          <p className="text-slate-600 line-clamp-1 mt-0.5">{ord.alamatPengiriman}</p>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Kurir & Resi:</span>
                          <strong className="text-slate-700">{ord.kurir}</strong>
                          {ord.noResi && (
                            <span className="ml-1.5 font-mono text-blue-600">[{ord.noResi}]</span>
                          )}
                          {ord.catatanPembeli && (
                            <p className="text-slate-500 italic mt-0.5 line-clamp-1">
                              "{ord.catatanPembeli}"
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Items Preview */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Item Produk ({ord.items.length}):
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {ord.items.map((it, itIdx) => (
                            <div
                              key={itIdx}
                              className="px-2 py-1 rounded-lg bg-white border border-slate-200 flex items-center justify-between text-[11px]"
                            >
                              <span className="truncate max-w-[200px] text-slate-700 font-medium" title={it.namaItem}>
                                {it.namaItem}
                              </span>
                              <span className="font-bold text-slate-800 shrink-0 ml-1">
                                Size {it.size} × {it.qty}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={handleResetAndClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
          >
            Batal
          </button>

          {parsedResult && (
            <button
              type="button"
              onClick={handleConfirmImport}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition shadow-md flex items-center gap-2 active:scale-95"
            >
              <span>Masukkan {parsedResult.orders.length} Pesanan ke Antrean Cek Order</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
