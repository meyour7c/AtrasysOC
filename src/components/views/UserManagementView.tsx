import React, { useState, useEffect } from 'react';
import { DbUser, DbRole, ApprovalRequest } from '../../types';
import {
  getDbUsers,
  saveDbUser,
  deleteDbUser,
  approveUser,
  rejectUser,
  getDbRoles,
  saveDbRole,
  deleteDbRole,
  getApprovalRequests,
  processApprovalRequest
} from '../../services/store';
import {
  Users,
  ShieldCheck,
  UserCheck,
  Plus,
  Edit3,
  Trash2,
  CheckCircle,
  XCircle,
  ArrowLeft,
  Clock,
  Lock,
  Mail,
  User as UserIcon,
  Search,
  CheckSquare,
  Square,
  FileCheck2,
  AlertCircle
} from 'lucide-react';
import { ConfirmModal } from '../ConfirmModal';

interface UserManagementViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  currentUserRole?: string;
  currentUserName?: string;
}

const MENU_PERMISSIONS = [
  { key: 'menu_dashboard', label: 'Dashboard Ringkasan' },
  { key: 'menu_parameter', label: 'Data Parameter & COA' },
  { key: 'menu_users', label: 'User Management & Role' },
  { key: 'menu_pengadaan', label: 'Pengadaan Bahan & Cutting' },
  { key: 'menu_order', label: 'Input Order & HPP' },
  { key: 'menu_pembayaran', label: 'Kas & Pelunasan Pembayaran' },
  { key: 'menu_jurnal', label: 'Jurnal' },
  { key: 'menu_laporan', label: 'Laporan Keuangan & Stok' }
];

const ACTION_PERMISSIONS = [
  { key: 'action_create', label: 'Tambah Data Baru (Order, Bahan, Jurnal, dll)' },
  { key: 'action_edit_direct', label: 'Edit Data Langsung (Tanpa Perlu Approval)' },
  { key: 'action_delete_direct', label: 'Hapus Data Langsung (Tanpa Perlu Approval)' },
  { key: 'action_approve', label: 'Wewenang Menyetujui (Approve Edit/Hapus & User)' }
];

export const UserManagementView: React.FC<UserManagementViewProps> = ({
  showToast,
  currentUserRole,
  currentUserName
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'approval' | 'dataApproval' | 'roles'>('users');
  const [mode, setMode] = useState<'list' | 'userForm' | 'roleForm'>('list');

  // Lists
  const [users, setUsers] = useState<DbUser[]>([]);
  const [roles, setRoles] = useState<DbRole[]>([]);
  const [approvalRequests, setApprovalRequests] = useState<ApprovalRequest[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Form State - User
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [isEditUser, setIsEditUser] = useState<boolean>(false);
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [roleId, setRoleId] = useState<string>('');
  const [userStatus, setUserStatus] = useState<'APPROVED' | 'PENDING' | 'REJECTED'>('APPROVED');

  // Form State - Role
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [isEditRole, setIsEditRole] = useState<boolean>(false);
  const [roleName, setRoleName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  // Modals
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    type: 'user' | 'role';
    id: string;
    label: string;
  }>({ isOpen: false, type: 'user', id: '', label: '' });

  const loadData = () => {
    const uList = getDbUsers();
    const rList = getDbRoles();
    const reqList = getApprovalRequests();
    setUsers(uList);
    setRoles(rList);
    setApprovalRequests(reqList);
    if (rList.length > 0 && !roleId) {
      setRoleId(rList[0].id);
    }
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('store_updated', handleUpdate);
    return () => window.removeEventListener('store_updated', handleUpdate);
  }, []);

  const pendingUsers = users.filter(u => u.status === 'PENDING');
  const pendingDataApprovals = approvalRequests.filter(r => r.status === 'PENDING');

  const filteredUsers = users.filter(
    u =>
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.roleName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // --- HANDLERS USER ---
  const handleOpenAddUser = () => {
    setIsEditUser(false);
    setSelectedUserId('');
    setUsername('');
    setPassword('');
    setName('');
    setEmail('');
    if (roles.length > 0) setRoleId(roles[0].id);
    setUserStatus('APPROVED');
    setMode('userForm');
  };

  const handleOpenEditUser = (u: DbUser) => {
    setIsEditUser(true);
    setSelectedUserId(u.id);
    setUsername(u.username);
    setPassword(u.password);
    setName(u.name);
    setEmail(u.email);
    setRoleId(u.roleId);
    setUserStatus(u.status);
    setMode('userForm');
  };

  const handleSubmitUser = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedRole = roles.find(r => r.id === roleId);

    const res = saveDbUser({
      id: isEditUser ? selectedUserId : undefined,
      username,
      password,
      name,
      email,
      roleId,
      roleName: matchedRole ? matchedRole.roleName : 'Staff Operasional Produksi',
      status: userStatus
    });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadData();
      setMode('list');
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleApproveUser = (u: DbUser) => {
    const res = approveUser(u.id);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleRejectUser = (u: DbUser) => {
    const res = rejectUser(u.id);
    if (res.status === 'success') {
      showToast(res.message, 'info');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  // --- HANDLERS ROLE ---
  const handleOpenAddRole = () => {
    setIsEditRole(false);
    setSelectedRoleId('');
    setRoleName('');
    setDescription('');
    setSelectedPermissions([
      'menu_dashboard',
      'menu_order',
      'menu_pengadaan',
      'action_create'
    ]);
    setMode('roleForm');
  };

  const handleOpenEditRole = (r: DbRole) => {
    setIsEditRole(true);
    setSelectedRoleId(r.id);
    setRoleName(r.roleName);
    setDescription(r.description);
    setSelectedPermissions(Array.isArray(r.permissions) ? [...r.permissions] : ['menu_dashboard']);
    setMode('roleForm');
  };

  const togglePermission = (key: string) => {
    if (key === 'ALL') {
      if (selectedPermissions.includes('ALL')) {
        setSelectedPermissions([]);
      } else {
        setSelectedPermissions(['ALL']);
      }
      return;
    }

    let updated = selectedPermissions.filter(p => p !== 'ALL');
    if (updated.includes(key)) {
      updated = updated.filter(p => p !== key);
    } else {
      updated.push(key);
    }
    setSelectedPermissions(updated);
  };

  const handleSubmitRole = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveDbRole({
      id: isEditRole ? selectedRoleId : undefined,
      roleName,
      description,
      permissions: selectedPermissions.length > 0 ? selectedPermissions : ['menu_dashboard']
    });

    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadData();
      setMode('list');
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleProcessDataApproval = (requestId: string, action: 'APPROVE' | 'REJECT') => {
    const approver = currentUserName || currentUserRole || 'Administrator';
    const res = processApprovalRequest(requestId, action, approver);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleConfirmDelete = () => {
    if (deleteModal.type === 'user') {
      const res = deleteDbUser(deleteModal.id);
      showToast(res.message, res.status === 'success' ? 'success' : 'error');
    } else {
      const res = deleteDbRole(deleteModal.id);
      showToast(res.message, res.status === 'success' ? 'success' : 'error');
    }
    setDeleteModal({ isOpen: false, type: 'user', id: '', label: '' });
    loadData();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* TABS HEADER */}
      <div className="bg-white rounded-2xl p-2 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setActiveTab('users');
              setMode('list');
            }}
            className={`py-2.5 px-4 rounded-xl font-bold text-xs md:text-sm transition flex items-center gap-2 ${
              activeTab === 'users'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4 text-blue-400" />
            <span>Master User</span>
            <span className="bg-slate-700 text-white text-[10px] px-2 py-0.5 rounded-full font-mono">
              {users.length}
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab('approval');
              setMode('list');
            }}
            className={`py-2.5 px-4 rounded-xl font-bold text-xs md:text-sm transition flex items-center gap-2 relative ${
              activeTab === 'approval'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Persetujuan User</span>
            {pendingUsers.length > 0 && (
              <span className="bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse">
                {pendingUsers.length} PENDING
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setActiveTab('dataApproval');
              setMode('list');
            }}
            className={`py-2.5 px-4 rounded-xl font-bold text-xs md:text-sm transition flex items-center gap-2 relative ${
              activeTab === 'dataApproval'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileCheck2 className="w-4 h-4" />
            <span>Persetujuan Edit/Hapus</span>
            {pendingDataApprovals.length > 0 && (
              <span className="bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse">
                {pendingDataApprovals.length} PENDING
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setActiveTab('roles');
              setMode('list');
            }}
            className={`py-2.5 px-4 rounded-xl font-bold text-xs md:text-sm transition flex items-center gap-2 ${
              activeTab === 'roles'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Setting Role & Hak Akses</span>
            <span className="bg-indigo-800 text-white text-[10px] px-2 py-0.5 rounded-full font-mono">
              {roles.length}
            </span>
          </button>
        </div>

        <span className="text-xs font-semibold text-slate-500 px-3 py-1 bg-slate-50 rounded-lg border border-slate-200">
          Role Anda: <strong className="text-slate-800">{currentUserRole || 'User'}</strong>
        </span>
      </div>

      {/* --- TAB 1: MASTER USER --- */}
      {activeTab === 'users' && mode === 'list' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Users className="w-5 h-5 text-slate-700" />
                Manajemen Pengguna Aplikasi (`db_user`)
              </h4>
              <p className="text-sm text-slate-500">
                Kelola akun pengguna, hak akses, dan status persetujuan oleh Administrator.
              </p>
            </div>
            <button
              onClick={handleOpenAddUser}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm text-sm flex items-center gap-2 transition"
            >
              <Plus className="w-4 h-4" />
              <span>+ Tambah User Baru</span>
            </button>
          </div>

          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
            <div className="relative w-full max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Cari nama, username, email, atau role..."
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <span className="text-xs text-slate-500 font-medium">
              Menampilkan {filteredUsers.length} dari {users.length} user
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-semibold border-b">
                  <th className="py-3.5 px-6">ID & Username</th>
                  <th className="py-3.5 px-6">Nama Lengkap & Email</th>
                  <th className="py-3.5 px-6">Role Jabatan</th>
                  <th className="py-3.5 px-6">Status Approval</th>
                  <th className="py-3.5 px-6">Tanggal Daftar</th>
                  <th className="py-3.5 px-6 text-center w-48">Aksi Administrator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400 italic">
                      Tidak ditemukan data user.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-6 font-mono">
                        <span className="text-xs text-slate-400 block">{u.id}</span>
                        <span className="font-extrabold text-slate-800 text-sm">{u.username}</span>
                      </td>
                      <td className="py-3.5 px-6">
                        <span className="font-bold text-slate-800 block">{u.name}</span>
                        <span className="text-xs text-slate-400 font-mono">{u.email || '-'}</span>
                      </td>
                      <td className="py-3.5 px-6 font-semibold">
                        <span className="bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg text-xs">
                          {u.roleName}
                        </span>
                      </td>
                      <td className="py-3.5 px-6">
                        {u.status === 'APPROVED' && (
                          <span className="bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold px-2.5 py-1 rounded-full text-xs inline-flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> APPROVED
                          </span>
                        )}
                        {u.status === 'PENDING' && (
                          <span className="bg-amber-50 text-amber-800 border border-amber-300 font-bold px-2.5 py-1 rounded-full text-xs inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-amber-600 animate-spin" /> PENDING
                          </span>
                        )}
                        {u.status === 'REJECTED' && (
                          <span className="bg-rose-50 text-rose-700 border border-rose-300 font-bold px-2.5 py-1 rounded-full text-xs inline-flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> REJECTED
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-6 text-xs text-slate-500 font-mono">
                        {u.createdAt}
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {u.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => handleApproveUser(u)}
                                title="Approve User"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-sm"
                              >
                                Setujui
                              </button>
                              <button
                                onClick={() => handleRejectUser(u)}
                                title="Reject User"
                                className="bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-sm"
                              >
                                Tolak
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleOpenEditUser(u)}
                            className="bg-amber-100 hover:bg-amber-200 text-amber-800 px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() =>
                              setDeleteModal({
                                isOpen: true,
                                type: 'user',
                                id: u.id,
                                label: `${u.username} (${u.name})`
                              })
                            }
                            className="bg-rose-100 hover:bg-rose-200 text-rose-800 px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 2: PERSETUJUAN USER (PENDING) --- */}
      {activeTab === 'approval' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 bg-amber-50/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <UserCheck className="w-6 h-6 text-amber-600" />
              <div>
                <h4 className="text-lg font-bold text-slate-800">
                  Antrean Persetujuan Registrasi User (Pending Approval)
                </h4>
                <p className="text-xs text-slate-500">
                  Hanya Administrator / Super Admin yang berhak menyetujui akun registrasi baru.
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-amber-800 bg-amber-100 border border-amber-300 px-3 py-1 rounded-full">
              {pendingUsers.length} Membutuhkan Persetujuan
            </span>
          </div>

          <div className="p-6">
            {pendingUsers.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                <h5 className="text-base font-bold text-slate-800">Semua Pendaftaran Telah Diproses</h5>
                <p className="text-xs text-slate-500 mt-1">
                  Tidak ada permohonan pendaftaran user baru yang tertunda.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingUsers.map((u, i) => (
                  <div
                    key={i}
                    className="p-5 border border-amber-200 rounded-2xl bg-amber-50/30 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs font-mono text-slate-400">{u.id}</span>
                          <h5 className="font-extrabold text-slate-800 text-base">{u.name}</h5>
                          <p className="text-xs font-mono font-bold text-blue-600">@{u.username}</p>
                        </div>
                        <span className="bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">
                          Pending Approval
                        </span>
                      </div>

                      <div className="mt-3 space-y-1 text-xs text-slate-600">
                        <p className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span>{u.email || 'Email tidak dicantumkan'}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
                          <span>Jabatan/Role: <strong>{u.roleName}</strong></span>
                        </p>
                        <p className="flex items-center gap-1.5 text-slate-400 font-mono">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Daftar pada: {u.createdAt}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-amber-200">
                      <button
                        onClick={() => handleApproveUser(u)}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-xl text-xs transition shadow-sm flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Setujui (Approve)</span>
                      </button>
                      <button
                        onClick={() => handleRejectUser(u)}
                        className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-4 rounded-xl text-xs transition shadow-sm flex items-center justify-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Tolak (Reject)</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- TAB 3: PERSETUJUAN EDIT / HAPUS DATA --- */}
      {activeTab === 'dataApproval' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 bg-rose-50/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileCheck2 className="w-6 h-6 text-rose-600" />
              <div>
                <h4 className="text-lg font-bold text-slate-800">
                  Persetujuan Edit & Hapus Data (Approval Requests)
                </h4>
                <p className="text-xs text-slate-500">
                  Data yang diedit atau dihapus oleh Staff tanpa akses langsung membutuhkan persetujuan Role Manager / Admin.
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-rose-800 bg-rose-100 border border-rose-300 px-3 py-1 rounded-full">
              {pendingDataApprovals.length} Pending Approval
            </span>
          </div>

          <div className="p-6">
            {approvalRequests.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                <h5 className="text-base font-bold text-slate-800">Belum Ada Pengajuan Edit / Hapus</h5>
                <p className="text-xs text-slate-500 mt-1">
                  Semua transaksi aman dan belum ada permohonan perubahan yang tertunda.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {approvalRequests.map((req, idx) => (
                  <div
                    key={idx}
                    className={`p-5 border rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                      req.status === 'PENDING'
                        ? 'border-rose-200 bg-rose-50/20'
                        : req.status === 'APPROVED'
                        ? 'border-emerald-200 bg-emerald-50/20'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-bold text-slate-500 px-2 py-0.5 bg-slate-100 rounded border">
                          {req.id}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${
                            req.actionType === 'DELETE'
                              ? 'bg-rose-100 text-rose-700 border border-rose-300'
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}
                        >
                          AKSI: {req.actionType === 'DELETE' ? 'HAPUS DATA' : 'EDIT DATA'}
                        </span>
                        <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
                          Modul: {req.targetType}
                        </span>
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            req.status === 'PENDING'
                              ? 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse'
                              : req.status === 'APPROVED'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-rose-100 text-rose-800 border border-rose-300'
                          }`}
                        >
                          Status: {req.status}
                        </span>
                      </div>

                      <h5 className="font-extrabold text-slate-800 text-base pt-1">
                        {req.targetTitle} <span className="font-mono text-slate-400 font-normal">({req.targetId})</span>
                      </h5>

                      <p className="text-xs text-slate-600">
                        Diajukan oleh: <strong className="text-slate-800">{req.requestedBy}</strong> pada{' '}
                        <span className="font-mono text-slate-500">{req.requestedAt}</span>
                      </p>

                      {req.notes && (
                        <p className="text-xs text-slate-500 italic bg-white p-2 rounded-lg border border-slate-200">
                          Catatan: "{req.notes}"
                        </p>
                      )}

                      {req.approvedBy && (
                        <p className="text-[11px] font-semibold text-slate-500 pt-1">
                          Diproses oleh: <span className="text-slate-800 font-bold">{req.approvedBy}</span> pada {req.approvedAt}
                        </p>
                      )}
                    </div>

                    {req.status === 'PENDING' && (
                      <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
                        <button
                          onClick={() => handleProcessDataApproval(req.id, 'APPROVE')}
                          className="flex-1 md:flex-initial bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-xl text-xs transition shadow-sm flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Setujui (Approve)</span>
                        </button>
                        <button
                          onClick={() => handleProcessDataApproval(req.id, 'REJECT')}
                          className="flex-1 md:flex-initial bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-4 rounded-xl text-xs transition shadow-sm flex items-center justify-center gap-1.5"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Tolak (Reject)</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- TAB 4: MASTER ROLE (`db_role`) --- */}
      {activeTab === 'roles' && mode === 'list' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex justify-between items-center">
            <div>
              <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                Master Role & Hak Akses Sistem (`db_role`)
              </h4>
              <p className="text-sm text-slate-500">
                Atur pengelompokan tingkat jabatan dan privilege modul sistem.
              </p>
            </div>
            <button
              onClick={handleOpenAddRole}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm text-sm flex items-center gap-2 transition"
            >
              <Plus className="w-4 h-4" />
              <span>+ Tambah Role Baru</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-semibold border-b">
                  <th className="py-3.5 px-6">ID Role</th>
                  <th className="py-3.5 px-6">Nama Role / Jabatan</th>
                  <th className="py-3.5 px-6">Deskripsi Tipe Akses</th>
                  <th className="py-3.5 px-6">Modul Diberikan</th>
                  <th className="py-3.5 px-6 text-center w-36">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {roles.map((r, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition">
                    <td className="py-3.5 px-6 font-mono font-bold text-indigo-800 text-xs">
                      {r.id}
                    </td>
                    <td className="py-3.5 px-6 font-bold text-slate-800">{r.roleName}</td>
                    <td className="py-3.5 px-6 text-slate-600">{r.description}</td>
                    <td className="py-3.5 px-6 font-mono text-xs">
                      {r.permissions.map((p, i) => (
                        <span
                          key={i}
                          className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded text-[11px] font-bold mr-1 inline-block"
                        >
                          {p}
                        </span>
                      ))}
                    </td>
                    <td className="py-3.5 px-6 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleOpenEditRole(r)}
                          className="bg-amber-100 hover:bg-amber-200 text-amber-800 px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          onClick={() =>
                            setDeleteModal({
                              isOpen: true,
                              type: 'role',
                              id: r.id,
                              label: r.roleName
                            })
                          }
                          className="bg-rose-100 hover:bg-rose-200 text-rose-800 px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- FORM MODAL / PANEL USER --- */}
      {mode === 'userForm' && (
        <div className="max-w-2xl bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 mx-auto">
          <div className="mb-6 border-b border-slate-200 pb-4 flex items-center justify-between">
            <h4 className="text-xl font-bold text-slate-800">
              {isEditUser ? `Edit Data User (${username})` : 'Tambah User Pengguna Baru'}
            </h4>
            <button
              onClick={() => setMode('list')}
              className="text-slate-500 hover:text-slate-700 text-sm font-semibold flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Batal
            </button>
          </div>

          <form onSubmit={handleSubmitUser} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                  <UserIcon className="w-4 h-4 text-slate-400" /> Username <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  placeholder="Username login"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                  <Lock className="w-4 h-4 text-slate-400" /> Password <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="Password user"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Nama Lengkap User <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                placeholder="Nama lengkap"
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                <Mail className="w-4 h-4 text-slate-400" /> Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Pilih Role Jabatan <span className="text-rose-500">*</span>
                </label>
                <select
                  value={roleId}
                  onChange={e => setRoleId(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                >
                  {roles.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.roleName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Status Approval <span className="text-rose-500">*</span>
                </label>
                <select
                  value={userStatus}
                  onChange={e => setUserStatus(e.target.value as any)}
                  required
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold bg-white"
                >
                  <option value="APPROVED">APPROVED (Disetujui Admin)</option>
                  <option value="PENDING">PENDING (Menunggu Approval)</option>
                  <option value="REJECTED">REJECTED (Ditolak)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl transition shadow-sm text-sm"
              >
                Simpan User Data
              </button>
            </div>
          </form>
        </div>
      )}

      {/* --- FORM MODAL / PANEL ROLE --- */}
      {mode === 'roleForm' && (
        <div className="max-w-3xl bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 mx-auto space-y-6">
          <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
            <div>
              <h4 className="text-xl font-bold text-slate-800">
                {isEditRole ? `Edit Role & Hak Akses (${roleName})` : 'Tambah Role Baru'}
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Tentukan hak akses menu dan wewenang tindakan (edit/hapus/persetujuan) untuk jabatan ini.
              </p>
            </div>
            <button
              onClick={() => setMode('list')}
              className="text-slate-500 hover:text-slate-700 text-sm font-semibold flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" /> Batal
            </button>
          </div>

          <form onSubmit={handleSubmitRole} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Nama Role / Jabatan <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={roleName}
                onChange={e => setRoleName(e.target.value)}
                required
                placeholder="Contoh: Staff Gudang / Manager Keuangan"
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Deskripsi Tugas & Wewenang
              </label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={2}
                placeholder="Penjelasan wewenang dan cakupan tugas..."
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              />
            </div>

            {/* PERMISSION CHECKBOX MATRIX */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between bg-indigo-50 p-3 rounded-xl border border-indigo-100">
                <span className="text-sm font-bold text-indigo-900">
                  Pengaturan Hak Akses & Modul
                </span>
                <label className="flex items-center gap-2 text-xs font-extrabold text-indigo-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedPermissions.includes('ALL')}
                    onChange={() => togglePermission('ALL')}
                    className="w-4 h-4 text-indigo-600 rounded border-slate-300"
                  />
                  <span>Akses Penuh (Super Admin / ALL)</span>
                </label>
              </div>

              {!selectedPermissions.includes('ALL') && (
                <div className="space-y-5">
                  {/* MENU ACCESS */}
                  <div>
                    <h5 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-2">
                      1. Hak Akses Tampilan Menu
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {MENU_PERMISSIONS.map(m => {
                        const checked = selectedPermissions.includes(m.key);
                        return (
                          <div
                            key={m.key}
                            onClick={() => togglePermission(m.key)}
                            className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition ${
                              checked
                                ? 'bg-indigo-50/70 border-indigo-300 text-indigo-950 font-semibold'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-indigo-600 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span className="text-xs">{m.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* ACTION ACCESS */}
                  <div>
                    <h5 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-2">
                      2. Wewenang Operasional & Persetujuan
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {ACTION_PERMISSIONS.map(a => {
                        const checked = selectedPermissions.includes(a.key);
                        return (
                          <div
                            key={a.key}
                            onClick={() => togglePermission(a.key)}
                            className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition ${
                              checked
                                ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950 font-semibold'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span className="text-xs">{a.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setMode('list')}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-5 rounded-xl transition text-sm"
              >
                Batal
              </button>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-6 rounded-xl transition shadow-sm text-sm"
              >
                Simpan Role & Hak Akses
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CONFIRM MODAL */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title={`Hapus Data ${deleteModal.type === 'user' ? 'User' : 'Role'}`}
        message={`Apakah Anda yakin ingin menghapus '${deleteModal.label}' dari database sistem?`}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteModal({ isOpen: false, type: 'user', id: '', label: '' })}
      />
    </div>
  );
};
