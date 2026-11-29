import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Plus,
  Trash2,
  MessageCircleHeart,
  ShieldAlert,
  Sparkles,
  PhoneCall,
  AlertTriangle,
} from 'lucide-react';
import { chatService } from '../services/chatService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { formatTimeOnly, formatRelativeTime } from '../utils/formatters';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

const STARTER_PROMPTS = [
  'I feel overwhelmed today and need help slowing down.',
  'Can you guide me through a quick grounding exercise?',
  'I am having trouble sleeping because my mind is racing.',
  'Help me reflect gently on what I am feeling right now.',
];

export const AiChatPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const [apiError, setApiError] = useState('');

  const bottomRef = useRef(null);

  const loadConversations = async (selectFirst = true) => {
    setLoadingHistory(true);
    try {
      const data = await chatService.getHistory();
      const list = data.conversations || [];
      setConversations(list);

      if (selectFirst && list.length > 0) {
        setActiveConvId(list[0].conversationId);
        setMessages(list[0].messages || []);
      } else if (list.length === 0) {
        setActiveConvId(null);
        setMessages([]);
      }
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not load conversation history.'), 'error');
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadConversations(true);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const selectConversation = (conv) => {
    setActiveConvId(conv.conversationId);
    setMessages(conv.messages || []);
    setApiError('');
  };

  const handleNewConversation = () => {
    setActiveConvId(null);
    setMessages([]);
    setApiError('');
  };

  const handleDeleteConversation = async (convId, e) => {
    e?.stopPropagation();
    try {
      await chatService.deleteConversation(convId);
      showToast('Conversation deleted.', 'info');
      const remaining = conversations.filter((c) => c.conversationId !== convId);
      setConversations(remaining);
      if (activeConvId === convId) {
        if (remaining.length > 0) {
          setActiveConvId(remaining[0].conversationId);
          setMessages(remaining[0].messages || []);
        } else {
          handleNewConversation();
        }
      }
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleClearAll = async () => {
    if (!conversations.length) return;
    if (!window.confirm('Clear all SAATH AI conversation history?')) return;
    try {
      await chatService.deleteConversation('all');
      setConversations([]);
      handleNewConversation();
      showToast('All conversations cleared.', 'info');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleSend = async (textOverride) => {
    const content = (textOverride ?? input).trim();
    if (!content || sending) return;

    setApiError('');
    setInput('');

    const optimisticUserMsg = {
      _id: `temp-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUserMsg]);
    setSending(true);

    try {
      const res = await chatService.sendMessage({
        conversationId: activeConvId,
        message: content,
      });

      setActiveConvId(res.conversationId);
      setMessages((prev) => [
        ...prev.filter((m) => m._id !== optimisticUserMsg._id),
        res.userMessage,
        res.assistantMessage,
      ]);

      // Refresh sidebar conversation list silently
      const hist = await chatService.getHistory();
      setConversations(hist.conversations || []);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m._id !== optimisticUserMsg._id));
      const msg = extractErrorMessage(err, 'SAATH AI could not respond right now.');
      setApiError(msg);
      showToast(msg, 'error');
    } finally {
      setSending(false);
    }
  };

  const hasCrisisMessage = messages.some((m) => m.isCrisis);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Top Disclaimer Banner */}
      <div className="rounded-2xl bg-[#E8E4F8]/65 border border-[#14213D]/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#14213D]">
        <div className="flex items-start sm:items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-[#14213D] shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong>SAATH AI</strong> is a supportive wellbeing companion, not a licensed mental
            health professional or medical diagnostic tool.
          </span>
        </div>
        <span className="text-[11px] font-semibold text-[#14213D]/70 shrink-0">
          In crisis? Call 988 (US/CA) or 14416 (India)
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[calc(100vh-13.5rem)] min-h-[540px]">
        {/* Conversation History Sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3 saath-card p-4 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#14213D]/8">
            <button onClick={handleNewConversation} className="saath-btn-primary text-xs py-2 px-3 flex-1">
              <Plus className="w-3.5 h-3.5" /> New Chat
            </button>
            {conversations.length > 0 && (
              <button
                onClick={handleClearAll}
                className="p-2 rounded-xl border border-[#14213D]/10 text-[#14213D]/60 hover:text-red-600 hover:bg-red-50 transition-colors"
                title="Clear all conversations"
                aria-label="Clear all conversations"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto mt-3 space-y-1.5 pr-1">
            {loadingHistory ? (
              <LoadingSpinner label="Loading chats..." />
            ) : conversations.length === 0 ? (
              <p className="text-xs text-[#14213D]/55 text-center py-8 px-2">
                Your saved SAATH AI conversations will appear here.
              </p>
            ) : (
              conversations.map((conv) => {
                const isActive = conv.conversationId === activeConvId;
                return (
                  <div
                    key={conv.conversationId}
                    onClick={() => selectConversation(conv)}
                    className={`group flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#14213D] text-white'
                        : 'hover:bg-[#F8F5EF] text-[#14213D]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{conv.title}</p>
                      <p
                        className={`text-[10px] mt-0.5 ${
                          isActive ? 'text-white/65' : 'text-[#14213D]/50'
                        }`}
                      >
                        {formatRelativeTime(conv.updatedAt)}
                      </p>
                    </div>
                    <button
                      onClick={(e) => handleDeleteConversation(conv.conversationId, e)}
                      className={`p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity ${
                        isActive ? 'hover:bg-white/15 text-white' : 'hover:bg-red-50 text-red-600'
                      }`}
                      aria-label="Delete conversation"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Main Chat Area */}
        <section className="lg:col-span-8 xl:col-span-9 saath-card flex flex-col overflow-hidden">
          <div className="px-5 py-4 border-b border-[#14213D]/8 bg-[#F8F5EF]/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#14213D] text-[#A8DADC] flex items-center justify-center">
                <MessageCircleHeart className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-serif text-lg font-semibold text-[#14213D]">
                  SAATH AI Companion
                </h1>
                <p className="text-xs text-[#5FA777] font-medium">
                  Calm, empathetic, judgment-free support
                </p>
              </div>
            </div>
          </div>

          {hasCrisisMessage && (
            <div className="bg-amber-50 border-b border-amber-200 px-5 py-3 flex items-start gap-3 text-xs text-amber-950">
              <PhoneCall className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong>Immediate Crisis Support Available:</strong> If you are in immediate danger,
                call <strong>911</strong> / <strong>112</strong>, text or call <strong>988</strong>{' '}
                (US/Canada), or call <strong>14416</strong> (India Tele-MANAS) right now.
              </div>
            </div>
          )}

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-8 space-y-5">
                <div className="w-14 h-14 rounded-3xl bg-[#E8E4F8] flex items-center justify-center text-[#14213D]">
                  <Sparkles className="w-7 h-7" />
                </div>
                <div className="space-y-2">
                  <h2 className="font-serif text-2xl font-semibold text-[#14213D]">
                    Hi {user?.name?.split(' ')[0]}, I&apos;m here with you.
                  </h2>
                  <p className="text-sm text-[#14213D]/68 leading-relaxed">
                    Share whatever is on your mind — a stressful day, tangled thoughts, or simply
                    wanting a calm breathing exercise.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full pt-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => handleSend(prompt)}
                      className="text-left rounded-2xl border border-[#14213D]/10 bg-[#F8F5EF]/70 hover:bg-[#E8E4F8]/55 p-3.5 text-xs font-medium text-[#14213D] transition-colors"
                    >
                      &ldquo;{prompt}&rdquo;
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg._id || idx}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                        isUser
                          ? 'bg-[#14213D] text-white rounded-tr-sm'
                          : msg.isCrisis
                          ? 'bg-amber-50 border border-amber-300 text-[#14213D] rounded-tl-sm'
                          : 'bg-[#F8F5EF] text-[#14213D] rounded-tl-sm border border-[#14213D]/6'
                      }`}
                    >
                      {msg.content}
                    </div>
                    <span className="text-[10px] text-[#14213D]/45 mt-1 px-1">
                      {formatTimeOnly(msg.timestamp)}
                    </span>
                  </div>
                );
              })
            )}

            {sending && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-tl-sm bg-[#F8F5EF] border border-[#14213D]/6 px-4 py-3 text-xs text-[#14213D]/65 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#5AA9AD] animate-pulse" />
                  <span>SAATH AI is reflecting with care...</span>
                </div>
              </div>
            )}

            {apiError && (
              <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs text-red-800 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Unable to reach SAATH AI</p>
                  <p className="mt-0.5">{apiError}</p>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-4 border-t border-[#14213D]/8 bg-white flex items-end gap-2.5"
          >
            <textarea
              rows={1}
              className="saath-input resize-none py-3 max-h-32"
              placeholder="Share what you are feeling..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={sending}
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="saath-btn-primary h-[46px] px-4 rounded-xl shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
