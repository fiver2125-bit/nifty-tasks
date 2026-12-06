import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Plus,
  ShieldAlert,
  Star,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatPaymentAccountSummary,
  getMethodDisplayName,
  PAYMENT_METHOD_CATALOG,
  PaymentMethodGroup,
} from '../lib/paymentMethods';
import { formatLkr, formatUserError } from '../lib/utils';
import {
  deletePaymentAccount,
  fetchUserPaymentAccounts,
  savePaymentAccount,
  setPreferredPaymentAccount,
} from '../services/firestoreService';
import {
  CANONICAL_PAYOUT_METHODS,
  CanonicalPayoutMethod,
  FIELD_LIMITS,
  PaymentAccountDetailsMap,
  PaymentAccountItem,
} from '../types';
import { PaymentMethodIcon } from './PaymentMethodIcon';

const CRYPTO_METHODS: CanonicalPayoutMethod[] = ['usdt', 'btc', 'eth', 'ltc', 'doge'];

export function PaymentMethodsManager({
  onAccountsChanged,
  defaultOpenForm = false,
}: {
  onAccountsChanged?: (accounts: PaymentAccountItem[]) => void;
  defaultOpenForm?: boolean;
}) {
  const { t, lang, firebaseUser, platformSettings, showToast } = useApp();

  const [accounts, setAccounts] = useState<PaymentAccountItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(defaultOpenForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [selectedMethod, setSelectedMethod] = useState<CanonicalPayoutMethod>('payoneer');
  const [details, setDetails] = useState<PaymentAccountDetailsMap>({});
  const [confirmWalletAddress, setConfirmWalletAddress] = useState('');
  const [isPreferred, setIsPreferred] = useState(true);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadAccounts = async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const list = await fetchUserPaymentAccounts(firebaseUser.uid);
      setAccounts(list);
      onAccountsChanged?.(list);
      if (list.length === 0 && defaultOpenForm) {
        setShowForm(true);
      }
    } catch (err) {
      setFormError(formatUserError(err, 'Unable to load saved payment accounts.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, [firebaseUser]);

  const methodMeta = PAYMENT_METHOD_CATALOG[selectedMethod];
  const methodCfg = platformSettings.paymentMethodConfigs[selectedMethod];

  const resetFormToMethod = (method: CanonicalPayoutMethod) => {
    const meta = PAYMENT_METHOD_CATALOG[method];
    setSelectedMethod(method);
    setEditingId(null);
    setFormError(null);
    setConfirmWalletAddress('');
    setIsPreferred(accounts.length === 0);
    if (meta.isCrypto && meta.confirmedNetworks?.length) {
      setDetails({
        coin: meta.coinSymbol || method.toUpperCase(),
        network: meta.confirmedNetworks[0].id,
      });
    } else if (method === 'faucetpay') {
      setDetails({ coin: 'USDT', network: 'FaucetPay Instant' });
    } else {
      setDetails({});
    }
  };

  const handleEditAccount = (acc: PaymentAccountItem) => {
    setEditingId(acc.id);
    setSelectedMethod(acc.method);
    setDetails({ ...acc.details });
    setConfirmWalletAddress(acc.details.walletAddress || '');
    setIsPreferred(acc.isPreferred);
    setShowForm(true);
    setFormError(null);
    setSuccessMsg(null);
  };

  const handleFieldChange = (key: string, value: string) => {
    setDetails((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setFormError(null);
    setSuccessMsg(null);
    setSaving(true);

    try {
      await savePaymentAccount({
        userId: firebaseUser.uid,
        accountId: editingId || undefined,
        method: selectedMethod,
        details,
        confirmWalletAddress: methodMeta.isCrypto ? confirmWalletAddress : undefined,
        isPreferred,
        existingAccounts: accounts,
      });
      setSuccessMsg(t.paymentMethods.savedSuccess);
      showToast(t.paymentMethods.savedSuccess, 'success');
      setShowForm(false);
      setEditingId(null);
      await loadAccounts();
    } catch (err) {
      setFormError(formatUserError(err, 'Unable to save payment account.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSetPreferred = async (accountId: string) => {
    setSaving(true);
    try {
      await setPreferredPaymentAccount(accountId, accounts);
      showToast('Preferred withdrawal method updated.', 'success');
      await loadAccounts();
    } catch (err) {
      setFormError(formatUserError(err, 'Unable to set preferred method.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (accountId: string) => {
    setSaving(true);
    try {
      await deletePaymentAccount(accountId);
      setConfirmDeleteId(null);
      showToast(t.paymentMethods.removedSuccess, 'info');
      await loadAccounts();
    } catch (err) {
      setFormError(formatUserError(err, 'Unable to delete payment account.'));
    } finally {
      setSaving(false);
    }
  };

  const groupedMethods = useMemo(() => {
    const groups: Record<PaymentMethodGroup, CanonicalPayoutMethod[]> = {
      global_wallet: [],
      crypto: [],
      local: [],
    };
    for (const m of CANONICAL_PAYOUT_METHODS) {
      groups[PAYMENT_METHOD_CATALOG[m].group].push(m);
    }
    return groups;
  }, []);

  if (!firebaseUser) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            {t.paymentMethods.title}
          </h2>
          <p className="text-sm text-slate-400">{t.paymentMethods.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm && !editingId) {
              setShowForm(false);
            } else {
              resetFormToMethod(selectedMethod);
              setShowForm(true);
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t.paymentMethods.addNewTitle}</span>
        </button>
      </div>

      {/* Security & Country Eligibility Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#0C1322] border border-cyan-500/30 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-300 leading-relaxed">
            {t.paymentMethods.availabilityNotice}
          </p>
        </div>
        <div className="bg-[#0C1322] border border-emerald-500/30 rounded-xl p-4 flex items-start gap-3">
          <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-300 leading-relaxed">
            {t.paymentMethods.securityNotice}
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-lg p-3.5 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Saved Payment Accounts List */}
      <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-slate-400">{t.common.loading}</div>
        ) : accounts.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm text-slate-400">{t.paymentMethods.savedEmpty}</p>
            {!showForm && (
              <button
                type="button"
                onClick={() => {
                  resetFormToMethod('payoneer');
                  setShowForm(true);
                }}
                className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold"
              >
                {t.paymentMethods.addNewTitle}
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {accounts.map((acc) => {
              const cfg = platformSettings.paymentMethodConfigs[acc.method];
              const isEnabled = cfg ? cfg.enabled : true;
              const minLkr = cfg?.minWithdrawalLkr ?? platformSettings.minWithdrawalLkr;

              return (
                <div
                  key={acc.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <PaymentMethodIcon method={acc.method} size="md" />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-white">
                        <span>{getMethodDisplayName(acc.method, lang)}</span>
                        {acc.isPreferred && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400">
                            <Star className="w-3.5 h-3.5 fill-cyan-400" />
                            <span>{t.paymentMethods.preferredBadge}</span>
                          </span>
                        )}
                        {!isEnabled && (
                          <span className="text-xs font-medium text-rose-400">
                            · {t.paymentMethods.disabledTag}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-300 break-all">
                        {formatPaymentAccountSummary(acc.method, acc.details)}
                      </p>
                      <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                        {t.paymentMethods.minLimitLabel}: {formatLkr(minLkr)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!acc.isPreferred && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleSetPreferred(acc.id)}
                        className="px-3 py-1.5 rounded-lg border border-slate-700 hover:border-cyan-500 text-xs text-slate-200 transition-colors"
                      >
                        {t.paymentMethods.setPreferredBtn}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleEditAccount(acc)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-cyan-500 text-xs text-slate-200 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{t.paymentMethods.editBtn}</span>
                    </button>

                    {confirmDeleteId === acc.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleDelete(acc.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                        >
                          {t.common.confirm}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-700 text-slate-300 text-xs"
                        >
                          {t.common.cancel}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => setConfirmDeleteId(acc.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/30 text-rose-300 hover:bg-rose-500/10 text-xs transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.paymentMethods.removeBtn}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Payment Account Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
            <h3 className="font-display text-lg font-semibold text-white">
              {editingId ? t.paymentMethods.editTitle : t.paymentMethods.addNewTitle}
            </h3>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="text-xs text-slate-400 hover:text-white"
            >
              {t.paymentMethods.cancelEditBtn}
            </button>
          </div>

          {/* 14-Method Selector Grid */}
          <div className="space-y-4">
            <label className="block text-xs font-semibold text-slate-300">
              {t.paymentMethods.selectMethodLabel}
            </label>

            {(
              [
                ['global_wallet', t.paymentMethods.globalWalletsGroup],
                ['crypto', t.paymentMethods.cryptoGroup],
                ['local', t.paymentMethods.localGroup],
              ] as [PaymentMethodGroup, string][]
            ).map(([groupKey, groupTitle]) => (
              <div key={groupKey} className="space-y-2">
                <p className="text-xs text-slate-400">{groupTitle}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {groupedMethods[groupKey].map((mKey) => {
                    const meta = PAYMENT_METHOD_CATALOG[mKey];
                    const cfg = platformSettings.paymentMethodConfigs[mKey];
                    const isEnabled = cfg ? cfg.enabled : true;
                    const minVal = cfg?.minWithdrawalLkr ?? meta.defaultMinWithdrawalLkr;
                    const active = selectedMethod === mKey;

                    return (
                      <button
                        key={mKey}
                        type="button"
                        disabled={!isEnabled && !editingId}
                        onClick={() => resetFormToMethod(mKey)}
                        className={`text-left p-3 rounded-xl border flex items-center gap-3 transition-colors ${
                          active
                            ? 'bg-cyan-500/10 border-cyan-500 text-white'
                            : !isEnabled
                            ? 'bg-[#050914]/50 border-slate-800/60 text-slate-500 opacity-60 cursor-not-allowed'
                            : 'bg-[#050914] border-slate-800 text-slate-200 hover:border-slate-700'
                        }`}
                      >
                        <PaymentMethodIcon method={mKey} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold truncate">
                            {getMethodDisplayName(mKey, lang)}
                          </p>
                          <p className="text-[11px] text-slate-400 font-mono tabular-nums truncate">
                            {isEnabled ? `Min ${formatLkr(minVal)}` : t.paymentMethods.disabledTag}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Method-Specific Eligibility Hint */}
          <div className="bg-[#050914] border border-slate-800 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <PaymentMethodIcon method={selectedMethod} size="sm" />
                <span className="text-sm font-semibold text-white">
                  {getMethodDisplayName(selectedMethod, lang)}
                </span>
              </div>
              <span className="text-xs font-mono text-cyan-400 tabular-nums">
                {t.paymentMethods.minLimitLabel}:{' '}
                {formatLkr(methodCfg?.minWithdrawalLkr ?? methodMeta.defaultMinWithdrawalLkr)}
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {lang === 'si' ? methodMeta.eligibilityHintSi : methodMeta.eligibilityHintEn}
            </p>
          </div>

          {/* Method-Specific Form Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {selectedMethod === 'payoneer' && (
              <>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.email}
                  </label>
                  <input
                    type="email"
                    required
                    value={details.email || ''}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    maxLength={FIELD_LIMITS.paymentFieldMax}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.accountHolderName}
                  </label>
                  <input
                    type="text"
                    required
                    value={details.accountHolderName || ''}
                    onChange={(e) => handleFieldChange('accountHolderName', e.target.value)}
                    maxLength={FIELD_LIMITS.paymentFieldMax}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.customerId}
                  </label>
                  <input
                    type="text"
                    value={details.customerId || ''}
                    onChange={(e) => handleFieldChange('customerId', e.target.value)}
                    maxLength={60}
                    placeholder="Optional Customer ID"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </>
            )}

            {selectedMethod === 'faucetpay' && (
              <>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.usernameOrEmail}
                  </label>
                  <input
                    type="text"
                    required
                    value={details.usernameOrEmail || ''}
                    onChange={(e) => handleFieldChange('usernameOrEmail', e.target.value)}
                    maxLength={FIELD_LIMITS.paymentFieldMax}
                    placeholder="email@example.com or faucet_user"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.faucetCoin}
                  </label>
                  <select
                    value={details.coin || 'USDT'}
                    onChange={(e) => handleFieldChange('coin', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  >
                    {(methodMeta.faucetPayCoins || ['USDT']).map((coin) => (
                      <option key={coin} value={coin}>
                        {coin} (FaucetPay Instant)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.payoutNote}
                  </label>
                  <input
                    type="text"
                    required
                    value={details.payoutNote || ''}
                    onChange={(e) => handleFieldChange('payoutNote', e.target.value)}
                    maxLength={FIELD_LIMITS.paymentFieldMax}
                    placeholder="Linked FaucetPay coin deposit address or payout email confirmation"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </>
            )}

            {(selectedMethod === 'skrill' || selectedMethod === 'paypal') && (
              <>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.email}
                  </label>
                  <input
                    type="email"
                    required
                    value={details.email || ''}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    maxLength={FIELD_LIMITS.paymentFieldMax}
                    placeholder="account@example.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.accountHolderName}
                  </label>
                  <input
                    type="text"
                    required
                    value={details.accountHolderName || ''}
                    onChange={(e) => handleFieldChange('accountHolderName', e.target.value)}
                    maxLength={FIELD_LIMITS.paymentFieldMax}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </>
            )}

            {selectedMethod === 'binance_pay' && (
              <>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.binancePayId}
                  </label>
                  <input
                    type="text"
                    required
                    value={details.payId || ''}
                    onChange={(e) => handleFieldChange('payId', e.target.value)}
                    maxLength={40}
                    placeholder="e.g. 248910324"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.emailOrPhone}
                  </label>
                  <input
                    type="text"
                    required
                    value={details.emailOrPhone || ''}
                    onChange={(e) => handleFieldChange('emailOrPhone', e.target.value)}
                    maxLength={FIELD_LIMITS.paymentFieldMax}
                    placeholder="Registered email or +947..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.accountHolderName}
                  </label>
                  <input
                    type="text"
                    required
                    value={details.accountHolderName || ''}
                    onChange={(e) => handleFieldChange('accountHolderName', e.target.value)}
                    maxLength={FIELD_LIMITS.paymentFieldMax}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </>
            )}

            {selectedMethod === 'perfect_money' && (
              <>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.perfectMoneyId}
                  </label>
                  <input
                    type="text"
                    required
                    value={details.accountId || ''}
                    onChange={(e) => handleFieldChange('accountId', e.target.value)}
                    maxLength={24}
                    placeholder="U12345678"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.accountHolderName}
                  </label>
                  <input
                    type="text"
                    required
                    value={details.accountHolderName || ''}
                    onChange={(e) => handleFieldChange('accountHolderName', e.target.value)}
                    maxLength={FIELD_LIMITS.paymentFieldMax}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </>
            )}

            {methodMeta.isCrypto && (
              <>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">Coin</label>
                  <select
                    value={selectedMethod}
                    disabled={Boolean(editingId)}
                    onChange={(e) => resetFormToMethod(e.target.value as CanonicalPayoutMethod)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500 disabled:opacity-60"
                  >
                    {CRYPTO_METHODS.map((c) => {
                      const cCfg = platformSettings.paymentMethodConfigs[c];
                      return (
                        <option key={c} value={c} disabled={cCfg && !cCfg.enabled}>
                          {getMethodDisplayName(c, lang)}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.network}
                  </label>
                  <select
                    required
                    value={details.network || ''}
                    onChange={(e) => handleFieldChange('network', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  >
                    {(methodMeta.confirmedNetworks || []).map((net) => (
                      <option key={net.id} value={net.id}>
                        {net.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.walletAddress}
                  </label>
                  <input
                    type="text"
                    required
                    value={details.walletAddress || ''}
                    onChange={(e) => handleFieldChange('walletAddress', e.target.value)}
                    maxLength={FIELD_LIMITS.paymentFieldMax}
                    placeholder="Paste destination wallet address"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.confirmWalletAddress}
                  </label>
                  <input
                    type="text"
                    required
                    value={confirmWalletAddress}
                    onChange={(e) => setConfirmWalletAddress(e.target.value)}
                    maxLength={FIELD_LIMITS.paymentFieldMax}
                    placeholder="Re-enter destination wallet address to confirm"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="sm:col-span-2 bg-amber-950/30 border border-amber-500/40 rounded-lg p-3.5 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-200 leading-relaxed">
                    {t.paymentMethods.cryptoWarning}
                  </p>
                </div>
              </>
            )}

            {selectedMethod === 'local_bank_transfer' && (
              <>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.bankName}
                  </label>
                  <input
                    type="text"
                    required
                    value={details.bankName || ''}
                    onChange={(e) => handleFieldChange('bankName', e.target.value)}
                    maxLength={100}
                    placeholder="e.g. Commercial Bank of Ceylon"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.accountHolderName}
                  </label>
                  <input
                    type="text"
                    required
                    value={details.accountHolderName || ''}
                    onChange={(e) => handleFieldChange('accountHolderName', e.target.value)}
                    maxLength={100}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.accountNumber}
                  </label>
                  <input
                    type="text"
                    required
                    value={details.accountNumber || ''}
                    onChange={(e) => handleFieldChange('accountNumber', e.target.value)}
                    maxLength={40}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.branch}
                  </label>
                  <input
                    type="text"
                    required
                    value={details.branch || ''}
                    onChange={(e) => handleFieldChange('branch', e.target.value)}
                    maxLength={80}
                    placeholder="e.g. Colombo Fort"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.swiftCode}
                  </label>
                  <input
                    type="text"
                    value={details.swiftCode || ''}
                    onChange={(e) => handleFieldChange('swiftCode', e.target.value)}
                    maxLength={15}
                    placeholder="Optional e.g. CCEYLKLX"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </>
            )}

            {(selectedMethod === 'ez_cash' || selectedMethod === 'mcash') && (
              <>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.mobileNumber}
                  </label>
                  <input
                    type="tel"
                    required
                    value={details.mobileNumber || ''}
                    onChange={(e) => handleFieldChange('mobileNumber', e.target.value)}
                    maxLength={20}
                    placeholder="0771234567"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    {t.paymentMethods.fields.accountHolderName}
                  </label>
                  <input
                    type="text"
                    required
                    value={details.accountHolderName || ''}
                    onChange={(e) => handleFieldChange('accountHolderName', e.target.value)}
                    maxLength={100}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </>
            )}
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={isPreferred}
              onChange={(e) => setIsPreferred(e.target.checked)}
              className="rounded border-slate-700 bg-[#050914] text-cyan-500"
            />
            <span>{t.paymentMethods.fields.setPreferredCheckbox}</span>
          </label>

          {formError && (
            <div className="bg-rose-950/40 border border-rose-500/40 rounded-lg p-3 text-xs text-rose-200">
              {formError}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 text-sm font-semibold transition-colors"
            >
              {saving ? t.common.loading : t.paymentMethods.saveAccountBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="px-4 py-2.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:text-white"
            >
              {t.paymentMethods.cancelEditBtn}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
