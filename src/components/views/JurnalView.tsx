import React, { useState, useEffect, useMemo } from 'react';
import { JurnalGrouped, AkunItem } from '../../types';
import {
  getJurnalListForUI,
  getListAkun,
  simpanJurnalManual,
  editJurnalManual,
  hapusJurnalManual,
  buatJurnalPembalik,
  hasPermission,
  createApprovalRequest,
  JurnalLineInput
} from '../../services/store';
import {
  Plus,
  ArrowLeft,
  Edit3,
  Trash2,
  BookOpen,
  Calendar,
  Scale,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Filter,
  ListFilter,
  RotateCcw,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Info,
  Sparkles
} from 'lucide-react';
import { ConfirmModal } from '../ConfirmModal';

interface JurnalViewProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  currentUserRole?: string;
  currentUserName?: string;
}

interface FormLineState {
  id: string;
  kodeAkun: string;
  nominal: string;
}

export const JurnalView: React.FC<JurnalViewProps> = ({
  showToast,
  currentUserRole,
  currentUserName
}) => {
  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [jurnalList, setJurnalList] = useState<JurnalGrouped[]>([]);
  const [akuns, setAkuns] = useState<AkunItem[]>([]);

  // Date Range & Search Filters
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Pagination & Display Limit (25, 50, 100, all)
  const [pageSize, setPageSize] = useState<'25' | '50' | '100' | 'all'>('25');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Form states
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [idJurnal, setIdJurnal] = useState<string>('');
  const [tanggal, setTanggal] = useState<string>(new Date().toISOString().slice(0, 10));
  const [keterangan, setKeterangan] = useState<string>('');
  
  // Multi-line debit & credit states
  const [debitLines, setDebitLines] = useState<FormLineState[]>([
    { id: 'd-1', kodeAkun: '', nominal: '' }
  ]);
  const [creditLines, setCreditLines] = useState<FormLineState[]>([
    { id: 'c-1', kodeAkun: '', nominal: '' }
  ]);

  // Unbalance auto-balancing detection in edit mode
  const [isOriginalUnbalanced, setIsOriginalUnbalanced] = useState<boolean>(false);
  const [unbalancedDiff, setUnbalancedDiff] = useState<number>(0);

  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Reversal (Storno) Modal State for Audit Trail
  const [reversalModal, setReversalModal] = useState<{
    isOpen: boolean;
    item: JurnalGrouped | null;
    alasan: string;
    tanggal: string;
  }>({
    isOpen: false,
    item: null,
    alasan: '',
    tanggal: new Date().toISOString().slice(0, 10)
  });

  const loadData = () => {
    const list = getJurnalListForUI();
    setJurnalList(list);
    const aList = getListAkun();
    setAkuns(aList);
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('store_updated', handleUpdate);
    return () => window.removeEventListener('store_updated', handleUpdate);
  }, []);

  // Filtered List based on Date Range & Search Query
  const filteredJurnals = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return jurnalList.filter(item => {
      // Date range filter
      if (item.tanggal) {
        const itemTime = new Date(item.tanggal + 'T00:00:00').getTime();
        if (startDate) {
          const startTime = new Date(startDate + 'T00:00:00').getTime();
          if (itemTime < startTime) return false;
        }
        if (endDate) {
          const endTime = new Date(endDate + 'T23:59:59').getTime();
          if (itemTime > endTime) return false;
        }
      }

      // Search keyword filter
      if (q) {
        const matchId = (item.idJurnal || '').toLowerCase().includes(q);
        const matchKeterangan = (item.keterangan || '').toLowerCase().includes(q);
        const matchTanggal = (item.tanggal || '').toLowerCase().includes(q);
        const matchDebit = item.debitEntries?.some(
          d => d.kode.toLowerCase().includes(q) || d.nama.toLowerCase().includes(q)
        ) || (item.akunDebit?.kode.toLowerCase().includes(q) || item.akunDebit?.nama.toLowerCase().includes(q));
        const matchCredit = item.creditEntries?.some(
          c => c.kode.toLowerCase().includes(q) || c.nama.toLowerCase().includes(q)
        ) || (item.akunKredit?.kode.toLowerCase().includes(q) || item.akunKredit?.nama.toLowerCase().includes(q));

        if (!matchId && !matchKeterangan && !matchTanggal && !matchDebit && !matchCredit) {
          return false;
        }
      }

      return true;
    });
  }, [jurnalList, startDate, endDate, searchQuery]);

  // Reset page when filter criteria change
  useEffect(() => {
    setCurrentPage(1);
  }, [startDate, endDate, searchQuery, pageSize]);

  // Pagination calculations
  const totalItems = filteredJurnals.length;
  const pageSizeNumber = pageSize === 'all' ? (totalItems || 1) : parseInt(pageSize, 10);
  const totalPages = pageSize === 'all' ? 1 : Math.max(1, Math.ceil(totalItems / pageSizeNumber));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = pageSize === 'all' ? 0 : (safeCurrentPage - 1) * pageSizeNumber;
  const endIndex = pageSize === 'all' ? totalItems : Math.min(startIndex + pageSizeNumber, totalItems);
  const paginatedJurnals = useMemo(() => {
    return filteredJurnals.slice(startIndex, endIndex);
  }, [filteredJurnals, startIndex, endIndex]);

  // Total nominal for filtered journals
  const totalNominalFiltered = useMemo(() => {
    return filteredJurnals.reduce((sum, item) => sum + (Number(item.nominal) || 0), 0);
  }, [filteredJurnals]);

  // Calculate live totals & strict double-entry balance
  const activeDebits = debitLines.filter(d => d.kodeAkun && (parseFloat(d.nominal) || 0) > 0);
  const activeCredits = creditLines.filter(c => c.kodeAkun && (parseFloat(c.nominal) || 0) > 0);
  const totalDebit = activeDebits.reduce((sum, line) => sum + (parseFloat(line.nominal) || 0), 0);
  const totalCredit = activeCredits.reduce((sum, line) => sum + (parseFloat(line.nominal) || 0), 0);
  const rawTotalDebit = debitLines.reduce((sum, line) => sum + (parseFloat(line.nominal) || 0), 0);
  const rawTotalCredit = creditLines.reduce((sum, line) => sum + (parseFloat(line.nominal) || 0), 0);
  const selisih = Math.abs(rawTotalDebit - rawTotalCredit);
  const hasInvalidDebitLine = debitLines.length === 0 || (rawTotalDebit <= 0);
  const hasInvalidCreditLine = creditLines.length === 0 || (rawTotalCredit <= 0);
  const isStrictBalanced = totalDebit > 0 && totalCredit > 0 && Math.abs(totalDebit - totalCredit) < 0.001;
  const isBalanced = isStrictBalanced;

  const handleOpenAdd = () => {
    const detailAkuns = akuns.filter(a => a.headerDetail !== 'Header');
    const defaultDebit = detailAkuns.find(a => a.kode === '1101')?.kode || detailAkuns[0]?.kode || '';
    const defaultCredit = detailAkuns.find(a => a.kode === '4101')?.kode || detailAkuns[1]?.kode || '';

    setIsEdit(false);
    setIdJurnal('');
    setTanggal(new Date().toISOString().slice(0, 10));
    setKeterangan('');
    setDebitLines([{ id: 'd-' + Date.now(), kodeAkun: defaultDebit, nominal: '' }]);
    setCreditLines([{ id: 'c-' + Date.now(), kodeAkun: defaultCredit, nominal: '' }]);
    setMode('form');
  };

  const handleAutoBalance = () => {
    const detailAkuns = akuns.filter(a => a.headerDetail !== 'Header');
    const defaultDebit = detailAkuns.find(a => a.kode === '1101')?.kode || detailAkuns[0]?.kode || '1101';
    const defaultCredit = detailAkuns.find(a => a.kode === '4101' || a.kode === '1102')?.kode || detailAkuns[1]?.kode || '1102';

    // 1. Get current positive lines
    let curDebit = debitLines.filter(d => (parseFloat(d.nominal) || 0) > 0 && d.kodeAkun);
    let curCredit = creditLines.filter(c => (parseFloat(c.nominal) || 0) > 0 && c.kodeAkun);

    let curD = curDebit.reduce((s, d) => s + (parseFloat(d.nominal) || 0), 0);
    let curK = curCredit.reduce((s, c) => s + (parseFloat(c.nominal) || 0), 0);

    // If both are 0, check the raw debitLines or creditLines
    if (curD === 0 && curK === 0) {
      curD = debitLines.reduce((s, d) => s + (parseFloat(d.nominal) || 0), 0);
      curK = creditLines.reduce((s, c) => s + (parseFloat(c.nominal) || 0), 0);
    }

    if (curD > 0 && curK === 0) {
      if (curDebit.length === 0) {
        curDebit = [{ id: 'd-' + Date.now(), kodeAkun: defaultDebit, nominal: String(curD) }];
      }
      curCredit = [{ id: 'c-' + Date.now(), kodeAkun: defaultCredit, nominal: String(curD) }];
      setDebitLines(curDebit);
      setCreditLines(curCredit);
      showToast(`Otomatis mengisi Kredit Rp ${curD.toLocaleString('id-ID')} dengan akun ${defaultCredit}. Jurnal sekarang seimbang!`, 'success');
      return;
    }

    if (curK > 0 && curD === 0) {
      if (curCredit.length === 0) {
        curCredit = [{ id: 'c-' + Date.now(), kodeAkun: defaultCredit, nominal: String(curK) }];
      }
      curDebit = [{ id: 'd-' + Date.now(), kodeAkun: defaultDebit, nominal: String(curK) }];
      setDebitLines(curDebit);
      setCreditLines(curCredit);
      showToast(`Otomatis mengisi Debet Rp ${curK.toLocaleString('id-ID')} dengan akun ${defaultDebit}. Jurnal sekarang seimbang!`, 'success');
      return;
    }

    if (curD > curK) {
      const diff = curD - curK;
      const zeroIdx = creditLines.findIndex(c => (parseFloat(c.nominal) || 0) <= 0);
      if (zeroIdx > -1) {
        setCreditLines(prev => prev.map((c, i) => i === zeroIdx ? {
          ...c,
          kodeAkun: c.kodeAkun || defaultCredit,
          nominal: String(diff)
        } : c));
      } else {
        setCreditLines(prev => [
          ...prev.filter(c => (parseFloat(c.nominal) || 0) > 0),
          { id: 'c-' + Date.now(), kodeAkun: defaultCredit, nominal: String(diff) }
        ]);
      }
      showToast(`Otomatis menambahkan Kredit Rp ${diff.toLocaleString('id-ID')} agar seimbang.`, 'success');
      return;
    }

    if (curK > curD) {
      const diff = curK - curD;
      const zeroIdx = debitLines.findIndex(d => (parseFloat(d.nominal) || 0) <= 0);
      if (zeroIdx > -1) {
        setDebitLines(prev => prev.map((d, i) => i === zeroIdx ? {
          ...d,
          kodeAkun: d.kodeAkun || defaultDebit,
          nominal: String(diff)
        } : d));
      } else {
        setDebitLines(prev => [
          ...prev.filter(d => (parseFloat(d.nominal) || 0) > 0),
          { id: 'd-' + Date.now(), kodeAkun: defaultDebit, nominal: String(diff) }
        ]);
      }
      showToast(`Otomatis menambahkan Debet Rp ${diff.toLocaleString('id-ID')} agar seimbang.`, 'success');
      return;
    }

    // Already balanced, just clean empty rows
    setDebitLines(curDebit.length > 0 ? curDebit : [{ id: 'd-1', kodeAkun: defaultDebit, nominal: '' }]);
    setCreditLines(curCredit.length > 0 ? curCredit : [{ id: 'c-1', kodeAkun: defaultCredit, nominal: '' }]);
    showToast('Jurnal sudah seimbang (Debet == Kredit). Baris kosong dibersihkan.', 'info');
  };

  const handleOpenEdit = (item: JurnalGrouped) => {
    if (item.isReversed || item.status === 'REVERSED') {
      showToast(`Jurnal '${item.idJurnal}' sudah berstatus REVERSED dan tidak dapat diedit.`, 'error');
      return;
    }
    if (item.isReversalEntry || item.tipeJurnal === 'JURNAL_PEMBALIK') {
      showToast('Jurnal Pembalik (Storno) dilindungi audit trail dan tidak dapat diedit.', 'error');
      return;
    }

    setIsEdit(true);
    setIdJurnal(item.idJurnal);
    setTanggal(item.tanggal || new Date().toISOString().slice(0, 10));
    setKeterangan(item.keterangan || '');

    const detailAkuns = akuns.filter(a => a.headerDetail !== 'Header');
    const defaultDebit = detailAkuns.find(a => a.kode === '1101')?.kode || detailAkuns[0]?.kode || '1101';
    const defaultCredit = detailAkuns.find(a => a.kode === '4101' || a.kode === '1102')?.kode || detailAkuns[1]?.kode || '1102';

    let dSum = 0;
    let kSum = 0;

    // Populate debit lines
    let dLines: FormLineState[] = [];
    if (item.debitEntries && item.debitEntries.length > 0) {
      dLines = item.debitEntries.map((d, idx) => {
        const val = Number(d.nominal) || 0;
        dSum += val;
        return {
          id: `edit-d-${idx}`,
          kodeAkun: d.kode,
          nominal: String(val)
        };
      });
    } else if (item.akunDebit) {
      const val = Number(item.nominal) || 0;
      dSum += val;
      dLines = [
        {
          id: 'edit-d-1',
          kodeAkun: item.akunDebit.kode,
          nominal: String(val)
        }
      ];
    }

    // Populate credit lines
    let kLines: FormLineState[] = [];
    if (item.creditEntries && item.creditEntries.length > 0) {
      kLines = item.creditEntries.map((c, idx) => {
        const val = Number(c.nominal) || 0;
        kSum += val;
        return {
          id: `edit-c-${idx}`,
          kodeAkun: c.kode,
          nominal: String(val)
        };
      });
    } else if (item.akunKredit) {
      const val = Number(item.nominal) || 0;
      kSum += val;
      kLines = [
        {
          id: 'edit-c-1',
          kodeAkun: item.akunKredit.kode,
          nominal: String(val)
        }
      ];
    }

    // AUTO-RESOLVE "SALDO 0 SEBELAH" ON EDIT OPEN:
    if (dSum > 0 && kSum <= 0) {
      if (kLines.length === 0) {
        kLines = [{ id: 'edit-c-1', kodeAkun: defaultCredit, nominal: String(dSum) }];
      } else {
        kLines[0].nominal = String(dSum);
        if (!kLines[0].kodeAkun) kLines[0].kodeAkun = defaultCredit;
      }
    } else if (kSum > 0 && dSum <= 0) {
      if (dLines.length === 0) {
        dLines = [{ id: 'edit-d-1', kodeAkun: defaultDebit, nominal: String(kSum) }];
      } else {
        dLines[0].nominal = String(kSum);
        if (!dLines[0].kodeAkun) dLines[0].kodeAkun = defaultDebit;
      }
    }

    // Fallbacks if still empty
    if (dLines.length === 0) {
      dLines = [{ id: 'edit-d-1', kodeAkun: defaultDebit, nominal: '' }];
    }
    if (kLines.length === 0) {
      kLines = [{ id: 'edit-c-1', kodeAkun: defaultCredit, nominal: '' }];
    }

    setDebitLines(dLines);
    setCreditLines(kLines);
    setMode('form');
  };

  const handleAddDebitLine = () => {
    const detailAkuns = akuns.filter(a => a.headerDetail !== 'Header');
    setDebitLines(prev => [
      ...prev,
      { id: 'd-' + Date.now(), kodeAkun: detailAkuns[0]?.kode || '', nominal: '' }
    ]);
  };

  const handleRemoveDebitLine = (id: string) => {
    if (debitLines.length <= 1) {
      showToast('Minimal harus ada 1 baris Debit.', 'error');
      return;
    }
    setDebitLines(prev => prev.filter(l => l.id !== id));
  };

  const handleUpdateDebitLine = (id: string, field: 'kodeAkun' | 'nominal', val: string) => {
    setDebitLines(prev =>
      prev.map(l => (l.id === id ? { ...l, [field]: val } : l))
    );
  };

  const handleAddCreditLine = () => {
    const detailAkuns = akuns.filter(a => a.headerDetail !== 'Header');
    setCreditLines(prev => [
      ...prev,
      { id: 'c-' + Date.now(), kodeAkun: detailAkuns[1]?.kode || detailAkuns[0]?.kode || '', nominal: '' }
    ]);
  };

  const handleRemoveCreditLine = (id: string) => {
    if (creditLines.length <= 1) {
      showToast('Minimal harus ada 1 baris Kredit.', 'error');
      return;
    }
    setCreditLines(prev => prev.filter(l => l.id !== id));
  };

  const handleUpdateCreditLine = (id: string, field: 'kodeAkun' | 'nominal', val: string) => {
    setCreditLines(prev =>
      prev.map(l => (l.id === id ? { ...l, [field]: val } : l))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const detailAkuns = akuns.filter(a => a.headerDetail !== 'Header');
    const defaultDebit = detailAkuns.find(a => a.kode === '1101')?.kode || detailAkuns[0]?.kode || '1101';
    const defaultCredit = detailAkuns.find(a => a.kode === '4101' || a.kode === '1102')?.kode || detailAkuns[1]?.kode || '1102';

    // Auto-resolve any empty/0 sides before final check
    let curDebit = debitLines.map(d => ({ ...d, nominalNum: parseFloat(d.nominal) || 0 }));
    let curCredit = creditLines.map(c => ({ ...c, nominalNum: parseFloat(c.nominal) || 0 }));
    let dSum = curDebit.reduce((s, d) => s + d.nominalNum, 0);
    let kSum = curCredit.reduce((s, c) => s + c.nominalNum, 0);

    if (dSum > 0 && kSum <= 0) {
      if (curCredit.length === 0 || !curCredit[0].kodeAkun) {
        curCredit = [{ id: 'c-fix', kodeAkun: defaultCredit, nominal: String(dSum), nominalNum: dSum }];
      } else {
        curCredit[0].nominal = String(dSum);
        curCredit[0].nominalNum = dSum;
      }
      kSum = dSum;
      setCreditLines(curCredit.map(c => ({ id: c.id, kodeAkun: c.kodeAkun, nominal: c.nominal })));
    } else if (kSum > 0 && dSum <= 0) {
      if (curDebit.length === 0 || !curDebit[0].kodeAkun) {
        curDebit = [{ id: 'd-fix', kodeAkun: defaultDebit, nominal: String(kSum), nominalNum: kSum }];
      } else {
        curDebit[0].nominal = String(kSum);
        curDebit[0].nominalNum = kSum;
      }
      dSum = kSum;
      setDebitLines(curDebit.map(d => ({ id: d.id, kodeAkun: d.kodeAkun, nominal: d.nominal })));
    }

    // Filter out zero-nominal lines if positive lines exist
    let filteredDebit = curDebit.filter(d => d.nominalNum > 0 && d.kodeAkun);
    let filteredCredit = curCredit.filter(c => c.nominalNum > 0 && c.kodeAkun);

    if (filteredDebit.length === 0 && dSum > 0) {
      filteredDebit = [{ id: 'd-1', kodeAkun: defaultDebit, nominal: String(dSum), nominalNum: dSum }];
    }
    if (filteredCredit.length === 0 && kSum > 0) {
      filteredCredit = [{ id: 'c-1', kodeAkun: defaultCredit, nominal: String(kSum), nominalNum: kSum }];
    }

    if (dSum > 0 && kSum > 0 && Math.abs(dSum - kSum) >= 0.001) {
      if (dSum > kSum) {
        const diff = dSum - kSum;
        filteredCredit.push({ id: 'c-diff', kodeAkun: defaultCredit, nominal: String(diff), nominalNum: diff });
        kSum += diff;
      } else {
        const diff = kSum - dSum;
        filteredDebit.push({ id: 'd-diff', kodeAkun: defaultDebit, nominal: String(diff), nominalNum: diff });
        dSum += diff;
      }
    }

    const curDiff = Math.abs(dSum - kSum);
    if (curDiff >= 0.001 || dSum <= 0 || kSum <= 0 || filteredDebit.length === 0 || filteredCredit.length === 0) {
      handleAutoBalance();
      showToast(
        `Jurnal telah diseimbangkan otomatis. Silakan tekan Simpan kembali.`,
        'info'
      );
      return;
    }

    setIsLoading(true);

    const formattedDebit: JurnalLineInput[] = filteredDebit.map(d => ({
      kodeAkun: d.kodeAkun,
      nominal: d.nominalNum
    }));

    const formattedCredit: JurnalLineInput[] = filteredCredit.map(c => ({
      kodeAkun: c.kodeAkun,
      nominal: c.nominalNum
    }));

    let res;
    if (isEdit) {
      const canDirectEdit = hasPermission(currentUserRole, 'action_edit_direct');
      const payloadData = {
        idJurnal,
        tanggal,
        keterangan,
        debitLines: formattedDebit,
        creditLines: formattedCredit,
        isBalancingAction: true
      };

      if (!canDirectEdit) {
        const reqRes = createApprovalRequest({
          targetType: 'JURNAL',
          actionType: 'EDIT',
          targetId: idJurnal,
          targetTitle: `Koreksi Jurnal Transaksi ${idJurnal}`,
          requestedBy: currentUserName || currentUserRole || 'Staff',
          payload: payloadData,
          notes: `Koreksi & seimbangkan voucher ${idJurnal} (Total: Rp ${dSum.toLocaleString('id-ID')})`
        });
        setIsLoading(false);
        showToast(reqRes.message, 'info');
        setKeterangan('');
        setIdJurnal('');
        setMode('list');
        return;
      }

      res = editJurnalManual(payloadData);
    } else {
      res = simpanJurnalManual({
        tanggal,
        keterangan,
        debitLines: formattedDebit,
        creditLines: formattedCredit
      });
    }

    setIsLoading(false);
    if (res.status === 'success') {
      showToast(res.message, 'success');
      setKeterangan('');
      setIdJurnal('');
      loadData();
      setMode('list');
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleOpenReversalModal = (item: JurnalGrouped) => {
    if (item.isReversed || item.status === 'REVERSED') {
      showToast(`Jurnal '${item.idJurnal}' sudah pernah dibalik (Reversed).`, 'error');
      return;
    }
    if (item.isReversalEntry || item.tipeJurnal === 'JURNAL_PEMBALIK') {
      showToast('Jurnal Pembalik (Storno) tidak dapat dibalik lagi.', 'error');
      return;
    }

    setReversalModal({
      isOpen: true,
      item,
      alasan: '',
      tanggal: new Date().toISOString().slice(0, 10)
    });
  };

  const handleConfirmReversal = () => {
    if (!reversalModal.item) return;
    const target = reversalModal.item;
    const reason = reversalModal.alasan.trim();
    if (!reason) {
      showToast('Alasan pembalikan jurnal wajib diisi untuk catatan audit trail.', 'error');
      return;
    }

    const canDirectDelete = hasPermission(currentUserRole, 'action_delete_direct');
    if (!canDirectDelete) {
      const reqRes = createApprovalRequest({
        targetType: 'JURNAL',
        actionType: 'DELETE',
        targetId: target.idJurnal,
        targetTitle: `Pembalikan Jurnal Transaksi ${target.idJurnal}`,
        requestedBy: currentUserName || currentUserRole || 'Staff',
        payload: {
          alasan: reason,
          tanggal: reversalModal.tanggal
        }
      });
      setReversalModal({ isOpen: false, item: null, alasan: '', tanggal: '' });
      showToast(reqRes.message, 'info');
      return;
    }

    setIsLoading(true);
    const res = buatJurnalPembalik({
      idJurnal: target.idJurnal,
      alasan: reason,
      tanggal: reversalModal.tanggal,
      requestedBy: currentUserName || currentUserRole || 'Staff'
    });
    setIsLoading(false);

    setReversalModal({ isOpen: false, item: null, alasan: '', tanggal: '' });
    if (res.status === 'success') {
      showToast(res.message, 'success');
      loadData();
    } else {
      showToast(res.message, 'error');
    }
  };

  const detailAkuns = akuns.filter(a => a.headerDetail !== 'Header');

  return (
    <div className="space-y-6 animate-fade-in">
      {mode === 'list' ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Header & Add Button */}
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                Daftar Jurnal Umum & Manual
              </h4>
              <p className="text-sm text-slate-500">
                Riwayat transaksi jurnal double-entry & compound entry (multi-debit / multi-kredit) yang diposting ke Buku Besar.
              </p>
            </div>
            <button
              onClick={handleOpenAdd}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-sm text-sm flex items-center gap-2 transition"
            >
              <Plus className="w-4 h-4" />
              <span>+ Tambah Jurnal (Multi Akun)</span>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="p-4 bg-slate-50 border-b border-slate-200 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              {/* Search Bar */}
              <div className="md:col-span-4">
                <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                  <Search className="w-3.5 h-3.5 text-slate-400" />
                  Cari Jurnal (ID, Keterangan, Akun)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Ketik kata kunci pencarian..."
                    className="w-full border-slate-300 rounded-xl pl-9 pr-8 py-1.5 border text-sm bg-white shadow-xs outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Date Filters */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Dari Tanggal
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full border-slate-300 rounded-xl px-3 py-1.5 border text-sm bg-white shadow-xs outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Sampai Tanggal
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="w-full border-slate-300 rounded-xl px-3 py-1.5 border text-sm bg-white shadow-xs outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Page Size Filter (all, 25, 50, 100) */}
              <div className="md:col-span-4 flex flex-col justify-end">
                <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                  <ListFilter className="w-3.5 h-3.5 text-slate-400" />
                  Tampilkan Baris
                </label>
                <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-300 shadow-xs">
                  {(['25', '50', '100', 'all'] as const).map(size => {
                    const label = size === 'all' ? 'Semua (All)' : `${size}`;
                    const isActive = pageSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setPageSize(size);
                          setCurrentPage(1);
                        }}
                        className={`flex-1 py-1 px-2 text-xs font-bold rounded-lg transition text-center whitespace-nowrap ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sub-bar: Reset & Info counter */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/60 text-xs">
              <div className="flex items-center gap-3">
                <span className="text-slate-600 font-medium">
                  Menampilkan <b>{totalItems > 0 ? startIndex + 1 : 0}</b> - <b>{endIndex}</b> dari <b>{totalItems}</b> jurnal
                  {totalItems !== jurnalList.length && (
                    <span className="text-slate-400 ml-1">(disaring dari total {jurnalList.length})</span>
                  )}
                </span>
                <span className="text-slate-300">|</span>
                <span className="text-slate-600">
                  Total Nilai: <b className="text-slate-900 font-mono">Rp {totalNominalFiltered.toLocaleString('id-ID')}</b>
                </span>
              </div>

              {(startDate || endDate || searchQuery || pageSize !== '25') && (
                <button
                  onClick={() => {
                    setStartDate('');
                    setEndDate('');
                    setSearchQuery('');
                    setPageSize('25');
                    setCurrentPage(1);
                  }}
                  className="text-xs text-rose-600 hover:text-rose-700 font-semibold hover:underline flex items-center gap-1"
                >
                  Reset Semua Filter
                </button>
              )}
            </div>
          </div>

          {/* Jurnal Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-semibold border-b">
                  <th className="py-3 px-4 w-12 text-center text-xs">No</th>
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">ID Jurnal</th>
                  <th className="py-3 px-4">Keterangan</th>
                  <th className="py-3 px-4">Akun Posisi Debit (D)</th>
                  <th className="py-3 px-4">Akun Posisi Kredit (K)</th>
                  <th className="py-3 px-4 text-right">Total Nominal</th>
                  <th className="py-3 px-4 text-center w-36">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {paginatedJurnals.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-slate-400">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <BookOpen className="w-8 h-8 text-slate-300" />
                        <p className="font-medium text-slate-500">Tidak ada data jurnal yang sesuai dengan kriteria filter.</p>
                        {(startDate || endDate || searchQuery) && (
                          <p className="text-xs text-slate-400">Coba ubah kata kunci pencarian atau rentang tanggal.</p>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedJurnals.map((item, rowIdx) => {
                    const debits = item.debitEntries && item.debitEntries.length > 0
                      ? item.debitEntries
                      : item.akunDebit ? [{ kode: item.akunDebit.kode, nama: item.akunDebit.nama, nominal: item.nominal }] : [];

                    const credits = item.creditEntries && item.creditEntries.length > 0
                      ? item.creditEntries
                      : item.akunKredit ? [{ kode: item.akunKredit.kode, nama: item.akunKredit.nama, nominal: item.nominal }] : [];

                    const rowNumber = startIndex + rowIdx + 1;

                    const isReversed = item.isReversed || item.status === 'REVERSED';
                    const isReversalEntry = item.isReversalEntry || item.tipeJurnal === 'JURNAL_PEMBALIK';

                    return (
                      <tr key={item.idJurnal} className={`transition align-top ${isReversed ? 'bg-slate-50/80 text-slate-500' : isReversalEntry ? 'bg-purple-50/30 hover:bg-purple-50/50' : 'hover:bg-slate-50'}`}>
                        <td className="py-3 px-4 text-center text-xs text-slate-400 font-mono">
                          {rowNumber}
                        </td>
                        <td className="py-3 px-4 text-slate-500 whitespace-nowrap">{item.tanggal || '-'}</td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1 items-start">
                            <span className={`font-mono text-xs font-bold ${isReversed ? 'line-through text-slate-400' : 'text-blue-600'}`}>
                              {item.idJurnal}
                            </span>
                            {isReversed && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                                <RotateCcw className="w-3 h-3 text-rose-600" /> DIBALIK (REVERSED)
                              </span>
                            )}
                            {isReversalEntry && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-300">
                                <ShieldCheck className="w-3 h-3 text-purple-600" /> JURNAL PEMBALIK
                              </span>
                            )}
                            {!isReversed && !isReversalEntry && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                POSTED
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-800 min-w-[180px]">
                          <div>{item.keterangan || '-'}</div>
                          {isReversed && (
                            <div className="mt-1 text-[11px] text-rose-700 bg-rose-50/90 p-2 rounded-lg border border-rose-200 space-y-0.5">
                              <div className="font-bold flex items-center gap-1 text-rose-800">
                                <Info className="w-3.5 h-3.5" /> Dibalik oleh Jurnal Pembalik:
                              </div>
                              <p className="font-mono text-[10px] text-rose-900">Ref: {item.reversalId || '-'}</p>
                              {item.reversalReason && (
                                <p className="italic text-[11px] text-rose-800">Alasan: "{item.reversalReason}"</p>
                              )}
                            </div>
                          )}
                          {isReversalEntry && (
                            <div className="mt-1 text-[11px] text-purple-800 bg-purple-50/90 p-2 rounded-lg border border-purple-200 space-y-0.5">
                              <div className="font-bold flex items-center gap-1 text-purple-900">
                                <ShieldCheck className="w-3.5 h-3.5" /> Menetralkan Jurnal Asal:
                              </div>
                              <p className="font-mono text-[10px] text-purple-900">{item.reversalOf || item.referensi}</p>
                            </div>
                          )}
                        </td>
                        
                        {/* Debit Accounts Column */}
                        <td className="py-3 px-4 text-slate-700 min-w-[200px]">
                          <div className="space-y-1.5">
                            {debits.map((d, idx) => (
                              <div key={idx} className={`flex justify-between items-center text-xs px-2 py-1 rounded border ${isReversed ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-emerald-50 text-emerald-900 border-emerald-200'}`}>
                                <span className="font-semibold">{d.kode} - {d.nama}</span>
                                <span className={`font-mono font-bold ml-2 ${isReversed ? 'line-through text-slate-400' : 'text-emerald-700'}`}>
                                  Rp {Number(d.nominal || 0).toLocaleString('id-ID')}
                                </span>
                              </div>
                            ))}
                          </div>
                        </td>

                        {/* Credit Accounts Column */}
                        <td className="py-3 px-4 text-slate-700 min-w-[200px]">
                          <div className="space-y-1.5">
                            {credits.map((c, idx) => (
                              <div key={idx} className={`flex justify-between items-center text-xs px-2 py-1 rounded border ${isReversed ? 'bg-slate-100 border-slate-200 text-slate-500' : 'bg-rose-50 text-rose-900 border-rose-200'}`}>
                                <span className="font-semibold">{c.kode} - {c.nama}</span>
                                <span className={`font-mono font-bold ml-2 ${isReversed ? 'line-through text-slate-400' : 'text-rose-700'}`}>
                                  Rp {Number(c.nominal || 0).toLocaleString('id-ID')}
                                </span>
                              </div>
                            ))}
                          </div>
                        </td>

                        <td className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                          <span className={isReversed ? 'line-through text-slate-400' : ''}>
                            Rp {Number(item.nominal || 0).toLocaleString('id-ID')}
                          </span>
                        </td>
                        
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          {isReversed ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-semibold bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200" title="Jurnal sudah dinetralkan dengan jurnal pembalik">
                              <Lock className="w-3 h-3 text-slate-400" /> Dibalik
                            </span>
                          ) : isReversalEntry ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-purple-700 font-semibold bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200" title="Jurnal pembalik dilindungi audit trail">
                              <ShieldCheck className="w-3 h-3 text-purple-500" /> Storno Aktif
                            </span>
                          ) : (
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => handleOpenEdit(item)}
                                className="bg-amber-100 hover:bg-amber-200 text-amber-700 px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1"
                                title="Koreksi Jurnal (Otomatis Balikkan Transaksi Lama & Buat Revisi Baru)"
                              >
                                <Edit3 className="w-3.5 h-3.5" /> Koreksi
                              </button>
                              <button
                                onClick={() => handleOpenReversalModal(item)}
                                className="bg-rose-100 hover:bg-rose-200 text-rose-700 px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1"
                                title="Terbitkan Jurnal Pembalik (Storno / Reversal Entry)"
                              >
                                <RotateCcw className="w-3.5 h-3.5" /> Pembalik
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span>
                Halaman <b>{safeCurrentPage}</b> dari <b>{totalPages}</b>
              </span>
              <span className="text-slate-300">|</span>
              <div className="flex items-center gap-1.5">
                <span>Baris:</span>
                <select
                  value={pageSize}
                  onChange={e => {
                    setPageSize(e.target.value as '25' | '50' | '100' | 'all');
                    setCurrentPage(1);
                  }}
                  className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="25">25 baris</option>
                  <option value="50">50 baris</option>
                  <option value="100">100 baris</option>
                  <option value="all">Semua (All)</option>
                </select>
              </div>
            </div>

            {/* Pagination Controls */}
            {pageSize !== 'all' && totalPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage(1)}
                  disabled={safeCurrentPage === 1}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  title="Halaman Pertama"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={safeCurrentPage === 1}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  title="Halaman Sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {/* Page Number Buttons */}
                <div className="flex items-center gap-1 px-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(p => {
                      // Always show first, last, current, and neighbours
                      return (
                        p === 1 ||
                        p === totalPages ||
                        Math.abs(p - safeCurrentPage) <= 1
                      );
                    })
                    .reduce<(number | string)[]>((acc, p, idx, arr) => {
                      if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
                        acc.push('...');
                      }
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((item, idx) => {
                      if (item === '...') {
                        return (
                          <span key={`ellipsis-${idx}`} className="px-1 text-xs text-slate-400">
                            ...
                          </span>
                        );
                      }
                      const p = item as number;
                      const isCurrent = p === safeCurrentPage;
                      return (
                        <button
                          key={p}
                          onClick={() => setCurrentPage(p)}
                          className={`min-w-8 h-8 px-2 text-xs font-bold rounded-lg transition ${
                            isCurrent
                              ? 'bg-blue-600 text-white shadow-xs'
                              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}
                </div>

                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={safeCurrentPage === totalPages}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  title="Halaman Berikutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={safeCurrentPage === totalPages}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  title="Halaman Terakhir"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Form View */
        <div className="max-w-4xl bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
          <div className="mb-6 border-b border-slate-200 pb-4 flex items-center justify-between">
            <div>
              <h4 className="text-xl font-bold text-slate-800">
                {isEdit ? 'Edit Jurnal (Multi Akun)' : 'Input Jurnal Manual (Multi Akun)'}
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Anda dapat menambahkan lebih dari satu akun pada sisi Debet maupun sisi Kredit (Jurnal Majemuk).
              </p>
              {isEdit && <p className="text-xs text-blue-600 font-mono mt-0.5">ID Jurnal: {idJurnal}</p>}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAutoBalance}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 px-3 py-2 rounded-xl shadow-sm transition"
                title="Seimbangkan otomatis sisi Debet dan Kredit"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
                <span>Seimbangkan Otomatis</span>
              </button>
              <button
                onClick={() => setMode('list')}
                className="text-slate-500 hover:text-slate-700 text-xs sm:text-sm font-semibold flex items-center gap-1 bg-slate-100 px-3 py-2 rounded-xl hover:bg-slate-200 transition"
              >
                <ArrowLeft className="w-4 h-4" /> Batal / Kembali
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Header info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Tanggal Transaksi <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={tanggal}
                  onChange={e => setTanggal(e.target.value)}
                  required
                  className="w-full border-slate-300 rounded-xl px-3 py-2 border focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Keterangan / Uraian Transaksi <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={keterangan}
                  onChange={e => setKeterangan(e.target.value)}
                  required
                  placeholder="Misal: Pembayaran listrik bengkel konveksi & sewa gedung..."
                  className="w-full border-slate-300 rounded-xl px-3 py-2 border focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                />
              </div>
            </div>

            {/* Double Entry Accounts Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* SISI DEBET */}
              <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h5 className="text-sm font-bold text-emerald-900 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                      Posisi Debet (D)
                    </h5>
                    <button
                      type="button"
                      onClick={handleAddDebitLine}
                      className="text-xs font-bold text-emerald-700 bg-emerald-100 hover:bg-emerald-200 px-2.5 py-1 rounded-lg transition flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Tambah Akun Debet
                    </button>
                  </div>

                  <div className="space-y-3">
                    {debitLines.map((line, idx) => (
                      <div key={line.id} className="p-3 bg-white rounded-xl border border-emerald-100 shadow-xs space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                          <span>Akun Debet #{idx + 1}</span>
                          {debitLines.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveDebitLine(line.id)}
                              className="text-rose-500 hover:text-rose-700 text-xs flex items-center gap-0.5"
                            >
                              <Trash2 className="w-3 h-3" /> Hapus
                            </button>
                          )}
                        </div>
                        <select
                          value={line.kodeAkun}
                          onChange={e => handleUpdateDebitLine(line.id, 'kodeAkun', e.target.value)}
                          required
                          className="w-full border-slate-200 rounded-lg px-2.5 py-1.5 border text-xs bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                        >
                          <option value="">-- Pilih Akun Debet --</option>
                          {detailAkuns.map(a => (
                            <option key={a.kode} value={a.kode}>
                              {a.kode} - {a.nama} ({a.kategori})
                            </option>
                          ))}
                        </select>
                        <div>
                          <input
                            type="number"
                            min="1"
                            step="any"
                            value={line.nominal}
                            onChange={e => handleUpdateDebitLine(line.id, 'nominal', e.target.value)}
                            required
                            placeholder="Nominal Debet (Rp)"
                            className="w-full border-slate-200 rounded-lg px-2.5 py-1.5 border text-xs font-bold text-emerald-800 focus:ring-2 focus:ring-emerald-500 outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-emerald-200 flex justify-between items-center text-sm">
                  <span className="font-bold text-emerald-950">Total Debet:</span>
                  <span className="font-mono font-black text-emerald-700 text-base">
                    Rp {totalDebit.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* SISI KREDIT */}
              <div className="bg-rose-50/50 border border-rose-200 rounded-2xl p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h5 className="text-sm font-bold text-rose-900 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                      Posisi Kredit (K)
                    </h5>
                    <button
                      type="button"
                      onClick={handleAddCreditLine}
                      className="text-xs font-bold text-rose-700 bg-rose-100 hover:bg-rose-200 px-2.5 py-1 rounded-lg transition flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Tambah Akun Kredit
                    </button>
                  </div>

                  <div className="space-y-3">
                    {creditLines.map((line, idx) => (
                      <div key={line.id} className="p-3 bg-white rounded-xl border border-rose-100 shadow-xs space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                          <span>Akun Kredit #{idx + 1}</span>
                          {creditLines.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveCreditLine(line.id)}
                              className="text-rose-500 hover:text-rose-700 text-xs flex items-center gap-0.5"
                            >
                              <Trash2 className="w-3 h-3" /> Hapus
                            </button>
                          )}
                        </div>
                        <select
                          value={line.kodeAkun}
                          onChange={e => handleUpdateCreditLine(line.id, 'kodeAkun', e.target.value)}
                          required
                          className="w-full border-slate-200 rounded-lg px-2.5 py-1.5 border text-xs bg-slate-50 focus:bg-white focus:ring-2 focus:ring-rose-500 outline-none"
                        >
                          <option value="">-- Pilih Akun Kredit --</option>
                          {detailAkuns.map(a => (
                            <option key={a.kode} value={a.kode}>
                              {a.kode} - {a.nama} ({a.kategori})
                            </option>
                          ))}
                        </select>
                        <div>
                          <input
                            type="number"
                            min="1"
                            step="any"
                            value={line.nominal}
                            onChange={e => handleUpdateCreditLine(line.id, 'nominal', e.target.value)}
                            required
                            placeholder="Nominal Kredit (Rp)"
                            className="w-full border-slate-200 rounded-lg px-2.5 py-1.5 border text-xs font-bold text-rose-800 focus:ring-2 focus:ring-rose-500 outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-rose-200 flex justify-between items-center text-sm">
                  <span className="font-bold text-rose-950">Total Kredit:</span>
                  <span className="font-mono font-black text-rose-700 text-base">
                    Rp {totalCredit.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>

            {/* Strict Double-Entry Balance Status Banner */}
            <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 ${
              isStrictBalanced
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900 shadow-xs'
                : 'bg-rose-50 border-rose-300 text-rose-900 shadow-xs'
            }`}>
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
                {isStrictBalanced ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold">Strict Double-Entry VALID (SEIMBANG):</span>
                      <p className="text-xs text-emerald-700 font-mono mt-0.5">
                        Total Debet: Rp {totalDebit.toLocaleString('id-ID')} == Total Kredit: Rp {totalCredit.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                    <div>
                      <span className="font-bold text-rose-900">Tombol Simpan Terkunci (Belum Seimbang / Data Belum Lengkap):</span>
                      <p className="text-xs text-rose-700 font-medium mt-0.5">
                        {hasInvalidDebitLine || hasInvalidCreditLine
                          ? 'Pastikan seluruh baris akun dipilih dan nominal bernilai lebih dari 0.'
                          : `Terdapat selisih Rp ${selisih.toLocaleString('id-ID')} (Debet: Rp ${totalDebit.toLocaleString('id-ID')} vs Kredit: Rp ${totalCredit.toLocaleString('id-ID')})`}
                      </p>
                    </div>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!isStrictBalanced && (
                  <button
                    type="button"
                    onClick={handleAutoBalance}
                    className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 shadow-sm transition animate-pulse cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-rose-200" />
                    <span>Seimbangkan Otomatis</span>
                  </button>
                )}
                <span className={`text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-md border ${
                  isStrictBalanced
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse'
                }`}>
                  {isStrictBalanced ? 'SIAP POSTING' : 'TERKUNCI'}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <button
                type="submit"
                disabled={isLoading || !isStrictBalanced}
                title={!isStrictBalanced ? 'Tombol dikunci: Total Debet harus sama persis dengan Total Kredit' : 'Simpan & Posting Jurnal'}
                className={`w-full font-bold py-3.5 px-8 rounded-xl shadow-md transition text-sm flex items-center justify-center gap-2 ${
                  isStrictBalanced
                    ? 'bg-slate-900 hover:bg-slate-800 text-white cursor-pointer'
                    : 'bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed'
                }`}
              >
                {isLoading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : isStrictBalanced ? (
                  <Scale className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Lock className="w-4 h-4 text-slate-400" />
                )}
                <span>
                  {!isStrictBalanced
                    ? 'Tombol Terkunci (Debit ≠ Kredit)'
                    : isEdit
                    ? 'Update & Koreksi Jurnal (Buat Pembalik)'
                    : 'Simpan & Posting Jurnal Manual'}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Audit Trail Reversal (Storno) Modal */}
      {reversalModal.isOpen && reversalModal.item && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 space-y-5 animate-scale-in">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="p-2.5 bg-rose-100 text-rose-700 rounded-xl">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Penerbitan Jurnal Pembalik (Storno)
                </h3>
                <p className="text-xs text-slate-500">
                  Audit Trail & Immutability Standard
                </p>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-amber-950">
                <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Prinsip Immutability (Tidak Ada Penghapusan Fisik)</span>
              </div>
              <p className="text-amber-800 leading-relaxed">
                Di level akuntansi ketat, transaksi yang sudah terjadi tidak boleh dihapus begitu saja.
                Sistem akan membuat <strong>Jurnal Pembalik (Reversal Entry)</strong> secara otomatis yang menihilkan saldo akun debit dan kredit sebelumnya, sehingga jejak riwayat keuangan tetap utuh dan transparan.
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">ID Jurnal Target:</span>
                <span className="font-mono font-bold text-blue-600">{reversalModal.item.idJurnal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Tanggal Transaksi:</span>
                <span className="text-slate-700 font-semibold">{reversalModal.item.tanggal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Total Nominal:</span>
                <span className="font-mono font-bold text-slate-900">
                  Rp {Number(reversalModal.item.nominal || 0).toLocaleString('id-ID')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Keterangan:</span>
                <span className="text-slate-700 text-right max-w-[250px] truncate">{reversalModal.item.keterangan || '-'}</span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tanggal Jurnal Pembalik <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={reversalModal.tanggal}
                  onChange={e => setReversalModal(prev => ({ ...prev, tanggal: e.target.value }))}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-rose-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Alasan Pembalikan / Pembatalan Transaksi <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={reversalModal.alasan}
                  onChange={e => setReversalModal(prev => ({ ...prev, alasan: e.target.value }))}
                  placeholder="Contoh: Salah pemilihan kode akun beban, pembatalan nota transaksi..."
                  className="w-full border border-slate-300 rounded-xl p-3 text-xs focus:ring-2 focus:ring-rose-500 outline-none font-medium"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end items-center gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setReversalModal({ isOpen: false, item: null, alasan: '', tanggal: '' })}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isLoading || !reversalModal.alasan.trim()}
                onClick={handleConfirmReversal}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                {isLoading ? (
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <RotateCcw className="w-3.5 h-3.5" />
                )}
                <span>Terbitkan Jurnal Pembalik</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
