import React from 'react';
import {
  SmilePlus,
  BookLock,
  MessageCircleHeart,
  Wind,
  Library,
  Users,
  CheckCircle2,
  HeartHandshake,
  ShieldAlert,
} from 'lucide-react';
import { AreaChart, Area, XAxis, ResponsiveContainer, Tooltip } from 'recharts';

const FEATURES = [
  {
    icon: SmilePlus,
    title: 'Nuanced Mood Tracking',
    desc: 'Log 8 distinct emotional states, intensity, context tags, and notes — then spot meaningful weekly patterns.',
    bg: 'bg-[#A8DADC]/35',
  },
  {
    icon: BookLock,
    title: 'Private Reflective Journal',
    desc: 'Your thoughts belong solely to you. Write freely with gratitude, reflection, and achievement categories.',
    bg: 'bg-[#E8E4F8]/60',
  },
  {
    icon: MessageCircleHeart,
    title: 'SAATH AI Companion',
    desc: 'Talk through difficult moments with a warm, non-judgmental AI companion trained for supportive guidance.',
    bg: 'bg-[#CDE8D5]/55',
  },
  {
    icon: Wind,
    title: 'Interactive Wellbeing Rituals',
    desc: 'Follow visual inhale-hold-exhale breathing timers, 5-4-3-2-1 grounding, and gentle meditation resets.',
    bg: 'bg-[#F8F5EF]',
  },
  {
    icon: Library,
    title: 'Curated Resource Library',
    desc: 'Explore practical guides on sleep, anxiety support, nervous system regulation, and emotional literacy.',
    bg: 'bg-[#E8E4F8]/45',
  },
  {
    icon: Users,
    title: 'Privacy-First Community',
    desc: 'Share encouragement and daily wins under a friendly nature alias with built-in privacy safeguards.',
    bg: 'bg-[#A8DADC]/30',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Check in with honesty',
    desc: 'Spend 30 seconds naming what you feel — Happy, Calm, Anxious, Stressed, or Tired — without pressure.',
  },
  {
    step: '02',
    title: 'Reflect or talk it through',
    desc: 'Capture your thoughts in a private journal or open a supportive conversation with SAATH AI.',
  },
  {
    step: '03',
    title: 'Practice a gentle reset',
    desc: 'Follow personalized breathing, grounding, or mindfulness exercises matched to how you feel today.',
  },
  {
    step: '04',
    title: 'See your growth over time',
    desc: 'Track streaks, emotional trends, and wellbeing insights on your personal dashboard.',
  },
];

const PREVIEW_CHART_DATA = [
  { day: 'Mon', balance: 54 },
  { day: 'Tue', balance: 62 },
  { day: 'Wed', balance: 58 },
  { day: 'Thu', balance: 71 },
  { day: 'Fri', balance: 76 },
  { day: 'Sat', balance: 82 },
  { day: 'Sun', balance: 85 },
];

export const LandingSections = () => {
  return (
    <>
      {/* Features */}
      <section id="features" className="py-20 bg-white border-y border-[#14213D]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center space-y-3 mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-[#5AA9AD]">
              Thoughtful Tools
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#14213D]">
              Everything you need for daily emotional clarity
            </h2>
            <p className="text-sm sm:text-base text-[#14213D]/68">
              Designed like a calm sanctuary — simple enough for hard days, insightful enough to
              support lasting personal growth.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc, bg }) => (
              <div key={title} className="saath-card-hover p-6 space-y-4">
                <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center text-[#14213D]`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#14213D]">{title}</h3>
                <p className="text-sm text-[#14213D]/68 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How SAATH Works */}
      <section id="how-it-works" className="py-20 bg-[#F8F5EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#5FA777]">
              How SAATH Works
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#14213D]">
              A gentle rhythm built around real life
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-2xl p-6 border border-[#14213D]/8 shadow-card flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block font-serif text-2xl font-semibold text-[#5AA9AD] mb-3">
                    {item.step}
                  </span>
                  <h3 className="font-serif text-lg font-semibold text-[#14213D] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#14213D]/68 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Wellbeing Section */}
      <section id="ai-support" className="py-20 bg-[#14213D] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#A8DADC]">
              <HeartHandshake className="w-3.5 h-3.5" />
              Meet SAATH AI
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight">
              Supportive, judgment-free conversations whenever your mind feels loud
            </h2>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              SAATH AI listens with warmth, helps you name what you are carrying, and offers
              grounded coping tools — from box breathing to gentle reframing prompts.
            </p>
            <ul className="space-y-3 text-sm text-white/85 pt-2">
              {[
                'Empathetic responses in simple, calming language',
                'Suggests actionable breathing, grounding, and journaling steps',
                'Conversation history saved privately to your account',
                'Automatic crisis detection with verified 24/7 helpline resources',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#CDE8D5] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="rounded-2xl bg-white/8 border border-white/15 p-4 flex items-start gap-3 text-xs text-white/75">
              <ShieldAlert className="w-4 h-4 text-[#A8DADC] shrink-0 mt-0.5" />
              <p>
                SAATH is an AI wellbeing companion and does not diagnose medical conditions or
                replace licensed mental health professionals.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-white text-[#14213D] p-6 sm:p-7 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-[#14213D]/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#E8E4F8] flex items-center justify-center">
                    <MessageCircleHeart className="w-5 h-5 text-[#14213D]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">SAATH AI</p>
                    <p className="text-[11px] text-[#5FA777] font-medium">Always here to listen</p>
                  </div>
                </div>
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-[#F8F5EF] text-[#14213D]/65 font-medium">
                  Wellbeing Support
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#14213D] text-white px-4 py-3">
                  I feel completely overwhelmed with deadlines and can&apos;t stop overthinking tonight.
                </div>
                <div className="mr-auto max-w-[88%] rounded-2xl rounded-tl-sm bg-[#F8F5EF] px-4 py-3 text-[#14213D] leading-relaxed">
                  That sounds exhausting, and it is completely understandable to feel stretched thin
                  when everything piles up at once. You do not have to solve every deadline tonight.
                  <br />
                  <br />
                  Let&apos;s lower the volume together first: would you like to try 3 rounds of
                  slow 4-4-6 breathing, or write down the top 1 thing on your mind?
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mood Tracking Preview */}
      <section className="py-20 bg-white border-b border-[#14213D]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="saath-card p-6 bg-[#F8F5EF]/60">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#14213D]">
                    7-Day Emotional Rhythm
                  </h3>
                  <p className="text-xs text-[#14213D]/60">Sample wellbeing trend visualization</p>
                </div>
                <span className="rounded-full bg-[#CDE8D5] px-3 py-1 text-xs font-semibold text-[#14213D]">
                  +18% steadier
                </span>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={PREVIEW_CHART_DATA}>
                    <defs>
                      <linearGradient id="previewGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#5AA9AD" stopOpacity={0.45} />
                        <stop offset="95%" stopColor="#A8DADC" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid rgba(20,33,61,0.1)',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="balance"
                      stroke="#14213D"
                      strokeWidth={2.5}
                      fill="url(#previewGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4 order-1 lg:order-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#5AA9AD]">
              Emotional Insights
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#14213D]">
              See the patterns behind your hardest and brightest days
            </h2>
            <p className="text-sm sm:text-base text-[#14213D]/70 leading-relaxed">
              When emotions blur together, clarity feels out of reach. SAATH turns quick daily
              check-ins into gentle visual trends — helping you notice what drains your energy and
              what restores it.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};
