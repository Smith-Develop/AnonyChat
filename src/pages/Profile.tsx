import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePin } from '../context/PinContext';
import { updateProfile, updatePassword } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore'; // Added updateDoc
import { db } from '../lib/firebase';
import { useTranslation } from 'react-i18next';

const PRESET_AVATARS = [
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Felix',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Aneka',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Zoe',
    'https://api.dicebear.com/7.x/lorelei/svg?seed=Jack',
    'https://api.dicebear.com/7.x/notionists/svg?seed=Oliver',
    'https://api.dicebear.com/7.x/notionists/svg?seed=Maya',
    'https://api.dicebear.com/7.x/notionists/svg?seed=Luna',
    'https://api.dicebear.com/7.x/notionists/svg?seed=Bear',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Midnight',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Shadow',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Spark',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Willow',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Sasha',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Leo',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Misty',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Coco',


];

import { ChatService } from '../features/chat/chatService';

const PinManagement = () => {
    const { t } = useTranslation();
    const { hasPin, setPin, removePin } = usePin();
    const [pinInput, setPinInput] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    const handleSavePin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (pinInput.length === 4) {
            await setPin(pinInput);
            setPinInput('');
            setIsEditing(false);
            alert(t('security.pinSetSuccess'));
        }
    };

    const handleRemovePin = () => {
        if (window.confirm('Are you sure you want to remove the PIN?')) {
            removePin();
            alert(t('security.pinRemoved'));
        }
    };

    if (!isEditing && !hasPin) {
        return (
            <button
                onClick={() => setIsEditing(true)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-lg shadow-blue-500/20"
            >
                {t('security.createPin')}
            </button>
        );
    }

    if (!isEditing && hasPin) {
        return (
            <div className="space-y-3">
                <button
                    onClick={() => setIsEditing(true)}
                    className="w-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white font-bold py-3 px-4 rounded-xl transition-colors border border-gray-200 dark:border-gray-700"
                >
                    {t('security.changePin')}
                </button>
                <button
                    onClick={handleRemovePin}
                    className="w-full bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 font-bold py-3 px-4 rounded-xl transition-colors border border-red-100 dark:border-red-900/30"
                >
                    {t('security.removePin')}
                </button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSavePin} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {hasPin ? t('security.changePin') : t('security.createPin')}
                </label>
                <div className="flex gap-2">
                    <input
                        type="password"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={pinInput}
                        onChange={(e) => setPinInput(e.target.value)}
                        placeholder={t('security.pinPlaceholder')}
                        className="flex-1 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all dark:text-white text-center text-lg tracking-widest"
                        maxLength={4}
                        autoFocus
                    />
                    <button
                        type="button"
                        onClick={() => { setIsEditing(false); setPinInput(''); }}
                        className="px-4 py-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                    >
                        {t('dashboard.cancel')}
                    </button>
                </div>
            </div>
            <button
                type="submit"
                disabled={pinInput.length !== 4}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-lg shadow-blue-500/20"
            >
                {t('common.save') || "Save"}
            </button>
        </form>
    );
};

export default function Profile() {
    const { t, i18n } = useTranslation();
    const { user } = useAuth();
    const [isAdmin, setIsAdmin] = useState(false);
    const [displayName, setDisplayName] = useState(user?.displayName || '');

    // Password State
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [isSavingPassword, setIsSavingPassword] = useState(false);

    // Avatar State
    const [selectedAvatar, setSelectedAvatar] = useState(user?.photoURL || PRESET_AVATARS[0]);
    const [isSavingAvatar, setIsSavingAvatar] = useState(false);

    useEffect(() => {
        const checkAdmin = async () => {
            if (user) {
                const snap = await getDoc(doc(db, 'users', user.uid));
                if (snap.exists()) {
                    const data = snap.data();
                    if (data.role === 'admin') {
                        setIsAdmin(true);
                    }
                    if (data.username) {
                        setDisplayName(data.username);
                    }
                }
            }
        };
        checkAdmin();
    }, [user]);

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        if (newPassword !== confirmPassword) {
            setPasswordError(t('profile.passwordMismatch'));
            return;
        }

        if (newPassword.length < 6) {
            setPasswordError(t('profile.passwordTooShort'));
            return;
        }

        if (!user) return;

        setIsSavingPassword(true);
        try {
            await updatePassword(user, newPassword);
            setPasswordSuccess(t('profile.passwordUpdated'));
            setNewPassword('');
            setConfirmPassword('');
        } catch (err: any) {
            console.error(err);
            if (err.code === 'auth/requires-recent-login') {
                setPasswordError("Please logout and login again to change your password.");
            } else {
                setPasswordError(t('common.error') + ": " + err.message);
            }
        } finally {
            setIsSavingPassword(false);
        }
    };

    const handleUpdateAvatar = async (url: string) => {
        if (!user) return;
        setSelectedAvatar(url);
        setIsSavingAvatar(true);
        try {
            // 1. Update Auth Profile
            await updateProfile(user, { photoURL: url });

            // 2. Update Firestore User Document (Crucial for other users to see it)
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, { photoURL: url });

            // Optional: Update local state immediately if needed, though user.photoURL should update
        } catch (err) {
            console.error("Error updating avatar", err);
        } finally {
            setIsSavingAvatar(false);
        }
    };

    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const { current } = scrollContainerRef;
            const scrollAmount = direction === 'left' ? -200 : 200;
            current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200 h-screen w-full overflow-y-auto scrollbar-thin">
            {/* Header */}
            <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 sticky top-0 z-10">
                <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link to="/" className="p-2 -ml-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                        </Link>
                        <h1 className="text-xl font-bold tracking-tight">{t('profile.title')}</h1>
                    </div>
                </div>
            </div>

            <main className="max-w-3xl mx-auto px-4 py-8 md:py-12 space-y-6">

                {/* User Info Card */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 flex items-center gap-4">
                    <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center overflow-hidden border-2 border-blue-500/20">
                        {user?.photoURL ? (
                            <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400 uppercase">
                                {user?.email?.substring(0, 2) || 'US'}
                            </span>
                        )}
                    </div>
                    <div>
                        <h2 className="text-lg font-bold">{displayName || t('common.user')}</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
                    </div>
                </div>

                {/* Admin Dashboard Button */}
                {isAdmin && (
                    <Link
                        to="/admin"
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 px-6 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 transition-all hover:scale-[1.02]"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {t('dashboard.adminPanel')}
                    </Link>
                )}

                {/* Language Selector */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t('profile.language')}</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t('profile.selectLanguage')}</p>
                    </div>
                    <div className="p-6">
                        <div className="flex gap-4">
                            <button
                                onClick={() => i18n.changeLanguage('en')}
                                className={`flex-1 py-3 px-4 rounded-xl border-2 font-medium transition-all flex items-center justify-center gap-2
                                    ${i18n.language.startsWith('en')
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300'
                                    }`}
                            >
                                <span className="text-xl">🇺🇸</span> English
                            </button>
                            <button
                                onClick={() => i18n.changeLanguage('es')}
                                className={`flex-1 py-3 px-4 rounded-xl border-2 font-medium transition-all flex items-center justify-center gap-2
                                    ${i18n.language.startsWith('es')
                                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300'
                                    }`}
                            >
                                <span className="text-xl">🇪🇸</span> Español
                            </button>
                        </div>
                    </div>
                </div>

                {/* Avatar Selection Card */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t('profile.chooseAvatar')}</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t('profile.chooseAvatarHelp')}</p>
                    </div>
                    <div className="p-6 relative group">
                        {/* Left Arrow */}
                        <button
                            onClick={() => scroll('left')}
                            className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/80 dark:bg-gray-800/80 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0 hidden sm:flex items-center justify-center hover:bg-white dark:hover:bg-gray-700 text-gray-700 dark:text-white"
                            aria-label="Scroll Left"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        </button>

                        {/* Right Arrow */}
                        <button
                            onClick={() => scroll('right')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/80 dark:bg-gray-800/80 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0 hidden sm:flex items-center justify-center hover:bg-white dark:hover:bg-gray-700 text-gray-700 dark:text-white"
                            aria-label="Scroll Right"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                        </button>

                        <div
                            ref={scrollContainerRef}
                            className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-700 hover:scrollbar-thumb-blue-400 dark:hover:scrollbar-thumb-blue-600 scrollbar-track-transparent snap-x scrollbar-thumb-rounded-full flex-nowrap"
                        >
                            {PRESET_AVATARS.map((url, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleUpdateAvatar(url)}
                                    className={`
                                        flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 snap-center
                                        relative rounded-full overflow-hidden transition-all
                                        ${selectedAvatar === url ? 'ring-4 ring-blue-500 ring-offset-2 dark:ring-offset-gray-900 scale-110' : 'hover:scale-105 opacity-80 hover:opacity-100'}
                                    `}
                                >
                                    <img src={url} alt={`Avatar ${idx}`} className="w-full h-full object-cover bg-gray-100 dark:bg-gray-800" />
                                    {isSavingAvatar && selectedAvatar === url && (
                                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                            <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"></div>
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* PIN Management Card */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t('security.enablePin')}</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t('security.enablePinHelp')}</p>
                    </div>
                    <div className="p-6">
                        <PinManagement />
                    </div>
                </div>

                {/* Password Change Card */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t('profile.changePassword')}</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t('profile.changePasswordHelp')}</p>
                    </div>
                    <div className="p-6">
                        <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-md">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('profile.newPassword')}</label>
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all dark:text-white"
                                    placeholder={t('profile.newPassword')}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('profile.confirmPassword')}</label>
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all dark:text-white"
                                    placeholder={t('profile.confirmPassword')}
                                />
                            </div>

                            {passwordError && (
                                <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg">
                                    {passwordError}
                                </div>
                            )}

                            {passwordSuccess && (
                                <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-sm rounded-lg">
                                    {passwordSuccess}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isSavingPassword || !newPassword}
                                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-2.5 px-6 rounded-xl transition-colors shadow-lg shadow-blue-500/20"
                            >
                                {isSavingPassword ? t('profile.updating') : t('profile.updatePassword')}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Danger Zone */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-red-100 dark:border-red-900/30 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800">
                        <h2 className="text-lg font-semibold text-red-600 dark:text-red-400">{t('profile.dangerZone')}</h2>
                    </div>
                    <div className="p-6">
                        <button
                            onClick={async () => {
                                if (window.confirm(t('profile.deleteAllChatsConfirm'))) {
                                    await ChatService.deleteAllChats();
                                    alert(t('profile.chatsDeleted'));
                                    // Optional: Redirect or refresh
                                    window.location.href = '/';
                                }
                            }}
                            className="w-full bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 font-bold py-3 px-4 rounded-xl transition-colors border border-red-100 dark:border-red-900/30"
                        >
                            {t('profile.deleteAllChats')}
                        </button>
                    </div>
                </div>

            </main>
        </div>
    );
}
