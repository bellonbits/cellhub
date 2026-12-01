import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { ShareIcon, LinkIcon, CheckIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { videosApi } from '../../services/videosApi';

interface VideoShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoId: string;
  videoTitle: string;
}

export const VideoShareModal: React.FC<VideoShareModalProps> = ({
  isOpen,
  onClose,
  videoId,
  videoTitle,
}) => {
  const [copied, setCopied] = useState(false);
  const [sharedTarget, setSharedTarget] = useState<string | null>(null);

  const videoUrl = `${window.location.origin}/videos/${videoId}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(videoUrl);
      setCopied(true);
      await videosApi.shareVideo(videoId, 'DIRECT');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleShareToTarget = async (targetType: 'COMMUNITY' | 'CELL') => {
    try {
      await videosApi.shareVideo(videoId, targetType);
      setSharedTarget(targetType);
      setTimeout(() => {
        setSharedTarget(null);
        onClose();
      }, 1200);
    } catch {
      // Ignore
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Share Fellowship Video">
      <div className="space-y-5 p-2">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Share <span className="font-semibold text-slate-800 dark:text-slate-200">"{videoTitle}"</span> with your Christian community or fellowship group.
        </p>

        {/* Copy Direct Link */}
        <div className="flex items-center gap-2 p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
          <input
            type="text"
            readOnly
            value={videoUrl}
            className="flex-1 bg-transparent text-xs text-slate-700 dark:text-slate-300 focus:outline-none px-2 select-all"
          />
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101B36] text-white text-xs font-bold hover:bg-[#1A2B56] transition cursor-pointer"
          >
            {copied ? <CheckIcon className="w-3.5 h-3.5" /> : <LinkIcon className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        {/* Share Options */}
        <div className="space-y-2 pt-2">
          <button
            onClick={() => handleShareToTarget('COMMUNITY')}
            className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition cursor-pointer text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-950/40 text-[#1d9bf0] flex items-center justify-center">
                <UserGroupIcon className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  Share to My Community
                </span>
                <span className="text-[11px] text-slate-500">Post directly to your youth community wall</span>
              </div>
            </div>
            {sharedTarget === 'COMMUNITY' && <CheckIcon className="w-4 h-4 text-emerald-500" />}
          </button>

          <button
            onClick={() => handleShareToTarget('CELL')}
            className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition cursor-pointer text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center">
                <ShareIcon className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  Share to Cell Group
                </span>
                <span className="text-[11px] text-slate-500">Send for weekly cell fellowship discussion</span>
              </div>
            </div>
            {sharedTarget === 'CELL' && <CheckIcon className="w-4 h-4 text-emerald-500" />}
          </button>
        </div>
      </div>
    </Modal>
  );
};
