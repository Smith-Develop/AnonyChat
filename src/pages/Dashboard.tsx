import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useChatListener } from '../hooks/useChatListener';
import ChatList from '../components/ChatList';
import ChatRoom from '../components/ChatRoom';
import DarkModeToggle from '../components/DarkModeToggle';
import { NotificationService } from '../features/notifications/notificationService';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export default function Dashboard() {
    const { user, logout } = useAuth();
    const [activeChatId, setActiveChatId] = useState<string | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);

    const [notificationPermission, setNotificationPermission] = useState(Notification.permission);

    const [showPreview, setShowPreview] = useState(true);

    // Initialize the global chat listener
    useChatListener();

    useEffect(() => {
        const checkAdmin = async () => {
            if (user) {
                const snap = await getDoc(doc(db, 'users', user.uid));
                if (snap.exists() && snap.data().role === 'admin') {
                    setIsAdmin(true);
                }
            }
        };
        checkAdmin();
    }, [user]);

    const requestNotificationPermission = async () => {
        const token = await NotificationService.init();
        if (token) {
            setNotificationPermission('granted');
            console.log('Token obtenido:', token);
            alert('FCM Token (Copia para probar en Firebase Console): ' + token);
        } else {
            setNotificationPermission('denied');
        }
    };
    return (
        <div className="h-[100dvh] overflow-hidden bg-gray-100 dark:bg-gray-900 grid grid-cols-1 md:grid-cols-[minmax(320px,1fr)_2fr] lg:grid-cols-[360px_1fr]">
            {/* Sidebar - Chat List */}
            <div className={`
                flex flex-col bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700
                ${activeChatId ? 'hidden md:flex' : 'flex'}
                h-full overflow-hidden
            `}>
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex flex-col gap-3 shrink-0">
                    <div className="flex justify-between items-center">
                        <Link to="/profile" className="flex items-center gap-3 hover:bg-gray-200 dark:hover:bg-gray-700/50 p-2 -ml-2 rounded-xl transition-colors group w-full mr-2">
                            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center overflow-hidden border border-blue-200 dark:border-blue-800 shrink-0">
                                {user?.photoURL ? (
                                    <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400 uppercase">
                                        {user?.email?.substring(0, 2) || 'US'}
                                    </span>
                                )}
                            </div>
                            <div className="flex flex-col flex-1 min-w-0">
                                <span className="font-bold text-gray-900 dark:text-white text-sm group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                                    {user?.displayName || user?.email?.split('@')[0] || 'User'}
                                </span>
                                <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium truncate">
                                    {user?.email}
                                </span>
                            </div>
                            <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </Link>

                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setShowPreview(!showPreview)}
                                className={`p-2 rounded-xl transition-colors ${showPreview ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                                title={showPreview ? "Hide Message Previews" : "Show Message Previews"}
                            >
                                {showPreview ? (
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                ) : (
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29" /></svg>
                                )}
                            </button>
                            {isAdmin && (
                                <Link
                                    to="/admin"
                                    className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 p-2 rounded-xl hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors"
                                    title="Admin Panel"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </Link>
                            )}
                            <DarkModeToggle />
                            <button
                                onClick={() => logout()}
                                className="flex items-center gap-1 ml-1 text-sm font-medium text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 transition-colors p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                                title="Logout"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                                <span className="hidden sm:inline">Logout</span>
                            </button>
                        </div>
                    </div>
                    {notificationPermission === 'default' && (
                        <button
                            onClick={requestNotificationPermission}
                            className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs py-2.5 px-3 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors text-center w-full font-medium"
                        >
                            🔔 Enable Notifications
                        </button>
                    )}
                </div>

                {/* Scrollable Chat List */}
                <div className="flex-1 overflow-y-auto scrollbar-thin dark:scrollbar-thumb-gray-600 scrollbar-thumb-gray-300">
                    <ChatList onSelectChat={setActiveChatId} activeChatId={activeChatId} showPreview={showPreview} />
                </div>
            </div>

            {/* Main Area - Chat Room */}
            <div className={`
                bg-gray-200 dark:bg-gray-900 flex flex-col h-full overflow-hidden relative
                ${!activeChatId ? 'hidden md:flex' : 'flex'}
            `}>
                {activeChatId ? (
                    <div className="absolute inset-0 w-full h-full">
                        <ChatRoom chatId={activeChatId} onBack={() => setActiveChatId(null)} />
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 p-8 text-center bg-gray-50 dark:bg-gray-950/50">
                        <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6 shadow-sm">
                            <svg className="w-10 h-10 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold text-gray-500 dark:text-gray-400 mb-2">Your Messages</h3>
                        <p className="max-w-xs mx-auto">Select a chat from the sidebar to start messaging securely.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
