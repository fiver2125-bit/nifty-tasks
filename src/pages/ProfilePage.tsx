import React, { useEffect, useState } from 'react';
import { Briefcase, CheckCircle2, CreditCard, Lock, Mail, User as UserIcon, Wallet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatUserError } from '../lib/utils';
import { updateUserProfile } from '../services/firestoreService';
import { FIELD_LIMITS, Language, SRI_LANKA_DISTRICTS } from '../types';

export function ProfilePage() {
  const {
    navigate,
    t,
    setLang,
    firebaseUser,
    profile,
    refreshAccount,
    showToast,
  } = useApp();

  const [displayName, setDisplayName] = useState('');
  const [district, setDistrict] = useState('Colombo');
  const [preferredLang, setPreferredLang] = useState<Language>('en');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName);
    setDistrict(profile.district);
    setPreferredLang(profile.preferredLang);
    setBio(profile.bio);
  }, [profile]);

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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);

    const trimmed = displayName.trim();
    if (
      trimmed.length < FIELD_LIMITS.displayNameMin ||
      trimmed.length > FIELD_LIMITS.displayNameMax
    ) {
      setError(
        `Display name must be between ${FIELD_LIMITS.displayNameMin} and ${FIELD_LIMITS.displayNameMax} characters.`
      );
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile(profile.uid, {
        displayName: trimmed,
        district,
        preferredLang,
        bio: bio.trim(),
      });
      setLang(preferredLang);
      await refreshAccount();
      setSaved(true);
      showToast(t.profile.savedSuccess, 'success');
    } catch (err) {
      setError(formatUserError(err, 'Unable to save profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          {t.profile.title}
        </h1>
        <p className="text-sm text-slate-400">{t.profile.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Account Overview & Shortcuts */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                <UserIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{profile.displayName}</p>
                <p className="text-xs text-slate-400 truncate">
                  {profile.role === 'employer' ? t.auth.roleEmployer : t.auth.roleWorker}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 space-y-2.5 text-xs">
              <div>
                <p className="text-slate-400">{t.profile.emailLabel}</p>
                <p className="text-slate-200 font-medium inline-flex items-center gap-1.5 mt-0.5 break-all">
                  <Mail className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>{profile.email}</span>
                </p>
              </div>
              <div>
                <p className="text-slate-400">{t.auth.roleLabel}</p>
                <p className="text-slate-200 font-medium inline-flex items-center gap-1.5 mt-0.5">
                  <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>{profile.role === 'employer' ? t.auth.roleEmployer : t.auth.roleWorker}</span>
                </p>
                <p className="text-slate-500 mt-1 leading-relaxed">{t.profile.roleLockedHint}</p>
              </div>
              <div>
                <p className="text-slate-400">{t.profile.accountStatusLabel}</p>
                <p
                  className={`font-semibold mt-0.5 ${
                    profile.status === 'active' ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {t.statuses[profile.status]}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-5 space-y-3">
            <h2 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              {t.profile.quickLinksHeading}
            </h2>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() =>
                  navigate({
                    page: profile.role === 'employer' ? 'employer-dashboard' : 'worker-dashboard',
                  })
                }
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-900 border border-slate-800/60"
              >
                <Briefcase className="w-4 h-4 text-cyan-400" />
                <span>{profile.role === 'employer' ? t.nav.employerHub : t.nav.workerHub}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'wallet' })}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-900 border border-slate-800/60"
              >
                <Wallet className="w-4 h-4 text-cyan-400" />
                <span>{t.nav.wallet}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'withdrawals' })}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-900 border border-slate-800/60"
              >
                <CreditCard className="w-4 h-4 text-cyan-400" />
                <span>{t.nav.withdrawals}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Editable Settings Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 sm:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                {t.auth.displayNameLabel}
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={FIELD_LIMITS.displayNameMax}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                {t.auth.districtLabel}
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                {SRI_LANKA_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              {t.auth.languageLabel}
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setPreferredLang('en')}
                className={`px-4 py-2 rounded-lg text-xs font-medium border ${
                  preferredLang === 'en'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-500 font-semibold'
                    : 'bg-[#050914] text-slate-300 border-slate-800'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setPreferredLang('si')}
                className={`px-4 py-2 rounded-lg text-xs font-medium border ${
                  preferredLang === 'si'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-500 font-semibold'
                    : 'bg-[#050914] text-slate-300 border-slate-800'
                }`}
              >
                සිංහල
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">{t.auth.bioLabel}</label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder={t.auth.bioPlaceholder}
              maxLength={FIELD_LIMITS.bioMax}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}
          {saved && (
            <p className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>{t.profile.savedSuccess}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors"
          >
            {saving ? t.common.loading : t.profile.saveBtn}
          </button>
        </form>
      </div>
    </div>
  );
}
