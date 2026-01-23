import Dexie, { type Table } from 'dexie';

export interface Contact {
    id: string; // Firebase Auth UID
    username: string; // or email
    avatar?: string;
    publicKey?: string; // For future asymmetric encryption extension
}

export interface Chat {
    id: string; // Unique ID
    participants: string[]; // List of user IDs
    type: 'private' | 'group';
    lastMessage?: string;
    lastMessageTimestamp?: number;
    unreadCount: number;
    name?: string; // For groups
    photoURL?: string; // Cached avatar url
}

export interface Message {
    id: string;
    chatId: string;
    senderId: string;
    content: string; // Decrypted content
    timestamp: number;
    status: 'sending' | 'sent' | 'delivered' | 'read';
    type: 'text' | 'image';
}

export class ChatDatabase extends Dexie {
    contacts!: Table<Contact>;
    chats!: Table<Chat>;
    messages!: Table<Message>;

    constructor() {
        super('AnonyChatDB');
        this.version(1).stores({
            contacts: 'id, username',
            chats: 'id, *participants, lastMessageTimestamp', // Index participants for querying
            messages: 'id, chatId, timestamp, status' // Index chatId for fetching chat history
        });
    }
}

export const db = new ChatDatabase();
