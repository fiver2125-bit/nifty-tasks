import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  formatPaymentAccountSummary,
  getDefaultPaymentMethodConfigs,
  getMethodDisplayName,
  mergePaymentMethodConfigs,
  validatePaymentAccountInput,
} from '../lib/paymentMethods';
import { formatLkr, generateSafeId } from '../lib/utils';
import {
  ALLOWED_CATEGORIES,
  CanonicalPayoutMethod,
  FIELD_LIMITS,
  Language,
  LedgerEntryItem,
  NotificationItem,
  NotificationType,
  PaymentAccountDetailsMap,
  PaymentAccountItem,
  PaymentAuditLogItem,
  PlatformSettings,
  ProofType,
  ReportItem,
  ReportReason,
  ReportStatus,
  SubmissionItem,
  SupportMessageItem,
  SupportMessageStatus,
  TaskCategory,
  TaskItem,
  TaskStatus,
  UserProfile,
  UserRole,
  UserStatus,
  Wallet,
  WithdrawalItem,
} from '../types';

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  minWithdrawalLkr: FIELD_LIMITS.withdrawalDefaultMinLkr,
  enabledCategories: [...ALLOWED_CATEGORIES],
  allowNewTasks: true,
  supportEmail: 'support@niftytasks.lk',
  siteAnnouncementEn: '',
  siteAnnouncementSi: '',
  paymentMethodConfigs: getDefaultPaymentMethodConfigs(),
};

export async function checkIsAdmin(uid: string): Promise<boolean> {
  if (!auth.currentUser?.emailVerified) {
    return false;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    if (snap.exists()) return true;
  } catch {
    // Fall through to rule-authoritative admin directory check
  }
  try {
    await getDocs(query(collection(db, 'admins'), limit(1)));
    return true;
  } catch {
    return false;
  }
}

export async function fetchPlatformSettings(): Promise<PlatformSettings> {
  try {
    const snap = await getDoc(doc(db, 'platformSettings', 'config'));
    if (!snap.exists()) return DEFAULT_PLATFORM_SETTINGS;
    const raw = snap.data() as Partial<PlatformSettings>;
    return {
      minWithdrawalLkr:
        typeof raw.minWithdrawalLkr === 'number' &&
        raw.minWithdrawalLkr >= FIELD_LIMITS.withdrawalMinLkr
          ? raw.minWithdrawalLkr
          : DEFAULT_PLATFORM_SETTINGS.minWithdrawalLkr,
      enabledCategories:
        Array.isArray(raw.enabledCategories) && raw.enabledCategories.length > 0
          ? raw.enabledCategories.filter((c): c is TaskCategory =>
              ALLOWED_CATEGORIES.includes(c as TaskCategory)
            )
          : [...ALLOWED_CATEGORIES],
      allowNewTasks: typeof raw.allowNewTasks === 'boolean' ? raw.allowNewTasks : true,
      supportEmail:
        typeof raw.supportEmail === 'string' && raw.supportEmail.trim()
          ? raw.supportEmail
          : DEFAULT_PLATFORM_SETTINGS.supportEmail,
      siteAnnouncementEn:
        typeof raw.siteAnnouncementEn === 'string' ? raw.siteAnnouncementEn : '',
      siteAnnouncementSi:
        typeof raw.siteAnnouncementSi === 'string' ? raw.siteAnnouncementSi : '',
      paymentMethodConfigs: mergePaymentMethodConfigs(
        raw.paymentMethodConfigs as Record<string, Partial<{ enabled: unknown; minWithdrawalLkr: unknown }>>
      ),
      updatedAt: raw.updatedAt,
    };
  } catch {
    return DEFAULT_PLATFORM_SETTINGS;
  }
}

export async function adminSavePlatformSettings(
  settings: Omit<PlatformSettings, 'updatedAt'>
): Promise<void> {
  const adminUid = auth.currentUser?.uid;
  if (!adminUid) throw new Error('Admin authentication required.');
  const path = 'platformSettings/config';
  const batch = writeBatch(db);
  const cleanMin = Math.max(
    FIELD_LIMITS.withdrawalMinLkr,
    Math.min(100000, Math.round(settings.minWithdrawalLkr))
  );
  const cleanConfigs = mergePaymentMethodConfigs(settings.paymentMethodConfigs);

  batch.set(doc(db, 'platformSettings', 'config'), {
    minWithdrawalLkr: cleanMin,
    enabledCategories:
      settings.enabledCategories.length > 0
        ? settings.enabledCategories
        : [...ALLOWED_CATEGORIES],
    allowNewTasks: Boolean(settings.allowNewTasks),
    supportEmail: settings.supportEmail.trim().slice(0, 150) || 'support@niftytasks.lk',
    siteAnnouncementEn: settings.siteAnnouncementEn.trim().slice(0, 300),
    siteAnnouncementSi: settings.siteAnnouncementSi.trim().slice(0, 300),
    paymentMethodConfigs: cleanConfigs,
    updatedAt: serverTimestamp(),
  });

  const auditId = generateSafeId('audit');
  batch.set(doc(db, 'paymentAuditLogs', auditId), {
    action: 'payment_settings_updated',
    adminUid,
    adminEmail: (auth.currentUser?.email || '').slice(0, 150),
    targetUserId: '',
    withdrawalId: '',
    payoutMethod: 'all_methods',
    amountLkr: cleanMin,
    paymentReference: '',
    note: 'Updated payment methods, enable toggles, and minimum withdrawal thresholds.',
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchWallet(uid: string): Promise<Wallet | null> {
  const path = `wallets/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'wallets', uid));
    if (!snap.exists()) return null;
    return snap.data() as Wallet;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function ensureWalletInitialized(uid: string): Promise<Wallet> {
  const existingWallet = await fetchWallet(uid);
  if (existingWallet) return existingWallet;

  const path = `wallets/${uid}`;
  try {
    const newWallet = {
      userId: uid,
      balanceLkr: 0,
      pendingWithdrawalLkr: 0,
      totalEarnedLkr: 0,
      totalWithdrawnLkr: 0,
      lastEntryId: 'init',
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'wallets', uid), newWallet);
    const created = await getDoc(doc(db, 'wallets', uid));
    return created.data() as Wallet;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createUserProfileAndWallet(params: {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  preferredLang: Language;
  district: string;
  bio: string;
}): Promise<{ profile: UserProfile; wallet: Wallet }> {
  const batch = writeBatch(db);
  const userRef = doc(db, 'users', params.uid);
  const walletRef = doc(db, 'wallets', params.uid);

  batch.set(userRef, {
    uid: params.uid,
    email: params.email,
    displayName: params.displayName.trim().slice(0, 80),
    role: params.role,
    preferredLang: params.preferredLang,
    district: params.district.trim().slice(0, 60),
    bio: params.bio.trim().slice(0, 400),
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(walletRef, {
    userId: params.uid,
    balanceLkr: 0,
    pendingWithdrawalLkr: 0,
    totalEarnedLkr: 0,
    totalWithdrawnLkr: 0,
    lastEntryId: 'init',
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    const [profileSnap, walletSnap] = await Promise.all([getDoc(userRef), getDoc(walletRef)]);
    return {
      profile: profileSnap.data() as UserProfile,
      wallet: walletSnap.data() as Wallet,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${params.uid}`);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: Partial<Pick<UserProfile, 'displayName' | 'preferredLang' | 'district' | 'bio'>>
): Promise<void> {
  const path = `users/${uid}`;
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (typeof updates.displayName === 'string') {
    clean.displayName = updates.displayName.trim().slice(0, FIELD_LIMITS.displayNameMax);
  }
  if (updates.preferredLang === 'en' || updates.preferredLang === 'si') {
    clean.preferredLang = updates.preferredLang;
  }
  if (typeof updates.district === 'string') {
    clean.district = updates.district.trim().slice(0, FIELD_LIMITS.districtMax);
  }
  if (typeof updates.bio === 'string') {
    clean.bio = updates.bio.trim().slice(0, FIELD_LIMITS.bioMax);
  }
  try {
    await updateDoc(doc(db, 'users', uid), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

function sortByCreatedDesc<T extends { createdAt?: { toMillis?: () => number } }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const aMs = typeof a.createdAt?.toMillis === 'function' ? a.createdAt.toMillis() : 0;
    const bMs = typeof b.createdAt?.toMillis === 'function' ? b.createdAt.toMillis() : 0;
    return bMs - aMs;
  });
}

// ==========================================
// WORKER SAVED PAYMENT ACCOUNTS
// ==========================================

export async function fetchUserPaymentAccounts(userId: string): Promise<PaymentAccountItem[]> {
  const path = 'paymentAccounts';
  try {
    const q = query(
      collection(db, 'paymentAccounts'),
      where('userId', '==', userId),
      limit(40)
    );
    const snap = await getDocs(q);
    const list = sortByCreatedDesc(
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentAccountItem, 'id'>) }))
    );
    return list.sort((a, b) => Number(b.isPreferred) - Number(a.isPreferred));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePaymentAccount(params: {
  userId: string;
  accountId?: string;
  method: CanonicalPayoutMethod;
  details: PaymentAccountDetailsMap;
  confirmWalletAddress?: string;
  isPreferred: boolean;
  existingAccounts: PaymentAccountItem[];
}): Promise<string> {
  const validation = validatePaymentAccountInput({
    method: params.method,
    details: params.details,
    confirmWalletAddress: params.confirmWalletAddress,
  });

  if (!validation.ok) {
    throw new Error(validation.error || 'Invalid payment account details.');
  }

  const targetId = params.accountId || generateSafeId('pm');
  const path = `paymentAccounts/${targetId}`;
  const batch = writeBatch(db);

  if (params.isPreferred) {
    for (const acc of params.existingAccounts) {
      if (acc.id !== targetId && acc.isPreferred) {
        batch.update(doc(db, 'paymentAccounts', acc.id), {
          isPreferred: false,
          updatedAt: serverTimestamp(),
        });
      }
    }
  }

  if (params.accountId) {
    batch.update(doc(db, 'paymentAccounts', targetId), {
      method: params.method,
      label: validation.label.slice(0, FIELD_LIMITS.paymentLabelMax),
      isPreferred: params.isPreferred,
      details: validation.cleanDetails,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(doc(db, 'paymentAccounts', targetId), {
      userId: params.userId,
      method: params.method,
      label: validation.label.slice(0, FIELD_LIMITS.paymentLabelMax),
      isPreferred: params.isPreferred || params.existingAccounts.length === 0,
      details: validation.cleanDetails,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return targetId;
  } catch (error) {
    handleFirestoreError(
      error,
      params.accountId ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function setPreferredPaymentAccount(
  targetId: string,
  allAccounts: PaymentAccountItem[]
): Promise<void> {
  const path = `paymentAccounts/${targetId}`;
  const batch = writeBatch(db);
  for (const acc of allAccounts) {
    const shouldBePreferred = acc.id === targetId;
    if (acc.isPreferred !== shouldBePreferred) {
      batch.update(doc(db, 'paymentAccounts', acc.id), {
        isPreferred: shouldBePreferred,
        updatedAt: serverTimestamp(),
      });
    }
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePaymentAccount(accountId: string): Promise<void> {
  const path = `paymentAccounts/${accountId}`;
  try {
    await deleteDoc(doc(db, 'paymentAccounts', accountId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// NOTIFICATIONS
// ==========================================

async function createNotificationSafe(params: {
  recipientId: string;
  senderId: string;
  type: NotificationType;
  titleEn: string;
  titleSi: string;
  bodyEn: string;
  bodySi: string;
  relatedId: string;
}): Promise<void> {
  try {
    const notificationId = generateSafeId('notif');
    await setDoc(doc(db, 'notifications', notificationId), {
      recipientId: params.recipientId,
      senderId: params.senderId,
      type: params.type,
      titleEn: params.titleEn.slice(0, 120),
      titleSi: params.titleSi.slice(0, 120),
      bodyEn: params.bodyEn.slice(0, 300),
      bodySi: params.bodySi.slice(0, 300),
      relatedId: params.relatedId.slice(0, 128),
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Notification delivery is best-effort and never breaks primary transactions
  }
}

export async function fetchUserNotifications(userId: string): Promise<NotificationItem[]> {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('recipientId', '==', userId),
      limit(40)
    );
    const snap = await getDocs(q);
    return sortByCreatedDesc(
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationItem, 'id'>) }))
    );
  } catch {
    return [];
  }
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { read: true });
  } catch {
    // Non-fatal
  }
}

export async function markAllNotificationsRead(items: NotificationItem[]): Promise<void> {
  const unread = items.filter((n) => !n.read).slice(0, 25);
  if (unread.length === 0) return;
  try {
    const batch = writeBatch(db);
    unread.forEach((n) => {
      batch.update(doc(db, 'notifications', n.id), { read: true });
    });
    await batch.commit();
  } catch {
    // Non-fatal
  }
}

// ==========================================
// TASKS & SUBMISSIONS
// ==========================================

export async function fetchActiveTasks(maxCount = 60): Promise<TaskItem[]> {
  const path = 'tasks';
  try {
    const q = query(
      collection(db, 'tasks'),
      where('status', '==', 'active'),
      limit(maxCount)
    );
    const snap = await getDocs(q);
    return sortByCreatedDesc(
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TaskItem, 'id'>) }))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchTaskById(taskId: string): Promise<TaskItem | null> {
  const path = `tasks/${taskId}`;
  try {
    const snap = await getDoc(doc(db, 'tasks', taskId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<TaskItem, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchEmployerTasks(employerId: string): Promise<TaskItem[]> {
  const path = 'tasks';
  try {
    const q = query(
      collection(db, 'tasks'),
      where('employerId', '==', employerId),
      limit(60)
    );
    const snap = await getDocs(q);
    return sortByCreatedDesc(
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TaskItem, 'id'>) }))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createTask(params: {
  employerId: string;
  employerName: string;
  title: string;
  category: TaskCategory;
  description: string;
  instructions: string;
  proofType: ProofType;
  rewardLkr: number;
  maxWorkers: number;
  deadline: string;
}): Promise<string> {
  const taskId = generateSafeId('task');
  const path = `tasks/${taskId}`;
  const reward = Math.round(params.rewardLkr);
  const workers = Math.round(params.maxWorkers);

  try {
    await setDoc(doc(db, 'tasks', taskId), {
      employerId: params.employerId,
      employerName: params.employerName.trim().slice(0, 80),
      title: params.title.trim().slice(0, 120),
      category: params.category,
      description: params.description.trim().slice(0, 1500),
      instructions: params.instructions.trim().slice(0, 3000),
      proofType: params.proofType,
      rewardLkr: reward,
      maxWorkers: workers,
      approvedCount: 0,
      budgetLkr: reward * workers,
      status: 'active',
      deadline: params.deadline,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return taskId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleEmployerTaskStatus(
  taskId: string,
  nextStatus: 'active' | 'paused'
): Promise<void> {
  const path = `tasks/${taskId}`;
  try {
    await updateDoc(doc(db, 'tasks', taskId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchSubmissionForTaskWorker(
  taskId: string,
  workerId: string
): Promise<SubmissionItem | null> {
  const submissionId = `${taskId}__${workerId}`;
  const path = `submissions/${submissionId}`;
  try {
    const snap = await getDoc(doc(db, 'submissions', submissionId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<SubmissionItem, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function submitTaskProof(params: {
  task: TaskItem;
  workerId: string;
  workerName: string;
  proofText: string;
  proofUrl: string;
}): Promise<string> {
  const submissionId = `${params.task.id}__${params.workerId}`;
  const path = `submissions/${submissionId}`;
  try {
    await setDoc(doc(db, 'submissions', submissionId), {
      taskId: params.task.id,
      taskTitle: params.task.title.slice(0, 120),
      employerId: params.task.employerId,
      workerId: params.workerId,
      workerName: params.workerName.trim().slice(0, 80),
      proofType: params.task.proofType,
      proofText: params.proofText.trim().slice(0, 2000),
      proofUrl: params.proofUrl.trim().slice(0, 500),
      rewardLkr: params.task.rewardLkr,
      status: 'pending',
      reviewNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await Promise.all([
      createNotificationSafe({
        recipientId: params.task.employerId,
        senderId: params.workerId,
        type: 'submission_received',
        titleEn: 'New proof submission received',
        titleSi: 'නව සාක්ෂි ඉදිරිපත් කිරීමක් ලැබී ඇත',
        bodyEn: `${params.workerName} submitted proof for "${params.task.title.slice(0, 80)}".`,
        bodySi: `${params.workerName} විසින් "${params.task.title.slice(0, 80)}" සඳහා සාක්ෂි එවන ලදී.`,
        relatedId: submissionId,
      }),
      createNotificationSafe({
        recipientId: params.workerId,
        senderId: params.workerId,
        type: 'submission_submitted',
        titleEn: 'Submission sent for review',
        titleSi: 'සාක්ෂි සමාලෝචනය සඳහා යොමු කරන ලදී',
        bodyEn: `Your proof for "${params.task.title.slice(0, 80)}" is awaiting review.`,
        bodySi: `"${params.task.title.slice(0, 80)}" සඳහා ඔබගේ සාක්ෂි සමාලෝචනයට යොමු විය.`,
        relatedId: submissionId,
      }),
    ]);

    return submissionId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchWorkerSubmissions(workerId: string): Promise<SubmissionItem[]> {
  const path = 'submissions';
  try {
    const q = query(
      collection(db, 'submissions'),
      where('workerId', '==', workerId),
      limit(60)
    );
    const snap = await getDocs(q);
    return sortByCreatedDesc(
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SubmissionItem, 'id'>) }))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchEmployerSubmissions(employerId: string): Promise<SubmissionItem[]> {
  const path = 'submissions';
  try {
    const q = query(
      collection(db, 'submissions'),
      where('employerId', '==', employerId),
      limit(80)
    );
    const snap = await getDocs(q);
    return sortByCreatedDesc(
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SubmissionItem, 'id'>) }))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function approveSubmissionAtomic(params: {
  submission: SubmissionItem;
  task?: TaskItem;
  reviewNote: string;
}): Promise<void> {
  const actorUid = auth.currentUser?.uid;
  if (!actorUid) throw new Error('Authentication required.');

  const submissionRef = doc(db, 'submissions', params.submission.id);
  const taskRef = doc(db, 'tasks', params.submission.taskId);
  const [freshSubSnap, freshTaskSnap] = await Promise.all([getDoc(submissionRef), getDoc(taskRef)]);

  if (!freshSubSnap.exists()) {
    throw new Error('Submission record not found.');
  }
  const freshSub = freshSubSnap.data() as Omit<SubmissionItem, 'id'>;
  if (freshSub.status !== 'pending') {
    throw new Error('This submission has already been processed.');
  }

  if (!freshTaskSnap.exists()) {
    throw new Error('Associated task record not found.');
  }
  const freshTask = freshTaskSnap.data() as Omit<TaskItem, 'id'>;
  if (freshTask.approvedCount >= freshTask.maxWorkers) {
    throw new Error('All worker slots for this task are already filled.');
  }

  const batch = writeBatch(db);
  const ledgerEntryId = `reward_${params.submission.id}`;
  const ledgerRef = doc(db, 'ledgerEntries', ledgerEntryId);
  const walletRef = doc(db, 'wallets', freshSub.workerId);

  const nextApproved = freshTask.approvedCount + 1;
  const nextTaskStatus: TaskStatus = nextApproved >= freshTask.maxWorkers ? 'completed' : 'active';

  batch.update(submissionRef, {
    status: 'approved',
    reviewNote: params.reviewNote.trim().slice(0, 500),
    updatedAt: serverTimestamp(),
  });

  batch.set(ledgerRef, {
    userId: freshSub.workerId,
    type: 'task_reward',
    amountLkr: freshSub.rewardLkr,
    description: `Approved task: ${freshTask.title.slice(0, 140)}`,
    submissionId: params.submission.id,
    taskId: params.submission.taskId,
    withdrawalId: '',
    createdBy: actorUid,
    createdAt: serverTimestamp(),
  });

  batch.update(walletRef, {
    balanceLkr: increment(freshSub.rewardLkr),
    totalEarnedLkr: increment(freshSub.rewardLkr),
    lastEntryId: ledgerEntryId,
    updatedAt: serverTimestamp(),
  });

  batch.update(taskRef, {
    approvedCount: increment(1),
    status: nextTaskStatus,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    await createNotificationSafe({
      recipientId: freshSub.workerId,
      senderId: actorUid,
      type: 'submission_approved',
      titleEn: `Submission approved (+${formatLkr(freshSub.rewardLkr)})`,
      titleSi: `සාක්ෂි අනුමතයි (+${formatLkr(freshSub.rewardLkr)})`,
      bodyEn: `Your proof for "${freshTask.title.slice(0, 80)}" was approved and credited to your ledger.`,
      bodySi: `"${freshTask.title.slice(0, 80)}" සඳහා ඔබගේ සාක්ෂි අනුමත කර ලේඛනයට LKR එක් කරන ලදී.`,
      relatedId: params.submission.id,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `submissions/${params.submission.id}`);
  }
}

export async function rejectSubmission(
  submission: SubmissionItem,
  reviewNote: string
): Promise<void> {
  const actorUid = auth.currentUser?.uid;
  if (!actorUid) throw new Error('Authentication required.');
  if (submission.status !== 'pending') {
    throw new Error('This submission has already been processed.');
  }

  const path = `submissions/${submission.id}`;
  const cleanNote = reviewNote.trim().slice(0, 500);
  try {
    await updateDoc(doc(db, 'submissions', submission.id), {
      status: 'rejected',
      reviewNote: cleanNote,
      updatedAt: serverTimestamp(),
    });
    await createNotificationSafe({
      recipientId: submission.workerId,
      senderId: actorUid,
      type: 'submission_rejected',
      titleEn: 'Submission rejected',
      titleSi: 'සාක්ෂි ප්‍රතික්ෂේප කරන ලදී',
      bodyEn: `"${submission.taskTitle.slice(0, 80)}" was rejected${cleanNote ? `: ${cleanNote}` : '.'}`,
      bodySi: `"${submission.taskTitle.slice(0, 80)}" ප්‍රතික්ෂේප විය${cleanNote ? `: ${cleanNote}` : '.'}`,
      relatedId: submission.id,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ==========================================
// LEDGER & WITHDRAWALS
// ==========================================

export async function fetchUserLedgerEntries(userId: string): Promise<LedgerEntryItem[]> {
  const path = 'ledgerEntries';
  try {
    const q = query(
      collection(db, 'ledgerEntries'),
      where('userId', '==', userId),
      limit(60)
    );
    const snap = await getDocs(q);
    return sortByCreatedDesc(
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LedgerEntryItem, 'id'>) }))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserWithdrawals(userId: string): Promise<WithdrawalItem[]> {
  const path = 'withdrawals';
  try {
    const q = query(
      collection(db, 'withdrawals'),
      where('userId', '==', userId),
      limit(50)
    );
    const snap = await getDocs(q);
    return sortByCreatedDesc(
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WithdrawalItem, 'id'>) }))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function requestWithdrawalAtomic(params: {
  userId: string;
  userName: string;
  amountLkr: number;
  paymentAccount: PaymentAccountItem;
}): Promise<string> {
  const amount = Math.round(params.amountLkr * 100) / 100;
  const method = params.paymentAccount.method;

  const [freshSettings, existingWithdrawals, freshWallet] = await Promise.all([
    fetchPlatformSettings(),
    fetchUserWithdrawals(params.userId),
    fetchWallet(params.userId),
  ]);

  const methodCfg = freshSettings.paymentMethodConfigs[method];
  if (!methodCfg || !methodCfg.enabled) {
    throw new Error(
      `${getMethodDisplayName(method, 'en')} is currently disabled by platform administration.`
    );
  }
  const minRequired = methodCfg.minWithdrawalLkr || freshSettings.minWithdrawalLkr;
  if (amount < minRequired || amount > FIELD_LIMITS.withdrawalMaxLkr) {
    throw new Error(
      `Withdrawal amount for ${getMethodDisplayName(method, 'en')} must be between ${formatLkr(
        minRequired
      )} and ${formatLkr(FIELD_LIMITS.withdrawalMaxLkr)}.`
    );
  }
  if (!freshWallet || amount > freshWallet.balanceLkr) {
    throw new Error('Requested amount exceeds your available ledger balance.');
  }
  if (existingWithdrawals.some((w) => w.status === 'pending')) {
    throw new Error(
      'You already have an active pending withdrawal request awaiting review. Duplicate withdrawal requests are blocked.'
    );
  }

  const withdrawalId = generateSafeId('wd');
  const holdEntryId = `hold_${withdrawalId}`;
  const summary = formatPaymentAccountSummary(method, params.paymentAccount.details).slice(
    0,
    FIELD_LIMITS.accountDetailsMax
  );

  const batch = writeBatch(db);
  const withdrawalRef = doc(db, 'withdrawals', withdrawalId);
  const holdRef = doc(db, 'ledgerEntries', holdEntryId);
  const walletRef = doc(db, 'wallets', params.userId);

  batch.set(withdrawalRef, {
    userId: params.userId,
    userName: params.userName.trim().slice(0, 80),
    amountLkr: amount,
    payoutMethod: method,
    accountDetails: summary,
    paymentAccountId: params.paymentAccount.id,
    paymentDetailsSnapshot: params.paymentAccount.details,
    status: 'pending',
    adminNote: '',
    paymentReference: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(holdRef, {
    userId: params.userId,
    type: 'withdrawal_hold',
    amountLkr: -amount,
    description: `Withdrawal hold (${getMethodDisplayName(method, 'en')})`.slice(0, 200),
    submissionId: '',
    taskId: '',
    withdrawalId,
    createdBy: params.userId,
    createdAt: serverTimestamp(),
  });

  batch.update(walletRef, {
    balanceLkr: increment(-amount),
    pendingWithdrawalLkr: increment(amount),
    lastEntryId: withdrawalId,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    await createNotificationSafe({
      recipientId: params.userId,
      senderId: params.userId,
      type: 'withdrawal_requested',
      titleEn: `Withdrawal requested (${formatLkr(amount)})`,
      titleSi: `මුදල් ඉල්ලීම යොමු විය (${formatLkr(amount)})`,
      bodyEn: `Your manual ${getMethodDisplayName(method, 'en')} payout request is pending administrator review.`,
      bodySi: `ඔබගේ ${getMethodDisplayName(method, 'si')} ගෙවීම් ඉල්ලීම පරිපාලක සමාලෝචනය සඳහා යොමු කර ඇත.`,
      relatedId: withdrawalId,
    });
    return withdrawalId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `withdrawals/${withdrawalId}`);
  }
}

export async function submitTaskReport(params: {
  taskId: string;
  taskTitle: string;
  reporterId: string;
  reason: ReportReason;
  details: string;
}): Promise<string> {
  const reportId = generateSafeId('rep');
  const path = `reports/${reportId}`;
  try {
    await setDoc(doc(db, 'reports', reportId), {
      taskId: params.taskId.trim(),
      taskTitle: params.taskTitle.trim().slice(0, 120),
      reporterId: params.reporterId,
      reason: params.reason,
      details: params.details.trim().slice(0, 1000),
      status: 'open',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return reportId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitSupportMessage(params: {
  userId: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
}): Promise<string> {
  const messageId = generateSafeId('msg');
  const path = `supportMessages/${messageId}`;
  try {
    await setDoc(doc(db, 'supportMessages', messageId), {
      userId: params.userId,
      senderName: params.senderName.trim().slice(0, 80),
      senderEmail: params.senderEmail.trim().slice(0, 150),
      subject: params.subject.trim().slice(0, FIELD_LIMITS.supportSubjectMax),
      message: params.message.trim().slice(0, FIELD_LIMITS.supportMessageMax),
      status: 'open',
      adminReply: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return messageId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserSupportMessages(userId: string): Promise<SupportMessageItem[]> {
  const path = 'supportMessages';
  try {
    const q = query(
      collection(db, 'supportMessages'),
      where('userId', '==', userId),
      limit(30)
    );
    const snap = await getDocs(q);
    return sortByCreatedDesc(
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SupportMessageItem, 'id'>) }))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ==========================================
// ADMIN OPERATIONS
// ==========================================

export async function adminFetchAllData(): Promise<{
  users: UserProfile[];
  wallets: Wallet[];
  tasks: TaskItem[];
  submissions: SubmissionItem[];
  withdrawals: WithdrawalItem[];
  paymentAccounts: PaymentAccountItem[];
  paymentAuditLogs: PaymentAuditLogItem[];
  reports: ReportItem[];
  ledgerEntries: LedgerEntryItem[];
  supportMessages: SupportMessageItem[];
  platformSettings: PlatformSettings;
}> {
  try {
    const [
      usersSnap,
      walletsSnap,
      tasksSnap,
      subsSnap,
      wdSnap,
      pmSnap,
      auditSnap,
      repSnap,
      ledgerSnap,
      supportSnap,
      settings,
    ] = await Promise.all([
      getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(120))),
      getDocs(query(collection(db, 'wallets'), limit(120))),
      getDocs(query(collection(db, 'tasks'), orderBy('createdAt', 'desc'), limit(120))),
      getDocs(query(collection(db, 'submissions'), orderBy('createdAt', 'desc'), limit(120))),
      getDocs(query(collection(db, 'withdrawals'), orderBy('createdAt', 'desc'), limit(120))),
      getDocs(query(collection(db, 'paymentAccounts'), limit(150))),
      getDocs(query(collection(db, 'paymentAuditLogs'), orderBy('createdAt', 'desc'), limit(120))),
      getDocs(query(collection(db, 'reports'), orderBy('createdAt', 'desc'), limit(120))),
      getDocs(query(collection(db, 'ledgerEntries'), orderBy('createdAt', 'desc'), limit(120))),
      getDocs(query(collection(db, 'supportMessages'), orderBy('createdAt', 'desc'), limit(100))),
      fetchPlatformSettings(),
    ]);

    return {
      users: usersSnap.docs.map((d) => d.data() as UserProfile),
      wallets: walletsSnap.docs.map((d) => d.data() as Wallet),
      tasks: tasksSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TaskItem, 'id'>) })),
      submissions: subsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SubmissionItem, 'id'>),
      })),
      withdrawals: wdSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<WithdrawalItem, 'id'>),
      })),
      paymentAccounts: pmSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<PaymentAccountItem, 'id'>),
      })),
      paymentAuditLogs: auditSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<PaymentAuditLogItem, 'id'>),
      })),
      reports: repSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ReportItem, 'id'>),
      })),
      ledgerEntries: ledgerSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<LedgerEntryItem, 'id'>),
      })),
      supportMessages: supportSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SupportMessageItem, 'id'>),
      })),
      platformSettings: settings,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_console');
  }
}

export async function adminSetUserStatus(uid: string, status: UserStatus): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminSetTaskStatus(taskId: string, status: TaskStatus): Promise<void> {
  const path = `tasks/${taskId}`;
  try {
    await updateDoc(doc(db, 'tasks', taskId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateReport(
  reportId: string,
  status: ReportStatus,
  adminNote: string
): Promise<void> {
  const path = `reports/${reportId}`;
  try {
    await updateDoc(doc(db, 'reports', reportId), {
      status,
      adminNote: adminNote.trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateSupportMessage(params: {
  messageItem: SupportMessageItem;
  status: SupportMessageStatus;
  adminReply: string;
}): Promise<void> {
  const adminUid = auth.currentUser?.uid;
  if (!adminUid) throw new Error('Admin authentication required.');
  const path = `supportMessages/${params.messageItem.id}`;
  const cleanReply = params.adminReply.trim().slice(0, 1000);
  try {
    await updateDoc(doc(db, 'supportMessages', params.messageItem.id), {
      status: params.status,
      adminReply: cleanReply,
      updatedAt: serverTimestamp(),
    });
    if (cleanReply) {
      await createNotificationSafe({
        recipientId: params.messageItem.userId,
        senderId: adminUid,
        type: 'support_reply',
        titleEn: `Support reply: ${params.messageItem.subject.slice(0, 60)}`,
        titleSi: `සහාය පිළිතුර: ${params.messageItem.subject.slice(0, 60)}`,
        bodyEn: cleanReply.slice(0, 260),
        bodySi: cleanReply.slice(0, 260),
        relatedId: params.messageItem.id,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminProcessWithdrawal(params: {
  withdrawal: WithdrawalItem;
  action: 'approved' | 'paid' | 'rejected';
  paymentReference: string;
  adminNote: string;
}): Promise<void> {
  const adminUid = auth.currentUser?.uid;
  if (!adminUid) throw new Error('Admin authentication required.');
  const adminEmail = (auth.currentUser?.email || '').slice(0, 150);

  const wdRef = doc(db, 'withdrawals', params.withdrawal.id);
  const freshSnap = await getDoc(wdRef);
  if (!freshSnap.exists()) {
    throw new Error('Withdrawal record not found.');
  }
  const currentStatus = freshSnap.data().status as WithdrawalItem['status'];
  if (currentStatus === 'paid' || currentStatus === 'rejected') {
    throw new Error('This withdrawal request has already been finalized and cannot be processed again.');
  }
  if (params.action === 'approved' && currentStatus !== 'pending') {
    throw new Error('Only pending withdrawal requests can be approved.');
  }

  const cleanRef = params.paymentReference.trim().slice(0, 120);
  const cleanNote = params.adminNote.trim().slice(0, 300);

  if (params.action === 'paid' && cleanRef.length < 3) {
    throw new Error('A valid transaction ID or blockchain transaction hash is required to mark Paid.');
  }

  const batch = writeBatch(db);
  const auditId = generateSafeId('audit');
  const auditRef = doc(db, 'paymentAuditLogs', auditId);

  if (params.action === 'approved') {
    batch.update(wdRef, {
      status: 'approved',
      adminNote: cleanNote,
      updatedAt: serverTimestamp(),
    });
    batch.set(auditRef, {
      action: 'withdrawal_approved',
      adminUid,
      adminEmail,
      targetUserId: params.withdrawal.userId,
      withdrawalId: params.withdrawal.id,
      payoutMethod: params.withdrawal.payoutMethod,
      amountLkr: params.withdrawal.amountLkr,
      paymentReference: '',
      note: cleanNote || 'Approved for manual payout disbursement',
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      await createNotificationSafe({
        recipientId: params.withdrawal.userId,
        senderId: adminUid,
        type: 'withdrawal_approved',
        titleEn: `Withdrawal approved (${formatLkr(params.withdrawal.amountLkr)})`,
        titleSi: `මුදල් ඉල්ලීම අනුමතයි (${formatLkr(params.withdrawal.amountLkr)})`,
        bodyEn: 'Admin approved your withdrawal request. Manual payment disbursement is queued.',
        bodySi: 'පරිපාලක ඔබගේ මුදල් ඉල්ලීම අනුමත කළේය. අතින් ගෙවීම් සිදු කිරීමට පෙළගස්වා ඇත.',
        relatedId: params.withdrawal.id,
      });
      return;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `withdrawals/${params.withdrawal.id}`);
    }
  }

  const walletRef = doc(db, 'wallets', params.withdrawal.userId);
  const entryId = generateSafeId(params.action === 'paid' ? 'paid' : 'refund');
  const ledgerRef = doc(db, 'ledgerEntries', entryId);

  batch.update(wdRef, {
    status: params.action,
    paymentReference: cleanRef,
    adminNote: cleanNote,
    updatedAt: serverTimestamp(),
  });

  if (params.action === 'paid') {
    batch.update(walletRef, {
      pendingWithdrawalLkr: increment(-params.withdrawal.amountLkr),
      totalWithdrawnLkr: increment(params.withdrawal.amountLkr),
      lastEntryId: entryId,
      updatedAt: serverTimestamp(),
    });
    batch.set(ledgerRef, {
      userId: params.withdrawal.userId,
      type: 'withdrawal_paid',
      amountLkr: -params.withdrawal.amountLkr,
      description: `Manual payout paid (${cleanRef.slice(0, 60)})`,
      submissionId: '',
      taskId: '',
      withdrawalId: params.withdrawal.id,
      createdBy: adminUid,
      createdAt: serverTimestamp(),
    });
    batch.set(auditRef, {
      action: 'withdrawal_paid',
      adminUid,
      adminEmail,
      targetUserId: params.withdrawal.userId,
      withdrawalId: params.withdrawal.id,
      payoutMethod: params.withdrawal.payoutMethod,
      amountLkr: params.withdrawal.amountLkr,
      paymentReference: cleanRef,
      note: cleanNote || 'Manual payout recorded as paid',
      createdAt: serverTimestamp(),
    });
  } else {
    batch.update(walletRef, {
      balanceLkr: increment(params.withdrawal.amountLkr),
      pendingWithdrawalLkr: increment(-params.withdrawal.amountLkr),
      lastEntryId: entryId,
      updatedAt: serverTimestamp(),
    });
    batch.set(ledgerRef, {
      userId: params.withdrawal.userId,
      type: 'withdrawal_refund',
      amountLkr: params.withdrawal.amountLkr,
      description: `Withdrawal rejected & refunded: ${cleanNote.slice(0, 100) || 'Returned to balance'}`,
      submissionId: '',
      taskId: '',
      withdrawalId: params.withdrawal.id,
      createdBy: adminUid,
      createdAt: serverTimestamp(),
    });
    batch.set(auditRef, {
      action: 'withdrawal_rejected',
      adminUid,
      adminEmail,
      targetUserId: params.withdrawal.userId,
      withdrawalId: params.withdrawal.id,
      payoutMethod: params.withdrawal.payoutMethod,
      amountLkr: params.withdrawal.amountLkr,
      paymentReference: cleanRef,
      note: cleanNote || 'Withdrawal rejected and refunded to worker balance',
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    await createNotificationSafe({
      recipientId: params.withdrawal.userId,
      senderId: adminUid,
      type: params.action === 'paid' ? 'withdrawal_paid' : 'withdrawal_rejected',
      titleEn:
        params.action === 'paid'
          ? `Withdrawal paid (${formatLkr(params.withdrawal.amountLkr)})`
          : `Withdrawal rejected & refunded (${formatLkr(params.withdrawal.amountLkr)})`,
      titleSi:
        params.action === 'paid'
          ? `මුදල් ගෙවීම සම්පූර්ණයි (${formatLkr(params.withdrawal.amountLkr)})`
          : `මුදල් ඉල්ලීම ප්‍රතික්ෂේප කර ආපසු දෙන ලදී (${formatLkr(params.withdrawal.amountLkr)})`,
      bodyEn:
        params.action === 'paid'
          ? `Payment recorded (Ref: ${cleanRef}).`
          : `Funds were returned to your available LKR balance${cleanNote ? `: ${cleanNote}` : '.'}`,
      bodySi:
        params.action === 'paid'
          ? `ගෙවීම සටහන් කළා (Ref: ${cleanRef}).`
          : `මුදල ඔබගේ පවතින LKR ශේෂයට ආපසු එක් කරන ලදී.`,
      relatedId: params.withdrawal.id,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `withdrawals/${params.withdrawal.id}`);
  }
}

export async function adminManualWalletAdjustment(params: {
  targetUserId: string;
  amountLkr: number;
  description: string;
}): Promise<void> {
  const adminUid = auth.currentUser?.uid;
  if (!adminUid) throw new Error('Admin authentication required.');
  const adminEmail = (auth.currentUser?.email || '').slice(0, 150);

  const amount = Math.round(params.amountLkr * 100) / 100;
  if (!Number.isFinite(amount) || amount === 0 || Math.abs(amount) > 500000) {
    throw new Error('Adjustment amount must be non-zero and within ±Rs. 500,000.00.');
  }

  const targetWallet = await fetchWallet(params.targetUserId);
  if (!targetWallet) {
    throw new Error('Target user wallet record does not exist.');
  }
  if (targetWallet.balanceLkr + amount < 0) {
    throw new Error('Adjustment cannot reduce the user available ledger balance below Rs. 0.00.');
  }

  const entryId = generateSafeId('adj');
  const auditId = generateSafeId('audit');
  const cleanDesc = params.description.trim().slice(0, 200);
  const batch = writeBatch(db);

  batch.set(doc(db, 'ledgerEntries', entryId), {
    userId: params.targetUserId,
    type: 'admin_adjustment',
    amountLkr: amount,
    description: cleanDesc,
    submissionId: '',
    taskId: '',
    withdrawalId: '',
    createdBy: adminUid,
    createdAt: serverTimestamp(),
  });

  const walletUpdates: Record<string, unknown> = {
    balanceLkr: increment(amount),
    lastEntryId: entryId,
    updatedAt: serverTimestamp(),
  };
  if (amount > 0) {
    walletUpdates.totalEarnedLkr = increment(amount);
  }
  batch.update(doc(db, 'wallets', params.targetUserId), walletUpdates);

  batch.set(doc(db, 'paymentAuditLogs', auditId), {
    action: 'wallet_adjustment',
    adminUid,
    adminEmail,
    targetUserId: params.targetUserId,
    withdrawalId: '',
    payoutMethod: 'manual_adjustment',
    amountLkr: amount,
    paymentReference: entryId,
    note: cleanDesc,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    await createNotificationSafe({
      recipientId: params.targetUserId,
      senderId: adminUid,
      type: 'reward_credited',
      titleEn: `Ledger adjustment (${formatLkr(amount)})`,
      titleSi: `පසුම්බි ලේඛන සැකසීම (${formatLkr(amount)})`,
      bodyEn: cleanDesc,
      bodySi: cleanDesc,
      relatedId: entryId,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `wallets/${params.targetUserId}`);
  }
}
