import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLkr } from '../lib/utils';
import { fetchActiveTasks } from '../services/firestoreService';
import { ALLOWED_CATEGORIES, TaskItem } from '../types';

export function LandingPage() {
  const { navigate, t, firebaseUser, profile, platformSettings } = useApp();
  const [featuredTasks, setFeaturedTasks] = useState<TaskItem[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);

  useEffect(() => {
    let active = true;
    fetchActiveTasks(4)
      .then((items) => {
        if (active) setFeaturedTasks(items);
      })
      .catch(() => {
        // Non-fatal on landing preview
      })
      .finally(() => {
        if (active) setLoadingTasks(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleEmployerCta = () => {
    if (!firebaseUser) {
      navigate({ page: 'login' });
    } else if (!profile) {
      navigate({ page: 'register' });
    } else {
      navigate({ page: 'create-task' });
    }
  };

  return (
    <div className="space-y-20 pb-12">
      {/* Hero Split Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium text-cyan-400 tracking-wide">
              {t.landing.heroEyebrow}
            </p>
            <h1
              className="font-display font-bold text-white tracking-tight leading-[1.12] max-w-2xl"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
            >
              {t.landing.heroTitle}
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-xl">
              {t.landing.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate({ page: 'marketplace' })}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.landing.heroPrimaryCta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleEmployerCta}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-700 hover:border-cyan-500/60 text-slate-100 hover:text-cyan-300 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.landing.heroSecondaryCta}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] sm:min-h-[360px] rounded-xl overflow-hidden border border-slate-800 bg-[#0C1322]">
              <img
                src="/src/assets/images/hero_nifty_workspace_1796518862508.jpg"
                alt="Digital specialist completing a structured web evaluation task on NIFTY TASKS"
                referrerPolicy="no-referrer"
                className="w-full h-full lg:h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050914]/85 via-[#050914]/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-200">
                <span>Colombo · Kandy · Galle · Islandwide</span>
                <span className="font-mono text-cyan-300 tabular-nums">LKR Ledger Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column KPI Strip Below Hero Split */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-10 pt-8 border-t border-slate-800/80">
          <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5">
            <p className="text-xs text-slate-400">{t.landing.stat1Label}</p>
            <p className="text-xl font-display font-semibold text-white tabular-nums mt-1">
              {t.landing.stat1Value}
            </p>
          </div>
          <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5">
            <p className="text-xs text-slate-400">{t.landing.stat2Label}</p>
            <p className="text-xl font-display font-semibold text-cyan-400 tabular-nums mt-1">
              {platformSettings.enabledCategories.length} Verified
            </p>
          </div>
          <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5">
            <p className="text-xs text-slate-400">{t.landing.stat3Label}</p>
            <p className="text-xl font-display font-semibold text-white mt-1">
              {t.landing.stat3Value}
            </p>
          </div>
          <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5">
            <p className="text-xs text-slate-400">{t.landing.stat4Label}</p>
            <p className="text-xl font-mono font-semibold text-white tabular-nums mt-1">
              {formatLkr(platformSettings.minWithdrawalLkr)}
            </p>
          </div>
        </div>
      </section>

      {/* Allowed Categories & Policy Integrity */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {t.landing.categoriesTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
              {t.landing.categoriesSubtitle}
            </p>
          </div>
          <div className="lg:col-span-5 flex lg:justify-end">
            <button
              type="button"
              onClick={() => navigate({ page: 'marketplace' })}
              className="text-sm font-semibold text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1.5 transition-colors"
            >
              <span>{t.landing.viewAllTasks}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(platformSettings.enabledCategories.length > 0
            ? platformSettings.enabledCategories
            : ALLOWED_CATEGORIES
          ).map((category, idx) => (
            <button
              key={category}
              type="button"
              onClick={() => navigate({ page: 'marketplace' })}
              className="text-left bg-[#0C1322] hover:bg-[#111B30] border border-slate-800/80 hover:border-cyan-500/40 rounded-xl p-6 transition-colors space-y-3"
            >
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono tabular-nums">
                <span>0{idx + 1}.</span>
                <span className="text-cyan-400">LKR</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-white">
                {t.categories[category]}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {t.categoryDescriptions[category]}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Editorial Visual Mechanism Section */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {t.landing.workflowTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-300">{t.landing.workflowSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Workers Track */}
          <div className="lg:col-span-6 bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-hidden flex flex-col">
            <div className="h-52 overflow-hidden bg-slate-900 border-b border-slate-800">
              <img
                src="/src/assets/images/feature_colombo_studio_1796518863153.jpg"
                alt="Remote worker reviewing microtask instructions from Sri Lanka"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 space-y-6 flex-1">
              <p className="text-xs font-semibold text-cyan-400 tracking-wide">
                {t.auth.roleWorker}
              </p>
              <div className="space-y-5">
                <div className="space-y-1">
                  <h3 className="font-semibold text-white text-base">{t.landing.workerStep1Title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{t.landing.workerStep1Desc}</p>
                </div>
                <div className="space-y-1 pt-4 border-t border-slate-800/80">
                  <h3 className="font-semibold text-white text-base">{t.landing.workerStep2Title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{t.landing.workerStep2Desc}</p>
                </div>
                <div className="space-y-1 pt-4 border-t border-slate-800/80">
                  <h3 className="font-semibold text-white text-base">{t.landing.workerStep3Title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{t.landing.workerStep3Desc}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Employers Track */}
          <div className="lg:col-span-6 bg-[#0C1322] border border-slate-800/80 rounded-xl overflow-hidden flex flex-col">
            <div className="h-52 overflow-hidden bg-slate-900 border-b border-slate-800">
              <img
                src="/src/assets/images/feature_task_review_1796518863027.jpg"
                alt="Employer reviewing structured usability and analytics submissions"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 space-y-6 flex-1">
              <p className="text-xs font-semibold text-blue-400 tracking-wide">
                {t.auth.roleEmployer}
              </p>
              <div className="space-y-5">
                <div className="space-y-1">
                  <h3 className="font-semibold text-white text-base">{t.landing.employerStep1Title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{t.landing.employerStep1Desc}</p>
                </div>
                <div className="space-y-1 pt-4 border-t border-slate-800/80">
                  <h3 className="font-semibold text-white text-base">{t.landing.employerStep2Title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{t.landing.employerStep2Desc}</p>
                </div>
                <div className="space-y-1 pt-4 border-t border-slate-800/80">
                  <h3 className="font-semibold text-white text-base">{t.landing.employerStep3Title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{t.landing.employerStep3Desc}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Active Firestore Tasks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-white">{t.landing.featuredTitle}</h2>
            <p className="text-sm text-slate-400">{t.landing.featuredSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'marketplace' })}
            className="text-sm font-semibold text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1.5"
          >
            <span>{t.landing.viewAllTasks}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {loadingTasks ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="h-36 bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 animate-pulse"
              />
            ))}
          </div>
        ) : featuredTasks.length === 0 ? (
          <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-base font-semibold text-white">{t.marketplace.emptyTitle}</p>
              <p className="text-sm text-slate-400">{t.marketplace.emptyDesc}</p>
            </div>
            <button
              type="button"
              onClick={handleEmployerCta}
              className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold whitespace-nowrap shrink-0"
            >
              {t.landing.heroSecondaryCta}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {featuredTasks.map((task) => {
              const slotsLeft = Math.max(0, task.maxWorkers - task.approvedCount);
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => navigate({ page: 'task-detail', taskId: task.id })}
                  className="text-left bg-[#0C1322] hover:bg-[#111B30] border border-slate-800/80 hover:border-cyan-500/40 rounded-xl p-6 transition-colors space-y-3"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs text-slate-400">
                      {t.categories[task.category]}
                      <span aria-hidden="true"> · </span>
                      {t.proofTypes[task.proofType]}
                    </span>
                    <span className="font-mono text-sm font-semibold text-cyan-400 tabular-nums shrink-0">
                      {formatLkr(task.rewardLkr)}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white line-clamp-1">
                    {task.title}
                  </h3>
                  <p className="text-sm text-slate-400 line-clamp-2">{task.description}</p>
                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 tabular-nums">
                    <span>{task.employerName}</span>
                    <span>
                      {slotsLeft} {t.marketplace.slotsRemaining}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* MVP Honesty & Policy Safeguard Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-2">
            <div className="flex items-center gap-2 text-cyan-400 text-sm font-semibold">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{t.landing.mvpBannerTitle}</span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{t.landing.mvpBannerBody}</p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Manual Admin Ledger Verification</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
