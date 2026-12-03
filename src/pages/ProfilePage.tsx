import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, Mail, Save, User } from 'lucide-react';
import { GradientButton, SecondaryButton } from '@/components/Buttons';
import { useAuth } from '@/hooks/useAuth';
import { useNotification } from '@/hooks/useNotification';

export const ProfilePage: React.FC = () => {
  const { isConfigured, user, profile, updateProfileName } = useAuth();
  const { notify } = useNotification();

  const [fullName, setFullName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(
      profile?.fullName ?? (user?.user_metadata?.full_name as string | undefined) ?? ''
    );
  }, [profile, user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await updateProfileName(fullName.trim());
    setSaving(false);

    if (error) {
      notify({ title: 'Update failed', description: error, variant: 'error' });
      return;
    }

    notify({ title: 'Profile updated', description: 'Your account name was saved.', variant: 'success' });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">User Profile</h1>
        <p className="mt-1 text-sm text-[#A1A1AA]">
          Manage your SnapCut AI profile details and subscription tier.
        </p>
      </div>

      <div className="rounded-2xl bg-[#121020] border border-[#282238] p-6 sm:p-8 shadow-card-dark space-y-6">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="profile-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl bg-[#0D0B18] border border-[#282238] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#A1A1AA]/50 focus:outline-none focus:border-[#00D9FF]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-email" className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="profile-email"
                type="email"
                disabled
                value={user?.email ?? 'Not signed in'}
                className="w-full rounded-xl bg-[#05050B] border border-[#282238] pl-10 pr-4 py-2.5 text-sm text-[#A1A1AA] cursor-not-allowed"
              />
            </div>
          </div>

          <GradientButton
            type="submit"
            size="md"
            isLoading={saving}
            disabled={!isConfigured || !user}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Save Changes
          </GradientButton>
        </form>

        <div className="pt-6 border-t border-[#282238] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
      </div>
    </div>
  );
};
