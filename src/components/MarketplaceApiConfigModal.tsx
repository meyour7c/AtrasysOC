import React, { useState, useEffect } from 'react';
import {
  X,
  Key,
  Globe,
  Copy,
  Check,
  Send,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Sliders,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { MarketplaceApiConfig } from '../types';
import { getMarketplaceApiConfig, saveMarketplaceApiConfig } from '../services/store';

interface MarketplaceApiConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const MarketplaceApiConfigModal: React.FC<MarketplaceApiConfigModalProps> = ({
  isOpen,
  onClose,
  showToast
}) => {
  const [activeTab, setActiveTab] = useState<'webhook' | 'shopee' | 'tiktok' | 'tokopedia'>('webhook');
  const [config, setConfig] = useState<MarketplaceApiConfig>(getMarketplaceApiConfig());
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isSendingTest, setIsSendingTest] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setConfig(getMarketplaceApiConfig());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentHost = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const webhookUrl = `${currentHost}/api/marketplace/webhook`;

  const handleCopyWebhook = () => {
    navigator.clipboard.writeText(webhookUrl);
    setIsCopied(true);
    showToast('URL Webhook berhasil disalin ke clipboard!', 'success');
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveMarketplaceApiConfig(config);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      onClose();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleTestWebhook = async () => {
    setIsSendingTest(true);
    try {
      const res = await fetch('/api/marketplace/webhook', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-marketplace-channel': activeTab === 'webhook' ? 'Shopee' : (activeTab === 'tiktok' ? 'TikTok Shop' : (activeTab === 'tokopedia' ? 'Tokopedia' : 'Shopee'))
        },
        body: JSON.stringify({
          order_sn: `TEST-${Date.now().toString().slice(-6)}`,
          buyer_name: 'Pembeli Percobaan (Webhook Test)',
          buyer_phone: '0812-9900-1122',
          shipping_address: 'Jl. Surya Kencana No. 10, Kota Bogor',
          shipping_carrier: 'J&T Express (Cashless)',
          tracking_number: `JP${Date.now().toString().slice(-8)}`,
          buyer_message: 'Pesanan uji coba simulasi integrasi Webhook API',
          total_amount: 170000,
          total_qty: 2
        })
      });

      if (res.ok) {
        showToast('Webhook Percobaan Sukses! Pesanan uji coba berhasil diterima server ATRA.', 'success');
      } else {
        showToast('Server merespons error saat pengujian webhook.', 'error');
      }
    } catch (err: any) {
      showToast(`Gagal mengirim webhook test: ${err?.message || 'Server tidak terjangkau'}`, 'error');
    } finally {
      setIsSendingTest(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-3xl w-full p-6 text-slate-800 relative max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-100 text-indigo-600 rounded-2xl">
              <Key className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                Pengaturan API & Webhook Marketplace
                <span className="text-[10px] bg-indigo-600 text-white font-bold px-2 py-0.5 rounded-full uppercase">
                  Otomatisasi Live
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Konfigurasi kredensial Open Platform API & URL Webhook untuk menerima order otomatis saat pembeli checkout.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 rounded-xl p-1.5 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 border-b border-slate-100 py-3 shrink-0 overflow-x-auto text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('webhook')}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              activeTab === 'webhook'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>URL Webhook Live</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('shopee')}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              activeTab === 'shopee'
                ? 'bg-orange-500 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <span>Shopee Open Platform</span>
            {config.shopee?.enabled && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tiktok')}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              activeTab === 'tiktok'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <span>TikTok Shop Partner</span>
            {config.tiktok?.enabled && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tokopedia')}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
              activeTab === 'tokopedia'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <span>Tokopedia Open API</span>
            {config.tokopedia?.enabled && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            )}
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSave} className="py-4 space-y-4 overflow-y-auto flex-1 pr-1">
          {/* TAB 1: WEBHOOK LIVE LISTENER */}
          {activeTab === 'webhook' && (
            <div className="space-y-4">
              <div className="p-4 bg-indigo-50/60 border border-indigo-200 rounded-2xl">
                <h4 className="text-sm font-bold text-indigo-950 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  Alamat Webhook Penerima Pesanan Masuk
                </h4>
                <p className="text-xs text-indigo-800 mt-1 leading-relaxed">
                  Masukkan alamat Webhook berikut ke konsol pengembang Shopee Open Platform atau TikTok Shop Partner.
                  Setiap kali ada pesanan baru, marketplace akan otomatis menembak data pesanan ke endpoint ini.
                </p>

                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={webhookUrl}
                    className="flex-1 bg-white font-mono text-xs px-3.5 py-2.5 rounded-xl border border-indigo-300 font-bold text-indigo-900 select-all"
                  />
                  <button
                    type="button"
                    onClick={handleCopyWebhook}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 shrink-0"
                  >
                    {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{isCopied ? 'Tersalin!' : 'Salin URL'}</span>
                  </button>
                </div>
              </div>

              {/* Secret Token & Test Trigger */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-slate-800 block">Webhook Secret / Authorization Token</label>
                    <span className="text-[11px] text-slate-500">Kunci verifikasi signature keamanan payload dari marketplace.</span>
                  </div>
                  <input
                    type="text"
                    value={config.webhookSecret || ''}
                    onChange={e => setConfig({ ...config, webhookSecret: e.target.value })}
                    placeholder="misal: atra_whsec_12345"
                    className="w-60 bg-white font-mono text-xs px-3 py-1.5 rounded-lg border border-slate-300 font-semibold"
                  />
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-xs text-slate-600">
                    Uji coba apakah server lokal dapat menerima notifikasi webhook:
                  </span>
                  <button
                    type="button"
                    disabled={isSendingTest}
                    onClick={handleTestWebhook}
                    className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5"
                  >
                    {isSendingTest ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    <span>Kirim Notifikasi Webhook Percobaan</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SHOPEE OPEN PLATFORM */}
          {activeTab === 'shopee' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-orange-50 border border-orange-200 rounded-2xl">
                <div>
                  <h4 className="text-sm font-bold text-orange-950">Status Integrasi Shopee Open Platform</h4>
                  <p className="text-xs text-orange-700">Aktifkan untuk mengizinkan penarikan pesanan otomatis dari toko Shopee Anda.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.shopee?.enabled || false}
                    onChange={e =>
                      setConfig({
                        ...config,
                        shopee: { ...config.shopee, enabled: e.target.checked }
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Partner ID (App ID)</label>
                  <input
                    type="text"
                    value={config.shopee?.partnerId || ''}
                    onChange={e =>
                      setConfig({
                        ...config,
                        shopee: { ...config.shopee, partnerId: e.target.value }
                      })
                    }
                    placeholder="misal: 100234"
                    className="w-full bg-slate-50 font-mono px-3 py-2 border rounded-xl"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Shop ID (ID Toko Shopee)</label>
                  <input
                    type="text"
                    value={config.shopee?.shopId || ''}
                    onChange={e =>
                      setConfig({
                        ...config,
                        shopee: { ...config.shopee, shopId: e.target.value }
                      })
                    }
                    placeholder="misal: 87654321"
                    className="w-full bg-slate-50 font-mono px-3 py-2 border rounded-xl"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="font-bold text-slate-700">Partner Key (Secret Key)</label>
                  <input
                    type="password"
                    value={config.shopee?.partnerKey || ''}
                    onChange={e =>
                      setConfig({
                        ...config,
                        shopee: { ...config.shopee, partnerKey: e.target.value }
                      })
                    }
                    placeholder="Kunci rahasia dari Shopee Open Platform"
                    className="w-full bg-slate-50 font-mono px-3 py-2 border rounded-xl"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="font-bold text-slate-700">Access Token (OAuth 2.0)</label>
                  <input
                    type="text"
                    value={config.shopee?.accessToken || ''}
                    onChange={e =>
                      setConfig({
                        ...config,
                        shopee: { ...config.shopee, accessToken: e.target.value }
                      })
                    }
                    placeholder="Token otorisasi toko penjual (Seller Access Token)"
                    className="w-full bg-slate-50 font-mono px-3 py-2 border rounded-xl"
                  />
                </div>
              </div>

              <div className="text-[11px] text-slate-500 flex items-center justify-between">
                <span>Dapatkan kunci kredensial di portal resmi Shopee:</span>
                <a
                  href="https://open.shopee.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-orange-600 font-bold hover:underline flex items-center gap-1"
                >
                  <span>Shopee Open Platform Console</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          {/* TAB 3: TIKTOK SHOP PARTNER */}
          {activeTab === 'tiktok' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-slate-100 border border-slate-300 rounded-2xl">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Status Integrasi TikTok Shop Partner</h4>
                  <p className="text-xs text-slate-600">Aktifkan untuk sinkronisasi pesanan dari TikTok Shop Seller Center.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.tiktok?.enabled || false}
                    onChange={e =>
                      setConfig({
                        ...config,
                        tiktok: { ...config.tiktok, enabled: e.target.checked }
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-900"></div>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">App Key</label>
                  <input
                    type="text"
                    value={config.tiktok?.appKey || ''}
                    onChange={e =>
                      setConfig({
                        ...config,
                        tiktok: { ...config.tiktok, appKey: e.target.value }
                      })
                    }
                    placeholder="misal: 6c8a7b9e"
                    className="w-full bg-slate-50 font-mono px-3 py-2 border rounded-xl"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Shop Cipher / Shop ID</label>
                  <input
                    type="text"
                    value={config.tiktok?.shopId || ''}
                    onChange={e =>
                      setConfig({
                        ...config,
                        tiktok: { ...config.tiktok, shopId: e.target.value }
                      })
                    }
                    placeholder="ID Toko TikTok Shop"
                    className="w-full bg-slate-50 font-mono px-3 py-2 border rounded-xl"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="font-bold text-slate-700">App Secret</label>
                  <input
                    type="password"
                    value={config.tiktok?.appSecret || ''}
                    onChange={e =>
                      setConfig({
                        ...config,
                        tiktok: { ...config.tiktok, appSecret: e.target.value }
                      })
                    }
                    placeholder="App Secret dari portal partner TikTok"
                    className="w-full bg-slate-50 font-mono px-3 py-2 border rounded-xl"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="font-bold text-slate-700">Authorized Access Token</label>
                  <input
                    type="text"
                    value={config.tiktok?.accessToken || ''}
                    onChange={e =>
                      setConfig({
                        ...config,
                        tiktok: { ...config.tiktok, accessToken: e.target.value }
                      })
                    }
                    placeholder="Access Token otorisasi penjual"
                    className="w-full bg-slate-50 font-mono px-3 py-2 border rounded-xl"
                  />
                </div>
              </div>

              <div className="text-[11px] text-slate-500 flex items-center justify-between">
                <span>Daftar aplikasi developer di portal resmi TikTok Shop:</span>
                <a
                  href="https://partner.tiktokshop.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-900 font-bold hover:underline flex items-center gap-1"
                >
                  <span>TikTok Shop Partner Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          {/* TAB 4: TOKOPEDIA OPEN API */}
          {activeTab === 'tokopedia' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl">
                <div>
                  <h4 className="text-sm font-bold text-emerald-950">Status Integrasi Tokopedia Open API</h4>
                  <p className="text-xs text-emerald-700">Aktifkan untuk sinkronisasi pesanan dari Tokopedia Seller.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.tokopedia?.enabled || false}
                    onChange={e =>
                      setConfig({
                        ...config,
                        tokopedia: { ...config.tokopedia, enabled: e.target.checked }
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Fulfillment Service ID (FS ID)</label>
                  <input
                    type="text"
                    value={config.tokopedia?.shopId || ''}
                    onChange={e =>
                      setConfig({
                        ...config,
                        tokopedia: { ...config.tokopedia, shopId: e.target.value }
                      })
                    }
                    placeholder="misal: 12345"
                    className="w-full bg-slate-50 font-mono px-3 py-2 border rounded-xl"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Client ID</label>
                  <input
                    type="text"
                    value={config.tokopedia?.appKey || ''}
                    onChange={e =>
                      setConfig({
                        ...config,
                        tokopedia: { ...config.tokopedia, appKey: e.target.value }
                      })
                    }
                    placeholder="Client ID Tokopedia Open API"
                    className="w-full bg-slate-50 font-mono px-3 py-2 border rounded-xl"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="font-bold text-slate-700">Client Secret</label>
                  <input
                    type="password"
                    value={config.tokopedia?.appSecret || ''}
                    onChange={e =>
                      setConfig({
                        ...config,
                        tokopedia: { ...config.tokopedia, appSecret: e.target.value }
                      })
                    }
                    placeholder="Client Secret Tokopedia"
                    className="w-full bg-slate-50 font-mono px-3 py-2 border rounded-xl"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Modal Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
            >
              Tutup
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition shadow-md flex items-center gap-2 active:scale-95"
            >
              <span>Simpan Pengaturan Kredensial</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
