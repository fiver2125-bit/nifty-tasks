import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, PlusCircle, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLkr, formatUserError } from '../lib/utils';
import { fetchActiveTasks } from '../services/firestoreService';
import { ALLOWED_CATEGORIES, TaskCategory, TaskItem } from '../types';

export function MarketplacePage() {
  const { navigate, t, firebaseUser, profile, platformSettings } = useApp();
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TaskCategory>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'reward' | 'slots'>('newest');

  const visibleCategories =
    platformSettings.enabledCategories.length > 0
      ? platformSettings.enabledCategories
      : ALLOWED_CATEGORIES;

  const loadTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await fetchActiveTasks(60);
      setTasks(items);
    } catch (err) {
      setError(formatUserError(err, t.common.offlineError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = tasks.filter((item) => {
      if (!visibleCategories.includes(item.category)) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (item.approvedCount >= item.maxWorkers) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.employerName.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'reward') {
      return [...list].sort((a, b) => b.rewardLkr - a.rewardLkr);
    }
    if (sortBy === 'slots') {
      return [...list].sort(
        (a, b) => (b.maxWorkers - b.approvedCount) - (a.maxWorkers - a.approvedCount)
      );
    }
    return list;
  }, [tasks, search, categoryFilter, sortBy, visibleCategories]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold text-white tracking-tight">
            {t.marketplace.title}
          </h1>
          <p className="text-sm text-slate-400">{t.marketplace.subtitle}</p>
        </div>
        {(!profile || profile.role === 'employer') && (
          <button
            type="button"
            onClick={() => navigate({ page: firebaseUser ? (profile ? 'create-task' : 'register') : 'login' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t.nav.createTask}</span>
          </button>
        )}
      </div>

      {/* Search & Category Filter Controls */}
      <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.marketplace.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'reward' | 'slots')}
              aria-label="Sort tasks"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
            >
              <option value="newest">{t.marketplace.sortNewest}</option>
              <option value="reward">{t.marketplace.sortHighestReward}</option>
              <option value="slots">{t.marketplace.sortMostSlots}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              categoryFilter === 'all'
                ? 'bg-cyan-500 text-slate-950 font-semibold'
                : 'bg-[#050914] text-slate-300 hover:text-white border border-slate-800'
            }`}
          >
            {t.marketplace.allCategories}
          </button>
          {visibleCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? 'bg-cyan-500 text-slate-950 font-semibold'
                  : 'bg-[#050914] text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              {t.categories[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Task Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-52 bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="bg-[#0C1322] border border-rose-500/40 rounded-xl p-8 text-center space-y-3">
          <p className="text-sm text-rose-300">{error}</p>
          <button
            type="button"
            onClick={loadTasks}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm text-white font-medium"
          >
            {t.common.retry}
          </button>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-12 text-center space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">
            {t.marketplace.emptyTitle}
          </h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">{t.marketplace.emptyDesc}</p>
          <div className="flex items-center justify-center gap-3">
            {(search || categoryFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategoryFilter('all');
                }}
                className="px-4 py-2 rounded-lg border border-slate-700 text-sm text-slate-200 hover:bg-slate-800"
              >
                {t.marketplace.clearFilters}
              </button>
            )}
            {(!profile || profile.role === 'employer') && (
              <button
                type="button"
                onClick={() => navigate({ page: firebaseUser ? (profile ? 'create-task' : 'register') : 'login' })}
                className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-semibold"
              >
                {t.nav.createTask}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTasks.map((task) => {
            const slotsLeft = Math.max(0, task.maxWorkers - task.approvedCount);
            return (
              <div
                key={task.id}
                className="bg-[#0C1322] border border-slate-800/80 hover:border-cyan-500/40 rounded-xl p-6 flex flex-col justify-between transition-colors space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="truncate">
                      {t.categories[task.category]}
                      <span aria-hidden="true"> · </span>
                      {t.proofTypes[task.proofType]}
                    </span>
                  </div>

                  <h2 className="font-display text-lg font-semibold text-white leading-snug line-clamp-2">
                    {task.title}
                  </h2>

                  <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">
                    {task.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800/80 space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <p className="text-xs text-slate-400">{t.marketplace.rewardPerTask}</p>
                      <p className="text-lg font-mono font-semibold text-cyan-400 tabular-nums">
                        {formatLkr(task.rewardLkr)}
                      </p>
                    </div>
                    <div className="text-right text-xs text-slate-400 tabular-nums">
                      <p className="text-slate-200 font-medium">
                        {slotsLeft} / {task.maxWorkers} {t.marketplace.slotsRemaining}
                      </p>
                      <p>
                        {t.marketplace.deadline}: {task.deadline}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate({ page: 'task-detail', taskId: task.id })}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-cyan-500 hover:text-slate-950 border border-slate-700 hover:border-cyan-500 text-sm font-semibold text-slate-100 transition-colors"
                  >
                    <span>{t.marketplace.viewTask}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
