import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../../../components/ui/Button';

export interface SettingsSaveBarProps {
  isDirty: boolean;
  isSaving: boolean;
  onSave: () => void;
  onCancel: () => void;
  saveText?: string;
  cancelText?: string;
  message?: string;
}

export const SettingsSaveBar: React.FC<SettingsSaveBarProps> = ({
  isDirty,
  isSaving,
  onSave,
  onCancel,
  saveText = 'Save changes',
  cancelText = 'Discard',
  message = 'Unsaved changes'
}) => {
  return (
    <AnimatePresence>
      {isDirty && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.18 }}
          className="sticky bottom-4 z-30 mx-4 sm:mx-6 p-3 sm:p-4 rounded-3xl bg-slate-900/95 dark:bg-slate-800/95 text-white backdrop-blur-md shadow-2xl border border-white/10 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2 pl-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xs sm:text-sm font-semibold">{message}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSaving}
              className="px-4 py-2 rounded-full text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer disabled:opacity-50"
            >
              {cancelText}
            </button>
            <Button
              type="button"
              size="sm"
              onClick={onSave}
              disabled={isSaving}
              className="rounded-full px-5 py-2 text-xs font-bold bg-[#1d9bf0] hover:bg-[#1a8cd8] text-white shadow-md cursor-pointer"
            >
              {isSaving ? 'Saving...' : saveText}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
