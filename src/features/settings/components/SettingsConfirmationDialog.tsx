import React from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

export interface SettingsConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  isLoading?: boolean;
  children?: React.ReactNode;
}

export const SettingsConfirmationDialog: React.FC<SettingsConfirmationDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  destructive = false,
  isLoading = false,
  children
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="sm">
      <div className="text-center py-2 space-y-4">
        <div
          className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center shadow-inner ${
            destructive
              ? 'bg-rose-500/10 text-rose-500'
              : 'bg-amber-500/10 text-amber-500'
          }`}
        >
          <ExclamationTriangleIcon className="w-7 h-7" />
        </div>

        <div>
          <h3 className="font-extrabold text-xl text-slate-900 dark:text-white">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
            {description}
          </p>
        </div>

        {children && <div className="text-left pt-1">{children}</div>}

        <div className="pt-3 flex flex-col gap-2.5">
          <Button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`w-full py-3 rounded-full font-bold shadow-md cursor-pointer ${
              destructive
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-[#101B36] hover:bg-[#1A2B56] text-white'
            }`}
          >
            {isLoading ? 'Processing...' : confirmText}
          </Button>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 py-1.5 cursor-pointer transition disabled:opacity-50"
          >
            {cancelText}
          </button>
        </div>
      </div>
    </Modal>
  );
};
