import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface ThemeSettings {
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    appName: string;
}

const defaultSettings: ThemeSettings = {
    primaryColor: '#3b82f6',
    secondaryColor: '#64748b',
    backgroundColor: '#ffffff',
    appName: 'Ultra-Secure Chat'
};

const ThemeContext = createContext<ThemeSettings>(defaultSettings);

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
    const [settings, setSettings] = useState<ThemeSettings>(defaultSettings);

    useEffect(() => {
        // Listen to global config
        const unsubscribe = onSnapshot(doc(db, 'config', 'theme'), (doc) => {
            if (doc.exists()) {
                const data = doc.data() as ThemeSettings;
                setSettings(data);

                // Apply CSS variables
                document.documentElement.style.setProperty('--color-primary', data.primaryColor);
                document.documentElement.style.setProperty('--color-secondary', data.secondaryColor);
                document.documentElement.style.setProperty('--color-background', data.backgroundColor);
                document.title = data.appName;
            }
        });

        return () => unsubscribe();
    }, []);

    return (
        <ThemeContext.Provider value={settings}>
            {children}
        </ThemeContext.Provider>
    );
};
