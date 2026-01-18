import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChatListener } from '../hooks/useChatListener';
import ChatList from '../components/ChatList';
import ChatRoom from '../components/ChatRoom';
import DarkModeToggle from '../components/DarkModeToggle';

export default function Dashboard() {
    const { user, logout } = useAuth();
    const [activeChatId, setActiveChatId] = useState<string | null>(null);

    // Initialize the global chat listener
    useChatListener();

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden">
            {/* Sidebar - Chat List */}
            <div className={`w-full md:w-1/3 border-r bg-white flex flex-col ${activeChatId ? 'hidden md:flex' : 'flex'}`}>
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                    <div>
                        <h1 className="font-bold text-lg">Chats</h1>
                        <p className="text-xs text-gray-500">Logged in as {user?.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <DarkModeToggle />
                        <button onClick={() => logout()} className="text-sm text-red-500 hover:underline">Logout</button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                    <ChatList onSelectChat={setActiveChatId} activeChatId={activeChatId} />
                </div>
            </div>

            {/* Main Area - Chat Room */}
            <div className={`w-full md:w-2/3 bg-gray-200 flex flex-col ${!activeChatId ? 'hidden md:flex' : 'flex'}`}>
                {activeChatId ? (
                    <ChatRoom chatId={activeChatId} onBack={() => setActiveChatId(null)} />
                ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-400">
                        Select a chat to start messaging
                    </div>
                )}
            </div>
        </div>
    );
}
