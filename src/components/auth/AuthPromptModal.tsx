import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { LockClosedIcon, SparklesIcon } from '@heroicons/react/24/outline';

export const AuthPromptModal: React.FC = () => {
  const navigate = useNavigate();
  const { authModalOpen, authModalMessage, closeAuthModal } = useStore();

  const handleGoLogin = () => {
    closeAuthModal();
    navigate('/login');
  };

  return (
    <Modal isOpen={authModalOpen} onClose={closeAuthModal} maxWidth="sm">
      <div className="text-center py-2 space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[#1d9bf0]/10 text-[#1d9bf0] mx-auto flex items-center justify-center shadow-inner">
          <LockClosedIcon className="w-7 h-7" />
        </div>

        <div>
          <h3 className="font-extrabold text-xl text-slate-900 dark:text-white">
            Log in to continue
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
            {authModalMessage || 'You have to be logged in to use this feature.'}
          </p>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2.5 text-left border border-slate-100 dark:border-slate-800">
          <SparklesIcon className="w-5 h-5 text-[#1d9bf0] shrink-0" />
          <span>
            Connect with your fellowship cell, pray with believers, like, repost, and bookmark inspiring posts.
          </span>
        </div>

        <div className="pt-2 flex flex-col gap-2.5">
          <Button
            onClick={handleGoLogin}
            className="w-full py-3 rounded-full font-bold shadow-md bg-[#101B36] hover:bg-[#1A2B56] text-white cursor-pointer"
          >
            Log in or Register
          </Button>
          <button
            onClick={closeAuthModal}
            className="text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 py-1.5 cursor-pointer transition"
          >
            Continue browsing as guest
          </button>
        </div>
      </div>
    </Modal>
  );
};
