import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HandRaisedIcon, PlusIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { HandRaisedIcon as HandRaisedSolid } from '@heroicons/react/24/solid';
import { useStore } from '../../store/useStore';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Avatar } from '../../components/ui/Avatar';

export const PrayerWallPage: React.FC = () => {
  const navigate = useNavigate();
  const { posts, togglePrayPost, createPost, isLoggedIn, openAuthModal } = useStore();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('Spiritual Growth');

  const categories = ['All', 'Spiritual Growth', 'Campus Outreach', 'Health & Healing', 'Family & Community', 'Career & Guidance'];

  const prayerPosts = posts.filter((p) => p.category === 'Prayer Request');

  const handlePrayerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    const fullText = newTitle.trim() ? `${newTitle.trim()}\n\n${newContent.trim()}` : newContent.trim();
    createPost(fullText, 'Prayer Request');
    setNewTitle('');
    setNewContent('');
    setShowSubmitModal(false);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-amber-500 font-bold text-xs uppercase tracking-wider mb-1">
            <HandRaisedIcon className="w-4 h-4" />
            <span>Community Prayer Wall</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">Bear One Another's Burdens</h2>
          <p className="text-xs text-slate-500 mt-1">
            Stand in fellowship and intercession with brothers and sisters across all youth cells.
          </p>
        </div>

        <Button
          onClick={() => {
            if (!isLoggedIn) {
              openAuthModal('You have to be logged in to request prayer.');
              return;
            }
            setShowSubmitModal(true);
          }}
          className="shrink-0 whitespace-nowrap rounded-full px-5 py-2.5 font-bold shadow-sm bg-[#101B36] dark:bg-white text-white dark:text-black flex items-center gap-2 self-start sm:self-center cursor-pointer"
        >
          <PlusIcon className="w-4 h-4 shrink-0 stroke-[2.5]" />
          <span className="whitespace-nowrap">Request Prayer</span>
        </Button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`text-xs px-3 py-1.5 rounded-full font-semibold transition cursor-pointer whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-[#101B36] text-white dark:bg-white dark:text-black'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Prayer Request Cards Grid */}
      <div className="space-y-4">
        {prayerPosts.map((post) => (
          <Card key={post.id} className="p-5 space-y-3 hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/profile/${post.handle.replace(/^@/, '')}`);
                }}
                className="flex items-center gap-3 cursor-pointer group"
              >
                <Avatar src={post.avatar} name={post.author} size="sm" className="group-hover:ring-2 group-hover:ring-amber-500 transition" />
                <div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white group-hover:underline">{post.author}</div>
                  <div className="text-xs text-slate-400">{post.handle} · {post.time}</div>
                </div>
              </div>
              <Badge variant="warning">Prayer Request</Badge>
            </div>

            <p
              onClick={() => navigate(`/prayer/${post.id}`)}
              className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed cursor-pointer hover:text-slate-900 dark:hover:text-white transition"
            >
              {post.content}
            </p>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <div
                onClick={() => navigate(`/prayer/${post.id}`)}
                className="text-xs text-slate-500 font-medium cursor-pointer hover:underline"
              >
                {post.prayers} believers praying · {post.replies || 0} encouragements
              </div>

              <Button
                size="sm"
                variant={post.prayed ? 'primary' : 'outline'}
                onClick={() => togglePrayPost(post.id)}
                className={`rounded-full px-4 font-bold shrink-0 ${
                  post.prayed ? 'bg-amber-500 hover:bg-amber-600 text-white border-transparent' : 'hover:border-amber-500 hover:text-amber-500'
                }`}
              >
                {post.prayed ? (
                  <>
                    <HandRaisedSolid className="w-4 h-4 text-white" />
                    <span>I'm Praying</span>
                  </>
                ) : (
                  <>
                    <HandRaisedIcon className="w-4 h-4" />
                    <span>Join in Prayer</span>
                  </>
                )}
              </Button>
            </div>
          </Card>
        ))}

        {prayerPosts.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-sm text-slate-500">No prayer requests posted yet. Click above to share one.</p>
          </div>
        )}
      </div>

      {/* New Prayer Request Modal */}
      <Modal isOpen={showSubmitModal} onClose={() => setShowSubmitModal(false)} title="Submit a Prayer Request">
        <form onSubmit={handlePrayerSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Title or Summary (Optional)
            </label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Guidance for upcoming exams"
              className="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none focus:border-[#1d9bf0]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              How can we pray with you?
            </label>
            <textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              rows={4}
              required
              placeholder="Share your prayer need with compassion and faith..."
              className="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none focus:border-[#1d9bf0] resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Category
            </label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 outline-none"
            >
              <option>Spiritual Growth</option>
              <option>Campus Outreach</option>
              <option>Health & Healing</option>
              <option>Family & Community</option>
              <option>Career & Guidance</option>
            </select>
          </div>

          <Button type="submit" className="w-full bg-[#101B36] dark:bg-white text-white dark:text-black">
            Submit Prayer Request
          </Button>
        </form>
      </Modal>
    </div>
  );
};
