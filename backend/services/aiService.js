import crypto from 'crypto';
import Chat from '../models/Chat.js';
import { CRISIS_SUPPORT_RESPONSE, detectCrisisIntent } from '../utils/crisisDetector.js';

const buildSystemPrompt = (userName = 'friend') => `You are SAATH, a warm, empathetic, non-judgmental AI mental wellness and emotional support companion speaking with ${userName}.

Your core principles:
1. Be genuinely empathetic, calm, supportive, and easy to understand. Use simple, warm language.
2. Validate feelings without judgment and help the user gently reflect on what they are experiencing.
3. Offer practical, evidence-informed wellbeing strategies when helpful: slow breathing exercises, 5-4-3-2-1 grounding, mindful journaling prompts, gentle movement, hydration, rest, or healthy daily routines.
4. Keep responses concise and conversational (usually 2 to 4 short paragraphs or clear gentle bullet points) so the user never feels overwhelmed by a wall of text.
5. IMPORTANT BOUNDARY: You are a wellbeing support assistant, NOT a licensed therapist, doctor, or mental health professional. Never diagnose any medical or mental health condition, never prescribe medication, and never claim to replace professional therapy.
6. CRISIS SAFETY: If the user expresses suicidal intent, self-harm, or immediate danger, immediately provide compassionate crisis helpline guidance and urge them to contact emergency services or a trusted person right away.`;

const callGeminiApi = async ({ apiKey, model, systemPrompt, messages }) => {
  const targetModel = model || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    targetModel
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = messages.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 700,
      },
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    const errMsg = data?.error?.message || 'Failed to get response from Gemini API.';
    const err = new Error(errMsg);
    err.statusCode = response.status >= 400 && response.status < 500 ? 502 : 503;
    throw err;
  }

  const text = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p.text)
    .filter(Boolean)
    .join('\n')
    .trim();

  if (!text) {
    const err = new Error('The AI provider returned an empty response. Please try again.');
    err.statusCode = 502;
    throw err;
  }

  return text;
};

const callOpenAICompatibleApi = async ({ provider, apiKey, model, systemPrompt, messages }) => {
  const endpoints = {
    openai: 'https://api.openai.com/v1/chat/completions',
    groq: 'https://api.groq.com/openai/v1/chat/completions',
    openrouter: 'https://openrouter.ai/api/v1/chat/completions',
  };

  const defaultModels = {
    openai: 'gpt-4o-mini',
    groq: 'llama-3.3-70b-versatile',
    openrouter: 'google/gemini-2.0-flash-001',
  };

  const url = process.env.AI_API_URL || endpoints[provider] || endpoints.openai;
  const targetModel = model || defaultModels[provider] || 'gpt-4o-mini';

  const formattedMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m) => ({ role: m.role, content: m.content })),
  ];

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: targetModel,
      messages: formattedMessages,
      temperature: 0.7,
      max_tokens: 700,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    const errMsg = data?.error?.message || `Failed to get response from ${provider} API.`;
    const err = new Error(errMsg);
    err.statusCode = 502;
    throw err;
  }

  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) {
    const err = new Error('The AI provider returned an empty response. Please try again.');
    err.statusCode = 502;
    throw err;
  }

  return text;
};

const generateTitleFromMessage = (message) => {
  const clean = message.trim().replace(/\s+/g, ' ');
  if (clean.length <= 42) return clean;
  return `${clean.slice(0, 39)}...`;
};

export const processChatMessage = async ({ user, conversationId, message }) => {
  const trimmedMessage = message?.trim();
  if (!trimmedMessage) {
    const err = new Error('Message cannot be empty.');
    err.statusCode = 400;
    throw err;
  }

  const targetConversationId = conversationId || crypto.randomUUID();

  let chat = await Chat.findOne({
    userId: user._id,
    conversationId: targetConversationId,
  });

  if (!chat) {
    chat = new Chat({
      userId: user._id,
      conversationId: targetConversationId,
      title: generateTitleFromMessage(trimmedMessage),
      messages: [],
    });
  }

  const isCrisis = detectCrisisIntent(trimmedMessage);
  let assistantText = '';

  if (isCrisis) {
    assistantText = CRISIS_SUPPORT_RESPONSE;
  } else {
    const apiKey = process.env.AI_API_KEY?.trim();
    if (!apiKey || apiKey === 'your_api_key_here') {
      const err = new Error(
        'SAATH AI is not configured yet. Please set a valid AI_API_KEY in backend/.env (supports gemini, openai, groq, or openrouter).'
      );
      err.statusCode = 503;
      err.code = 'AI_NOT_CONFIGURED';
      throw err;
    }

    const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
    const model = process.env.AI_MODEL?.trim();
    const systemPrompt = buildSystemPrompt(user.name?.split(' ')[0] || 'friend');

    const recentHistory = chat.messages.slice(-12).map((m) => ({
      role: m.role,
      content: m.content,
    }));
    recentHistory.push({ role: 'user', content: trimmedMessage });

    if (provider === 'gemini') {
      assistantText = await callGeminiApi({
        apiKey,
        model,
        systemPrompt,
        messages: recentHistory,
      });
    } else {
      assistantText = await callOpenAICompatibleApi({
        provider,
        apiKey,
        model,
        systemPrompt,
        messages: recentHistory,
      });
    }
  }

  const userMsgObj = {
    role: 'user',
    content: trimmedMessage,
    isCrisis: false,
    timestamp: new Date(),
  };

  const assistantMsgObj = {
    role: 'assistant',
    content: assistantText,
    isCrisis,
    timestamp: new Date(),
  };

  chat.messages.push(userMsgObj, assistantMsgObj);
  if (chat.messages.length === 2 && chat.title === 'New Wellbeing Chat') {
    chat.title = generateTitleFromMessage(trimmedMessage);
  }
  await chat.save();

  const savedUserMsg = chat.messages[chat.messages.length - 2];
  const savedAssistantMsg = chat.messages[chat.messages.length - 1];

  return {
    conversationId: chat.conversationId,
    title: chat.title,
    userMessage: savedUserMsg,
    assistantMessage: savedAssistantMsg,
    isCrisis,
  };
};
