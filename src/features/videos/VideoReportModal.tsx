import React, { useState } from 'react';
import { Modal } from '../../components/ui/Modal';
import { FlagIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { videosApi } from '../../services/videosApi';

interface VideoReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoId: string;
}

const REPORT_REASONS = [
  'Sexually explicit or inappropriate content',
  'Violence, threats, or harmful behavior',
  'Non-Christian promotional spam or scams',
  'Harassment, bullying, or targeted unkindness',
  'Misleading or harmful religious impersonation',
  'Other violation of Christian Community Guidelines',
];

export const VideoReportModal: React.FC<VideoReportModalProps> = ({
  isOpen,
  onClose,
  videoId,
}) => {
  const [selectedReason, setSelectedReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      setError(null);
      await videosApi.reportVideo(videoId, selectedReason, details.trim() || undefined);
      setIsSubmitted(true);
      setTimeout(() => {
        setIsSubmitted(false);
        onClose();
      }, 2000);
    } catch (err: any) {
      setError(err?.message || 'Failed to submit report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Report Inappropriate Video">
      {isSubmitted ? (
        <div className="py-8 text-center flex flex-col items-center">
          <CheckCircleIcon className="w-12 h-12 text-emerald-500 mb-3" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Report Submitted</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
            Thank you for helping protect the purity and spiritual safety of the CELLHUB fellowship.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 p-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Reports are immediately reviewed by our Christian moderation team. Please select the primary reason:
          </p>

          {error && <div className="text-xs text-rose-500">{error}</div>}

          <div className="space-y-2">
            {REPORT_REASONS.map((reason) => (
              <label
                key={reason}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                  selectedReason === reason
                    ? 'border-[#1d9bf0] bg-blue-50/50 dark:bg-blue-950/20 text-slate-900 dark:text-white font-medium'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <input
                  type="radio"
                  name="reportReason"
                  checked={selectedReason === reason}
                  onChange={() => setSelectedReason(reason)}
                  className="accent-[#1d9bf0]"
                />
                <span>{reason}</span>
              </label>
            ))}
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
              Additional Details (Optional)
            </label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Provide any specific context or timestamps that help reviewers..."
              rows={3}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1d9bf0]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
