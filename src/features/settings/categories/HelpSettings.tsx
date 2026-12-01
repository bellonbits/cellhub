import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SettingsCategoryHeader } from '../components/SettingsCategoryHeader';
import { SettingsGroup } from '../components/SettingsGroup';
import { SettingsRow } from '../components/SettingsRow';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import {
  QuestionMarkCircleIcon,
  EnvelopeIcon,
  ExclamationCircleIcon,
  ShieldCheckIcon,
  BookOpenIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

export const HelpSettings: React.FC = () => {
  const navigate = useNavigate();
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [supportMessage, setSupportMessage] = useState('');
  const [supportSubmitted, setSupportSubmitted] = useState(false);

  const handleSubmitSupport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;
    setSupportSubmitted(true);
    setTimeout(() => {
      setSupportSubmitted(false);
      setShowSupportModal(false);
      setShowReportModal(false);
      setSupportMessage('');
    }, 2000);
  };

  return (
    <div className="flex-1 pb-16">
      <SettingsCategoryHeader
        title="Help and support"
        description="Help centre, contact support, report a problem, and safety centre."
        showBackButton
      />

      <div className="space-y-6">
        {/* Support & Contact */}
        <SettingsGroup title="Support Resources" description="Get help with your account, fellowship groups, or technical issues">
          <SettingsRow
            title="Contact CELLHUB Support"
            description="Send a message to our fellowship care and pastoral support team"
            icon={EnvelopeIcon}
            onClick={() => setShowSupportModal(true)}
            showChevron
          />
          <SettingsRow
            title="Report a problem or glitch"
            description="Submit technical logs and report unexpected behavior in the app"
            icon={ExclamationCircleIcon}
            onClick={() => setShowReportModal(true)}
            showChevron
          />
        </SettingsGroup>

        {/* Safety & Guidelines */}
        <SettingsGroup title="Safety & Guidelines" description="Understand our fellowship rules and Christian youth safety baselines">
          <SettingsRow
            title="Community Guidelines"
            description="Christ-centered standards for prayer requests, testimonies, and fellowship circles"
            icon={BookOpenIcon}
            onClick={() => navigate('/guidelines')}
            showChevron
          />
          <SettingsRow
            title="Fellowship Safety Centre"
            description="How CELLHUB keeps youth cells safe, verified, and free from harm"
            icon={ShieldCheckIcon}
            onClick={() => navigate('/safety')}
            showChevron
          />
          <SettingsRow
            title="Privacy Policy"
            description="Learn how your prayer requests, messages, and personal data are protected"
            onClick={() => navigate('/privacy')}
            showChevron
          />
        </SettingsGroup>
      </div>

      {/* Contact Support Modal */}
      <Modal isOpen={showSupportModal} onClose={() => setShowSupportModal(false)} title="Contact Fellowship Support" maxWidth="sm">
        <form onSubmit={handleSubmitSupport} className="space-y-4 pt-2">
          <p className="text-xs text-slate-500 leading-relaxed">
            Our team is here to assist with account questions, pastoral care, or cell coordination issues.
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              How can we assist you?
            </label>
            <textarea
              rows={4}
              required
              value={supportMessage}
              onChange={(e) => setSupportMessage(e.target.value)}
              placeholder="Describe your issue or pastoral question in detail..."
              className="w-full p-3.5 rounded-2xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 outline-none focus:border-[#1d9bf0] resize-none"
            />
          </div>

          {supportSubmitted && (
            <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4 shrink-0" />
              <span>Thank you! Your message has been sent to support.</span>
            </div>
          )}

          <div className="pt-2 flex flex-col gap-2">
            <Button
              type="submit"
              disabled={supportSubmitted}
              className="w-full py-2.5 rounded-full font-bold shadow-md bg-[#101B36] text-white cursor-pointer"
            >
              Submit Message
            </Button>
            <button
              type="button"
              onClick={() => setShowSupportModal(false)}
              className="text-xs text-slate-500 hover:text-slate-700 py-1 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Report Bug Modal */}
      <Modal isOpen={showReportModal} onClose={() => setShowReportModal(false)} title="Report a Technical Issue" maxWidth="sm">
        <form onSubmit={handleSubmitSupport} className="space-y-4 pt-2">
          <p className="text-xs text-slate-500 leading-relaxed">
            Please let us know what happened so our engineering team can investigate and fix it.
          </p>

          <div>
            <textarea
              rows={4}
              required
              value={supportMessage}
              onChange={(e) => setSupportMessage(e.target.value)}
              placeholder="What went wrong? Steps to reproduce the issue..."
              className="w-full p-3.5 rounded-2xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 outline-none focus:border-[#1d9bf0] resize-none"
            />
          </div>

          {supportSubmitted && (
            <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4 shrink-0" />
              <span>Issue report received. Thank you for helping improve CELLHUB!</span>
            </div>
          )}

          <div className="pt-2 flex flex-col gap-2">
            <Button
              type="submit"
              disabled={supportSubmitted}
              className="w-full py-2.5 rounded-full font-bold shadow-md bg-[#101B36] text-white cursor-pointer"
            >
              Send Bug Report
            </Button>
            <button
              type="button"
              onClick={() => setShowReportModal(false)}
              className="text-xs text-slate-500 hover:text-slate-700 py-1 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
