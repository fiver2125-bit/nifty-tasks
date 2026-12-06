import React, { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatUserError } from '../lib/utils';
import { createUserProfileAndWallet } from '../services/firestoreService';
import { FIELD_LIMITS, Language, SRI_LANKA_DISTRICTS, UserRole } from '../types';

export function LoginPage() {
  const { navigate, t, firebaseUser, profile, signInWithGoogle, authBusy, authError } = useApp();

  useEffect(() => {
    if (firebaseUser && profile) {
      navigate({
        page: profile.role === 'employer' ? 'employer-dashboard' : 'worker-dashboard',
      });
    } else if (firebaseUser && !profile) {
      navigate({ page: 'register' });
    }
  }, [firebaseUser, profile, navigate]);

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-16">
      <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-8 space-y-6">
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold text-white">{t.auth.loginTitle}</h1>
          <p className="text-sm text-slate-400 leading-relaxed">{t.auth.loginSubtitle}</p>
        </div>

        <button
          type="button"
          disabled={authBusy}
          onClick={signInWithGoogle}
          className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors"
        >
          <span>{authBusy ? t.common.loading : t.auth.continueWithGoogle}</span>
        </button>

        {authError && (
          <p className="text-xs text-rose-400 bg-rose-950/40 border border-rose-500/30 rounded-lg p-3">
            {authError}
          </p>
        )}

        <div className="pt-4 border-t border-slate-800/80 space-y-3 text-xs text-slate-400">
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <span>{t.auth.authNote}</span>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'register' })}
            className="text-cyan-400 hover:text-cyan-300 font-medium"
          >
            {t.auth.switchToRegister}
          </button>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const {
    navigate,
    t,
    lang,
    setLang,
    firebaseUser,
    profile,
    signInWithGoogle,
    authBusy,
    authError,
    setProfileDirect,
  } = useApp();

  const [role, setRole] = useState<UserRole>('worker');
  const [displayName, setDisplayName] = useState('');
  const [district, setDistrict] = useState('Colombo');
  const [preferredLang, setPreferredLang] = useState<Language>(lang);
  const [bio, setBio] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (firebaseUser && !displayName) {
      setDisplayName(firebaseUser.displayName || '');
    }
  }, [firebaseUser, displayName]);

  useEffect(() => {
    if (firebaseUser && profile) {
      navigate({
        page: profile.role === 'employer' ? 'employer-dashboard' : 'worker-dashboard',
      });
    }
  }, [firebaseUser, profile, navigate]);

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setFormError(null);

    const trimmedName = displayName.trim();
    if (trimmedName.length < FIELD_LIMITS.displayNameMin || trimmedName.length > FIELD_LIMITS.displayNameMax) {
      setFormError(`Display name must be between ${FIELD_LIMITS.displayNameMin} and ${FIELD_LIMITS.displayNameMax} characters.`);
      return;
    }
    if (!agreed) {
      setFormError('Please confirm that you agree to the Terms, Privacy Policy, and engagement policy.');
      return;
    }

    setSaving(true);
    try {
      const { profile: createdProfile, wallet: createdWallet } = await createUserProfileAndWallet({
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: trimmedName,
        role,
        preferredLang,
        district,
        bio: bio.trim(),
      });
      setLang(preferredLang);
      setProfileDirect(createdProfile, createdWallet);
      navigate({
        page: createdProfile.role === 'employer' ? 'employer-dashboard' : 'worker-dashboard',
      });
    } catch (err) {
      setFormError(formatUserError(err, 'Unable to save registration.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-[#0C1322] border border-slate-800/80 rounded-xl p-6 sm:p-8 space-y-6">
        {!firebaseUser ? (
          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-bold text-white">{t.auth.googleStepTitle}</h1>
              <p className="text-sm text-slate-400 leading-relaxed">{t.auth.googleStepDesc}</p>
            </div>
            <button
              type="button"
              disabled={authBusy}
              onClick={signInWithGoogle}
              className="w-full flex items-center justify-center px-5 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors"
            >
              {authBusy ? t.common.loading : t.auth.continueWithGoogle}
            </button>
            {authError && <p className="text-xs text-rose-400">{authError}</p>}
            <button
              type="button"
              onClick={() => navigate({ page: 'login' })}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
            >
              {t.auth.switchToLogin}
            </button>
          </div>
        ) : (
          <form onSubmit={handleComplete} className="space-y-6">
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl font-bold text-white">{t.auth.registerTitle}</h1>
              <p className="text-sm text-slate-400">{t.auth.registerSubtitle}</p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-300">{t.auth.roleLabel}</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('worker')}
                  className={`text-left p-4 rounded-xl border transition-colors space-y-1 ${
                    role === 'worker'
                      ? 'bg-cyan-500/10 border-cyan-500 text-white'
                      : 'bg-[#050914] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <p className="font-semibold text-sm">{t.auth.roleWorker}</p>
                  <p className="text-xs text-slate-400 leading-relaxed">{t.auth.roleWorkerDesc}</p>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('employer')}
                  className={`text-left p-4 rounded-xl border transition-colors space-y-1 ${
                    role === 'employer'
                      ? 'bg-blue-500/10 border-blue-500 text-white'
                      : 'bg-[#050914] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <p className="font-semibold text-sm">{t.auth.roleEmployer}</p>
                  <p className="text-xs text-slate-400 leading-relaxed">{t.auth.roleEmployerDesc}</p>
                </button>
              </div>
            </div>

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
              <label className="block text-xs font-medium text-slate-300">{t.auth.languageLabel}</label>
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
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={t.auth.bioPlaceholder}
                maxLength={FIELD_LIMITS.bioMax}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050914] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 rounded border-slate-700 bg-[#050914] text-cyan-500 focus:ring-cyan-500"
              />
              <span>{t.auth.termsAgree}</span>
            </label>

            {formError && <p className="text-xs text-rose-400">{formError}</p>}

            <button
              type="submit"
              disabled={saving}
              className="w-full px-5 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors"
            >
              {saving ? t.common.loading : t.auth.completeRegistration}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
