import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Calendar, Trash2, Globe, AlertTriangle, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/auth';
import { userService } from '../../lib/userService';
import { Logo } from '../Common/Logo';
import { PageHeader } from '../Layout/PageHeader';
import { MobileTopBar } from '../Layout/MobileTopBar';
import { HeaderBackButton } from '../Layout/HeaderBackButton';
import StandardAppShell from '../Layout/StandardAppShell';

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [email, setEmail] = useState<string>('');
  const [joinDate, setJoinDate] = useState<string>('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          navigate('/login');
          return;
        }

        setEmail(user.email || '');
        setJoinDate(user.created_at);

        const profileData = await userService.getProfile();
        setProfile(profileData);
      } catch (error) {
        console.error('Error loading profile:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadProfile();
  }, [navigate]);

  const handleDeleteAccount = async () => {
    if (deleteInput !== 'DELETE') return;

    setIsDeleting(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      // Call Edge Function
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/delete-account`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete account');
      }

      // Sign out and redirect
      await supabase.auth.signOut();
      navigate('/login');
    } catch (error: any) {
      console.error('Delete account error:', error);
      alert(`Failed to delete account: ${error.message}`);
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <StandardAppShell contentClassName="flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </StandardAppShell>
    );
  }

  return (
    <StandardAppShell
      header={
        <>
          <MobileTopBar
            leading={
              <>
                <HeaderBackButton to="/dashboard" />
                <Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />
              </>
            }
            title="Profile Settings"
          />
          <PageHeader
            leading={
              <>
                <HeaderBackButton to="/dashboard" />
                <Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />
              </>
            }
            title="Profile Settings"
          />
        </>
      }
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-2xl mx-auto space-y-8 pb-20">
          {/* Profile Card */}
          <div className="glass-panel p-8 rounded-3xl border border-white/5 bg-gradient-to-br from-white/5 to-transparent relative overflow-hidden">
            <div className="absolute top-0 right-0 p-32 bg-primary/20 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <div className="flex items-center gap-6 relative z-10">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white shadow-xl shadow-primary/20 text-3xl font-bold">
                {(profile?.nativeLanguage?.[0] || email?.[0] || 'U').toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">
                  {profile?.nativeLanguage
                    ? `The ${profile.nativeLanguage} Learner`
                    : 'Language Explorer'}
                </h2>
                <p className="text-text-muted flex items-center gap-2 text-sm">
                  <Mail size={14} /> {email}
                </p>
                <p className="text-text-muted flex items-center gap-2 text-sm mt-1">
                  <Calendar size={14} /> Joined{' '}
                  {joinDate
                    ? new Date(joinDate).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'long',
                      })
                    : 'Recently'}
                </p>
              </div>
            </div>
          </div>

          {/* Learning Stats / Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-bg-surface border border-border-default p-5 rounded-2xl">
              <div className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 flex items-center gap-2">
                <Globe size={14} /> Native Language
              </div>
              <select
                value={profile?.nativeLanguage || 'English'}
                onChange={async (e) => {
                  const newVal = e.target.value;
                  setProfile({ ...profile, nativeLanguage: newVal });
                  await userService.updateProfile({ ...profile, nativeLanguage: newVal });
                }}
                className="w-full bg-bg-elevated text-text-primary px-3 py-2 rounded-lg text-sm border border-border-default focus:border-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                {[
                  'English',
                  'Spanish',
                  'French',
                  'German',
                  'Italian',
                  'Portuguese',
                  'Russian',
                  'Japanese',
                  'Chinese',
                  'Korean',
                  'Hindi',
                  'Arabic',
                ].map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div className="bg-bg-surface border border-border-default p-5 rounded-2xl">
              <div className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2 flex items-center gap-2">
                <Globe size={14} /> Target Language
              </div>
              <select
                value={profile?.targetLanguage || 'Spanish'}
                onChange={async (e) => {
                  const newVal = e.target.value;
                  setProfile({ ...profile, targetLanguage: newVal });
                  await userService.updateProfile({ ...profile, targetLanguage: newVal });
                }}
                className="w-full bg-bg-elevated text-text-primary px-3 py-2 rounded-lg text-sm border border-border-default focus:border-primary outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                {[
                  'English',
                  'Spanish',
                  'French',
                  'German',
                  'Italian',
                  'Portuguese',
                  'Russian',
                  'Japanese',
                  'Chinese',
                  'Korean',
                  'Hindi',
                  'Arabic',
                ].map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <div className="mt-2 text-xs text-text-muted">
                Current Level:{' '}
                <span className="text-primary font-bold capitalize">
                  {profile?.level || 'Beginner'}
                </span>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="border border-red-500/20 bg-red-500/5 rounded-3xl p-6 md:p-8">
            <h3 className="text-red-400 font-bold text-lg mb-2 flex items-center gap-2">
              <AlertTriangle size={20} /> Danger Zone
            </h3>
            <p className="text-text-muted text-sm mb-6">
              Deleting your account is permanent. All your data, including vocabulary sets,
              progress, and preferences will be wiped immediately. This action cannot be undone.
            </p>

            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="btn bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 hover:text-red-300 w-full md:w-auto"
              >
                <Trash2 size={16} className="mr-2" /> Delete Account
              </button>
            ) : (
              <div className="bg-bg-base border border-red-500/30 p-4 rounded-xl animate-in fade-in slide-in-from-top-2">
                <p className="text-sm text-text-primary mb-3 font-bold">
                  Type <span className="font-mono text-red-400">DELETE</span> to confirm.
                </p>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={deleteInput}
                    onChange={(e) => setDeleteInput(e.target.value)}
                    className="flex-1 bg-bg-elevated border border-border-default rounded-lg px-3 py-2 text-sm focus:border-red-500/50 outline-none focus-visible:ring-2 focus-visible:ring-red-500/50 transition-colors font-mono"
                    placeholder="DELETE"
                  />
                  <button
                    onClick={handleDeleteAccount}
                    disabled={deleteInput !== 'DELETE' || isDeleting}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap min-w-[100px] flex items-center justify-center"
                  >
                    {isDeleting ? <Loader2 size={16} className="animate-spin" /> : 'Confirm'}
                  </button>
                  <button
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeleteInput('');
                    }}
                    className="px-4 py-2 rounded-lg text-sm text-text-muted hover:bg-bg-elevated transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </StandardAppShell>
  );
};

export default ProfilePage;
