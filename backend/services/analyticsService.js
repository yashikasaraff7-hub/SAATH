import Mood from '../models/Mood.js';
import Journal from '../models/Journal.js';
import Chat from '../models/Chat.js';

const MOOD_VALENCE_SCORE = {
  Happy: 92,
  Calm: 86,
  Neutral: 65,
  Tired: 52,
  Anxious: 42,
  Stressed: 40,
  Sad: 38,
  Angry: 35,
};

const ACTIVITY_SUGGESTIONS = {
  Anxious: {
    title: '4-4-6 Calming Breath',
    description: 'Slow your nervous system in 3 minutes with guided inhale, hold, and long exhale cycles.',
    route: '/app/activities?tab=breathing',
    category: 'Breathing',
  },
  Stressed: {
    title: '5-4-3-2-1 Sensory Grounding',
    description: 'Step out of mental overload and reconnect with what is steady around you right now.',
    route: '/app/activities?tab=grounding',
    category: 'Grounding',
  },
  Angry: {
    title: 'Mindful Tension Release',
    description: 'Take a 5-minute pause to breathe out tension before responding to what triggered you.',
    route: '/app/activities?tab=breathing',
    category: 'Breathing',
  },
  Sad: {
    title: 'Gentle Self-Compassion Journal',
    description: 'Give your feelings a safe space without judgment using a guided reflection prompt.',
    route: '/app/activities?tab=prompts',
    category: 'Journaling',
  },
  Tired: {
    title: '5-Minute Restorative Body Scan',
    description: 'Soften your shoulders, unclench your jaw, and give your mind a quiet reset.',
    route: '/app/activities?tab=meditation',
    category: 'Meditation',
  },
  Neutral: {
    title: 'Three Small Gratitudes',
    description: 'Notice three quiet, ordinary moments from today that brought a bit of ease.',
    route: '/app/activities?tab=gratitude',
    category: 'Gratitude',
  },
  Calm: {
    title: 'Mindful Appreciation Practice',
    description: 'Anchor this peaceful state by reflecting on what helped you feel balanced today.',
    route: '/app/activities?tab=gratitude',
    category: 'Gratitude',
  },
  Happy: {
    title: 'Capture This Positive Moment',
    description: 'Save what lifted your spirits today so you can revisit it on heavier days.',
    route: '/app/journal',
    category: 'Reflection',
  },
};

const toDateKey = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const calculateStreak = (dates) => {
  if (!dates.length) return 0;
  const uniqueDays = new Set(dates.map((d) => toDateKey(d)));
  const today = new Date();
  const todayKey = toDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toDateKey(yesterday);

  let cursor = null;
  if (uniqueDays.has(todayKey)) {
    cursor = new Date(today);
  } else if (uniqueDays.has(yesterdayKey)) {
    cursor = new Date(yesterday);
  } else {
    return 0;
  }

  let streak = 0;
  while (uniqueDays.has(toDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
};

export const getUserWellbeingAnalytics = async (userId) => {
  const [moods, journals, chats] = await Promise.all([
    Mood.find({ userId }).sort({ date: -1 }),
    Journal.find({ userId }).sort({ createdAt: -1 }),
    Chat.find({ userId }).select('conversationId updatedAt'),
  ]);

  const todayKey = toDateKey(new Date());
  const todayMood = moods.find((m) => toDateKey(m.date) === todayKey) || null;
  const latestMood = moods[0] || null;

  const activityDates = [
    ...moods.map((m) => m.date),
    ...journals.map((j) => j.createdAt),
  ];
  const streak = calculateStreak(activityDates);

  // Build last 7 days chart data
  const last7Days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = toDateKey(d);
    const dayMoods = moods.filter((m) => toDateKey(m.date) === key);

    let avgScore = null;
    let avgIntensity = null;
    if (dayMoods.length > 0) {
      const scoreSum = dayMoods.reduce(
        (sum, item) => sum + (MOOD_VALENCE_SCORE[item.mood] || 60),
        0
      );
      const intensitySum = dayMoods.reduce((sum, item) => sum + (item.moodIntensity || 5), 0);
      avgScore = Math.round(scoreSum / dayMoods.length);
      avgIntensity = Number((intensitySum / dayMoods.length).toFixed(1));
    }

    last7Days.push({
      date: key,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      fullDate: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: avgScore,
      intensity: avgIntensity,
      mood: dayMoods[0]?.mood || null,
      count: dayMoods.length,
    });
  }

  // Mood distribution across all moods
  const distributionMap = {};
  const tagCounts = {};
  moods.forEach((m) => {
    distributionMap[m.mood] = (distributionMap[m.mood] || 0) + 1;
    (m.tags || []).forEach((tag) => {
      const clean = tag.trim().toLowerCase();
      if (clean) tagCounts[clean] = (tagCounts[clean] || 0) + 1;
    });
  });

  const moodDistribution = Object.entries(distributionMap)
    .map(([mood, count]) => ({
      mood,
      count,
      percentage: moods.length ? Math.round((count / moods.length) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const topTags = Object.entries(tagCounts)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // Wellbeing Score (0 - 100) based on recent 7-day emotional balance + self-care engagement
  const recent7Moods = moods.filter((m) => {
    const diff = Date.now() - new Date(m.date).getTime();
    return diff <= 7 * 24 * 60 * 60 * 1000;
  });

  let wellbeingScore = 0;
  if (moods.length > 0 || journals.length > 0) {
    const valenceBase =
      recent7Moods.length > 0
        ? recent7Moods.reduce((acc, m) => acc + (MOOD_VALENCE_SCORE[m.mood] || 60), 0) /
          recent7Moods.length
        : 65;
    const engagementBonus = Math.min(20, streak * 3 + Math.min(journals.length, 5) * 1.5);
    wellbeingScore = Math.min(100, Math.round(valenceBase * 0.8 + engagementBonus));
  }

  const moodKeyForSuggestion = (todayMood || latestMood)?.mood || 'Neutral';
  const suggestedActivity =
    ACTIVITY_SUGGESTIONS[moodKeyForSuggestion] || ACTIVITY_SUGGESTIONS.Neutral;

  let dailyMessage =
    'Every small check-in is an act of care. Take a slow breath and meet yourself gently today.';
  if (todayMood) {
    if (['Anxious', 'Stressed', 'Sad', 'Angry'].includes(todayMood.mood)) {
      dailyMessage =
        'Thank you for being honest about how today feels. You do not need to rush through heavy emotions — take one small supportive step at a time.';
    } else if (['Happy', 'Calm'].includes(todayMood.mood)) {
      dailyMessage =
        'It is wonderful to see moments of steadiness today. Notice what supported your peace so you can carry it forward.';
    } else if (todayMood.mood === 'Tired') {
      dailyMessage =
        'Rest is productive too. Give yourself permission to slow down and protect your energy today.';
    }
  }

  const recentActivity = [
    ...moods.slice(0, 5).map((m) => ({
      id: m._id,
      type: 'mood',
      title: `Checked in feeling ${m.mood}`,
      subtitle: m.notes || `Intensity ${m.moodIntensity}/10`,
      mood: m.mood,
      date: m.date,
    })),
    ...journals.slice(0, 5).map((j) => ({
      id: j._id,
      type: 'journal',
      title: j.title,
      subtitle: `${j.category} • ${j.content.slice(0, 75)}${j.content.length > 75 ? '...' : ''}`,
      mood: j.mood,
      date: j.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  return {
    todayMood,
    latestMood,
    streak,
    totalMoods: moods.length,
    totalJournals: journals.length,
    totalConversations: chats.length,
    wellbeingScore,
    last7Days,
    moodDistribution,
    topTags,
    suggestedActivity,
    dailyMessage,
    recentActivity,
  };
};
