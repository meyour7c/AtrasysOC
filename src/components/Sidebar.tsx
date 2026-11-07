import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Settings,
  Package,
  FileText,
  Factory,
  CreditCard,
  BookOpen,
  TrendingUp,
  LogOut,
  Users,
  ShieldCheck,
  Database,
  PackageCheck,
  ShoppingCart,
  ShoppingBag,
  Scissors,
  X,
  Server,
  Receipt,
  Truck,
  Building2,
  FileCheck,
  BarChart3,
  Layers,
  Palette,
  HelpCircle,
  ChevronDown,
  ChevronRight,
  RotateCcw
} from 'lucide-react';
import { hasPermission, getApprovalRequests } from '../services/store';

export type ViewType =
  | 'view-dashboard'
  | 'view-analytics-manajerial'
  | 'view-parameter'
  | 'view-migrasi'
  | 'view-db-manager'
  | 'view-users'
  | 'view-pengadaan'
  | 'view-cutting'
  | 'view-mockup'
  | 'view-order'
  | 'view-batch-print'
  | 'view-hpp'
  | 'view-laporan-produksi'
  | 'view-barang-jadi'
  | 'view-pos'
  | 'view-laporan-bj'
  | 'view-pembayaran'
  | 'view-hutang-piutang'
  | 'view-aset-tetap'
  | 'view-pajak'
  | 'view-rekonsiliasi-bank'
  | 'view-jurnal'
  | 'view-laporan'
  | 'view-activity-log'
  | 'view-reset-system'
  | 'view-code'
  | 'view-panduan';

interface SidebarProps {
  currentView: ViewType;
  onSwitchView: (view: ViewType) => void;
  roleName: string;
  onLogout: () => void;
  onCloseMobile?: () => void;
}

// Mapping of view to group key so active group is always auto-expanded
const VIEW_TO_GROUP: Record<ViewType, string> = {
  'view-dashboard': 'ringkasan',
  'view-analytics-manajerial': 'ringkasan',
  'view-pengadaan': 'pembelian',
  'view-order': 'penjualan',
  'view-pos': 'penjualan',
  'view-barang-jadi': 'penjualan',
  'view-laporan-bj': 'penjualan',
  'view-cutting': 'produksi',
  'view-batch-print': 'produksi',
  'view-hpp': 'produksi',
  'view-mockup': 'produksi',
  'view-laporan-produksi': 'produksi',
  'view-pembayaran': 'keuangan',
  'view-hutang-piutang': 'keuangan',
  'view-jurnal': 'keuangan',
  'view-aset-tetap': 'keuangan',
  'view-rekonsiliasi-bank': 'keuangan',
  'view-pajak': 'keuangan',
  'view-laporan': 'keuangan',
  'view-parameter': 'pengaturan',
  'view-users': 'pengaturan',
  'view-db-manager': 'pengaturan',
  'view-migrasi': 'pengaturan',
  'view-activity-log': 'pengaturan',
  'view-reset-system': 'pengaturan',
  'view-code': 'pengaturan',
  'view-panduan': 'bantuan'
};

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSwitchView,
  roleName,
  onLogout,
  onCloseMobile
}) => {
  const isSelected = (view: ViewType) => currentView === view;

  // Collapsible groups state (persist in localStorage if available)
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('atra_sidebar_collapsed');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Ensure active view's parent group is always expanded
  useEffect(() => {
    const parentGroup = VIEW_TO_GROUP[currentView];
    if (parentGroup && collapsedGroups[parentGroup]) {
      setCollapsedGroups(prev => {
        const next = { ...prev, [parentGroup]: false };
        try {
          localStorage.setItem('atra_sidebar_collapsed', JSON.stringify(next));
        } catch {}
        return next;
      });
    }
  }, [currentView]);

  const toggleGroup = (groupKey: string) => {
    setCollapsedGroups(prev => {
      const next = { ...prev, [groupKey]: !prev[groupKey] };
      try {
        localStorage.setItem('atra_sidebar_collapsed', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleSelectView = (view: ViewType) => {
    onSwitchView(view);
    if (onCloseMobile) onCloseMobile();
  };

  const canDashboard = hasPermission(roleName, 'menu_dashboard');
  const canParameter = hasPermission(roleName, 'menu_parameter');
  const canUsers = hasPermission(roleName, 'menu_users') || hasPermission(roleName, 'menu_persetujuan');
  const canPengadaan = hasPermission(roleName, 'menu_pengadaan');
  const canOrder = hasPermission(roleName, 'menu_order');
  const canHpp = hasPermission(roleName, 'menu_order') || hasPermission(roleName, 'menu_pengadaan');
  const canPembayaran = hasPermission(roleName, 'menu_pembayaran');
  const canHutangPiutang = canPembayaran || hasPermission(roleName, 'menu_hutang_piutang') || hasPermission(roleName, 'menu_jurnal') || hasPermission(roleName, 'menu_laporan');
  const canJurnal = hasPermission(roleName, 'menu_jurnal');
  const canLaporan = hasPermission(roleName, 'menu_laporan');

  const canApprove = hasPermission(roleName, 'action_approve');
  const pendingApprovalsCount = canApprove
    ? getApprovalRequests().filter(r => r.status === 'PENDING').length
    : 0;

  const getNavLinkClass = (view: ViewType) =>
    `flex items-center gap-2.5 px-3 py-1.5 mx-1.5 rounded-lg transition-all text-xs font-medium ${
      isSelected(view)
        ? 'bg-blue-600/20 text-blue-400 font-bold border-l-2 border-blue-500 shadow-xs'
        : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
    }`;

  return (
    <aside className="w-full md:w-56 lg:w-60 bg-slate-900 text-slate-300 flex flex-col shrink-0 transition-all duration-300 h-full overflow-hidden border-r border-slate-800 select-none">
      {/* Compact Header */}
      <div className="px-3.5 py-2.5 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center font-black text-blue-400 text-xs shrink-0">
            A
          </div>
          <div className="min-w-0 leading-tight">
            <h2 className="text-sm font-black text-white tracking-wider truncate">
              ATRA <span className="text-blue-500">sys</span>
            </h2>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
              <span className="text-[10px] text-slate-400 font-medium truncate max-w-[120px]">
                {roleName || 'Pengguna'}
              </span>
            </div>
          </div>
        </div>

        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition"
            aria-label="Tutup Menu"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation Menu with Compact Scrollbar */}
      <nav className="flex-1 overflow-y-auto py-2 space-y-2 sidebar-scroll">
        {/* GRUP 1: RINGKASAN & ANALITIK */}
        {canDashboard && (
          <div>
            <div
              onClick={() => toggleGroup('ringkasan')}
              className="px-3 pt-1.5 pb-0.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between cursor-pointer hover:text-slate-200 transition"
            >
              <span>Ringkasan &amp; Analitik</span>
              {collapsedGroups['ringkasan'] ? (
                <ChevronRight className="w-3 h-3 text-slate-500" />
              ) : (
                <ChevronDown className="w-3 h-3 text-slate-500" />
              )}
            </div>
            {!collapsedGroups['ringkasan'] && (
              <ul className="space-y-0.5 mt-0.5">
                <li>
                  <button
                    onClick={() => handleSelectView('view-dashboard')}
                    className={'w-full text-left ' + getNavLinkClass('view-dashboard')}
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span className="truncate">Dashboard Utama</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleSelectView('view-analytics-manajerial')}
                    className={'w-full text-left ' + getNavLinkClass('view-analytics-manajerial')}
                  >
                    <BarChart3 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span className="truncate">Analitik &amp; KPI</span>
                  </button>
                </li>
              </ul>
            )}
          </div>
        )}

        {/* GRUP 2: PEMBELIAN */}
        {canPengadaan && (
          <div>
            <div
              onClick={() => toggleGroup('pembelian')}
              className="px-3 pt-1.5 pb-0.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between cursor-pointer hover:text-slate-200 transition"
            >
              <span>Pembelian</span>
              {collapsedGroups['pembelian'] ? (
                <ChevronRight className="w-3 h-3 text-slate-500" />
              ) : (
                <ChevronDown className="w-3 h-3 text-slate-500" />
              )}
            </div>
            {!collapsedGroups['pembelian'] && (
              <ul className="space-y-0.5 mt-0.5">
                <li>
                  <button
                    onClick={() => handleSelectView('view-pengadaan')}
                    className={'w-full text-left ' + getNavLinkClass('view-pengadaan')}
                  >
                    <Package className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate">Pembelian (Bahan &amp; BJ)</span>
                  </button>
                </li>
              </ul>
            )}
          </div>
        )}

        {/* GRUP 3: PENJUALAN & RETAIL */}
        {(canOrder || true) && (
          <div>
            <div
              onClick={() => toggleGroup('penjualan')}
              className="px-3 pt-1.5 pb-0.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between cursor-pointer hover:text-slate-200 transition"
            >
              <span>Penjualan &amp; Retail</span>
              {collapsedGroups['penjualan'] ? (
                <ChevronRight className="w-3 h-3 text-slate-500" />
              ) : (
                <ChevronDown className="w-3 h-3 text-slate-500" />
              )}
            </div>
            {!collapsedGroups['penjualan'] && (
              <ul className="space-y-0.5 mt-0.5">
                {canOrder && (
                  <li>
                    <button
                      onClick={() => handleSelectView('view-order')}
                      className={'w-full text-left ' + getNavLinkClass('view-order')}
                    >
                      <FileText className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="truncate">Pesanan Penjualan</span>
                    </button>
                  </li>
                )}
                <li>
                  <button
                    onClick={() => handleSelectView('view-pos')}
                    className={'w-full text-left ' + getNavLinkClass('view-pos')}
                  >
                    <ShoppingCart className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">Kasir POS Toko</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleSelectView('view-barang-jadi')}
                    className={'w-full text-left ' + getNavLinkClass('view-barang-jadi')}
                  >
                    <PackageCheck className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span className="truncate">Katalog Barang Jadi</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleSelectView('view-laporan-bj')}
                    className={'w-full text-left ' + getNavLinkClass('view-laporan-bj')}
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">Laporan Penjualan</span>
                  </button>
                </li>
              </ul>
            )}
          </div>
        )}

        {/* GRUP 4: PRODUKSI & MANUFAKTUR */}
        {(canPengadaan || canOrder || canHpp) && (
          <div>
            <div
              onClick={() => toggleGroup('produksi')}
              className="px-3 pt-1.5 pb-0.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between cursor-pointer hover:text-slate-200 transition"
            >
              <span>Produksi &amp; Manufaktur</span>
              {collapsedGroups['produksi'] ? (
                <ChevronRight className="w-3 h-3 text-slate-500" />
              ) : (
                <ChevronDown className="w-3 h-3 text-slate-500" />
              )}
            </div>
            {!collapsedGroups['produksi'] && (
              <ul className="space-y-0.5 mt-0.5">
                {canPengadaan && (
                  <li>
                    <button
                      onClick={() => handleSelectView('view-cutting')}
                      className={'w-full text-left ' + getNavLinkClass('view-cutting')}
                    >
                      <Scissors className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="truncate">SPK Cutting</span>
                    </button>
                  </li>
                )}
                {(canPengadaan || canOrder) && (
                  <li>
                    <button
                      onClick={() => handleSelectView('view-batch-print')}
                      className={'w-full text-left ' + getNavLinkClass('view-batch-print')}
                    >
                      <Layers className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                      <span className="truncate">SPK Sablon &amp; Jahit</span>
                    </button>
                  </li>
                )}
                {canHpp && (
                  <li>
                    <button
                      onClick={() => handleSelectView('view-hpp')}
                      className={'w-full text-left ' + getNavLinkClass('view-hpp')}
                    >
                      <Factory className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                      <span className="truncate">Kalkulasi HPP</span>
                    </button>
                  </li>
                )}
                <li>
                  <button
                    onClick={() => handleSelectView('view-mockup')}
                    className={'w-full text-left ' + getNavLinkClass('view-mockup')}
                  >
                    <Palette className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">Katalog Mockup</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleSelectView('view-laporan-produksi')}
                    className={'w-full text-left ' + getNavLinkClass('view-laporan-produksi')}
                  >
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">Laporan Produksi</span>
                  </button>
                </li>
              </ul>
            )}
          </div>
        )}

        {/* GRUP 5: KEUANGAN & AKUNTANSI */}
        {(canPembayaran || canJurnal || canLaporan) && (
          <div>
            <div
              onClick={() => toggleGroup('keuangan')}
              className="px-3 pt-1.5 pb-0.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between cursor-pointer hover:text-slate-200 transition"
            >
              <span>Keuangan &amp; Akuntansi</span>
              {collapsedGroups['keuangan'] ? (
                <ChevronRight className="w-3 h-3 text-slate-500" />
              ) : (
                <ChevronDown className="w-3 h-3 text-slate-500" />
              )}
            </div>
            {!collapsedGroups['keuangan'] && (
              <ul className="space-y-0.5 mt-0.5">
                {canPembayaran && (
                  <li>
                    <button
                      onClick={() => handleSelectView('view-pembayaran')}
                      className={'w-full text-left ' + getNavLinkClass('view-pembayaran')}
                    >
                      <CreditCard className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                      <span className="truncate">Kas &amp; Bank</span>
                    </button>
                  </li>
                )}
                {canHutangPiutang && (
                  <li>
                    <button
                      onClick={() => handleSelectView('view-hutang-piutang')}
                      className={'w-full text-left ' + getNavLinkClass('view-hutang-piutang')}
                    >
                      <Receipt className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="truncate">Hutang &amp; Piutang</span>
                    </button>
                  </li>
                )}
                {canJurnal && (
                  <li>
                    <button
                      onClick={() => handleSelectView('view-jurnal')}
                      className={'w-full text-left ' + getNavLinkClass('view-jurnal')}
                    >
                      <BookOpen className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="truncate">Buku Jurnal Umum</span>
                    </button>
                  </li>
                )}
                {canJurnal && (
                  <li>
                    <button
                      onClick={() => handleSelectView('view-aset-tetap')}
                      className={'w-full text-left ' + getNavLinkClass('view-aset-tetap')}
                    >
                      <Truck className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                      <span className="truncate">Aset Tetap</span>
                    </button>
                  </li>
                )}
                {canJurnal && (
                  <li>
                    <button
                      onClick={() => handleSelectView('view-rekonsiliasi-bank')}
                      className={'w-full text-left ' + getNavLinkClass('view-rekonsiliasi-bank')}
                    >
                      <Building2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                      <span className="truncate">Rekonsiliasi Bank</span>
                    </button>
                  </li>
                )}
                {canJurnal && (
                  <li>
                    <button
                      onClick={() => handleSelectView('view-pajak')}
                      className={'w-full text-left ' + getNavLinkClass('view-pajak')}
                    >
                      <FileCheck className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span className="truncate">Perpajakan &amp; Pajak</span>
                    </button>
                  </li>
                )}
                {canLaporan && (
                  <li>
                    <button
                      onClick={() => handleSelectView('view-laporan')}
                      className={'w-full text-left ' + getNavLinkClass('view-laporan')}
                    >
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="truncate">Laporan Keuangan</span>
                    </button>
                  </li>
                )}
              </ul>
            )}
          </div>
        )}

        {/* GRUP 6: PENGATURAN & MASTER SISTEM */}
        <div>
          <div
            onClick={() => toggleGroup('pengaturan')}
            className="px-3 pt-1.5 pb-0.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between cursor-pointer hover:text-slate-200 transition"
          >
            <span>Pengaturan &amp; Master</span>
            {collapsedGroups['pengaturan'] ? (
              <ChevronRight className="w-3 h-3 text-slate-500" />
            ) : (
              <ChevronDown className="w-3 h-3 text-slate-500" />
            )}
          </div>
          {!collapsedGroups['pengaturan'] && (
            <ul className="space-y-0.5 mt-0.5">
              {canParameter && (
                <li>
                  <button
                    onClick={() => handleSelectView('view-parameter')}
                    className={'w-full text-left ' + getNavLinkClass('view-parameter')}
                  >
                    <Settings className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span className="truncate">Master Data &amp; COA</span>
                  </button>
                </li>
              )}
              {canUsers && (
                <li>
                  <button
                    onClick={() => handleSelectView('view-users')}
                    className={'w-full text-left justify-between ' + getNavLinkClass('view-users')}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Users className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="truncate">Manajemen Pengguna</span>
                    </div>
                    {pendingApprovalsCount > 0 && (
                      <span className="bg-rose-500 text-white text-[9px] px-1.5 py-0.2 rounded-full font-bold shrink-0">
                        {pendingApprovalsCount}
                      </span>
                    )}
                  </button>
                </li>
              )}
              {canParameter && (
                <>
                  <li>
                    <button
                      onClick={() => handleSelectView('view-db-manager')}
                      className={'w-full text-left ' + getNavLinkClass('view-db-manager')}
                    >
                      <Server className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="truncate">Database Cloud</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => handleSelectView('view-migrasi')}
                      className={'w-full text-left ' + getNavLinkClass('view-migrasi')}
                    >
                      <Database className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="truncate">Migrasi Data Excel</span>
                    </button>
                  </li>
                </>
              )}
              {hasPermission(roleName, 'ALL') && (
                <>
                  <li>
                    <button
                      onClick={() => handleSelectView('view-activity-log')}
                      className={'w-full text-left ' + getNavLinkClass('view-activity-log')}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span className="truncate">Audit Log Aktivitas</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => handleSelectView('view-reset-system')}
                      className={'w-full text-left ' + getNavLinkClass('view-reset-system')}
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span className="truncate text-rose-300 hover:text-rose-200">Reset Data Aplikasi</span>
                    </button>
                  </li>
                </>
              )}
            </ul>
          )}
        </div>

        {/* GRUP 7: BANTUAN & PANDUAN */}
        <div className="pt-1 border-t border-slate-800/60">
          <ul className="space-y-0.5">
            <li>
              <button
                id="menu-panduan-aplikasi"
                onClick={() => handleSelectView('view-panduan')}
                className={'w-full text-left ' + getNavLinkClass('view-panduan')}
              >
                <HelpCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="truncate">Panduan Penggunaan</span>
              </button>
            </li>
          </ul>
        </div>
      </nav>

      {/* Compact Footer Logout */}
      <div className="p-2 border-t border-slate-800 shrink-0 bg-slate-900/95">
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 bg-slate-800/80 hover:bg-rose-600 hover:text-white text-slate-400 py-1.5 px-3 rounded-lg transition text-xs font-semibold"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
};
