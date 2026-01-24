import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react'; // Checking I still need to fix lint if I touch this line, wait I already fixed it in previous turn?
import { useAuth } from './AuthContext';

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
    const [isLocked, setIsLocked] = useState<boolean>(false);
    const [hasPin, setHasPin] = useState<boolean>(() => {
        return !!localStorage.getItem(PIN_STORAGE_KEY);
    });

    // Helper to hash PIN
    const hashPin = async (pin: string): Promise<string> => {
        const msgBuffer = new TextEncoder().encode(pin);
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return hashHex;
    };

    const verifyPin = async (pin: string): Promise<boolean> => {
        const storedHash = localStorage.getItem(PIN_STORAGE_KEY);
        if (!storedHash) return true; // No PIN set, generic success? Or fail? Logic: if no pin, why verify?

        const inputHash = await hashPin(pin);
        return inputHash === storedHash;
    };

    const setPin = async (pin: string) => {
        const hash = await hashPin(pin);
        localStorage.setItem(PIN_STORAGE_KEY, hash);
        setHasPin(true);
        // Don't necessarily lock immediately, or maybe yes? 
        // Typically setting it doesn't lock, but next suspension will.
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
