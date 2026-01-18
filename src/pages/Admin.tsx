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
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Panel de Administración</h1>
                    <div className="flex items-center gap-3">
                        <DarkModeToggle />
                        <Link to="/" className="text-blue-600 hover:underline">← Volver al Chat</Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* User Management */}
                    <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-semibold text-gray-800">Gestión de Usuarios</h2>
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
                            >
                                + Crear Usuario
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead>
                                    <tr className="bg-gray-100 text-left">
                                        <th className="p-3 text-sm font-semibold">Usuario</th>
                                        <th className="p-3 text-sm font-semibold">Email</th>
                                        <th className="p-3 text-sm font-semibold">Rol</th>
                                        <th className="p-3 text-sm font-semibold">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(u => (
                                        <tr key={u.id} className="border-t hover:bg-gray-50">
                                            <td className="p-3 text-sm">{u.username}</td>
                                            <td className="p-3 text-sm">{u.email}</td>
                                            <td className="p-3 text-sm">
                                                <span className={`px-2 py-1 rounded text-xs ${u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td className="p-3 text-sm space-x-2">
                                                <button
                                                    onClick={() => openEditModal(u)}
                                                    className="text-blue-600 hover:text-blue-800"
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    onClick={() => openPasswordModal(u)}
                                                    className="text-orange-600 hover:text-orange-800"
                                                >
                                                    Reset Pass
                                                </button>
                                                {u.id !== user?.uid && (
                                                    <button
                                                        onClick={() => handleDeleteUser(u.id, u.username)}
                                                        className="text-red-600 hover:text-red-800"
                                                    >
                                                        Eliminar
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Settings Panel */}
                    <div className="space-y-6">
                        {/* Theme Customization */}
                        <ThemeCustomizer />

                        {/* App Branding */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Marca de la App</h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de la App</label>
                                    <input
                                        type="text"
                                        value={appName}
                                        onChange={(e) => setAppName(e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg p-2 text-gray-900"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Icono de la App (Emoji)</label>
                                    <input
                                        type="text"
                                        value={appIcon}
                                        onChange={(e) => setAppIcon(e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg p-2 text-gray-900 text-2xl text-center"
                                        maxLength={2}
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Usa un emoji como icono</p>
                                </div>

                                <button
                                    onClick={handleSaveBranding}
                                    className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                                >
                                    Guardar Marca
                                </button>
                            </div>
                        </div>

                        {/* Sound Settings */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Sonidos de Notificación</h2>

                            <div className="space-y-3">
                                <p className="text-sm text-gray-600">Selecciona el sonido para mensajes:</p>

                                {sounds.map(sound => (
                                    <div key={sound.id} className="flex items-center justify-between p-3 border rounded hover:bg-gray-50">
                                        <label className="flex items-center cursor-pointer flex-1">
                                            <input
                                                type="radio"
                                                name="sound"
                                                value={sound.id}
                                                checked={selectedSound === sound.id}
                                                onChange={(e) => setSelectedSound(e.target.value)}
                                                className="mr-3"
                                            />
                                            <div>
                                                <div className="text-sm font-medium">{sound.name}</div>
                                                <div className="text-xs text-gray-500">{sound.description}</div>
                                            </div>
                                        </label>
                                        {sound.id !== 'none' && (
                                            <button
                                                onClick={() => playSound(sound.id)}
                                                className="text-blue-600 hover:text-blue-800 text-sm ml-2"
                                            >
                                                ▶ Probar
                                            </button>
                                        )}
                                    </div>
                                ))}

                                <button
                                    onClick={handleSaveSound}
                                    className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition mt-4"
                                >
                                    Guardar Sonido
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Create User Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 max-w-md w-full">
                        <h3 className="text-2xl font-bold mb-6">Crear Nuevo Usuario</h3>
                        <form onSubmit={handleCreateUser} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input
                                    type="email"
                                    required
                                    className="w-full border border-gray-300 rounded-lg p-2 text-gray-900"
                                    value={newUser.email}
                                    onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de Usuario</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full border border-gray-300 rounded-lg p-2 text-gray-900"
                                    value={newUser.username}
                                    onChange={e => setNewUser({ ...newUser, username: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    className="w-full border border-gray-300 rounded-lg p-2 text-gray-900"
                                    value={newUser.password}
                                    onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                                <select
                                    className="w-full border border-gray-300 rounded-lg p-2 text-gray-900"
                                    value={newUser.role}
                                    onChange={e => setNewUser({ ...newUser, role: e.target.value as 'user' | 'admin' })}
                                >
                                    <option value="user">Usuario</option>
                                    <option value="admin">Administrador</option>
                                </select>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    type="submit"
                                    className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
                                >
                                    Crear
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {showEditModal && selectedUser && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 max-w-md w-full">
                        <h3 className="text-2xl font-bold mb-6">Editar Usuario</h3>
                        <form onSubmit={handleEditUser} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de Usuario</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full border border-gray-300 rounded-lg p-2 text-gray-900"
                                    value={editData.username}
                                    onChange={e => setEditData({ ...editData, username: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                                <select
                                    className="w-full border border-gray-300 rounded-lg p-2 text-gray-900"
                                    value={editData.role}
                                    onChange={e => setEditData({ ...editData, role: e.target.value as 'user' | 'admin' })}
                                >
                                    <option value="user">Usuario</option>
                                    <option value="admin">Administrador</option>
                                </select>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    type="submit"
                                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                                >
                                    Guardar
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(false)}
                                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Password Reset Modal */}
            {showPasswordModal && selectedUser && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 max-w-md w-full">
                        <h3 className="text-2xl font-bold mb-4">Restablecer Contraseña</h3>
                        <p className="text-sm text-gray-600 mb-6">
                            Establece una contraseña temporal para <strong>{selectedUser.username}</strong>.
                            El usuario deberá cambiarla en su próximo inicio de sesión.
                        </p>
                        <form onSubmit={handleSetTempPassword} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña Temporal</label>
                                <input
                                    type="text"
                                    required
                                    minLength={6}
                                    placeholder="Ej: Temp123456"
                                    className="w-full border border-gray-300 rounded-lg p-2 text-gray-900"
                                    value={tempPassword}
                                    onChange={e => setTempPassword(e.target.value)}
                                />
                                <p className="text-xs text-gray-500 mt-1">Mínimo 6 caracteres</p>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    type="submit"
                                    className="flex-1 bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700"
                                >
                                    Establecer
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowPasswordModal(false)}
                                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
