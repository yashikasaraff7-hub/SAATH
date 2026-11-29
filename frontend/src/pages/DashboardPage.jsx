import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  BookOpenText,
  Sparkles,
  SmilePlus,
  MessageCircleHeart,
  Library,
  ArrowRight,
  Compass,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { moodService } from '../services/moodService';
import { extractErrorMessage } from '../services/api';
import { getMoodMeta } from '../utils/moodConfig';
import { formatRelativeTime } from '../utils/formatters';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await moodService.getAnalytics();
      setAnalytics(data.analytics);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load your dashboard right now.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner label="Gathering your emotional insights..." />;

  if (error) {
    return (
      <div className="saath-card p-6 border-red-200 bg-red-50/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 text-red-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-sm">Could not load dashboard</h3>
            <p className="text-xs mt-0.5">{error}</p>
          </div>
        </div>
        <button onClick={fetchDashboard} className="saath-btn-secondary text-xs">
          Retry
        </button>
      </div>
    );
  }

  const todayMoodMeta = analytics?.todayMood ? getMoodMeta(analytics.todayMood.mood) : null;
  const TodayMoodIcon = todayMoodMeta?.icon || SmilePlus;

  const chartData = (analytics?.last7Days || []).map((d) => ({
    ...d,
    displayScore: d.score ?? 0,
  }));

  const hasChartPoints = (analytics?.last7Days || []).some((d) => d.score !== null);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-[#14213D] via-[#1B2C50] to-[#14213D] text-white p-6 sm:p-8 shadow-soft relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#A8DADC]/15 blur-2xl" />
        <div className="pointer-events-none absolute right-24 -bottom-16 w-48 h-48 rounded-full bg-[#E8E4F8]/15 blur-2xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-[#CDE8D5]">
              <Sparkles className="w-3.5 h-3.5" />
              Daily Reflection
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold">
              Welcome back, {user?.name}
            </h1>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              {analytics?.dailyMessage}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/app/moods"
              className="inline-flex items-center gap-2 rounded-xl bg-[#A8DADC] px-4 py-2.5 text-sm font-semibold text-[#14213D] hover:bg-[#bce6e8] transition-colors"
            >
              <SmilePlus className="w-4 h-4" />
              {analytics?.todayMood ? 'Update Mood' : 'Check In Now'}
            </Link>
            <Link
              to="/app/chat"
              className="inline-flex items-center gap-2 rounded-xl bg-white/12 border border-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
            >
              <MessageCircleHeart className="w-4 h-4 text-[#E8E4F8]" />
              Talk to SAATH AI
            </Link>
          </div>
        </div>
      </section>

      {/* Top Metric Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Today's Mood */}
        <div className="saath-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#14213D]/60 uppercase tracking-wider">
              Today&apos;s Mood
            </span>
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                todayMoodMeta ? todayMoodMeta.activeBg : 'bg-[#F8F5EF]'
              }`}
            >
              <TodayMoodIcon className="w-4 h-4 text-[#14213D]" />
            </div>
          </div>
          <div className="mt-3">
            {analytics?.todayMood ? (
              <>
                <p className="font-serif text-2xl font-semibold text-[#14213D]">
                  {analytics.todayMood.mood}
                </p>
                <p className="text-xs text-[#14213D]/60 mt-1 truncate">
                  Intensity {analytics.todayMood.moodIntensity}/10
                  {analytics.todayMood.notes ? ` • ${analytics.todayMood.notes}` : ''}
                </p>
              </>
            ) : (
              <>
                <p className="font-serif text-xl font-semibold text-[#14213D]/70">
                  Not logged yet
                </p>
                <Link
                  to="/app/moods"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#5AA9AD] hover:text-[#14213D] mt-1"
                >
                  Log how you feel <ArrowRight className="w-3 h-3" />
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mood Streak */}
        <div className="saath-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#14213D]/60 uppercase tracking-wider">
              Mood Streak
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#CDE8D5]/65 flex items-center justify-center text-[#14213D]">
              <Flame className="w-4 h-4 text-[#5FA777]" />
            </div>
          </div>
          <div className="mt-3">
            <p className="font-serif text-2xl font-semibold text-[#14213D]">
              {analytics?.streak || 0} {analytics?.streak === 1 ? 'day' : 'days'}
            </p>
            <p className="text-xs text-[#14213D]/60 mt-1">
              {analytics?.totalMoods || 0} total check-ins recorded
            </p>
          </div>
        </div>

        {/* Journal Entries */}
        <div className="saath-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#14213D]/60 uppercase tracking-wider">
              Journal Entries
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#E8E4F8] flex items-center justify-center text-[#14213D]">
              <BookOpenText className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="font-serif text-2xl font-semibold text-[#14213D]">
              {analytics?.totalJournals || 0}
            </p>
            <Link
              to="/app/journal"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5AA9AD] hover:text-[#14213D] mt-1"
            >
              Open private journal <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Wellbeing Score */}
        <div className="saath-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#14213D]/60 uppercase tracking-wider">
              Wellbeing Score
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#A8DADC]/45 flex items-center justify-center text-[#14213D]">
              <Sparkles className="w-4 h-4 text-[#14213D]" />
            </div>
          </div>
          <div className="mt-3 space-y-2">
            <div className="flex items-baseline gap-1.5">
              <p className="font-serif text-2xl font-semibold text-[#14213D]">
                {analytics?.wellbeingScore || 0}
              </p>
              <span className="text-xs text-[#14213D]/55">/ 100</span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#F8F5EF] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#A8DADC] to-[#5FA777] transition-all duration-500"
                style={{ width: `${analytics?.wellbeingScore || 0}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid: Chart + Suggested Activity / Quick Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 7-Day Mood Overview Chart */}
        <div className="lg:col-span-8 saath-card p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#14213D]">
                Mood Overview (Last 7 Days)
              </h2>
              <p className="text-xs text-[#14213D]/60">
                Your emotional balance trend from recent check-ins
              </p>
            </div>
            <Link
              to="/app/moods"
              className="text-xs font-semibold text-[#14213D] hover:text-[#5AA9AD] inline-flex items-center gap-1"
            >
              View full analytics <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {hasChartPoints ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dashMoodGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#5AA9AD" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#E8E4F8" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,33,61,0.06)" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(val, name, props) => {
                      if (!props.payload.mood) return ['No check-in', 'Mood'];
                      return [`${val}/100 (${props.payload.mood})`, 'Emotional Balance'];
                    }}
                    labelFormatter={(label, payload) => payload?.[0]?.payload?.fullDate || label}
                    contentStyle={{
                      borderRadius: '14px',
                      border: '1px solid rgba(20,33,61,0.1)',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    connectNulls
                    stroke="#14213D"
                    strokeWidth={2.5}
                    fill="url(#dashMoodGrad)"
                    dot={{ r: 4, fill: '#14213D', strokeWidth: 2, stroke: '#FFFFFF' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-60 rounded-2xl bg-[#F8F5EF]/70 border border-dashed border-[#14213D]/15 flex flex-col items-center justify-center text-center p-6">
              <SmilePlus className="w-8 h-8 text-[#5AA9AD] mb-2" />
              <p className="text-sm font-semibold text-[#14213D]">
                Your 7-day trend will appear here
              </p>
              <p className="text-xs text-[#14213D]/60 mt-1 max-w-xs">
                Log your first mood check-in to start visualizing your emotional patterns.
              </p>
              <Link to="/app/moods" className="saath-btn-primary mt-4 text-xs py-2 px-4">
                Check In Now
              </Link>
            </div>
          )}
        </div>

        {/* Suggested Activity + Quick Actions */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl bg-gradient-to-br from-[#E8E4F8] to-[#CDE8D5]/65 p-6 border border-[#14213D]/8 shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#14213D]/70">
                Suggested Activity
              </span>
              <Compass className="w-4 h-4 text-[#14213D]" />
            </div>
            <h3 className="font-serif text-xl font-semibold text-[#14213D]">
              {analytics?.suggestedActivity?.title}
            </h3>
            <p className="text-xs text-[#14213D]/75 leading-relaxed">
              {analytics?.suggestedActivity?.description}
            </p>
            <Link
              to={analytics?.suggestedActivity?.route || '/app/activities'}
              className="saath-btn-primary w-full text-xs py-2.5 mt-2"
            >
              Start Activity
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="saath-card p-5 space-y-3">
            <h3 className="font-serif text-lg font-semibold text-[#14213D]">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/app/moods"
                className="rounded-xl bg-[#F8F5EF] hover:bg-[#A8DADC]/35 p-3 text-xs font-semibold text-[#14213D] flex flex-col gap-2 transition-colors"
              >
                <SmilePlus className="w-4 h-4 text-[#5AA9AD]" />
                Check In
              </Link>
              <Link
                to="/app/journal"
                className="rounded-xl bg-[#F8F5EF] hover:bg-[#E8E4F8]/70 p-3 text-xs font-semibold text-[#14213D] flex flex-col gap-2 transition-colors"
              >
                <BookOpenText className="w-4 h-4 text-[#6E5BB8]" />
                Write Journal
              </Link>
              <Link
                to="/app/chat"
                className="rounded-xl bg-[#F8F5EF] hover:bg-[#CDE8D5]/60 p-3 text-xs font-semibold text-[#14213D] flex flex-col gap-2 transition-colors"
              >
                <MessageCircleHeart className="w-4 h-4 text-[#5FA777]" />
                Talk to SAATH AI
              </Link>
              <Link
                to="/app/resources"
                className="rounded-xl bg-[#F8F5EF] hover:bg-[#A8DADC]/35 p-3 text-xs font-semibold text-[#14213D] flex flex-col gap-2 transition-colors"
              >
                <Library className="w-4 h-4 text-[#14213D]" />
                Explore Resources
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Activity */}
      <section className="saath-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl font-semibold text-[#14213D]">Recent Activity</h2>
          <span className="text-xs text-[#14213D]/55">Moods &amp; Private Journals</span>
        </div>

        {analytics?.recentActivity?.length > 0 ? (
          <div className="divide-y divide-[#14213D]/8">
            {analytics.recentActivity.map((item) => {
              const isMood = item.type === 'mood';
              const moodMeta = item.mood ? getMoodMeta(item.mood) : null;
              const ItemIcon = isMood ? moodMeta?.icon || SmilePlus : BookOpenText;
              return (
                <div
                  key={`${item.type}-${item.id}`}
                  className="py-3.5 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isMood ? moodMeta?.bg || 'bg-[#A8DADC]/35' : 'bg-[#E8E4F8]/70'
                      }`}
                    >
                      <ItemIcon className="w-4 h-4 text-[#14213D]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#14213D] truncate">{item.title}</p>
                      <p className="text-xs text-[#14213D]/60 truncate mt-0.5">{item.subtitle}</p>
                    </div>
                  </div>
                  <span className="text-[11px] text-[#14213D]/50 shrink-0">
                    {formatRelativeTime(item.date)}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-[#14213D]/60 py-4">
            No activity recorded yet. Start by checking in with your mood or writing a quick journal
            note.
          </p>
        )}
      </section>
    </div>
  );
};
