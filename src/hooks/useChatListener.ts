import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ChatService } from '../features/chat/chatService';

export const useChatListener = () => {
    const { user, encryptionKey } = useAuth();

    useEffect(() => {
        if (!user || !encryptionKey) {
            console.log('useChatListener: Waiting for user and encryption key...');
            return;
        }

        console.log('useChatListener: Starting message listener for user:', user.uid);
        // Start listening for messages
        const unsubscribe = ChatService.listenForMessages(user.uid, encryptionKey);

        return () => {
            console.log('useChatListener: Cleaning up message listener');
            // Cleanup listener
            // Note: onChildAdded returns an unsubscribe function (from firebase/database)
            // Actually `onChildAdded` returns the *Unsubscribe* function directly
            unsubscribe();
        };
    }, [user, encryptionKey]);
};
