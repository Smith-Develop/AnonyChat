import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/db'; // Dexie
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db as firestore, auth } from '../lib/firebase';
import { format } from 'date-fns';
import { decryptMessage } from '../lib/crypto';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

interface ChatListProps {
    onSelectChat: (chatId: string) => void;
    activeChatId: string | null;
    showPreview: boolean;
}

// Helper component for decrypted preview
function DecryptedPreview({ content, encryptionKey }: { content: string, encryptionKey: string | null }) {
    if (!content) return <span className="text-gray-400 italic">No messages</span>;
    if (!encryptionKey) return <span className="text-gray-400">••••••••••••</span>;

    try {
        const decrypted = decryptMessage(content, encryptionKey);
        return (
            <span className="text-gray-500 dark:text-gray-400 truncate block">
                {decrypted}
            </span>
        );
    } catch (e) {
        return <span className="text-red-400 text-xs">Error decrypting</span>;
    }
}

export default function ChatList({ onSelectChat, activeChatId, showPreview }: ChatListProps) {
    const { t } = useTranslation();
    const chats = useLiveQuery(() => db.chats.orderBy('lastMessageTimestamp').reverse().toArray());
    const { encryptionKey } = useAuth(); // Get key for decryption
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleCreateChat = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const normalizedQuery = searchQuery.trim().toLowerCase();

        try {
            console.log('Searching for user:', normalizedQuery);

            let q = query(collection(firestore, 'users'), where('email', '==', normalizedQuery));
            let snapshot = await getDocs(q);

            if (snapshot.empty) {
                // Try username
                q = query(collection(firestore, 'users'), where('username', '==', normalizedQuery));
                snapshot = await getDocs(q);
            }

            if (snapshot.empty) {
                setError(t('dashboard.userNotFound') || 'User not found'); // Needs key
                setIsLoading(false);
                return;
            }

            const recipientData = snapshot.docs[0].data();
            const recipientId = snapshot.docs[0].id;
            const myUid = auth.currentUser?.uid;

            if (recipientId === myUid) {
                setError("You can't chat with yourself");
                setIsLoading(false);
                return;
            }

            // 2. Add to Dexie locally
            const existingChat = await db.chats.get(recipientId);
            if (existingChat) {
                onSelectChat(recipientId);
                closeModal();
                return;
            }

            // Create new chat
            const newChat = {
                id: recipientId,
                participants: [myUid!, recipientId],
                type: 'private' as const,
                unreadCount: 0,
                lastMessageTimestamp: Date.now(),
                name: recipientData.username || recipientData.email,
                photoURL: recipientData.photoURL
            };

            await db.chats.put(newChat);
            onSelectChat(recipientId);
            closeModal();

        } catch (err) {
            console.error(err);
            setError(t('common.error'));
        } finally {
            setIsLoading(false);
        }
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSearchQuery('');
        setError('');
        setIsLoading(false);
    };

    return (
        <div className="flex flex-col h-full bg-white dark:bg-gray-800 relative">
            {/* Chat List */}
            <div className="flex-1 overflow-y-auto pb-20 scrollbar-thin dark:scrollbar-thumb-gray-600 scrollbar-thumb-gray-300">
                {chats?.map(chat => (
                    <div
                        key={chat.id}
                        onClick={() => onSelectChat(chat.id)}
                        className={`
                            p-4 border-b border-gray-50 dark:border-gray-700/50 cursor-pointer transition-colors
                            ${activeChatId === chat.id
                                ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-l-blue-500' // Active state
                                : 'hover:bg-gray-50 dark:hover:bg-gray-700/30 border-l-4 border-l-transparent' // Inactive state
                            }
                        `}
                    >
                        <div className="flex items-center gap-3">
                            {/* Avatar */}
                            <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 shrink-0 border border-gray-100 dark:border-gray-600">
                                {chat.photoURL ? (
                                    <img src={chat.photoURL} alt={chat.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-gray-500 font-bold bg-gray-100 dark:bg-gray-800">
                                        {chat.name?.substring(0, 2).toUpperCase() || '??'}
                                    </div>
                                )}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start mb-0.5">
                                    <h3 className={`font-semibold text-sm truncate pr-2 ${activeChatId === chat.id ? 'text-blue-900 dark:text-blue-100' : 'text-gray-900 dark:text-gray-100'}`}>
                                        {chat.name || t('common.unknown')}
                                    </h3>
                                    {chat.lastMessageTimestamp && (
                                        <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium whitespace-nowrap">
                                            {format(new Date(chat.lastMessageTimestamp), 'HH:mm')}
                                        </span>
                                    )}
                                </div>
                                <div className="flex justify-between items-center">
                                    <div className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-[90%]">
                                        {showPreview ? (
                                            <DecryptedPreview content={chat.lastMessage || ''} encryptionKey={encryptionKey} />
                                        ) : (
                                            '••••••••••••'
                                        )}
                                    </div>
                                    {chat.unreadCount > 0 && (
                                        <span className="bg-blue-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-sm min-w-[1.25rem] text-center ml-2">
                                            {chat.unreadCount}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {chats?.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-48 text-gray-400 p-4 text-center">
                        <svg className="w-12 h-12 mb-2 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        <p className="text-sm">{t('dashboard.noChats')}</p>
                        <p className="text-xs mt-1">{t('dashboard.startChat')}</p>
                    </div>
                )}
            </div>

            {/* Floating Action Button (FAB) */}
            {!activeChatId && (
                <div className="absolute bottom-6 right-6 z-10">
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-blue-500/30"
                        title={t('dashboard.newChat')}
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                    </button>
                </div>
            )}

            {/* New Chat Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden transform transition-all scale-100">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{t('dashboard.newChat')}</h3>
                                <button onClick={closeModal} className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <form onSubmit={handleCreateChat} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                        {t('dashboard.searchPlaceholder')}
                                    </label>
                                    <input
                                        type="text"
                                        placeholder={t('dashboard.searchPlaceholder')}
                                        className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                                        value={searchQuery}
                                        onChange={e => setSearchQuery(e.target.value)}
                                        autoFocus
                                        required
                                    />
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                        {t('dashboard.searchHelp')}
                                    </p>
                                </div>

                                {error && (
                                    <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg flex items-center gap-2">
                                        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        {error}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={isLoading || !searchQuery.trim()}
                                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-medium py-3 rounded-xl transition-all shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2"
                                >
                                    {isLoading ? (
                                        <>
                                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            {t('dashboard.searching')}
                                        </>
                                    ) : (
                                        t('dashboard.startChatBtn')
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
