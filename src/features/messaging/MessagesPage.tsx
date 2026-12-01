import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeftIcon,
  ChatBubbleLeftRightIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  PlusIcon,
  PhoneIcon,
  VideoCameraIcon,
  InformationCircleIcon,
  ArrowUpIcon,
  ClipboardDocumentIcon,
  ArrowUturnLeftIcon,
  HeartIcon,
  HandRaisedIcon,
  BookOpenIcon,
  SparklesIcon,
  XMarkIcon,
  CheckIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  MicrophoneIcon,
  UserGroupIcon,
  PhoneXMarkIcon,
  CameraIcon,
  BellSlashIcon,
  BellIcon
} from '@heroicons/react/24/outline';
import { useStore } from '../../store/useStore';
import { Avatar } from '../../components/ui/Avatar';
import { Modal } from '../../components/ui/Modal';
import { triggerPrayerBurst } from '../../lib/animeAnimations';

// Curated Christian Emojis and Symbols
interface ChristianEmoji {
  symbol: string;
  name: string;
  category: 'symbols' | 'scripture' | 'fellowship';
  meaning: string;
}

const CHRISTIAN_EMOJIS: ChristianEmoji[] = [
  { symbol: '✝️', name: 'Cross', category: 'symbols', meaning: 'Grace & Salvation' },
  { symbol: '🙏', name: 'Praying Hands', category: 'symbols', meaning: 'Intercession & Faith' },
  { symbol: '🕊️', name: 'Dove', category: 'symbols', meaning: 'Holy Spirit & Peace' },
  { symbol: '📖', name: 'Bible', category: 'symbols', meaning: 'The Living Word' },
  { symbol: '⛪', name: 'Church', category: 'symbols', meaning: 'Body of Christ' },
  { symbol: '🙌', name: 'Praise', category: 'symbols', meaning: 'Worship & Joy' },
  { symbol: '🍞', name: 'Bread', category: 'symbols', meaning: 'Body of Christ' },
  { symbol: '🍷', name: 'Cup', category: 'symbols', meaning: 'New Covenant' },
  { symbol: '🕯️', name: 'Light', category: 'symbols', meaning: 'Light of the World' },
  { symbol: '👑', name: 'Crown', category: 'symbols', meaning: 'King of Kings' },
  { symbol: '🐑', name: 'Lamb', category: 'symbols', meaning: 'Lamb of God' },
  { symbol: '🐟', name: 'Ichthys', category: 'symbols', meaning: 'Fisher of Men' },
  { symbol: '❤️', name: 'Agape Love', category: 'symbols', meaning: 'God is Love' },
  { symbol: '🌟', name: 'Star', category: 'symbols', meaning: 'Star of Bethlehem' },
  { symbol: '🌿', name: 'Olive Branch', category: 'symbols', meaning: 'Hope & Peace' },
  { symbol: '🛡️', name: 'Shield of Faith', category: 'symbols', meaning: 'Spiritual Armor' }
];

const TAPBACK_REACTIONS = [
  { symbol: '❤️', label: 'Love' },
  { symbol: '🙏', label: 'Pray' },
  { symbol: '✝️', label: 'Cross' },
  { symbol: '🕊️', label: 'Peace' },
  { symbol: '📖', label: 'Truth' },
  { symbol: '🐟', label: 'Ichthys' },
  { symbol: '🙌', label: 'Praise' },
  { symbol: '😂', label: 'Joy' }
];

const QUICK_SCRIPTURES = [
  { ref: 'John 3:16', text: 'For God so loved the world that He gave His one and only Son, that whoever believes in Him shall not perish but have eternal life.' },
  { ref: 'Philippians 4:13', text: 'I can do all things through Christ who gives me strength.' },
  { ref: 'Psalm 23:1', text: 'The Lord is my shepherd; I shall not want.' },
  { ref: 'Romans 8:28', text: 'And we know that in all things God works for the good of those who love Him, who have been called according to His purpose.' },
  { ref: 'Isaiah 40:31', text: 'Those who hope in the Lord will renew their strength. They will soar on wings like eagles; they will run and not grow weary.' },
  { ref: 'Proverbs 3:5-6', text: 'Trust in the Lord with all your heart and lean not on your own understanding; in all your ways acknowledge Him, and He will make your paths straight.' }
];

const FELLOWSHIP_PROMPTS = [
  'Standing with you in prayer today! 🙏',
  'God is faithful and fighting your battles! ✝️',
  'Grace and peace to you and your household! 🕊️',
  'See you at cell fellowship tomorrow evening! ⛪',
  'Amen and Amen! 🙌'
];

export const MessagesPage: React.FC = () => {
  const navigate = useNavigate();
  const { chats, activeChatId, setActiveChatId, sendMessage, addMessageReaction, currentUser, isLoggedIn } = useStore();
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [showEmojiTray, setShowEmojiTray] = useState(false);
  const [activeReactionMsgId, setActiveReactionMsgId] = useState<string | null>(null);
  const [activeContextMenuMsgId, setActiveContextMenuMsgId] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Functional Modals State
  const [showAudioCallModal, setShowAudioCallModal] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);

  const [showVideoCallModal, setShowVideoCallModal] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);

  const [showInfoModal, setShowInfoModal] = useState(false);
  const [isNotificationsMuted, setIsNotificationsMuted] = useState(false);

  const [showComposeModal, setShowComposeModal] = useState(false);
  const [composeSearch, setComposeSearch] = useState('');

  const [showScripturePickerModal, setShowScripturePickerModal] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const activeChat = chats.find((c) => c.id === activeChatId) || chats[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages.length]);

  // Audio Call Timer
  useEffect(() => {
    let timer: any;
    if (showAudioCallModal || showVideoCallModal) {
      timer = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(timer);
  }, [showAudioCallModal, showVideoCallModal]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2400);
  };

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !activeChat) return;
    sendMessage(activeChat.id, inputText.trim());
    setInputText('');
    setShowEmojiTray(false);
  };

  const handleSelectEmoji = (symbol: string) => {
    setInputText((prev) => prev + symbol);
    inputRef.current?.focus();
  };

  const handleSelectQuickText = (text: string) => {
    setInputText(text);
    inputRef.current?.focus();
  };

  const handleApplyReaction = (msgId: string, reactionSymbol: string, eventEl?: HTMLElement | null) => {
    if (!activeChat) return;
    addMessageReaction(activeChat.id, msgId, reactionSymbol);
    setActiveReactionMsgId(null);
    if (eventEl) triggerPrayerBurst(eventEl);
  };

  const handleCopyMessage = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(msgId);
    showToast('Message copied to clipboard');
    setTimeout(() => setCopiedMsgId(null), 1800);
    setActiveContextMenuMsgId(null);
  };

  // Functional "Pray for this" Action
  const handlePrayForThis = (msg: any) => {
    if (!activeChat) return;
    const targetEl = document.getElementById(`chat-msg-${msg.id}`);
    handleApplyReaction(msg.id, '🙏', targetEl);
    sendMessage(
      activeChat.id,
      `I am lifting you up in prayer right now! "The Lord bless you and keep you; the Lord make His face shine on you." 🙏`
    );
    showToast('Prayer sent to fellowship chat!');
  };

  // Functional "Share Verse" Action
  const handleSendScripture = (verse: { ref: string; text: string }) => {
    if (!activeChat) return;
    sendMessage(activeChat.id, `📖 "${verse.text}"\n— ${verse.ref}`);
    setShowScripturePickerModal(false);
    showToast(`Shared ${verse.ref}`);
  };

  const filteredChats = chats.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 text-[#101B36] dark:text-white">
          <ChatBubbleLeftRightIcon className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Sign in to Message Believers</h2>
        <p className="text-sm text-slate-500 max-w-sm mt-1.5 mb-6">
          Connect with cell group members, share scripture encouragement, and pray with partners.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="px-6 py-2.5 rounded-full bg-[#101B36] hover:bg-[#1A2B56] text-white font-bold text-sm shadow-md transition cursor-pointer"
        >
          Log in or Register
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-60px)] sm:h-screen w-full bg-[#F2F2F7] dark:bg-black overflow-hidden select-none relative">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#101B36] text-white px-5 py-2.5 rounded-full shadow-2xl text-xs font-bold flex items-center gap-2 border border-slate-700"
          >
            <CheckIcon className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Column 1: Conversations List */}
      <div
        className={`${
          mobileShowThread ? 'hidden sm:flex' : 'flex'
        } w-full sm:w-[320px] md:w-[340px] shrink-0 border-r border-[#D1D1D6] dark:border-slate-800 flex-col bg-white dark:bg-[#1C1C1E] z-10`}
      >
        {/* Header with Title and Compose */}
        <div className="p-3.5 pb-2.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80">
          <h2 className="font-extrabold text-2xl tracking-tight text-slate-900 dark:text-white">
            Messages
          </h2>
          {/* Functional Compose Button */}
          <button
            onClick={() => setShowComposeModal(true)}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-[#007AFF] transition cursor-pointer"
            title="New Fellowship Message"
          >
            <PencilSquareIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="px-3 py-2">
          <div className="relative flex items-center">
            <MagnifyingGlassIcon className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-full bg-[#E3E3E8] dark:bg-[#2C2C2E] text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#007AFF]/20 transition"
            />
          </div>
        </div>

        {/* Chats List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 no-scrollbar">
          {filteredChats.map((chat) => {
            const isActive = activeChat?.id === chat.id;
            const initials = chat.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();

            return (
              <button
                key={chat.id}
                onClick={() => {
                  setActiveChatId(chat.id);
                  setMobileShowThread(true);
                  setActiveReactionMsgId(null);
                  setActiveContextMenuMsgId(null);
                }}
                className={`w-full text-left px-3.5 py-3 flex items-center gap-3 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#007AFF] text-white'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-900 dark:text-slate-100'
                }`}
              >
                {/* Contact Avatar Circle */}
                <div className="relative shrink-0">
                  {chat.avatar ? (
                    <img
                      src={chat.avatar}
                      alt={chat.name}
                      className="w-11 h-11 rounded-full object-cover shadow-2xs"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-[#9E9EAE] flex items-center justify-center text-white font-bold text-sm shadow-2xs">
                      {initials}
                    </div>
                  )}
                  {chat.online && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#1C1C1E]" />
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span
                      className={`font-bold text-sm truncate ${
                        isActive ? 'text-white' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {chat.name}
                    </span>
                    <span
                      className={`text-[11px] shrink-0 font-medium ${
                        isActive ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {chat.time}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <p
                      className={`text-xs truncate leading-snug ${
                        isActive ? 'text-blue-50' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {chat.lastMessage}
                    </p>
                    {chat.unread > 0 && !isActive && (
                      <span className="shrink-0 w-4 h-4 rounded-full bg-[#007AFF] text-white text-[10px] font-bold flex items-center justify-center">
                        {chat.unread}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}

          {filteredChats.length === 0 && (
            <div className="p-8 text-center text-slate-400">
              <p className="text-xs">No conversations yet.</p>
              <button
                onClick={() => setShowComposeModal(true)}
                className="mt-2 text-xs text-[#007AFF] font-bold hover:underline cursor-pointer"
              >
                Compose a message
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Column 2: Active Fellowship Chat Thread */}
      <div
        className={`${
          !mobileShowThread ? 'hidden sm:flex' : 'flex'
        } flex-1 flex-col h-full bg-[#F5F5F7] dark:bg-black relative overflow-hidden`}
      >
        {activeChat ? (
          <>
            {/* Header with Functional Voice, Video & Info Buttons (NO 'iMessage' text) */}
            <div className="px-4 py-2.5 border-b border-[#D1D1D6] dark:border-slate-800 bg-white/90 dark:bg-[#1C1C1E]/90 backdrop-blur-md flex items-center justify-between z-20 shrink-0">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setMobileShowThread(false)}
                  className="sm:hidden p-1.5 -ml-1 text-[#007AFF] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition cursor-pointer"
                  aria-label="Back"
                >
                  <ArrowLeftIcon className="w-5 h-5" />
                </button>

                {/* Contact Avatar Circle */}
                <div className="w-9 h-9 rounded-full overflow-hidden bg-[#9E9EAE] flex items-center justify-center text-white font-bold text-xs shadow-2xs shrink-0">
                  {activeChat.avatar ? (
                    <img src={activeChat.avatar} alt={activeChat.name} className="w-full h-full object-cover" />
                  ) : (
                    activeChat.name.slice(0, 2).toUpperCase()
                  )}
                </div>

                {/* Name & Fellowship Subtitle (iMessage text removed) */}
                <div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white leading-tight">
                    {activeChat.name}
                  </div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-1 font-medium">
                    <span className="text-emerald-500 font-semibold">CellHub Fellowship</span>
                    <span className="text-[8px] opacity-60">•</span>
                    <span>Active now</span>
                  </div>
                </div>
              </div>

              {/* Functional Action Icons: Voice Call, Video Call & Info Modal */}
              <div className="flex items-center gap-2 text-[#007AFF]">
                {/* 1. Functional Audio Call */}
                <button
                  onClick={() => setShowAudioCallModal(true)}
                  className="p-1.5 rounded-full hover:bg-blue-50 dark:hover:bg-slate-800 transition cursor-pointer"
                  title="Fellowship Audio Call"
                >
                  <PhoneIcon className="w-4 h-4" />
                </button>

                {/* 2. Functional Video Call */}
                <button
                  onClick={() => setShowVideoCallModal(true)}
                  className="p-1.5 rounded-full hover:bg-blue-50 dark:hover:bg-slate-800 transition cursor-pointer"
                  title="Fellowship Video Call"
                >
                  <VideoCameraIcon className="w-4 h-4" />
                </button>

                {/* 3. Functional Info Drawer */}
                <button
                  onClick={() => setShowInfoModal(true)}
                  className="p-1.5 rounded-full hover:bg-blue-50 dark:hover:bg-slate-800 transition cursor-pointer"
                  title="Fellowship Details & Info"
                >
                  <InformationCircleIcon className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div
              className="flex-1 overflow-y-auto px-4 py-5 space-y-3.5 relative"
              onClick={() => {
                setActiveReactionMsgId(null);
                setActiveContextMenuMsgId(null);
              }}
            >
              {/* Date stamp header */}
              <div className="flex justify-center my-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  TODAY 2:11 PM
                </span>
              </div>

              {activeChat.messages.map((msg) => {
                const isMe = msg.from === 'me';
                const hasReaction = Boolean(msg.reaction);
                const isReactionOpen = activeReactionMsgId === msg.id;
                const isContextMenuOpen = activeContextMenuMsgId === msg.id;

                return (
                  <div
                    key={msg.id}
                    id={`chat-msg-${msg.id}`}
                    className={`flex flex-col relative group ${
                      isMe ? 'items-end' : 'items-start'
                    }`}
                  >
                    {/* Floating Tapback Reaction Bar */}
                    <AnimatePresence>
                      {isReactionOpen && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.85, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.85, y: 10 }}
                          transition={{ duration: 0.15, ease: 'easeOut' }}
                          className={`absolute -top-12 z-40 bg-white/95 dark:bg-[#2C2C2E]/95 backdrop-blur-2xl shadow-[0_10px_30px_rgba(0,0,0,0.18)] rounded-full px-2.5 py-1 flex items-center gap-1.5 border border-slate-200/60 dark:border-white/10 ${
                            isMe ? 'right-0' : 'left-0'
                          }`}
                        >
                          {TAPBACK_REACTIONS.map((tap) => (
                            <button
                              key={tap.symbol}
                              onClick={(e) => {
                                e.stopPropagation();
                                const el = document.getElementById(`chat-msg-${msg.id}`);
                                handleApplyReaction(msg.id, tap.symbol, el);
                              }}
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-base hover:scale-130 active:scale-95 transition cursor-pointer ${
                                msg.reaction === tap.symbol
                                  ? 'bg-[#007AFF]/20 ring-1 ring-[#007AFF]'
                                  : 'hover:bg-slate-100 dark:hover:bg-white/10'
                              }`}
                              title={tap.label}
                            >
                              {tap.symbol}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Sender name on incoming message */}
                    {!isMe && (
                      <span className="text-[11px] font-semibold text-slate-400 mb-1 ml-11">
                        {activeChat.name}
                      </span>
                    )}

                    <div className="flex items-end gap-2 max-w-[80%] sm:max-w-[70%]">
                      {/* Initials circle on incoming messages */}
                      {!isMe && (
                        <div className="w-7 h-7 rounded-full bg-[#9E9EAE] flex items-center justify-center text-white font-bold text-[10px] shrink-0 mb-0.5">
                          {activeChat.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}

                      {/* Speech Bubble */}
                      <div className="relative">
                        <div
                          onContextMenu={(e) => {
                            e.preventDefault();
                            setActiveContextMenuMsgId(isContextMenuOpen ? null : msg.id);
                          }}
                          onClick={() => {
                            setActiveReactionMsgId(isReactionOpen ? null : msg.id);
                          }}
                          className={`px-4 py-2.5 text-[15px] leading-snug cursor-pointer transition select-text whitespace-pre-wrap ${
                            isMe
                              ? 'bg-[#007AFF] text-white rounded-[20px] rounded-br-[4px] shadow-2xs font-normal'
                              : 'bg-[#E9E9EB] text-slate-900 dark:bg-[#262629] dark:text-white rounded-[20px] rounded-tl-[4px] shadow-2xs'
                          }`}
                        >
                          {msg.text}
                        </div>

                        {/* Anchored Reaction Badge Bubble */}
                        {hasReaction && (
                          <motion.button
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveReactionMsgId(isReactionOpen ? null : msg.id);
                            }}
                            className={`absolute -top-3 ${
                              isMe ? '-left-2' : '-right-2'
                            } w-6 h-6 rounded-full bg-white dark:bg-[#2C2C2E] border border-slate-200 dark:border-white/10 shadow-md flex items-center justify-center text-xs hover:scale-115 transition cursor-pointer z-20`}
                          >
                            <span>{msg.reaction}</span>
                          </motion.button>
                        )}
                      </div>
                    </div>

                    {/* Quick Suggestion Pills below incoming message (Fully Functional) */}
                    {!isMe && (
                      <div className="flex items-center gap-1.5 mt-1.5 ml-9 flex-wrap">
                        {/* 1. Functional Pray for this Action */}
                        <button
                          onClick={() => handlePrayForThis(msg)}
                          className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#E5E5EA] dark:bg-[#2C2C2E] text-slate-700 dark:text-slate-300 hover:bg-[#DCDCE0] dark:hover:bg-[#3A3A3C] transition cursor-pointer flex items-center gap-1 active:scale-95"
                          title="Offer Prayer for this message"
                        >
                          <HandRaisedIcon className="w-3 h-3 text-emerald-500" />
                          <span>Pray for this</span>
                        </button>

                        {/* 2. Functional Share Verse Action */}
                        <button
                          onClick={() => setShowScripturePickerModal(true)}
                          className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#E5E5EA] dark:bg-[#2C2C2E] text-slate-700 dark:text-slate-300 hover:bg-[#DCDCE0] dark:hover:bg-[#3A3A3C] transition cursor-pointer flex items-center gap-1 active:scale-95"
                          title="Quote Scripture into conversation"
                        >
                          <BookOpenIcon className="w-3 h-3 text-[#007AFF]" />
                          <span>Share Verse</span>
                        </button>
                      </div>
                    )}

                    {/* Outgoing Delivered receipt */}
                    {isMe && (
                      <span className="text-[10px] text-slate-400 mt-0.5 mr-1 font-medium">
                        Delivered
                      </span>
                    )}

                    {/* Context Menu: Reply, Add Sticker, Copy */}
                    <AnimatePresence>
                      {isContextMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9, y: 5 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9, y: 5 }}
                          transition={{ duration: 0.12 }}
                          className={`absolute ${
                            isMe ? 'right-0 top-11' : 'left-9 top-11'
                          } z-50 bg-white/95 dark:bg-[#2C2C2E]/95 backdrop-blur-2xl rounded-2xl border border-slate-200 dark:border-white/10 shadow-2xl p-1.5 w-44 space-y-0.5 text-xs select-none`}
                        >
                          <button
                            onClick={() => {
                              setInputText(`Replying to "${msg.text.slice(0, 20)}...": `);
                              setActiveContextMenuMsgId(null);
                              inputRef.current?.focus();
                            }}
                            className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-white transition cursor-pointer font-medium"
                          >
                            <span>Reply</span>
                            <ArrowUturnLeftIcon className="w-3.5 h-3.5 text-slate-400" />
                          </button>

                          <button
                            onClick={() => {
                              setShowEmojiTray(true);
                              setActiveContextMenuMsgId(null);
                            }}
                            className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-white transition cursor-pointer font-medium"
                          >
                            <span>Christian Sticker</span>
                            <SparklesIcon className="w-3.5 h-3.5 text-amber-500" />
                          </button>

                          <button
                            onClick={() => handleCopyMessage(msg.id, msg.text)}
                            className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-white transition cursor-pointer font-medium"
                          >
                            <span>{copiedMsgId === msg.id ? 'Copied!' : 'Copy'}</span>
                            <ClipboardDocumentIcon className="w-3.5 h-3.5 text-slate-400" />
                          </button>

                          <button
                            onClick={() => {
                              handlePrayForThis(msg);
                              setActiveContextMenuMsgId(null);
                            }}
                            className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-emerald-600 dark:text-emerald-400 transition cursor-pointer font-medium"
                          >
                            <span>Pray for Message</span>
                            <HandRaisedIcon className="w-3.5 h-3.5" />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Christian Emojis, Symbols & Scripture Tray Drawer */}
            <AnimatePresence>
              {showEmojiTray && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white dark:bg-[#1C1C1E] border-t border-[#D1D1D6] dark:border-slate-800 px-4 py-3 select-none overflow-hidden z-20 shrink-0 shadow-lg"
                >
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-white">
                      <SparklesIcon className="w-4 h-4 text-[#007AFF]" />
                      <span>Christian Fellowship Emojis & Symbols</span>
                    </div>
                    <button
                      onClick={() => setShowEmojiTray(false)}
                      className="p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Grid of Christian Emojis */}
                  <div className="grid grid-cols-8 sm:grid-cols-8 gap-2 py-1">
                    {CHRISTIAN_EMOJIS.map((emoji) => (
                      <button
                        key={emoji.name}
                        onClick={() => handleSelectEmoji(emoji.symbol)}
                        className="flex flex-col items-center justify-center p-2 rounded-2xl hover:bg-slate-100 dark:hover:bg-[#2C2C2E] hover:scale-115 active:scale-95 transition cursor-pointer group"
                        title={`${emoji.name}: ${emoji.meaning}`}
                      >
                        <span className="text-2xl leading-none">{emoji.symbol}</span>
                        <span className="text-[9px] font-medium text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 truncate mt-1 max-w-[42px]">
                          {emoji.name}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Quick Scripture & Prayer Inserts */}
                  <div className="pt-2 mt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto no-scrollbar">
                    {FELLOWSHIP_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => handleSelectQuickText(prompt)}
                        className="px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom Input Bar (Clean 'Message...' placeholder, NO 'iMessage') */}
            <div className="p-3 px-4 bg-white/95 dark:bg-[#1C1C1E]/95 border-t border-[#D1D1D6] dark:border-slate-800 flex items-center gap-2.5 z-20 shrink-0">
              {/* Plus (+) Button for Christian Stickers / Emojis */}
              <button
                type="button"
                onClick={() => setShowEmojiTray(!showEmojiTray)}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer shrink-0 ${
                  showEmojiTray
                    ? 'bg-[#007AFF] text-white rotate-45'
                    : 'bg-[#E5E5EA] dark:bg-[#2C2C2E] text-slate-600 dark:text-slate-300 hover:bg-[#DCDCE0] dark:hover:bg-[#3A3A3C]'
                }`}
                title="Christian Emojis & Stickers"
              >
                <PlusIcon className="w-5 h-5 transition-transform" />
              </button>

              {/* Main Pill Input with Waveform / Send Button */}
              <form onSubmit={handleSend} className="flex-1 relative flex items-center">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Message..."
                  className="w-full pl-4 pr-11 py-2 rounded-full text-[15px] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-slate-900 dark:text-white placeholder:text-slate-400 border border-slate-300/80 dark:border-slate-700/80 focus:border-[#007AFF] focus:outline-none transition shadow-2xs"
                />

                {/* Right Action inside Input: Audio waveform or Blue Send Button */}
                {inputText.trim() ? (
                  <button
                    type="submit"
                    className="absolute right-1.5 w-7 h-7 rounded-full bg-[#007AFF] hover:bg-[#0066D6] text-white flex items-center justify-center transition cursor-pointer shadow-xs active:scale-95"
                    title="Send"
                  >
                    <ArrowUpIcon className="w-4 h-4 stroke-[3]" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowEmojiTray(true)}
                    className="absolute right-3 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition cursor-pointer"
                    title="Christian Emojis"
                  >
                    <svg className="w-5 h-5 text-slate-400" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="2" y="9" width="2" height="6" rx="1" />
                      <rect x="6" y="5" width="2" height="14" rx="1" />
                      <rect x="10" y="2" width="2" height="20" rx="1" />
                      <rect x="14" y="6" width="2" height="12" rx="1" />
                      <rect x="18" y="8" width="2" height="8" rx="1" />
                    </svg>
                  </button>
                )}
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
            <InformationCircleIcon className="w-12 h-12 text-slate-300 mb-3" />
            <h3 className="font-bold text-base text-slate-700 dark:text-slate-300">No Chat Selected</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">
              Choose a fellowship member from the left to start messaging.
            </p>
          </div>
        )}
      </div>

      {/* 1. FUNCTIONAL FELLOWSHIP AUDIO CALL MODAL */}
      <AnimatePresence>
        {showAudioCallModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#101B36] text-white rounded-3xl p-8 w-full max-w-sm flex flex-col items-center text-center shadow-2xl border border-slate-700 relative overflow-hidden"
            >
              {/* Ambient Audio Glow */}
              <div className="absolute top-1/4 w-40 h-40 rounded-full bg-[#1d9bf0]/25 blur-3xl pointer-events-none" />

              {/* Contact Avatar with Audio Ripples */}
              <div className="relative my-4">
                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#1d9bf0] shadow-xl relative z-10">
                  <img
                    src={activeChat?.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e'}
                    alt={activeChat?.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -inset-2 rounded-full border-2 border-emerald-400/40 animate-ping pointer-events-none" />
              </div>

              {/* Name & Call Status */}
              <h3 className="text-xl font-black text-white mt-2">{activeChat?.name}</h3>
              <p className="text-xs text-emerald-400 font-bold mt-1">
                Connected • {formatTimer(callDuration)}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">CellHub Voice Fellowship</p>

              {/* Call Control Buttons */}
              <div className="flex items-center justify-center gap-5 mt-8 w-full">
                {/* Mute Button */}
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-3.5 rounded-full transition cursor-pointer ${
                    isMuted ? 'bg-amber-500 text-white' : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                  title={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted ? <SpeakerXMarkIcon className="w-6 h-6" /> : <MicrophoneIcon className="w-6 h-6" />}
                </button>

                {/* Speaker Button */}
                <button
                  onClick={() => setIsSpeakerOn(!isSpeakerOn)}
                  className={`p-3.5 rounded-full transition cursor-pointer ${
                    isSpeakerOn ? 'bg-[#1d9bf0] text-white' : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                  title={isSpeakerOn ? 'Speaker On' : 'Speaker Off'}
                >
                  <SpeakerWaveIcon className="w-6 h-6" />
                </button>

                {/* End Call Button */}
                <button
                  onClick={() => {
                    setShowAudioCallModal(false);
                    showToast('Call ended');
                  }}
                  className="p-3.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white shadow-lg transition cursor-pointer active:scale-95"
                  title="End Call"
                >
                  <PhoneXMarkIcon className="w-6 h-6" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. FUNCTIONAL FELLOWSHIP VIDEO CALL MODAL */}
      <AnimatePresence>
        {showVideoCallModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#0B132B] text-white rounded-3xl w-full max-w-2xl h-[520px] flex flex-col justify-between p-6 shadow-2xl border border-slate-700 relative overflow-hidden"
            >
              {/* Simulated Video Feed Background */}
              <div className="absolute inset-0 z-0">
                <img
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80"
                  alt="Fellowship Video Stream"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/60" />
              </div>

              {/* Header Status */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-3 bg-black/40 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold">{activeChat?.name}</span>
                  <span className="text-[11px] text-slate-300">({formatTimer(callDuration)})</span>
                </div>

                <div className="text-xs font-bold bg-[#1d9bf0] text-white px-3 py-1 rounded-full shadow-sm">
                  Live Fellowship
                </div>
              </div>

              {/* Self Picture-in-Picture Video */}
              <div className="absolute bottom-20 right-6 z-10 w-28 h-36 rounded-2xl overflow-hidden border-2 border-white/40 shadow-xl bg-slate-900">
                <img
                  src={currentUser.avatar}
                  alt="Self PIP"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1 left-2 text-[9px] font-bold text-white bg-black/50 px-1.5 py-0.5 rounded">
                  You
                </span>
              </div>

              {/* Video Call Controls */}
              <div className="relative z-10 flex items-center justify-center gap-4 py-2">
                <button
                  onClick={() => setIsVideoMuted(!isVideoMuted)}
                  className={`p-3 rounded-full transition cursor-pointer ${
                    isVideoMuted ? 'bg-amber-500 text-white' : 'bg-black/60 hover:bg-black/80 text-white backdrop-blur-md border border-white/20'
                  }`}
                  title={isVideoMuted ? 'Unmute' : 'Mute'}
                >
                  <MicrophoneIcon className="w-5 h-5" />
                </button>

                <button
                  onClick={() => setIsCameraOff(!isCameraOff)}
                  className={`p-3 rounded-full transition cursor-pointer ${
                    isCameraOff ? 'bg-amber-500 text-white' : 'bg-black/60 hover:bg-black/80 text-white backdrop-blur-md border border-white/20'
                  }`}
                  title={isCameraOff ? 'Turn Camera On' : 'Turn Camera Off'}
                >
                  <CameraIcon className="w-5 h-5" />
                </button>

                {/* End Video Call */}
                <button
                  onClick={() => {
                    setShowVideoCallModal(false);
                    showToast('Video call ended');
                  }}
                  className="p-3.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white shadow-lg transition cursor-pointer active:scale-95"
                  title="End Call"
                >
                  <PhoneXMarkIcon className="w-6 h-6" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. FUNCTIONAL FELLOWSHIP INFO MODAL */}
      <Modal
        isOpen={showInfoModal}
        onClose={() => setShowInfoModal(false)}
        title="Fellowship Member Details"
        maxWidth="md"
      >
        <div className="space-y-5 pt-1">
          {/* Member Profile Card */}
          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
            <div className="w-14 h-14 rounded-full overflow-hidden shadow-sm shrink-0">
              <img
                src={activeChat?.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e'}
                alt={activeChat?.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white leading-tight">
                {activeChat?.name}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{activeChat?.handle}</p>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 mt-1.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Cell Member • Nairobi Fellowship</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => {
                setShowInfoModal(false);
                setShowAudioCallModal(true);
              }}
              className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-[#007AFF]/10 hover:bg-[#007AFF]/20 text-[#007AFF] font-bold text-xs transition cursor-pointer"
            >
              <PhoneIcon className="w-4 h-4" />
              <span>Voice Call</span>
            </button>
            <button
              onClick={() => {
                setShowInfoModal(false);
                setShowVideoCallModal(true);
              }}
              className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-[#007AFF]/10 hover:bg-[#007AFF]/20 text-[#007AFF] font-bold text-xs transition cursor-pointer"
            >
              <VideoCameraIcon className="w-4 h-4" />
              <span>Video Call</span>
            </button>
          </div>

          {/* Notification Preferences */}
          <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                {isNotificationsMuted ? (
                  <BellSlashIcon className="w-4 h-4 text-amber-500" />
                ) : (
                  <BellIcon className="w-4 h-4 text-slate-400" />
                )}
                <span>Mute Notifications</span>
              </div>
              <button
                onClick={() => {
                  setIsNotificationsMuted(!isNotificationsMuted);
                  showToast(isNotificationsMuted ? 'Notifications unmuted' : 'Notifications muted');
                }}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition cursor-pointer ${
                  isNotificationsMuted ? 'bg-[#007AFF]' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                    isNotificationsMuted ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Close */}
          <div className="flex justify-end pt-2">
            <button
              onClick={() => setShowInfoModal(false)}
              className="px-5 py-2 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>

      {/* 4. FUNCTIONAL "NEW MESSAGE" COMPOSE MODAL */}
      <Modal
        isOpen={showComposeModal}
        onClose={() => setShowComposeModal(false)}
        title="New Fellowship Message"
        maxWidth="md"
      >
        <div className="space-y-3 pt-1">
          {/* Search Contacts */}
          <div className="relative flex items-center">
            <MagnifyingGlassIcon className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={composeSearch}
              onChange={(e) => setComposeSearch(e.target.value)}
              placeholder="Search fellowship believers by name..."
              className="w-full pl-10 pr-4 py-2.5 text-xs rounded-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-[#007AFF]/20 transition"
            />
          </div>

          {/* Contacts List */}
          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 no-scrollbar">
            {chats
              .filter((c) => c.name.toLowerCase().includes(composeSearch.toLowerCase()))
              .map((contact) => (
                <div
                  key={contact.id}
                  onClick={() => {
                    setActiveChatId(contact.id);
                    setShowComposeModal(false);
                    setMobileShowThread(true);
                  }}
                  className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 shadow-xs">
                    <img src={contact.avatar} alt={contact.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                      {contact.name}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">{contact.handle}</div>
                  </div>
                  <button className="px-3 py-1 rounded-full text-xs font-bold bg-[#007AFF]/10 text-[#007AFF] hover:bg-[#007AFF]/20 transition">
                    Chat
                  </button>
                </div>
              ))}
          </div>
        </div>
      </Modal>

      {/* 5. FUNCTIONAL QUICK SCRIPTURE VERSE PICKER MODAL */}
      <Modal
        isOpen={showScripturePickerModal}
        onClose={() => setShowScripturePickerModal(false)}
        title="Share Scripture Encouragement"
        maxWidth="lg"
      >
        <div className="space-y-3 pt-1">
          <p className="text-xs text-slate-500">
            Click any verse below to quote and share directly with {activeChat?.name}:
          </p>

          <div className="grid grid-cols-1 gap-2.5 max-h-80 overflow-y-auto pr-1 no-scrollbar">
            {QUICK_SCRIPTURES.map((v) => (
              <div
                key={v.ref}
                onClick={() => handleSendScripture(v)}
                className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 hover:bg-[#007AFF]/10 hover:border-[#007AFF] transition cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-black text-xs text-[#007AFF]">{v.ref}</span>
                  <span className="text-[11px] font-bold text-slate-400 group-hover:text-[#007AFF] transition">
                    Share →
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 italic leading-relaxed">
                  "{v.text}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
};
