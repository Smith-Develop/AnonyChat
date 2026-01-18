import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminService } from '../features/admin/adminService';

export default function Seed() {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const createRootAdmin = async () => {
        setLoading(true);
        setMessage('');
        setError('');

        try {
            // Check if any admin already exists
            const users = await AdminService.getAllUsers();
            const adminExists = users.some(u => u.role === 'admin');

            if (adminExists) {
                setError('Ya existe un usuario administrador. Esta ruta solo puede usarse una vez.');
                setLoading(false);
                return;
            }

            // Create root admin user
            const rootEmail = 'admin@anonychat.com';
            const rootPassword = 'Admin123456';
            const rootUsername = 'Root Admin';

            await AdminService.createUser(
                rootEmail,
                rootPassword,
                rootUsername,
                'admin'
            );

            setMessage(`
                ✅ Usuario administrador creado exitosamente!
                
                Email: ${rootEmail}
                Contraseña: ${rootPassword}
                
                ⚠️ IMPORTANTE: Cambia esta contraseña inmediatamente después de iniciar sesión.
            `);

            // Redirect to login after 5 seconds
            setTimeout(() => {
                navigate('/login');
            }, 5000);

        } catch (err: any) {
            console.error('Error creating root admin:', err);
            setError('Error al crear usuario administrador: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        🌱 Inicializar Sistema
                    </h1>
                    <p className="text-gray-600 text-sm">
                        Crear usuario administrador inicial
                    </p>
                </div>

                {!message && !error && (
                    <div className="mb-6">
                        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
                            <div className="flex">
                                <div className="flex-shrink-0">
                                    <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm text-yellow-700">
                                        Esta acción creará el usuario administrador principal.
                                        Solo puede ejecutarse una vez.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={createRootAdmin}
                            disabled={loading}
                            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                        >
                            {loading ? 'Creando...' : 'Crear Usuario Administrador'}
                        </button>
                    </div>
                )}

                {message && (
                    <div className="bg-green-50 border-l-4 border-green-400 p-4">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <pre className="text-sm text-green-700 whitespace-pre-wrap font-mono">
                                    {message}
                                </pre>
                                <p className="text-xs text-green-600 mt-2">
                                    Redirigiendo al login en 5 segundos...
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {error && (
                    <div className="bg-red-50 border-l-4 border-red-400 p-4">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-6 text-center">
                    <button
                        onClick={() => navigate('/login')}
                        className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
                    >
                        ← Volver al Login
                    </button>
                </div>
            </div>
        </div>
    );
}
