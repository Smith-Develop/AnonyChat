import React, { useState, useEffect, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/db';
import { ChatService } from '../features/chat/chatService';
import { useAuth } from '../context/AuthContext';
import { decryptMessage } from '../lib/crypto';
import { format } from 'date-fns';
import DarkModeToggle from './DarkModeToggle';

interface ChatRoomProps {
    chatId: string;
    onBack: () => void;
}

export default function ChatRoom({ chatId, onBack }: ChatRoomProps) {
    const { user, encryptionKey } = useAuth();
    const [inputText, setInputText] = useState('');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Load messages for this chat
    const messages = useLiveQuery(
        () => db.messages.where('chatId').equals(chatId).sortBy('timestamp'),
        [chatId]
    );

    // Load chat details (to get name)
    const chatInfo = useLiveQuery(() => db.chats.get(chatId), [chatId]);

    // Scroll to bottom on new message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Mark as read (simple implementation)
    useEffect(() => {
        if (chatId) {
            db.chats.update(chatId, { unreadCount: 0 });
        }
    }, [chatId, messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputText.trim() || !user || !encryptionKey) return;

        console.log('ChatRoom.handleSend called with:', inputText.substring(0, 20));

        try {
            await ChatService.sendMessage({
                chatId,
                recipientIds: [chatId], // 1:1 Chat, recipient is the chatID (User ID)
                senderId: user.uid,
                content: inputText,
                type: 'text'
            });

            await ChatService.saveSentMessage({
                chatId,
                recipientIds: [chatId],
                senderId: user.uid,
                content: inputText,
                type: 'text'
            }, encryptionKey);

            setInputText('');
            console.log('Message sent and saved locally');
        } catch (err) {
            console.error("Failed to send", err);
        }
    };

    const handleDeleteChat = async () => {
        try {
            await ChatService.deleteChat(chatId);
            setShowDeleteModal(false);
            onBack(); // Return to chat list
        } catch (err) {
            console.error("Failed to delete chat", err);
            alert('Error al eliminar el chat');
        }
    };

    if (!encryptionKey) return <div>Loading key...</div>;

    return (
        <div className="flex flex-col h-full bg-[#efeae2]"> {/* WhatsApp-like BG color */}
            {/* Header */}
            <div className="bg-gray-100 p-3 flex items-center justify-between border-b shadow-sm z-10">
                <div className="flex items-center">
                    <button onClick={onBack} className="md:hidden mr-3 text-gray-600">
                        &larr; Back
                    </button>
                    <div className="w-8 h-8 bg-gray-300 rounded-full mr-3 flex items-center justify-center text-gray-600 font-bold">
                        {chatInfo?.name?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div>
                        <h2 className="font-bold text-gray-800">{chatInfo?.name || 'Chat'}</h2>
                        <span className="text-xs text-green-600 hidden">Online</span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <DarkModeToggle />
                    <button
                        onClick={() => setShowDeleteModal(true)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition"
                        title="Eliminar chat"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages?.map(msg => {
                    const isMe = msg.senderId === user?.uid;

                    // Decrypt on the fly
                    const text = decryptMessage(msg.content, encryptionKey);

                    return (
                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[70%] p-2 rounded-lg shadow-sm ${isMe ? 'bg-[#d9fdd3] text-gray-800 rounded-tr-none' : 'bg-white text-gray-800 rounded-tl-none'
                                }`}>
                                <p className="text-sm break-words">{text}</p>
                                <div className="text-[10px] text-gray-500 text-right mt-1 opacity-70">
                                    {format(new Date(msg.timestamp), 'HH:mm')}
                                    {isMe && (
                                        <span className="ml-1">
                                            {msg.status === 'sent' ? '✓' : '✓✓'}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 bg-gray-100 flex items-center gap-2">
                <form onSubmit={handleSend} className="flex-1 flex gap-2">
                    <input
                        type="text"
                        className="flex-1 p-2 rounded-full border border-gray-300 focus:outline-none focus:border-blue-500 pl-4 text-gray-900 bg-white"
                        placeholder="Type a message"
                        value={inputText}
                        onChange={e => setInputText(e.target.value)}
                    />
                    <button
                        type="submit"
                        disabled={!inputText.trim()}
                        className="bg-primary text-white p-2 rounded-full w-10 h-10 flex items-center justify-center hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {/* Send Icon */}
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 ml-0.5">
                            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                        </svg>
                    </button>
                </form>
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
                        <h3 className="text-xl font-bold text-gray-900 mb-4">¿Eliminar chat?</h3>
                        <p className="text-gray-600 mb-6">
                            Se eliminarán todos los mensajes de este chat. Esta acción no se puede deshacer.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleDeleteChat}
                                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                            >
                                Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
