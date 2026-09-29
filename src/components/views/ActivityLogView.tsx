import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Activity, Search, Calendar, User, LayoutGrid } from 'lucide-react';
import { getActivityLogs } from '../../services/store';
import { ActivityLogItem } from '../../types';

export const ActivityLogView: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);
  const [search, setSearch] = useState('');
  const [filterModule, setFilterModule] = useState('ALL');

  useEffect(() => {
    setLogs(getActivityLogs());
    
    const handleUpdate = () => setLogs(getActivityLogs());
    window.addEventListener('store_updated', handleUpdate);
    return () => window.removeEventListener('store_updated', handleUpdate);
  }, []);

  const modules = Array.from(new Set(logs.map(l => l.module))).sort();

  const filtered = logs.filter(log => {
    const matchMod = filterModule === 'ALL' || log.module === filterModule;
    const searchLower = search.toLowerCase();
    const matchSearch = search === '' || 
      log.action.toLowerCase().includes(searchLower) ||
      log.username.toLowerCase().includes(searchLower) ||
      log.details.toLowerCase().includes(searchLower);
    return matchMod && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Log Aktivitas Sistem</h2>
            <p className="text-sm text-slate-500">Jejak audit seluruh aktivitas pengguna di dalam aplikasi.</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari aksi, pengguna, atau detail..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <select
            value={filterModule}
            onChange={(e) => setFilterModule(e.target.value)}
            className="border border-slate-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="ALL">Semua Modul</option>
            {modules.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 rounded-tl-xl"><div className="flex items-center gap-2"><Calendar className="w-4 h-4"/> Waktu</div></th>
                <th className="px-4 py-3"><div className="flex items-center gap-2"><User className="w-4 h-4"/> Pengguna</div></th>
                <th className="px-4 py-3"><div className="flex items-center gap-2"><LayoutGrid className="w-4 h-4"/> Modul</div></th>
                <th className="px-4 py-3">Aksi</th>
                <th className="px-4 py-3 rounded-tr-xl">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(log => (
                <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                    {format(new Date(log.timestamp), 'dd MMM yyyy HH:mm:ss', { locale: id })}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800">{log.username}</div>
                    <div className="text-xs text-slate-500">{log.role}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-lg">
                      {log.module}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-700">
                    {log.action}
                  </td>
                  <td className="px-4 py-3 text-slate-500 truncate max-w-[200px]" title={log.details}>
                    {log.details || '-'}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    Tidak ada log aktivitas yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
