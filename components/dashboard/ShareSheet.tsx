'use client';
import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Loader2, X } from 'lucide-react';
import { getShareOptions } from './shareOptions';
import type { DashboardExportData } from '@/types/dashboard';
import { useShareActions } from '@/hooks/useShareActions';
interface ShareSheetProps {
  username: string;
  isOpen: boolean;
  onClose: () => void;
  exportData: DashboardExportData;
}
function OptionIcon({ state, Icon }: { state: string; Icon: React.ElementType }) {
  if (state === 'loading')
    return <Loader2 size={15} className="text-gray-500 dark:text-white/45 animate-spin" />;
  if (state === 'success') return <Check size={15} className="text-emerald-600 dark:text-white" />;
  return (
    <Icon
      size={15}
      className="text-gray-500 dark:text-white/45 group-hover:text-black dark:group-hover:text-white transition-colors duration-200"
    />
  );
}
function OptionLabel({ state, optKey, label }: { state: string; optKey: string; label: string }) {
  if (state === 'error') return <>Failed — try again</>;
  if (state === 'success') {
    if (optKey === 'copy') return <>Link Copied!</>;
    if (optKey === 'png') return <>Downloaded!</>;
    if (optKey === 'json') return <>JSON Downloaded!</>;
    if (optKey === 'svg') return <>SVG Downloaded!</>;
  }
  return <>{label}</>;
}
export default function ShareSheet({ username, isOpen, onClose, exportData }: ShareSheetProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const {
    states,
    handleCopyLink,
    handleTwitter,
    handleLinkedIn,
    handleReddit,
    handleDownloadPNG,
    handleDownloadSVG,
    handleCopyMarkdown,
    handleDownloadJSON,
    handleNativeShare,
  } = useShareActions(username, exportData, onClose);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);
  const options = getShareOptions({
    handleCopyLink,
    handleTwitter,
    handleLinkedIn,
    handleReddit,
    handleDownloadPNG,
    handleDownloadSVG,
    handleCopyMarkdown,
    handleDownloadJSON,
    handleNativeShare,
  });
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            id="share-sheet-overlay"
            ref={overlayRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-sm"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="rounded-xl bg-white/60 dark:bg-white/[0.05] backdrop-blur-xl border border-black/10 dark:border-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.18)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.7)] overflow-hidden">
                <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-white/10">
                  <div>
                    <h2 className="text-sm font-semibold text-gray-900 dark:text-white tracking-tight">
                      Share Pulse
                    </h2>
                    <p className="text-xs text-gray-500 dark:text-white/45 mt-0.5">@{username}</p>
                  </div>
                  <button
                    onClick={onClose}
                    className="w-7 h-7 rounded-md bg-transparent hover:bg-white/6 flex items-center justify-center transition-colors duration-150 border border-[rgba(255,255,255,0.08)]"
                    aria-label="Close share options panel"
                  >
                    <X size={14} className="text-gray-500 dark:text-white/45" />
                  </button>
                </div>
                <div className="flex flex-col p-3 gap-1">
                  {options.map((opt, idx) => {
                    const state = states[opt.key] ?? 'idle';
                    const Icon = opt.icon;
                    return (
                      <motion.button
                        key={opt.key}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: idx * 0.04, duration: 0.15 }}
                        onClick={opt.action}
                        disabled={state === 'loading'}
                        className="group flex items-center gap-3 w-full px-3 py-3 rounded-lg hover:bg-gray-100 dark:hover:bg-white/[0.06] border border-transparent hover:border-white/10 transition-all duration-200 text-left disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gray-100 dark:bg-white/[0.04] border border-[rgba(255,255,255,0.08)] flex items-center justify-center">
                          <OptionIcon state={state} Icon={Icon} />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm text-gray-900 dark:text-white font-medium leading-tight">
                            <OptionLabel state={state} optKey={opt.key} label={opt.label} />
                          </span>
                          <span className="text-xs text-gray-500 dark:text-white/45 mt-0.5 truncate">
                            {opt.description}
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
