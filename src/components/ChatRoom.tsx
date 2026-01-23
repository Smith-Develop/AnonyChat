import React, { useState, useEffect, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/db';
import { ChatService } from '../features/chat/chatService';
import { useAuth } from '../context/AuthContext';
import { decryptMessage } from '../lib/crypto';
import { format } from 'date-fns';
import DarkModeToggle from './DarkModeToggle';
import { useTranslation } from 'react-i18next';

interface ChatRoomProps {
    chatId: string;
    onBack: () => void;
}

export default function ChatRoom({ chatId, onBack }: ChatRoomProps) {
    const { t } = useTranslation();
    const { user, encryptionKey } = useAuth();
    const [inputText, setInputText] = useState('');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // ... (Hooks equivalent)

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
            alert(t('chatRoom.errorDeleting'));
        }
    };

    if (!encryptionKey) return <div>{t('chatRoom.loadingKey')}</div>;

    return (
        <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900 relative">
            {/* Header */}
            <div className="backdrop-blur-md p-4 flex items-center justify-between sticky top-0 z-20 shadow-sm border-b border-gray-100">
                <div className="flex items-center gap-3">
                    <button onClick={onBack} className="md:hidden text-gray-500 hover:text-gray-700 transition rounded-full p-1 hover:bg-gray-100">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </button>

                    <div className="relative">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg shadow-sm border border-white overflow-hidden">
                            {chatInfo?.photoURL ? (
                                <img src={chatInfo.photoURL} alt={chatInfo.name} className="w-full h-full object-cover" />
                            ) : (
                                chatInfo?.name?.charAt(0).toUpperCase() || '?'
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col">
                        <h2 className="font-bold text-gray-900 leading-tight">{chatInfo?.name || 'Chat'}</h2>
                        <span className="text-xs text-green-500 font-medium hidden">{t('chatRoom.activeNow')}</span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <DarkModeToggle />
                    <button
                        onClick={() => setShowDeleteModal(true)}
                        className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-xl transition duration-200"
                        title={t('chatRoom.deleteChat')}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900 scroll-smooth">
                {messages?.map(msg => {
                    const isMe = msg.senderId === user?.uid;
                    const text = decryptMessage(msg.content, encryptionKey);

                    return (
                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} group`}>
                            <div className={`
                                max-w-[75%] p-3.5 shadow-sm relative text-sm sm:text-base transition-all duration-200
                                ${isMe
                                    ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl rounded-tr-sm'
                                    : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-2xl rounded-tl-sm border border-gray-100 dark:border-gray-700'
                                }
                            `}>
                                <p className="leading-relaxed break-words">{text}</p>
                                <div className={`
                                    text-[10px] mt-1 flex items-center justify-end gap-1
                                    ${isMe ? 'text-blue-100' : 'text-gray-400'}
                                `}>
                                    {format(new Date(msg.timestamp), 'HH:mm')}
                                    {isMe && (
                                        <span className="opacity-80">
                                            {msg.status === 'sent' ? '✓' : '✓✓'}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} className="pt-2" />
            </div>

            {/* Input Area */}
            <div className="pt-4 pb-2 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 sticky bottom-0 z-10 pb-[env(safe-area-inset-bottom,20px)]">
                <form onSubmit={handleSend} className="flex gap-2 items-end max-w-4xl mx-auto max-sm:mx-2">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            className="w-full pl-5 pr-12 py-3.5 bg-gray-100 dark:bg-gray-800 border-0 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:bg-white dark:focus:bg-gray-800 transition-all text-gray-900 dark:text-white placeholder-gray-500"
                            placeholder={t('chatRoom.typeMessage')}
                            value={inputText}
                            onChange={e => setInputText(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={!inputText.trim()}
                        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 text-white p-3.5 rounded-2xl shadow-lg shadow-blue-500/30 transition-all duration-200 transform active:scale-95 flex-shrink-0"
                    >
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 translate-x-0.5">
                            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                        </svg>
                    </button>
                </form>
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-sm w-full mx-4 border border-gray-100 dark:border-gray-700 shadow-2xl">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{t('chatRoom.deleteModalTitle')}</h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            {t('chatRoom.deleteModalText')}
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                            >
                                {t('chatRoom.cancel')}
                            </button>
                            <button
                                onClick={handleDeleteChat}
                                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition shadow-lg shadow-red-500/30"
                            >
                                {t('chatRoom.delete')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
