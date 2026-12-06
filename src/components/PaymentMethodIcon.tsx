import React from 'react';
import { Landmark, Smartphone, Wallet } from 'lucide-react';
import { PAYMENT_METHOD_CATALOG } from '../lib/paymentMethods';
import { CanonicalPayoutMethod, PayoutMethod } from '../types';

export function PaymentMethodIcon({
  method,
  size = 'md',
}: {
  method: PayoutMethod;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeCls =
    size === 'sm' ? 'w-8 h-8 text-[10px]' : size === 'lg' ? 'w-11 h-11 text-xs' : 'w-9 h-9 text-[11px]';

  if (method === 'bank_transfer' || method === 'local_bank_transfer') {
    return (
      <span
        className={`${sizeCls} rounded-lg border border-cyan-500/35 bg-cyan-500/10 text-cyan-300 inline-flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <Landmark className="w-4 h-4" />
      </span>
    );
  }

  if (method === 'frimi') {
    return (
      <span
        className={`${sizeCls} rounded-lg border border-blue-500/35 bg-blue-500/10 text-blue-300 inline-flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <Wallet className="w-4 h-4" />
      </span>
    );
  }

  if (method === 'ez_cash' || method === 'mcash') {
    const colorCls =
      method === 'ez_cash'
        ? 'border-rose-500/35 bg-rose-500/10 text-rose-300'
        : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300';
    return (
      <span
        className={`${sizeCls} rounded-lg border ${colorCls} inline-flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <Smartphone className="w-4 h-4" />
      </span>
    );
  }

  const meta = PAYMENT_METHOD_CATALOG[method as CanonicalPayoutMethod];
  const hex = meta?.accentHex || '#06B6D4';

  // Crisp vector emblems & monograms for global wallets & coins
  return (
    <span
      className={`${sizeCls} rounded-lg border border-slate-700/80 bg-[#050914] inline-flex items-center justify-center shrink-0 font-mono font-bold tracking-tight`}
      style={{ color: hex, boxShadow: `inset 0 0 0 1px ${hex}26` }}
      aria-hidden="true"
    >
      {method === 'btc' ? (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
          <path d="M14.8 11.4c1-.5 1.7-1.4 1.5-2.7-.2-1.7-1.6-2.4-3.4-2.6V4h-1.4v2h-1.1V4H9v2H6.5v1.5h1c.6 0 .8.2.8.7v7.5c0 .4-.2.6-.7.6H6.5V18H9v2h1.4v-2h1.1v2h1.4v-2c2.4-.1 4.1-.8 4.4-3 .2-1.7-.6-2.9-2.5-3.6zm-4.4-4h1.7c1 0 1.9.3 1.9 1.3 0 1.1-.9 1.4-1.9 1.4h-1.7V7.4zm2 8.9h-2v-3.2h2c1.2 0 2.3.3 2.3 1.6 0 1.3-1 1.6-2.3 1.6z" />
        </svg>
      ) : method === 'eth' ? (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
          <path d="M12 2 5.5 12.2 12 16l6.5-3.8L12 2zm0 15.4L5.5 13.6 12 22l6.5-8.4L12 17.4z" />
        </svg>
      ) : method === 'usdt' ? (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
          <path d="M6 5h12v3h-4.5v2.2c2.7.2 4.7.8 4.7 1.6s-2 1.4-4.7 1.6V19h-3v-5.6c-2.7-.2-4.7-.8-4.7-1.6s2-1.4 4.7-1.6V8H6V5zm6 6.2c-2.3 0-3.8.4-3.8.7s1.5.7 3.8.7 3.8-.4 3.8-.7-1.5-.7-3.8-.7z" />
        </svg>
      ) : (
        <span>{meta?.shortCode || method.slice(0, 3).toUpperCase()}</span>
      )}
    </span>
  );
}
