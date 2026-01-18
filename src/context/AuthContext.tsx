import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut as firebaseSignOut
} from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth, db as firestore } from '../lib/firebase';
import { deriveKey } from '../lib/crypto';
import { doc, setDoc } from 'firebase/firestore';
import { NotificationService } from '../features/notifications/notificationService';

interface AuthContextType {
    user: User | null;
    encryptionKey: string | null;
    loading: boolean;
    login: (email: string, pass: string) => Promise<void>;
    register: (email: string, pass: string, username: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [encryptionKey, setEncryptionKey] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if (!currentUser) {
                setEncryptionKey(null);
                sessionStorage.removeItem('encryptionKey');
            } else {
                // Try to restore encryption key from sessionStorage
                const storedKey = sessionStorage.getItem('encryptionKey');
                if (storedKey) {
                    console.log('Restored encryption key from sessionStorage');
                    setEncryptionKey(storedKey);
                } else {
                    console.warn('No encryption key in sessionStorage - user may need to re-login');
                }
            }
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    const login = async (email: string, pass: string) => {
        // 1. Authenticate with Firebase
        const userCredential = await signInWithEmailAndPassword(auth, email, pass);

        // 2. Derive key from password 
        const key = deriveKey(pass, userCredential.user.uid);
        setEncryptionKey(key);

        // 3. Store in sessionStorage for persistence during session
        sessionStorage.setItem('encryptionKey', key);
        console.log('Encryption key derived and stored');

        // 4. Request notification permission
        console.log('Requesting notification permission...');
        const granted = await NotificationService.requestPermission();
        console.log('Notification permission:', granted ? 'granted' : 'denied');
    };

    const register = async (email: string, pass: string, username: string) => {
        // 1. Create User in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
        const uid = userCredential.user.uid;

        // 2. Create User Profile in Firestore (Admin requirement)
        // Storing basic info. Password is NOT stored here.
        const userData = {
            username,
            email,
            createdAt: new Date().toISOString(),
            role: 'user' // Default role
        };

        console.log('Creating user in Firestore:', uid, userData);
        await setDoc(doc(firestore, 'users', uid), userData);
        console.log('User created successfully in Firestore');

        // 3. Derive key
        const key = deriveKey(pass, uid);
        setEncryptionKey(key);

        // 4. Store in sessionStorage
        sessionStorage.setItem('encryptionKey', key);
        console.log('Encryption key derived and stored for new user');

        // 5. Request notification permission
        console.log('Requesting notification permission...');
        const granted = await NotificationService.requestPermission();
        console.log('Notification permission:', granted ? 'granted' : 'denied');
    };

    const logout = async () => {
        try {
            await firebaseSignOut(auth);
            setEncryptionKey(null);
            sessionStorage.removeItem('encryptionKey');
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, encryptionKey, loading, login, register, logout }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
