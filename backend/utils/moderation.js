import crypto from 'crypto';

const ADJECTIVES = [
  'Calm',
  'Gentle',
  'Warm',
  'Kind',
  'Quiet',
  'Serene',
  'Hopeful',
  'Mindful',
  'Bright',
  'Peaceful',
  'Steady',
  'Soft',
];

const NOUNS = [
  'Willow',
  'River',
  'Cedar',
  'Meadow',
  'Breeze',
  'Lotus',
  'Cloud',
  'Harbor',
  'Pine',
  'Horizon',
  'Dawn',
  'Sparrow',
];

export const generateAnonymousAlias = (userId) => {
  const hash = crypto.createHash('sha256').update(String(userId)).digest();
  const adj = ADJECTIVES[hash[0] % ADJECTIVES.length];
  const noun = NOUNS[hash[1] % NOUNS.length];
  const num = (hash[2] % 89) + 10;
  return `${adj} ${noun} #${num}`;
};

const BLOCKED_PATTERNS = [
  /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/i, // Email addresses (PII)
  /\b(?:\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/, // Phone numbers (PII)
  /https?:\/\/\S+/i, // External links / spam
  /\b(fuck|shit|bitch|asshole|bastard|slut|whore|kys|kill\s+yourself)\b/i,
];

export const moderateCommunityContent = (content = '') => {
  const trimmed = content.trim();
  if (trimmed.length < 10) {
    return { allowed: false, reason: 'Please share at least 10 characters so your message is meaningful.' };
  }
  if (trimmed.length > 1000) {
    return { allowed: false, reason: 'Posts cannot exceed 1000 characters.' };
  }

  if (/\b[\w.+-]+@[\w-]+\.[\w.-]+\b/i.test(trimmed)) {
    return {
      allowed: false,
      reason: 'For your privacy and safety, email addresses are not permitted in community posts.',
    };
  }
  if (/\b(?:\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/.test(trimmed)) {
    return {
      allowed: false,
      reason: 'For your privacy and safety, phone numbers are not permitted in community posts.',
    };
  }
  if (/https?:\/\/\S+/i.test(trimmed)) {
    return {
      allowed: false,
      reason: 'External links are disabled in the community space to keep members safe.',
    };
  }
  if (BLOCKED_PATTERNS[3].test(trimmed)) {
    return {
      allowed: false,
      reason: 'Your post contains language that violates our supportive community guidelines.',
    };
  }

  return { allowed: true };
};
