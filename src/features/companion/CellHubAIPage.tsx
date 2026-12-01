import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SparklesIcon,
  PaperAirplaneIcon,
  BookOpenIcon,
  ArrowPathIcon,
  TrashIcon,
  HeartIcon,
  UserGroupIcon,
  HandRaisedIcon,
  ClipboardDocumentIcon,
  CheckIcon,
  BookmarkIcon,
  CheckCircleIcon,
  ClockIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  ChatBubbleLeftEllipsisIcon,
} from '@heroicons/react/24/outline';
import {
  HeartIcon as HeartSolid,
  BookmarkIcon as BookmarkSolid,
} from '@heroicons/react/24/solid';
import { useStore } from '../../store/useStore';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { api } from '../../services/apiClient';
import { AiChatMessage } from '../../types';

interface StarterPrompt {
  text: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STARTER_PROMPTS: StarterPrompt[] = [
  {
    text: 'How do I overcome anxiety and cultivate peace with Scripture?',
    icon: HeartIcon,
  },
  {
    text: 'Give me a 3-day devotional outline on Romans 8',
    icon: BookOpenIcon,
  },
  {
    text: 'What are good discussion questions for our youth cell study?',
    icon: UserGroupIcon,
  },
  {
    text: 'Pray for boldness and unity in our Christian youth fellowship',
    icon: HandRaisedIcon,
  },
  {
    text: 'Explain John 3:16 in historical and theological context',
    icon: SparklesIcon,
  },
];

const SCRIPTURE_REGEX = /\b((?:[1-3]\s+)?(?:Genesis|Gen|Exodus|Exod|Leviticus|Lev|Numbers|Num|Deuteronomy|Deut|Joshua|Josh|Judges|Judg|Ruth|1\s+Samuel|2\s+Samuel|1\s+Kings|2\s+Kings|1\s+Chronicles|2\s+Chronicles|Samuel|Sam|Kings|Kgs|Chronicles|Chron|Ezra|Nehemiah|Neh|Esther|Esth|Job|Psalms?|Ps|Proverbs|Prov|Ecclesiastes|Eccles|Song\s+of\s+Solomon|Isaiah|Isa|Jeremiah|Jer|Lamentations|Lam|Ezekiel|Ezek|Daniel|Dan|Hosea|Hos|Joel|Amos|Obadiah|Jonah|Micah|Mic|Nahum|Habakkuk|Hab|Zephaniah|Haggai|Zechariah|Zech|Malachi|Mal|Matthew|Matt|Mark|Luke|John|Acts|Romans|Rom|1\s+Corinthians|2\s+Corinthians|Corinthians|Cor|Galatians|Gal|Ephesians|Eph|Philippians|Phil|Colossians|Col|1\s+Thessalonians|2\s+Thessalonians|Thessalonians|Thess|1\s+Timothy|2\s+Timothy|Timothy|Tim|Titus|Philemon|Hebrews|Heb|James|Jas|1\s+Peter|2\s+Peter|Peter|Pet|1\s+John|2\s+John|3\s+John|Jude|Revelation|Rev)\.?\s+\d+(?::\d+(?:[-–—]\d+)?)?)\b/gi;

function linkifyVerses(text: string): string {
  return text.replace(SCRIPTURE_REGEX, (match, p1, offset, fullStr) => {
    // Avoid double linking if already surrounded by markdown link syntax
    const before = fullStr.slice(Math.max(0, offset - 4), offset);
    const after = fullStr.slice(offset + match.length, offset + match.length + 4);
    if (before.includes('[') || after.includes('](') || before.includes('(') || after.includes(')')) {
      return match;
    }
    const cleanRef = match.trim().replace(/\.$/, '');
    return `[${cleanRef}](/bible?ref=${encodeURIComponent(cleanRef)}&from=ai)`;
  });
}

/**
 * Custom Markdown Renderer using ReactMarkdown + remarkGfm
 * Balanced typography: gentle bolding, clean light blue accents (#1d9bf0), elegant cards.
 */
const FormattedMarkdownContent: React.FC<{ content: string }> = ({ content }) => {
  // Sanitize any model identifier strings to always say "CellHub AI"
  const sanitized = content
    .replace(/openai\/gpt-oss-120b/gi, 'CellHub AI')
    .replace(/gpt-oss-120b/gi, 'CellHub AI');

  const linkified = linkifyVerses(sanitized);

  return (
    <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-sans space-y-2">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Interactive Bible Links
          a: ({ node, href, children, ...props }) => {
            const isBibleLink = href && href.startsWith('/bible');
            if (isBibleLink) {
              return (
                <Link
                  to={href}
                  className="inline-flex items-center gap-1 px-2 py-0.5 mx-0.5 rounded-full font-semibold text-[#1d9bf0] bg-sky-50 dark:bg-sky-950/70 hover:bg-sky-100 dark:hover:bg-sky-900 border border-sky-200/90 dark:border-sky-800/60 transition-all text-xs cursor-pointer group shadow-2xs no-underline"
                  title={`Open ${children} in the Bible Reader`}
                >
                  <BookOpenIcon className="w-3.5 h-3.5 text-[#1d9bf0] shrink-0 group-hover:scale-115 transition-transform" />
                  <span>{children}</span>
                </Link>
              );
            }
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1d9bf0] hover:underline"
                {...props}
              >
                {children}
              </a>
            );
          },

          // Table Elements
          table: ({ node, ...props }) => (
            <div className="overflow-x-auto my-3 rounded-xl border border-sky-100 dark:border-slate-800 shadow-2xs bg-white dark:bg-slate-900">
              <table
                className="min-w-full divide-y divide-sky-100 dark:divide-slate-800 text-xs sm:text-sm text-left"
                {...props}
              />
            </div>
          ),
          thead: ({ node, ...props }) => (
            <thead
              className="bg-sky-50/80 dark:bg-slate-800/80 font-semibold text-slate-800 dark:text-white"
              {...props}
            />
          ),
          th: ({ node, ...props }) => (
            <th
              className="px-3.5 py-2.5 font-semibold text-slate-700 dark:text-slate-200 border-r last:border-r-0 border-sky-100 dark:border-slate-800 whitespace-nowrap text-xs"
              {...props}
            />
          ),
          tbody: ({ node, ...props }) => (
            <tbody
              className="divide-y divide-sky-50 dark:divide-slate-800/60 bg-transparent"
              {...props}
            />
          ),
          tr: ({ node, ...props }) => (
            <tr
              className="hover:bg-sky-50/40 dark:hover:bg-slate-800/40 transition-colors"
              {...props}
            />
          ),
          td: ({ node, ...props }) => (
            <td
              className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300 border-r last:border-r-0 border-sky-50 dark:border-slate-800/60 leading-relaxed align-top text-xs"
              {...props}
            />
          ),

          // Scripture Callout / Blockquote
          blockquote: ({ node, ...props }) => (
            <div className="my-2.5 flex items-start gap-2.5 p-3 sm:p-3.5 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-800/50 text-slate-700 dark:text-slate-200 text-xs sm:text-sm leading-relaxed">
              <BookOpenIcon className="w-4 h-4 text-[#1d9bf0] shrink-0 mt-0.5 not-italic" />
              <div className="flex-1 not-italic font-normal">{props.children}</div>
            </div>
          ),

          // Headers
          h1: ({ node, ...props }) => (
            <h1
              className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-3.5 mb-1.5 flex items-center gap-2"
              {...props}
            />
          ),
          h2: ({ node, ...props }) => (
            <h2
              className="text-sm sm:text-base font-bold text-[#1d9bf0] mt-3 mb-1.5 flex items-center gap-1.5"
              {...props}
            />
          ),
          h3: ({ node, ...props }) => (
            <h3
              className="text-xs sm:text-sm font-semibold text-[#1d9bf0] mt-2.5 mb-1 flex items-center gap-1.5"
              {...props}
            />
          ),
          h4: ({ node, ...props }) => (
            <h4
              className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-2 mb-1"
              {...props}
            />
          ),

          // Lists & Bullets
          ul: ({ node, ...props }) => (
            <ul className="my-2 space-y-1.5 pl-1" {...props} />
          ),
          ol: ({ node, ...props }) => (
            <ol className="my-2 space-y-1.5 pl-4 list-decimal marker:font-semibold marker:text-[#1d9bf0]" {...props} />
          ),
          li: ({ node, ...props }) => (
            <li className="flex items-start gap-2 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              <CheckCircleIcon className="w-4 h-4 text-[#1d9bf0] shrink-0 mt-0.5" />
              <div className="flex-1">{props.children}</div>
            </li>
          ),

          // Bold & Strong
          strong: ({ node, ...props }) => (
            <strong
              className="font-semibold text-slate-900 dark:text-white"
              {...props}
            />
          ),

          // Italic & Emphasis
          em: ({ node, ...props }) => (
            <em className="italic text-slate-700 dark:text-slate-300" {...props} />
          ),

          // Code
          code: ({ node, ...props }) => (
            <code
              className="px-1.5 py-0.5 rounded-md bg-sky-50 dark:bg-slate-800 border border-sky-100 dark:border-slate-700 font-mono text-[11px] text-slate-800 dark:text-slate-200"
              {...props}
            />
          ),

          // Horizontal Divider
          hr: () => (
            <hr className="my-3 border-sky-100 dark:border-slate-800" />
          ),

          // Paragraph
          p: ({ node, ...props }) => (
            <p className="leading-relaxed my-1" {...props} />
          ),
        }}
      >
        {linkified}
      </ReactMarkdown>
    </div>
  );
};

export const CellHubAIPage: React.FC = () => {
  const {
    currentUser,
    aiChatSessions,
    activeAiSessionId,
    createAiSession,
    setActiveAiSessionId,
    addMessageToAiSession,
    deleteAiSession,
    clearAiSessionMessages,
    toggleLikeAiMessage,
    toggleSaveAiMessage,
  } = useStore();

  const [inputText, setInputText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [searchHistoryQuery, setSearchHistoryQuery] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get active session and its messages
  const currentSession =
    aiChatSessions?.find((s) => s.id === activeAiSessionId) || aiChatSessions?.[0];
  const messages = currentSession?.messages || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isThinking || !currentSession) return;

    setError(null);
    setInputText('');

    const userMessage: AiChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    // Save user message to persistent session
    addMessageToAiSession(currentSession.id, userMessage);
    setIsThinking(true);

    try {
      const history = [...messages, userMessage].slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await api.post<{ reply: string; model?: string }>('/ai/chat', {
        message: text,
        history,
      });

      const assistantMessage: AiChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: res?.reply || 'Grace and peace to you in Christ Jesus.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        model: 'CellHub AI',
      };

      // Save assistant message to persistent session
      addMessageToAiSession(currentSession.id, assistantMessage);
    } catch (err: any) {
      console.error('Failed to communicate with CellHub AI:', err);
      setError(err?.message || 'Could not connect to AI service. Please try again.');
    } finally {
      setIsThinking(false);
    }
  };

  const handleNewChat = () => {
    const newSessionId = createAiSession();
    setActiveAiSessionId(newSessionId);
    setShowHistory(false);
    setError(null);
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredSessions = (aiChatSessions || []).filter((s) =>
    s.title.toLowerCase().includes(searchHistoryQuery.toLowerCase().trim())
  );

  return (
    <div className="relative flex flex-col h-[calc(100vh-64px)] sm:h-[calc(100vh-20px)] max-w-4xl mx-auto overflow-hidden">
      {/* Header Bar */}
      <div className="px-4 py-3 sm:py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white/90 dark:bg-black/90 backdrop-blur-md sticky top-0 z-10 gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-[#1d9bf0] flex items-center justify-center text-white shadow-xs shrink-0">
            <SparklesIcon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                {currentSession?.title || 'CellHub AI Companion'}
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-sky-50 dark:bg-sky-950/50 text-[#1d9bf0] border border-sky-200 dark:border-sky-800/60 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1d9bf0] animate-pulse" />
                CellHub AI
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              Christ-Centered Scripture & Fellowship Intelligence
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Previous Chats History Trigger */}
          <button
            onClick={() => setShowHistory(!showHistory)}
            title="View Previous Chats"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
              showHistory
                ? 'bg-sky-50 border-sky-300 text-[#1d9bf0] dark:bg-sky-950/60 dark:border-sky-800'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            <ClockIcon className="w-4 h-4 text-[#1d9bf0]" />
            <span className="hidden sm:inline">History</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#1d9bf0]/15 text-[#1d9bf0]">
              {aiChatSessions?.length || 1}
            </span>
          </button>

          {/* New Chat Button */}
          <button
            onClick={handleNewChat}
            title="Start New Chat"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-[#1d9bf0] hover:bg-[#1a8cd8] text-white transition shadow-2xs cursor-pointer"
          >
            <PlusIcon className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden sm:inline">New Chat</span>
          </button>

          {/* Clear Current Chat Messages */}
          <button
            onClick={() => currentSession && clearAiSessionMessages(currentSession.id)}
            title="Clear Current Conversation"
            className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Container: Chat Feed + Slide-Over History Panel */}
      <div className="relative flex-1 flex overflow-hidden">
        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              {msg.role === 'assistant' ? (
                <div className="w-8 h-8 rounded-xl bg-[#1d9bf0] text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                  <SparklesIcon className="w-4 h-4" />
                </div>
              ) : (
                <Avatar
                  src={currentUser?.avatar}
                  name={currentUser?.name || 'You'}
                  size="sm"
                />
              )}

              <div
                className={`max-w-[88%] sm:max-w-[82%] rounded-2xl p-4 sm:p-5 shadow-xs ${
                  msg.role === 'user'
                    ? 'bg-[#1d9bf0] text-white rounded-tr-xs font-normal text-xs sm:text-sm whitespace-pre-wrap leading-relaxed shadow-xs'
                    : 'bg-slate-50/90 dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-tl-xs border border-slate-200/80 dark:border-slate-800'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <FormattedMarkdownContent content={msg.content} />
                ) : (
                  msg.content
                )}

                {/* Message Bottom Toolbar for AI responses */}
                {msg.role === 'assistant' ? (
                  <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-slate-200/50 dark:border-slate-800 text-[11px] text-slate-400 dark:text-slate-500">
                    <div className="flex items-center gap-1">
                      <span className="font-semibold text-[#1d9bf0]">CellHub AI</span>
                      <span>•</span>
                      <span>{msg.time}</span>
                    </div>

                    {/* Heroicon Action Buttons */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleCopyMessage(msg.id, msg.content)}
                        title="Copy response"
                        className="p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <CheckIcon className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <ClipboardDocumentIcon className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() =>
                          currentSession && toggleLikeAiMessage(currentSession.id, msg.id)
                        }
                        title="Like response"
                        className="p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 transition cursor-pointer"
                      >
                        {msg.isLiked ? (
                          <HeartSolid className="w-3.5 h-3.5 text-rose-500" />
                        ) : (
                          <HeartIcon className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() =>
                          currentSession && toggleSaveAiMessage(currentSession.id, msg.id)
                        }
                        title="Save note"
                        className="p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 text-slate-400 hover:text-[#1d9bf0] dark:hover:text-[#1d9bf0] transition cursor-pointer"
                      >
                        {msg.isSaved ? (
                          <BookmarkSolid className="w-3.5 h-3.5 text-[#1d9bf0]" />
                        ) : (
                          <BookmarkIcon className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-end mt-1 text-[10px] text-sky-100">
                    <span>{msg.time}</span>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Thinking Indicator */}
          {isThinking && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#1d9bf0] text-white flex items-center justify-center shrink-0 shadow-xs animate-pulse">
                <SparklesIcon className="w-4 h-4" />
              </div>
              <div className="rounded-2xl rounded-tl-xs p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#1d9bf0] animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-[#1d9bf0] animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-[#1d9bf0] animate-bounce [animation-delay:0.4s]" />
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Reflecting with Scripture (CellHub AI)...
                </span>
              </div>
            </div>
          )}

          {/* Error notification */}
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-600 dark:text-rose-300 flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={() => handleSendMessage()}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-200 font-bold hover:bg-rose-200 cursor-pointer"
              >
                <ArrowPathIcon className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Slide-Over History Panel */}
        <AnimatePresence>
          {showHistory && (
            <>
              {/* Mobile Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowHistory(false)}
                className="absolute inset-0 bg-black/30 dark:bg-black/60 backdrop-blur-2xs z-20 sm:hidden"
              />

              {/* History Drawer */}
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                className="absolute right-0 top-0 bottom-0 w-80 sm:w-88 z-30 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-xl flex flex-col"
              >
                {/* History Drawer Header */}
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ClockIcon className="w-5 h-5 text-[#1d9bf0]" />
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      Previous Chats
                    </h3>
                  </div>
                  <button
                    onClick={() => setShowHistory(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition"
                  >
                    <XMarkIcon className="w-5 h-5" />
                  </button>
                </div>

                {/* New Chat Action Inside Drawer */}
                <div className="p-3 border-b border-slate-100 dark:border-slate-800/80">
                  <button
                    onClick={handleNewChat}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-[#1d9bf0] font-bold text-xs border border-sky-200 dark:border-sky-800 transition cursor-pointer"
                  >
                    <PlusIcon className="w-4 h-4 stroke-[2.5]" />
                    <span>Start New Conversation</span>
                  </button>

                  {/* Search Previous Chats */}
                  <div className="relative mt-2.5">
                    <MagnifyingGlassIcon className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={searchHistoryQuery}
                      onChange={(e) => setSearchHistoryQuery(e.target.value)}
                      placeholder="Search previous chats..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-[#1d9bf0] focus:bg-white dark:focus:bg-slate-900 outline-none text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
                    />
                  </div>
                </div>

                {/* Sessions List */}
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                  {filteredSessions.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-400 px-4">
                      No matching conversations found.
                    </div>
                  ) : (
                    filteredSessions.map((session) => {
                      const isActive = session.id === activeAiSessionId;
                      const userMsgCount = session.messages.filter((m) => m.role === 'user').length;
                      const lastMessage = session.messages[session.messages.length - 1];

                      return (
                        <div
                          key={session.id}
                          onClick={() => {
                            setActiveAiSessionId(session.id);
                            setShowHistory(false);
                          }}
                          className={`group relative flex items-start justify-between p-3 rounded-xl transition cursor-pointer ${
                            isActive
                              ? 'bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800/80 shadow-2xs'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 border border-transparent'
                          }`}
                        >
                          <div className="flex items-start gap-2.5 min-w-0 flex-1 pr-2">
                            <ChatBubbleLeftEllipsisIcon
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                isActive ? 'text-[#1d9bf0]' : 'text-slate-400 group-hover:text-slate-600'
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <h4
                                className={`text-xs font-semibold truncate ${
                                  isActive
                                    ? 'text-[#1d9bf0]'
                                    : 'text-slate-800 dark:text-slate-200'
                                }`}
                              >
                                {session.title}
                              </h4>
                              <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                                {lastMessage ? lastMessage.content.slice(0, 50) : 'No messages'}
                              </p>
                              <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400">
                                <span>{new Date(session.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                                <span>•</span>
                                <span>{userMsgCount} {userMsgCount === 1 ? 'question' : 'questions'}</span>
                              </div>
                            </div>
                          </div>

                          {/* Delete Session Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteAiSession(session.id);
                            }}
                            title="Delete this chat"
                            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
                          >
                            <TrashIcon className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* History Drawer Footer */}
                <div className="p-3 border-t border-slate-100 dark:border-slate-800 text-center">
                  <span className="text-[11px] text-slate-400 font-medium">
                    All conversations are saved to your account
                  </span>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Starter Prompts with Heroicons */}
      <div className="px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar border-t border-slate-100 dark:border-slate-900 bg-white/50 dark:bg-black/50">
        <SparklesIcon className="w-4 h-4 text-[#1d9bf0] shrink-0" />
        {STARTER_PROMPTS.map((prompt) => {
          const IconComponent = prompt.icon;
          return (
            <button
              key={prompt.text}
              onClick={() => handleSendMessage(prompt.text)}
              disabled={isThinking}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-sky-50 hover:text-[#1d9bf0] dark:hover:bg-slate-700 hover:border-sky-200 border border-transparent shrink-0 cursor-pointer transition disabled:opacity-50"
            >
              <IconComponent className="w-3.5 h-3.5 text-[#1d9bf0] shrink-0" />
              <span>{prompt.text}</span>
            </button>
          );
        })}
      </div>

      {/* Input Box with Heroicons */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 sm:p-4 bg-white dark:bg-black border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask for Scripture guidance, youth discussion questions, or a prayer..."
          disabled={isThinking}
          className="flex-1 px-4 py-3 rounded-full text-xs sm:text-sm bg-slate-100 dark:bg-slate-800/80 border border-transparent focus:border-[#1d9bf0] focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition disabled:opacity-50"
        />
        <Button
          type="submit"
          disabled={!inputText.trim() || isThinking}
          className="px-5 py-3 rounded-full bg-[#1d9bf0] hover:bg-[#1a8cd8] text-white shadow-xs transition disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
        >
          <PaperAirplaneIcon className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
};
