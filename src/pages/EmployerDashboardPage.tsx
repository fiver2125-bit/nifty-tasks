import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  PauseCircle,
  PlayCircle,
  PlusCircle,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  containsProhibitedEngagement,
  formatDateTime,
  formatLkr,
  formatUserError,
  getFutureDateIso,
  isSafeHttpUrl,
} from '../lib/utils';
import {
  approveSubmissionAtomic,
  createTask,
  fetchEmployerSubmissions,
  fetchEmployerTasks,
  rejectSubmission,
  toggleEmployerTaskStatus,
} from '../services/firestoreService';
import {
  FIELD_LIMITS,
  ProofType,
  SubmissionItem,
  SubmissionStatus,
  TaskCategory,
  TaskItem,
} from '../types';

export function EmployerDashboardPage() {
  const { navigate, t, firebaseUser, profile, refreshNotifications, showToast } = useApp();
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [subFilter, setSubFilter] = useState<SubmissionStatus>('pending');
  const [busySubId, setBusySubId] = useState<string | null>(null);
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadEmployerData = async () => {
    if (!firebaseUser) return;
    setLoading(true);
    setActionError(null);
    try {
      const [myTasks, mySubs] = await Promise.all([
        fetchEmployerTasks(firebaseUser.uid),
        fetchEmployerSubmissions(firebaseUser.uid),
      ]);
      setTasks(myTasks);
      setSubmissions(mySubs);
    } catch (err) {
      setActionError(formatUserError(err, 'Unable to load employer workspace.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployerData();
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

  if (profile.role !== 'employer') {
    return (
      <div className="bg-[#0C1322] border border-amber-500/40 rounded-xl p-8 space-y-4">
        <p className="text-sm text-amber-200">{t.employer.roleNotice}</p>
        <button
          type="button"
          onClick={() => navigate({ page: 'worker-dashboard' })}
          className="px-4 py-2.5 rounded-lg bg-cyan-500 text-slate-950 text-sm font-semibold"
        >
          {t.nav.workerHub}
        </button>
      </div>
    );
  }

  const handleApprove = async (sub: SubmissionItem) => {
    const task = tasks.find((tk) => tk.id === sub.taskId);
    if (!task) return;
    setBusySubId(sub.id);
    setActionError(null);
    try {
      await approveSubmissionAtomic({
        submission: sub,
        task,
        reviewNote: reviewNotes[sub.id] || 'Approved',
      });
      showToast(`Approved submission by ${sub.workerName}`, 'success');
      await Promise.all([loadEmployerData(), refreshNotifications()]);
    } catch (err) {
      setActionError(formatUserError(err, 'Failed to approve submission.'));
    } finally {
      setBusySubId(null);
    }
  };

  const handleReject = async (sub: SubmissionItem) => {
    setBusySubId(sub.id);
    setActionError(null);
    try {
      await rejectSubmission(sub, reviewNotes[sub.id] || 'Does not meet task instructions.');
      showToast(`Rejected submission by ${sub.workerName}`, 'info');
      await Promise.all([loadEmployerData(), refreshNotifications()]);
    } catch (err) {
      setActionError(formatUserError(err, 'Failed to reject submission.'));
    } finally {
      setBusySubId(null);
    }
  };

  const handleToggleTask = async (task: TaskItem) => {
    if (task.status !== 'active' && task.status !== 'paused') return;
    const next = task.status === 'active' ? 'paused' : 'active';
    setBusyTaskId(task.id);
    setActionError(null);
    try {
      await toggleEmployerTaskStatus(task.id, next);
      showToast(next === 'paused' ? 'Task paused.' : 'Task resumed.', 'info');
      await loadEmployerData();
    } catch (err) {
      setActionError(formatUserError(err, 'Unable to update task status.'));
    } finally {
      setBusyTaskId(null);
    }
  };

  const activeTasksCount = tasks.filter((tk) => tk.status === 'active').length;
  const completedTasksCount = tasks.filter((tk) => tk.status === 'completed').length;
  const totalBudget = tasks.reduce((sum, tk) => sum + tk.budgetLkr, 0);
  const remainingBudget = tasks.reduce(
    (sum, tk) => sum + Math.max(0, tk.budgetLkr - tk.approvedCount * tk.rewardLkr),
    0
  );
  const pendingSubs = submissions.filter((s) => s.status === 'pending');
  const filteredSubs = submissions.filter((s) => s.status === subFilter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {t.employer.title}
          </h1>
          <p className="text-sm text-slate-400">{t.employer.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => navigate({ page: 'create-task' })}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{t.employer.newTaskBtn}</span>
        </button>
      </div>

      {/* Employer KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.employer.activeTasks}</p>
          <p className="text-xl font-mono font-semibold text-white tabular-nums">
            {activeTasksCount}
          </p>
        </div>
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.employer.completedTasks}</p>
          <p className="text-xl font-mono font-semibold text-emerald-400 tabular-nums">
            {completedTasksCount}
          </p>
        </div>
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.employer.committedBudget}</p>
          <p className="text-xl font-mono font-semibold text-white tabular-nums">
            {formatLkr(totalBudget)}
          </p>
        </div>
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.employer.remainingBudget}</p>
          <p className="text-xl font-mono font-semibold text-cyan-400 tabular-nums">
            {formatLkr(remainingBudget)}
          </p>
        </div>
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-400">{t.employer.pendingReviews}</p>
          <p className="text-xl font-mono font-semibold text-amber-300 tabular-nums">
            {pendingSubs.length}
          </p>
        </div>
      </div>

      {actionError && (
        <div className="bg-rose-950/50 border border-rose-500/40 rounded-lg p-4 text-xs text-rose-200">
          {actionError}
        </div>
      )}

      {/* Submission Review Queue & History */}
      <section className="bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-semibold text-white">
            {t.employer.reviewQueueHeading}
          </h2>
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#050914] border border-slate-800">
            {(['pending', 'approved', 'rejected'] as SubmissionStatus[]).map((statusKey) => (
              <button
                key={statusKey}
                type="button"
                onClick={() => setSubFilter(statusKey)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  subFilter === statusKey
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {statusKey === 'pending'
                  ? t.employer.submissionFilterPending
                  : statusKey === 'approved'
                  ? t.employer.submissionFilterApproved
                  : t.employer.submissionFilterRejected}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-400">{t.common.loading}</div>
        ) : filteredSubs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">{t.employer.noPendingReviews}</div>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {filteredSubs.map((sub) => (
              <div key={sub.id} className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-400">
                      {sub.workerName}
                      <span aria-hidden="true"> · </span>
                      {formatDateTime(sub.createdAt)}
                      <span aria-hidden="true"> · </span>
                      <span
                        className={
                          sub.status === 'approved'
                            ? 'text-emerald-400'
                            : sub.status === 'rejected'
                            ? 'text-rose-400'
                            : 'text-amber-300'
                        }
                      >
                        {t.statuses[sub.status]}
                      </span>
                    </p>
                    <h3 className="font-semibold text-white text-sm mt-0.5">{sub.taskTitle}</h3>
                  </div>
                  <span className="font-mono text-sm font-semibold text-cyan-400 tabular-nums">
                    {formatLkr(sub.rewardLkr)}
                  </span>
                </div>

                {sub.proofText && (
                  <p className="text-sm text-slate-200 bg-[#050914] border border-slate-800 rounded-lg p-3.5">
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

                {sub.status === 'pending' ? (
                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <input
                      type="text"
                      value={reviewNotes[sub.id] || ''}
                      onChange={(e) =>
                        setReviewNotes((prev) => ({ ...prev, [sub.id]: e.target.value }))
                      }
                      placeholder={t.employer.reviewNotePlaceholder}
                      maxLength={FIELD_LIMITS.reviewNoteMax}
                      className="flex-1 px-3.5 py-2 rounded-lg bg-[#050914] border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busySubId === sub.id}
                        onClick={() => handleApprove(sub)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t.employer.approveBtn}</span>
                      </button>
                      <button
                        type="button"
                        disabled={busySubId === sub.id}
                        onClick={() => handleReject(sub)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-rose-500/40 text-rose-300 hover:bg-rose-500/10 disabled:opacity-50 text-xs font-semibold transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{t.employer.rejectBtn}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  sub.reviewNote && (
                    <p className="text-xs text-slate-400">Reviewer note: {sub.reviewNote}</p>
                  )
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Employer's Posted Tasks Table */}
      <section className="bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800/80">
          <h2 className="font-display text-base font-semibold text-white">
            {t.employer.myTasksHeading}
          </h2>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-400">{t.common.loading}</div>
        ) : tasks.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="font-semibold text-white text-sm">{t.employer.noTasksTitle}</p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">{t.employer.noTasksDesc}</p>
            <button
              type="button"
              onClick={() => navigate({ page: 'create-task' })}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
            >
              {t.employer.newTaskBtn}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800/80 text-xs text-slate-400">
                  <th className="py-3 px-6 font-medium">Title</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Slots</th>
                  <th className="py-3 px-4 font-medium text-right">Total Budget</th>
                  <th className="py-3 px-4 font-medium text-right">Remaining</th>
                  <th className="py-3 px-6 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {tasks.map((task) => {
                  const taskRemaining = Math.max(
                    0,
                    task.budgetLkr - task.approvedCount * task.rewardLkr
                  );
                  return (
                    <tr key={task.id} className="hover:bg-slate-900/40">
                      <td className="py-3 px-6">
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'task-detail', taskId: task.id })}
                          className="font-medium text-white hover:text-cyan-400 text-left line-clamp-1"
                        >
                          {task.title}
                        </button>
                        <p className="text-xs text-slate-400">{t.categories[task.category]}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-300 whitespace-nowrap">
                        {t.statuses[task.status]}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                        {task.approvedCount} / {task.maxWorkers}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-300 whitespace-nowrap">
                        {formatLkr(task.budgetLkr)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-cyan-400 whitespace-nowrap">
                        {formatLkr(taskRemaining)}
                      </td>
                      <td className="py-3 px-6 text-right whitespace-nowrap">
                        {(task.status === 'active' || task.status === 'paused') && (
                          <button
                            type="button"
                            disabled={busyTaskId === task.id}
                            onClick={() => handleToggleTask(task)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-50 px-2.5 py-1.5 rounded border border-slate-700"
                          >
                            {task.status === 'active' ? (
                              <>
                                <PauseCircle className="w-3.5 h-3.5" />
                                <span>{t.employer.pauseTask}</span>
                              </>
                            ) : (
                              <>
                                <PlayCircle className="w-3.5 h-3.5" />
                                <span>{t.employer.resumeTask}</span>
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export function CreateTaskPage() {
  const { navigate, t, firebaseUser, profile, platformSettings, showToast } = useApp();
  const availableCategories = platformSettings.enabledCategories;

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>(
    availableCategories[0] || 'website_testing'
  );
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [proofType, setProofType] = useState<ProofType>('text');
  const [rewardLkr, setRewardLkr] = useState(250);
  const [maxWorkers, setMaxWorkers] = useState(10);
  const [deadline, setDeadline] = useState(() => getFutureDateIso(14));
  const [policyConfirmed, setPolicyConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (availableCategories.length > 0 && !availableCategories.includes(category)) {
      setCategory(availableCategories[0]);
    }
  }, [availableCategories, category]);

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

  if (profile.role !== 'employer') {
    return (
      <div className="bg-[#0C1322] border border-amber-500/40 rounded-xl p-8 space-y-4">
        <p className="text-sm text-amber-200">{t.employer.roleNotice}</p>
        <button
          type="button"
          onClick={() => navigate({ page: 'worker-dashboard' })}
          className="px-4 py-2.5 rounded-lg bg-cyan-500 text-slate-950 text-sm font-semibold"
        >
          {t.nav.workerHub}
        </button>
      </div>
    );
  }

  const totalBudget =
    Number.isFinite(rewardLkr) && Number.isFinite(maxWorkers)
      ? Math.max(0, Math.round(rewardLkr) * Math.round(maxWorkers))
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!platformSettings.allowNewTasks) {
      setFormError(t.createTask.newTasksDisabledNotice);
      return;
    }

    const combinedText = `${title} ${description} ${instructions}`;
    if (containsProhibitedEngagement(combinedText)) {
      setFormError(t.createTask.prohibitedNotice);
      return;
    }

    if (title.trim().length < FIELD_LIMITS.taskTitleMin) {
      setFormError(`Title must be at least ${FIELD_LIMITS.taskTitleMin} characters.`);
      return;
    }
    if (description.trim().length < FIELD_LIMITS.taskDescriptionMin) {
      setFormError(`Summary must be at least ${FIELD_LIMITS.taskDescriptionMin} characters.`);
      return;
    }
    if (instructions.trim().length < FIELD_LIMITS.taskInstructionsMin) {
      setFormError(`Instructions must be at least ${FIELD_LIMITS.taskInstructionsMin} characters.`);
      return;
    }
    if (!Number.isFinite(rewardLkr) || rewardLkr < FIELD_LIMITS.rewardMinLkr || rewardLkr > FIELD_LIMITS.rewardMaxLkr) {
      setFormError(
        `Reward must be between Rs. ${FIELD_LIMITS.rewardMinLkr} and Rs. ${FIELD_LIMITS.rewardMaxLkr}.`
      );
      return;
    }
    if (!Number.isFinite(maxWorkers) || maxWorkers < FIELD_LIMITS.maxWorkersMin || maxWorkers > FIELD_LIMITS.maxWorkersMax) {
      setFormError(
        `Worker count must be between ${FIELD_LIMITS.maxWorkersMin} and ${FIELD_LIMITS.maxWorkersMax}.`
      );
      return;
    }
    if (!policyConfirmed) {
      setFormError('Please confirm compliance with the prohibited social engagement policy.');
      return;
    }

    setSubmitting(true);
    try {
      const taskId = await createTask({
        employerId: firebaseUser.uid,
        employerName: profile.displayName,
        title,
        category,
        description,
        instructions,
        proofType,
        rewardLkr,
        maxWorkers,
        deadline,
      });
      showToast('Task published to marketplace.', 'success');
      navigate({ page: 'task-detail', taskId });
    } catch (err) {
      setFormError(formatUserError(err, 'Unable to create task.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          {t.createTask.title}
        </h1>
        <p className="text-sm text-slate-400">{t.createTask.subtitle}</p>
      </div>

      {!platformSettings.allowNewTasks && (
        <div className="bg-amber-950/50 border border-amber-500/40 rounded-xl p-4 text-xs text-amber-200">
          {t.createTask.newTasksDisabledNotice}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 sm:p-8 space-y-5"
      >
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">
            {t.createTask.taskTitleLabel}
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.createTask.taskTitlePlaceholder}
            maxLength={FIELD_LIMITS.taskTitleMax}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              {t.createTask.categoryLabel}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskCategory)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {t.categories[cat]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              {t.createTask.proofTypeLabel}
            </label>
            <select
              value={proofType}
              onChange={(e) => setProofType(e.target.value as ProofType)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
            >
              <option value="text">{t.proofTypes.text}</option>
              <option value="url">{t.proofTypes.url}</option>
              <option value="screenshot">{t.proofTypes.screenshot}</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">
            {t.createTask.descriptionLabel}
          </label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t.createTask.descriptionPlaceholder}
            maxLength={FIELD_LIMITS.taskDescriptionMax}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">
            {t.createTask.instructionsLabel}
          </label>
          <textarea
            rows={5}
            required
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder={t.createTask.instructionsPlaceholder}
            maxLength={FIELD_LIMITS.taskInstructionsMax}
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              {t.createTask.rewardLkrLabel}
            </label>
            <input
              type="number"
              min={FIELD_LIMITS.rewardMinLkr}
              max={FIELD_LIMITS.rewardMaxLkr}
              required
              value={rewardLkr}
              onChange={(e) => setRewardLkr(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              {t.createTask.maxWorkersLabel}
            </label>
            <input
              type="number"
              min={FIELD_LIMITS.maxWorkersMin}
              max={FIELD_LIMITS.maxWorkersMax}
              required
              value={maxWorkers}
              onChange={(e) => setMaxWorkers(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              {t.createTask.deadlineLabel}
            </label>
            <input
              type="date"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div className="bg-[#050914] border border-slate-800 rounded-lg p-4 flex items-center justify-between">
          <span className="text-xs text-slate-400">{t.createTask.totalBudgetLabel}</span>
          <span className="text-lg font-mono font-semibold text-cyan-400 tabular-nums">
            {formatLkr(totalBudget)}
          </span>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={policyConfirmed}
            onChange={(e) => setPolicyConfirmed(e.target.checked)}
            className="mt-0.5 rounded border-slate-700 bg-[#050914] text-cyan-500"
          />
          <span>{t.createTask.policyConfirm}</span>
        </label>

        {formError && (
          <p className="text-xs text-rose-400 bg-rose-950/40 border border-rose-500/30 rounded-lg p-3">
            {formError}
          </p>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting || !platformSettings.allowNewTasks}
            className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition-colors"
          >
            {submitting ? t.createTask.publishing : t.createTask.publishBtn}
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: 'employer-dashboard' })}
            className="px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white text-sm"
          >
            {t.common.cancel}
          </button>
        </div>
      </form>
    </div>
  );
}
