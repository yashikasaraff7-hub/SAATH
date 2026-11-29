import Resource from '../models/Resource.js';

const INITIAL_RESOURCES = [
  {
    title: 'Understanding the Physiology of Stress & How to Reset Your Nervous System',
    description:
      'Learn why your body enters fight-or-flight during overwhelm and practical somatic resets that signal safety to your nervous system.',
    category: 'Stress Management',
    readTime: '5 min read',
    tags: ['nervous system', 'stress reset', 'vagus nerve', 'breathing'],
    content: `Stress is not a personal failure — it is your body's protective alarm system trying to keep you safe. When deadlines, uncertainty, or emotional strain pile up, your sympathetic nervous system releases cortisol and adrenaline, increasing heart rate and narrowing focus.

### Why Logic Alone Rarely Calms Stress
When your nervous system is activated, reasoning your way out of worry feels hard because the threat center of your brain is louder than your prefrontal cortex. The fastest way back to steadiness is through the body first, then the mind.

### 3 Evidence-Based Reset Techniques
1. **The Physiological Sigh:** Take two quick inhales through your nose (one deep breath, then a tiny top-off inhale), followed by a long, slow exhale through your mouth. Repeat 3–5 times. This rapidly reduces heart rate.
2. **Progressive Muscle Drop:** Shrug your shoulders tightly toward your ears for 5 seconds, then completely drop them as you exhale. Notice the contrast between tension and release.
3. **Micro-Boundaries:** Pick one small stressor you can postpone for the next hour. Giving your brain a defined pause restores a sense of agency.

### Gentle Reminder
You do not have to solve every problem today. Returning your body to a baseline of calm makes every next decision clearer.`,
  },
  {
    title: 'Grounding Techniques for Spiraling Anxious Thoughts',
    description:
      'Anchor yourself in the present moment when anxiety pulls you into "what-if" scenarios using sensory and cognitive grounding.',
    category: 'Anxiety Support',
    readTime: '4 min read',
    tags: ['anxiety', 'grounding', '5-4-3-2-1', 'present moment'],
    content: `Anxiety often lives in the future — projecting worst-case outcomes and convincing you that you need certainty right now. Grounding brings your attention gently back to the room you are actually in.

### The 5-4-3-2-1 Sensory Anchor
Move slowly through each sense without rushing:
- **5 things you can see:** Notice subtle details like light on a wall or the grain of a desk.
- **4 things you can physically feel:** Your feet on the floor, fabric on your sleeves, or cool air on your skin.
- **3 things you can hear:** Distant traffic, a fan humming, or your own breath.
- **2 things you can smell:** Fresh tea, soap, or the scent of rain.
- **1 thing you can taste:** A sip of water or lingering flavor.

### Cognitive Reframing Prompt
Ask yourself: *"Is this thought a fact happening right now, or a story my anxious brain is predicting?"* Naming anxiety as *"I notice I am having an anxious thought"* creates healthy distance between you and the feeling.`,
  },
  {
    title: 'Building a Restorative Evening Wind-Down for Deeper Sleep',
    description:
      'A gentle 30-minute routine to transition out of daytime alertness and prepare your mind and body for restorative rest.',
    category: 'Sleep',
    readTime: '6 min read',
    tags: ['sleep hygiene', 'evening routine', 'insomnia', 'rest'],
    content: `Good sleep begins long before your head touches the pillow. If your evenings run straight from bright screens and problem-solving into bed, your brain has no runway to land.

### The 30-Minute Wind-Down Runway
- **Minute 0–10 (Brain Dump):** Write down tomorrow's top 3 tasks or lingering worries in a notebook or SAATH journal so your mind stops rehearsing them overnight.
- **Minute 10–20 (Dim & Cool):** Lower overhead lights, switch devices to night mode or set them aside, and keep your room slightly cool.
- **Minute 20–30 (Slow Breath or Audio):** Try 4-7-8 breathing or listen to calm ambient sound while stretching your neck and lower back.

### If You Wake Up at 3 AM
Avoid checking the clock repeatedly. Place one hand on your chest, feel the warmth, and focus purely on softening your jaw and extending your exhale. Rest — even quiet wakefulness without panic — still restores your body.`,
  },
  {
    title: 'Mindfulness Without Perfection: How to Practice When Your Mind Won’t Stop',
    description:
      'Debunking the myth of an "empty mind" and discovering compassionate, everyday mindfulness for busy brains.',
    category: 'Mindfulness',
    readTime: '5 min read',
    tags: ['mindfulness', 'meditation', 'awareness', 'self-compassion'],
    content: `Many people try meditation once, notice fifty distracting thoughts, and conclude they are "bad at mindfulness." In reality, noticing that your mind wandered *is* the exact moment mindfulness happens.

### Reframing Meditation as Mental Reps
Every time you notice your attention drifted to a to-do list and you gently bring it back to your breath without scolding yourself, you complete one repetition of emotional resilience.

### Everyday Micro-Mindfulness (Under 2 Minutes)
- **Mindful First Sip:** Feel the warmth of your morning tea or coffee before opening any notifications.
- **Doorway Pause:** Every time you walk through a doorway, relax your shoulders and take one conscious breath.
- **Labeling Without Judging:** Silently note *"thinking," "planning,"* or *"worrying,"* then return to sensation.`,
  },
  {
    title: 'Emotional Literacy: Naming What You Feel to Reduce Its Weight',
    description:
      'Explore why moving beyond "fine" or "bad" helps regulate intense emotions and builds lasting emotional intelligence.',
    category: 'Emotional Health',
    readTime: '6 min read',
    tags: ['emotional intelligence', 'feelings', 'journaling', 'affect labeling'],
    content: `Psychologists call it *"affect labeling"* — putting accurate words to emotional experiences measurably reduces activity in the amygdala (the brain's alarm center). When we only say "I feel terrible," everything blurs into one overwhelming cloud.

### Getting More Specific
Instead of just **"Stressed"**, ask: am I *overextended, under-supported, uncertain,* or *exhausted*?
Instead of just **"Sad"**, ask: am I *disappointed, lonely, grieving,* or *drained*?

### A Simple Check-In Formula
1. **Name the feeling:** "Right now I feel overwhelmed and tired."
2. **Locate it in the body:** "I notice tightness in my chest and heavy eyes."
3. **Identify the need:** "What I need most right now is 15 quiet minutes and less pressure."

Using SAATH's mood tracker and emotion tags daily trains this muscle naturally over time.`,
  },
  {
    title: 'Sustainable Self-Care Beyond Bubble Baths: Setting Kind Boundaries',
    description:
      'Real self-care is protecting your energy, saying no without guilt, and honoring your human limits every week.',
    category: 'Self-Care',
    readTime: '5 min read',
    tags: ['boundaries', 'self-care', 'burnout', 'energy'],
    content: `True self-care is not another chore on your checklist. It is the daily practice of treating yourself with the same patience you offer someone you love.

### Four Pillars of Practical Self-Care
- **Physical:** Hydration, regular meals, gentle movement, and stepping into daylight for 10 minutes.
- **Emotional:** Allowing yourself to feel disappointed or tired without forcing instant positivity.
- **Social:** Choosing conversations that leave you feeling seen rather than depleted.
- **Boundary-Based:** Saying *"I cannot take this on right now, but I can revisit it Friday"* instead of overcommitting.

### Your Minimum Viable Care Plan
On hard days, shrink your expectations to essentials: drink water, eat something nourishing, take three slow breaths, and speak kindly to yourself.`,
  },
  {
    title: 'Breaking the Cycle of Overthinking at Night',
    description:
      'Practical techniques for quieting rumination loops and soothing an overactive inner critic.',
    category: 'Anxiety Support',
    readTime: '4 min read',
    tags: ['overthinking', 'rumination', 'night anxiety', 'self-talk'],
    content: `Rumination tricks us into believing that replaying a conversation or problem twenty times will keep us safe. Instead, it keeps our nervous system wired and exhausted.

### Interrupting the Loop
- **Schedule Worry Time:** Give yourself 10 minutes at 5:00 PM to write down concerns. When worry appears at midnight, remind yourself: *"I already have a time set aside for this tomorrow."*
- **Shift From "Why" to "What Next":** "Why did I say that?" fuels shame. "What is one small, kind step I can take tomorrow?" creates forward motion.
- **Externalize It:** Write the thought in your SAATH journal exactly as it sounds, then write a compassionate response beneath it as if replying to a close friend.`,
  },
  {
    title: 'Micro-Habits for Emotional Resilience During Busy Weeks',
    description:
      'Small 2-minute rituals you can weave into packed schedules to prevent burnout before it builds.',
    category: 'Stress Management',
    readTime: '4 min read',
    tags: ['habits', 'burnout prevention', 'resilience', 'routine'],
    content: `When life gets busy, 60-minute wellness routines are usually the first thing abandoned. Micro-habits survive busy weeks because they require almost zero friction.

### Try Stacking One Habit Onto an Existing Routine
- **After closing your laptop:** Write one sentence of gratitude or closure.
- **While waiting for water to boil:** Do 60 seconds of slow box breathing.
- **Before checking messages in the morning:** Check in with your mood for 15 seconds.

Consistency beats intensity. Three calm minutes every day builds far more resilience than one perfect Sunday once a month.`,
  },
];

export const seedResourcesIfEmpty = async () => {
  try {
    const count = await Resource.countDocuments();
    if (count === 0) {
      await Resource.insertMany(INITIAL_RESOURCES);
      console.log(`Seeded ${INITIAL_RESOURCES.length} wellbeing resources.`);
    }
  } catch (error) {
    console.error('Failed to seed wellbeing resources:', error.message);
  }
};
