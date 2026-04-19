'use client';

import { useState, type FormEvent } from 'react';
import { styles } from './PasswordGate.styles';

interface PasswordGateProps {
    onAuthenticated: (password: string) => void;
    error?: boolean;
}

export function PasswordGate({ onAuthenticated, error }: PasswordGateProps) {
    const [value, setValue] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (!value.trim()) return;
        setLoading(true);
        await onAuthenticated(value.trim());
        setLoading(false);
    }

    return (
        <div className={styles.overlay}>
            <form className={styles.card} onSubmit={handleSubmit}>
                <div>
                    <p className={styles.title}>Dashboard</p>
                    <p className={styles.subtitle}>Internal metrics — enter password to continue</p>
                </div>
                <div className="flex flex-col gap-2">
                    <input
                        type="password"
                        placeholder="Password"
                        autoFocus
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        className={`${styles.input} ${error ? styles.inputError : ''}`}
                    />
                    {error && <p className={styles.errorText}>Incorrect password</p>}
                </div>
                <button
                    type="submit"
                    disabled={loading || !value.trim()}
                    className={`${styles.button} ${loading ? styles.buttonLoading : ''}`}
                >
                    {loading ? 'Checking…' : 'Enter'}
                </button>
            </form>
        </div>
    );
}
