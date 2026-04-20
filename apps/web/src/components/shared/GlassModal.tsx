'use client';

import { type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface GlassModalProps {
  onClose: () => void;
  children: ReactNode;
  /** Extra classes appended to the card (e.g. max-w-md, text-left, overflow-y-auto) */
  className?: string;
  /** Show the standard close button. Default true. */
  showCloseButton?: boolean;
}

/**
 * Shared glassy modal shell used by all centred overlay modals.
 * Wrap the conditional render in <AnimatePresence> at the call site
 * so exit animations fire on dismiss.
 */
export function GlassModal({ onClose, children, className = '', showCloseButton = true }: GlassModalProps) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <motion.div
        className={`border border-white/10 bg-white/[0.03] backdrop-blur-xl rounded-2xl p-8 max-w-sm w-full text-center relative ${className}`}
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: 0.25, delay: 0.05 }}
        onClick={(e) => e.stopPropagation()}
      >
        {showCloseButton && (
          <button
            className="absolute top-4 right-4 p-1.5 rounded-full text-guillotine-text-secondary hover:text-guillotine-text hover:bg-white/5 transition-colors cursor-pointer"
            onClick={onClose}
            aria-label="Close"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        )}
        {children}
      </motion.div>
    </motion.div>
  );
}
