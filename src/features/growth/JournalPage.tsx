import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  PencilSquareIcon,
  PlusIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  TagIcon,
  ClockIcon,
  UserCircleIcon,
  ShareIcon,
  PhotoIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { INITIAL_JOURNAL } from '../../data/mockData';
import { JournalEntry } from '../../types';
import { useStore } from '../../store/useStore';

const PRESET_IMAGES = [
  { label: 'Morning Scripture', url: 'https://images.unsplash.com/photo-1507692870053-07654a25221a?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Fellowship Circle', url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Workplace & Purpose', url: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Quiet Mountain Altar', url: 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Campus Revival', url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80' },
];

export const JournalPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useStore();
  const [entries, setEntries] = useState<JournalEntry[]>(INITIAL_JOURNAL);
  const [showNewModal, setShowNewModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [passage, setPassage] = useState('');
  const [content, setContent] = useState('');
  const [selectedImage, setSelectedImage] = useState(PRESET_IMAGES[0].url);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [tagsStr, setTagsStr] = useState('Faith, Reflection, Fellowship');
  const [copiedShare, setCopiedShare] = useState(false);

  const handleCreateEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const finalImage = customImageUrl.trim() || selectedImage;

    const newEntry: JournalEntry = {
      id: `j_${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim() || undefined,
      passage: passage.trim() || undefined,
      content: content.trim(),
      date: 'Nov 29, 2026',
      readTime: '3 min read',
      author: currentUser.name,
      authorRole: currentUser.role || 'Fellowship Member',
      authorAvatar: currentUser.avatar,
      image: finalImage,
      tags: tagsStr.split(',').map((t) => t.trim()).filter(Boolean)
    };

    setEntries([newEntry, ...entries]);
    setTitle('');
    setSubtitle('');
    setPassage('');
    setContent('');
    setCustomImageUrl('');
    setShowNewModal(false);
  };

  const handleShareEntry = (entry: JournalEntry) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`"${entry.title}" by ${entry.author} on CellHub Spiritual Journal`);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  return (
    <div className="min-h-screen pb-16">
      {/* Top Header */}
      <div className="sticky top-0 z-20 bg-white/95 dark:bg-black/95 backdrop-blur-md px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/growth')}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeftIcon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
          </button>
          <div>
            <h1 className="font-extrabold text-base sm:text-lg leading-tight text-slate-900 dark:text-white">
              Spiritual Journal & Faith Blog
            </h1>
            <div className="text-xs text-slate-500 font-medium">Personal Quiet Time, Testimonies & Reflections</div>
          </div>
        </div>

        <Button
          onClick={() => setShowNewModal(true)}
          className="rounded-full px-4 py-2 text-xs font-bold bg-[#101B36] text-white dark:bg-white dark:text-black flex items-center gap-1.5 shadow-sm"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Write Reflection</span>
        </Button>
      </div>

      {copiedShare && (
        <div className="bg-emerald-500 text-white text-xs font-semibold py-1.5 px-4 text-center">
          Reflection link copied to clipboard!
        </div>
      )}

      {/* Entries List (Blog Articles) */}
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
        {entries.map((entry) => (
          <Card
            key={entry.id}
            className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all group"
          >
            {/* Blog Cover Image Banner */}
            {entry.image && (
              <div
                onClick={() => setSelectedEntry(entry)}
                className="w-full h-52 sm:h-64 relative cursor-pointer overflow-hidden bg-slate-900"
              >
                <img
                  src={entry.image}
                  alt={entry.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                {/* Overlaid Scripture Badge */}
                {entry.passage && (
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold bg-black/60 backdrop-blur-md text-white border border-white/20 flex items-center gap-1.5">
                    <BookOpenIcon className="w-3.5 h-3.5 text-[#1d9bf0]" />
                    <span>{entry.passage}</span>
                  </div>
                )}

                {/* Overlaid Bottom Title on Image */}
                <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <span>{entry.date}</span>
                    <span>·</span>
                    <span>{entry.readTime || '3 min read'}</span>
                  </div>
                  <h2 className="font-extrabold text-lg sm:text-2xl leading-tight line-clamp-2">
                    {entry.title}
                  </h2>
                </div>
              </div>
            )}

            {/* Post Details & Body */}
            <div className="p-5 sm:p-6 space-y-4">
              {/* Author Row */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 flex-wrap gap-2">
                <div className="flex items-center gap-2.5">
                  {entry.authorAvatar ? (
                    <img
                      src={entry.authorAvatar}
                      alt={entry.author || 'Author'}
                      className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                    />
                  ) : (
                    <UserCircleIcon className="w-8 h-8 text-slate-400" />
                  )}
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                      {entry.author || 'Fellowship Member'}
                    </div>
                    {entry.authorRole && (
                      <div className="text-[11px] text-slate-400">{entry.authorRole}</div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleShareEntry(entry)}
                    className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
                    title="Share reflection"
                  >
                    <ShareIcon className="w-4 h-4" />
                  </button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedEntry(entry)}
                    className="rounded-full px-4 py-1.5 text-xs font-bold"
                  >
                    Read Full Blog
                  </Button>
                </div>
              </div>

              {/* Subtitle / Key Takeaway */}
              {entry.subtitle && (
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 leading-relaxed italic border-l-2 border-[#1d9bf0] pl-3">
                  &ldquo;{entry.subtitle}&rdquo;
                </p>
              )}

              {/* Content Preview */}
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line line-clamp-4">
                {entry.content}
              </p>

              {/* Tags & Read Time */}
              <div className="flex items-center justify-between flex-wrap gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap gap-1.5">
                  {entry.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                  <ClockIcon className="w-3.5 h-3.5" />
                  <span>{entry.readTime || '3 min read'}</span>
                </div>
              </div>
            </div>
          </Card>
        ))}

        {entries.length === 0 && (
          <div className="py-16 px-4 text-center">
            <BookOpenIcon className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
            <h4 className="font-bold text-base text-slate-800 dark:text-slate-200 mb-1">
              No journal reflections yet
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
              Write and preserve your first quiet time devotion, prayer journal, or cell group reflection.
            </p>
            <Button
              onClick={() => setShowNewModal(true)}
              className="rounded-full px-5 py-2 font-bold bg-[#101B36] dark:bg-white text-white dark:text-black cursor-pointer shadow-sm"
            >
              Write New Reflection
            </Button>
          </div>
        )}
      </div>

      {/* Read Full Reflection / Blog Modal */}
      {selectedEntry && (
        <Modal
          isOpen={Boolean(selectedEntry)}
          onClose={() => setSelectedEntry(null)}
          title={selectedEntry.title}
          maxWidth="3xl"
        >
          <div className="space-y-5 pt-2 max-h-[75vh] overflow-y-auto pr-1">
            {/* Hero Image */}
            {selectedEntry.image && (
              <div className="w-full h-56 sm:h-72 rounded-2xl overflow-hidden relative shadow-md">
                <img
                  src={selectedEntry.image}
                  alt={selectedEntry.title}
                  className="w-full h-full object-cover"
                />
                {selectedEntry.passage && (
                  <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-black/75 backdrop-blur-md text-white border border-white/20 flex items-center gap-1.5">
                    <BookOpenIcon className="w-3.5 h-3.5 text-[#1d9bf0]" />
                    <span>{selectedEntry.passage}</span>
                  </div>
                )}
              </div>
            )}

            {/* Author & Date Bar */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                {selectedEntry.authorAvatar ? (
                  <img
                    src={selectedEntry.authorAvatar}
                    alt={selectedEntry.author || 'Author'}
                    className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                  />
                ) : (
                  <UserCircleIcon className="w-9 h-9 text-slate-400" />
                )}
                <div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white">
                    {selectedEntry.author || 'Fellowship Member'}
                  </div>
                  <div className="text-xs text-slate-500">
                    {selectedEntry.authorRole || 'Fellowship Member'} · {selectedEntry.date}
                  </div>
                </div>
              </div>

              <Badge variant="primary" className="rounded-full px-3 py-1 font-bold text-xs">
                {selectedEntry.readTime || '3 min read'}
              </Badge>
            </div>

            {/* Scripture Anchor */}
            {selectedEntry.passage && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs sm:text-sm font-serif italic text-amber-900 dark:text-amber-200">
                Scripture Anchor: {selectedEntry.passage}
              </div>
            )}

            {/* Full Body Text */}
            <div className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line space-y-3 font-normal">
              {selectedEntry.content}
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              {selectedEntry.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  #{tag}
                </span>
              ))}
            </div>

            {/* Close / Action */}
            <div className="flex justify-end pt-2">
              <Button
                variant="primary"
                onClick={() => setSelectedEntry(null)}
                className="rounded-full px-6 py-2 text-xs font-bold"
              >
                Close Reflection
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* New Blog Reflection Composer Modal */}
      <Modal
        isOpen={showNewModal}
        onClose={() => setShowNewModal(false)}
        title="Write Faith Reflection & Blog Post"
        maxWidth="2xl"
      >
        <form onSubmit={handleCreateEntry} className="space-y-4 pt-2 max-h-[75vh] overflow-y-auto pr-1">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Article Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Navigating Workplace Ethics with Christlike Courage"
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-[#1d9bf0]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Subtitle / Key Takeaway (Optional)
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="A brief 1-line summary that hooks the reader"
              className="w-full px-4 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-[#1d9bf0]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Scripture Passage Anchor
            </label>
            <input
              type="text"
              value={passage}
              onChange={(e) => setPassage(e.target.value)}
              placeholder="e.g. Daniel 6:10, Romans 12:1-2"
              className="w-full px-4 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-[#1d9bf0]"
            />
          </div>

          {/* Select Blog Cover Image */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Featured Blog Cover Image
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-2">
              {PRESET_IMAGES.map((preset) => (
                <div
                  key={preset.label}
                  onClick={() => {
                    setSelectedImage(preset.url);
                    setCustomImageUrl('');
                  }}
                  className={`h-20 rounded-xl overflow-hidden relative cursor-pointer border-2 transition ${
                    selectedImage === preset.url && !customImageUrl
                      ? 'border-[#1d9bf0] ring-2 ring-[#1d9bf0]/30'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 flex items-end p-1.5">
                    <span className="text-[10px] font-bold text-white truncate">{preset.label}</span>
                  </div>
                </div>
              ))}
            </div>
            <input
              type="text"
              value={customImageUrl}
              onChange={(e) => setCustomImageUrl(e.target.value)}
              placeholder="Or paste custom image URL (Unsplash, etc.)..."
              className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-[#1d9bf0]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Blog Reflection Content
            </label>
            <textarea
              required
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your spiritual reflection, practical cell discussion lessons, and testimonies..."
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-[#1d9bf0] resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tagsStr}
              onChange={(e) => setTagsStr(e.target.value)}
              placeholder="Faith, Discipleship, Career, Cell Group"
              className="w-full px-4 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:border-[#1d9bf0]"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Button
              variant="outline"
              type="button"
              onClick={() => setShowNewModal(false)}
              className="rounded-full px-5 py-2 text-xs font-bold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="rounded-full px-6 py-2 text-xs font-bold bg-[#101B36] text-white dark:bg-white dark:text-black"
            >
              Publish Reflection
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
