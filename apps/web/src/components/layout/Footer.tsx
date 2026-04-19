'use client';

import { useState } from 'react';

type ModalType = 'about' | 'community' | 'contact' | null;

export function Footer() {
    const [openModal, setOpenModal] = useState<ModalType>(null);

    return (
        <>
            <footer className="py-12 mt-auto">
                <div className="h-px bg-gradient-to-r from-transparent via-guillotine-border to-transparent mb-12" />
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-8">

                        {/* Company */}
                        <div>
                            <h3 className="text-guillotine-text-secondary text-xs font-semibold uppercase tracking-widest mb-6">
                                Company
                            </h3>
                            <ul className="space-y-4">
                                <li>
                                    <button
                                        onClick={() => setOpenModal('about')}
                                        className="text-guillotine-text text-base hover:text-guillotine-accent transition-colors"
                                    >
                                        About Us
                                    </button>
                                </li>
                                <li>
                                    <button
                                        onClick={() => setOpenModal('community')}
                                        className="text-guillotine-text text-base hover:text-guillotine-accent transition-colors"
                                    >
                                        Join Our Community
                                    </button>
                                </li>
                                <li>
                                    <span className="text-guillotine-text-secondary/50 text-base flex items-center gap-2 cursor-default select-none">
                                        Tech Blog
                                        <span className="text-[10px] font-semibold uppercase tracking-wider border border-guillotine-border rounded px-1.5 py-0.5">
                                            Soon
                                        </span>
                                    </span>
                                </li>
                            </ul>
                        </div>

                        {/* Support */}
                        <div>
                            <h3 className="text-guillotine-text-secondary text-xs font-semibold uppercase tracking-widest mb-6">
                                Support
                            </h3>
                            <ul className="space-y-4">
                                <li>
                                    <button
                                        onClick={() => setOpenModal('contact')}
                                        className="text-guillotine-text text-base hover:text-guillotine-accent transition-colors"
                                    >
                                        Contact Us
                                    </button>
                                </li>
                                <li>
                                    <span className="text-guillotine-text-secondary/50 text-base flex items-center gap-2 cursor-default select-none">
                                        File a Bug
                                        <span className="text-[10px] font-semibold uppercase tracking-wider border border-guillotine-border rounded px-1.5 py-0.5">
                                            Soon
                                        </span>
                                    </span>
                                </li>
                            </ul>
                        </div>

                        {/* Get The Apps */}
                        <div>
                            <h3 className="text-guillotine-text-secondary text-xs font-semibold uppercase tracking-widest mb-6">
                                Get The Apps
                            </h3>
                            <ul className="space-y-4">
                                <li>
                                    <span className="text-guillotine-text-secondary/50 text-base flex items-center gap-2 cursor-default select-none">
                                        Android
                                        <span className="text-[10px] font-semibold uppercase tracking-wider border border-guillotine-border rounded px-1.5 py-0.5">
                                            Soon
                                        </span>
                                    </span>
                                </li>
                                <li>
                                    <span className="text-guillotine-text-secondary/50 text-base flex items-center gap-2 cursor-default select-none">
                                        Apple iOS
                                        <span className="text-[10px] font-semibold uppercase tracking-wider border border-guillotine-border rounded px-1.5 py-0.5">
                                            Soon
                                        </span>
                                    </span>
                                </li>
                            </ul>
                        </div>

                    </div>

                    <div className="mt-12 pt-8 border-t border-guillotine-border text-center text-guillotine-text-secondary text-xs tracking-wide">
                        <p>&copy; {new Date().getFullYear()} Guillotine. All rights reserved.</p>
                    </div>
                </div>
            </footer>

            {/* Popover modals */}
            {openModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                    onClick={() => setOpenModal(null)}
                >
                    <div
                        className="relative bg-guillotine-bg-secondary border border-guillotine-border rounded-2xl p-6 sm:p-8 max-w-sm w-full shadow-2xl max-h-[80vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={() => setOpenModal(null)}
                            aria-label="Close"
                            className="absolute top-4 right-4 p-1.5 rounded-full text-guillotine-text-secondary hover:text-guillotine-text hover:bg-white/5 transition-colors"
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                                <path d="M18 6L6 18M6 6l12 12" />
                            </svg>
                        </button>

                        {openModal === 'about' && (
                            <p className="text-guillotine-text text-base leading-relaxed pr-4">
                                We&apos;re Mac and Lani. We&apos;re chopping shit up at Guillotine.
                            </p>
                        )}

                        {openModal === 'contact' && (
                            <div className="space-y-3 pr-4">
                                <h2 className="text-guillotine-text font-semibold text-lg">Contact Us</h2>
                                <p className="text-guillotine-text-secondary text-sm leading-relaxed">
                                    Have a question or just want to say hi? Email us at:
                                </p>
                                <a
                                    href="mailto:guillotinethestartup@gmail.com"
                                    className="block text-guillotine-accent hover:text-guillotine-accent-hover transition-colors text-sm font-medium break-all"
                                >
                                    guillotinethestartup@gmail.com
                                </a>
                            </div>
                        )}

                        {openModal === 'community' && (
                            <div className="space-y-5 pr-4">
                                <h2 className="text-guillotine-text font-semibold text-lg">Join Our Community</h2>
                                <a
                                    href="https://discord.gg/guillotine"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-3 text-guillotine-text hover:text-guillotine-accent transition-colors group"
                                >
                                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 flex-shrink-0" style={{ color: '#5865F2' }}>
                                        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.013.043.031.056a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                                    </svg>
                                    <span className="text-sm group-hover:underline">Join our Discord server</span>
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
