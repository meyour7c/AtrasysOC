import React, { useState, useEffect } from 'react';
import { Sidebar, ViewType } from './components/Sidebar';
import { Header } from './components/Header';
import { Toast, ToastMessage } from './components/Toast';
import { DashboardView } from './components/views/DashboardView';
import { ParameterView } from './components/views/ParameterView';
import { MigrasiView } from './components/views/MigrasiView';
import { DatabaseManagerView } from './components/views/DatabaseManagerView';
import { UserManagementView } from './components/views/UserManagementView';
import { PengadaanView } from './components/views/PengadaanView';
import { CuttingView } from './components/views/CuttingView';
import { MockupGalleryView } from './components/views/MockupGalleryView';
import { BatchPrintSablonView } from './components/views/BatchPrintSablonView';
import { OrderView } from './components/views/OrderView';
import { HppView } from './components/views/HppView';
import { BarangJadiView } from './components/views/BarangJadiView';
import { PosView } from './components/views/PosView';
import { LaporanBarangJadiView } from './components/views/LaporanBarangJadiView';
import { PembayaranView } from './components/views/PembayaranView';
import { HutangPiutangView } from './components/HutangPiutangView';
import { AsetTetapView } from './components/views/AsetTetapView';
import PajakView from './components/views/PajakView';
import RekonsiliasiBankView from './components/views/RekonsiliasiBankView';
import AnalyticsManajerialView from './components/views/AnalyticsManajerialView';
import { JurnalView } from './components/views/JurnalView';
import { LaporanView } from './components/views/LaporanView';
import { ActivityLogView } from './components/views/ActivityLogView';
import { ResetSystemView } from './components/views/ResetSystemView';
import { AppsScriptCodeView } from './components/views/AppsScriptCodeView';
import { PanduanView } from './components/views/PanduanView';
import { Factory, Lock, User as UserIcon, Mail, ShieldCheck, UserPlus, LogIn, AlertCircle } from 'lucide-react';
import { User, DbRole } from './types';
import { loginUser, signUpUser, getDbRoles, getDbUsers, initFirestoreSync, cleanupDatabaseSync, getSecuritySettings, getCompanyProfile, logActivity } from './services/store';

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('atra_session_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // Auth Card State
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');

  // Login Form
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');

  // Sign Up Form
  const [regName, setRegName] = useState<string>('');
  const [regUsername, setRegUsername] = useState<string>('');
  const [regEmail, setRegEmail] = useState<string>('');
  const [regPassword, setRegPassword] = useState<string>('');
  const [regRoleId, setRegRoleId] = useState<string>('');
  const [availableRoles, setAvailableRoles] = useState<DbRole[]>([]);

  const [currentView, setCurrentView] = useState<ViewType>(() => {
    try {
      const saved = localStorage.getItem('atra_current_view');
      return (saved as ViewType) || 'view-dashboard';
    } catch {
      return 'view-dashboard';
    }
  });
  const [paymentRefCode, setPaymentRefCode] = useState<string>('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const handleSwitchView = (v: ViewType) => {
    setCurrentView(v);
    try {
      localStorage.setItem('atra_current_view', v);
    } catch (e) {
      console.warn('Failed to save current view:', e);
    }
  };

  useEffect(() => {
    initFirestoreSync();
    const rolesList = getDbRoles();
    setAvailableRoles(rolesList);
    if (rolesList.length > 0) {
      setRegRoleId(rolesList[1]?.id || rolesList[0]?.id);
    }

    const updateAppTitleAndFavicon = () => {
      const company = getCompanyProfile();
      const companyName = company.namaPerusahaan ? company.namaPerusahaan.trim() : 'ATRA Konveksi & Tailor';
      document.title = `${companyName} - ERP System`;

      if (company.logoUrl) {
        let favicon = document.querySelector<HTMLLinkElement>("link[rel*='icon']");
        if (!favicon) {
          favicon = document.createElement('link');
          favicon.rel = 'shortcut icon';
          document.head.appendChild(favicon);
        }
        favicon.href = company.logoUrl;
      }
    };

    updateAppTitleAndFavicon();
    window.addEventListener('company_profile_updated', updateAppTitleAndFavicon);

    // Live sync active user session when user or role permissions are updated
    const syncActiveSession = () => {
      try {
        const raw = localStorage.getItem('atra_session_user');
        if (!raw) return;
        const currentSession = JSON.parse(raw);
        const users = getDbUsers();
        const found = users.find(u => u.id === currentSession.id || u.username?.toLowerCase() === currentSession.username?.toLowerCase());
        if (found) {
          const roles = getDbRoles();
          const matchedRole = roles.find(r => r.id === found.roleId || r.roleName.toLowerCase() === found.roleName.toLowerCase());
          const latestRoleName = matchedRole ? matchedRole.roleName : found.roleName;

          if (currentSession.roleName !== latestRoleName || currentSession.name !== found.name) {
            const updated = {
              ...currentSession,
              name: found.name,
              roleName: latestRoleName,
              roleId: found.roleId
            };
            localStorage.setItem('atra_session_user', JSON.stringify(updated));
            setUser(updated);
          }
        }
      } catch (e) {
        console.warn('Session sync warning:', e);
      }
    };

    window.addEventListener('store_updated', syncActiveSession);
    window.addEventListener('session_user_updated', syncActiveSession);

    const handleBeforeUnload = () => {
      cleanupDatabaseSync();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('company_profile_updated', updateAppTitleAndFavicon);
      window.removeEventListener('store_updated', syncActiveSession);
      window.removeEventListener('session_user_updated', syncActiveSession);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      cleanupDatabaseSync();
    };
  }, []);

  // Idle Logout Timer Effect
  useEffect(() => {
    if (!user) return;

    let lastActivity = Date.now();

    const resetTimer = () => {
      lastActivity = Date.now();
    };

    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'];
    events.forEach(evt => window.addEventListener(evt, resetTimer, { passive: true }));

    const interval = setInterval(() => {
      const sec = getSecuritySettings();
      if (!sec.enableIdleTimeout) return;

      const timeoutMs = (sec.idleTimeoutMinutes || 10) * 60 * 1000;
      const idleTime = Date.now() - lastActivity;

      if (idleTime >= timeoutMs) {
        setUser(null);
        try { localStorage.removeItem('atra_session_user'); } catch (e) { console.warn(e); }
        setIsMobileMenuOpen(false);
        setAuthError(`Sesi Anda telah berakhir secara otomatis karena tidak ada aktivitas (idle) selama ${sec.idleTimeoutMinutes || 10} menit.`);
        showToast(`Auto Logout: Sesi berakhir karena idle ${sec.idleTimeoutMinutes || 10} menit.`, 'info');
      }
    }, 5000);

    return () => {
      events.forEach(evt => window.removeEventListener(evt, resetTimer));
      clearInterval(interval);
    };
  }, [user]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = String(Date.now());
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3800);
  };

  const handleNavigateToPayment = (kodeRef: string) => {
    setPaymentRefCode(kodeRef);
    handleSwitchView('view-pembayaran');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = loginUser(username, password);

    if (res.status === 'success' && res.user) {
      const loggedUser: User = {
        id: res.user.id,
        name: res.user.name,
        username: res.user.username,
        roleName: res.user.roleName,
        access: 'ALL'
      };
      setUser(loggedUser);
      try {
        localStorage.setItem('atra_session_user', JSON.stringify(loggedUser));
      } catch (e) {
        console.warn('Failed to save session user:', e);
      }
      showToast(`Selamat datang kembali, ${res.user.name}!`, 'success');
      handleSwitchView('view-dashboard');
    } else if (res.status === 'pending') {
      setAuthError(res.message);
      showToast(res.message, 'info');
    } else {
      setAuthError(res.message);
      showToast(res.message, 'error');
    }
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    const matchedRole = availableRoles.find(r => r.id === regRoleId);

    const res = signUpUser({
      name: regName,
      username: regUsername,
      email: regEmail,
      password: regPassword,
      roleId: regRoleId,
      roleName: matchedRole ? matchedRole.roleName : 'Staff Operasional Produksi'
    });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      // Reset signup inputs
      setRegName('');
      setRegUsername('');
      setRegEmail('');
      setRegPassword('');
      setAuthTab('login');
      setUsername(regUsername);
      setPassword('');
      setAuthError('Pendaftaran berhasil! Akun Anda sedang menunggu persetujuan (approval) dari Administrator / Super Admin.');
    } else {
      setAuthError(res.message);
      showToast(res.message, 'error');
    }
  };

  const handleLogout = () => {
    if (user) {
      logActivity('Logout', 'Otentikasi', `User: ${user.username}`);
    }
    setUser(null);
    try { localStorage.removeItem('atra_session_user'); } catch (e) { console.warn(e); }
    setAuthError('');
    showToast('Berhasil keluar dari aplikasi ATRA sys.', 'info');
  };

  // If not logged in, render Login / Sign Up Page
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <Toast toasts={toasts} />
        <div className="bg-white p-6 md:p-8 rounded-3xl shadow-2xl w-full max-w-lg animate-fade-in border border-slate-800 my-8">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 mb-3 shadow-sm">
              <Factory className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-black text-slate-800">
              ATRA <span className="text-blue-600">sys</span>
            </h1>
            <p className="text-xs md:text-sm text-slate-500 mt-1 font-medium">
              Sistem ERP Konveksi & Manajemen Akuntansi
            </p>
          </div>

          {/* TAB LOG IN VS SIGN UP */}
          <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-6">
            <button
              onClick={() => {
                setAuthTab('login');
                setAuthError('');
              }}
              className={`flex-1 py-2.5 rounded-xl font-bold text-xs md:text-sm transition flex items-center justify-center gap-2 ${
                authTab === 'login'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LogIn className="w-4 h-4 text-blue-600" />
              <span>Masuk (Login)</span>
            </button>
            <button
              onClick={() => {
                setAuthTab('signup');
                setAuthError('');
              }}
              className={`flex-1 py-2.5 rounded-xl font-bold text-xs md:text-sm transition flex items-center justify-center gap-2 ${
                authTab === 'signup'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <UserPlus className="w-4 h-4 text-emerald-600" />
              <span>Daftar Akun (Sign Up)</span>
            </button>
          </div>

          {/* ALERT MESSAGES */}
          {authError && (
            <div className="mb-5 p-3.5 bg-amber-50 border border-amber-300 rounded-2xl flex items-start gap-3 text-xs text-amber-900 font-semibold leading-relaxed">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>{authError}</div>
            </div>
          )}

          {/* FORM LOGIN */}
          {authTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <UserIcon className="w-4 h-4 text-slate-400" /> Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  placeholder="Masukkan username Anda"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-slate-400" /> Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition duration-200 text-sm flex items-center justify-center gap-2"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Masuk ke Sistem</span>
                </button>
              </div>


            </form>
          )}

          {/* FORM SIGN UP */}
          {authTab === 'signup' && (
            <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold leading-normal mb-2">
                📢 Akun pendaftaran baru memerlukan <strong>persetujuan (approval)</strong> dari Administrator / Super Admin sebelum dapat digunakan untuk masuk.
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Lengkap <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={regName}
                  onChange={e => setRegName(e.target.value)}
                  required
                  placeholder="Nama lengkap Anda"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Username <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={regUsername}
                    onChange={e => setRegUsername(e.target.value)}
                    required
                    placeholder="Username login"
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="password"
                    value={regPassword}
                    onChange={e => setRegPassword(e.target.value)}
                    required
                    placeholder="Buat password"
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> Email
                </label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={e => setRegEmail(e.target.value)}
                  placeholder="email@domain.com"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-400" /> Pilih Role Jabatan <span className="text-rose-500">*</span>
                </label>
                <select
                  value={regRoleId}
                  onChange={e => setRegRoleId(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm bg-white font-medium"
                >
                  {availableRoles.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.roleName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition duration-200 text-sm flex items-center justify-center gap-2"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Kirim Permohonan Pendaftaran</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-slate-50 text-slate-800 flex flex-col md:flex-row">
      <Toast toasts={toasts} />

      {/* Desktop Sidebar */}
      <div className="hidden md:block shrink-0 h-full">
        <Sidebar
          currentView={currentView}
          onSwitchView={handleSwitchView}
          roleName={user.roleName}
          onLogout={handleLogout}
        />
      </div>

      {/* Mobile Drawer Overlay Sidebar */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-slate-900 h-full shadow-2xl z-10 flex flex-col">
            <Sidebar
              currentView={currentView}
              onSwitchView={handleSwitchView}
              roleName={user.roleName}
              onLogout={handleLogout}
              onCloseMobile={() => setIsMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <Header
          currentView={currentView}
          userName={user.name}
          onToggleMobileMenu={() => setIsMobileMenuOpen(prev => !prev)}
        />

        <main className="flex-1 overflow-y-auto p-3 sm:p-6 md:p-8">
          {currentView === 'view-dashboard' && <DashboardView />}
          {currentView === 'view-analytics-manajerial' && <AnalyticsManajerialView />}
          {currentView === 'view-parameter' && (
            <ParameterView
              showToast={showToast}
              currentUserRole={user.roleName}
              currentUserName={user.name}
            />
          )}
          {currentView === 'view-migrasi' && <MigrasiView showToast={showToast} />}
          {currentView === 'view-db-manager' && <DatabaseManagerView onNavigateToView={(view) => setCurrentView(view as any)} />}
          {currentView === 'view-users' && (
            <UserManagementView
              showToast={showToast}
              currentUserRole={user.roleName}
              currentUserName={user.name}
            />
          )}
          {currentView === 'view-pengadaan' && (
            <PengadaanView
              showToast={showToast}
              currentUserRole={user.roleName}
              currentUserName={user.name}
            />
          )}
          {currentView === 'view-cutting' && (
            <CuttingView
              showToast={showToast}
              currentUserRole={user.roleName}
              currentUserName={user.name}
            />
          )}
          {currentView === 'view-mockup' && (
            <MockupGalleryView
              showToast={showToast}
              currentUserRole={user.roleName}
              currentUserName={user.name}
              onNavigateToView={(view) => setCurrentView(view as any)}
            />
          )}
          {currentView === 'view-batch-print' && (
            <BatchPrintSablonView
              showToast={showToast}
              currentUserRole={user.roleName}
              currentUserName={user.name}
              onNavigateToView={(view) => setCurrentView(view as any)}
            />
          )}
          {currentView === 'view-order' && (
            <OrderView
              showToast={showToast}
              onNavigateToPayment={handleNavigateToPayment}
              onNavigateToView={(view) => setCurrentView(view as any)}
              currentUserRole={user.roleName}
              currentUserName={user.name}
            />
          )}
          {currentView === 'view-hpp' && (
            <HppView
              showToast={showToast}
              onNavigateToPayment={handleNavigateToPayment}
              currentUserRole={user.roleName}
              currentUserName={user.name}
            />
          )}
          {currentView === 'view-barang-jadi' && (
            <BarangJadiView
              showToast={showToast}
              currentUserRole={user.roleName}
              currentUserName={user.name}
            />
          )}
          {currentView === 'view-pos' && (
            <PosView showToast={showToast} />
          )}
          {currentView === 'view-laporan-bj' && (
            <LaporanBarangJadiView />
          )}
          {currentView === 'view-pembayaran' && (
            <PembayaranView
              showToast={showToast}
              initialKodeRef={paymentRefCode}
              currentUserRole={user.roleName}
              currentUserName={user.name}
            />
          )}
          {currentView === 'view-hutang-piutang' && (
            <HutangPiutangView
              showToast={showToast}
              currentUserRole={user.roleName}
              currentUserName={user.name}
            />
          )}
          {currentView === 'view-aset-tetap' && (
            <AsetTetapView
              showToast={showToast}
              currentUserRole={user.roleName}
              currentUserName={user.name}
            />
          )}
          {currentView === 'view-pajak' && <PajakView />}
          {currentView === 'view-rekonsiliasi-bank' && <RekonsiliasiBankView />}
          {currentView === 'view-jurnal' && (
            <JurnalView
              showToast={showToast}
              currentUserRole={user.roleName}
              currentUserName={user.name}
            />
          )}
          {currentView === 'view-laporan-produksi' && <LaporanView showToast={showToast} mode="produksi" />}
          {currentView === 'view-laporan' && <LaporanView showToast={showToast} mode="keuangan" />}
          {currentView === 'view-activity-log' && <ActivityLogView />}
          {currentView === 'view-reset-system' && (
            <ResetSystemView
              showToast={showToast}
              currentUserRole={user.roleName}
              currentUserName={user.name}
              onNavigateToView={(view) => setCurrentView(view as any)}
            />
          )}
          {currentView === 'view-code' && <AppsScriptCodeView showToast={showToast} />}
          {currentView === 'view-panduan' && <PanduanView onNavigate={(view) => setCurrentView(view as any)} />}
        </main>
      </div>
    </div>
  );
}

