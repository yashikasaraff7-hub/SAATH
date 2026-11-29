import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ArrowRight, Quote } from 'lucide-react';

const TESTIMONIALS = [
  {
    quote:
      'Checking in on SAATH takes less than a minute, and seeing my stress patterns over two weeks helped me realize how much late-night screen time affected my mornings.',
    author: 'Ananya S.',
    role: 'Product Designer',
  },
  {
    quote:
      'Having a quiet place to journal and talk to SAATH AI without feeling judged made overwhelming evenings feel manageable again.',
    author: 'Rohan M.',
    role: 'Graduate Student',
  },
  {
    quote:
      'The breathing timer and 5-4-3-2-1 grounding tool are my go-to reset between meetings. It genuinely feels calm, not cluttered.',
    author: 'Elena K.',
    role: 'Operations Lead',
  },
];

const FAQS = [
  {
    q: 'Is SAATH a replacement for therapy or medical care?',
    a: 'No. SAATH is an emotional wellbeing and self-reflection platform designed for everyday support, habit building, and mindfulness. It does not diagnose medical conditions or replace licensed mental health professionals.',
  },
  {
    q: 'Are my journal entries and AI conversations private?',
    a: 'Yes. Your mood check-ins, journal entries, and SAATH AI conversations are strictly private to your authenticated account and never shown to other users.',
  },
  {
    q: 'How does the community section protect my privacy?',
    a: 'Community posts use an automatically generated nature pseudonym (such as "Calm Willow #42") and block emails, phone numbers, and external links so your personal identity stays protected.',
  },
  {
    q: 'What happens if someone expresses a crisis or immediate danger?',
    a: 'SAATH includes an active safety layer that detects crisis language and immediately surfaces verified 24/7 crisis hotlines and emergency guidance, encouraging connection with emergency services or a trusted person.',
  },
];

export const TestimonialsAndFaq = () => {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <>
      {/* Testimonials */}
      <section className="py-20 bg-[#F8F5EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#5FA777]">
              Stories of Steadiness
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#14213D]">
              Built for real moments, not perfection
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.author} className="saath-card p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <Quote className="w-6 h-6 text-[#A8DADC]" />
                  <p className="text-sm text-[#14213D]/80 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div className="pt-3 border-t border-[#14213D]/8">
                  <p className="text-sm font-semibold text-[#14213D]">{t.author}</p>
                  <p className="text-xs text-[#14213D]/55">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 bg-white border-t border-[#14213D]/8">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2 mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#5AA9AD]">FAQ</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#14213D]">
              Questions, answered clearly
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-[#14213D]/10 bg-[#F8F5EF]/50 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-sm sm:text-base text-[#14213D] hover:bg-[#F8F5EF] transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#14213D]/72 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom CTA */}
          <div className="mt-14 rounded-3xl bg-gradient-to-br from-[#E8E4F8] via-[#F8F5EF] to-[#CDE8D5]/70 p-8 sm:p-10 text-center border border-[#14213D]/10 space-y-4">
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#14213D]">
              Ready to give yourself five calm minutes today?
            </h3>
            <p className="text-sm text-[#14213D]/70 max-w-lg mx-auto">
              Create your private SAATH space in seconds and start tracking your emotional wellbeing.
            </p>
            <div className="pt-2">
              <Link to="/register" className="saath-btn-primary px-7 py-3 rounded-2xl">
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
