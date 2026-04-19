'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { styles } from './AuthOverlay.styles';

export function AuthOverlay() {
    return (
        <motion.div
            className={styles.backdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
        >
            <motion.div
                className={styles.card}
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.1, ease: 'easeOut' }}
            >
                <p className={styles.title}>Guillotine</p>
                <p className={styles.subtitle}>
                    Discover and invest in bold indie film.
                </p>
                <div className={styles.buttonGroup}>
                    <Link href="/sign-up" className="block">
                        <button className={styles.primaryBtn}>Sign Up</button>
                    </Link>
                    <Link href="/sign-in" className="block">
                        <button className={styles.secondaryBtn}>Sign In</button>
                    </Link>
                </div>
            </motion.div>
        </motion.div>
    );
}
