'use client';

import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { GlassModal } from './GlassModal';

interface FeedbackModalProps {
    onClose: () => void;
}

type FeedbackType = 'feature' | 'bug';
type Status = 'idle' | 'loading' | 'success' | 'error';

export function FeedbackModal({ onClose }: FeedbackModalProps) {
    const [type, setType] = useState<FeedbackType>('feature');
    const [summary, setSummary] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState<Status>('idle');

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setStatus('loading');

        const res = await fetch('/api/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type, summary, description }),
        });

        setStatus(res.ok ? 'success' : 'error');
    }

    return (
        <AnimatePresence>
            <GlassModal onClose={onClose} className="text-left max-w-lg">
                {status === 'success' ? (
                    <div className="py-4 text-center space-y-3">
                        <h2 className="text-guillotine-text font-semibold text-lg">Got it, thank you!</h2>
                        <p className="text-guillotine-text-secondary text-sm leading-relaxed">
                            {type === 'bug'
                                ? "We'll look into it and get it sorted."
                                : "We'll keep this in mind as we build."}
                        </p>
                        <button
                            onClick={onClose}
                            className="mt-4 text-sm text-guillotine-accent hover:text-guillotine-accent-hover transition-colors"
                        >
                            Close
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <h2 className="text-guillotine-text font-semibold text-lg mb-1">
                                {type === 'bug' ? 'File a Bug' : 'Request a Feature'}
                            </h2>
                            <p className="text-guillotine-text-secondary text-sm leading-relaxed">
                                {type === 'bug'
                                    ? "Tell us what broke and how to reproduce it."
                                    : "Tell us what you'd love to see built."}
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setType('feature')}
                                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors border ${
                                    type === 'feature'
                                        ? 'border-guillotine-accent text-guillotine-accent bg-guillotine-accent/10'
                                        : 'border-guillotine-border text-guillotine-text-secondary hover:text-guillotine-text'
                                }`}
                            >
                                ✨ Feature Request
                            </button>
                            <button
                                type="button"
                                onClick={() => setType('bug')}
                                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors border ${
                                    type === 'bug'
                                        ? 'border-guillotine-accent text-guillotine-accent bg-guillotine-accent/10'
                                        : 'border-guillotine-border text-guillotine-text-secondary hover:text-guillotine-text'
                                }`}
                            >
                                🐛 Bug Report
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-guillotine-text-secondary text-xs uppercase tracking-widest mb-2">
                                    Summary <span className="text-guillotine-accent">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={summary}
                                    onChange={(e) => setSummary(e.target.value)}
                                    className="w-full bg-white/5 border border-guillotine-border rounded-lg px-4 py-3 text-guillotine-text text-sm placeholder:text-guillotine-text-secondary/40 focus:outline-none focus:border-guillotine-accent transition-colors"
                                    placeholder={type === 'bug' ? 'What went wrong?' : 'What would you like to see?'}
                                />
                            </div>
                            <div>
                                <label className="block text-guillotine-text-secondary text-xs uppercase tracking-widest mb-2">
                                    Description <span className="text-guillotine-accent">*</span>
                                </label>
                                <textarea
                                    required
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={5}
                                    className="w-full bg-white/5 border border-guillotine-border rounded-lg px-4 py-3 text-guillotine-text text-sm placeholder:text-guillotine-text-secondary/40 focus:outline-none focus:border-guillotine-accent transition-colors resize-none"
                                    placeholder={type === 'bug' ? 'Steps to reproduce, what you expected vs what happened...' : 'Describe the problem it solves or the experience you want...'}
                                />
                            </div>
                        </div>

                        {status === 'error' && (
                            <p className="text-red-400 text-xs">Something went wrong — try again.</p>
                        )}

                        <div className="flex gap-3 justify-end">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-5 py-2.5 rounded-lg text-sm text-guillotine-text-secondary hover:text-guillotine-text border border-guillotine-border hover:border-white/20 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={status === 'loading'}
                                className="px-5 py-2.5 rounded-lg text-sm font-medium bg-guillotine-accent hover:bg-guillotine-accent-hover text-white transition-colors disabled:opacity-50"
                            >
                                {status === 'loading' ? 'Sending...' : 'Submit'}
                            </button>
                        </div>
                    </form>
                )}
            </GlassModal>
        </AnimatePresence>
    );
}
