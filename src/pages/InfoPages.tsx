import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mail, MessageSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateTime, formatLkr, formatUserError } from '../lib/utils';
import {
  fetchTaskById,
  fetchUserSupportMessages,
  submitSupportMessage,
  submitTaskReport,
} from '../services/firestoreService';
import { FIELD_LIMITS, ReportReason, SupportMessageItem } from '../types';

export function HelpPage() {
  const { t, lang, navigate, platformSettings } = useApp();
  const minStr = formatLkr(platformSettings.minWithdrawalLkr);

  const faqs =
    lang === 'si'
      ? [
          {
            q: 'මෙම වේදිකාවේ මුදල් ගෙවීම් සිදුවන්නේ කෙසේද?',
            a: `සේවායෝජකයින් විසින් ඔබගේ සාක්ෂි අනුමත කළ පසු LKR මුදල ඔබේ පසුම්බි ලේඛනයට එක් වේ. මෙම මුල් අනුවාදයේ ස්වයංක්‍රීය ගෙවීම් ද්වාරයක් නොමැති අතර, අවම ${minStr} ක් වූ පසු ඉල්ලීම් පරිපාලක විසින් අතින් සමාලෝචනය කර ගෙවීම් සිදු කරයි.`,
          },
          {
            q: 'කුමන කාර්යයන් තහනම් කර තිබේද?',
            a: 'ව්‍යාජ YouTube views, likes, subscribers, comments හෝ කෘත්‍රිම සමාජ මාධ්‍ය ප්‍රතිචාර ඉල්ලන සියලුම කාර්යයන් තහනම්ය.',
          },
          {
            q: 'ආදායම සහතික කර තිබේද?',
            a: 'නැත. NIFTY TASKS ස්ථිර ආදායමක් පොරොන්දු නොවේ. ආදායම පවතින කාර්යයන් සහ නිවැරදි සාක්ෂි අනුමැතිය මත රඳා පවතී.',
          },
        ]
      : [
          {
            q: 'How does the LKR Wallet Ledger and payout process work?',
            a: `Approved task rewards credit your LKR wallet ledger record. In this MVP release there is no automated payment gateway; once your balance reaches ${minStr}, you can submit a withdrawal request. Administrators manually review requests, approve them, and record payouts from verified funds actually received.`,
          },
          {
            q: 'Which task categories are permitted?',
            a: 'Only Website Testing, Surveys, Research, Data Collection, Content Review, and Genuine Feedback are allowed. Paid fake YouTube views, likes, subscribers, comments, or manipulated social engagement are strictly prohibited.',
          },
          {
            q: 'Are earnings guaranteed on NIFTY TASKS?',
            a: 'No. NIFTY TASKS does not promise guaranteed earnings. Earnings depend entirely on open tasks published by employers and approval of accurate, verifiable work.',
          },
        ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-white">{t.info.helpTitle}</h1>
        <p className="text-sm text-slate-400">{t.landing.mvpBannerBody}</p>
      </div>

      <div className="space-y-4">
        {faqs.map((item) => (
          <div
            key={item.q}
            className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 space-y-2"
          >
            <h2 className="font-semibold text-base text-white">{item.q}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="button"
          onClick={() => navigate({ page: 'marketplace' })}
          className="px-4 py-2.5 rounded-lg bg-cyan-500 text-slate-950 text-sm font-semibold"
        >
          {t.nav.marketplace}
        </button>
        <button
          type="button"
          onClick={() => navigate({ page: 'contact' })}
          className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
        >
          {t.nav.contact}
        </button>
        <button
          type="button"
          onClick={() => navigate({ page: 'report' })}
          className="px-4 py-2.5 rounded-lg border border-slate-700 text-slate-200 text-sm font-medium"
        >
          {t.nav.reportTask}
        </button>
      </div>
    </div>
  );
}

export function ContactUsPage() {
  const { t, firebaseUser, profile, platformSettings, navigate, showToast } = useApp();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [history, setHistory] = useState<SupportMessageItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const loadHistory = async () => {
    if (!firebaseUser) return;
    setLoadingHistory(true);
    try {
      const list = await fetchUserSupportMessages(firebaseUser.uid);
      setHistory(list);
    } catch (err) {
      setError(formatUserError(err, 'Unable to load your support messages.'));
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [firebaseUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      navigate({ page: 'login' });
      return;
    }
    setError(null);
    setSuccess(false);

    if (subject.trim().length < FIELD_LIMITS.supportSubjectMin) {
      setError(`Subject must be at least ${FIELD_LIMITS.supportSubjectMin} characters.`);
      return;
    }
    if (message.trim().length < FIELD_LIMITS.supportMessageMin) {
      setError(`Message must be at least ${FIELD_LIMITS.supportMessageMin} characters.`);
      return;
    }

    setSubmitting(true);
    try {
      await submitSupportMessage({
        userId: firebaseUser.uid,
        senderName: profile?.displayName || firebaseUser.displayName || 'NIFTY Member',
        senderEmail: profile?.email || firebaseUser.email || '',
        subject,
        message,
      });
      setSubject('');
      setMessage('');
      setSuccess(true);
      showToast(t.info.contactSuccess, 'success');
      await loadHistory();
    } catch (err) {
      setError(formatUserError(err, 'Unable to send support message.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold text-white">{t.info.contactTitle}</h1>
          <p className="text-sm text-slate-400">{t.info.contactSubtitle}</p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-slate-300 bg-[#0C1322] border border-slate-800 rounded-lg px-3.5 py-2">
          <Mail className="w-4 h-4 text-cyan-400" />
          <span className="font-mono">{platformSettings.supportEmail}</span>
        </div>
      </div>

      {!firebaseUser ? (
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-8 space-y-4">
          <p className="text-sm text-slate-300">{t.taskDetail.signInToSubmit}</p>
          <button
            type="button"
            onClick={() => navigate({ page: 'login' })}
            className="px-5 py-2.5 rounded-lg bg-cyan-500 text-slate-950 text-sm font-semibold"
          >
            {t.nav.signIn}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-6 bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 space-y-4 h-fit"
          >
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                {t.info.contactSubjectLabel}
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={FIELD_LIMITS.supportSubjectMax}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                {t.info.contactMessageLabel}
              </label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={FIELD_LIMITS.supportMessageMax}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            {error && <p className="text-xs text-rose-400">{error}</p>}
            {success && (
              <p className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>{t.info.contactSuccess}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 text-sm font-semibold transition-colors"
            >
              {submitting ? t.common.loading : t.info.contactSubmitBtn}
            </button>
          </form>

          <section className="lg:col-span-6 bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800/80 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-cyan-400" />
              <h2 className="font-display text-base font-semibold text-white">
                {t.info.contactHistoryTitle}
              </h2>
            </div>

            {loadingHistory ? (
              <div className="p-6 text-sm text-slate-400">{t.common.loading}</div>
            ) : history.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">{t.info.contactEmpty}</div>
            ) : (
              <div className="divide-y divide-slate-800/70">
                {history.map((item) => (
                  <div key={item.id} className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white">{item.subject}</p>
                      <span
                        className={`text-xs font-semibold ${
                          item.status === 'resolved' ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {t.statuses[item.status]}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">{item.message}</p>
                    <p className="text-[11px] text-slate-500">{formatDateTime(item.createdAt)}</p>
                    {item.adminReply && (
                      <div className="bg-[#050914] border border-cyan-500/30 rounded-lg p-3 text-xs text-cyan-200">
                        <span className="font-semibold text-cyan-400">Admin: </span>
                        {item.adminReply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export function TermsPage() {
  const { t, lang } = useApp();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-display text-3xl font-bold text-white">{t.info.termsTitle}</h1>
      <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 sm:p-8 space-y-5 text-sm text-slate-300 leading-relaxed">
        <p>
          {lang === 'si'
            ? 'NIFTY TASKS භාවිතා කිරීමෙන් ඔබ පහත කොන්දේසිවලට එකඟ වේ:'
            : 'By accessing or using NIFTY TASKS, you agree to abide by the following marketplace rules:'}
        </p>
        <div className="space-y-2">
          <h2 className="font-semibold text-white">1. Prohibited Social Manipulation</h2>
          <p>
            Employers may not publish tasks requesting paid fake YouTube views, likes, subscribers,
            comments, or any artificial engagement manipulation across social platforms. Violations
            result in immediate task removal and account suspension.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="font-semibold text-white">2. No Guaranteed Earnings</h2>
          <p>
            NIFTY TASKS is an independent marketplace connecting employers and workers. We do not
            guarantee minimum task volume, approval outcomes, or fixed income.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="font-semibold text-white">3. MVP Ledger & Manual Payouts</h2>
          <p>
            In this initial version, wallets serve solely as an auditable LKR ledger. No automatic
            payment gateway is active. Administrators manually review withdrawal requests and record
            disbursements made strictly from verified funds received.
          </p>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  const { t } = useApp();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="font-display text-3xl font-bold text-white">{t.info.privacyTitle}</h1>
      <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 sm:p-8 space-y-5 text-sm text-slate-300 leading-relaxed">
        <div className="space-y-2">
          <h2 className="font-semibold text-white">1. Google Authentication Data</h2>
          <p>
            NIFTY TASKS uses Firebase Authentication with Google Sign-In. We store your account UID,
            verified email address, chosen display name, Sri Lankan district, and locked role
            strictly inside protected Cloud Firestore records.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="font-semibold text-white">2. PII & Payout Protection</h2>
          <p>
            Your email address, wallet balance, ledger transactions, and saved payout account
            details (including Payoneer, FaucetPay, Skrill, PayPal, Binance Pay, Perfect Money,
            crypto addresses, Local Bank Transfer, eZ Cash, and mCash) are restricted by Firestore
            security rules so only you and authorized platform administrators can read them.
          </p>
        </div>
        <div className="space-y-2">
          <h2 className="font-semibold text-white">3. Proof Submissions</h2>
          <p>
            Submitted proof text and URLs are visible only to you, the task employer reviewing the
            submission, and platform administrators for dispute resolution.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ReportTaskPage({ initialTaskId = '' }: { initialTaskId?: string }) {
  const { t, firebaseUser, navigate } = useApp();
  const [taskId, setTaskId] = useState(initialTaskId);
  const [reason, setReason] = useState<ReportReason>('fake_engagement');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      navigate({ page: 'login' });
      return;
    }
    setError(null);
    setSuccess(false);

    if (details.trim().length < FIELD_LIMITS.reportDetailsMin) {
      setError(`Please describe the issue in at least ${FIELD_LIMITS.reportDetailsMin} characters.`);
      return;
    }

    setSubmitting(true);
    try {
      const task = await fetchTaskById(taskId.trim());
      if (!task) {
        setError('Task ID not found. Please check the Task ID and try again.');
        return;
      }
      await submitTaskReport({
        taskId: task.id,
        taskTitle: task.title,
        reporterId: firebaseUser.uid,
        reason,
        details,
      });
      setSuccess(true);
      setDetails('');
    } catch (err) {
      setError(formatUserError(err, 'Unable to submit report.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-display text-3xl font-bold text-white">{t.info.reportTitle}</h1>
        <p className="text-sm text-slate-400">{t.info.reportSubtitle}</p>
      </div>

      <form
        onSubmit={handleReport}
        className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 sm:p-8 space-y-5"
      >
        {!firebaseUser && (
          <p className="text-xs text-amber-300">
            Please sign in with Google before submitting a moderation report.
          </p>
        )}

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">
            {t.info.reportTaskIdLabel}
          </label>
          <input
            type="text"
            required
            value={taskId}
            onChange={(e) => setTaskId(e.target.value)}
            placeholder="e.g., task_a1b2c3d4"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">
            {t.info.reportReasonLabel}
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value as ReportReason)}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
          >
            <option value="fake_engagement">Fake YouTube / Social Engagement Request</option>
            <option value="scam_or_phishing">Scam, Phishing, or Unsafe Link</option>
            <option value="unclear_instructions">Unclear or Impossible Instructions</option>
            <option value="underpaid_or_spam">Spam or Duplicate Listing</option>
            <option value="other">Other Policy Violation</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">
            {t.info.reportDetailsLabel}
          </label>
          <textarea
            rows={4}
            required
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            maxLength={FIELD_LIMITS.reportDetailsMax}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
          />
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}
        {success && (
          <p className="text-xs text-emerald-400">
            Report submitted. Administrators will review the flagged task.
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors"
        >
          {submitting ? t.common.loading : t.info.reportSubmitBtn}
        </button>
      </form>
    </div>
  );
}
