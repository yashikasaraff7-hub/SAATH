import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  SmilePlus,
  BookOpenText,
  MessageCircleHeart,
  Wind,
  Library,
  Users,
  UserCircle,
  LogOut,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const NAV_ITEMS = [
  { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/moods', label: 'Mood Tracker', icon: SmilePlus },
  { to: '/app/journal', label: 'Journal', icon: BookOpenText },
  { to: '/app/chat', label: 'SAATH AI', icon: MessageCircleHeart },
  { to: '/app/activities', label: 'Activities', icon: Wind },
  { to: '/app/resources', label: 'Resources', icon: Library },
  { to: '/app/community', label: 'Community', icon: Users },
  { to: '/app/profile', label: 'Profile', icon: UserCircle },
];

export const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    showToast('You have been signed out gently. Take care!', 'info');
    navigate('/login');
  };

  const initials = (user?.name || 'S')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const SidebarContent = ({ onNavigate }) => (
    <div className="flex flex-col h-full bg-[#14213D] text-white">
      <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
        <Logo to="/app/dashboard" light showTagline />
        {onNavigate && (
          <button
            onClick={onNavigate}
            className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[#E8E4F8] text-[#14213D] shadow-sm font-semibold'
                  : 'text-white/75 hover:text-white hover:bg-white/8'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 m-3 rounded-2xl bg-white/8 border border-white/10 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#CDE8D5]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Need a quick pause?</span>
        </div>
        <p className="text-xs text-white/70 leading-relaxed">
          Try a 3-minute guided breathing reset whenever things feel heavy.
        </p>
        <Link
          to="/app/activities"
          onClick={onNavigate}
          className="inline-flex items-center justify-center w-full rounded-xl bg-[#A8DADC] text-[#14213D] text-xs font-semibold py-2 hover:bg-[#bce5e7] transition-colors"
        >
          Start Breathing
        </Link>
      </div>

      <div className="p-4 border-t border-white/10 flex items-center justify-between gap-2">
        <Link
          to="/app/profile"
          onClick={onNavigate}
          className="flex items-center gap-2.5 min-w-0 hover:opacity-90 transition-opacity"
        >
          {user?.profilePicture ? (
            <img
              src={user.profilePicture}
              alt={user.name}
              className="w-9 h-9 rounded-full object-cover border border-white/20 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-[#A8DADC] text-[#14213D] font-bold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-[11px] text-white/55 truncate">{user?.email}</p>
          </div>
        </Link>
        <button
          onClick={handleLogout}
          className="p-2 rounded-xl text-white/65 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          title="Log out"
          aria-label="Log out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F5EF] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#14213D]/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] h-full z-10 shadow-2xl">
            <SidebarContent onNavigate={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-[#F8F5EF]/90 backdrop-blur-md border-b border-[#14213D]/8 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white border border-[#14213D]/10 text-[#14213D]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <Logo to="/app/dashboard" />
            </div>
            <p className="hidden lg:block text-xs font-medium text-[#14213D]/55">
              Your private emotional wellness sanctuary
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/app/moods"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#14213D]/12 px-3.5 py-2 text-xs font-semibold text-[#14213D] hover:bg-[#E8E4F8]/45 transition-colors"
            >
              <SmilePlus className="w-3.5 h-3.5 text-[#5AA9AD]" />
              Quick Check-In
            </Link>
            <Link
              to="/app/chat"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#14213D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1F3158] transition-colors"
            >
              <MessageCircleHeart className="w-3.5 h-3.5 text-[#A8DADC]" />
              Talk to SAATH AI
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
