import { Timestamp } from 'firebase/firestore';

export type Language = 'en' | 'si';

export type UserRole = 'worker' | 'employer';

export type UserStatus = 'active' | 'suspended';

export type TaskCategory =
  | 'website_testing'
  | 'surveys'
  | 'research'
  | 'data_collection'
  | 'content_review'
  | 'genuine_feedback';

export type ProofType = 'text' | 'url' | 'screenshot';

export type TaskStatus = 'active' | 'paused' | 'completed' | 'removed';

export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export type LedgerEntryType =
  | 'task_reward'
  | 'withdrawal_hold'
  | 'withdrawal_paid'
  | 'withdrawal_refund'
  | 'admin_adjustment';

export type CanonicalPayoutMethod =
  | 'payoneer'
  | 'faucetpay'
  | 'skrill'
  | 'paypal'
  | 'binance_pay'
  | 'perfect_money'
  | 'usdt'
  | 'btc'
  | 'eth'
  | 'ltc'
  | 'doge'
  | 'local_bank_transfer'
  | 'ez_cash'
  | 'mcash';

export type LegacyPayoutMethod = 'bank_transfer' | 'frimi';
export type PayoutMethod = CanonicalPayoutMethod | LegacyPayoutMethod;

export type WithdrawalStatus = 'pending' | 'approved' | 'rejected' | 'paid';

export type ReportReason =
  | 'fake_engagement'
  | 'scam_or_phishing'
  | 'unclear_instructions'
  | 'underpaid_or_spam'
  | 'other';

export type ReportStatus = 'open' | 'resolved' | 'dismissed';

export type NotificationType =
  | 'submission_received'
  | 'submission_submitted'
  | 'submission_approved'
  | 'submission_rejected'
  | 'reward_credited'
  | 'withdrawal_requested'
  | 'withdrawal_approved'
  | 'withdrawal_rejected'
  | 'withdrawal_paid'
  | 'support_reply';

export type SupportMessageStatus = 'open' | 'resolved';

export type PaymentAuditAction =
  | 'withdrawal_approved'
  | 'withdrawal_paid'
  | 'withdrawal_rejected'
  | 'wallet_adjustment'
  | 'payment_settings_updated';

export const ALLOWED_CATEGORIES: TaskCategory[] = [
  'website_testing',
  'surveys',
  'research',
  'data_collection',
  'content_review',
  'genuine_feedback',
];

export const CANONICAL_PAYOUT_METHODS: CanonicalPayoutMethod[] = [
  'payoneer',
  'faucetpay',
  'skrill',
  'paypal',
  'binance_pay',
  'perfect_money',
  'usdt',
  'btc',
  'eth',
  'ltc',
  'doge',
  'local_bank_transfer',
  'ez_cash',
  'mcash',
];

export const SRI_LANKA_DISTRICTS = [
  'Colombo',
  'Gampaha',
  'Kalutara',
  'Kandy',
  'Matale',
  'Nuwara Eliya',
  'Galle',
  'Matara',
  'Hambantota',
  'Jaffna',
  'Kilinochchi',
  'Mannar',
  'Vavuniya',
  'Mullaitivu',
  'Batticaloa',
  'Ampara',
  'Trincomalee',
  'Kurunegala',
  'Puttalam',
  'Anuradhapura',
  'Polonnaruwa',
  'Badulla',
  'Monaragala',
  'Ratnapura',
  'Kegalle',
];

export const FIELD_LIMITS = {
  idMax: 128,
  idPattern: /^[a-zA-Z0-9_\-]+$/,
  displayNameMin: 2,
  displayNameMax: 80,
  districtMin: 2,
  districtMax: 60,
  bioMax: 400,
  taskTitleMin: 5,
  taskTitleMax: 120,
  taskDescriptionMin: 20,
  taskDescriptionMax: 1500,
  taskInstructionsMin: 20,
  taskInstructionsMax: 3000,
  rewardMinLkr: 25,
  rewardMaxLkr: 50000,
  maxWorkersMin: 1,
  maxWorkersMax: 500,
  proofTextMax: 2000,
  proofUrlMax: 500,
  reviewNoteMax: 500,
  withdrawalMinLkr: 100,
  withdrawalDefaultMinLkr: 500,
  withdrawalMaxLkr: 100000,
  accountDetailsMin: 5,
  accountDetailsMax: 300,
  paymentLabelMax: 100,
  paymentFieldMax: 150,
  reportDetailsMin: 10,
  reportDetailsMax: 1000,
  supportSubjectMin: 3,
  supportSubjectMax: 120,
  supportMessageMin: 10,
  supportMessageMax: 1500,
};

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  preferredLang: Language;
  district: string;
  bio: string;
  status: UserStatus;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Wallet {
  userId: string;
  balanceLkr: number;
  pendingWithdrawalLkr: number;
  totalEarnedLkr: number;
  totalWithdrawnLkr: number;
  lastEntryId: string;
  updatedAt: Timestamp;
}

export interface TaskItem {
  id: string;
  employerId: string;
  employerName: string;
  title: string;
  category: TaskCategory;
  description: string;
  instructions: string;
  proofType: ProofType;
  rewardLkr: number;
  maxWorkers: number;
  approvedCount: number;
  budgetLkr: number;
  status: TaskStatus;
  deadline: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface SubmissionItem {
  id: string;
  taskId: string;
  taskTitle: string;
  employerId: string;
  workerId: string;
  workerName: string;
  proofType: ProofType;
  proofText: string;
  proofUrl: string;
  rewardLkr: number;
  status: SubmissionStatus;
  reviewNote: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface LedgerEntryItem {
  id: string;
  userId: string;
  type: LedgerEntryType;
  amountLkr: number;
  description: string;
  submissionId: string;
  taskId: string;
  withdrawalId: string;
  createdBy: string;
  createdAt: Timestamp;
}

export type PaymentAccountDetailsMap = Record<string, string>;

export interface PaymentAccountItem {
  id: string;
  userId: string;
  method: CanonicalPayoutMethod;
  label: string;
  isPreferred: boolean;
  details: PaymentAccountDetailsMap;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface PaymentMethodConfig {
  enabled: boolean;
  minWithdrawalLkr: number;
}

export type PaymentMethodConfigMap = Record<CanonicalPayoutMethod, PaymentMethodConfig>;

export interface WithdrawalItem {
  id: string;
  userId: string;
  userName: string;
  amountLkr: number;
  payoutMethod: PayoutMethod;
  accountDetails: string;
  paymentAccountId?: string;
  paymentDetailsSnapshot?: PaymentAccountDetailsMap;
  status: WithdrawalStatus;
  adminNote: string;
  paymentReference: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface PaymentAuditLogItem {
  id: string;
  action: PaymentAuditAction;
  adminUid: string;
  adminEmail: string;
  targetUserId: string;
  withdrawalId: string;
  payoutMethod: string;
  amountLkr: number;
  paymentReference: string;
  note: string;
  createdAt: Timestamp;
}

export interface ReportItem {
  id: string;
  taskId: string;
  taskTitle: string;
  reporterId: string;
  reason: ReportReason;
  details: string;
  status: ReportStatus;
  adminNote: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface PlatformSettings {
  minWithdrawalLkr: number;
  enabledCategories: TaskCategory[];
  allowNewTasks: boolean;
  supportEmail: string;
  siteAnnouncementEn: string;
  siteAnnouncementSi: string;
  paymentMethodConfigs: PaymentMethodConfigMap;
  updatedAt?: Timestamp;
}

export interface SupportMessageItem {
  id: string;
  userId: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  status: SupportMessageStatus;
  adminReply: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  senderId: string;
  type: NotificationType;
  titleEn: string;
  titleSi: string;
  bodyEn: string;
  bodySi: string;
  relatedId: string;
  read: boolean;
  createdAt: Timestamp;
}

export type AppRoute =
  | { page: 'landing' }
  | { page: 'marketplace' }
  | { page: 'task-detail'; taskId: string }
  | { page: 'register' }
  | { page: 'login' }
  | { page: 'worker-dashboard' }
  | { page: 'employer-dashboard' }
  | { page: 'create-task' }
  | { page: 'submissions' }
  | { page: 'wallet' }
  | { page: 'withdrawals' }
  | { page: 'payment-methods' }
  | { page: 'profile' }
  | { page: 'admin' }
  | { page: 'help' }
  | { page: 'contact' }
  | { page: 'terms' }
  | { page: 'privacy' }
  | { page: 'report'; taskId?: string };
