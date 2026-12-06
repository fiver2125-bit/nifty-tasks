import {
  CANONICAL_PAYOUT_METHODS,
  CanonicalPayoutMethod,
  FIELD_LIMITS,
  PaymentAccountDetailsMap,
  PaymentMethodConfigMap,
  PayoutMethod,
} from '../types';

export type PaymentMethodGroup = 'global_wallet' | 'crypto' | 'local';

export interface CryptoNetworkOption {
  id: string;
  label: string;
  noteEn: string;
  noteSi: string;
}

export interface PaymentMethodMeta {
  id: CanonicalPayoutMethod;
  nameEn: string;
  nameSi: string;
  group: PaymentMethodGroup;
  shortCode: string;
  accentHex: string;
  defaultMinWithdrawalLkr: number;
  isCrypto: boolean;
  coinSymbol?: string;
  confirmedNetworks?: CryptoNetworkOption[];
  faucetPayCoins?: string[];
  eligibilityHintEn: string;
  eligibilityHintSi: string;
}

export const PAYMENT_METHOD_CATALOG: Record<CanonicalPayoutMethod, PaymentMethodMeta> = {
  payoneer: {
    id: 'payoneer',
    nameEn: 'Payoneer',
    nameSi: 'Payoneer (පේයනියර්)',
    group: 'global_wallet',
    shortCode: 'PY',
    accentHex: '#FF4800',
    defaultMinWithdrawalLkr: 2500,
    isCrypto: false,
    eligibilityHintEn: 'Requires an active, verified Payoneer receiving account eligible in your country.',
    eligibilityHintSi: 'ඔබගේ රටේ වලංගු සහ සත්‍යාපිත Payoneer ගිණුමක් තිබිය යුතුය.',
  },
  faucetpay: {
    id: 'faucetpay',
    nameEn: 'FaucetPay',
    nameSi: 'FaucetPay (ෆෝසෙට්පේ)',
    group: 'global_wallet',
    shortCode: 'FP',
    accentHex: '#2563EB',
    defaultMinWithdrawalLkr: 300,
    isCrypto: false,
    faucetPayCoins: ['USDT', 'BTC', 'ETH', 'LTC', 'DOGE', 'TRX', 'BNB', 'SOL'],
    eligibilityHintEn: 'Only FaucetPay-supported coins listed below are enabled. Account email/username must be active.',
    eligibilityHintSi: 'පහත දැක්වෙන FaucetPay සහාය දක්වන කාසි පමණක් භාවිතා කළ හැක.',
  },
  skrill: {
    id: 'skrill',
    nameEn: 'Skrill',
    nameSi: 'Skrill (ස්ක්‍රිල්)',
    group: 'global_wallet',
    shortCode: 'SK',
    accentHex: '#811E68',
    defaultMinWithdrawalLkr: 1500,
    isCrypto: false,
    eligibilityHintEn: 'Requires a verified Skrill wallet email. Availability depends on regional provider rules.',
    eligibilityHintSi: 'සත්‍යාපිත Skrill විද්‍යුත් තැපෑලක් අවශ්‍ය වේ. කලාපීය සීමාවන් අදාළ විය හැක.',
  },
  paypal: {
    id: 'paypal',
    nameEn: 'PayPal',
    nameSi: 'PayPal (පේපෑල්)',
    group: 'global_wallet',
    shortCode: 'PP',
    accentHex: '#0070BA',
    defaultMinWithdrawalLkr: 1500,
    isCrypto: false,
    eligibilityHintEn: 'Note: PayPal receiving capability depends on country restrictions. Ensure your PayPal account can receive funds.',
    eligibilityHintSi: 'සටහන: PayPal මුදල් ලැබීමේ හැකියාව රට අනුව වෙනස් වේ. මුදල් ලැබිය හැකි ගිණුමක්ම භාවිතා කරන්න.',
  },
  binance_pay: {
    id: 'binance_pay',
    nameEn: 'Binance Pay',
    nameSi: 'Binance Pay (බයිනෑන්ස් පේ)',
    group: 'global_wallet',
    shortCode: 'BP',
    accentHex: '#F0B90B',
    defaultMinWithdrawalLkr: 500,
    isCrypto: false,
    eligibilityHintEn: 'Provide your Binance Pay ID only. Never share Binance passwords, API secrets, or OTP codes.',
    eligibilityHintSi: 'ඔබගේ Binance Pay ID පමණක් ලබා දෙන්න. කිසිවිටෙකත් මුරපද හෝ OTP ලබා නොදෙන්න.',
  },
  perfect_money: {
    id: 'perfect_money',
    nameEn: 'Perfect Money',
    nameSi: 'Perfect Money',
    group: 'global_wallet',
    shortCode: 'PM',
    accentHex: '#DC2626',
    defaultMinWithdrawalLkr: 1000,
    isCrypto: false,
    eligibilityHintEn: 'Enter your verified Perfect Money USD/EUR account ID (e.g. U12345678) where supported.',
    eligibilityHintSi: 'සත්‍යාපිත Perfect Money ගිණුම් අංකය (උදා: U12345678) නිවැරදිව ඇතුළත් කරන්න.',
  },
  usdt: {
    id: 'usdt',
    nameEn: 'USDT (Tether)',
    nameSi: 'USDT (ටෙතර්)',
    group: 'crypto',
    shortCode: 'USDT',
    accentHex: '#26A17B',
    defaultMinWithdrawalLkr: 1000,
    isCrypto: true,
    coinSymbol: 'USDT',
    confirmedNetworks: [
      { id: 'TRC20', label: 'Tron (TRC20)', noteEn: 'Standard low-fee Tron network', noteSi: 'අඩු ගාස්තු Tron ජාලය' },
      { id: 'BEP20', label: 'BNB Smart Chain (BEP20)', noteEn: 'BSC / BEP20 compatible wallet only', noteSi: 'BEP20 පසුම්බි සඳහා පමණි' },
      { id: 'ERC20', label: 'Ethereum (ERC20)', noteEn: 'Ethereum mainnet ERC20', noteSi: 'Ethereum ERC20 ජාලය' },
      { id: 'Polygon', label: 'Polygon (PoS)', noteEn: 'Polygon mainnet USDT', noteSi: 'Polygon ප්‍රධාන ජාලය' },
      { id: 'Solana', label: 'Solana (SPL)', noteEn: 'Solana SPL USDT address', noteSi: 'Solana SPL ලිපිනය' },
    ],
    eligibilityHintEn: 'Only provider-confirmed USDT networks are enabled. Double-check both wallet address and network.',
    eligibilityHintSi: 'සහතික කළ USDT ජාල පමණක් සක්‍රීය කර ඇත. ලිපිනය සහ ජාලය දෙවරක් පරීක්ෂා කරන්න.',
  },
  btc: {
    id: 'btc',
    nameEn: 'Bitcoin (BTC)',
    nameSi: 'Bitcoin (BTC)',
    group: 'crypto',
    shortCode: 'BTC',
    accentHex: '#F7931A',
    defaultMinWithdrawalLkr: 2500,
    isCrypto: true,
    coinSymbol: 'BTC',
    confirmedNetworks: [
      { id: 'Bitcoin', label: 'Bitcoin Mainnet (BTC)', noteEn: 'Native SegWit (bc1...) or Legacy (1.../3...) BTC address', noteSi: 'සැබෑ Bitcoin ප්‍රධාන ජාලය පමණි' },
    ],
    eligibilityHintEn: 'Supports Bitcoin Mainnet only. Do not paste wrapped BTC (ERC20/BEP20) addresses.',
    eligibilityHintSi: 'Bitcoin ප්‍රධාන ජාලය සඳහා පමණි. ERC20/BEP20 ලිපින ඇතුළත් නොකරන්න.',
  },
  eth: {
    id: 'eth',
    nameEn: 'Ethereum (ETH)',
    nameSi: 'Ethereum (ETH)',
    group: 'crypto',
    shortCode: 'ETH',
    accentHex: '#627EEA',
    defaultMinWithdrawalLkr: 2500,
    isCrypto: true,
    coinSymbol: 'ETH',
    confirmedNetworks: [
      { id: 'ERC20', label: 'Ethereum Mainnet (ERC20)', noteEn: 'Standard Ethereum L1 (0x...)', noteSi: 'Ethereum ප්‍රධාන ජාලය' },
      { id: 'Arbitrum One', label: 'Arbitrum One', noteEn: 'Arbitrum L2 ETH deposit address', noteSi: 'Arbitrum L2 ජාලය' },
      { id: 'Base', label: 'Base Mainnet', noteEn: 'Base L2 ETH deposit address', noteSi: 'Base L2 ජාලය' },
    ],
    eligibilityHintEn: 'Select the exact Ethereum network supported by your receiving wallet.',
    eligibilityHintSi: 'ඔබගේ පසුම්බිය සහාය දක්වන නිවැරදි Ethereum ජාලය තෝරන්න.',
  },
  ltc: {
    id: 'ltc',
    nameEn: 'Litecoin (LTC)',
    nameSi: 'Litecoin (LTC)',
    group: 'crypto',
    shortCode: 'LTC',
    accentHex: '#345D9D',
    defaultMinWithdrawalLkr: 500,
    isCrypto: true,
    coinSymbol: 'LTC',
    confirmedNetworks: [
      { id: 'Litecoin', label: 'Litecoin Mainnet (LTC)', noteEn: 'Standard ltc1 / L / M address', noteSi: 'Litecoin ප්‍රධාන ජාලය' },
    ],
    eligibilityHintEn: 'Only Litecoin Mainnet addresses are accepted.',
    eligibilityHintSi: 'Litecoin ප්‍රධාන ජාල ලිපින පමණක් පිළිගැනේ.',
  },
  doge: {
    id: 'doge',
    nameEn: 'Dogecoin (DOGE)',
    nameSi: 'Dogecoin (DOGE)',
    group: 'crypto',
    shortCode: 'DOGE',
    accentHex: '#C2A633',
    defaultMinWithdrawalLkr: 500,
    isCrypto: true,
    coinSymbol: 'DOGE',
    confirmedNetworks: [
      { id: 'Dogecoin', label: 'Dogecoin Mainnet (DOGE)', noteEn: 'Native Dogecoin D... address', noteSi: 'Dogecoin ප්‍රධාන ජාලය' },
    ],
    eligibilityHintEn: 'Only native Dogecoin Mainnet addresses are supported.',
    eligibilityHintSi: 'Dogecoin ප්‍රධාන ජාල ලිපින පමණක් පිළිගැනේ.',
  },
  local_bank_transfer: {
    id: 'local_bank_transfer',
    nameEn: 'Local Bank Transfer',
    nameSi: 'දේශීය බැංකු හුවමාරුව',
    group: 'local',
    shortCode: 'BANK',
    accentHex: '#06B6D4',
    defaultMinWithdrawalLkr: 500,
    isCrypto: false,
    eligibilityHintEn: 'Sri Lankan commercial bank accounts (SLIPS / CEFTS manual payout). Include SWIFT if outside Sri Lanka.',
    eligibilityHintSi: 'ශ්‍රී ලංකාවේ බැංකු ගිණුම් සඳහා (SLIPS/CEFTS). අවශ්‍ය නම් SWIFT කේතය සඳහන් කරන්න.',
  },
  ez_cash: {
    id: 'ez_cash',
    nameEn: 'eZ Cash',
    nameSi: 'eZ Cash (ඩයලොග්)',
    group: 'local',
    shortCode: 'eZ',
    accentHex: '#E11D48',
    defaultMinWithdrawalLkr: 500,
    isCrypto: false,
    eligibilityHintEn: 'Active Dialog / Hutch registered eZ Cash mobile wallet in Sri Lanka.',
    eligibilityHintSi: 'ලියාපදිංචි කළ සක්‍රීය Dialog / Hutch eZ Cash ජංගම අංකයක් විය යුතුය.',
  },
  mcash: {
    id: 'mcash',
    nameEn: 'mCash',
    nameSi: 'mCash (මොබිටෙල්)',
    group: 'local',
    shortCode: 'mC',
    accentHex: '#10B981',
    defaultMinWithdrawalLkr: 500,
    isCrypto: false,
    eligibilityHintEn: 'Active SLT-Mobitel registered mCash mobile wallet in Sri Lanka.',
    eligibilityHintSi: 'ලියාපදිංචි කළ සක්‍රීය SLT-Mobitel mCash ජංගම අංකයක් විය යුතුය.',
  },
};

export function getDefaultPaymentMethodConfigs(): PaymentMethodConfigMap {
  const configs = {} as PaymentMethodConfigMap;
  for (const method of CANONICAL_PAYOUT_METHODS) {
    configs[method] = {
      enabled: true,
      minWithdrawalLkr: PAYMENT_METHOD_CATALOG[method].defaultMinWithdrawalLkr,
    };
  }
  return configs;
}

export function mergePaymentMethodConfigs(
  raw?: Partial<Record<string, Partial<{ enabled: unknown; minWithdrawalLkr: unknown }>>>
): PaymentMethodConfigMap {
  const defaults = getDefaultPaymentMethodConfigs();
  if (!raw || typeof raw !== 'object') return defaults;

  for (const method of CANONICAL_PAYOUT_METHODS) {
    const entry = raw[method];
    if (entry && typeof entry === 'object') {
      const enabled = typeof entry.enabled === 'boolean' ? entry.enabled : defaults[method].enabled;
      const rawMin = entry.minWithdrawalLkr;
      const minWithdrawalLkr =
        typeof rawMin === 'number' &&
        Number.isFinite(rawMin) &&
        rawMin >= FIELD_LIMITS.withdrawalMinLkr &&
        rawMin <= FIELD_LIMITS.withdrawalMaxLkr
          ? Math.round(rawMin)
          : defaults[method].minWithdrawalLkr;
      defaults[method] = { enabled, minWithdrawalLkr };
    }
  }
  return defaults;
}

export function getMethodDisplayName(method: PayoutMethod, lang: 'en' | 'si'): string {
  if (method === 'bank_transfer') {
    return lang === 'si' ? 'බැංකු හුවමාරුව (පැරණි)' : 'Bank Transfer (Legacy)';
  }
  if (method === 'frimi') {
    return 'FriMi (Legacy)';
  }
  const meta = PAYMENT_METHOD_CATALOG[method];
  if (!meta) return method;
  return lang === 'si' ? meta.nameSi : meta.nameEn;
}

const SECRET_KEY_RE =
  /(password|passcode|pin\s*code|otp|seed\s*phrase|mnemonic|private\s*key|secret\s*key|recovery\s*phrase)/i;
const HEX_PRIVATE_KEY_RE = /\b(0x)?[a-fA-F0-9]{64}\b/;

export function containsSensitiveSecretInput(values: string[]): boolean {
  for (const val of values) {
    const trimmed = val.trim();
    if (!trimmed) continue;
    if (SECRET_KEY_RE.test(trimmed)) return true;
    // Allow normal TXIDs? This check runs on saved account fields (name/email/wallet address)
    if (HEX_PRIVATE_KEY_RE.test(trimmed) && !trimmed.startsWith('0x')) {
      return true;
    }
    const words = trimmed.split(/\s+/);
    if (words.length === 12 || words.length === 24) {
      return true;
    }
  }
  return false;
}

export function isValidEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidCryptoAddress(address: string, coin: CanonicalPayoutMethod, network: string): boolean {
  const trimmed = address.trim();
  if (trimmed.length < 20 || trimmed.length > 120 || /\s/.test(trimmed)) {
    return false;
  }
  if (network === 'ERC20' || network === 'BEP20' || network === 'Polygon' || network === 'Arbitrum One' || network === 'Base' || coin === 'eth') {
    return /^0x[a-fA-F0-9]{40}$/.test(trimmed);
  }
  if (coin === 'usdt' && network === 'TRC20') {
    return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(trimmed);
  }
  if (coin === 'usdt' && network === 'Solana') {
    return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(trimmed);
  }
  if (coin === 'btc') {
    return /^(bc1[a-zA-HJ-NP-Z0-9]{25,65}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/.test(trimmed);
  }
  if (coin === 'ltc') {
    return /^(ltc1[a-zA-HJ-NP-Z0-9]{25,65}|[LM3][a-km-zA-HJ-NP-Z1-9]{25,34})$/.test(trimmed);
  }
  if (coin === 'doge') {
    return /^D[5-9A-HJ-NP-U][1-9A-HJ-NP-Za-km-z]{32}$/.test(trimmed);
  }
  return true;
}

export function validatePaymentAccountInput(params: {
  method: CanonicalPayoutMethod;
  details: PaymentAccountDetailsMap;
  confirmWalletAddress?: string;
}): { ok: boolean; error?: string; cleanDetails: PaymentAccountDetailsMap; label: string } {
  const raw = params.details;
  const clean: PaymentAccountDetailsMap = {};
  const trimVal = (k: string, max = FIELD_LIMITS.paymentFieldMax) => (raw[k] || '').trim().slice(0, max);

  if (containsSensitiveSecretInput(Object.values(raw))) {
    return {
      ok: false,
      error:
        'Security policy: Never enter passwords, PINs, OTP codes, private keys, or seed phrases.',
      cleanDetails: {},
      label: '',
    };
  }

  switch (params.method) {
    case 'payoneer': {
      const email = trimVal('email');
      const accountHolderName = trimVal('accountHolderName');
      const customerId = trimVal('customerId');
      if (!isValidEmailFormat(email)) {
        return { ok: false, error: 'Enter a valid registered Payoneer email address.', cleanDetails: {}, label: '' };
      }
      if (accountHolderName.length < 2) {
        return { ok: false, error: 'Enter the Payoneer account holder name.', cleanDetails: {}, label: '' };
      }
      clean.email = email;
      clean.accountHolderName = accountHolderName;
      if (customerId) clean.customerId = customerId;
      return {
        ok: true,
        cleanDetails: clean,
        label: `Payoneer · ${email}`,
      };
    }

    case 'faucetpay': {
      const usernameOrEmail = trimVal('usernameOrEmail');
      const coin = trimVal('coin');
      const payoutNote = trimVal('payoutNote');
      const allowedCoins = PAYMENT_METHOD_CATALOG.faucetpay.faucetPayCoins || [];
      if (usernameOrEmail.length < 3) {
        return {
          ok: false,
          error: 'Enter your FaucetPay registered email or username.',
          cleanDetails: {},
          label: '',
        };
      }
      if (!allowedCoins.includes(coin)) {
        return {
          ok: false,
          error: 'Select a valid FaucetPay-supported cryptocurrency.',
          cleanDetails: {},
          label: '',
        };
      }
      if (payoutNote.length < 3) {
        return {
          ok: false,
          error: 'Specify your FaucetPay payout coin address or confirmation details.',
          cleanDetails: {},
          label: '',
        };
      }
      clean.usernameOrEmail = usernameOrEmail;
      clean.coin = coin;
      clean.network = 'FaucetPay Instant';
      clean.payoutNote = payoutNote;
      return {
        ok: true,
        cleanDetails: clean,
        label: `FaucetPay (${coin}) · ${usernameOrEmail}`,
      };
    }

    case 'skrill':
    case 'paypal': {
      const email = trimVal('email');
      const accountHolderName = trimVal('accountHolderName');
      const labelName = params.method === 'skrill' ? 'Skrill' : 'PayPal';
      if (!isValidEmailFormat(email)) {
        return { ok: false, error: `Enter a valid registered ${labelName} email address.`, cleanDetails: {}, label: '' };
      }
      if (accountHolderName.length < 2) {
        return { ok: false, error: `Enter the ${labelName} account holder name.`, cleanDetails: {}, label: '' };
      }
      clean.email = email;
      clean.accountHolderName = accountHolderName;
      return {
        ok: true,
        cleanDetails: clean,
        label: `${labelName} · ${email}`,
      };
    }

    case 'binance_pay': {
      const payId = trimVal('payId');
      const emailOrPhone = trimVal('emailOrPhone');
      const accountHolderName = trimVal('accountHolderName');
      if (!/^[a-zA-Z0-9]{4,30}$/.test(payId)) {
        return { ok: false, error: 'Enter a valid Binance Pay ID (alphanumeric/numeric ID).', cleanDetails: {}, label: '' };
      }
      if (emailOrPhone.length < 5) {
        return { ok: false, error: 'Enter your Binance registered email or phone number.', cleanDetails: {}, label: '' };
      }
      if (accountHolderName.length < 2) {
        return { ok: false, error: 'Enter the Binance account holder name.', cleanDetails: {}, label: '' };
      }
      clean.payId = payId;
      clean.emailOrPhone = emailOrPhone;
      clean.accountHolderName = accountHolderName;
      return {
        ok: true,
        cleanDetails: clean,
        label: `Binance Pay · ID ${payId}`,
      };
    }

    case 'perfect_money': {
      const accountId = trimVal('accountId').toUpperCase();
      const accountHolderName = trimVal('accountHolderName');
      if (!/^[UEGB][0-9]{6,12}$/.test(accountId)) {
        return {
          ok: false,
          error: 'Enter a valid Perfect Money account ID (for example U12345678).',
          cleanDetails: {},
          label: '',
        };
      }
      if (accountHolderName.length < 2) {
        return { ok: false, error: 'Enter the Perfect Money account holder name.', cleanDetails: {}, label: '' };
      }
      clean.accountId = accountId;
      clean.accountHolderName = accountHolderName;
      return {
        ok: true,
        cleanDetails: clean,
        label: `Perfect Money · ${accountId}`,
      };
    }

    case 'usdt':
    case 'btc':
    case 'eth':
    case 'ltc':
    case 'doge': {
      const meta = PAYMENT_METHOD_CATALOG[params.method];
      const network = trimVal('network');
      const walletAddress = trimVal('walletAddress');
      const confirmedNetworks = (meta.confirmedNetworks || []).map((n) => n.id);
      if (!confirmedNetworks.includes(network)) {
        return {
          ok: false,
          error: `Select a confirmed ${meta.coinSymbol || params.method.toUpperCase()} network.`,
          cleanDetails: {},
          label: '',
        };
      }
      if (!isValidCryptoAddress(walletAddress, params.method, network)) {
        return {
          ok: false,
          error: `Enter a valid ${meta.coinSymbol} wallet address for the ${network} network.`,
          cleanDetails: {},
          label: '',
        };
      }
      if (
        typeof params.confirmWalletAddress === 'string' &&
        params.confirmWalletAddress.trim() !== walletAddress
      ) {
        return {
          ok: false,
          error: 'Wallet address confirmation does not match the wallet address.',
          cleanDetails: {},
          label: '',
        };
      }
      clean.coin = meta.coinSymbol || params.method.toUpperCase();
      clean.network = network;
      clean.walletAddress = walletAddress;
      const masked = `${walletAddress.slice(0, 6)}...${walletAddress.slice(-5)}`;
      return {
        ok: true,
        cleanDetails: clean,
        label: `${clean.coin} (${network}) · ${masked}`,
      };
    }

    case 'local_bank_transfer': {
      const bankName = trimVal('bankName');
      const accountHolderName = trimVal('accountHolderName');
      const accountNumber = trimVal('accountNumber');
      const branch = trimVal('branch');
      const swiftCode = trimVal('swiftCode').toUpperCase();
      if (bankName.length < 2 || accountHolderName.length < 2 || accountNumber.length < 5 || branch.length < 2) {
        return {
          ok: false,
          error: 'Bank name, account holder name, account number, and branch are required.',
          cleanDetails: {},
          label: '',
        };
      }
      if (swiftCode && !/^[A-Z0-9]{8}([A-Z0-9]{3})?$/.test(swiftCode)) {
        return {
          ok: false,
          error: 'SWIFT/BIC code must be 8 or 11 alphanumeric characters.',
          cleanDetails: {},
          label: '',
        };
      }
      clean.bankName = bankName;
      clean.accountHolderName = accountHolderName;
      clean.accountNumber = accountNumber;
      clean.branch = branch;
      if (swiftCode) clean.swiftCode = swiftCode;
      const tail = accountNumber.slice(-4);
      return {
        ok: true,
        cleanDetails: clean,
        label: `${bankName} · ****${tail} (${branch})`,
      };
    }

    case 'ez_cash':
    case 'mcash': {
      const mobileNumber = trimVal('mobileNumber').replace(/\s+/g, '');
      const accountHolderName = trimVal('accountHolderName');
      const methodLabel = params.method === 'ez_cash' ? 'eZ Cash' : 'mCash';
      if (!/^\+?[0-9]{9,15}$/.test(mobileNumber)) {
        return {
          ok: false,
          error: `Enter a valid ${methodLabel} registered mobile number (digits only, e.g. 0771234567).`,
          cleanDetails: {},
          label: '',
        };
      }
      if (accountHolderName.length < 2) {
        return { ok: false, error: `Enter the ${methodLabel} account holder name.`, cleanDetails: {}, label: '' };
      }
      clean.mobileNumber = mobileNumber;
      clean.accountHolderName = accountHolderName;
      return {
        ok: true,
        cleanDetails: clean,
        label: `${methodLabel} · ${mobileNumber}`,
      };
    }
  }
}

export function formatPaymentAccountSummary(
  method: CanonicalPayoutMethod,
  details: PaymentAccountDetailsMap
): string {
  switch (method) {
    case 'payoneer':
      return `Payoneer · ${details.email || ''} (${details.accountHolderName || ''})${
        details.customerId ? ` · ID: ${details.customerId}` : ''
      }`;
    case 'faucetpay':
      return `FaucetPay · ${details.coin || ''} · ${details.usernameOrEmail || ''} · ${details.payoutNote || ''}`;
    case 'skrill':
      return `Skrill · ${details.email || ''} (${details.accountHolderName || ''})`;
    case 'paypal':
      return `PayPal · ${details.email || ''} (${details.accountHolderName || ''})`;
    case 'binance_pay':
      return `Binance Pay ID: ${details.payId || ''} · ${details.emailOrPhone || ''} (${
        details.accountHolderName || ''
      })`;
    case 'perfect_money':
      return `Perfect Money · ${details.accountId || ''} (${details.accountHolderName || ''})`;
    case 'usdt':
    case 'btc':
    case 'eth':
    case 'ltc':
    case 'doge':
      return `${details.coin || method.toUpperCase()} [${details.network || ''}] · ${
        details.walletAddress || ''
      }`;
    case 'local_bank_transfer':
      return `${details.bankName || ''} (${details.branch || ''}) · ${details.accountNumber || ''} · ${
        details.accountHolderName || ''
      }${details.swiftCode ? ` · SWIFT: ${details.swiftCode}` : ''}`;
    case 'ez_cash':
    case 'mcash':
      return `${method === 'ez_cash' ? 'eZ Cash' : 'mCash'} · ${details.mobileNumber || ''} (${
        details.accountHolderName || ''
      })`;
  }
}
