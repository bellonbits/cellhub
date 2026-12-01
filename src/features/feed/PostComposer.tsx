import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { PhotoIcon, BookOpenIcon, SparklesIcon, XMarkIcon, VideoCameraIcon } from '@heroicons/react/24/outline';
import { useStore } from '../../store/useStore';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';

export const PostComposer: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, createPost, isLoggedIn } = useStore();
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<'Testimony' | 'Prayer Request' | 'Scripture' | 'Cell Group' | 'General'>('Testimony');
  const [image, setImage] = useState<string | undefined>();

  const categories = ['Testimony', 'Prayer Request', 'Scripture', 'Cell Group', 'General'] as const;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    if (!content.trim()) return;
    createPost(content, category, image);
    setContent('');
    setImage(undefined);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setImage(uploadEvent.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="border-b border-slate-200 dark:border-slate-800 p-4 sm:p-5">
      <form onSubmit={handleSubmit} className="flex gap-3">
        <Avatar src={isLoggedIn ? currentUser.avatar : undefined} name={isLoggedIn ? currentUser.name : 'Guest'} size="md" />

        <div className="flex-1 space-y-3">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            placeholder={
              isLoggedIn
                ? 'Share a testimony, prayer request, or scripture...'
                : 'Sign in to share a testimony, prayer request, or scripture...'
            }
            className="w-full bg-transparent text-sm sm:text-base outline-none resize-none placeholder:text-slate-400 text-slate-900 dark:text-slate-100"
          />

          {image && (
            <div className="relative rounded-xl overflow-hidden max-h-48 border border-slate-200 dark:border-slate-800">
              <img src={image} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setImage(undefined)}
                className="absolute top-2 right-2 p-1 rounded-full bg-black/60 text-white hover:bg-black text-xs cursor-pointer"
                aria-label="Remove image"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Category selection */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`text-xs px-2.5 py-1 rounded-full font-medium transition cursor-pointer shrink-0 ${
                  category === cat
                    ? 'bg-[#101B36] text-white dark:bg-white dark:text-black font-bold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Toolbar and submit button */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1 text-[#1d9bf0]">
              <label className="p-2 rounded-full hover:bg-[#1d9bf0]/10 cursor-pointer transition" title="Add Image">
                <PhotoIcon className="w-5 h-5" />
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>

              <Link
                to="/videos/upload"
                className="p-2 rounded-full hover:bg-[#1d9bf0]/10 cursor-pointer transition text-[#1d9bf0]"
                title="Share Video Testimony"
              >
                <VideoCameraIcon className="w-5 h-5" />
              </Link>

              <button
                type="button"
                onClick={() => setContent((prev) => prev ? `${prev} (Philippians 4:6-7)` : 'Philippians 4:6-7 — Do not be anxious about anything...')}
                className="p-2 rounded-full hover:bg-[#1d9bf0]/10 cursor-pointer transition"
                title="Add Scripture"
              >
                <BookOpenIcon className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => setCategory('Prayer Request')}
                className="p-2 rounded-full hover:bg-[#1d9bf0]/10 cursor-pointer transition text-xs font-semibold px-2"
                title="Prayer Request"
              >
                <SparklesIcon className="w-4 h-4 inline mr-1" />
                Prayer
              </button>
            </div>

            <Button
              type="submit"
              size="sm"
              disabled={!content.trim()}
              className="bg-[#101B36] dark:bg-white text-white dark:text-black hover:opacity-90 px-4"
            >
              Post
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
