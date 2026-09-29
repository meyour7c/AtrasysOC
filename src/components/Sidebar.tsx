import React from 'react';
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
  Palette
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
  | 'view-code';

interface SidebarProps {
  currentView: ViewType;
  onSwitchView: (view: ViewType) => void;
  roleName: string;
  onLogout: () => void;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSwitchView,
  roleName,
  onLogout,
  onCloseMobile
}) => {
  const isSelected = (view: ViewType) => currentView === view;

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
    `flex items-center gap-3 px-6 py-2.5 hover:bg-slate-800 hover:text-white transition text-sm font-medium ${
      isSelected(view)
        ? 'bg-slate-800 text-white border-l-4 border-blue-500 font-bold'
        : 'text-slate-300'
    }`;

  return (
    <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 transition-all duration-300 h-full overflow-hidden">
      <div className="p-5 text-center border-b border-slate-800 relative flex items-center justify-between md:justify-center">
        <div className="w-full">
          <h2 className="text-2xl font-black text-white tracking-wider">
            ATRA <span className="text-blue-500">sys</span>
          </h2>
          <span className="inline-block mt-1 px-3 py-1 bg-slate-800 text-xs font-semibold rounded-full text-emerald-400 border border-slate-700 max-w-full truncate">
            {roleName || 'Pengguna'}
          </span>
        </div>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden absolute right-4 top-5 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
            aria-label="Tutup Menu"
          >
            <X className="w-6 h-6" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-4 space-y-6">
        <div>
          <p className="px-6 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Menu Utama
          </p>
          <ul className="space-y-1">
            {canDashboard && (
              <>
                <li>
                  <button
                    onClick={() => handleSelectView('view-dashboard')}
                    className={`w-full text-left ${getNavLinkClass('view-dashboard')}`}
                  >
                    <LayoutDashboard className="w-4 h-4 text-blue-400" />
                    <span>Dashboard</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleSelectView('view-analytics-manajerial')}
                    className={`w-full text-left ${getNavLinkClass('view-analytics-manajerial')}`}
                  >
                    <BarChart3 className="w-4 h-4 text-indigo-400" />
                    <span>Analytics Manajerial</span>
                  </button>
                </li>
              </>
            )}
            {canParameter && (
              <>
                <li>
                  <button
                    onClick={() => handleSelectView('view-parameter')}
                    className={`w-full text-left ${getNavLinkClass('view-parameter')}`}
                  >
                    <Settings className="w-4 h-4 text-amber-400" />
                    <span>Data Parameter</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleSelectView('view-mockup')}
                    className={`w-full text-left ${getNavLinkClass('view-mockup')}`}
                  >
                    <Palette className="w-4 h-4 text-amber-400" />
                    <span>Daftar Mockup Gambar</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleSelectView('view-migrasi')}
                    className={`w-full text-left ${getNavLinkClass('view-migrasi')}`}
                  >
                    <Database className="w-4 h-4 text-emerald-400" />
                    <span>Migrasi Data Excel</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleSelectView('view-db-manager')}
                    className={`w-full text-left ${getNavLinkClass('view-db-manager')}`}
                  >
                    <Server className="w-4 h-4 text-indigo-400" />
                    <span>Database & Backup</span>
                  </button>
                </li>
              </>
            )}
            {canUsers && (
              <li>
                <button
                  onClick={() => handleSelectView('view-users')}
                  className={`w-full text-left justify-between ${getNavLinkClass('view-users')}`}
                >
                  <div className="flex items-center gap-3">
                    <Users className="w-4 h-4 text-indigo-400" />
                    <span>User & Akses Role</span>
                  </div>
                  {pendingApprovalsCount > 0 && (
                    <span className="bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse">
                      {pendingApprovalsCount}
                    </span>
                  )}
                </button>
              </li>
            )}
          </ul>
        </div>

        <div>
          <p className="px-6 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Penjualan & Barang Jadi
          </p>
          <ul className="space-y-1">
            <li>
              <button
                onClick={() => handleSelectView('view-pos')}
                className={`w-full text-left ${getNavLinkClass('view-pos')}`}
              >
                <ShoppingCart className="w-4 h-4 text-emerald-400" />
                <span>Kasir POS Barang Jadi</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => handleSelectView('view-barang-jadi')}
                className={`w-full text-left ${getNavLinkClass('view-barang-jadi')}`}
              >
                <PackageCheck className="w-4 h-4 text-indigo-400" />
                <span>Master Barang Jadi</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => handleSelectView('view-laporan-bj')}
                className={`w-full text-left ${getNavLinkClass('view-laporan-bj')}`}
              >
                <ShoppingBag className="w-4 h-4 text-amber-400" />
                <span>Laporan Stok & POS BJ</span>
              </button>
            </li>
          </ul>
        </div>

        {(canPengadaan || canOrder || canHpp) && (
          <div>
            <p className="px-6 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Produksi & Order
            </p>
            <ul className="space-y-1">
              {canPengadaan && (
                <>
                  <li>
                    <button
                      onClick={() => handleSelectView('view-pengadaan')}
                      className={`w-full text-left ${getNavLinkClass('view-pengadaan')}`}
                    >
                      <Package className="w-4 h-4 text-cyan-400" />
                      <span>Pengadaan Bahan</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => handleSelectView('view-cutting')}
                      className={`w-full text-left ${getNavLinkClass('view-cutting')}`}
                    >
                      <Scissors className="w-4 h-4 text-indigo-400" />
                      <span>Hasil Cutting</span>
                    </button>
                  </li>
                </>
              )}

              {canOrder && (
                <li>
                  <button
                    onClick={() => handleSelectView('view-order')}
                    className={`w-full text-left ${getNavLinkClass('view-order')}`}
                  >
                    <FileText className="w-4 h-4 text-emerald-400" />
                    <span>Input Order</span>
                  </button>
                </li>
              )}
              {(canPengadaan || canOrder) && (
                <li>
                  <button
                    onClick={() => handleSelectView('view-batch-print')}
                    className={`w-full text-left ${getNavLinkClass('view-batch-print')}`}
                  >
                    <Layers className="w-4 h-4 text-pink-400" />
                    <span>Batch Print & Jahit</span>
                  </button>
                </li>
              )}
              {canHpp && (
                <li>
                  <button
                    onClick={() => handleSelectView('view-hpp')}
                    className={`w-full text-left ${getNavLinkClass('view-hpp')}`}
                  >
                    <Factory className="w-4 h-4 text-purple-400" />
                    <span>HPP & Biaya</span>
                  </button>
                </li>
              )}
              <li>
                <button
                  onClick={() => handleSelectView('view-laporan-produksi')}
                  className={`w-full text-left ${getNavLinkClass('view-laporan-produksi')}`}
                >
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span>Laporan Produksi & Order</span>
                </button>
              </li>
            </ul>
          </div>
        )}

        {(canPembayaran || canJurnal || canLaporan) && (
          <div>
            <p className="px-6 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Keuangan & Akuntansi
            </p>
            <ul className="space-y-1">
              {canPembayaran && (
                <li>
                  <button
                    onClick={() => handleSelectView('view-pembayaran')}
                    className={`w-full text-left ${getNavLinkClass('view-pembayaran')}`}
                  >
                    <CreditCard className="w-4 h-4 text-teal-400" />
                    <span>Kas & Pembayaran</span>
                  </button>
                </li>
              )}
              {canHutangPiutang && (
                <li>
                  <button
                    onClick={() => handleSelectView('view-hutang-piutang')}
                    className={`w-full text-left ${getNavLinkClass('view-hutang-piutang')}`}
                  >
                    <Receipt className="w-4 h-4 text-amber-400" />
                    <span>Hutang & Piutang (AR/AP)</span>
                  </button>
                </li>
              )}
              {canJurnal && (
                <li>
                  <button
                    onClick={() => handleSelectView('view-aset-tetap')}
                    className={`w-full text-left ${getNavLinkClass('view-aset-tetap')}`}
                  >
                    <Truck className="w-4 h-4 text-purple-400" />
                    <span>Aktiva Tetap (Aset)</span>
                  </button>
                </li>
              )}
              {canJurnal && (
                <li>
                  <button
                    onClick={() => handleSelectView('view-pajak')}
                    className={`w-full text-left ${getNavLinkClass('view-pajak')}`}
                  >
                    <FileCheck className="w-4 h-4 text-blue-400" />
                    <span>Pajak & e-Faktur DJP</span>
                  </button>
                </li>
              )}
              {canJurnal && (
                <li>
                  <button
                    onClick={() => handleSelectView('view-rekonsiliasi-bank')}
                    className={`w-full text-left ${getNavLinkClass('view-rekonsiliasi-bank')}`}
                  >
                    <Building2 className="w-4 h-4 text-teal-400" />
                    <span>Rekonsiliasi Bank</span>
                  </button>
                </li>
              )}
              {canJurnal && (
                <li>
                  <button
                    onClick={() => handleSelectView('view-jurnal')}
                    className={`w-full text-left ${getNavLinkClass('view-jurnal')}`}
                  >
                    <BookOpen className="w-4 h-4 text-indigo-400" />
                    <span>Jurnal</span>
                  </button>
                </li>
              )}
              {canLaporan && (
                <li>
                  <button
                    onClick={() => handleSelectView('view-laporan')}
                    className={`w-full text-left ${getNavLinkClass('view-laporan')}`}
                  >
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    <span>Laporan Keuangan</span>
                  </button>
                </li>
              )}
              {hasPermission(roleName, 'ALL') && (
                <li>
                  <button
                    onClick={() => handleSelectView('view-activity-log')}
                    className={`w-full text-left ${getNavLinkClass('view-activity-log')}`}
                  >
                    <ShieldCheck className="w-4 h-4 text-blue-400" />
                    <span>Log Aktivitas</span>
                  </button>
                </li>
              )}
            </ul>
          </div>
        )}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center space-x-2 bg-slate-800 hover:bg-rose-600 hover:text-white text-slate-400 py-2.5 rounded-lg transition duration-200 text-sm font-semibold"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
};

