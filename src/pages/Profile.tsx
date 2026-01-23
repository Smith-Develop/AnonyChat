import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { updateProfile, updatePassword } from 'firebase/auth';

const PRESET_AVATARS = [
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Zoe',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=Jack',
    'https://api.dicebear.com/7.x/bottts/svg?seed=Bot1',
    'https://api.dicebear.com/7.x/bottts/svg?seed=Bot2',
    'https://api.dicebear.com/7.x/shapes/svg?seed=Shape1',
];

export default function Profile() {
    const { user } = useAuth();


    // Password State
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [isSavingPassword, setIsSavingPassword] = useState(false);

    // Avatar State
    const [selectedAvatar, setSelectedAvatar] = useState(user?.photoURL || PRESET_AVATARS[0]);
    const [isSavingAvatar, setIsSavingAvatar] = useState(false);

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        if (newPassword !== confirmPassword) {
            setPasswordError("Passwords don't match");
            return;
        }

        if (newPassword.length < 6) {
            setPasswordError("Password must be at least 6 characters");
            return;
        }

        if (!user) return;

        setIsSavingPassword(true);
        try {
            await updatePassword(user, newPassword);
            setPasswordSuccess("Password updated successfully!");
            setNewPassword('');
            setConfirmPassword('');
        } catch (err: any) {
            console.error(err);
            if (err.code === 'auth/requires-recent-login') {
                setPasswordError("Please logout and login again to change your password.");
            } else {
                setPasswordError("Error updating password: " + err.message);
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
            await updateProfile(user, { photoURL: url });
        } catch (err) {
            console.error("Error updating avatar", err);
        } finally {
            setIsSavingAvatar(false);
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
                        <h1 className="text-xl font-bold tracking-tight">Your Profile</h1>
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
                        <h2 className="text-lg font-bold">{user?.displayName || 'User'}</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
                    </div>
                </div>

                {/* Avatar Selection Card */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Choose Avatar</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Select a preset avatar to update your profile picture.</p>
                    </div>
                    <div className="p-6">
                        <div className="grid grid-cols-4 sm:grid-cols-7 gap-4">
                            {PRESET_AVATARS.map((url, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleUpdateAvatar(url)}
                                    className={`
                                        relative rounded-full aspect-square overflow-hidden transition-all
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

                {/* Password Change Card */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Change Password</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Ensure your account is using a long, random password to stay secure.</p>
                    </div>
                    <div className="p-6">
                        <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-md">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">New Password</label>
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all dark:text-white"
                                    placeholder="Min. 6 characters"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Confirm Password</label>
                                <input
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all dark:text-white"
                                    placeholder="Re-enter password"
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
                                {isSavingPassword ? 'Updating...' : 'Update Password'}
                            </button>
                        </form>
                    </div>
                </div>

            </main>
        </div>
    );
}
