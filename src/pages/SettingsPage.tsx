import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Crown, LogOut, RotateCcw, Save, Settings2, User } from 'lucide-react';
import { GradientButton, GhostButton, SecondaryButton } from '@/components/Buttons';
import { Toggle } from '@/components/Toggle';
import { useAuth } from '@/hooks/useAuth';
import { useNotification } from '@/hooks/useNotification';
import { usePreferences } from '@/hooks/usePreferences';
import { DEMO_STORAGE_KEY } from '@/utils/demoData';

export const SettingsPage: React.FC = () => {
  const { profile, user, isDemoMode, updateProfileName, signOut } = useAuth();
  const { notify } = useNotification();
  const { preferences, setPreference, resetPreferences } = usePreferences();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(profile?.fullName ?? (user?.user_metadata?.full_name as string | undefined) ?? '');
  }, [profile, user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = fullName.trim();

    if (trimmed.length < 2) {
      setNameError('Please enter at least 2 characters.');
      return;
    }

    setNameError(null);
    setSaving(true);
    const { error } = await updateProfileName(trimmed);
    setSaving(false);

    if (error) {
      notify({ title: 'Update failed', description: error, variant: 'error' });
      return;
    }

    notify({
      title: 'Settings saved',
      description: 'Your profile name was updated.',
      variant: 'success',
    });
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  const handleResetLocalData = () => {
    try {
      window.localStorage.removeItem(DEMO_STORAGE_KEY);
      window.localStorage.removeItem('snapcut.preferences');
    } catch {
      // Ignore storage failures.
    }
    resetPreferences();
    notify({
      title: 'Local data cleared',
      description: 'Demo session and preferences were reset.',
      variant: 'info',
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">Settings</h1>
        <p className="mt-1 text-sm text-[#A1A1AA]">
          Manage your SnapCut AI profile, preferences, and account session.
        </p>
      </div>

      {/* Profile */}
      <section className="rounded-2xl bg-[#121020] border border-[#282238] p-6 sm:p-8 shadow-card-dark">
        <div className="flex items-center gap-2.5 mb-6">
          <User className="w-4 h-4 text-[#00D9FF]" />
          <h2 className="font-display text-base font-semibold text-white">Profile</h2>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="settings-name" className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
              Full Name
            </label>
            <input
              id="settings-name"
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (nameError) setNameError(null);
              }}
              placeholder="Your name"
              aria-invalid={Boolean(nameError)}
              className={`w-full rounded-xl bg-[#0D0B18] border pl-4 pr-4 py-2.5 text-sm text-white placeholder:text-[#A1A1AA]/50 focus:outline-none ${
                nameError ? 'border-rose-500/70' : 'border-[#282238] focus:border-[#00D9FF]'
              }`}
            />
            {nameError && <p className="mt-1.5 text-xs text-rose-300">{nameError}</p>}
          </div>

          <div>
            <label
              htmlFor="settings-email"
              className="block text-xs font-medium text-[#A1A1AA] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="settings-email"
              type="email"
              disabled
              value={user?.email ?? 'Not signed in'}
              className="w-full rounded-xl bg-[#05050B] border border-[#282238] px-4 py-2.5 text-sm text-[#A1A1AA] cursor-not-allowed"
            />
            <p className="mt-1.5 text-xs text-[#A1A1AA]">
              Your email address is managed by your authentication provider and cannot be changed
              here.
            </p>
          </div>

          <GradientButton
            type="submit"
            size="md"
            isLoading={saving}
            disabled={!user}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Save Changes
          </GradientButton>
        </form>

        <div className="mt-6 pt-6 border-t border-[#282238] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0D0B18] border border-[#282238] flex items-center justify-center">
              <Crown className="w-5 h-5 text-[#C044FF]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                Current Plan: {profile ? profile.plan.toUpperCase() : 'FREE'}
              </p>
              <p className="text-xs text-[#A1A1AA]">
                Remaining Credits: {profile ? profile.creditsRemaining : '—'}
              </p>
            </div>
          </div>
          <Link to="/pricing">
            <SecondaryButton size="sm">Manage Subscription</SecondaryButton>
          </Link>
        </div>
      </section>

      {/* Preferences */}
      <section className="rounded-2xl bg-[#121020] border border-[#282238] p-6 sm:p-8 shadow-card-dark">
        <div className="flex items-center gap-2.5 mb-2">
          <Settings2 className="w-4 h-4 text-[#C044FF]" />
          <h2 className="font-display text-base font-semibold text-white">Preferences</h2>
        </div>
        <p className="text-xs text-[#A1A1AA] mb-2">
          Saved locally in your browser for this demo build. No account data is transmitted.
        </p>

        <div className="divide-y divide-[#282238]/60">
          <Toggle
            id="pref-notifications"
            checked={preferences.emailNotifications}
            onChange={(next) => setPreference('emailNotifications', next)}
            label="Email notifications"
            description="Notify me when a background removal job finishes."
          />
          <Toggle
            id="pref-autodownload"
            checked={preferences.autoDownload}
            onChange={(next) => setPreference('autoDownload', next)}
            label="Auto-download results"
            description="Automatically download the transparent PNG once processing completes."
          />
          <Toggle
            id="pref-checkerboard"
            checked={preferences.checkerboardPreview}
            onChange={(next) => setPreference('checkerboardPreview', next)}
            label="Transparency checkerboard"
            description="Show a checkerboard pattern behind transparent results so cutouts are easy to inspect."
          />
        </div>

        <div className="mt-6 pt-6 border-t border-[#282238]">
          <SecondaryButton
            size="sm"
            onClick={resetPreferences}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
          >
            Reset to Defaults
          </SecondaryButton>
        </div>
      </section>

      {/* Account */}
      <section className="rounded-2xl bg-[#121020] border border-[#282238] p-6 sm:p-8 shadow-card-dark">
        <h2 className="font-display text-base font-semibold text-white mb-1">Account</h2>
        <p className="text-xs text-[#A1A1AA] mb-4">
          {isDemoMode
            ? 'You are signed in to a local demo session. Signing out clears the simulated session from this browser.'
            : 'Sign out of your SnapCut AI account on this device.'}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <SecondaryButton
            size="sm"
            onClick={handleSignOut}
            leftIcon={<LogOut className="w-3.5 h-3.5" />}
          >
            Sign Out
          </SecondaryButton>
          {isDemoMode && (
            <GhostButton size="sm" onClick={handleResetLocalData}>
              Clear Local Demo Data
            </GhostButton>
          )}
        </div>
      </section>
    </div>
  );
};
