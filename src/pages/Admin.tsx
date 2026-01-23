import { useEffect, useState } from 'react';
import { AdminService, type UserData } from '../features/admin/adminService';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { NotificationService } from '../features/notifications/notificationService';
import ThemeCustomizer from '../components/ThemeCustomizer';
import { ThemeService } from '../features/theme/themeService';
import DarkModeToggle from '../components/DarkModeToggle';

export default function Admin() {
    const { user } = useAuth();
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState<UserData | null>(null);

    // Form states
    const [newUser, setNewUser] = useState({
        email: '',
        password: '',
        username: '',
        role: 'user' as 'user' | 'admin'
    });

    const [editData, setEditData] = useState({
        username: '',
        role: 'user' as 'user' | 'admin'
    });

    const [tempPassword, setTempPassword] = useState('');

    // App branding settings
    const [appName, setAppName] = useState(
        localStorage.getItem('appName') || 'AnonyChat'
    );
    const [appIcon, setAppIcon] = useState(
        localStorage.getItem('appIcon') || '💬'
    );

    // Sound settings
    const [selectedSound, setSelectedSound] = useState(
        localStorage.getItem('notificationSound') || 'beep'
    );

    const sounds = [
        { id: 'beep', name: '🔔 Beep (Clásico)', description: 'Tono simple y corto' },
        { id: 'ding', name: '🎵 Ding (Suave)', description: 'Tono melodioso' },
        { id: 'pop', name: '💫 Pop (Discreto)', description: 'Sonido sutil' },
        { id: 'chime', name: '🎶 Chime (Musical)', description: 'Acorde musical' },
        { id: 'none', name: '🔇 Sin sonido', description: 'Silencioso' }
    ];

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            const allUsers = await AdminService.getAllUsers();
            setUsers(allUsers);
        } catch (error) {
            console.error('Error loading users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await AdminService.createUser(
                newUser.email,
                newUser.password,
                newUser.username,
                newUser.role
            );
            setNewUser({ email: '', password: '', username: '', role: 'user' });
            setShowCreateModal(false);
            loadUsers();
            alert('Usuario creado exitosamente');
        } catch (error: any) {
            alert('Error al crear usuario: ' + error.message);
        }
    };

    const handleEditUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser) return;

        try {
            await AdminService.updateUser(selectedUser.id, {
                username: editData.username,
                role: editData.role
            });
            setShowEditModal(false);
            loadUsers();
            alert('Usuario actualizado exitosamente');
        } catch (error: any) {
            alert('Error al actualizar usuario: ' + error.message);
        }
    };

    const handleSetTempPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser) return;

        try {
            await AdminService.setTemporaryPassword(selectedUser.id, tempPassword);
            setTempPassword('');
            setShowPasswordModal(false);
            alert('Contraseña temporal establecida. El usuario deberá cambiarla en su próximo inicio de sesión.');
        } catch (error: any) {
            alert('Error al establecer contraseña temporal: ' + error.message);
        }
    };

    const handleDeleteUser = async (userId: string, username: string) => {
        if (!confirm('¿Estás seguro de eliminar al usuario "' + username + '"?')) return;

        try {
            await AdminService.deleteUser(userId);
            loadUsers();
            alert('Usuario eliminado exitosamente');
        } catch (error: any) {
            alert('Error al eliminar usuario: ' + error.message);
        }
    };

    const openEditModal = (u: UserData) => {
        setSelectedUser(u);
        setEditData({
            username: u.username,
            role: u.role
        });
        setShowEditModal(true);
    };

    const openPasswordModal = (u: UserData) => {
        setSelectedUser(u);
        setTempPassword('');
        setShowPasswordModal(true);
    };

    const handleSaveSound = () => {
        localStorage.setItem('notificationSound', selectedSound);
        alert('Configuración de sonido guardada');
    };

    const handleSaveBranding = () => {
        localStorage.setItem('appName', appName);
        localStorage.setItem('appIcon', appIcon);
        document.title = appName;
        ThemeService.updateFavicon(appIcon); // Update favicon
        alert('Configuración de marca guardada');
    };

    const playSound = (soundId: string) => {
        if (soundId === 'none') {
            alert('Este es el modo silencioso - no hay sonido');
            return;
        }

        const originalSound = localStorage.getItem('notificationSound');
        localStorage.setItem('notificationSound', soundId);
        NotificationService.playNotificationSound();
        if (originalSound) {
            localStorage.setItem('notificationSound', originalSound);
        }
    };

    if (loading) {
        return <div className="p-8">Cargando...</div>;
    }

    return (
        <div className="h-screen w-full bg-gray-50 dark:bg-gray-950 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700">
            <div className="max-w-3xl mx-auto px-4 py-8 md:py-12 space-y-8">

                {/* Minimal Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Settings & Admin</h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Manage users and application preferences</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <DarkModeToggle />
                        <Link
                            to="/"
                            className="bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium text-sm"
                        >
                            Esc to Chat
                        </Link>
                    </div>
                </div>

                {/* Main Content Grid - Single Column for Focus */}
                <div className="space-y-6">

                    {/* Brand & Appearance Card */}
                    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-800">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">App Appearance</h2>
                        </div>
                        <div className="p-6 space-y-6">
                            <ThemeCustomizer />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-100 dark:border-gray-800">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">App Name</label>
                                    <input
                                        type="text"
                                        value={appName}
                                        onChange={(e) => setAppName(e.target.value)}
                                        className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500/20 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">App Icon (Emoji)</label>
                                    <div className="flex gap-4">
                                        <input
                                            type="text"
                                            value={appIcon}
                                            onChange={(e) => setAppIcon(e.target.value)}
                                            className="w-20 bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 text-2xl text-center focus:ring-2 focus:ring-blue-500/20 transition-all"
                                            maxLength={2}
                                        />
                                        <button
                                            onClick={handleSaveBranding}
                                            className="flex-1 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-medium hover:opacity-90 transition-opacity"
                                        >
                                            Save Changes
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Notification Sounds Card */}
                    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Notification Sounds</h2>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => NotificationService.showNotification('Test System', 'If you see this, notifications work!')}
                                    className="text-sm font-medium text-green-600 dark:text-green-400 hover:underline flex items-center gap-1"
                                >
                                    <span>🧪</span> Test Push
                                </button>
                                <button
                                    onClick={handleSaveSound}
                                    className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
                                >
                                    Save Selection
                                </button>
                            </div>
                        </div>
                        <div className="p-2">
                            {sounds.map(sound => (
                                <label key={sound.id} className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-xl cursor-pointer transition-colors group">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedSound === sound.id ? 'border-blue-500' : 'border-gray-300 dark:border-gray-600'}`}>
                                            {selectedSound === sound.id && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full" />}
                                        </div>
                                        <input
                                            type="radio"
                                            name="sound"
                                            value={sound.id}
                                            checked={selectedSound === sound.id}
                                            onChange={(e) => setSelectedSound(e.target.value)}
                                            className="hidden"
                                        />
                                        <div>
                                            <div className="font-medium text-gray-900 dark:text-white">{sound.name}</div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">{sound.description}</div>
                                        </div>
                                    </div>
                                    {sound.id !== 'none' && (
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                playSound(sound.id);
                                            }}
                                            className="p-2 text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors opacity-0 group-hover:opacity-100"
                                        >
                                            ▶
                                        </button>
                                    )}
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Users Management Card */}
                    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Users</h2>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{users.length} registered users</p>
                            </div>
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                            >
                                + Add User
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm text-left">
                                <thead className="bg-gray-50 dark:bg-gray-950/50 text-gray-500 dark:text-gray-400 font-medium">
                                    <tr>
                                        <th className="px-6 py-4">User</th>
                                        <th className="px-6 py-4">Role</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {users.map(u => (
                                        <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-gray-900 dark:text-white">{u.username}</span>
                                                    <span className="text-xs text-gray-500 dark:text-gray-400">{u.email}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${u.role === 'admin'
                                                    ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border-purple-100 dark:border-purple-800'
                                                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700'
                                                    }`}>
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right space-x-2">
                                                <button onClick={() => openEditModal(u)} className="text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors">Edit</button>
                                                <button onClick={() => openPasswordModal(u)} className="text-gray-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors">Reset</button>
                                                {u.id !== user?.uid && (
                                                    <button onClick={() => handleDeleteUser(u.id, u.username)} className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors">Delete</button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            </div>

            {/* Modals - Keeping functionality, cleaning up styles */}
            {/* Create User Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-gray-100 dark:border-gray-800">
                        <h3 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">New User</h3>
                        <form onSubmit={handleCreateUser} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                                <input
                                    type="email"
                                    required
                                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 text-gray-900 dark:text-white"
                                    value={newUser.email}
                                    onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Username</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 text-gray-900 dark:text-white"
                                    value={newUser.username}
                                    onChange={e => setNewUser({ ...newUser, username: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 text-gray-900 dark:text-white"
                                    value={newUser.password}
                                    onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
                                <select
                                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 text-gray-900 dark:text-white"
                                    value={newUser.role}
                                    onChange={e => setNewUser({ ...newUser, role: e.target.value as 'user' | 'admin' })}
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="flex-1 py-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-gray-900 dark:bg-white text-white dark:text-gray-900 py-3 rounded-xl font-medium hover:opacity-90 transition-opacity"
                                >
                                    Create User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {showEditModal && selectedUser && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-gray-100 dark:border-gray-800">
                        <h3 className="text-xl font-bold mb-6 text-gray-900 dark:text-white">Edit User</h3>
                        <form onSubmit={handleEditUser} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Username</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 text-gray-900 dark:text-white"
                                    value={editData.username}
                                    onChange={e => setEditData({ ...editData, username: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
                                <select
                                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 text-gray-900 dark:text-white"
                                    value={editData.role}
                                    onChange={e => setEditData({ ...editData, role: e.target.value as 'user' | 'admin' })}
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(false)}
                                    className="flex-1 py-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-gray-900 dark:bg-white text-white dark:text-gray-900 py-3 rounded-xl font-medium hover:opacity-90 transition-opacity"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Password Reset Modal */}
            {showPasswordModal && selectedUser && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-gray-100 dark:border-gray-800">
                        <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">Reset Password</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                            Set a temporary password for <strong>{selectedUser.username}</strong>. They will be required to change it upon login.
                        </p>
                        <form onSubmit={handleSetTempPassword} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Temporary Password</label>
                                <input
                                    type="text"
                                    required
                                    minLength={6}
                                    placeholder="e.g., Temp123456"
                                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl p-3 text-gray-900 dark:text-white font-mono"
                                    value={tempPassword}
                                    onChange={e => setTempPassword(e.target.value)}
                                />
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowPasswordModal(false)}
                                    className="flex-1 py-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-medium transition-colors"
                                >
                                    Set Password
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
