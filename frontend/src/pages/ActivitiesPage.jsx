import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Wind,
  Timer,
  Anchor,
  Heart,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  BookOpenText,
} from 'lucide-react';
import { journalService } from '../services/journalService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const BREATHING_PATTERNS = {
  calming: {
    name: '4-4-6 Calming Breath',
    description: 'Longer exhales gently activate your parasympathetic relaxation response.',
    stages: [
      { label: 'Inhale', seconds: 4, hint: 'Breathe in slowly through your nose' },
      { label: 'Hold', seconds: 4, hint: 'Rest gently with full lungs' },
      { label: 'Exhale', seconds: 6, hint: 'Release slowly through your mouth' },
    ],
  },
  box: {
    name: '4-4-4-4 Box Breathing',
    description: 'Balanced rhythmic breathing used to steady focus under pressure.',
    stages: [
      { label: 'Inhale', seconds: 4, hint: 'Draw breath in steadily' },
      { label: 'Hold', seconds: 4, hint: 'Pause softly' },
      { label: 'Exhale', seconds: 4, hint: 'Let the air flow out evenly' },
      { label: 'Hold', seconds: 4, hint: 'Rest quietly before the next breath' },
    ],
  },
  sleep: {
    name: '4-7-8 Deep Rest',
    description: 'Ideal before sleep or when your mind is racing.',
    stages: [
      { label: 'Inhale', seconds: 4, hint: 'Quiet breath in through your nose' },
      { label: 'Hold', seconds: 7, hint: 'Soften your shoulders as you hold' },
      { label: 'Exhale', seconds: 8, hint: 'Long, audible sigh out' },
    ],
  },
};

const GROUNDING_STEPS = [
  { count: 5, sense: 'See', prompt: 'Name 5 things you can see around you right now' },
  { count: 4, sense: 'Feel', prompt: 'Notice 4 physical sensations (feet on floor, fabric, air)' },
  { count: 3, sense: 'Hear', prompt: 'Listen for 3 distinct sounds nearby or far away' },
  { count: 2, sense: 'Smell', prompt: 'Notice 2 subtle scents in your environment' },
  { count: 1, sense: 'Taste', prompt: 'Notice 1 taste or take a mindful sip of water' },
];

const JOURNALING_PROMPTS = [
  {
    category: 'Gratitude',
    prompt: 'What are three small, ordinary things that made today a little easier or warmer?',
  },
  {
    category: 'Personal Reflection',
    prompt: 'If a close friend felt exactly the way I feel right now, what kind words would I tell them?',
  },
  {
    category: 'Stress',
    prompt: 'What is one worry I am carrying today that is outside my control — and one small step that IS within my control?',
  },
  {
    category: 'Achievements',
    prompt: 'What quiet win or effort did I show today that deserves acknowledgment?',
  },
];

const RELAXATION_STEPS = [
  'Drop your shoulders away from your ears and unclench your jaw.',
  'Soften the muscles around your eyes and forehead.',
  'Unfold your hands and let your palms rest open on your lap.',
  'Take three unhurried breaths, letting your belly expand softly.',
  'Remind yourself: "For the next two minutes, nothing else requires my urgency."',
];

export const ActivitiesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'breathing';
  const [activeTab, setActiveTab] = useState(initialTab);

  // Breathing State
  const [patternKey, setPatternKey] = useState('calming');
  const [isBreathingRunning, setIsBreathingRunning] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [stageTimeLeft, setStageTimeLeft] = useState(BREATHING_PATTERNS.calming.stages[0].seconds);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const [totalBreathSeconds, setTotalBreathSeconds] = useState(0);

  // Meditation State
  const [meditationMinutes, setMeditationMinutes] = useState(5);
  const [meditationSecondsLeft, setMeditationSecondsLeft] = useState(5 * 60);
  const [meditationRunning, setMeditationRunning] = useState(false);

  // Grounding State
  const [groundingNotes, setGroundingNotes] = useState({});
  const [groundingDone, setGroundingDone] = useState({});

  // Gratitude / Prompt Save State
  const [promptResponse, setPromptResponse] = useState('');
  const [selectedPromptIdx, setSelectedPromptIdx] = useState(0);
  const [savingPrompt, setSavingPrompt] = useState(false);

  // Mindfulness Checklist
  const [relaxChecked, setRelaxChecked] = useState([]);

  const { showToast } = useToast();
  const navigate = useNavigate();

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Breathing Timer Effect
  const pattern = BREATHING_PATTERNS[patternKey];
  const currentStage = pattern.stages[stageIndex] || pattern.stages[0];

  const resetBreathing = (newPatternKey = patternKey) => {
    setIsBreathingRunning(false);
    setStageIndex(0);
    setStageTimeLeft(BREATHING_PATTERNS[newPatternKey].stages[0].seconds);
    setCyclesCompleted(0);
    setTotalBreathSeconds(0);
  };

  useEffect(() => {
    if (!isBreathingRunning) return undefined;

    const timer = setInterval(() => {
      setTotalBreathSeconds((s) => s + 1);
      setStageTimeLeft((prev) => {
        if (prev > 1) return prev - 1;

        const nextIndex = (stageIndex + 1) % pattern.stages.length;
        if (nextIndex === 0) {
          setCyclesCompleted((c) => c + 1);
        }
        setStageIndex(nextIndex);
        return pattern.stages[nextIndex].seconds;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isBreathingRunning, stageIndex, pattern]);

  // Meditation Timer Effect
  useEffect(() => {
    if (!meditationRunning) return undefined;
    const timer = setInterval(() => {
      setMeditationSecondsLeft((prev) => {
        if (prev <= 1) {
          setMeditationRunning(false);
          showToast('Meditation session complete. Well done taking this pause.', 'success');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [meditationRunning, showToast]);

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSavePromptToJournal = async (e) => {
    e.preventDefault();
    if (!promptResponse.trim()) {
      showToast('Write a brief reflection before saving.', 'error');
      return;
    }
    const item = JOURNALING_PROMPTS[selectedPromptIdx];
    setSavingPrompt(true);
    try {
      await journalService.createJournal({
        title: `Prompt: ${item.category} Reflection`,
        content: `Prompt: ${item.prompt}\n\n${promptResponse.trim()}`,
        category: item.category,
        tags: ['guided-prompt'],
      });
      showToast('Saved to your Private Journal!', 'success');
      setPromptResponse('');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSavingPrompt(false);
    }
  };

  // Visual scale for breathing circle
  const circleScale =
    currentStage.label === 'Inhale'
      ? 'scale-110 bg-[#A8DADC]/70'
      : currentStage.label === 'Hold'
      ? 'scale-110 bg-[#E8E4F8]/80'
      : 'scale-90 bg-[#CDE8D5]/70';

  const tabs = [
    { id: 'breathing', label: 'Breathing Exercise', icon: Wind },
    { id: 'meditation', label: 'Meditation', icon: Timer },
    { id: 'grounding', label: '5-4-3-2-1 Grounding', icon: Anchor },
    { id: 'gratitude', label: 'Gratitude & Prompts', icon: Heart },
    { id: 'mindfulness', label: 'Relaxation Reset', icon: Sparkles },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#14213D]">
          Wellbeing Activities
        </h1>
        <p className="text-sm text-[#14213D]/65 mt-0.5">
          Interactive exercises to steady your breath, ground your senses, and restore calm.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => switchTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
              activeTab === id
                ? 'bg-[#14213D] text-white shadow-sm'
                : 'bg-white border border-[#14213D]/10 text-[#14213D]/75 hover:bg-[#E8E4F8]/45'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* 1. Breathing Exercise */}
      {activeTab === 'breathing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 saath-card p-6 sm:p-10 flex flex-col items-center text-center justify-center space-y-8">
            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-semibold text-[#14213D]">{pattern.name}</h2>
              <p className="text-xs text-[#14213D]/65 max-w-md">{pattern.description}</p>
            </div>

            {/* Visual Animated Breathing Circle */}
            <div className="relative w-60 h-60 flex items-center justify-center">
              <div
                className={`absolute inset-4 rounded-full border-2 border-[#14213D]/15 transition-all duration-1000 ease-in-out ${
                  isBreathingRunning ? circleScale : 'scale-95 bg-[#F8F5EF]'
                }`}
              />
              <div className="relative z-10 flex flex-col items-center justify-center">
                <span className="text-xs font-bold uppercase tracking-widest text-[#14213D]/60">
                  {isBreathingRunning ? currentStage.label : 'Ready'}
                </span>
                <span className="font-serif text-5xl font-semibold text-[#14213D] my-1">
                  {stageTimeLeft}s
                </span>
                <span className="text-xs text-[#14213D]/70 max-w-[160px]">
                  {isBreathingRunning ? currentStage.hint : 'Press start when ready'}
                </span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => setIsBreathingRunning((r) => !r)}
                className="saath-btn-primary px-6 py-3"
              >
                {isBreathingRunning ? (
                  <>
                    <Pause className="w-4 h-4" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" /> Start
                  </>
                )}
              </button>
              <button onClick={() => resetBreathing()} className="saath-btn-secondary px-5 py-3">
                <RotateCcw className="w-4 h-4" /> Reset
              </button>
            </div>

            <div className="flex items-center gap-6 text-xs font-medium text-[#14213D]/65 pt-2 border-t border-[#14213D]/8 w-full justify-center">
              <span>Cycles completed: <strong className="text-[#14213D]">{cyclesCompleted}</strong></span>
              <span>Elapsed: <strong className="text-[#14213D]">{formatTimer(totalBreathSeconds)}</strong></span>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="saath-card p-6 space-y-4">
              <h3 className="font-serif text-lg font-semibold text-[#14213D]">
                Choose Breathing Rhythm
              </h3>
              <div className="space-y-2.5">
                {Object.entries(BREATHING_PATTERNS).map(([key, item]) => (
                  <button
                    key={key}
                    onClick={() => {
                      setPatternKey(key);
                      resetBreathing(key);
                    }}
                    className={`w-full text-left rounded-2xl p-4 border transition-all ${
                      patternKey === key
                        ? 'bg-[#E8E4F8]/70 border-[#14213D] shadow-sm'
                        : 'bg-[#F8F5EF]/60 border-[#14213D]/10 hover:bg-[#F8F5EF]'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#14213D]">{item.name}</p>
                    <p className="text-xs text-[#14213D]/65 mt-1">{item.description}</p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {item.stages.map((s, idx) => (
                        <span
                          key={`${s.label}-${idx}`}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-[#14213D]/75"
                        >
                          {s.label} {s.seconds}s
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Meditation */}
      {activeTab === 'meditation' && (
        <div className="saath-card p-6 sm:p-10 max-w-2xl mx-auto text-center space-y-7">
          <div className="space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-[#14213D]">
              Quiet Mindfulness Meditation
            </h2>
            <p className="text-sm text-[#14213D]/68 max-w-md mx-auto">
              Sit comfortably, soften your gaze, and simply notice each breath arriving and leaving.
              When thoughts wander, gently return without judgment.
            </p>
          </div>

          <div className="flex justify-center gap-2">
            {[3, 5, 10, 15].map((mins) => (
              <button
                key={mins}
                onClick={() => {
                  setMeditationRunning(false);
                  setMeditationMinutes(mins);
                  setMeditationSecondsLeft(mins * 60);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  meditationMinutes === mins
                    ? 'bg-[#14213D] text-white'
                    : 'bg-[#F8F5EF] text-[#14213D] hover:bg-[#E8E4F8]/60'
                }`}
              >
                {mins} min
              </button>
            ))}
          </div>

          <div className="w-52 h-52 mx-auto rounded-full bg-gradient-to-br from-[#E8E4F8] via-[#F8F5EF] to-[#A8DADC]/50 border border-[#14213D]/10 flex flex-col items-center justify-center shadow-inner">
            <span className="font-serif text-4xl font-semibold text-[#14213D]">
              {formatTimer(meditationSecondsLeft)}
            </span>
            <span className="text-xs text-[#14213D]/60 mt-1">
              {meditationRunning ? 'Breathe gently...' : 'Ready to begin'}
            </span>
          </div>

          <div className="flex justify-center gap-3">
            <button
              onClick={() => setMeditationRunning((r) => !r)}
              className="saath-btn-primary px-6 py-3"
            >
              {meditationRunning ? (
                <>
                  <Pause className="w-4 h-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" /> Start Session
                </>
              )}
            </button>
            <button
              onClick={() => {
                setMeditationRunning(false);
                setMeditationSecondsLeft(meditationMinutes * 60);
              }}
              className="saath-btn-secondary px-5 py-3"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>
        </div>
      )}

      {/* 3. 5-4-3-2-1 Grounding */}
      {activeTab === 'grounding' && (
        <div className="saath-card p-6 sm:p-8 max-w-3xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#14213D]">
                5-4-3-2-1 Sensory Grounding
              </h2>
              <p className="text-sm text-[#14213D]/65 mt-0.5">
                Anchor yourself in the present moment by gently noticing each sense.
              </p>
            </div>
            <button
              onClick={() => {
                setGroundingNotes({});
                setGroundingDone({});
              }}
              className="saath-btn-secondary text-xs px-3 py-2 self-start"
            >
              Reset Checklist
            </button>
          </div>

          <div className="space-y-3">
            {GROUNDING_STEPS.map((step) => {
              const checked = Boolean(groundingDone[step.count]);
              return (
                <div
                  key={step.count}
                  className={`rounded-2xl border p-4 transition-colors ${
                    checked
                      ? 'bg-[#CDE8D5]/35 border-[#5FA777]/40'
                      : 'bg-[#F8F5EF]/60 border-[#14213D]/10'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setGroundingDone({ ...groundingDone, [step.count]: !checked })
                      }
                      className={`w-8 h-8 rounded-xl font-serif font-semibold text-sm flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-[#5FA777] text-white'
                          : 'bg-[#14213D] text-white'
                      }`}
                    >
                      {checked ? <CheckCircle2 className="w-4 h-4" /> : step.count}
                    </button>
                    <div className="flex-1 space-y-2">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-[#5AA9AD]">
                          {step.sense}
                        </span>
                        <p className="text-sm font-semibold text-[#14213D]">{step.prompt}</p>
                      </div>
                      <input
                        type="text"
                        className="saath-input text-xs py-2 bg-white"
                        placeholder={`Type what you notice (${step.sense.toLowerCase()})...`}
                        value={groundingNotes[step.count] || ''}
                        onChange={(e) =>
                          setGroundingNotes({ ...groundingNotes, [step.count]: e.target.value })
                        }
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Gratitude & Journaling Prompts */}
      {activeTab === 'gratitude' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            <h2 className="font-serif text-xl font-semibold text-[#14213D]">
              Choose a Guided Prompt
            </h2>
            {JOURNALING_PROMPTS.map((item, idx) => (
              <button
                key={item.prompt}
                onClick={() => setSelectedPromptIdx(idx)}
                className={`w-full text-left rounded-2xl p-4 border transition-all ${
                  selectedPromptIdx === idx
                    ? 'bg-[#E8E4F8]/70 border-[#14213D]'
                    : 'bg-white border-[#14213D]/10 hover:bg-[#F8F5EF]'
                }`}
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5AA9AD]">
                  {item.category}
                </span>
                <p className="text-sm font-medium text-[#14213D] mt-1">{item.prompt}</p>
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSavePromptToJournal}
            className="lg:col-span-7 saath-card p-6 space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <span className="inline-block px-3 py-1 rounded-full bg-[#CDE8D5]/60 text-xs font-semibold text-[#14213D]">
                {JOURNALING_PROMPTS[selectedPromptIdx].category}
              </span>
              <h3 className="font-serif text-xl font-semibold text-[#14213D]">
                {JOURNALING_PROMPTS[selectedPromptIdx].prompt}
              </h3>
              <textarea
                rows={7}
                className="saath-input resize-y"
                placeholder="Write a few honest sentences here — you can save this straight to your private journal..."
                value={promptResponse}
                onChange={(e) => setPromptResponse(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/app/journal')}
                className="text-xs font-semibold text-[#14213D]/70 hover:text-[#14213D] inline-flex items-center gap-1.5"
              >
                <BookOpenText className="w-4 h-4" /> View all journal entries
              </button>
              <button type="submit" disabled={savingPrompt} className="saath-btn-primary">
                {savingPrompt ? 'Saving...' : 'Save to Private Journal'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 5. Short Relaxation & Mindfulness Reset */}
      {activeTab === 'mindfulness' && (
        <div className="saath-card p-6 sm:p-8 max-w-2xl mx-auto space-y-5">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-semibold text-[#14213D]">
              2-Minute Body &amp; Mind Reset
            </h2>
            <p className="text-sm text-[#14213D]/65">
              Move slowly through each micro-step to release physical tension.
            </p>
          </div>

          <div className="space-y-2.5">
            {RELAXATION_STEPS.map((step, i) => {
              const done = relaxChecked.includes(i);
              return (
                <button
                  key={step}
                  onClick={() =>
                    setRelaxChecked((prev) =>
                      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
                    )
                  }
                  className={`w-full text-left flex items-center gap-3 rounded-2xl p-4 border transition-all ${
                    done
                      ? 'bg-[#CDE8D5]/45 border-[#5FA777]/40'
                      : 'bg-[#F8F5EF]/60 border-[#14213D]/10 hover:bg-[#F8F5EF]'
                  }`}
                >
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 ${
                      done ? 'text-[#5FA777]' : 'text-[#14213D]/30'
                    }`}
                  />
                  <span className={`text-sm ${done ? 'line-through text-[#14213D]/60' : 'text-[#14213D]'}`}>
                    {step}
                  </span>
                </button>
              );
            })}
          </div>

          {relaxChecked.length === RELAXATION_STEPS.length && (
            <div className="rounded-2xl bg-[#E8E4F8]/70 p-4 text-center text-sm font-medium text-[#14213D]">
              Wonderful job giving yourself this gentle pause. Carry this softness into your next hour.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
