import React from 'react';
import { useStore } from '../../store/useStore';
import { Tabs } from '../../components/ui/Tabs';
import { PostComposer } from './PostComposer';
import { PostCard } from './PostCard';
import { BibleReader } from '../bible/BibleReader';
import { VideoFeedPreview } from '../videos/VideoFeedPreview';

export const FeedPage: React.FC = () => {
  const { posts, activeFeedTab, setActiveFeedTab } = useStore();

  const tabs = ['For you', 'Following', 'Bible', 'Scripture', 'Prayer', 'Testimonies', 'Cells'];

  const filteredPosts = posts.filter((post) => {
    if (activeFeedTab === 'For you' || activeFeedTab === 'Following') return true;
    if (activeFeedTab === 'Scripture') return post.category === 'Scripture';
    if (activeFeedTab === 'Prayer') return post.category === 'Prayer Request';
    if (activeFeedTab === 'Testimonies') return post.category === 'Testimony';
    if (activeFeedTab === 'Cells') return post.category === 'Cell Group';
    return true;
  });

  return (
    <div>
      {/* Top sticky tab bar */}
      <div className="sticky top-0 sm:top-0 z-20 bg-white/90 dark:bg-black/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <Tabs tabs={tabs} activeTab={activeFeedTab} onChange={setActiveFeedTab} />
      </div>

      {/* Bible Tab View */}
      {activeFeedTab === 'Bible' ? (
        <BibleReader />
      ) : (
        <>
          {/* Composer */}
          <PostComposer />

          {/* Videos Preview in Feed */}
          {activeFeedTab === 'For you' && <VideoFeedPreview />}

          {/* Post List */}
          <div>
            {filteredPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}

            {filteredPosts.length === 0 && (
              <div className="py-12 px-4 text-center">
                <h4 className="font-bold text-base text-slate-800 dark:text-slate-200 mb-1">
                  No posts in {activeFeedTab} yet
                </h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Be the first to share an encouragement, prayer request, or scripture with the fellowship.
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
