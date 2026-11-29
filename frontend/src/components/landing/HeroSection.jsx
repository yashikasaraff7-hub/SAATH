import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  SmilePlus,
  MessageCircleHeart,
  TrendingUp,
} from 'lucide-react';

export const HeroSection = () => {
  return (
    <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28">
      {/* Subtle atmospheric shapes */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#E8E4F8]/70 blur-3xl" />
      <div className="pointer-events-none absolute top-40 -left-24 w-80 h-80 rounded-full bg-[#A8DADC]/45 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6 animate-slide-up">
          <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#14213D]/10 px-4 py-1.5 text-xs font-semibold text-[#14213D] shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#5AA9AD]" />
            <span>A calm companion for your everyday emotional wellbeing</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold text-[#14213D] leading-[1.12] tracking-tight">
            Your emotions deserve to be understood.
          </h1>

          <p className="text-base sm:text-lg text-[#14213D]/72 leading-relaxed max-w-xl">
            SAATH helps you understand your feelings, build healthier habits, and find support
            whenever you need it.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <Link to="/register" className="saath-btn-primary px-6 py-3.5 text-sm rounded-2xl">
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#features"
              className="saath-btn-secondary px-6 py-3.5 text-sm rounded-2xl"
            >
              Explore SAATH
            </a>
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-6 text-xs font-medium text-[#14213D]/65">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#5FA777]" />
              Private &amp; encrypted journals
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MessageCircleHeart className="w-4 h-4 text-[#5AA9AD]" />
              Empathetic 24/7 AI support
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative bg-white/95 rounded-3xl border border-[#14213D]/10 p-6 sm:p-8 shadow-soft">
            <div className="flex items-center justify-between pb-5 border-b border-[#14213D]/8">
              <div>
                <p className="text-xs font-medium text-[#14213D]/55">Daily Sanctuary Preview</p>
                <h3 className="font-serif text-xl font-semibold text-[#14213D] mt-0.5">
                  Good evening, Aarav
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CDE8D5]/70 px-3 py-1 text-xs font-semibold text-[#14213D]">
                <TrendingUp className="w-3.5 h-3.5 text-[#5FA777]" />
                6-day streak
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
              <div className="rounded-2xl bg-[#E8E4F8]/55 p-4 border border-[#14213D]/6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#14213D]/70">Today&apos;s Mood</span>
                  <SmilePlus className="w-4 h-4 text-[#14213D]/70" />
                </div>
                <p className="font-serif text-2xl font-semibold text-[#14213D] mt-2">Calm</p>
                <p className="text-xs text-[#14213D]/65 mt-1">
                  &ldquo;Took a slow walk after finishing work.&rdquo;
                </p>
              </div>

              <div className="rounded-2xl bg-[#A8DADC]/35 p-4 border border-[#14213D]/6">
                <span className="text-xs font-semibold text-[#14213D]/70">Suggested Pause</span>
                <p className="font-serif text-lg font-semibold text-[#14213D] mt-2">
                  4-4-6 Breathing
                </p>
                <p className="text-xs text-[#14213D]/65 mt-1">
                  3 minutes &bull; Soften shoulder tension
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-[#14213D] text-white p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#A8DADC]">
                <MessageCircleHeart className="w-4 h-4" />
                <span>SAATH AI Companion</span>
              </div>
              <p className="text-sm text-white/90 leading-relaxed">
                &ldquo;It makes complete sense that this week felt intense. Would you like to try
                a quick 2-minute grounding check-in or unpack what weighed on you most today?&rdquo;
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
