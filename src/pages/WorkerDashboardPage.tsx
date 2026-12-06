import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  HelpCircle,
  Landmark,
  User as UserIcon,
  Wallet as WalletIcon,
  XCircle,
} from 'lucide-react';
import { PaymentMethodIcon } from '../components/PaymentMethodIcon';
import { PaymentMethodsManager } from '../components/PaymentMethodsManager';
import { useApp } from '../context/AppContext';
import { getMethodDisplayName } from '../lib/paymentMethods';
import { formatDateTime, formatLkr, formatUserError, isSafeHttpUrl } from '../lib/utils';
import {
  fetchActiveTasks,
  fetchUserLedgerEntries,
  fetchUserWithdrawals,
  fetchWorkerSubmissions,
} from '../services/firestoreService';
import {
  LedgerEntryItem,
  SubmissionItem,
  SubmissionStatus,
  TaskItem,
  WithdrawalItem,
} from '../types';

function SubmissionStatusLabel({ status, label }: { status: SubmissionStatus; label: string }) {
  if (status === 'approved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-400">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

export function WorkerDashboardPage() {
  const { navigate, lang, t, firebaseUser, profile, wallet, platformSettings } = useApp();
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntryItem[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!firebaseUser) return;
    let active = true;
    setLoading(true);
    setLoadError(null);
    Promise.all([
      fetchWorkerSubmissions(firebaseUser.uid),
      fetchActiveTasks(12),
      fetchUserLedgerEntries(firebaseUser.uid),
      fetchUserWithdrawals(firebaseUser.uid),
    ])
      .then(([subs, openTasks, ledger, wdList]) => {
        if (!active) return;
        setSubmissions(subs);
        setTasks(
          openTasks.filter(
            (item) =>
              item.employerId !== firebaseUser.uid &&
              item.approvedCount < item.maxWorkers &&
              platformSettings.enabledCategories.includes(item.category)
          )
        );
        setLedgerEntries(ledger);
        setWithdrawals(wdList);
      })
      .catch((err) => {
        if (active) setLoadError(formatUserError(err, 'Unable to load worker dashboard data.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [firebaseUser, platformSettings.enabledCategories]);

  if (!firebaseUser || !profile) {
    return (
      <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-8 space-y-4">
        <p className="text-sm text-slate-300">{t.taskDetail.signInToSubmit}</p>
        <button
          type="button"
          onClick={() => navigate({ page: firebaseUser ? 'register' : 'login' })}
          className="px-4 py-2.5 rounded-lg bg-cyan-500 text-slate-950 text-sm font-semibold"
        >
          {firebaseUser ? t.nav.register : t.nav.signIn}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {profile.role === 'employer' && (
        <div className="bg-[#0C1322] border border-amber-500/40 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-amber-200">{t.worker.roleNotice}</p>
          <button
            type="button"
            onClick={() => navigate({ page: 'employer-dashboard' })}
            className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold shrink-0"
          >
            {t.nav.employerHub}
          </button>
        </div>
      )}

      {loadError && (
        <div className="bg-rose-950/50 border border-rose-500/40 rounded-lg p-4 text-xs text-rose-200">
          {loadError}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {t.worker.title}
          </h1>
          <p className="text-sm text-slate-400">{t.worker.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate({ page: 'profile' })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-cyan-500 text-xs font-medium text-slate-200 transition-colors"
          >
            <UserIcon className="w-3.5 h-3.5 text-cyan-400" />
            <span>{t.worker.profileSettings}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'marketplace' })}
            className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold transition-colors"
          >
            {t.worker.browseMarketplace}
          </button>
        </div>
      </div>

      {/* 4-Column LKR KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.worker.availableBalance}</p>
          <p className="text-xl font-mono font-semibold text-cyan-400 tabular-nums">
            {formatLkr(wallet?.balanceLkr ?? 0)}
          </p>
        </div>
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.worker.pendingWithdrawals}</p>
          <p className="text-xl font-mono font-semibold text-amber-300 tabular-nums">
            {formatLkr(wallet?.pendingWithdrawalLkr ?? 0)}
          </p>
        </div>
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.worker.totalEarned}</p>
          <p className="text-xl font-mono font-semibold text-white tabular-nums">
            {formatLkr(wallet?.totalEarnedLkr ?? 0)}
          </p>
        </div>
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.worker.submittedCount}</p>
          <p className="text-xl font-mono font-semibold text-white tabular-nums">
            {submissions.length}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => navigate({ page: 'wallet' })}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0C1322] hover:bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-200"
        >
          <WalletIcon className="w-3.5 h-3.5 text-cyan-400" />
          <span>{t.worker.viewWallet}</span>
        </button>
        <button
          type="button"
          onClick={() => navigate({ page: 'withdrawals' })}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0C1322] hover:bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-200"
        >
          <CreditCard className="w-3.5 h-3.5 text-cyan-400" />
          <span>{t.worker.requestPayout}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            const target = document.getElementById('worker-payment-methods');
            if (target) {
              target.scrollIntoView({ behavior: 'smooth' });
            } else {
              navigate({ page: 'payment-methods' });
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0C1322] hover:bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-200"
        >
          <Landmark className="w-3.5 h-3.5 text-cyan-400" />
          <span>{t.nav.paymentMethods}</span>
        </button>
        <button
          type="button"
          onClick={() => navigate({ page: 'contact' })}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0C1322] hover:bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-200"
        >
          <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
          <span>{t.worker.helpAndSupport}</span>
        </button>
      </div>

      {/* Recent Submissions Table */}
      <section className="bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-white">
            {t.worker.recentSubmissions}
          </h2>
          <button
            type="button"
            onClick={() => navigate({ page: 'submissions' })}
            className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
          >
            {t.nav.submissions}
          </button>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-400">{t.common.loading}</div>
        ) : submissions.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm text-slate-400">{t.common.noData}</p>
            <button
              type="button"
              onClick={() => navigate({ page: 'marketplace' })}
              className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold"
            >
              {t.worker.browseMarketplace}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800/80 text-xs text-slate-400">
                  <th className="py-3 px-6 font-medium">Task</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Reward</th>
                  <th className="py-3 px-6 font-medium text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {submissions.slice(0, 5).map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-3 px-6">
                      <button
                        type="button"
                        onClick={() => navigate({ page: 'task-detail', taskId: sub.taskId })}
                        className="font-medium text-slate-100 hover:text-cyan-400 text-left line-clamp-1"
                      >
                        {sub.taskTitle}
                      </button>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <SubmissionStatusLabel status={sub.status} label={t.statuses[sub.status]} />
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                      {formatLkr(sub.rewardLkr)}
                    </td>
                    <td className="py-3 px-6 text-right text-xs text-slate-400 tabular-nums whitespace-nowrap">
                      {formatDateTime(sub.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Wallet Transactions & Withdrawal Requests Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">
              {t.worker.recentTransactions}
            </h2>
            <button
              type="button"
              onClick={() => navigate({ page: 'wallet' })}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
            >
              {t.nav.wallet}
            </button>
          </div>
          {ledgerEntries.length === 0 ? (
            <div className="p-6 text-xs text-slate-400">{t.wallet.noLedgerEntries}</div>
          ) : (
            <div className="divide-y divide-slate-800/60">
              {ledgerEntries.slice(0, 4).map((entry) => (
                <div key={entry.id} className="px-6 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-200 truncate">{entry.description}</p>
                    <p className="text-[11px] text-slate-500">{formatDateTime(entry.createdAt)}</p>
                  </div>
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                      entry.amountLkr >= 0 ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {entry.amountLkr >= 0 ? '+' : ''}
                    {formatLkr(entry.amountLkr)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">
              {t.worker.recentWithdrawals}
            </h2>
            <button
              type="button"
              onClick={() => navigate({ page: 'withdrawals' })}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
            >
              {t.nav.withdrawals}
            </button>
          </div>
          {withdrawals.length === 0 ? (
            <div className="p-6 text-xs text-slate-400">{t.withdrawals.noWithdrawals}</div>
          ) : (
            <div className="divide-y divide-slate-800/60">
              {withdrawals.slice(0, 4).map((wd) => (
                <div key={wd.id} className="px-6 py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <PaymentMethodIcon method={wd.payoutMethod} size="sm" />
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-white tabular-nums">
                        {formatLkr(wd.amountLkr)}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {getMethodDisplayName(wd.payoutMethod, lang)} · {formatDateTime(wd.createdAt)}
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
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Dedicated Payment Methods Section inside Worker Dashboard */}
      <section id="worker-payment-methods" className="pt-2">
        <PaymentMethodsManager />
      </section>

      {/* Recommended Open Tasks */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-white">
            {t.worker.recommendedTasks}
          </h2>
          <button
            type="button"
            onClick={() => navigate({ page: 'marketplace' })}
            className="text-xs text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1"
          >
            <span>{t.landing.viewAllTasks}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tasks.slice(0, 4).map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => navigate({ page: 'task-detail', taskId: task.id })}
              className="text-left bg-[#0C1322] hover:bg-[#111B30] border border-slate-800/80 rounded-xl p-5 space-y-2 transition-colors"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                <span>{t.categories[task.category]}</span>
                <span className="font-mono font-semibold text-cyan-400 tabular-nums">
                  {formatLkr(task.rewardLkr)}
                </span>
              </div>
              <p className="font-semibold text-sm text-white line-clamp-1">{task.title}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export function SubmissionsPage() {
  const { navigate, t, firebaseUser, profile } = useApp();
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | SubmissionStatus>('all');

  useEffect(() => {
    if (!firebaseUser) return;
    let active = true;
    setLoading(true);
    setLoadError(null);
    fetchWorkerSubmissions(firebaseUser.uid)
      .then((items) => {
        if (active) setSubmissions(items);
      })
      .catch((err) => {
        if (active) setLoadError(formatUserError(err, 'Unable to load submissions.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [firebaseUser]);

  if (!firebaseUser || !profile) {
    return (
      <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-8 space-y-4">
        <p className="text-sm text-slate-300">{t.taskDetail.signInToSubmit}</p>
        <button
          type="button"
          onClick={() => navigate({ page: firebaseUser ? 'register' : 'login' })}
          className="px-4 py-2.5 rounded-lg bg-cyan-500 text-slate-950 text-sm font-semibold"
        >
          {firebaseUser ? t.nav.register : t.nav.signIn}
        </button>
      </div>
    );
  }

  const filtered = submissions.filter((s) => filter === 'all' || s.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {t.nav.submissions}
          </h1>
          <p className="text-sm text-slate-400">{t.worker.subtitle}</p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0C1322] border border-slate-800">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((statusKey) => (
            <button
              key={statusKey}
              type="button"
              onClick={() => setFilter(statusKey)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === statusKey
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {statusKey === 'all' ? t.marketplace.allCategories : t.statuses[statusKey]}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-slate-400">{t.common.loading}</div>
        ) : loadError ? (
          <div className="p-6 text-xs text-rose-300">{loadError}</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-slate-400">{t.common.noData}</p>
            <button
              type="button"
              onClick={() => navigate({ page: 'marketplace' })}
              className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold"
            >
              {t.worker.browseMarketplace}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {filtered.map((sub) => (
              <div key={sub.id} className="p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'task-detail', taskId: sub.taskId })}
                    className="font-display text-base font-semibold text-white hover:text-cyan-400 text-left"
                  >
                    {sub.taskTitle}
                  </button>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-sm font-semibold text-cyan-400 tabular-nums">
                      {formatLkr(sub.rewardLkr)}
                    </span>
                    <SubmissionStatusLabel status={sub.status} label={t.statuses[sub.status]} />
                  </div>
                </div>

                {sub.proofText && (
                  <p className="text-sm text-slate-300 bg-[#050914] border border-slate-800/80 rounded-lg p-3.5">
                    {sub.proofText}
                  </p>
                )}

                {sub.proofUrl && isSafeHttpUrl(sub.proofUrl) && (
                  <a
                    href={sub.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 break-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span>{sub.proofUrl}</span>
                  </a>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>{formatDateTime(sub.createdAt)}</span>
                  {sub.reviewNote && (
                    <span className="text-slate-300">Reviewer note: {sub.reviewNote}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
