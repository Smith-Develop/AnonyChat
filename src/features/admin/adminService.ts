import {
    collection,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    setDoc,
    getDoc
} from 'firebase/firestore';
import {
    createUserWithEmailAndPassword,
    deleteUser as deleteAuthUser,
    sendPasswordResetEmail
} from 'firebase/auth';
import { auth, db } from '../../lib/firebase';

export interface UserData {
    id: string;
    email: string;
    username: string;
    role: 'user' | 'admin';
    createdAt: string;
    tempPassword?: string;
    requirePasswordChange?: boolean;
}

export const AdminService = {
    // Get all users from Firestore
    getAllUsers: async (): Promise<UserData[]> => {
        const snapshot = await getDocs(collection(db, 'users'));
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as UserData));
    },

    // Create new user
    createUser: async (email: string, password: string, username: string, role: 'user' | 'admin' = 'user') => {
        // Create in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;

        // Create profile in Firestore
        await setDoc(doc(db, 'users', uid), {
            username,
            email,
            role,
            createdAt: new Date().toISOString()
        });

        return uid;
    },

    // Update user info
    updateUser: async (userId: string, data: Partial<UserData>) => {
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, data);
    },

    // Set temporary password for user
    setTemporaryPassword: async (userId: string, tempPassword: string) => {
        const userRef = doc(db, 'users', userId);
        await updateDoc(userRef, {
            tempPassword,
            requirePasswordChange: true
        });
    },

    // Delete user (only from Firestore - Auth deletion requires the user to be signed in)
    deleteUser: async (userId: string) => {
        await deleteDoc(doc(db, 'users', userId));
        // Note: Deleting from Firebase Auth requires Admin SDK or the user to be currently signed in
        // For now, we only delete the Firestore profile
    },

    // Check if user is admin
    isAdmin: async (userId: string): Promise<boolean> => {
        const userDoc = await getDoc(doc(db, 'users', userId));
        if (!userDoc.exists()) return false;
        const userData = userDoc.data();
        return userData.role === 'admin';
    },

    // Get user data
    getUserData: async (userId: string): Promise<UserData | null> => {
        const userDoc = await getDoc(doc(db, 'users', userId));
        if (!userDoc.exists()) return null;
        return {
            id: userDoc.id,
            ...userDoc.data()
        } as UserData;
    }
};
