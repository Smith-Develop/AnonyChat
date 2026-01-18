import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/db'; // Dexie
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db as firestore, auth } from '../lib/firebase';
import { format } from 'date-fns';

interface ChatListProps {
    onSelectChat: (chatId: string) => void;
    activeChatId: string | null;
}

export default function ChatList({ onSelectChat, activeChatId }: ChatListProps) {
    const chats = useLiveQuery(() => db.chats.orderBy('lastMessageTimestamp').reverse().toArray());
    const [isAdding, setIsAdding] = useState(false);
    const [newEmail, setNewEmail] = useState('');
    const [error, setError] = useState('');

    const handleCreateChat = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            console.log('Searching for user:', newEmail);

            // 1. Find user by email OR username in Firestore
            let q = query(collection(firestore, 'users'), where('email', '==', newEmail));
            let snapshot = await getDocs(q);
            console.log('Email search results:', snapshot.size, 'documents');

            // If not found by email, try by username
            if (snapshot.empty) {
                console.log('Not found by email, trying username...');
                q = query(collection(firestore, 'users'), where('username', '==', newEmail));
                snapshot = await getDocs(q);
                console.log('Username search results:', snapshot.size, 'documents');
            }

            if (snapshot.empty) {
                console.error('User not found in Firestore');
                setError('User not found by email or username');
                return;
            }

            const recipientData = snapshot.docs[0].data();
            const recipientId = snapshot.docs[0].id;
            console.log('Found user:', recipientId, recipientData);
            const myUid = auth.currentUser?.uid;

            if (recipientId === myUid) {
                setError("You can't chat with yourself");
                return;
            }

            // 2. Add to Dexie locally
            // Check if chat exists
            const existingChat = await db.chats.get(recipientId);
            if (existingChat) {
                onSelectChat(recipientId);
                setIsAdding(false);
                setNewEmail('');
                return;
            }

            // Create new chat
            const newChat = {
                id: recipientId,
                participants: [myUid!, recipientId],
                type: 'private' as const,
                unreadCount: 0,
                lastMessageTimestamp: Date.now(),
                name: recipientData.username || recipientData.email
            };

            await db.chats.put(newChat);
            onSelectChat(recipientId);
            setIsAdding(false);
            setNewEmail('');

        } catch (err) {
            console.error(err);
            setError('Error creating chat');
        }
    };

    return (
        <div className="flex flex-col h-full">
            <div className="p-2">
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="w-full bg-blue-100 text-blue-700 py-2 rounded mb-2 font-medium hover:bg-blue-200"
                >
                    {isAdding ? 'Cancel' : '+ New Chat'}
                </button>

                {isAdding && (
                    <form onSubmit={handleCreateChat} className="mb-2 p-2 bg-gray-50 rounded border">
                        <input
                            type="text"
                            placeholder="Email or Username"
                            className="w-full border p-1 rounded mb-2 text-sm text-gray-900"
                            value={newEmail}
                            onChange={e => setNewEmail(e.target.value)}
                            required
                        />
                        <button type="submit" className="w-full bg-blue-600 text-white p-1 rounded text-sm">Start Chat</button>
                        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
                    </form>
                )}
            </div>

            <div className="flex-1 overflow-y-auto">
                {chats?.map(chat => (
                    <div
                        key={chat.id}
                        onClick={() => onSelectChat(chat.id)}
                        className={`p-4 border-b cursor-pointer hover:bg-gray-100 ${activeChatId === chat.id ? 'bg-blue-50' : ''}`}
                    >
                        <div className="flex justify-between items-start">
                            <h3 className="font-bold text-gray-800">{chat.name || 'Unknown'}</h3>
                            {chat.lastMessageTimestamp && (
                                <span className="text-xs text-gray-500">{format(new Date(chat.lastMessageTimestamp), 'HH:mm')}</span>
                            )}
                        </div>
                        <div className="flex justify-between items-center mt-1">
                            <p className="text-sm text-gray-600 truncate max-w-[80%]">
                                {chat.lastMessage ? decryptPreview(chat.lastMessage) : 'No messages'}
                            </p>
                            {chat.unreadCount > 0 && (
                                <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                                    {chat.unreadCount}
                                </span>
                            )}
                        </div>
                    </div>
                ))}
                {chats?.length === 0 && !isAdding && (
                    <div className="p-4 text-center text-gray-500 text-sm">
                        No chats yet. Start one!
                    </div>
                )}
            </div>
        </div>
    );
}

// Helper to show something safe if specific logic needed, though we store encrypted.
// For the LIST, we assume we might need to decrypt it to show preview??
// Wait, "Messages NUNCA se guardan en la nube". Locally they are encrypted.
// If I want to show preview in list, I must decrypt it.
// I can only decrypt if I have the key.
// Accessing the key here directly is hard without context.
// Ideally pass `encryptionKey` or handle it.
// For MVP, I'll just show "Encrypted Message" or try to hook into context if passed.
// But `ChatList` is inside Layout. I can use `useAuth`.

function decryptPreview(ciphertext: string) {
    // We can't decrypt here effectively in the render loop without the key.
    // For now, return "Message..." to avoid performance hit or clutter.
    return "Message...";
    // Real implementation: We might store a 'preview' field in cleartext? NO, that defeats local privacy if check is physical.
    // OR we use the key from useAuth to decrypt on the fly.
}
