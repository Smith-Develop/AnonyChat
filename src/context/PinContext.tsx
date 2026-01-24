import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { useAuth } from './AuthContext';
import CryptoJS from 'crypto-js';

interface PinContextType {
    isLocked: boolean;
    hasPin: boolean;
    verifyPin: (pin: string) => Promise<boolean>;
    setPin: (pin: string) => Promise<void>;
    removePin: () => void;
    unlock: () => void;
    lock: () => void;
}

const PinContext = createContext<PinContextType | undefined>(undefined);

export const usePin = () => {
    const context = useContext(PinContext);
    if (!context) {
        throw new Error('usePin must be used within a PinProvider');
    }
    return context;
};

interface PinProviderProps {
    children: ReactNode;
}

const PIN_STORAGE_KEY = 'anonychat_pin_hash';

export const PinProvider: React.FC<PinProviderProps> = ({ children }) => {
    const { user } = useAuth();
    // Start unlocked. Only lock on background->foreground transition.
    const [isLocked, setIsLocked] = useState<boolean>(() => {
        return !!localStorage.getItem(PIN_STORAGE_KEY);
    });
    const [hasPin, setHasPin] = useState<boolean>(() => {
        return !!localStorage.getItem(PIN_STORAGE_KEY);
    });

    // Helper to hash PIN using crypto-js (Works in HTTP/insecure contexts)
    const hashPin = async (pin: string): Promise<string> => {
        return CryptoJS.SHA256(pin).toString();
    };

    const verifyPin = async (pin: string): Promise<boolean> => {
        const storedHash = localStorage.getItem(PIN_STORAGE_KEY);
        if (!storedHash) return true;

        const inputHash = await hashPin(pin);
        return inputHash === storedHash;
    };

    const setPin = async (pin: string) => {
        try {
            const hash = await hashPin(pin);
            localStorage.setItem(PIN_STORAGE_KEY, hash);
            setHasPin(true);
        } catch (e) {
            console.error("PinContext: setPin failed", e);
            throw e;
        }
    };

    const removePin = () => {
        localStorage.removeItem(PIN_STORAGE_KEY);
        setHasPin(false);
        setIsLocked(false);
    };

    const unlock = () => {
        setIsLocked(false);
    };

    const lock = () => {
        if (hasPin) {
            setIsLocked(true);
        }
    };

    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                // App came to foreground
                if (hasPin && user) {
                    setIsLocked(true);
                }
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [hasPin, user]);

    return (
        <PinContext.Provider value={{ isLocked, hasPin, verifyPin, setPin, removePin, unlock, lock }}>
            {children}
        </PinContext.Provider>
    );
};
