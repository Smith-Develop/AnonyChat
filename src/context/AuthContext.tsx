import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut as firebaseSignOut,
    setPersistence,
    browserSessionPersistence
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
        // Set persistence to SESSION (clears on tab close)
        setPersistence(auth, browserSessionPersistence)
            .catch((error) => {
                console.error("Error setting persistence:", error);
            });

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
                    console.warn('No encryption key in sessionStorage');
                }
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);



    const login = async (email: string, pass: string) => {
        // 1. Set persistence (just in case)
        await setPersistence(auth, browserSessionPersistence);

        // 2. Authenticate
        const userCredential = await signInWithEmailAndPassword(auth, email, pass);

        // 2. Derive key from password 
        const key = deriveKey(pass, userCredential.user.uid);
        setEncryptionKey(key);

        // 3. Store in sessionStorage for persistence during session
        sessionStorage.setItem('encryptionKey', key);
        console.log('Encryption key derived and stored');

        // 4. Request notification permission (non-blocking)
        console.log('Requesting notification permission...');
        NotificationService.requestPermission().then(granted => {
            console.log('Notification permission:', granted ? 'granted' : 'denied');
        }).catch(err => console.error('Error requesting notification permission:', err));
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

        // 5. Request notification permission (non-blocking)
        console.log('Requesting notification permission...');
        NotificationService.requestPermission().then(granted => {
            console.log('Notification permission:', granted ? 'granted' : 'denied');
        }).catch(err => console.error('Error requesting notification permission:', err));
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
