import React, { useState } from 'react';
import {
  Bell,
  Briefcase,
  ClipboardList,
  CreditCard,
  FilePlus2,
  Flag,
  Globe,
  HelpCircle,
  Landmark,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  ShieldCheck,
  User as UserIcon,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateTime, formatLkr } from '../lib/utils';
import { AppRoute } from '../types';

const WORKSPACE_PAGES: AppRoute['page'][] = [
  'worker-dashboard',
  'employer-dashboard',
  'create-task',
  'submissions',
  'wallet',
  'withdrawals',
  'payment-methods',
  'profile',
  'admin',
];

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    route,
    navigate,
    lang,
    setLang,
    t,
    firebaseUser,
    profile,
    wallet,
    isAdmin,
    platformSettings,
    notifications,
    unreadNotificationCount,
    markOneNotificationRead,
    markAllRead,
    toast,
    dismissToast,
    firestoreOffline,
    signOut,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const isWorkspace = WORKSPACE_PAGES.includes(route.page);
  const activeAnnouncement =
    lang === 'si'
      ? platformSettings.siteAnnouncementSi || platformSettings.siteAnnouncementEn
      : platformSettings.siteAnnouncementEn;

  const handleDashboardNav = () => {
    if (!firebaseUser) {
      navigate({ page: 'login' });
    } else if (!profile) {
      navigate({ page: isAdmin ? 'admin' : 'register' });
    } else if (profile.role === 'employer') {
      navigate({ page: 'employer-dashboard' });
    } else {
      navigate({ page: 'worker-dashboard' });
    }
    setMobileMenuOpen(false);
  };

  const handleHowItWorks = () => {
    if (route.page !== 'landing') {
      navigate({ page: 'landing' });
      setTimeout(() => {
        document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  const navItems: {
    label: string;
    active: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    show: boolean;
  }[] = [
    {
      label: t.nav.workerHub,
      active: route.page === 'worker-dashboard',
      onClick: () => navigate({ page: 'worker-dashboard' }),
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
      show: Boolean(profile && profile.role === 'worker'),
    },
    {
      label: t.nav.submissions,
      active: route.page === 'submissions',
      onClick: () => navigate({ page: 'submissions' }),
      icon: <ClipboardList className="w-4 h-4 shrink-0" />,
      show: Boolean(profile && profile.role === 'worker'),
    },
    {
      label: t.nav.employerHub,
      active: route.page === 'employer-dashboard',
      onClick: () => navigate({ page: 'employer-dashboard' }),
      icon: <Briefcase className="w-4 h-4 shrink-0" />,
      show: Boolean(profile && profile.role === 'employer'),
    },
    {
      label: t.nav.createTask,
      active: route.page === 'create-task',
      onClick: () => navigate({ page: 'create-task' }),
      icon: <FilePlus2 className="w-4 h-4 shrink-0" />,
      show: Boolean(profile && profile.role === 'employer'),
    },
    {
      label: t.nav.wallet,
      active: route.page === 'wallet',
      onClick: () => navigate({ page: 'wallet' }),
      icon: <Wallet className="w-4 h-4 shrink-0" />,
      show: Boolean(profile),
    },
    {
      label: t.nav.withdrawals,
      active: route.page === 'withdrawals',
      onClick: () => navigate({ page: 'withdrawals' }),
      icon: <CreditCard className="w-4 h-4 shrink-0" />,
      show: Boolean(profile),
    },
    {
      label: t.nav.paymentMethods,
      active: route.page === 'payment-methods',
      onClick: () => navigate({ page: 'payment-methods' }),
      icon: <Landmark className="w-4 h-4 shrink-0" />,
      show: Boolean(profile),
    },
    {
      label: t.nav.profile,
      active: route.page === 'profile',
      onClick: () => navigate({ page: 'profile' }),
      icon: <UserIcon className="w-4 h-4 shrink-0" />,
      show: Boolean(profile),
    },
    {
      label: t.nav.adminConsole,
      active: route.page === 'admin',
      onClick: () => navigate({ page: 'admin' }),
      icon: <ShieldCheck className="w-4 h-4 shrink-0" />,
      show: isAdmin,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#050914] text-slate-100">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#050914]/95 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => navigate({ page: 'landing' })}
            className="font-display text-lg font-bold tracking-tight text-white hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-cyan-400 rounded"
          >
            NIFTY TASKS
          </button>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            <button
              type="button"
              onClick={() => navigate({ page: 'marketplace' })}
              className={`hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                route.page === 'marketplace' ? 'text-cyan-400' : ''
              }`}
            >
              {t.nav.marketplace}
            </button>
            <button
              type="button"
              onClick={handleHowItWorks}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.howItWorks}
            </button>
            <button
              type="button"
              onClick={handleDashboardNav}
              className={`hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                isWorkspace ? 'text-cyan-400' : ''
              }`}
            >
              {t.nav.dashboard}
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'help' })}
              className={`hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                route.page === 'help' ? 'text-cyan-400' : ''
              }`}
            >
              {t.nav.help}
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA button + mobile menu trigger */}
          <div className="flex items-center gap-3 shrink-0">
            {!firebaseUser ? (
              <button
                type="button"
                onClick={() => navigate({ page: 'login' })}
                className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors whitespace-nowrap shrink-0"
              >
                {t.nav.signIn}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDashboardNav}
                className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors whitespace-nowrap shrink-0"
              >
                {profile ? profile.displayName.split(' ')[0] : t.nav.register}
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-800 text-slate-200 hover:bg-slate-900"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-800 bg-[#0B1120] px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  navigate({ page: 'marketplace' });
                  setMobileMenuOpen(false);
                }}
                className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                {t.nav.marketplace}
              </button>
              <button
                type="button"
                onClick={handleDashboardNav}
                className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                {t.nav.dashboard}
              </button>
              <button
                type="button"
                onClick={handleHowItWorks}
                className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                {t.nav.howItWorks}
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate({ page: 'contact' });
                  setMobileMenuOpen(false);
                }}
                className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-800"
              >
                {t.nav.contact}
              </button>
            </div>

            {(profile || isAdmin) && (
              <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-2">
                {navItems
                  .filter((i) => i.show)
                  .map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        item.onClick();
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
                        item.active
                          ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </button>
                  ))}
              </div>
            )}

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
              <div className="inline-flex items-center p-1 rounded-lg bg-slate-900 border border-slate-800">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    lang === 'en' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('si')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    lang === 'si' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  සිංහල
                </button>
              </div>

              {firebaseUser ? (
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-rose-300 border border-rose-500/30 hover:bg-rose-500/10"
                >
                  {t.nav.signOut}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    navigate({ page: 'login' });
                    setMobileMenuOpen(false);
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950"
                >
                  {t.nav.signIn}
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Secondary Sub-Utility Bar (Language Switcher, Notifications, & Wallet Summary) */}
      <div className="border-b border-slate-800/60 bg-[#080E1C] relative z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3 text-slate-400">
            <span>Sri Lanka Microtask Marketplace</span>
            <span aria-hidden="true">·</span>
            <span>LKR Ledger Settlement</span>
            {profile && wallet && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'wallet' })}
                  className="text-cyan-400 hover:text-cyan-300 font-mono tabular-nums transition-colors"
                >
                  {formatLkr(wallet.balanceLkr)}
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            {firebaseUser && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors"
                >
                  <Bell className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{t.notifications.title}</span>
                  {unreadNotificationCount > 0 && (
                    <span className="font-mono font-semibold text-cyan-400 tabular-nums">
                      ({unreadNotificationCount})
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#0C1322] border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">
                        {t.notifications.title}
                      </span>
                      {unreadNotificationCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="text-[11px] text-cyan-400 hover:underline"
                        >
                          {t.notifications.markAllRead}
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/70">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-slate-400">{t.notifications.empty}</p>
                      ) : (
                        notifications.slice(0, 15).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => markOneNotificationRead(n.id)}
                            className={`w-full text-left p-3.5 space-y-1 hover:bg-slate-900/70 transition-colors ${
                              !n.read ? 'bg-cyan-500/5' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-white">
                                {lang === 'si' ? n.titleSi : n.titleEn}
                              </p>
                              {!n.read && (
                                <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-slate-300 leading-relaxed">
                              {lang === 'si' ? n.bodySi : n.bodyEn}
                            </p>
                            <p className="text-[10px] text-slate-500">
                              {formatDateTime(n.createdAt)}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div
              className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800"
              role="group"
              aria-label="Language switcher"
            >
              <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-0.5" />
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  lang === 'en'
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('si')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  lang === 'si'
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                සිංහල
              </button>
            </div>

            {firebaseUser && (
              <button
                type="button"
                onClick={signOut}
                className="hidden sm:inline-flex items-center gap-1.5 text-slate-400 hover:text-rose-300 transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.nav.signOut}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {activeAnnouncement && (
        <div className="bg-blue-950/60 border-b border-blue-700/40 text-cyan-200 px-4 py-2 text-xs text-center">
          {activeAnnouncement}
        </div>
      )}

      {firestoreOffline && (
        <div className="bg-amber-950/60 border-b border-amber-700/50 text-amber-200 px-4 py-2.5 text-xs text-center">
          {t.common.offlineError}
        </div>
      )}

      {profile?.status === 'suspended' && (
        <div className="bg-rose-950/70 border-b border-rose-700/50 text-rose-200 px-4 py-2.5 text-xs text-center">
          {t.common.suspendedNotice}
        </div>
      )}

      {/* Main Content Area (Sidebar + Viewport on Workspace Pages, Full Container Otherwise) */}
      {isWorkspace ? (
        <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col lg:flex-row gap-8">
          <aside className="hidden lg:flex flex-col w-64 shrink-0 space-y-6">
            <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-4">
              {profile ? (
                <div>
                  <p className="text-sm font-semibold text-white truncate">{profile.displayName}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {profile.role === 'employer' ? t.auth.roleEmployer : t.auth.roleWorker}
                    <span aria-hidden="true"> · </span>
                    {profile.district}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-400">{t.auth.loginSubtitle}</p>
              )}

              {wallet && (
                <div className="pt-3 border-t border-slate-800/80">
                  <p className="text-xs text-slate-400">{t.wallet.availableBalance}</p>
                  <p className="text-lg font-mono font-semibold text-cyan-400 tabular-nums mt-0.5">
                    {formatLkr(wallet.balanceLkr)}
                  </p>
                </div>
              )}
            </div>

            <nav className="space-y-1">
              {navItems
                .filter((i) => i.show)
                .map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.onClick}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      item.active
                        ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/30'
                        : 'text-slate-300 hover:bg-slate-900 hover:text-white border border-transparent'
                    }`}
                  >
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
            </nav>

            <div className="pt-4 border-t border-slate-800/80 space-y-1">
              <button
                type="button"
                onClick={() => navigate({ page: 'marketplace' })}
                className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-900"
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span>{t.nav.marketplace}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'report' })}
                className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-900"
              >
                <Flag className="w-4 h-4 shrink-0" />
                <span>{t.nav.reportTask}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'contact' })}
                className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-900"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>{t.nav.contact}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'help' })}
                className="w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-900"
              >
                <HelpCircle className="w-4 h-4 shrink-0" />
                <span>{t.nav.help}</span>
              </button>
            </div>
          </aside>

          <main className="flex-1 min-w-0">{children}</main>
        </div>
      ) : (
        <main className="flex-1">{children}</main>
      )}

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-800/80 bg-[#040710] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-slate-800/60">
            <div className="space-y-2">
              <p className="font-display text-base font-bold text-white">NIFTY TASKS</p>
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                {t.landing.mvpBannerBody}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-300">{t.nav.marketplace}</p>
              <div className="flex flex-col items-start gap-1.5 text-xs text-slate-400">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'marketplace' })}
                  className="hover:text-cyan-400 transition-colors"
                >
                  {t.nav.marketplace}
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'wallet' })}
                  className="hover:text-cyan-400 transition-colors"
                >
                  {t.nav.wallet}
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'withdrawals' })}
                  className="hover:text-cyan-400 transition-colors"
                >
                  {t.nav.withdrawals}
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'payment-methods' })}
                  className="hover:text-cyan-400 transition-colors"
                >
                  {t.nav.paymentMethods}
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'profile' })}
                  className="hover:text-cyan-400 transition-colors"
                >
                  {t.nav.profile}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-300">{t.nav.help}</p>
              <div className="flex flex-col items-start gap-1.5 text-xs text-slate-400">
                <button
                  type="button"
                  onClick={() => navigate({ page: 'help' })}
                  className="hover:text-cyan-400 transition-colors"
                >
                  {t.nav.help}
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'contact' })}
                  className="hover:text-cyan-400 transition-colors"
                >
                  {t.nav.contact}
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'terms' })}
                  className="hover:text-cyan-400 transition-colors"
                >
                  {t.nav.terms}
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'privacy' })}
                  className="hover:text-cyan-400 transition-colors"
                >
                  {t.nav.privacy}
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'report' })}
                  className="hover:text-cyan-400 transition-colors"
                >
                  {t.nav.reportTask}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} NIFTY TASKS. Sri Lanka Microtask Marketplace.</p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={lang === 'en' ? 'text-cyan-400 font-medium' : 'hover:text-slate-300'}
              >
                English
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => setLang('si')}
                className={lang === 'si' ? 'text-cyan-400 font-medium' : 'hover:text-slate-300'}
              >
                සිංහල
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Toast Feedback Banner */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 text-xs shadow-xl flex items-center gap-3 ${
            toast.tone === 'success'
              ? 'bg-[#0C1322] border-emerald-500/50 text-emerald-200'
              : toast.tone === 'error'
              ? 'bg-[#0C1322] border-rose-500/50 text-rose-200'
              : 'bg-[#0C1322] border-cyan-500/50 text-cyan-200'
          }`}
        >
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
