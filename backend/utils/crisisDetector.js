const CRISIS_PATTERNS = [
  /\b(kill\s+myself|end\s+my\s+life|take\s+my\s+own\s+life|want\s+to\s+die|wanna\s+die|better\s+off\s+dead)\b/i,
  /\b(suicide|suicidal|self[\s-]?harm|cut\s+myself|hurt\s+myself|overdose)\b/i,
  /\b(no\s+reason\s+to\s+live|can'?t\s+go\s+on|ready\s+to\s+end\s+it|goodbye\s+forever)\b/i,
  /\b(ending\s+it\s+all|jump\s+off|hang\s+myself)\b/i,
];

export const detectCrisisIntent = (text = '') => {
  if (!text || typeof text !== 'string') return false;
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
};

export const CRISIS_SUPPORT_RESPONSE = `I am really glad you reached out, and I hear how much pain you are carrying right now. Your life matters, and you do not have to carry this alone.

Because you may be in immediate distress or danger, please reach out right now to someone who can keep you safe:

- **Emergency Services:** Call **911** (US/Canada), **112** (India/EU), or **999** (UK), or go to your nearest hospital emergency room.
- **US & Canada:** Call or text **988** (Suicide & Crisis Lifeline — free, confidential, 24/7) or text **HOME** to **741741**.
- **India:** Call **14416** or **1800-891-4416** (Tele-MANAS, 24/7) or **1800-599-0019** (Kiran Helpline).
- **United Kingdom:** Call **111** (NHS Mental Health) or **116 123** (Samaritans).
- **International:** Find local, free, confidential support in your country at **https://findahelpline.com/**.

If you can, please also contact a trusted friend, family member, or doctor and let them know you need someone with you right now. SAATH is an AI wellbeing companion and cannot provide emergency intervention, so connecting with a real person or crisis counselor right now is the safest step.`;
