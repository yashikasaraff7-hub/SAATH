import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  Save,
  KeyRound,
  Trash2,
  Flame,
  BookOpenText,
  SmilePlus,
  MessageCircleHeart,
  AlertTriangle,
} from 'lucide-react';
import { userService } from '../services/userService';
import { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/formatters';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

const GOAL_OPTIONS = [
  'Manage daily stress',
  'Improve sleep quality',
  'Build mindfulness habit',
  'Track emotional triggers',
  'Practice gratitude',
  'Reduce anxiety',
];

export const ProfilePage = () => {
  const { user, updateUserState, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [activitySummary, setActivitySummary] = useState(null);

  const [profileForm, setProfileForm] = useState({
    name: '',
    bio: '',
    profilePicture: '',
    wellbeingGoals: [],
    dailyCheckInReminder: true,
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      try {
        const data = await userService.getProfile();
        setActivitySummary(data.activitySummary);
        setProfileForm({
          name: data.user.name || '',
          bio: data.user.bio || '',
          profilePicture: data.user.profilePicture || '',
          wellbeingGoals: data.user.wellbeingGoals || [],
          dailyCheckInReminder: data.user.dailyCheckInReminder ?? true,
        });
      } catch (err) {
        showToast(extractErrorMessage(err, 'Could not load profile details.'), 'error');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.85);
        setProfileForm((prev) => ({ ...prev, profilePicture: compressed }));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const toggleGoal = (goal) => {
    setProfileForm((prev) => {
      const exists = prev.wellbeingGoals.includes(goal);
      return {
        ...prev,
        wellbeingGoals: exists
          ? prev.wellbeingGoals.filter((g) => g !== goal)
          : [...prev.wellbeingGoals, goal],
      };
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (profileForm.name.trim().length < 2) {
      showToast('Name must be at least 2 characters.', 'error');
      return;
    }

    setSavingProfile(true);
    try {
      const data = await userService.updateProfile(profileForm);
      updateUserState(data.user);
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }

    setSavingPassword(true);
    try {
      await userService.updateProfile({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password updated securely.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete your SAATH account? All your moods, journals, and chat history will be erased.'
    );
    if (!confirmed) return;

    setDeletingAccount(true);
    try {
      await userService.deleteAccount();
      await logout();
      showToast('Your account has been permanently deleted.', 'info');
      navigate('/');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
      setDeletingAccount(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading your profile..." />;

  const initials = (profileForm.name || user?.name || 'S')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#14213D]">
          Profile &amp; Account Settings
        </h1>
        <p className="text-sm text-[#14213D]/65 mt-0.5">
          Personalize your SAATH profile, wellbeing goals, and security preferences.
        </p>
      </div>

      {/* Wellbeing Activity Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="saath-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#CDE8D5]/70 flex items-center justify-center">
            <Flame className="w-5 h-5 text-[#5FA777]" />
          </div>
          <div>
            <p className="text-xs text-[#14213D]/60">Streak</p>
            <p className="font-serif text-xl font-semibold text-[#14213D]">
              {activitySummary?.streak || 0}d
            </p>
          </div>
        </div>
        <div className="saath-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#A8DADC]/50 flex items-center justify-center">
            <SmilePlus className="w-5 h-5 text-[#14213D]" />
          </div>
          <div>
            <p className="text-xs text-[#14213D]/60">Check-Ins</p>
            <p className="font-serif text-xl font-semibold text-[#14213D]">
              {activitySummary?.totalMoods || 0}
            </p>
          </div>
        </div>
        <div className="saath-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E8E4F8] flex items-center justify-center">
            <BookOpenText className="w-5 h-5 text-[#14213D]" />
          </div>
          <div>
            <p className="text-xs text-[#14213D]/60">Journals</p>
            <p className="font-serif text-xl font-semibold text-[#14213D]">
              {activitySummary?.totalJournals || 0}
            </p>
          </div>
        </div>
        <div className="saath-card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F8F5EF] flex items-center justify-center">
            <MessageCircleHeart className="w-5 h-5 text-[#5AA9AD]" />
          </div>
          <div>
            <p className="text-xs text-[#14213D]/60">AI Chats</p>
            <p className="font-serif text-xl font-semibold text-[#14213D]">
              {activitySummary?.totalConversations || 0}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Details Form */}
        <form onSubmit={handleSaveProfile} className="lg:col-span-7 saath-card p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-[#14213D]/8">
            <div className="relative w-20 h-20 shrink-0">
              {profileForm.profilePicture ? (
                <img
                  src={profileForm.profilePicture}
                  alt={profileForm.name}
                  className="w-20 h-20 rounded-full object-cover border-2 border-[#A8DADC]"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-[#14213D] text-white font-serif text-2xl font-semibold flex items-center justify-center">
                  {initials}
                </div>
              )}
              <label
                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-white border border-[#14213D]/15 shadow-sm flex items-center justify-center cursor-pointer hover:bg-[#F8F5EF]"
                title="Upload profile picture"
              >
                <Camera className="w-4 h-4 text-[#14213D]" />
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            </div>

            <div>
              <h2 className="font-serif text-xl font-semibold text-[#14213D]">{user?.name}</h2>
              <p className="text-xs text-[#14213D]/60">{user?.email}</p>
              <p className="text-[11px] text-[#14213D]/45 mt-1">
                Member since {formatDate(user?.createdAt)}
              </p>
              {profileForm.profilePicture && (
                <button
                  type="button"
                  onClick={() => setProfileForm((p) => ({ ...p, profilePicture: '' }))}
                  className="text-[11px] font-semibold text-red-600 hover:underline mt-1"
                >
                  Remove photo
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Full Name</label>
            <input
              type="text"
              className="saath-input"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
              Personal Bio / Affirmation
            </label>
            <textarea
              rows={3}
              className="saath-input resize-none"
              placeholder="A gentle reminder or personal intention..."
              value={profileForm.bio}
              onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
              maxLength={300}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-2">
              Wellbeing Focus Goals
            </label>
            <div className="flex flex-wrap gap-2">
              {GOAL_OPTIONS.map((goal) => {
                const active = profileForm.wellbeingGoals.includes(goal);
                return (
                  <button
                    type="button"
                    key={goal}
                    onClick={() => toggleGoal(goal)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-[#14213D] text-white border-[#14213D]'
                        : 'bg-[#F8F5EF] text-[#14213D]/75 border-[#14213D]/10 hover:bg-[#E8E4F8]/60'
                    }`}
                  >
                    {goal}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-2xl bg-[#F8F5EF]/70 p-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#14213D]">Daily Check-In Reminder</p>
              <p className="text-xs text-[#14213D]/60">
                Keep daily mood encouragement active on your dashboard
              </p>
            </div>
            <input
              type="checkbox"
              checked={profileForm.dailyCheckInReminder}
              onChange={(e) =>
                setProfileForm({ ...profileForm, dailyCheckInReminder: e.target.checked })
              }
              className="w-4 h-4 accent-[#14213D]"
            />
          </label>

          <button type="submit" disabled={savingProfile} className="saath-btn-primary">
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving changes...' : 'Save Profile Changes'}
          </button>
        </form>

        {/* Security & Danger Zone */}
        <div className="lg:col-span-5 space-y-6">
          <form onSubmit={handleChangePassword} className="saath-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#5AA9AD]" />
              <h2 className="font-serif text-lg font-semibold text-[#14213D]">Change Password</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                className="saath-input"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                }
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                New Password
              </label>
              <input
                type="password"
                className="saath-input"
                placeholder="At least 6 characters"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                }
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                className="saath-input"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                }
                required
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="saath-btn-secondary w-full"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>

          <div className="saath-card p-6 border-red-200 bg-red-50/40 space-y-3">
            <div className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="w-4 h-4" />
              <h2 className="font-serif text-lg font-semibold">Delete Account</h2>
            </div>
            <p className="text-xs text-[#14213D]/70 leading-relaxed">
              Permanently remove your SAATH account along with all mood entries, private journals,
              and AI chat conversations. This action cannot be undone.
            </p>
            <button
              onClick={handleDeleteAccount}
              disabled={deletingAccount}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {deletingAccount ? 'Deleting account...' : 'Delete My Account'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
