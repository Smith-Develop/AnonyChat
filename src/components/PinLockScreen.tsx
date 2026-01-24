import React, { useState, useEffect, useRef } from 'react';
import { usePin } from '../context/PinContext';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

export default function PinLockScreen() {
    const { isLocked, verifyPin, unlock } = usePin();
    const { t } = useTranslation();
    const { logout, user } = useAuth();

    const [pin, setPin] = useState('');
    const [error, setError] = useState(false);
    const [shake, setShake] = useState(false);
    const [attempts, setAttempts] = useState(0);

    // Auto-focus logic
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isLocked) {
            setPin('');
            setError(false);
            setAttempts(0);
            // Small delay to ensure render
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isLocked]);

    const handlePinChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        if (newValue.length > 4) return;

        setPin(newValue);
        setError(false);

        if (newValue.length === 4) {
            const isValid = await verifyPin(newValue);
            if (isValid) {
                unlock();
            } else {
                const newAttempts = attempts + 1;
                setAttempts(newAttempts);

                if (newAttempts >= 4) {
                    alert(t('security.maxAttemptsReached'));
                    await logout();
                    unlock();
                } else {
                    setError(true);
                    setShake(true);
                    setPin('');
                    setTimeout(() => setShake(false), 500);
                }
            }
        }
    };

    const handleLogout = async () => {
        if (window.confirm(t('dashboard.logoutConfirmText'))) {
            unlock(); // Unlock to allow logout process
            await logout();
        }
    };

    // Ensure we only show lock screen if user is actually authenticated
    if (!isLocked || !user) return null;

    return (
        <div className="fixed inset-0 z-[9999] bg-gray-900 flex flex-col items-center justify-center p-4">
            <div className={`w-full max-w-sm bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 text-center ${shake ? 'animate-shake' : ''}`}>

                <div className="mb-6">
                    <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t('security.locked')}</h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">{t('security.enterPin')}</p>
                </div>

                <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
                    <div>
                        <input
                            ref={inputRef}
                            type="password"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength={4}
                            className={`block w-full text-center text-3xl tracking-[1em] font-bold bg-gray-50 dark:bg-gray-700 border-2 rounded-xl py-4 text-gray-900 dark:text-white focus:outline-none focus:ring-0 transition-colors ${error
                                ? 'border-red-500 dark:border-red-500 focus:border-red-500'
                                : 'border-transparent focus:border-blue-500 dark:focus:border-blue-500'
                                }`}
                            value={pin}
                            onChange={handlePinChange}
                            placeholder="••••"
                            autoComplete="off"
                        />
                        {error && (
                            <p className="text-red-500 text-sm mt-2 font-medium animate-pulse">
                                {t('security.incorrectPin')}
                            </p>
                        )}
                    </div>

                    {/* Unlock button removed for auto-submit UX */}

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 underline transition-colors"
                    >
                        {t('security.forgotPin')}
                    </button>
                </form>
            </div>

            {/* Simple shake animation in style tag for simplicity */}
            <style>{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
                    20%, 40%, 60%, 80% { transform: translateX(5px); }
                }
                .animate-shake {
                    animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both;
                }
            `}</style>
        </div>
    );
}
