import { push, ref, remove, onChildAdded, set, serverTimestamp } from 'firebase/database';
import { rtdb } from '../../lib/firebase';
import { db } from '../../lib/db';
import type { Message } from '../../lib/db';
import { encryptMessage, decryptMessage } from '../../lib/crypto';
import { v4 as uuidv4 } from 'uuid';

// Types
export interface OutgoingMessage {
    chatId: string;
    recipientIds: string[]; // Changed to array for Fan-out
    senderId: string;
    content: string;
    type: 'text' | 'image';
}

export const ChatService = {
    // 1. SEND MESSAGE (Fan-out for Zero-Persistence)
    sendMessage: async (
        { chatId, recipientIds, senderId, content, type }: OutgoingMessage
    ) => {
        console.log('ChatService.sendMessage called:', { chatId, recipientIds, senderId, content: content.substring(0, 20) });

        // Fan-out: Send a copy to each recipient's inbox so they can delete it independently
        const timestamp = serverTimestamp();

        const promises = recipientIds.map(async (recipientId) => {
            const messageRef = ref(rtdb, `messages/${recipientId}`);
            const newMessageRef = push(messageRef);

            const payload = {
                id: newMessageRef.key,
                chatId, // Context (Group ID or Sender ID)
                senderId,
                content, // Payload
                timestamp,
                type
            };

            console.log(`Sending message to recipient ${recipientId}:`, payload.id);
            return set(newMessageRef, payload);
        });

        await Promise.all(promises);
        console.log('All messages sent successfully');
        return true;
    },

    // 2. LISTEN & RECEIVE (The "Zero-Cloud" magic)
    listenForMessages: (userId: string, localEncryptionKey: string) => {
        const userMessagesRef = ref(rtdb, `messages/${userId}`);
        console.log('Setting up Firebase listener for path:', `messages/${userId}`);

        // Listen for new messages added to my node
        const unsubscribe = onChildAdded(userMessagesRef, async (snapshot) => {
            console.log('🔔 onChildAdded triggered! Message received:', snapshot.key);
            const data = snapshot.val();
            if (!data) {
                console.warn('Snapshot has no data');
                return;
            }

            const messageId = snapshot.key;
            console.log('Processing message:', messageId, 'from:', data.senderId);

            try {
                // A. Encrypt for Local Storage
                const encryptedContent = encryptMessage(data.content, localEncryptionKey);

                // B. Save to Dexie
                // For 1:1 chats: chatId should ALWAYS be the OTHER person's ID (the sender)
                // This ensures messages appear in the correct chat when you open it
                const chatIdForStorage = data.senderId; // Always use sender's ID for 1:1

                const newMessage: Message = {
                    id: data.id || messageId,
                    chatId: chatIdForStorage, // Use sender's ID so messages appear in their chat
                    senderId: data.senderId,
                    content: encryptedContent, // Stored ENCRYPTED
                    timestamp: Date.now(), // Approximation
                    status: 'delivered',
                    type: data.type || 'text'
                };

                console.log('Saving received message to local DB:', newMessage.id, 'chatId:', chatIdForStorage);
                await db.messages.put(newMessage);

                // Play notification sound
                const { NotificationService } = await import('../notifications/notificationService');
                NotificationService.playNotificationSound();

                // Show browser notification with message preview
                try {
                    const decryptedContent = decryptMessage(encryptedContent, localEncryptionKey);
                    const { doc: firestoreDoc, getDoc } = await import('firebase/firestore');
                    const { db: firestoreDb } = await import('../../lib/firebase');
                    const senderDoc = await getDoc(firestoreDoc(firestoreDb, 'users', data.senderId));
                    const senderName = senderDoc.exists() ? senderDoc.data().username : 'Usuario';
                    NotificationService.showNotification(senderName, decryptedContent);
                } catch (err) {
                    console.error('Error showing notification:', err);
                }

                // Also update/create the Chat entry
                // For 1:1, we use the sender's ID as the chat ID
                const targetChatId = data.senderId; // Always use sender ID for 1:1 chats

                const chat = await db.chats.get(targetChatId);
                if (chat) {
                    const updates: any = {
                        lastMessage: encryptedContent,
                        lastMessageTimestamp: Date.now(),
                        unreadCount: (chat.unreadCount || 0) + 1
                    };

                    // Auto-heal: If photoURL is missing, try to fetch it
                    if (!chat.photoURL) {
                        try {
                            const { doc, getDoc } = await import('firebase/firestore');
                            const { db: firestore } = await import('../../lib/firebase');
                            const senderDoc = await getDoc(doc(firestore, 'users', data.senderId));
                            if (senderDoc.exists()) {
                                updates.photoURL = senderDoc.data().photoURL;
                            }
                        } catch (e) {
                            console.error('Failed to fetch avatar during update', e);
                        }
                    }

                    await db.chats.update(targetChatId, updates);
                } else {
                    // Create new chat - need to fetch sender's info from Firestore
                    console.log('Creating new chat for sender:', data.senderId);

                    try {
                        // Import Firestore functions at the top if not already
                        const { doc, getDoc } = await import('firebase/firestore');
                        const { db: firestore } = await import('../../lib/firebase');

                        const senderDoc = await getDoc(doc(firestore, 'users', data.senderId));
                        const senderData = senderDoc.data();
                        const senderName = senderData?.username || senderData?.email || 'Unknown User';
                        const senderPhoto = senderData?.photoURL; // Get photoURL

                        console.log('Fetched sender name:', senderName);

                        await db.chats.put({
                            id: data.senderId,
                            participants: [data.senderId, userId],
                            type: 'private',
                            lastMessage: encryptedContent,
                            lastMessageTimestamp: Date.now(),
                            unreadCount: 1,
                            name: senderName,
                            photoURL: senderPhoto // Store photoURL
                        });
                    } catch (error) {
                        console.error('Failed to fetch sender info:', error);
                        // Fallback to creating chat without name
                        await db.chats.put({
                            id: data.senderId,
                            participants: [data.senderId, userId],
                            type: 'private',
                            lastMessage: encryptedContent,
                            lastMessageTimestamp: Date.now(),
                            unreadCount: 1,
                            name: 'New Chat'
                        });
                    }
                }

                // C. DELETE from Firebase (The "Zero Persistence" Requirement)
                // Only delete if we successfully saved locally.
                if (messageId) {
                    const specificMsgRef = ref(rtdb, `messages/${userId}/${messageId}`);
                    await remove(specificMsgRef);
                    console.log(`Message ${messageId} deleted from cloud transit.`);
                }

            } catch (error) {
                console.error("Failed to process incoming message:", error);
            }
        });

        return unsubscribe;
    },

    // Helper to save OWN sent messages securely
    saveSentMessage: async (msg: OutgoingMessage, localEncryptionKey: string) => {
        const encryptedContent = encryptMessage(msg.content, localEncryptionKey);

        // For 1:1 chats: chatId should be the recipient's ID (the first recipientId)
        // This ensures your sent messages appear in the correct chat
        const chatIdForStorage = msg.recipientIds[0]; // Use first recipient for 1:1

        await db.messages.put({
            id: uuidv4(),
            chatId: chatIdForStorage, // Use recipient's ID so messages appear in their chat
            senderId: msg.senderId,
            content: encryptedContent,
            timestamp: Date.now(),
            status: 'sent',
            type: msg.type
        });

        console.log('Saved sent message locally with chatId:', chatIdForStorage);

        // Update chat
        const chat = await db.chats.get(chatIdForStorage);
        if (chat) {
            await db.chats.update(chatIdForStorage, {
                lastMessage: encryptedContent,
                lastMessageTimestamp: Date.now(),
                // No unread count change for own messages
            });
        } else {
            const isGroup = msg.recipientIds.length > 1;
            await db.chats.put({
                id: chatIdForStorage,
                participants: [...msg.recipientIds, msg.senderId],
                type: isGroup ? 'group' : 'private',
                lastMessage: encryptedContent,
                lastMessageTimestamp: Date.now(),
                unreadCount: 0
            });
        }
    },

    // Delete ALL chats and messages (Danger Zone)
    deleteAllChats: async () => {
        await db.messages.clear();
        await db.chats.clear();
        console.log('All chats and messages deleted from local DB.');
    },

    // Delete chat and all its messages
    deleteChat: async (chatId: string) => {
        // Delete all messages for this chat
        await db.messages.where('chatId').equals(chatId).delete();

        // Delete the chat itself
        await db.chats.delete(chatId);

        console.log('Chat and all messages deleted:', chatId);
    },

    // Sync profiles (Backfill avatars)
    syncProfiles: async () => {
        const chats = await db.chats.toArray();
        const { doc, getDoc } = await import('firebase/firestore'); // Dynamic import
        const { db: firestore } = await import('../../lib/firebase');

        for (const chat of chats) {
            // If missing photoURL or check randomly/periodically? For now, if missing.
            if (!chat.photoURL) {
                try {
                    const userDoc = await getDoc(doc(firestore, 'users', chat.id));
                    if (userDoc.exists()) {
                        const data = userDoc.data();
                        await db.chats.update(chat.id, {
                            photoURL: data.photoURL,
                            name: data.username || chat.name // Also sync name if better
                        });
                        console.log(`Synced profile for ${chat.name}`);
                    }
                } catch (e) {
                    console.error(`Failed to sync profile for ${chat.id}`, e);
                }
            }
        }
    }
};
