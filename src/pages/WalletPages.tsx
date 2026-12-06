import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Info,
  Landmark,
  ShieldCheck,
  Star,
  X,
  XCircle,
} from 'lucide-react';
import { PaymentMethodIcon } from '../components/PaymentMethodIcon';
import { PaymentMethodsManager } from '../components/PaymentMethodsManager';
import { useApp } from '../context/AppContext';
import {
  formatPaymentAccountSummary,
  getMethodDisplayName,
  PAYMENT_METHOD_CATALOG,
} from '../lib/paymentMethods';
import { formatDateTime, formatLkr, formatUserError } from '../lib/utils';
import {
  fetchUserLedgerEntries,
  fetchUserPaymentAccounts,
  fetchUserWithdrawals,
  requestWithdrawalAtomic,
} from '../services/firestoreService';
import {
  FIELD_LIMITS,
  LedgerEntryItem,
  PaymentAccountItem,
  WithdrawalItem,
  WithdrawalStatus,
} from '../types';

function WithdrawalStatusLabel({ status, label }: { status: WithdrawalStatus; label: string }) {
  if (status === 'paid') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }
  if (status === 'approved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

function SnapshotDetailsList({ snapshot }: { snapshot?: Record<string, string> }) {
  if (!snapshot) return null;
  const entries = Object.entries(snapshot).filter(([, val]) => Boolean(val));
  if (entries.length === 0) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 bg-[#050914] border border-slate-800/80 rounded-lg p-3 text-xs">
      {entries.map(([key, val]) => (
        <div key={key} className="flex items-baseline justify-between gap-2 min-w-0">
          <span className="text-slate-500 capitalize shrink-0">
            {key.replace(/([A-Z])/g, ' $1').trim()}:
          </span>
          <span className="text-slate-200 font-mono truncate">{val}</span>
        </div>
      ))}
    </div>
  );
}

export function PaymentMethodsPage() {
  const { navigate, t, firebaseUser, profile } = useApp();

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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() =>
            navigate({
              page: profile.role === 'employer' ? 'employer-dashboard' : 'worker-dashboard',
            })
          }
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-cyan-400 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t.nav.dashboard}</span>
        </button>
        <button
          type="button"
          onClick={() => navigate({ page: 'withdrawals' })}
          className="px-3.5 py-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 text-xs font-semibold transition-colors"
        >
          {t.nav.withdrawals}
        </button>
      </div>

      <PaymentMethodsManager defaultOpenForm />
    </div>
  );
}

export function WalletPage() {
  const { navigate, lang, t, firebaseUser, profile, wallet, refreshAccount } = useApp();
  const [entries, setEntries] = useState<LedgerEntryItem[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalItem[]>([]);
  const [historyTab, setHistoryTab] = useState<'all' | 'rewards' | 'withdrawals'>('all');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!firebaseUser) return;
    let active = true;
    setLoading(true);
    setLoadError(null);
    Promise.all([
      fetchUserLedgerEntries(firebaseUser.uid),
      fetchUserWithdrawals(firebaseUser.uid),
      refreshAccount(),
    ])
      .then(([ledgerItems, wdItems]) => {
        if (!active) return;
        setEntries(ledgerItems);
        setWithdrawals(wdItems);
      })
      .catch((err) => {
        if (active) setLoadError(formatUserError(err, 'Unable to load wallet ledger.'));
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

  const displayedEntries =
    historyTab === 'rewards'
      ? entries.filter((entry) => entry.type === 'task_reward')
      : entries;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {t.wallet.title}
          </h1>
          <p className="text-sm text-slate-400">{t.wallet.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate({ page: 'payment-methods' })}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-700 hover:border-cyan-500 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Landmark className="w-3.5 h-3.5 text-cyan-400" />
            <span>{t.nav.paymentMethods}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'withdrawals' })}
            className="px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            {t.worker.requestPayout}
          </button>
        </div>
      </div>

      {/* Explicit MVP Ledger Disclaimer */}
      <div className="bg-[#0C1322] border border-cyan-500/30 rounded-xl p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-sm font-semibold text-white">{t.wallet.mvpDisclaimerTitle}</p>
          <p className="text-xs text-slate-300 leading-relaxed">{t.wallet.mvpDisclaimerBody}</p>
        </div>
      </div>

      {/* 4-Column LKR Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.wallet.availableBalance}</p>
          <p className="text-xl font-mono font-semibold text-cyan-400 tabular-nums">
            {formatLkr(wallet?.balanceLkr ?? 0)}
          </p>
        </div>
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.wallet.pendingPayouts}</p>
          <p className="text-xl font-mono font-semibold text-amber-300 tabular-nums">
            {formatLkr(wallet?.pendingWithdrawalLkr ?? 0)}
          </p>
        </div>
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.wallet.totalEarned}</p>
          <p className="text-xl font-mono font-semibold text-white tabular-nums">
            {formatLkr(wallet?.totalEarnedLkr ?? 0)}
          </p>
        </div>
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.wallet.totalWithdrawn}</p>
          <p className="text-xl font-mono font-semibold text-emerald-400 tabular-nums">
            {formatLkr(wallet?.totalWithdrawnLkr ?? 0)}
          </p>
        </div>
      </div>

      {/* Ledger & Rewards / Withdrawal History */}
      <section className="bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-semibold text-white">
            {t.wallet.ledgerHeading}
          </h2>
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#050914] border border-slate-800">
            <button
              type="button"
              onClick={() => setHistoryTab('all')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                historyTab === 'all'
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.wallet.allLedgerTab}
            </button>
            <button
              type="button"
              onClick={() => setHistoryTab('rewards')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                historyTab === 'rewards'
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.wallet.approvedRewardsTab}
            </button>
            <button
              type="button"
              onClick={() => setHistoryTab('withdrawals')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                historyTab === 'withdrawals'
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.wallet.withdrawalHistoryTab}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-400">{t.common.loading}</div>
        ) : loadError ? (
          <div className="p-6 text-xs text-rose-300">{loadError}</div>
        ) : historyTab === 'withdrawals' ? (
          withdrawals.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              {t.withdrawals.noWithdrawals}
            </div>
          ) : (
            <div className="divide-y divide-slate-800/60">
              {withdrawals.map((wd) => (
                <div key={wd.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <PaymentMethodIcon method={wd.payoutMethod} size="sm" />
                    <div className="space-y-1 min-w-0">
                      <p className="font-mono text-sm font-semibold text-white tabular-nums">
                        {formatLkr(wd.amountLkr)}
                      </p>
                      <p className="text-xs text-slate-400 break-all">
                        {getMethodDisplayName(wd.payoutMethod, lang)} · {wd.accountDetails} ·{' '}
                        {formatDateTime(wd.createdAt)}
                      </p>
                      {wd.paymentReference && (
                        <p className="text-xs text-cyan-400 font-mono break-all">
                          {t.withdrawals.paymentRef}: {wd.paymentReference}
                        </p>
                      )}
                    </div>
                  </div>
                  <WithdrawalStatusLabel status={wd.status} label={t.statuses[wd.status]} />
                </div>
              ))}
            </div>
          )
        ) : displayedEntries.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">{t.wallet.noLedgerEntries}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800/80 text-xs text-slate-400">
                  <th className="py-3 px-6 font-medium">{t.wallet.dateCol}</th>
                  <th className="py-3 px-4 font-medium">{t.wallet.typeCol}</th>
                  <th className="py-3 px-4 font-medium">{t.wallet.descCol}</th>
                  <th className="py-3 px-6 font-medium text-right">{t.wallet.amountCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {displayedEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-900/40">
                    <td className="py-3 px-6 text-xs text-slate-400 tabular-nums whitespace-nowrap">
                      {formatDateTime(entry.createdAt)}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-300 whitespace-nowrap">
                      {entry.type.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-200">{entry.description}</td>
                    <td
                      className={`py-3 px-6 text-right font-mono tabular-nums font-medium whitespace-nowrap ${
                        entry.amountLkr >= 0 ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {entry.amountLkr >= 0 ? '+' : ''}
                      {formatLkr(entry.amountLkr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export function WithdrawalsPage() {
  const {
    navigate,
    lang,
    t,
    firebaseUser,
    profile,
    wallet,
    platformSettings,
    refreshAccount,
    refreshNotifications,
    showToast,
  } = useApp();

  const [withdrawals, setWithdrawals] = useState<WithdrawalItem[]>([]);
  const [paymentAccounts, setPaymentAccounts] = useState<PaymentAccountItem[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [showInlineManager, setShowInlineManager] = useState(false);

  const [loading, setLoading] = useState(true);
  const [amountLkr, setAmountLkr] = useState(platformSettings.minWithdrawalLkr);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedWithdrawalId, setSubmittedWithdrawalId] = useState<string | null>(null);

  const loadData = async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const [wdList, accounts] = await Promise.all([
        fetchUserWithdrawals(firebaseUser.uid),
        fetchUserPaymentAccounts(firebaseUser.uid),
        refreshAccount(),
      ]);
      setWithdrawals(wdList);
      setPaymentAccounts(accounts);
      if (accounts.length > 0) {
        const preferred = accounts.find((a) => a.isPreferred) || accounts[0];
        setSelectedAccountId((prev) =>
          accounts.some((a) => a.id === prev) ? prev : preferred.id
        );
      } else {
        setSelectedAccountId('');
      }
    } catch (err) {
      setFormError(formatUserError(err, 'Unable to load withdrawal details.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [firebaseUser]);

  const selectedAccount = useMemo(
    () => paymentAccounts.find((a) => a.id === selectedAccountId) || null,
    [paymentAccounts, selectedAccountId]
  );

  const selectedMethodMeta = selectedAccount
    ? PAYMENT_METHOD_CATALOG[selectedAccount.method]
    : null;
  const selectedMethodConfig = selectedAccount
    ? platformSettings.paymentMethodConfigs[selectedAccount.method]
    : null;
  const selectedMethodEnabled = selectedMethodConfig ? selectedMethodConfig.enabled : true;
  const effectiveMinLkr =
    selectedMethodConfig?.minWithdrawalLkr ??
    selectedMethodMeta?.defaultMinWithdrawalLkr ??
    platformSettings.minWithdrawalLkr;

  useEffect(() => {
    setAmountLkr((prev) => (prev < effectiveMinLkr ? effectiveMinLkr : prev));
  }, [effectiveMinLkr]);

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

  const available = wallet?.balanceLkr ?? 0;
  const pendingHold = wallet?.pendingWithdrawalLkr ?? 0;
  const hasActivePending = withdrawals.some((w) => w.status === 'pending');

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmittedWithdrawalId(null);

    if (hasActivePending) {
      setFormError(t.withdrawals.duplicatePendingNotice);
      return;
    }
    if (!selectedAccount) {
      setFormError(t.withdrawals.noSavedAccountsNotice);
      return;
    }
    if (!selectedMethodEnabled) {
      setFormError(t.withdrawals.methodDisabledNotice);
      return;
    }
    if (
      !Number.isFinite(amountLkr) ||
      amountLkr < effectiveMinLkr ||
      amountLkr > FIELD_LIMITS.withdrawalMaxLkr
    ) {
      setFormError(
        `Amount must be between ${formatLkr(effectiveMinLkr)} and ${formatLkr(
          FIELD_LIMITS.withdrawalMaxLkr
        )}.`
      );
      return;
    }
    if (amountLkr > available) {
      setFormError('Requested amount exceeds your available ledger balance.');
      return;
    }

    setConfirmModalOpen(true);
  };

  const handleConfirmWithdrawal = async () => {
    if (!selectedAccount) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const wdId = await requestWithdrawalAtomic({
        userId: firebaseUser.uid,
        userName: profile.displayName,
        amountLkr,
        paymentAccount: selectedAccount,
      });
      setConfirmModalOpen(false);
      setSubmittedWithdrawalId(wdId);
      showToast('Withdrawal request submitted for manual review.', 'success');
      await Promise.all([loadData(), refreshNotifications()]);
    } catch (err) {
      setConfirmModalOpen(false);
      setFormError(formatUserError(err, 'Unable to submit withdrawal request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {t.withdrawals.title}
          </h1>
          <p className="text-sm text-slate-400">{t.withdrawals.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowInlineManager((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Landmark className="w-4 h-4" />
          <span>{t.withdrawals.manageMethodsBtn}</span>
        </button>
      </div>

      {/* 3-Card Balance & Threshold Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.wallet.availableBalance}</p>
          <p className="text-xl font-mono font-semibold text-cyan-400 tabular-nums">
            {formatLkr(available)}
          </p>
        </div>
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.wallet.pendingPayouts}</p>
          <p className="text-xl font-mono font-semibold text-amber-300 tabular-nums">
            {formatLkr(pendingHold)}
          </p>
        </div>
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.paymentMethods.minLimitLabel}</p>
          <p className="text-xl font-mono font-semibold text-white tabular-nums">
            {formatLkr(effectiveMinLkr)}
          </p>
        </div>
      </div>

      {/* Manual Payout & Provider Availability Notice */}
      <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-300 leading-relaxed">{t.withdrawals.manualPayoutNotice}</p>
      </div>

      {/* Optional Inline Payment Methods Manager Drawer */}
      {showInlineManager && (
        <div className="bg-[#080E1C] border border-cyan-500/30 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-semibold text-cyan-300">{t.nav.paymentMethods}</span>
            <button
              type="button"
              onClick={() => setShowInlineManager(false)}
              className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.common.cancel}</span>
            </button>
          </div>
          <PaymentMethodsManager
            defaultOpenForm={paymentAccounts.length === 0}
            onAccountsChanged={(updated) => {
              setPaymentAccounts(updated);
              if (updated.length > 0 && !updated.some((a) => a.id === selectedAccountId)) {
                const pref = updated.find((a) => a.isPreferred) || updated[0];
                setSelectedAccountId(pref.id);
              }
            }}
          />
        </div>
      )}

      {hasActivePending && (
        <div className="bg-amber-950/35 border border-amber-500/40 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-200 leading-relaxed">
            {t.withdrawals.duplicatePendingNotice}
          </p>
        </div>
      )}

      {submittedWithdrawalId && (
        <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-xl p-4 flex items-start gap-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5 text-xs">
            <p className="font-semibold text-emerald-200">
              Withdrawal request submitted for manual administrator review.
            </p>
            <p className="font-mono text-emerald-300/90">Request ID: {submittedWithdrawalId}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Request Withdrawal Form */}
        <form
          onSubmit={handleReviewSubmit}
          className="lg:col-span-5 bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 space-y-5 h-fit"
        >
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
            <h2 className="font-display text-base font-semibold text-white">
              {t.withdrawals.requestFormTitle}
            </h2>
            <span className="font-mono text-sm font-semibold text-cyan-400 tabular-nums">
              {formatLkr(available)}
            </span>
          </div>

          {/* Saved Payment Accounts Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="block text-xs font-medium text-slate-300">
                {t.withdrawals.savedAccountLabel}
              </label>
              <button
                type="button"
                onClick={() => navigate({ page: 'payment-methods' })}
                className="text-[11px] text-cyan-400 hover:underline"
              >
                + {t.withdrawals.addMethodCta}
              </button>
            </div>

            {loading ? (
              <p className="text-xs text-slate-400">{t.common.loading}</p>
            ) : paymentAccounts.length === 0 ? (
              <div className="bg-[#050914] border border-slate-800 rounded-xl p-4 space-y-3">
                <p className="text-xs text-slate-400 leading-relaxed">
                  {t.withdrawals.noSavedAccountsNotice}
                </p>
                <button
                  type="button"
                  onClick={() => setShowInlineManager(true)}
                  className="w-full px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold transition-colors"
                >
                  {t.withdrawals.addMethodCta}
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-0.5">
                {paymentAccounts.map((acc) => {
                  const cfg = platformSettings.paymentMethodConfigs[acc.method];
                  const isEnabled = cfg ? cfg.enabled : true;
                  const minVal = cfg?.minWithdrawalLkr ?? platformSettings.minWithdrawalLkr;
                  const active = selectedAccountId === acc.id;

                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        setSelectedAccountId(acc.id);
                        setFormError(null);
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border flex items-start gap-3 transition-colors ${
                        active
                          ? 'bg-cyan-500/10 border-cyan-500 text-white'
                          : 'bg-[#050914] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <PaymentMethodIcon method={acc.method} size="sm" />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                          <span className="truncate">{getMethodDisplayName(acc.method, lang)}</span>
                          {acc.isPreferred && (
                            <Star className="w-3 h-3 text-cyan-400 fill-cyan-400 shrink-0" />
                          )}
                          {!isEnabled && (
                            <span className="text-[11px] text-rose-400">
                              · {t.paymentMethods.disabledTag}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 break-all">
                          {formatPaymentAccountSummary(acc.method, acc.details)}
                        </p>
                        <p className="text-[10px] text-slate-500 font-mono tabular-nums">
                          Min {formatLkr(minVal)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {selectedAccount && !selectedMethodEnabled && (
            <div className="bg-rose-950/40 border border-rose-500/40 rounded-lg p-3 text-xs text-rose-200">
              {t.withdrawals.methodDisabledNotice}
            </div>
          )}

          {/* Withdrawal Amount LKR */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="block text-xs font-medium text-slate-300">
                {t.withdrawals.amountLabel}
              </label>
              {available >= effectiveMinLkr && (
                <button
                  type="button"
                  onClick={() =>
                    setAmountLkr(Math.min(available, FIELD_LIMITS.withdrawalMaxLkr))
                  }
                  className="text-[11px] text-cyan-400 hover:underline font-mono"
                >
                  Max ({formatLkr(Math.min(available, FIELD_LIMITS.withdrawalMaxLkr))})
                </button>
              )}
            </div>
            <input
              type="number"
              min={effectiveMinLkr}
              max={FIELD_LIMITS.withdrawalMaxLkr}
              step="1"
              required
              disabled={paymentAccounts.length === 0 || hasActivePending}
              value={amountLkr}
              onChange={(e) => setAmountLkr(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-cyan-500 disabled:opacity-50"
            />
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Minimum: <span className="font-mono text-slate-200">{formatLkr(effectiveMinLkr)}</span>.{' '}
            {t.withdrawals.minWithdrawalHint}
          </p>

          {formError && (
            <div className="bg-rose-950/40 border border-rose-500/40 rounded-lg p-3 text-xs text-rose-200">
              {formError}
            </div>
          )}

          <button
            type="submit"
            disabled={
              submitting ||
              !selectedAccount ||
              !selectedMethodEnabled ||
              hasActivePending ||
              available < effectiveMinLkr
            }
            className="w-full px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors"
          >
            {submitting ? t.common.loading : t.withdrawals.submitRequestBtn}
          </button>
        </form>

        {/* Right: Withdrawal & Payment History */}
        <section className="lg:col-span-7 bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-hidden h-fit">
          <div className="px-6 py-4 border-b border-slate-800/80">
            <h2 className="font-display text-base font-semibold text-white">
              {t.withdrawals.historyTitle}
            </h2>
          </div>

          {loading ? (
            <div className="p-6 text-sm text-slate-400">{t.common.loading}</div>
          ) : withdrawals.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              {t.withdrawals.noWithdrawals}
            </div>
          ) : (
            <div className="divide-y divide-slate-800/70">
              {withdrawals.map((wd) => (
                <div key={wd.id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <PaymentMethodIcon method={wd.payoutMethod} size="md" />
                      <div className="min-w-0">
                        <p className="font-mono text-base font-semibold text-white tabular-nums">
                          {formatLkr(wd.amountLkr)}
                        </p>
                        <p className="text-xs text-slate-400">
                          {getMethodDisplayName(wd.payoutMethod, lang)}
                          <span aria-hidden="true"> · </span>
                          {formatDateTime(wd.createdAt)}
                        </p>
                      </div>
                    </div>
                    <WithdrawalStatusLabel status={wd.status} label={t.statuses[wd.status]} />
                  </div>

                  <p className="text-xs text-slate-300 break-all">{wd.accountDetails}</p>

                  <SnapshotDetailsList snapshot={wd.paymentDetailsSnapshot} />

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
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Withdrawal Confirmation Review Modal */}
      {confirmModalOpen && selectedAccount && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg bg-[#0C1322] border border-slate-700 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <PaymentMethodIcon method={selectedAccount.method} size="md" />
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    {t.withdrawals.reviewConfirmTitle}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {getMethodDisplayName(selectedAccount.method, lang)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmModalOpen(false)}
                className="text-slate-400 hover:text-white"
                aria-label="Close confirmation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {t.withdrawals.reviewConfirmNote}
            </p>

            <div className="bg-[#050914] border border-slate-800 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{t.withdrawals.amountLabel}</span>
                <span className="font-mono text-base font-bold text-cyan-400 tabular-nums">
                  {formatLkr(amountLkr)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Balance After Hold</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {formatLkr(Math.max(0, available - amountLkr))}
                </span>
              </div>
            </div>

            <SnapshotDetailsList snapshot={selectedAccount.details} />

            {(selectedMethodMeta?.isCrypto || selectedAccount.method === 'faucetpay') && (
              <div className="bg-amber-950/35 border border-amber-500/40 rounded-lg p-3.5 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-200 leading-relaxed">
                  {t.paymentMethods.cryptoWarning}
                </p>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmModalOpen(false)}
                className="px-4 py-2.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmWithdrawal}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 text-xs font-semibold transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{submitting ? t.common.loading : t.withdrawals.confirmAndSubmitBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
