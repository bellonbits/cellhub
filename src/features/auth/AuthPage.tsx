import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  EyeIcon,
  EyeSlashIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { useStore } from '../../store/useStore';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, registerAccount, continueAsGuest } = useStore();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitted, setForgotSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegisterMode) {
      if (!name.trim() || !identifier.trim()) return;
      registerAccount(name.trim(), identifier.trim());
      navigate('/');
    } else {
      const clean = identifier.trim().toLowerCase().replace(/^@/, '');
      if (clean === 'admin' || clean === 'admin@cellhub.org') {
        login('admin', { name: 'CellHub Admin', handle: '@admin', role: 'System Admin' });
      } else if (clean === 'gatitudev' || clean === 'peter.gatitu@cellhub.org') {
        login('gatitudev');
      } else {
        login(clean, { name: clean, handle: `@${clean}` });
      }
      navigate('/');
    }
  };

  const handleGuest = () => {
    continueAsGuest();
    navigate('/');
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotSubmitted(true);
    setTimeout(() => {
      setForgotSubmitted(false);
      setShowForgotModal(false);
      setForgotEmail('');
    }, 2500);
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-white dark:bg-black select-none">
      {/* Left Panel: Clean Centered Login Form (Matching Image 1:1) */}
      <div className="w-full lg:w-[50%] min-h-screen flex flex-col justify-between p-6 sm:p-10 lg:p-16 xl:p-20 bg-white dark:bg-black">
        {/* Top Spacer or Small Logo */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="CellHub" className="w-9 h-9 object-contain" />
            <span className="font-extrabold text-lg text-slate-900 dark:text-white tracking-tight">CellHub</span>
          </div>
          <button
            onClick={handleGuest}
            className="text-xs font-semibold text-slate-500 hover:text-black dark:hover:text-white transition cursor-pointer"
          >
            Skip for now
          </button>
        </div>

        {/* Center Main Form */}
        <div className="max-w-[400px] w-full mx-auto my-auto py-8">
          {/* Mobile Illustration Badge with Interlocked Hands */}
          <div className="block lg:hidden text-center mb-6">
            <div className="inline-flex items-center justify-center p-3 sm:p-4 rounded-3xl bg-[#F2F8F4] dark:bg-[#0E1A14] border border-[#E3EFE7] dark:border-slate-800 shadow-2xs">
              <img
                src="/community-hands.png"
                alt="CellHub Fellowship Unity"
                className="w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-xs"
              />
            </div>
          </div>

          {/* Header Title */}
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {isRegisterMode ? 'Create account' : 'Welcome back!'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed max-w-xs mx-auto">
              {isRegisterMode
                ? 'Join your local fellowship cell and walk together in faith.'
                : "Simplify your spiritual walk and connect with CellHub's community. Get started for free."}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegisterMode && (
              <div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-6 py-3.5 rounded-full border border-slate-300 dark:border-slate-700 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-black dark:focus:border-white transition"
                />
              </div>
            )}

            {/* Username / Identifier Input (Exact Pill from Image) */}
            <div>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Username"
                className="w-full px-6 py-3.5 rounded-full border border-slate-300 dark:border-slate-700 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-black dark:focus:border-white transition"
              />
            </div>

            {/* Password Input with Eye Slash Icon (Exact Pill from Image) */}
            <div>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full pl-6 pr-12 py-3.5 rounded-full border border-slate-300 dark:border-slate-700 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-black dark:focus:border-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeSlashIcon className="w-4 h-4 stroke-[1.8]" />
                  ) : (
                    <EyeIcon className="w-4 h-4 stroke-[1.8]" />
                  )}
                </button>
              </div>

              {/* Forgot Password Right-Aligned Link (Exact from Image) */}
              {!isRegisterMode && (
                <div className="text-right mt-2 pr-1">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-black dark:hover:text-white transition cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}
            </div>

            {/* Solid Black Login Pill Button (Exact from Image) */}
            <div className="pt-2">
              <Button
                type="submit"
                className="w-full py-3.5 rounded-full bg-black hover:bg-slate-900 dark:bg-white dark:text-black dark:hover:bg-slate-100 text-white font-bold text-sm shadow-sm transition-all active:scale-[0.99] cursor-pointer"
              >
                {isRegisterMode ? 'Register' : 'Login'}
              </Button>
            </div>
          </form>

          {/* Divider: "or continue with" (Exact from Image) */}
          <div className="relative my-7 flex items-center justify-center">
            <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
            <span className="bg-white dark:bg-black px-4 text-xs text-slate-400 font-medium shrink-0">
              or continue with
            </span>
            <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
          </div>

          {/* Circular Social Auth Buttons (Exact from Image: Google G, Apple Logo, Facebook/Fellowship in black circles) */}
          <div className="flex items-center justify-center gap-4">
            {/* Google Icon Circle */}
            <button
              type="button"
              onClick={() => {
                login('gatitudev');
                navigate('/');
              }}
              className="w-11 h-11 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center hover:opacity-85 transition cursor-pointer font-bold text-base shadow-xs"
              title="Continue with Google"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
              </svg>
            </button>

            {/* Apple Logo Circle */}
            <button
              type="button"
              onClick={() => {
                login('gracew');
                navigate('/');
              }}
              className="w-11 h-11 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center hover:opacity-85 transition cursor-pointer shadow-xs"
              title="Continue with Apple"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.62-.75 1.04-1.8 0.92-2.84-.9.04-1.99.6-2.64 1.36-.57.66-.99 1.72-.88 2.74 1.01.08 2.03-.51 2.6-1.26z" />
              </svg>
            </button>

            {/* Fellowship / Community Circle */}
            <button
              type="button"
              onClick={() => {
                login('jordan');
                navigate('/');
              }}
              className="w-11 h-11 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center hover:opacity-85 transition cursor-pointer font-bold text-base shadow-xs"
              title="Continue with CellHub ID"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </button>
          </div>

          {/* Bottom Switcher: Not a member? Register now (Exact from Image) */}
          <div className="text-center mt-10">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isRegisterMode ? 'Already a member?' : 'Not a member?'}{' '}
            </span>
            <button
              type="button"
              onClick={() => setIsRegisterMode(!isRegisterMode)}
              className="text-xs font-bold text-slate-900 dark:text-white hover:underline cursor-pointer"
            >
              {isRegisterMode ? 'Login' : 'Register now'}
            </button>
          </div>
        </div>

        {/* Footer Note */}
        <div className="text-center text-[11px] text-slate-400">
          © 2026 CellHub Christian Fellowship Platform
        </div>
      </div>

      {/* Right Panel: Pale Green Card with African Youth & Meditation Illustration (Exact from Image 1:1) */}
      <div className="w-full lg:w-[50%] p-4 sm:p-6 lg:p-10 xl:p-12 flex items-center justify-center bg-white dark:bg-black">
        <div className="w-full h-full max-w-[560px] min-h-[580px] lg:min-h-[640px] rounded-[36px] sm:rounded-[44px] bg-[#F2F8F4] dark:bg-[#0E1A14] border border-[#E3EFE7] dark:border-slate-800/80 p-8 sm:p-12 flex flex-col justify-between items-center relative overflow-hidden shadow-xs">
          
          {/* Subtle Ambient Light in Card */}
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#A5D6A7]/30 blur-3xl pointer-events-none" />

          {/* Top Floating African Youth Avatar 1 (Top Left) */}
          <div className="w-full relative pt-2">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="w-12 h-12 rounded-full border-2 border-[#81C784] overflow-hidden shadow-sm bg-white"
            >
              <img
                src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80"
                alt="African Youth Brother"
                className="w-full h-full object-cover"
              />
            </motion.div>
          </div>

          {/* Center Illustration with Floating Fellowship Task Card (Exact from Image) */}
          <div className="relative w-full max-w-[380px] flex items-center justify-center my-auto py-4">
            
            {/* Floating African Youth Avatar 2 (Right Side) */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="absolute -right-2 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full border-2 border-[#81C784] overflow-hidden shadow-sm bg-white"
            >
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
                alt="African Youth Sister"
                className="w-full h-full object-cover"
              />
            </motion.div>

            {/* Floating Mini Fellowship Card (Exact from Image: "Canva Design / 10 Task / Design / 84%") */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="absolute -left-2 sm:left-0 bottom-4 z-30 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-xl w-44 sm:w-48 select-none"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white leading-tight">
                    Youth Fellowship
                  </h4>
                  <span className="text-[11px] text-slate-400 font-medium">10 Members</span>
                </div>
                {/* Circular 84% Progress Meter */}
                <div className="relative w-7 h-7 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15" fill="none" stroke="#E2E8F0" strokeWidth="3" />
                    <circle
                      cx="18"
                      cy="18"
                      r="15"
                      fill="none"
                      stroke="#4CAF50"
                      strokeWidth="3"
                      strokeDasharray="94.2"
                      strokeDashoffset="15"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute text-[8px] font-bold text-slate-800 dark:text-slate-200">84%</span>
                </div>
              </div>
              <div className="mt-2.5">
                <span className="inline-block px-2.5 py-0.5 rounded-full border border-slate-300 dark:border-slate-700 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                  Fellowship
                </span>
              </div>
            </motion.div>

            {/* Interlocked Hands with Heart Illustration (User's Exact Uploaded Artwork) */}
            <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
              {/* Green Dashed Aura Circle */}
              <svg className="absolute inset-0 w-full h-full text-[#81C784]" viewBox="0 0 200 200" fill="none">
                <circle
                  cx="100"
                  cy="100"
                  r="92"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="6 6"
                />
              </svg>

              {/* Four Hands Interlocking Around Heart */}
              <motion.img
                src="/community-hands.png"
                alt="CellHub Fellowship Unity"
                className="w-56 h-56 sm:w-64 sm:h-64 object-contain relative z-10 drop-shadow-md"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Bottom Section: Carousel Pagination Dots & Bold Tagline (Exact from Image) */}
          <div className="w-full text-center space-y-4">
            {/* Dots Pagination */}
            <div className="flex items-center justify-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-700" />
              <span className="w-6 h-2 rounded-full bg-black dark:bg-white transition-all" />
            </div>

            {/* Bold Headline (Matching Image Text Structure) */}
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug max-w-sm mx-auto">
              Make your fellowship easier and organized with CellHub
            </h2>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        title="Reset Password"
        maxWidth="md"
      >
        <form onSubmit={handleForgotSubmit} className="space-y-4 pt-2">
          <p className="text-xs text-slate-500 leading-relaxed">
            Enter your cell group username, email, or registered phone number. We will send a secure one-time verification link.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Login or Email
            </label>
            <input
              type="text"
              required
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="e.g. gatitudev or user@cellhub.org"
              className="w-full px-4 py-2.5 text-sm rounded-full border border-slate-300 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white outline-none focus:border-black dark:focus:border-white"
            />
          </div>

          {forgotSubmitted && (
            <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4 shrink-0" />
              <span>Reset instructions have been sent to your account!</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setShowForgotModal(false)}
              className="rounded-full px-4 py-2 text-xs font-bold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="rounded-full px-6 py-2 text-xs font-bold bg-black text-white hover:bg-slate-900 dark:bg-white dark:text-black"
            >
              Send Reset Link
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
