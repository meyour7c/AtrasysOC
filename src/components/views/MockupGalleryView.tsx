import React, { useState, useEffect, useMemo } from 'react';
import { MockupItem } from '../../types';
import { getMockupList, simpanMockup, hapusMockup } from '../../services/store';
import { compressImage } from '../../utils/imageStorage';
import {
  Palette,
  Plus,
  Search,
  Eye,
  Edit3,
  Trash2,
  X,
  Upload,
  Loader2,
  Tag,
  CheckCircle2,
  Layers,
  ArrowRight,
  Sparkles,
  Shirt,
  Image as ImageIcon,
  FolderOpen,
  Filter
} from 'lucide-react';
import { ConfirmModal } from '../ConfirmModal';

interface MockupGalleryViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  currentUserRole?: string;
  currentUserName?: string;
  onNavigateToView?: (view: string) => void;
}

const KATEGORI_OPTIONS = [
  'Kaos',
  'Jaket',
  'Kemeja',
  'Polo',
  'Jersey',
  'Topi',
  'Lainnya'
];

const POSISI_PRESETS = [
  'Dada Depan A4',
  'Dada Depan A3',
  'Punggung A3',
  'Dada Kiri (Bordir/Logo)',
  'Lengan Kiri / Kanan',
  'Fullprint Depan Belakang',
  'Punggung Atas'
];

export const MockupGalleryView: React.FC<MockupGalleryViewProps> = ({
  showToast,
  currentUserRole,
  currentUserName,
  onNavigateToView
}) => {
  const [mockups, setMockups] = useState<MockupItem[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Modal Form States
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formNama, setFormNama] = useState<string>('');
  const [formKategori, setFormKategori] = useState<string>('Kaos');
  const [formPosisiPrint, setFormPosisiPrint] = useState<string>('Dada Depan A4');
  const [formImageUrl, setFormImageUrl] = useState<string>('');
  const [formDeskripsi, setFormDeskripsi] = useState<string>('');
  const [formTags, setFormTags] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // Preview Modal
  const [previewModal, setPreviewModal] = useState<{
    isOpen: boolean;
    title: string;
    imageUrl: string;
    mockup: MockupItem | null;
  }>({
    isOpen: false,
    title: '',
    imageUrl: '',
    mockup: null
  });

  // Delete Modal
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    id: string | null;
    nama: string | null;
  }>({
    isOpen: false,
    id: null,
    nama: null
  });

  const loadData = () => {
    setMockups(getMockupList());
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('store_updated', handleUpdate);
    return () => window.removeEventListener('store_updated', handleUpdate);
  }, []);

  // Filtered Mockup List
  const filteredMockups = useMemo(() => {
    return mockups.filter(m => {
      const matchCat =
        categoryFilter === 'all' ||
        (m.kategori || '').toLowerCase() === categoryFilter.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchQ =
        !q ||
        m.nama.toLowerCase().includes(q) ||
        (m.deskripsi || '').toLowerCase().includes(q) ||
        (m.posisiPrint || '').toLowerCase().includes(q) ||
        (m.tags && m.tags.some(t => t.toLowerCase().includes(q)));

      return matchCat && matchQ;
    });
  }, [mockups, categoryFilter, searchQuery]);

  // Open Create Form
  const handleOpenCreate = () => {
    setEditId(null);
    setFormNama('');
    setFormKategori('Kaos');
    setFormPosisiPrint('Dada Depan A4');
    setFormImageUrl('');
    setFormDeskripsi('');
    setFormTags('');
    setIsFormOpen(true);
  };

  // Open Edit Form
  const handleOpenEdit = (item: MockupItem) => {
    setEditId(item.id);
    setFormNama(item.nama);
    setFormKategori(item.kategori || 'Kaos');
    setFormPosisiPrint(item.posisiPrint || 'Dada Depan A4');
    setFormImageUrl(item.imageUrl);
    setFormDeskripsi(item.deskripsi || '');
    setFormTags(item.tags ? item.tags.join(', ') : '');
    setIsFormOpen(true);
  };

  // Image Upload Handler
  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Harap pilih file gambar (JPG, PNG, WebP, SVG).', 'error');
      return;
    }

    setIsUploading(true);
    try {
      const compressed = await compressImage(file, 800, 0.7);
      setFormImageUrl(compressed);
      showToast('Gambar mockup berhasil diunggah & dikompres.', 'success');
    } catch (err: any) {
      showToast('Gagal memproses gambar: ' + (err?.message || 'Error tidak diketahui'), 'error');
    } finally {
      setIsUploading(false);
    }
  };

  // Save Mockup
  const handleSaveMockup = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formNama.trim()) {
      showToast('Harap masukkan nama desain / mockup.', 'error');
      return;
    }

    if (!formImageUrl) {
      showToast('Harap unggah gambar desain mockup.', 'error');
      return;
    }

    const parsedTags = formTags
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    const res = simpanMockup({
      id: editId || undefined,
      nama: formNama.trim(),
      kategori: formKategori,
      posisiPrint: formPosisiPrint.trim(),
      imageUrl: formImageUrl,
      deskripsi: formDeskripsi.trim(),
      tags: parsedTags
    });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      setIsFormOpen(false);
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (!deleteModal.id) return;
    const res = hapusMockup(deleteModal.id);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      setDeleteModal({ isOpen: false, id: null, nama: null });
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // Use this Mockup in New Order
  const handleUseInOrder = (item: MockupItem) => {
    try {
      // Save temporary selected mockup to localStorage for OrderView to pick up
      localStorage.setItem('atra_selected_mockup_for_order', JSON.stringify(item));
      showToast(`Mockup "${item.nama}" dipilih. Mengalihkan ke form order...`, 'info');
      if (onNavigateToView) {
        onNavigateToView('view-order');
      }
    } catch (e) {
      console.warn('Failed to set selected mockup:', e);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top Header Card */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-xl shadow-md">
            <Palette className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
              Daftar Mockup Gambar & Desain Sablon
              <span className="text-xs bg-slate-900 text-white font-bold px-2 py-0.5 rounded-full">
                {mockups.length} Desain
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Katalog master mockup desain pakaian, sablon, DTF, dan bordir. Dapat langsung dipilih saat input pesanan maupun persiapan cetak print/sablon.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {onNavigateToView && (
            <button
              type="button"
              onClick={() => onNavigateToView('view-order')}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1.5 border border-slate-200"
            >
              <Shirt className="w-4 h-4 text-emerald-600" />
              <span>Menu Input Order</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleOpenCreate}
            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Mockup Baru</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-400 font-semibold">Total Koleksi Desain</p>
            <h3 className="text-lg font-black text-slate-800 mt-0.5">{mockups.length} Desain</h3>
          </div>
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg">
            <Palette className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-400 font-semibold">Desain Kaos & T-Shirt</p>
            <h3 className="text-lg font-black text-slate-800 mt-0.5">
              {mockups.filter(m => (m.kategori || '').toLowerCase() === 'kaos').length}
            </h3>
          </div>
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
            <Shirt className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-400 font-semibold">Desain Jaket & Hoodie</p>
            <h3 className="text-lg font-black text-slate-800 mt-0.5">
              {mockups.filter(m => (m.kategori || '').toLowerCase() === 'jaket').length}
            </h3>
          </div>
          <div className="p-2.5 bg-purple-50 text-purple-600 rounded-lg">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-400 font-semibold">Polo, Jersey & Lainnya</p>
            <h3 className="text-lg font-black text-slate-800 mt-0.5">
              {mockups.filter(m => !['kaos', 'jaket'].includes((m.kategori || '').toLowerCase())).length}
            </h3>
          </div>
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Filter & Gallery Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Toolbar Filter */}
        <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <span className="text-slate-400 font-bold text-[11px] mr-1 flex items-center gap-1 shrink-0">
              <Filter className="w-3.5 h-3.5" /> Kategori:
            </span>
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap ${
                categoryFilter === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-200/80 border border-slate-200'
              }`}
            >
              Semua ({mockups.length})
            </button>
            {KATEGORI_OPTIONS.map(cat => {
              const count = mockups.filter(m => (m.kategori || '').toLowerCase() === cat.toLowerCase()).length;
              const isActive = categoryFilter.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-600 hover:bg-slate-200/80 border border-slate-200'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative flex-1 md:w-72 md:flex-initial">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama desain, tag, posisi..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* Gallery Cards Grid */}
        {filteredMockups.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <FolderOpen className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-bold text-slate-600 text-sm">Tidak ada mockup gambar yang cocok.</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Coba ganti kata kunci pencarian atau klik tombol "Tambah Mockup Baru".
            </p>
          </div>
        ) : (
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredMockups.map(item => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200 shadow-2xs hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col group"
              >
                {/* Image Container with Hover Overlay */}
                <div className="relative aspect-square bg-slate-100 overflow-hidden border-b border-slate-100">
                  <img
                    src={item.imageUrl}
                    alt={item.nama}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />

                  {/* Kategori Badge */}
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-slate-900/80 backdrop-blur-xs text-white font-bold text-[10px] rounded-md shadow-xs">
                    {item.kategori || 'Kaos'}
                  </span>

                  {/* Hover Action Overlay */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewModal({
                          isOpen: true,
                          title: item.nama,
                          imageUrl: item.imageUrl,
                          mockup: item
                        })
                      }
                      className="p-2 bg-white/90 hover:bg-white text-slate-900 rounded-full shadow-lg transition active:scale-95"
                      title="Lihat Gambar Penuh"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(item)}
                      className="p-2 bg-white/90 hover:bg-white text-blue-600 rounded-full shadow-lg transition active:scale-95"
                      title="Edit Mockup"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteModal({ isOpen: true, id: item.id, nama: item.nama })}
                      className="p-2 bg-white/90 hover:bg-white text-rose-600 rounded-full shadow-lg transition active:scale-95"
                      title="Hapus Mockup"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Content Info */}
                <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs line-clamp-1" title={item.nama}>
                      {item.nama}
                    </h4>

                    {item.posisiPrint && (
                      <div className="mt-1 flex items-center gap-1">
                        <span className="px-1.5 py-0.5 bg-pink-50 text-pink-700 border border-pink-200 rounded text-[9.5px] font-bold">
                          Print: {item.posisiPrint}
                        </span>
                      </div>
                    )}

                    {item.deskripsi && (
                      <p className="text-[11px] text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                        {item.deskripsi}
                      </p>
                    )}
                  </div>

                  {/* Tags & Action Button */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1">
                      {item.tags && item.tags.slice(0, 2).map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-1.5 py-0.2 bg-slate-100 text-slate-600 text-[9px] rounded font-medium"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleUseInOrder(item)}
                      className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-[10px] font-bold transition flex items-center gap-1 shrink-0"
                      title="Gunakan mockup ini pada input pesanan baru"
                    >
                      <span>Pilih</span>
                      <ArrowRight className="w-3 h-3 text-amber-600" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* MODAL TAMBAH / EDIT MOCKUP GAMBAR                         */}
      {/* ========================================================= */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl border border-slate-200 space-y-4 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                  <Palette className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">
                    {editId ? 'Edit Mockup Gambar' : 'Tambah Mockup Gambar Baru'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Katalog desain pakaian untuk input order dan lembar cetak sablon.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveMockup} className="space-y-3.5 text-xs">
              {/* Nama Desain */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Nama Desain / Mockup <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="cth: Kaos Vintage Band Tour 90s"
                  value={formNama}
                  onChange={e => setFormNama(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-800 focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>

              {/* Kategori & Posisi Print */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Kategori Pakaian
                  </label>
                  <select
                    value={formKategori}
                    onChange={e => setFormKategori(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-semibold text-slate-800 focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  >
                    {KATEGORI_OPTIONS.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Posisi Cetak / Sablon
                  </label>
                  <input
                    type="text"
                    placeholder="cth: Dada Depan A4"
                    value={formPosisiPrint}
                    onChange={e => setFormPosisiPrint(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* Posisi Presets */}
              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="text-[10px] text-slate-400 font-semibold mr-1">Rekomendasi Posisi:</span>
                {POSISI_PRESETS.slice(0, 4).map(pos => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => setFormPosisiPrint(pos)}
                    className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded text-[9.5px] font-medium"
                  >
                    {pos}
                  </button>
                ))}
              </div>

              {/* Image Upload Box */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  File Gambar Mockup <span className="text-rose-500">*</span>
                </label>

                <div className="flex flex-col sm:flex-row items-center gap-3 p-3 bg-slate-50 border border-dashed border-slate-300 rounded-xl">
                  {formImageUrl ? (
                    <div className="relative w-28 h-28 rounded-lg overflow-hidden border border-slate-300 bg-white shrink-0 group">
                      <img src={formImageUrl} alt="preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setFormImageUrl('')}
                        className="absolute top-1 right-1 bg-rose-600 text-white rounded-full p-1 opacity-90 hover:opacity-100 shadow-xs"
                        title="Hapus gambar"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-28 h-28 rounded-lg border border-slate-200 bg-white flex flex-col items-center justify-center text-slate-400 shrink-0">
                      <ImageIcon className="w-8 h-8 text-slate-300" />
                      <span className="text-[10px] text-slate-400 mt-1">Belum ada foto</span>
                    </div>
                  )}

                  <div className="flex-1 w-full space-y-2">
                    <label className="w-full cursor-pointer py-2.5 px-3 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-xl border border-slate-300 text-center transition flex items-center justify-center gap-1.5 shadow-2xs">
                      {isUploading ? (
                        <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
                      ) : (
                        <Upload className="w-4 h-4 text-amber-600" />
                      )}
                      <span>{formImageUrl ? 'Ganti File Gambar' : 'Pilih File Gambar'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageFileChange}
                      />
                    </label>
                    <p className="text-[10px] text-slate-400 leading-relaxed text-center sm:text-left">
                      Format didukung: JPG, PNG, WebP, SVG. Gambar akan otomatis dikompres agar hemat penyimpanan.
                    </p>
                  </div>
                </div>
              </div>

              {/* Deskripsi & Catatan Teknis */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Deskripsi & Spesifikasi Sablon (Opsional)
                </label>
                <textarea
                  rows={2}
                  placeholder="cth: Sablon plastisol doff 3 warna (putih, merah, kuning). Tinta tahan setrika."
                  value={formDeskripsi}
                  onChange={e => setFormDeskripsi(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Tags / Kata Kunci (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  placeholder="cth: kaos, plastisol, vintage, musik"
                  value={formTags}
                  onChange={e => setFormTags(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-amber-500 focus:bg-white"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="px-6 py-2 font-bold text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 rounded-xl shadow-md transition active:scale-95 disabled:opacity-50"
                >
                  Simpan Mockup
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL PREVIEW FULLSCREEN GAMBAR                           */}
      {/* ========================================================= */}
      {previewModal.isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setPreviewModal({ isOpen: false, title: '', imageUrl: '', mockup: null })}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full p-4 shadow-2xl relative space-y-3"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{previewModal.title}</h4>
                {previewModal.mockup?.posisiPrint && (
                  <span className="text-[10px] text-pink-700 font-bold bg-pink-50 px-2 py-0.5 rounded border border-pink-200 inline-block mt-0.5">
                    Posisi: {previewModal.mockup.posisiPrint}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setPreviewModal({ isOpen: false, title: '', imageUrl: '', mockup: null })}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full aspect-square max-h-[60vh] bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center">
              <img
                src={previewModal.imageUrl}
                alt={previewModal.title}
                className="w-full h-full object-contain"
              />
            </div>

            {previewModal.mockup?.deskripsi && (
              <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                {previewModal.mockup.deskripsi}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (previewModal.mockup) handleUseInOrder(previewModal.mockup);
                  setPreviewModal({ isOpen: false, title: '', imageUrl: '', mockup: null });
                }}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
              >
                <span>Gunakan Pada Order Ini</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Hapus Mockup Gambar"
        message={`Apakah Anda yakin ingin menghapus mockup "${deleteModal.nama}" dari galeri?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModal({ isOpen: false, id: null, nama: null })}
      />
    </div>
  );
};
