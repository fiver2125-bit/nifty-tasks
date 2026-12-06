import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Flag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLkr, formatUserError, isSafeHttpUrl } from '../lib/utils';
import {
  fetchSubmissionForTaskWorker,
  fetchTaskById,
  submitTaskProof,
} from '../services/firestoreService';
import { FIELD_LIMITS, SubmissionItem, TaskItem } from '../types';

export function TaskDetailPage({ taskId }: { taskId: string }) {
  const { navigate, t, firebaseUser, profile, refreshNotifications, showToast } = useApp();
  const [task, setTask] = useState<TaskItem | null>(null);
  const [existingSub, setExistingSub] = useState<SubmissionItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [proofText, setProofText] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([
      fetchTaskById(taskId),
      firebaseUser ? fetchSubmissionForTaskWorker(taskId, firebaseUser.uid) : Promise.resolve(null),
    ])
      .then(([taskData, subData]) => {
        if (!active) return;
        setTask(taskData);
        setExistingSub(subData);
      })
      .catch((err) => {
        if (!active) return;
        setError(formatUserError(err, 'Unable to load task details.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [taskId, firebaseUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || !firebaseUser || !profile) return;

    setSubmitError(null);
    const trimmedText = proofText.trim();
    const trimmedUrl = proofUrl.trim();

    if (task.proofType === 'text' && trimmedText.length < 5) {
      setSubmitError('Please enter at least 5 characters of written proof.');
      return;
    }

    if ((task.proofType === 'url' || task.proofType === 'screenshot') && !isSafeHttpUrl(trimmedUrl)) {
      setSubmitError('Please enter a valid http:// or https:// URL.');
      return;
    }

    if (trimmedText.length > FIELD_LIMITS.proofTextMax) {
      setSubmitError(`Proof text cannot exceed ${FIELD_LIMITS.proofTextMax} characters.`);
      return;
    }

    setSubmitting(true);
    try {
      await submitTaskProof({
        task,
        workerId: firebaseUser.uid,
        workerName: profile.displayName,
        proofText: trimmedText,
        proofUrl: trimmedUrl,
      });
      setSubmitSuccess(true);
      showToast(t.taskDetail.submittedSuccess, 'success');
      const [updated] = await Promise.all([
        fetchSubmissionForTaskWorker(task.id, firebaseUser.uid),
        refreshNotifications(),
      ]);
      setExistingSub(updated);
    } catch (err) {
      setSubmitError(formatUserError(err, 'Submission failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="h-8 w-44 bg-slate-800/70 rounded animate-pulse" />
        <div className="h-72 bg-[#0C1322] border border-slate-800 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <p className="text-base text-rose-300">{error || 'Task not found or no longer active.'}</p>
        <button
          type="button"
          onClick={() => navigate({ page: 'marketplace' })}
          className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm font-medium"
        >
          {t.taskDetail.backToMarketplace}
        </button>
      </div>
    );
  }

  const isOwnTask = firebaseUser?.uid === task.employerId;
  const slotsLeft = Math.max(0, task.maxWorkers - task.approvedCount);
  const taskClosed = task.status !== 'active' || slotsLeft <= 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate({ page: 'marketplace' })}
          className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-cyan-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.taskDetail.backToMarketplace}</span>
        </button>

        <button
          type="button"
          onClick={() => navigate({ page: 'report', taskId: task.id })}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-300 transition-colors"
        >
          <Flag className="w-3.5 h-3.5" />
          <span>{t.taskDetail.reportThisTask}</span>
        </button>
      </div>

      {/* Main Task Header & Specs */}
      <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <p className="text-xs text-slate-400">
            {t.categories[task.category]}
            <span aria-hidden="true"> · </span>
            {t.taskDetail.postedBy}: {task.employerName}
            <span aria-hidden="true"> · </span>
            {t.statuses[task.status]}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {task.title}
          </h1>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-800/80">
          <div>
            <p className="text-xs text-slate-400">{t.taskDetail.reward}</p>
            <p className="text-xl font-mono font-semibold text-cyan-400 tabular-nums mt-0.5">
              {formatLkr(task.rewardLkr)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">{t.taskDetail.slots}</p>
            <p className="text-base font-mono font-semibold text-white tabular-nums mt-1">
              {task.approvedCount} / {task.maxWorkers}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">{t.taskDetail.deadline}</p>
            <p className="text-base font-medium text-white tabular-nums mt-1">{task.deadline}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">{t.taskDetail.proofRequired}</p>
            <p className="text-sm font-medium text-slate-200 mt-1">{t.proofTypes[task.proofType]}</p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          <h2 className="text-sm font-semibold text-white">{t.taskDetail.descriptionHeading}</h2>
          <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
            {task.description}
          </p>
        </div>

        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          <h2 className="text-sm font-semibold text-white">{t.taskDetail.instructionsHeading}</h2>
          <div className="bg-[#050914] border border-slate-800 rounded-lg p-5 text-sm text-slate-200 leading-relaxed whitespace-pre-line">
            {task.instructions}
          </div>
        </div>
      </div>

      {/* Proof Submission Panel */}
      <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-xl font-semibold text-white">
          {t.taskDetail.submitProofHeading}
        </h2>

        {!firebaseUser ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">{t.taskDetail.signInToSubmit}</p>
            <button
              type="button"
              onClick={() => navigate({ page: 'login' })}
              className="px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors"
            >
              {t.nav.signIn}
            </button>
          </div>
        ) : !profile ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">{t.taskDetail.signInToSubmit}</p>
            <button
              type="button"
              onClick={() => navigate({ page: 'register' })}
              className="px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors"
            >
              {t.nav.register}
            </button>
          </div>
        ) : isOwnTask ? (
          <p className="text-sm text-amber-300">{t.taskDetail.ownTaskNotice}</p>
        ) : profile.role !== 'worker' ? (
          <p className="text-sm text-amber-300">{t.taskDetail.employerCannotSubmitNotice}</p>
        ) : profile.status === 'suspended' ? (
          <p className="text-sm text-rose-300">{t.common.suspendedNotice}</p>
        ) : existingSub ? (
          <div className="space-y-3 bg-[#050914] border border-slate-800 rounded-lg p-5">
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{submitSuccess ? t.taskDetail.submittedSuccess : t.taskDetail.alreadySubmitted}</span>
            </div>
            <p className="text-xs text-slate-400">
              {t.statuses[existingSub.status]}
              {existingSub.reviewNote ? ` · ${existingSub.reviewNote}` : ''}
            </p>
            <button
              type="button"
              onClick={() => navigate({ page: 'submissions' })}
              className="px-4 py-2 rounded-lg border border-slate-700 hover:border-cyan-500 text-xs font-semibold text-slate-200"
            >
              {t.nav.submissions}
            </button>
          </div>
        ) : taskClosed ? (
          <p className="text-sm text-slate-400">{t.taskDetail.taskClosedNotice}</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {(task.proofType === 'url' || task.proofType === 'screenshot') && (
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  {task.proofType === 'screenshot'
                    ? t.taskDetail.screenshotUrlLabel
                    : t.taskDetail.proofUrlLabel}
                </label>
                <input
                  type="url"
                  required
                  value={proofUrl}
                  onChange={(e) => setProofUrl(e.target.value)}
                  placeholder={
                    task.proofType === 'screenshot'
                      ? t.taskDetail.screenshotUrlPlaceholder
                      : t.taskDetail.proofUrlPlaceholder
                  }
                  maxLength={FIELD_LIMITS.proofUrlMax}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                {t.taskDetail.proofTextLabel}
              </label>
              <textarea
                rows={4}
                required={task.proofType === 'text'}
                value={proofText}
                onChange={(e) => setProofText(e.target.value)}
                placeholder={t.taskDetail.proofTextPlaceholder}
                maxLength={FIELD_LIMITS.proofTextMax}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {submitError && <p className="text-xs text-rose-400">{submitError}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors"
            >
              {submitting ? t.taskDetail.submitting : t.taskDetail.submitProofBtn}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
