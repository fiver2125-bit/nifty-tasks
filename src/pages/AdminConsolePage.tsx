import React, { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Download, ExternalLink, ShieldCheck, XCircle } from 'lucide-react';
import { PaymentMethodIcon } from '../components/PaymentMethodIcon';
import { useApp } from '../context/AppContext';
import {
  getDefaultPaymentMethodConfigs,
  getMethodDisplayName,
  PAYMENT_METHOD_CATALOG,
} from '../lib/paymentMethods';
import { formatDateTime, formatLkr, formatUserError, isSafeHttpUrl } from '../lib/utils';
import {
  adminFetchAllData,
  adminManualWalletAdjustment,
  adminProcessWithdrawal,
  adminSavePlatformSettings,
  adminSetTaskStatus,
  adminSetUserStatus,
  adminUpdateReport,
  adminUpdateSupportMessage,
  approveSubmissionAtomic,
  DEFAULT_PLATFORM_SETTINGS,
  rejectSubmission,
} from '../services/firestoreService';
import {
  ALLOWED_CATEGORIES,
  CANONICAL_PAYOUT_METHODS,
  CanonicalPayoutMethod,
  FIELD_LIMITS,
  LedgerEntryItem,
  PaymentAuditLogItem,
  PaymentMethodConfigMap,
  ReportItem,
  SubmissionItem,
  SubmissionStatus,
  SupportMessageItem,
  TaskCategory,
  TaskItem,
  UserProfile,
  Wallet,
  WithdrawalItem,
  WithdrawalStatus,
} from '../types';

type AdminTab =
  | 'withdrawals'
  | 'paymentConfig'
  | 'wallets'
  | 'tasks'
  | 'submissions'
  | 'reports'
  | 'users'
  | 'support'
  | 'settings';

export function AdminConsolePage() {
  const { lang, t, isAdmin, authReady, refreshPlatformSettings, showToast } = useApp();
  const [tab, setTab] = useState<AdminTab>('withdrawals');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalItem[]>([]);
  const [paymentAuditLogs, setPaymentAuditLogs] = useState<PaymentAuditLogItem[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntryItem[]>([]);
  const [supportMessages, setSupportMessages] = useState<SupportMessageItem[]>([]);

  const [userFilter, setUserFilter] = useState<'all' | 'worker' | 'employer'>('all');
  const [subFilter, setSubFilter] = useState<'all' | SubmissionStatus>('all');
  const [wdFilter, setWdFilter] = useState<'all' | WithdrawalStatus>('all');
  const [wdRefs, setWdRefs] = useState<Record<string, string>>({});
  const [wdNotes, setWdNotes] = useState<Record<string, string>>({});
  const [reportNotes, setReportNotes] = useState<Record<string, string>>({});
  const [supportReplies, setSupportReplies] = useState<Record<string, string>>({});
  const [subNotes, setSubNotes] = useState<Record<string, string>>({});

  const [adjUserId, setAdjUserId] = useState('');
  const [adjAmount, setAdjAmount] = useState(0);
  const [adjDesc, setAdjDesc] = useState('');

  const [minWithdrawalLkr, setMinWithdrawalLkr] = useState(
    DEFAULT_PLATFORM_SETTINGS.minWithdrawalLkr
  );
  const [enabledCategories, setEnabledCategories] = useState<TaskCategory[]>([
    ...ALLOWED_CATEGORIES,
  ]);
  const [allowNewTasks, setAllowNewTasks] = useState(true);
  const [supportEmail, setSupportEmail] = useState(DEFAULT_PLATFORM_SETTINGS.supportEmail);
  const [announcementEn, setAnnouncementEn] = useState('');
  const [announcementSi, setAnnouncementSi] = useState('');
  const [paymentMethodConfigs, setPaymentMethodConfigs] = useState<PaymentMethodConfigMap>(() =>
    getDefaultPaymentMethodConfigs()
  );
  const [settingsSaved, setSettingsSaved] = useState(false);

  const [busy, setBusy] = useState(false);

  const loadAdmin = async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const data = await adminFetchAllData();
      setUsers(data.users);
      setWallets(data.wallets);
      setTasks(data.tasks);
      setSubmissions(data.submissions);
      setWithdrawals(data.withdrawals);
      setPaymentAuditLogs(data.paymentAuditLogs);
      setReports(data.reports);
      setLedgerEntries(data.ledgerEntries);
      setSupportMessages(data.supportMessages);
      setMinWithdrawalLkr(data.platformSettings.minWithdrawalLkr);
      setEnabledCategories(data.platformSettings.enabledCategories);
      setAllowNewTasks(data.platformSettings.allowNewTasks);
      setSupportEmail(data.platformSettings.supportEmail);
      setAnnouncementEn(data.platformSettings.siteAnnouncementEn);
      setAnnouncementSi(data.platformSettings.siteAnnouncementSi);
      setPaymentMethodConfigs(data.platformSettings.paymentMethodConfigs);
    } catch (err) {
      setError(formatUserError(err, 'Unable to load admin records.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAdmin();
    } else if (authReady) {
      setLoading(false);
    }
  }, [authReady, isAdmin]);

  if (!authReady || loading) {
    return (
      <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-8 text-sm text-slate-400">
        {t.common.loading}
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="bg-[#0C1322] border border-rose-500/40 rounded-xl p-8 space-y-2">
        <div className="flex items-center gap-2 text-rose-300 font-semibold text-sm">
          <ShieldCheck className="w-4 h-4" />
          <span>{t.admin.unauthorized}</span>
        </div>
      </div>
    );
  }

  const workersCount = users.filter((u) => u.role === 'worker').length;
  const employersCount = users.filter((u) => u.role === 'employer').length;
  const activeTasksCount = tasks.filter((tk) => tk.status === 'active').length;
  const pendingSubsCount = submissions.filter((s) => s.status === 'pending').length;
  const activeWithdrawalsCount = withdrawals.filter(
    (w) => w.status === 'pending' || w.status === 'approved'
  ).length;
  const openReportsCount = reports.filter((r) => r.status === 'open').length;
  const openSupportCount = supportMessages.filter((m) => m.status === 'open').length;
  const totalLedgerEarned = wallets.reduce((sum, w) => sum + w.totalEarnedLkr, 0);

  const handleWithdrawalAction = async (
    wd: WithdrawalItem,
    action: 'approved' | 'paid' | 'rejected'
  ) => {
    const ref = (wdRefs[wd.id] || '').trim();
    if (action === 'paid' && ref.length < 3) {
      setError('Please enter a valid payment TXID or blockchain transaction hash before marking Paid.');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await adminProcessWithdrawal({
        withdrawal: wd,
        action,
        paymentReference: ref,
        adminNote: wdNotes[wd.id] || '',
      });
      showToast(`Withdrawal marked ${action}.`, 'success');
      await loadAdmin();
    } catch (err) {
      setError(formatUserError(err, 'Withdrawal update failed.'));
    } finally {
      setBusy(false);
    }
  };

  const handleManualAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!adjUserId.trim()) {
      setError('Select a target user account.');
      return;
    }
    if (!Number.isFinite(adjAmount) || adjAmount === 0) {
      setError('Enter a non-zero LKR adjustment amount.');
      return;
    }
    if (adjDesc.trim().length < 3) {
      setError('Enter an audit reason of at least 3 characters.');
      return;
    }
    setBusy(true);
    try {
      await adminManualWalletAdjustment({
        targetUserId: adjUserId.trim(),
        amountLkr: adjAmount,
        description: adjDesc.trim(),
      });
      setAdjAmount(0);
      setAdjDesc('');
      showToast('Ledger adjustment recorded.', 'success');
      await loadAdmin();
    } catch (err) {
      setError(formatUserError(err, 'Manual ledger adjustment failed.'));
    } finally {
      setBusy(false);
    }
  };

  const handleAdminApproveSub = async (sub: SubmissionItem) => {
    const task = tasks.find((tk) => tk.id === sub.taskId);
    setBusy(true);
    setError(null);
    try {
      await approveSubmissionAtomic({
        submission: sub,
        task,
        reviewNote: subNotes[sub.id] || 'Verified by Admin',
      });
      showToast('Submission approved and LKR credited.', 'success');
      await loadAdmin();
    } catch (err) {
      setError(formatUserError(err, 'Unable to approve submission.'));
    } finally {
      setBusy(false);
    }
  };

  const handleAdminRejectSub = async (sub: SubmissionItem) => {
    setBusy(true);
    setError(null);
    try {
      await rejectSubmission(sub, subNotes[sub.id] || 'Rejected by Admin');
      showToast('Submission rejected.', 'info');
      await loadAdmin();
    } catch (err) {
      setError(formatUserError(err, 'Unable to reject submission.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaved(false);
    setError(null);
    if (enabledCategories.length === 0) {
      setError('At least one task category must remain enabled.');
      return;
    }
    setBusy(true);
    try {
      await adminSavePlatformSettings({
        minWithdrawalLkr,
        enabledCategories,
        allowNewTasks,
        supportEmail,
        siteAnnouncementEn: announcementEn,
        siteAnnouncementSi: announcementSi,
        paymentMethodConfigs,
      });
      await refreshPlatformSettings();
      setSettingsSaved(true);
      showToast(t.admin.settingsSaved, 'success');
      await loadAdmin();
    } catch (err) {
      setError(formatUserError(err, 'Unable to save settings.'));
    } finally {
      setBusy(false);
    }
  };

  const handleSavePaymentMethodConfigs = async () => {
    setError(null);
    setBusy(true);
    try {
      await adminSavePlatformSettings({
        minWithdrawalLkr,
        enabledCategories,
        allowNewTasks,
        supportEmail,
        siteAnnouncementEn: announcementEn,
        siteAnnouncementSi: announcementSi,
        paymentMethodConfigs,
      });
      await refreshPlatformSettings();
      showToast('Payment method rules updated and logged.', 'success');
      await loadAdmin();
    } catch (err) {
      setError(formatUserError(err, 'Unable to save payment method rules.'));
    } finally {
      setBusy(false);
    }
  };

  const handleToggleMethodEnabled = (method: CanonicalPayoutMethod) => {
    setPaymentMethodConfigs((prev) => ({
      ...prev,
      [method]: {
        ...prev[method],
        enabled: !prev[method].enabled,
      },
    }));
  };

  const handleMethodMinChange = (method: CanonicalPayoutMethod, value: number) => {
    const sanitized = Number.isFinite(value)
      ? Math.max(FIELD_LIMITS.withdrawalMinLkr, Math.min(FIELD_LIMITS.withdrawalMaxLkr, Math.round(value)))
      : FIELD_LIMITS.withdrawalMinLkr;
    setPaymentMethodConfigs((prev) => ({
      ...prev,
      [method]: {
        ...prev[method],
        minWithdrawalLkr: sanitized,
      },
    }));
  };

  const handleExportWithdrawalsCsv = () => {
    const csvEscape = (value: string | number) => {
      const str = String(value ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    };
    const headers = [
      'Withdrawal ID',
      'User Name',
      'User UID',
      'Payment Method',
      'Amount (LKR)',
      'Status',
      'Recipient Summary',
      'Recipient Fields JSON',
      'Payment Reference / TX Hash',
      'Admin Note',
      'Created At',
    ];
    const rows = filteredWithdrawals.map((wd) => [
      wd.id,
      wd.userName,
      wd.userId,
      getMethodDisplayName(wd.payoutMethod, 'en'),
      wd.amountLkr,
      wd.status,
      wd.accountDetails,
      wd.paymentDetailsSnapshot ? JSON.stringify(wd.paymentDetailsSnapshot) : '',
      wd.paymentReference || '',
      wd.adminNote || '',
      formatDateTime(wd.createdAt),
    ]);
    const csvContent =
      '\uFEFF' + [headers, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nifty-tasks-withdrawals-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Withdrawal history exported to CSV.', 'success');
  };

  const handleCopyText = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      showToast('Copied recipient details to clipboard.', 'info');
    } catch {
      showToast('Clipboard access unavailable.', 'error');
    }
  };

  const toggleCategory = (cat: TaskCategory) => {
    setEnabledCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const filteredUsers = users.filter((u) => userFilter === 'all' || u.role === userFilter);
  const filteredSubs = submissions.filter((s) => subFilter === 'all' || s.status === subFilter);
  const filteredWithdrawals = withdrawals.filter(
    (w) => wdFilter === 'all' || w.status === wdFilter
  );

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{t.admin.title}</h1>
        <p className="text-sm text-slate-400">{t.admin.subtitle}</p>
      </div>

      {/* Dashboard Overview Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400">{t.admin.stats.totalUsers}</p>
          <p className="text-xl font-mono font-semibold text-white tabular-nums">{users.length}</p>
          <p className="text-[11px] text-slate-400 tabular-nums">
            {workersCount} W · {employersCount} E
          </p>
        </div>
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400">{t.admin.stats.activeTasks}</p>
          <p className="text-xl font-mono font-semibold text-cyan-400 tabular-nums">
            {activeTasksCount}
          </p>
          <p className="text-[11px] text-slate-400 tabular-nums">
            {t.admin.stats.pendingSubs}: {pendingSubsCount}
          </p>
        </div>
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400">{t.admin.stats.pendingWithdrawals}</p>
          <p className="text-xl font-mono font-semibold text-amber-300 tabular-nums">
            {activeWithdrawalsCount}
          </p>
          <p className="text-[11px] text-slate-400 tabular-nums">
            {t.admin.stats.openReports}: {openReportsCount} · {t.admin.stats.openSupport}:{' '}
            {openSupportCount}
          </p>
        </div>
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-4 space-y-1">
          <p className="text-xs text-slate-400">{t.admin.stats.totalEarnedLedger}</p>
          <p className="text-lg font-mono font-semibold text-emerald-400 tabular-nums">
            {formatLkr(totalLedgerEarned)}
          </p>
          <p className="text-[11px] text-slate-400 tabular-nums">
            Min payout: {formatLkr(minWithdrawalLkr)}
          </p>
        </div>
      </div>

      {/* Admin Tab Switcher */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-[#0C1322] border border-slate-800 rounded-xl">
        {(
          [
            'withdrawals',
            'paymentConfig',
            'wallets',
            'tasks',
            'submissions',
            'reports',
            'users',
            'support',
            'settings',
          ] as AdminTab[]
        ).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === key
                ? 'bg-cyan-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            {t.admin.tabs[key]}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-rose-950/50 border border-rose-500/40 rounded-lg p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* TAB 1: WITHDRAWALS */}
      {tab === 'withdrawals' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0C1322] border border-slate-800">
              {(['all', 'pending', 'approved', 'paid', 'rejected'] as const).map((statusKey) => (
                <button
                  key={statusKey}
                  type="button"
                  onClick={() => setWdFilter(statusKey)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    wdFilter === statusKey
                      ? 'bg-cyan-500 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {statusKey === 'all' ? t.marketplace.allCategories : t.statuses[statusKey]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportWithdrawalsCsv}
              disabled={filteredWithdrawals.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 disabled:opacity-40 text-cyan-300 text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.admin.exportCsvBtn}</span>
            </button>
          </div>

          <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl divide-y divide-slate-800/70">
            {filteredWithdrawals.length === 0 ? (
              <div className="p-8 text-sm text-slate-400">{t.common.noData}</div>
            ) : (
              filteredWithdrawals.map((wd) => (
                <div key={wd.id} className="p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <PaymentMethodIcon method={wd.payoutMethod} size="md" />
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-semibold text-white">
                          {wd.userName} ·{' '}
                          <span className="font-mono text-cyan-400 tabular-nums">
                            {formatLkr(wd.amountLkr)}
                          </span>
                        </p>
                        <p className="text-xs text-slate-400">
                          {getMethodDisplayName(wd.payoutMethod, lang)} · {formatDateTime(wd.createdAt)} ·
                          UID: <span className="font-mono text-slate-500">{wd.userId}</span>
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        wd.status === 'paid'
                          ? 'text-emerald-400'
                          : wd.status === 'approved'
                          ? 'text-cyan-400'
                          : wd.status === 'rejected'
                          ? 'text-rose-400'
                          : 'text-amber-300'
                      }`}
                    >
                      {t.statuses[wd.status]}
                    </span>
                  </div>

                  {/* Full Recipient Details Box */}
                  <div className="bg-[#050914] border border-slate-800 rounded-lg p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-400">
                        {t.admin.recipientDetailsHeading}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            wd.paymentDetailsSnapshot
                              ? `${wd.accountDetails} | ${JSON.stringify(wd.paymentDetailsSnapshot)}`
                              : wd.accountDetails
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:underline"
                      >
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-200 break-all">{wd.accountDetails}</p>
                    {wd.paymentDetailsSnapshot && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1.5 border-t border-slate-800/70 text-[11px]">
                        {Object.entries(wd.paymentDetailsSnapshot)
                          .filter(([, val]) => Boolean(val))
                          .map(([key, val]) => (
                            <div key={key} className="min-w-0">
                              <span className="text-slate-500 capitalize">
                                {key.replace(/([A-Z])/g, ' $1').trim()}:{' '}
                              </span>
                              <span className="text-slate-200 font-mono break-all">{val}</span>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  {wd.paymentReference && (
                    <p className="text-xs text-cyan-400 font-mono break-all">
                      {t.withdrawals.paymentRef}: {wd.paymentReference}
                    </p>
                  )}
                  {wd.adminNote && (
                    <p className="text-xs text-slate-400">
                      {t.withdrawals.adminNote}: {wd.adminNote}
                    </p>
                  )}

                  {(wd.status === 'pending' || wd.status === 'approved') && (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-1">
                      <input
                        type="text"
                        value={wdRefs[wd.id] || ''}
                        onChange={(e) =>
                          setWdRefs((prev) => ({ ...prev, [wd.id]: e.target.value }))
                        }
                        placeholder={t.admin.paymentRefPlaceholder}
                        className="md:col-span-3 px-3 py-2 rounded-lg bg-[#050914] border border-slate-800 text-xs font-mono text-white"
                      />
                      <input
                        type="text"
                        value={wdNotes[wd.id] || ''}
                        onChange={(e) =>
                          setWdNotes((prev) => ({ ...prev, [wd.id]: e.target.value }))
                        }
                        placeholder={t.admin.adminNotePlaceholder}
                        className="md:col-span-3 px-3 py-2 rounded-lg bg-[#050914] border border-slate-800 text-xs text-white"
                      />
                      <div className="md:col-span-6 flex flex-wrap items-center gap-2">
                        {wd.status === 'pending' && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleWithdrawalAction(wd, 'approved')}
                            className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold disabled:opacity-50"
                          >
                            {t.admin.approvePayout}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleWithdrawalAction(wd, 'paid')}
                          className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold disabled:opacity-50"
                        >
                          {t.admin.markPaid}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleWithdrawalAction(wd, 'rejected')}
                          className="px-3 py-2 rounded-lg border border-rose-500/40 text-rose-300 hover:bg-rose-500/10 text-xs font-semibold disabled:opacity-50"
                        >
                          {t.admin.rejectPayout}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PAYMENT MANAGEMENT (14 METHODS + AUDIT TRAIL) */}
      {tab === 'paymentConfig' && (
        <div className="space-y-6">
          <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  {t.admin.tabs.paymentConfig}
                </h2>
                <p className="text-xs text-slate-400">
                  Enable or disable any of the 14 supported payment methods and enforce per-method LKR withdrawal minimums.
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={handleSavePaymentMethodConfigs}
                className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 text-xs font-semibold transition-colors"
              >
                {busy ? t.common.loading : t.admin.savePaymentConfigBtn}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-800/80 text-xs text-slate-400">
                    <th className="py-3 px-6 font-medium">Payment Method</th>
                    <th className="py-3 px-4 font-medium">Confirmed Networks / Scope</th>
                    <th className="py-3 px-4 font-medium">{t.admin.methodEnableToggle}</th>
                    <th className="py-3 px-6 font-medium text-right">
                      {t.admin.methodMinWithdrawalLabel}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {CANONICAL_PAYOUT_METHODS.map((methodKey) => {
                    const meta = PAYMENT_METHOD_CATALOG[methodKey];
                    const cfg = paymentMethodConfigs[methodKey] || {
                      enabled: true,
                      minWithdrawalLkr: meta.defaultMinWithdrawalLkr,
                    };
                    const scopeLabel = meta.confirmedNetworks
                      ? meta.confirmedNetworks.map((n) => n.id).join(', ')
                      : meta.faucetPayCoins
                      ? meta.faucetPayCoins.join(', ')
                      : meta.group === 'local'
                      ? 'Sri Lanka Local'
                      : 'Global Wallet';

                    return (
                      <tr key={methodKey} className="hover:bg-slate-900/40">
                        <td className="py-3.5 px-6">
                          <div className="flex items-center gap-3">
                            <PaymentMethodIcon method={methodKey} size="sm" />
                            <div>
                              <p className="font-medium text-white text-xs sm:text-sm">
                                {getMethodDisplayName(methodKey, lang)}
                              </p>
                              <p className="text-[11px] font-mono text-slate-500">{methodKey}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-400">{scopeLabel}</td>
                        <td className="py-3.5 px-4">
                          <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                            <input
                              type="checkbox"
                              checked={cfg.enabled}
                              onChange={() => handleToggleMethodEnabled(methodKey)}
                              className="rounded border-slate-700 bg-[#050914] text-cyan-500"
                            />
                            <span className={cfg.enabled ? 'text-emerald-400' : 'text-rose-400'}>
                              {cfg.enabled ? 'Enabled' : 'Disabled'}
                            </span>
                          </label>
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          <input
                            type="number"
                            min={FIELD_LIMITS.withdrawalMinLkr}
                            max={FIELD_LIMITS.withdrawalMaxLkr}
                            step={50}
                            value={cfg.minWithdrawalLkr}
                            onChange={(e) =>
                              handleMethodMinChange(methodKey, Number(e.target.value))
                            }
                            className="w-28 px-2.5 py-1.5 rounded-lg bg-[#050914] border border-slate-800 text-xs font-mono tabular-nums text-white text-right focus:outline-none focus:border-cyan-500"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Admin Payment Audit Trail */}
          <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800/80">
              <h3 className="font-display text-base font-semibold text-white">
                {t.admin.auditTrailHeading}
              </h3>
            </div>
            {paymentAuditLogs.length === 0 ? (
              <div className="p-6 text-xs text-slate-400">{t.common.noData}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800/80 text-slate-400">
                      <th className="py-2.5 px-6">Timestamp</th>
                      <th className="py-2.5 px-4">Action</th>
                      <th className="py-2.5 px-4">Method / Target</th>
                      <th className="py-2.5 px-4 text-right">Amount</th>
                      <th className="py-2.5 px-6">Reference & Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {paymentAuditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-2.5 px-6 text-slate-400 tabular-nums whitespace-nowrap">
                          {formatDateTime(log.createdAt)}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-cyan-300 whitespace-nowrap">
                          {log.action}
                        </td>
                        <td className="py-2.5 px-4 text-slate-300">
                          {log.payoutMethod}
                          {log.targetUserId ? ` · ${log.targetUserId.slice(0, 10)}...` : ''}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-white whitespace-nowrap">
                          {formatLkr(log.amountLkr)}
                        </td>
                        <td className="py-2.5 px-6 text-slate-300">
                          {log.paymentReference && (
                            <span className="font-mono text-cyan-400 mr-2">
                              [{log.paymentReference}]
                            </span>
                          )}
                          <span>{log.note}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: WALLETS & LEDGER */}
      {tab === 'wallets' && (
        <div className="space-y-6">
          <form
            onSubmit={handleManualAdjustment}
            className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-base font-semibold text-white">
              {t.admin.manualAdjustmentTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">{t.admin.targetUserIdLabel}</label>
                <select
                  value={adjUserId}
                  onChange={(e) => setAdjUserId(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-[#050914] border border-slate-800 text-xs text-white"
                >
                  <option value="">Select user...</option>
                  {users.map((u) => (
                    <option key={u.uid} value={u.uid}>
                      {u.displayName} ({u.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400">{t.admin.adjustmentAmountLabel}</label>
                <input
                  type="number"
                  required
                  value={adjAmount}
                  onChange={(e) => setAdjAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-[#050914] border border-slate-800 text-xs font-mono text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400">{t.admin.adjustmentDescLabel}</label>
                <input
                  type="text"
                  required
                  value={adjDesc}
                  onChange={(e) => setAdjDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#050914] border border-slate-800 text-xs text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold"
            >
              {t.admin.applyAdjustmentBtn}
            </button>
          </form>

          <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800/80 text-xs text-slate-400">
                  <th className="py-3 px-6 font-medium">User UID</th>
                  <th className="py-3 px-4 font-medium text-right">Available (LKR)</th>
                  <th className="py-3 px-4 font-medium text-right">Pending (LKR)</th>
                  <th className="py-3 px-6 font-medium text-right">Total Paid (LKR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {wallets.map((w) => (
                  <tr key={w.userId}>
                    <td className="py-3 px-6 text-xs font-mono text-slate-300">{w.userId}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-cyan-400">
                      {formatLkr(w.balanceLkr)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-amber-300">
                      {formatLkr(w.pendingWithdrawalLkr)}
                    </td>
                    <td className="py-3 px-6 text-right font-mono tabular-nums text-emerald-400">
                      {formatLkr(w.totalWithdrawnLkr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-x-auto">
            <div className="px-6 py-4 border-b border-slate-800/80">
              <h3 className="text-sm font-semibold text-white">Recent Ledger Entries</h3>
            </div>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800/80 text-slate-400">
                  <th className="py-2.5 px-6">User</th>
                  <th className="py-2.5 px-4">Type</th>
                  <th className="py-2.5 px-4">Description</th>
                  <th className="py-2.5 px-6 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {ledgerEntries.slice(0, 30).map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-2.5 px-6 font-mono text-slate-400">{entry.userId}</td>
                    <td className="py-2.5 px-4 text-slate-300">{entry.type}</td>
                    <td className="py-2.5 px-4 text-slate-200">{entry.description}</td>
                    <td className="py-2.5 px-6 text-right font-mono tabular-nums text-cyan-300">
                      {formatLkr(entry.amountLkr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: TASKS */}
      {tab === 'tasks' && (
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800/80 text-xs text-slate-400">
                <th className="py-3 px-6 font-medium">Task</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Slots</th>
                <th className="py-3 px-4 font-medium text-right">Reward</th>
                <th className="py-3 px-6 font-medium text-right">Moderate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td className="py-3 px-6">
                    <p className="font-medium text-white">{task.title}</p>
                    <p className="text-xs text-slate-400">{task.employerName}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-300">{t.categories[task.category]}</td>
                  <td className="py-3 px-4 text-xs text-slate-300">{t.statuses[task.status]}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-300">
                    {task.approvedCount} / {task.maxWorkers}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-cyan-400">
                    {formatLkr(task.rewardLkr)}
                  </td>
                  <td className="py-3 px-6 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        setError(null);
                        try {
                          await adminSetTaskStatus(task.id, 'active');
                          showToast('Task activated.', 'success');
                          await loadAdmin();
                        } catch (err) {
                          setError(formatUserError(err, 'Unable to update task.'));
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="text-xs text-emerald-400 hover:underline disabled:opacity-50"
                    >
                      Activate
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        setError(null);
                        try {
                          await adminSetTaskStatus(task.id, 'paused');
                          showToast('Task paused.', 'info');
                          await loadAdmin();
                        } catch (err) {
                          setError(formatUserError(err, 'Unable to update task.'));
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="text-xs text-amber-300 hover:underline disabled:opacity-50"
                    >
                      Pause
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        setError(null);
                        try {
                          await adminSetTaskStatus(task.id, 'removed');
                          showToast('Task removed.', 'info');
                          await loadAdmin();
                        } catch (err) {
                          setError(formatUserError(err, 'Unable to update task.'));
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="text-xs text-rose-400 hover:underline disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: SUBMISSIONS */}
      {tab === 'submissions' && (
        <div className="space-y-4">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0C1322] border border-slate-800">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSubFilter(key)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  subFilter === key
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {key === 'all' ? t.marketplace.allCategories : t.statuses[key]}
              </button>
            ))}
          </div>

          <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl divide-y divide-slate-800/70">
            {filteredSubs.length === 0 ? (
              <div className="p-8 text-sm text-slate-400">{t.common.noData}</div>
            ) : (
              filteredSubs.map((sub) => (
                <div key={sub.id} className="p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-white">{sub.taskTitle}</p>
                      <p className="text-xs text-slate-400">
                        Worker: {sub.workerName} · {formatDateTime(sub.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-semibold text-cyan-400 tabular-nums">
                        {formatLkr(sub.rewardLkr)}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          sub.status === 'approved'
                            ? 'text-emerald-400'
                            : sub.status === 'rejected'
                            ? 'text-rose-400'
                            : 'text-amber-300'
                        }`}
                      >
                        {t.statuses[sub.status]}
                      </span>
                    </div>
                  </div>

                  {sub.proofText && (
                    <p className="text-xs text-slate-300 bg-[#050914] border border-slate-800 rounded-lg p-3">
                      {sub.proofText}
                    </p>
                  )}

                  {sub.proofUrl && isSafeHttpUrl(sub.proofUrl) && (
                    <a
                      href={sub.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:underline break-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span>{sub.proofUrl}</span>
                    </a>
                  )}

                  {sub.status === 'pending' && (
                    <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                      <input
                        type="text"
                        value={subNotes[sub.id] || ''}
                        onChange={(e) =>
                          setSubNotes((prev) => ({ ...prev, [sub.id]: e.target.value }))
                        }
                        placeholder={t.admin.adminNotePlaceholder}
                        className="flex-1 px-3 py-2 rounded-lg bg-[#050914] border border-slate-800 text-xs text-white"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleAdminApproveSub(sub)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t.employer.approveBtn}</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleAdminRejectSub(sub)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-500/40 text-rose-300 hover:bg-rose-500/10 text-xs font-semibold"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{t.employer.rejectBtn}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 5: REPORTS */}
      {tab === 'reports' && (
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl divide-y divide-slate-800/70">
          {reports.length === 0 ? (
            <div className="p-8 text-sm text-slate-400">{t.common.noData}</div>
          ) : (
            reports.map((rep) => (
              <div key={rep.id} className="p-6 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-white text-sm">{rep.taskTitle}</p>
                    <p className="text-xs text-slate-400">
                      {rep.reason} · Task ID: {rep.taskId}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-200">
                    {t.statuses[rep.status]}
                  </span>
                </div>
                <p className="text-xs text-slate-300">{rep.details}</p>
                {rep.status === 'open' && (
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={reportNotes[rep.id] || ''}
                      onChange={(e) =>
                        setReportNotes((prev) => ({ ...prev, [rep.id]: e.target.value }))
                      }
                      placeholder={t.admin.adminNotePlaceholder}
                      className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg bg-[#050914] border border-slate-800 text-xs text-white"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        setError(null);
                        try {
                          await adminUpdateReport(
                            rep.id,
                            'resolved',
                            reportNotes[rep.id] || 'Resolved'
                          );
                          showToast('Report resolved.', 'success');
                          await loadAdmin();
                        } catch (err) {
                          setError(formatUserError(err, 'Unable to update report.'));
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold disabled:opacity-50"
                    >
                      Resolve
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        setError(null);
                        try {
                          await adminUpdateReport(
                            rep.id,
                            'dismissed',
                            reportNotes[rep.id] || 'Dismissed'
                          );
                          showToast('Report dismissed.', 'info');
                          await loadAdmin();
                        } catch (err) {
                          setError(formatUserError(err, 'Unable to update report.'));
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 text-xs disabled:opacity-50"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 6: USERS (ALL / WORKERS / EMPLOYERS) */}
      {tab === 'users' && (
        <div className="space-y-4">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0C1322] border border-slate-800">
            <button
              type="button"
              onClick={() => setUserFilter('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                userFilter === 'all'
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.admin.userFilterAll} ({users.length})
            </button>
            <button
              type="button"
              onClick={() => setUserFilter('worker')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                userFilter === 'worker'
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.admin.userFilterWorkers} ({workersCount})
            </button>
            <button
              type="button"
              onClick={() => setUserFilter('employer')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                userFilter === 'employer'
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.admin.userFilterEmployers} ({employersCount})
            </button>
          </div>

          <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800/80 text-xs text-slate-400">
                  <th className="py-3 px-6 font-medium">User</th>
                  <th className="py-3 px-4 font-medium">Role</th>
                  <th className="py-3 px-4 font-medium">District</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-6 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredUsers.map((u) => (
                  <tr key={u.uid}>
                    <td className="py-3 px-6">
                      <p className="font-medium text-white">{u.displayName}</p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-300">{u.role}</td>
                    <td className="py-3 px-4 text-xs text-slate-300">{u.district}</td>
                    <td className="py-3 px-4 text-xs text-slate-200">{t.statuses[u.status]}</td>
                    <td className="py-3 px-6 text-right">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          setError(null);
                          try {
                            await adminSetUserStatus(
                              u.uid,
                              u.status === 'active' ? 'suspended' : 'active'
                            );
                            showToast('User status updated.', 'success');
                            await loadAdmin();
                          } catch (err) {
                            setError(formatUserError(err, 'Unable to update user.'));
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="text-xs font-medium text-cyan-400 hover:underline disabled:opacity-50"
                      >
                        {u.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 7: SUPPORT MESSAGES */}
      {tab === 'support' && (
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl divide-y divide-slate-800/70">
          {supportMessages.length === 0 ? (
            <div className="p-8 text-sm text-slate-400">{t.common.noData}</div>
          ) : (
            supportMessages.map((msg) => (
              <div key={msg.id} className="p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">{msg.subject}</p>
                    <p className="text-xs text-slate-400">
                      {msg.senderName} ({msg.senderEmail}) · {formatDateTime(msg.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      msg.status === 'resolved' ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {t.statuses[msg.status]}
                  </span>
                </div>
                <p className="text-xs text-slate-300 bg-[#050914] border border-slate-800 rounded-lg p-3">
                  {msg.message}
                </p>
                {msg.adminReply && (
                  <p className="text-xs text-cyan-300">Admin Reply: {msg.adminReply}</p>
                )}
                {msg.status === 'open' && (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={supportReplies[msg.id] || ''}
                      onChange={(e) =>
                        setSupportReplies((prev) => ({ ...prev, [msg.id]: e.target.value }))
                      }
                      placeholder={t.admin.replyPlaceholder}
                      className="flex-1 px-3 py-2 rounded-lg bg-[#050914] border border-slate-800 text-xs text-white"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        setError(null);
                        try {
                          await adminUpdateSupportMessage({
                            messageItem: msg,
                            status: 'resolved',
                            adminReply: supportReplies[msg.id] || 'Resolved by administration.',
                          });
                          showToast('Support reply saved.', 'success');
                          await loadAdmin();
                        } catch (err) {
                          setError(formatUserError(err, 'Unable to update support ticket.'));
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold shrink-0 disabled:opacity-50"
                    >
                      {t.admin.markResolvedBtn}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 8: PLATFORM SETTINGS */}
      {tab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 sm:p-8 space-y-6 max-w-3xl"
        >
          <h2 className="font-display text-lg font-semibold text-white">{t.admin.settingsTitle}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                {t.admin.minWithdrawalLabel}
              </label>
              <input
                type="number"
                min={FIELD_LIMITS.withdrawalMinLkr}
                max={50000}
                required
                value={minWithdrawalLkr}
                onChange={(e) => setMinWithdrawalLkr(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm font-mono tabular-nums text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                {t.admin.supportEmailLabel}
              </label>
              <input
                type="email"
                required
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={allowNewTasks}
              onChange={(e) => setAllowNewTasks(e.target.checked)}
              className="rounded border-slate-700 bg-[#050914] text-cyan-500"
            />
            <span>{t.admin.allowNewTasksLabel}</span>
          </label>

          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-300">{t.admin.enabledCategoriesLabel}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ALLOWED_CATEGORIES.map((cat) => (
                <label
                  key={cat}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-xs text-slate-200 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={enabledCategories.includes(cat)}
                    onChange={() => toggleCategory(cat)}
                    className="rounded border-slate-700 bg-[#050914] text-cyan-500"
                  />
                  <span>{t.categories[cat]}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              {t.admin.announcementEnLabel}
            </label>
            <input
              type="text"
              maxLength={300}
              value={announcementEn}
              onChange={(e) => setAnnouncementEn(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              {t.admin.announcementSiLabel}
            </label>
            <input
              type="text"
              maxLength={300}
              value={announcementSi}
              onChange={(e) => setAnnouncementSi(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white"
            />
          </div>

          {settingsSaved && (
            <p className="text-xs text-emerald-400">{t.admin.settingsSaved}</p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 text-sm font-semibold transition-colors"
          >
            {busy ? t.common.loading : t.admin.saveSettingsBtn}
          </button>
        </form>
      )}
    </div>
  );
}
