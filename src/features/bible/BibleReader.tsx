import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpenIcon,
  MagnifyingGlassIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ArrowPathIcon,
  ClipboardDocumentIcon,
  ClipboardDocumentCheckIcon,
  ShareIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  AdjustmentsHorizontalIcon,
  SparklesIcon,
  CheckIcon,
  XMarkIcon,
  ChevronDownIcon,
  PencilSquareIcon,
  ChatBubbleBottomCenterTextIcon,
  ChatBubbleLeftRightIcon,
  TrashIcon,
  NoSymbolIcon,
  TagIcon,
  LockClosedIcon,
  UserGroupIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Avatar } from '../../components/ui/Avatar';
import { useStore } from '../../store/useStore';
import { animateVerseHighlight, triggerPrayerBurst } from '../../lib/animeAnimations';
import {
  BIBLE_BOOKS,
  BIBLE_VERSIONS,
  POPULAR_PASSAGES,
  FALLBACK_CHAPTERS,
  MULTI_VERSION_DATA,
  cleanVerseText,
  BibleVerseItem,
  BibleBook,
  BibleVersion,
  BibleTranslationCategory
} from '../../data/bibleData';
import { BibleVerseNote } from '../../types';

interface HighlightPalette {
  key: string;
  label: string;
  dotClass: string;
  styleClass: string;
}

const HIGHLIGHT_PALETTES: HighlightPalette[] = [
  {
    key: 'amber',
    label: 'Gold / Revelation',
    dotClass: 'bg-amber-400 ring-amber-400',
    styleClass: 'bg-amber-100/90 dark:bg-amber-950/60 text-amber-950 dark:text-amber-100'
  },
  {
    key: 'sky',
    label: 'Sky / Peace',
    dotClass: 'bg-sky-400 ring-sky-400',
    styleClass: 'bg-sky-100/90 dark:bg-sky-950/60 text-sky-950 dark:text-sky-100'
  },
  {
    key: 'emerald',
    label: 'Green / Life',
    dotClass: 'bg-emerald-400 ring-emerald-400',
    styleClass: 'bg-emerald-100/90 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-100'
  },
  {
    key: 'rose',
    label: 'Rose / Love',
    dotClass: 'bg-rose-400 ring-rose-400',
    styleClass: 'bg-rose-100/90 dark:bg-rose-950/60 text-rose-950 dark:text-rose-100'
  },
  {
    key: 'purple',
    label: 'Purple / Glory',
    dotClass: 'bg-purple-400 ring-purple-400',
    styleClass: 'bg-purple-100/90 dark:bg-purple-950/60 text-purple-950 dark:text-purple-100'
  }
];

export function findCanonicalBook(input: string): BibleBook | undefined {
  if (!input) return undefined;
  const clean = input.trim().toLowerCase().replace(/\s+/g, ' ');
  const direct = BIBLE_BOOKS.find((b) => b.name.toLowerCase() === clean);
  if (direct) return direct;

  const aliasMap: Record<string, string> = {
    ps: 'Psalms',
    psalm: 'Psalms',
    psalms: 'Psalms',
    mt: 'Matthew',
    matt: 'Matthew',
    mk: 'Mark',
    lk: 'Luke',
    jn: 'John',
    jhn: 'John',
    act: 'Acts',
    rom: 'Romans',
    cor: '1 Corinthians',
    '1cor': '1 Corinthians',
    '1 cor': '1 Corinthians',
    '2cor': '2 Corinthians',
    '2 cor': '2 Corinthians',
    gal: 'Galatians',
    eph: 'Ephesians',
    phil: 'Philippians',
    php: 'Philippians',
    col: 'Colossians',
    '1thess': '1 Thessalonians',
    '1 thess': '1 Thessalonians',
    '2thess': '2 Thessalonians',
    '2 thess': '2 Thessalonians',
    '1tim': '1 Timothy',
    '1 tim': '1 Timothy',
    '2tim': '2 Timothy',
    '2 tim': '2 Timothy',
    tit: 'Titus',
    phlm: 'Philemon',
    heb: 'Hebrews',
    jas: 'James',
    '1pet': '1 Peter',
    '1 pet': '1 Peter',
    '2pet': '2 Peter',
    '2 pet': '2 Peter',
    '1jn': '1 John',
    '1 jn': '1 John',
    '2jn': '2 John',
    '3jn': '3 John',
    rev: 'Revelation',
    gen: 'Genesis',
    ex: 'Exodus',
    exod: 'Exodus',
    lev: 'Leviticus',
    num: 'Numbers',
    deut: 'Deuteronomy',
    josh: 'Joshua',
    judg: 'Judges',
    rut: 'Ruth',
    '1sam': '1 Samuel',
    '1 sam': '1 Samuel',
    '2sam': '2 Samuel',
    '2 sam': '2 Samuel',
    '1kgs': '1 Kings',
    '1 kgs': '1 Kings',
    '2kgs': '2 Kings',
    '2 kgs': '2 Kings',
    '1chron': '1 Chronicles',
    '1 chron': '1 Chronicles',
    '2chron': '2 Chronicles',
    '2 chron': '2 Chronicles',
    ezr: 'Ezra',
    neh: 'Nehemiah',
    est: 'Esther',
    esth: 'Esther',
    prov: 'Proverbs',
    prv: 'Proverbs',
    eccl: 'Ecclesiastes',
    isa: 'Isaiah',
    jer: 'Jeremiah',
    lam: 'Lamentations',
    ezek: 'Ezekiel',
    dan: 'Daniel',
    hos: 'Hosea',
    mic: 'Micah',
    hab: 'Habakkuk',
    zech: 'Zechariah',
    mal: 'Malachi'
  };

  const alias = aliasMap[clean];
  if (alias) {
    return BIBLE_BOOKS.find((b) => b.name === alias);
  }

  return BIBLE_BOOKS.find((b) => b.name.toLowerCase().startsWith(clean));
}

export const BibleReader: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const targetVerseRef = useRef<number | null>(null);
  const {
    createPost,
    currentUser,
    bibleNotes,
    addBibleNote,
    deleteBibleNote,
    bibleHighlights,
    setBibleHighlight
  } = useStore();

  // Selection states
  const [selectedBook, setSelectedBook] = useState<string>('John');
  const [selectedChapter, setSelectedChapter] = useState<number>(3);
  const [selectedVersion, setSelectedVersion] = useState<string>('web');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Content states
  const [reference, setReference] = useState<string>('John 3');
  const [translationName, setTranslationName] = useState<string>('World English Bible');
  const [verses, setVerses] = useState<BibleVerseItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modals & Panels
  const [showBookPicker, setShowBookPicker] = useState<boolean>(false);
  const [bookFilter, setBookFilter] = useState<'ALL' | 'OT' | 'NT'>('ALL');
  const [bookSearch, setBookSearch] = useState<string>('');
  const [showSettings, setShowSettings] = useState<boolean>(false);

  // Version Picker Modal
  const [showVersionPicker, setShowVersionPicker] = useState<boolean>(false);
  const [versionCategoryFilter, setVersionCategoryFilter] = useState<'ALL' | BibleTranslationCategory>('ALL');
  const [versionSearch, setVersionSearch] = useState<string>('');

  // Thoughts & Comments Modal
  const [showThoughtsModal, setShowThoughtsModal] = useState<boolean>(false);
  const [activeThoughtVerse, setActiveThoughtVerse] = useState<number | null>(null);
  const [newThoughtText, setNewThoughtText] = useState<string>('');
  const [newThoughtTag, setNewThoughtTag] = useState<'Reflection' | 'Prayer' | 'Sermon Note' | 'Fellowship Insight' | 'Question'>('Reflection');
  const [newThoughtIsPrivate, setNewThoughtIsPrivate] = useState<boolean>(false);
  const [selectedThoughtFilterTag, setSelectedThoughtFilterTag] = useState<string>('ALL');

  // Reading Preferences
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg' | 'xl'>('base');
  const [fontFamily, setFontFamily] = useState<'sans' | 'serif'>('serif');
  const [showVerseNumbers, setShowVerseNumbers] = useState<boolean>(true);

  // Verse Interaction states
  const [selectedVerseNum, setSelectedVerseNum] = useState<number | null>(null);
  const [copiedNotification, setCopiedNotification] = useState<boolean>(false);
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [shareReflection, setShareReflection] = useState<string>('');

  // Audio / Speech Synthesis state
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  const currentBookObj = BIBLE_BOOKS.find((b) => b.name.toLowerCase() === selectedBook.toLowerCase()) || BIBLE_BOOKS[42];
  const currentVersionObj = BIBLE_VERSIONS.find((v) => v.id === selectedVersion) || BIBLE_VERSIONS[8];

  // Fetch chapter from real Bible APIs (Bolls Life API, Bible-API) with multi-version fallback
  const fetchChapter = async (book: string, chapter: number, version: string, customRef?: string) => {
    setLoading(true);
    setErrorMsg(null);
    setSelectedVerseNum(null);
    stopAudio();

    const queryRef = customRef || `${book} ${chapter}`;
    const key = queryRef.toLowerCase();
    const verObj = BIBLE_VERSIONS.find((v) => v.id === version) || BIBLE_VERSIONS[8];
    const bookIndex = BIBLE_BOOKS.findIndex((b) => b.name.toLowerCase() === book.toLowerCase());
    const bookId = bookIndex !== -1 ? bookIndex + 1 : 43;

    try {
      // 1. Live Bolls Life API (ESV, NKJV, NASB, NLT, MSG, CSB, NRSV, SUV Swahili, etc.)
      if (verObj.apiProvider === 'bolls') {
        const url = `https://bolls.life/get-chapter/${verObj.apiCode}/${bookId}/${chapter}/`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            if (!data[0].text || !data[0].text.includes('prohibited me from using the NIV')) {
              setReference(queryRef);
              setTranslationName(`${verObj.name} (${verObj.shortName})`);
              setVerses(
                data.map((item: any) => ({
                  verse: item.verse,
                  text: cleanVerseText(item.text)
                }))
              );
              setLoading(false);
              return;
            }
          }
        }
      }

      // 2. Live Bible-API.com (WEB, KJV, ASV, BBE)
      if (verObj.apiProvider === 'bible-api') {
        const url = `https://bible-api.com/${encodeURIComponent(queryRef)}?translation=${verObj.apiCode}`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          if (data && data.verses && data.verses.length > 0) {
            setReference(data.reference || queryRef);
            setTranslationName(`${verObj.name} (${verObj.shortName})`);
            setVerses(
              data.verses.map((v: any) => ({
                verse: v.verse,
                text: cleanVerseText(v.text)
              }))
            );
            setLoading(false);
            return;
          }
        }
      }

      // 3. Check authentic multi-version local repository
      const localVerses = MULTI_VERSION_DATA[key]?.[version];
      if (localVerses && localVerses.length > 0) {
        setReference(queryRef);
        setTranslationName(`${verObj.name} (${verObj.shortName})`);
        setVerses(localVerses);
        setLoading(false);
        return;
      }

      // 4. Try live SUV Swahili API for any local language outside seeded chapters
      const suvUrl = `https://bolls.life/get-chapter/SUV/${bookId}/${chapter}/`;
      const suvRes = await fetch(suvUrl);
      if (suvRes.ok) {
        const suvData = await suvRes.json();
        if (Array.isArray(suvData) && suvData.length > 0) {
          setReference(queryRef);
          setTranslationName(`${verObj.name} (${verObj.shortName}) [Swahili Union]`);
          setVerses(
            suvData.map((item: any) => ({
              verse: item.verse,
              text: cleanVerseText(item.text)
            }))
          );
          setLoading(false);
          return;
        }
      }

      throw new Error('No verses returned');
    } catch (err) {
      // 5. Ultimate safe fallback
      const localVerses = MULTI_VERSION_DATA[key]?.[version];
      if (localVerses && localVerses.length > 0) {
        setReference(queryRef);
        setTranslationName(`${verObj.name} (${verObj.shortName})`);
        setVerses(localVerses);
      } else {
        const fallback = FALLBACK_CHAPTERS[key] || FALLBACK_CHAPTERS['john 3'];
        setReference(fallback.reference);
        setTranslationName(`${verObj.name} (${verObj.shortName})`);
        setVerses(fallback.verses);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChapter(selectedBook, selectedChapter, selectedVersion);
  }, [selectedBook, selectedChapter, selectedVersion]);

  // Read URL search params (e.g. /bible?ref=John+14:27 or /bible?book=Romans&chapter=8&verse=28)
  useEffect(() => {
    const refParam = searchParams.get('ref') || searchParams.get('q');
    const bookParam = searchParams.get('book');
    const chapterParam = searchParams.get('chapter');
    const verseParam = searchParams.get('verse');

    if (refParam) {
      const match = refParam.trim().match(/^([1-3]?\s?[A-Za-z\s]+?)\s+(\d+)(?::(\d+))?/);
      if (match) {
        const found = findCanonicalBook(match[1]);
        if (found) {
          setSelectedBook(found.name);
          const ch = parseInt(match[2], 10);
          if (!isNaN(ch) && ch > 0) {
            setSelectedChapter(Math.min(ch, found.chapters));
          }
          if (match[3]) {
            const v = parseInt(match[3], 10);
            if (!isNaN(v) && v > 0) {
              targetVerseRef.current = v;
            }
          }
        }
      }
    } else if (bookParam) {
      const found = findCanonicalBook(bookParam);
      if (found) {
        setSelectedBook(found.name);
        if (chapterParam) {
          const ch = parseInt(chapterParam, 10);
          if (!isNaN(ch) && ch > 0) {
            setSelectedChapter(Math.min(ch, found.chapters));
          }
        }
        if (verseParam) {
          const v = parseInt(verseParam, 10);
          if (!isNaN(v) && v > 0) {
            targetVerseRef.current = v;
          }
        }
      }
    }
  }, [searchParams]);

  // Smoothly scroll and highlight target verse when opened from reference
  useEffect(() => {
    if (!loading && verses.length > 0 && targetVerseRef.current) {
      const verseNum = targetVerseRef.current;
      targetVerseRef.current = null;
      setTimeout(() => {
        setSelectedVerseNum(verseNum);
        const elem = document.getElementById(`verse-block-${verseNum}`);
        if (elem) {
          elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 300);
    }
  }, [loading, verses]);

  // Audio playback using SpeechSynthesis
  const toggleAudio = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    } else {
      const fullText = verses.map((v) => `Verse ${v.verse}. ${v.text}`).join(' ');
      const utterance = new SpeechSynthesisUtterance(fullText);
      utterance.rate = 0.95;
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
      setIsPlayingAudio(true);
    }
  };

  const stopAudio = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    }
  };

  // Navigation handlers
  const handleNextChapter = () => {
    if (selectedChapter < currentBookObj.chapters) {
      setSelectedChapter((prev) => prev + 1);
    } else {
      const currentIndex = BIBLE_BOOKS.findIndex((b) => b.name === currentBookObj.name);
      if (currentIndex < BIBLE_BOOKS.length - 1) {
        const nextBook = BIBLE_BOOKS[currentIndex + 1];
        setSelectedBook(nextBook.name);
        setSelectedChapter(1);
      }
    }
  };

  const handlePrevChapter = () => {
    if (selectedChapter > 1) {
      setSelectedChapter((prev) => prev - 1);
    } else {
      const currentIndex = BIBLE_BOOKS.findIndex((b) => b.name === currentBookObj.name);
      if (currentIndex > 0) {
        const prevBook = BIBLE_BOOKS[currentIndex - 1];
        setSelectedBook(prevBook.name);
        setSelectedChapter(prevBook.chapters);
      }
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    const match = searchQuery.trim().match(/^([1-3]?\s?[A-Za-z]+)\s*(\d+)?/);
    if (match) {
      const bookPart = match[1].trim();
      const chapterPart = match[2] ? parseInt(match[2], 10) : 1;

      const foundBook = BIBLE_BOOKS.find(
        (b) => b.name.toLowerCase() === bookPart.toLowerCase()
      );

      if (foundBook) {
        setSelectedBook(foundBook.name);
        setSelectedChapter(Math.min(chapterPart, foundBook.chapters));
      } else {
        fetchChapter('', 1, selectedVersion, searchQuery.trim());
      }
    } else {
      fetchChapter('', 1, selectedVersion, searchQuery.trim());
    }
    setSearchQuery('');
  };

  // Copy selected verse
  const handleCopyVerse = (verseItem: BibleVerseItem) => {
    const textToCopy = `"${verseItem.text}" — ${reference}:${verseItem.verse} (${currentVersionObj.shortName})`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy);
      setCopiedNotification(true);
      setTimeout(() => setCopiedNotification(false), 2000);
    }
  };

  // Highlight verse in store
  const handleToggleHighlight = (verseNum: number, colorKey: string) => {
    const highlightKey = `${selectedBook}:${selectedChapter}:${verseNum}`;
    const currentColor = bibleHighlights[highlightKey];

    if (currentColor === colorKey) {
      setBibleHighlight(selectedBook, selectedChapter, verseNum, null);
    } else {
      setBibleHighlight(selectedBook, selectedChapter, verseNum, colorKey);
      const el = document.getElementById(`verse-block-${verseNum}`);
      if (el) {
        animateVerseHighlight(el);
      }
    }
  };

  const handleClearHighlight = (verseNum: number) => {
    setBibleHighlight(selectedBook, selectedChapter, verseNum, null);
  };

  // Open Thoughts modal for a verse
  const handleOpenThoughts = (verseNum: number | null) => {
    setActiveThoughtVerse(verseNum);
    setShowThoughtsModal(true);
  };

  // Save new thought / comment on a verse
  const handleSaveThought = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newThoughtText.trim()) return;

    const verseNum = activeThoughtVerse || selectedVerseNum || 1;
    const verseObj = verses.find((v) => v.verse === verseNum);

    addBibleNote({
      reference: `${selectedBook} ${selectedChapter}:${verseNum}`,
      book: selectedBook,
      chapter: selectedChapter,
      verse: verseNum,
      verseText: verseObj?.text || '',
      note: newThoughtText.trim(),
      author: currentUser.name,
      handle: currentUser.handle,
      avatar: currentUser.avatar,
      tag: newThoughtTag,
      isPrivate: newThoughtIsPrivate
    });

    const targetEl = document.getElementById(`verse-block-${verseNum}`);
    if (targetEl) triggerPrayerBurst(targetEl);

    setNewThoughtText('');
  };

  // Share verse to fellowship feed
  const handleShareToFeed = (e: React.FormEvent) => {
    e.preventDefault();
    const activeVerse = verses.find((v) => v.verse === selectedVerseNum);
    if (!activeVerse) return;

    const postBody = shareReflection.trim()
      ? `${shareReflection.trim()}\n\n"${activeVerse.text}"\n— ${reference}:${activeVerse.verse} (${currentVersionObj.shortName})`
      : `"${activeVerse.text}"\n\n— ${reference}:${activeVerse.verse} (${currentVersionObj.shortName})`;

    createPost(postBody, 'Scripture');
    setShowShareModal(false);
    setShareReflection('');
    navigate('/');
  };

  // Filtered books for selector
  const filteredBooks = BIBLE_BOOKS.filter((b) => {
    const matchesTestament =
      bookFilter === 'ALL' ? true : b.testament === bookFilter;
    const matchesSearch = b.name.toLowerCase().includes(bookSearch.toLowerCase().trim());
    return matchesTestament && matchesSearch;
  });

  // Filtered versions for Version Selector
  const filteredVersions = BIBLE_VERSIONS.filter((v) => {
    const matchesCategory =
      versionCategoryFilter === 'ALL' ? true : v.category === versionCategoryFilter;
    const matchesSearch =
      v.name.toLowerCase().includes(versionSearch.toLowerCase().trim()) ||
      v.shortName.toLowerCase().includes(versionSearch.toLowerCase().trim()) ||
      v.language.toLowerCase().includes(versionSearch.toLowerCase().trim()) ||
      v.description.toLowerCase().includes(versionSearch.toLowerCase().trim());
    return matchesCategory && matchesSearch;
  });

  // Chapter notes & thoughts
  const currentChapterNotes = bibleNotes.filter(
    (n) => n.book.toLowerCase() === selectedBook.toLowerCase() && n.chapter === selectedChapter
  );

  // Notes specifically for the active thought modal
  const modalVerseNotes = activeThoughtVerse
    ? bibleNotes.filter(
        (n) =>
          n.book.toLowerCase() === selectedBook.toLowerCase() &&
          n.chapter === selectedChapter &&
          n.verse === activeThoughtVerse
      )
    : currentChapterNotes;

  const filteredModalNotes = modalVerseNotes.filter((n) => {
    if (selectedThoughtFilterTag === 'ALL') return true;
    return n.tag === selectedThoughtFilterTag;
  });

  const fontClasses = {
    sm: 'text-sm leading-relaxed',
    base: 'text-base leading-relaxed',
    lg: 'text-lg leading-loose',
    xl: 'text-xl leading-loose'
  }[fontSize];

  return (
    <div className="space-y-4">
      {/* Top Controls Bar */}
      <div className="sticky top-0 z-20 bg-white/95 dark:bg-black/95 backdrop-blur-md p-3 sm:p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
        {/* Back to AI pill if navigated from AI */}
        {searchParams.get('from') === 'ai' && (
          <div className="flex items-center justify-between pb-1 text-xs">
            <button
              onClick={() => navigate('/ai')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1d9bf0] hover:text-sky-600 transition cursor-pointer"
            >
              <ChevronLeftIcon className="w-4 h-4 stroke-[2.5]" />
              <span>Back to CellHub AI Companion</span>
            </button>
            <span className="text-[11px] text-slate-400 font-medium">Referenced from AI study</span>
          </div>
        )}

        {/* Row 1: Passage Selector & Version Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Book & Chapter Trigger Button */}
          <button
            onClick={() => setShowBookPicker(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#101B36] text-white hover:bg-[#1a2b54] dark:bg-white dark:text-[#101B36] dark:hover:bg-slate-100 font-extrabold text-sm transition shadow-sm cursor-pointer"
          >
            <BookOpenIcon className="w-4 h-4 text-[#1d9bf0]" />
            <span>{selectedBook} {selectedChapter}</span>
            <ChevronDownIcon className="w-4 h-4 ml-0.5 opacity-75" />
          </button>

          {/* Right Group: Version Selector Modal Trigger, Audio & Reader Settings */}
          <div className="flex items-center gap-2">
            {/* Version Trigger Pill Button */}
            <button
              onClick={() => setShowVersionPicker(true)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 transition cursor-pointer shadow-2xs"
              title="Select Bible Translation"
            >
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${currentVersionObj.tagColor || 'bg-[#1d9bf0]/10 text-[#1d9bf0]'}`}>
                {currentVersionObj.shortName}
              </span>
              <span className="hidden sm:inline font-bold truncate max-w-[130px]">{currentVersionObj.name}</span>
              <ChevronDownIcon className="w-3.5 h-3.5 opacity-60 ml-0.5" />
            </button>

            {/* Read Aloud Button */}
            <button
              onClick={toggleAudio}
              className={`p-2 rounded-full border transition cursor-pointer ${
                isPlayingAudio
                  ? 'bg-rose-500 text-white border-rose-500 animate-pulse'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
              }`}
              title={isPlayingAudio ? 'Stop reading' : 'Listen to chapter audio'}
            >
              {isPlayingAudio ? (
                <SpeakerXMarkIcon className="w-4 h-4" />
              ) : (
                <SpeakerWaveIcon className="w-4 h-4" />
              )}
            </button>

            {/* Settings Toggle */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 transition cursor-pointer"
              title="Reader display settings"
            >
              <AdjustmentsHorizontalIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Row 2: Search Verse / Passage Input */}
        <form onSubmit={handleSearchSubmit} className="relative flex items-center">
          <MagnifyingGlassIcon className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Jump to verse or passage (e.g. Romans 8, Psalm 23, John 3:16)..."
            className="w-full pl-10 pr-4 py-2 rounded-full text-xs bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-[#1d9bf0] focus:bg-white dark:focus:bg-slate-900 outline-none transition text-slate-900 dark:text-slate-100"
          />
        </form>

        {/* Row 3: Popular Passages Quick Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 text-xs">
          {POPULAR_PASSAGES.map((pass) => (
            <button
              key={pass.ref}
              onClick={() => {
                const match = pass.ref.match(/^([1-3]?\s?[A-Za-z]+)\s*(\d+)?/);
                if (match) {
                  setSelectedBook(match[1].trim());
                  setSelectedChapter(match[2] ? parseInt(match[2], 10) : 1);
                }
              }}
              className="px-3 py-1 rounded-full whitespace-nowrap bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition cursor-pointer shrink-0"
            >
              {pass.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reader Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mx-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Font Size
              </span>
              <div className="flex items-center gap-1.5">
                {(['sm', 'base', 'lg', 'xl'] as const).map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setFontSize(sz)}
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase transition cursor-pointer ${
                      fontSize === sz
                        ? 'bg-[#101B36] text-white dark:bg-white dark:text-black shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Typography
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setFontFamily('serif')}
                  className={`px-3 py-1 rounded-full text-xs font-serif transition cursor-pointer ${
                    fontFamily === 'serif'
                      ? 'bg-[#101B36] text-white dark:bg-white dark:text-black'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Serif
                </button>
                <button
                  onClick={() => setFontFamily('sans')}
                  className={`px-3 py-1 rounded-full text-xs font-sans transition cursor-pointer ${
                    fontFamily === 'sans'
                      ? 'bg-[#101B36] text-white dark:bg-white dark:text-black'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Sans
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Verse Numbers
              </span>
              <button
                onClick={() => setShowVerseNumbers(!showVerseNumbers)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                  showVerseNumbers
                    ? 'bg-[#1d9bf0] text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600'
                }`}
              >
                {showVerseNumbers ? 'Visible' : 'Hidden'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Copied notification toast */}
      {copiedNotification && (
        <div className="bg-emerald-500 text-white text-xs font-semibold py-1.5 px-4 text-center">
          Verse copied with citation to clipboard!
        </div>
      )}

      {/* Reader Body */}
      <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
        {/* Chapter Header */}
        <div className="text-center pb-6 border-b border-slate-100 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setShowVersionPicker(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 transition cursor-pointer"
            >
              <span className={currentVersionObj.tagColor?.split(' ')[0] || 'text-[#1d9bf0]'}>
                {translationName}
              </span>
              <ChevronDownIcon className="w-3.5 h-3.5 opacity-60" />
            </button>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {reference}
          </h2>
          <div className="text-xs text-slate-400">
            Click any verse to highlight with colors, write study thoughts, or share with your fellowship cell.
          </div>

          {/* Chapter Thoughts Summary Button */}
          <div className="pt-2 flex justify-center">
            <button
              onClick={() => handleOpenThoughts(null)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer shadow-2xs"
            >
              <ChatBubbleLeftRightIcon className="w-4 h-4 text-[#1d9bf0]" />
              <span>Chapter Thoughts & Notes ({currentChapterNotes.length})</span>
            </button>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="py-12 space-y-4">
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-full w-full animate-pulse" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-full w-5/6 animate-pulse" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-full w-4/6 animate-pulse" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-full w-full animate-pulse" />
          </div>
        )}

        {/* Verses Text */}
        {!loading && (
          <div className={`pt-6 space-y-3 ${fontFamily === 'serif' ? 'font-serif' : 'font-sans'} ${fontClasses}`}>
            {verses.map((v) => {
              const isSelected = selectedVerseNum === v.verse;
              const highlightKey = `${selectedBook}:${selectedChapter}:${v.verse}`;
              const highlightColorKey = bibleHighlights[highlightKey];
              const palette = highlightColorKey ? HIGHLIGHT_PALETTES.find((p) => p.key === highlightColorKey) : null;

              // Thoughts for this verse
              const verseThoughts = bibleNotes.filter(
                (n) =>
                  n.book.toLowerCase() === selectedBook.toLowerCase() &&
                  n.chapter === selectedChapter &&
                  n.verse === v.verse
              );

              return (
                <div
                  id={`verse-block-${v.verse}`}
                  key={v.verse}
                  onClick={() => setSelectedVerseNum(isSelected ? null : v.verse)}
                  className={`p-3 rounded-2xl transition cursor-pointer leading-relaxed ${
                    palette ? palette.styleClass : ''
                  } ${
                    isSelected
                      ? 'ring-2 ring-[#1d9bf0] bg-[#1d9bf0]/10 dark:bg-[#1d9bf0]/15'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-900/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      {showVerseNumbers && (
                        <span className="font-sans text-xs font-black text-[#1d9bf0] mr-2 select-none align-super">
                          {v.verse}
                        </span>
                      )}
                      <span className="text-slate-800 dark:text-slate-200">
                        {v.text}
                      </span>
                    </div>

                    {/* Inline Verse Thoughts Badge */}
                    {verseThoughts.length > 0 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenThoughts(v.verse);
                        }}
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#1d9bf0]/10 text-[#1d9bf0] hover:bg-[#1d9bf0]/20 transition cursor-pointer"
                        title="View thoughts & notes"
                      >
                        <ChatBubbleBottomCenterTextIcon className="w-3.5 h-3.5" />
                        <span>{verseThoughts.length}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Selected Verse Action Bar */}
        <AnimatePresence>
          {selectedVerseNum !== null && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="sticky bottom-6 z-30 mt-6 p-3 sm:p-4 rounded-2xl bg-[#101B36] text-white shadow-2xl flex flex-wrap items-center justify-between gap-3 border border-slate-700"
            >
              <div className="text-xs font-bold text-slate-200">
                {reference}:{selectedVerseNum} ({currentVersionObj.shortName})
              </div>

              <div className="flex items-center flex-wrap gap-2">
                {/* Copy */}
                <button
                  onClick={() => {
                    const item = verses.find((v) => v.verse === selectedVerseNum);
                    if (item) handleCopyVerse(item);
                  }}
                  className="p-2 rounded-full hover:bg-white/10 transition cursor-pointer"
                  title="Copy verse"
                >
                  <ClipboardDocumentIcon className="w-5 h-5 text-slate-200" />
                </button>

                {/* Tactile Highlight Colors Palette */}
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/10">
                  {HIGHLIGHT_PALETTES.map((pal) => {
                    const highlightKey = `${selectedBook}:${selectedChapter}:${selectedVerseNum}`;
                    const isCurrent = bibleHighlights[highlightKey] === pal.key;
                    return (
                      <button
                        key={pal.key}
                        onClick={() => handleToggleHighlight(selectedVerseNum, pal.key)}
                        className={`w-4 h-4 rounded-full transition cursor-pointer ${pal.dotClass} ${
                          isCurrent ? 'ring-2 ring-white scale-125' : 'hover:scale-115'
                        }`}
                        title={pal.label}
                      />
                    );
                  })}
                  {/* Remove highlight button */}
                  <button
                    onClick={() => handleClearHighlight(selectedVerseNum)}
                    className="p-0.5 rounded-full text-slate-400 hover:text-white transition cursor-pointer ml-0.5"
                    title="Remove highlight"
                  >
                    <NoSymbolIcon className="w-4 h-4" />
                  </button>
                </div>

                {/* Write Thought / Comment Button */}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleOpenThoughts(selectedVerseNum)}
                  className="rounded-full px-3.5 py-1.5 text-xs font-bold text-white border-white/30 hover:bg-white/10 flex items-center gap-1.5"
                >
                  <PencilSquareIcon className="w-3.5 h-3.5 text-amber-300" />
                  <span>Write Thought</span>
                </Button>

                {/* Share to CellHub Feed */}
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setShowShareModal(true)}
                  className="rounded-full px-4 py-1.5 text-xs font-bold bg-[#1d9bf0] text-white flex items-center gap-1.5"
                >
                  <ShareIcon className="w-3.5 h-3.5" />
                  <span>Share</span>
                </Button>

                {/* Close action bar */}
                <button
                  onClick={() => setSelectedVerseNum(null)}
                  className="p-1.5 rounded-full hover:bg-white/10 transition cursor-pointer text-slate-400 hover:text-white"
                  title="Close"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chapter Navigation Footer */}
        <div className="flex items-center justify-between pt-8 mt-8 border-t border-slate-200 dark:border-slate-800">
          <Button
            variant="outline"
            size="md"
            onClick={handlePrevChapter}
            className="rounded-full px-5 py-2 font-bold flex items-center gap-1.5"
          >
            <ChevronLeftIcon className="w-4 h-4" />
            <span>Previous</span>
          </Button>

          <span className="text-xs font-bold text-slate-500">
            {currentBookObj.name} {selectedChapter} of {currentBookObj.chapters}
          </span>

          <Button
            variant="outline"
            size="md"
            onClick={handleNextChapter}
            className="rounded-full px-5 py-2 font-bold flex items-center gap-1.5"
          >
            <span>Next</span>
            <ChevronRightIcon className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Bible Version Selector Modal */}
      <Modal
        isOpen={showVersionPicker}
        onClose={() => setShowVersionPicker(false)}
        title="Select Bible Translation"
        maxWidth="2xl"
      >
        <div className="space-y-4 pt-2">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {[
              { id: 'ALL', label: 'All Versions (13)' },
              { id: 'literal', label: 'Literal / Word-for-Word (5)' },
              { id: 'balanced', label: 'Balanced (4)' },
              { id: 'readable', label: 'Paraphrase (3)' },
              { id: 'kenyan', label: 'Swahili & Regional (1)' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setVersionCategoryFilter(cat.id as any)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
                  versionCategoryFilter === cat.id
                    ? 'bg-[#101B36] text-white dark:bg-white dark:text-black shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search Filter Input */}
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={versionSearch}
              onChange={(e) => setVersionSearch(e.target.value)}
              placeholder="Search translation by name, code (e.g. KJV, SUV, ESV, NLT)..."
              className="w-full pl-10 pr-4 py-2 text-xs rounded-full bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-[#1d9bf0] outline-none transition text-slate-900 dark:text-slate-100"
            />
          </div>

          {/* Versions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[60vh] overflow-y-auto pr-1">
            {filteredVersions.map((ver) => {
              const isCurrent = selectedVersion === ver.id;
              return (
                <div
                  key={ver.id}
                  onClick={() => {
                    setSelectedVersion(ver.id);
                    setShowVersionPicker(false);
                  }}
                  className={`p-3.5 rounded-2xl border transition cursor-pointer flex flex-col justify-between gap-2 ${
                    isCurrent
                      ? 'bg-[#1d9bf0]/10 border-[#1d9bf0] ring-2 ring-[#1d9bf0]/20'
                      : 'bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-850 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-black ${ver.tagColor || 'bg-slate-200 text-slate-800'}`}>
                          {ver.shortName}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-400">
                          {ver.language}
                        </span>
                      </div>
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white leading-tight">
                        {ver.name}
                      </h4>
                    </div>

                    {isCurrent && (
                      <span className="p-1 rounded-full bg-[#1d9bf0] text-white shrink-0">
                        <CheckIcon className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {ver.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>

      {/* Book & Chapter Picker Modal */}
      <Modal
        isOpen={showBookPicker}
        onClose={() => setShowBookPicker(false)}
        title="Select Scripture Book & Chapter"
        maxWidth="2xl"
      >
        <div className="space-y-4 pt-1">
          {/* Testament Filter Pills & Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pb-2">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
              {(['ALL', 'OT', 'NT'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setBookFilter(filter)}
                  className={`px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
                    bookFilter === filter
                      ? 'bg-[#0f172a] text-white dark:bg-white dark:text-black shadow-xs'
                      : 'bg-[#f1f5f9] hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {filter === 'ALL' ? 'All (66)' : filter === 'OT' ? 'Old Testament (39)' : 'New Testament (27)'}
                </button>
              ))}
            </div>

            <div className="relative shrink-0 flex-1 sm:flex-initial">
              <MagnifyingGlassIcon className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={bookSearch}
                onChange={(e) => setBookSearch(e.target.value)}
                placeholder="Filter books..."
                className="w-full sm:w-48 pl-9 pr-3 py-1.5 sm:py-2 text-xs rounded-full bg-[#f1f5f9] dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-transparent focus:border-slate-300 dark:focus:border-slate-600 outline-none transition placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Book List & Chapter Selector Panes */}
          <div className="flex flex-col md:flex-row gap-5 max-h-[440px] overflow-y-auto pr-2 custom-modal-scrollbar">
            {/* Books Column (3 columns of book pills matching Image 1) */}
            <div className="w-full md:w-[56%] shrink-0 flex flex-col space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
                BOOKS
              </div>
              <div className="grid grid-cols-3 gap-2">
                {filteredBooks.map((book) => {
                  const isSelected = selectedBook.toLowerCase() === book.name.toLowerCase();
                  return (
                    <button
                      key={book.name}
                      onClick={() => {
                        setSelectedBook(book.name);
                        const newChapter = selectedChapter <= book.chapters ? selectedChapter : 1;
                        setSelectedChapter(newChapter);
                      }}
                      className={`px-2 py-2 rounded-xl text-xs font-semibold text-center transition cursor-pointer truncate ${
                        isSelected
                          ? 'bg-[#0090EA] text-white font-bold shadow-xs'
                          : 'bg-[#f1f5f9] hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200'
                      }`}
                      title={book.name}
                    >
                      {book.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chapters Column (6 columns of chapter numbers matching Image 1) */}
            <div className="w-full md:w-[44%] shrink-0 flex flex-col space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1 truncate">
                {selectedBook.toUpperCase()} CHAPTERS ({currentBookObj.chapters})
              </div>
              <div className="grid grid-cols-6 gap-2">
                {Array.from({ length: currentBookObj.chapters }, (_, i) => i + 1).map((ch) => {
                  const isSelected = selectedChapter === ch;
                  return (
                    <button
                      key={ch}
                      onClick={() => {
                        setSelectedChapter(ch);
                        setShowBookPicker(false);
                      }}
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-xs font-bold transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#0f172a] dark:bg-white text-white dark:text-black font-black shadow-xs'
                          : 'bg-[#f1f5f9] hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Verse Thoughts & Fellowship Comments Modal */}
      <Modal
        isOpen={showThoughtsModal}
        onClose={() => setShowThoughtsModal(false)}
        title={
          activeThoughtVerse
            ? `${selectedBook} ${selectedChapter}:${activeThoughtVerse} Thoughts & Reflections`
            : `${selectedBook} ${selectedChapter} Study Thoughts & Fellowship Notes`
        }
        maxWidth="2xl"
      >
        <div className="space-y-5 pt-2 max-h-[75vh] overflow-y-auto pr-1">
          {/* Scripture Verse Quote Header */}
          {activeThoughtVerse && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-slate-800 dark:text-slate-200 text-sm">
              <div className="font-bold text-amber-600 dark:text-amber-400 text-xs mb-1">
                {selectedBook} {selectedChapter}:{activeThoughtVerse} ({currentVersionObj.shortName})
              </div>
              <p className="italic">
                &ldquo;{verses.find((v) => v.verse === activeThoughtVerse)?.text}&rdquo;
              </p>
            </div>
          )}

          {/* Tag Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {['ALL', 'Reflection', 'Prayer', 'Fellowship Insight', 'Sermon Note', 'Question'].map((tg) => (
              <button
                key={tg}
                onClick={() => setSelectedThoughtFilterTag(tg)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  selectedThoughtFilterTag === tg
                    ? 'bg-[#101B36] text-white dark:bg-white dark:text-black'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {tg === 'ALL' ? 'All Thoughts' : tg}
              </button>
            ))}
          </div>

          {/* List of Existing Thoughts */}
          <div className="space-y-3">
            {filteredModalNotes.length === 0 ? (
              <div className="text-center py-6 text-slate-400 text-xs">
                No reflections recorded yet. Write your thoughts or fellowship insights below!
              </div>
            ) : (
              filteredModalNotes.map((note) => (
                <div
                  key={note.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div
                      onClick={() => {
                        setShowThoughtsModal(false);
                        navigate(`/profile/${note.handle.replace('@', '')}`);
                      }}
                      className="flex items-center gap-2.5 cursor-pointer group"
                    >
                      <Avatar src={note.avatar} name={note.author} size="sm" />
                      <div>
                        <div className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-[#1d9bf0] transition">
                          {note.author}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {note.handle} · {note.date}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {note.tag && (
                        <Badge variant="info" className="text-[10px] rounded-full">
                          {note.tag}
                        </Badge>
                      )}
                      {note.isPrivate ? (
                        <span title="Private Note">
                          <LockClosedIcon className="w-3.5 h-3.5 text-slate-400" />
                        </span>
                      ) : (
                        <span title="Fellowship Shared">
                          <UserGroupIcon className="w-3.5 h-3.5 text-emerald-500" />
                        </span>
                      )}
                      {note.handle === currentUser.handle && (
                        <button
                          onClick={() => deleteBibleNote(note.id)}
                          className="p-1 rounded-full text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                          title="Delete note"
                        >
                          <TrashIcon className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {note.note}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Form to Write a Thought */}
          <form onSubmit={handleSaveThought} className="p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <PencilSquareIcon className="w-4 h-4 text-[#1d9bf0]" />
                <span>Write a Thought or Reflection</span>
              </span>

              {/* Privacy Pill Toggle */}
              <button
                type="button"
                onClick={() => setNewThoughtIsPrivate(!newThoughtIsPrivate)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 transition cursor-pointer ${
                  newThoughtIsPrivate
                    ? 'bg-slate-300 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
                    : 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-300/40'
                }`}
              >
                {newThoughtIsPrivate ? (
                  <>
                    <LockClosedIcon className="w-3 h-3" />
                    <span>Private Note</span>
                  </>
                ) : (
                  <>
                    <UserGroupIcon className="w-3 h-3" />
                    <span>Fellowship Shared</span>
                  </>
                )}
              </button>
            </div>

            {/* Tag Selection Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(['Reflection', 'Prayer', 'Sermon Note', 'Fellowship Insight', 'Question'] as const).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setNewThoughtTag(tag)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition cursor-pointer ${
                    newThoughtTag === tag
                      ? 'bg-[#101B36] text-white dark:bg-white dark:text-black font-bold'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Textarea */}
            <textarea
              rows={3}
              value={newThoughtText}
              onChange={(e) => setNewThoughtText(e.target.value)}
              placeholder="What is God speaking to you through this scripture? Write your meditation, question, or fellowship insight..."
              className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:border-[#1d9bf0] resize-none text-slate-900 dark:text-slate-100"
            />

            <div className="flex justify-end gap-2">
              <Button
                type="submit"
                size="sm"
                disabled={!newThoughtText.trim()}
                className="rounded-full px-5 py-1.5 text-xs font-bold bg-[#101B36] text-white dark:bg-white dark:text-black shadow-sm disabled:opacity-50"
              >
                Save Thought
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      {/* Share to Fellowship Feed Modal */}
      <Modal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        title="Share Scripture to Fellowship Feed"
        maxWidth="md"
      >
        <form onSubmit={handleShareToFeed} className="space-y-4 pt-2">
          {/* Scripture Preview Card */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-slate-800 dark:text-slate-200 text-sm">
            <div className="font-bold text-amber-600 dark:text-amber-400 text-xs mb-1">
              {reference}:{selectedVerseNum} ({currentVersionObj.shortName})
            </div>
            <p className="italic">
              "{verses.find((v) => v.verse === selectedVerseNum)?.text}"
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Add Personal Reflection or Cell Discussion Question (Optional)
            </label>
            <textarea
              rows={3}
              value={shareReflection}
              onChange={(e) => setShareReflection(e.target.value)}
              placeholder="How does this scripture encourage your walk this week? Share thoughts for your cell group..."
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none focus:border-[#1d9bf0] resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" type="button" onClick={() => setShowShareModal(false)} className="rounded-full">
              Cancel
            </Button>
            <Button type="submit" className="rounded-full px-6 font-bold bg-[#101B36] text-white dark:bg-white dark:text-black">
              Publish to CellHub Feed
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
