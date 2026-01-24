import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import DarkModeToggle from '../components/DarkModeToggle';

export default function Register() {
    const { t, i18n } = useTranslation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [error, setError] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await register(email, password, username);
            navigate('/');
        } catch (err: any) {
            setError(t('common.error') + ': ' + err.message);
            console.error(err);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4 transition-colors duration-200">
            {/* Language & Theme Config - Top Right */}
            <div className="absolute top-4 right-4 flex items-center gap-2">
                <div className="flex bg-white dark:bg-gray-800 rounded-lg p-1 border border-gray-200 dark:border-gray-700 shadow-sm">
                    <button
                        onClick={() => i18n.changeLanguage('en')}
                        className={`px-2 py-1 rounded text-lg ${i18n.language.startsWith('en') ? 'bg-blue-100 dark:bg-blue-900/30' : 'opacity-50 hover:opacity-100'}`}
                        title="English"
                    >
                        🇺🇸
                    </button>
                    <button
                        onClick={() => i18n.changeLanguage('es')}
                        className={`px-2 py-1 rounded text-lg ${i18n.language.startsWith('es') ? 'bg-blue-100 dark:bg-blue-900/30' : 'opacity-50 hover:opacity-100'}`}
                        title="Español"
                    >
                        🇪🇸
                    </button>
                </div>
                <DarkModeToggle />
            </div>

            <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl shadow-xl w-full max-w-md border border-gray-100 dark:border-gray-800">

                {/* Brand Header */}
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-gradient-to-tr from-emerald-600 to-teal-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-emerald-500/30 mb-4 transform -rotate-3">
                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{t('register.title')}</h1>
                    <p className="text-gray-500 dark:text-gray-400">{t('register.subtitle')}</p>
                </div>

                {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-xl mb-6 text-sm flex items-center gap-2 border border-red-100 dark:border-red-900/30">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 ml-1">{t('register.username')}</label>
                        <input
                            type="text"
                            required
                            className="block w-full bg-gray-50 dark:bg-gray-800 border-0 rounded-xl px-4 py-3 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-emerald-600 dark:focus:ring-emerald-500 sm:text-sm sm:leading-6 transition-all"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder={t('register.usernamePlaceholder')}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 ml-1">{t('login.email')}</label>
                        <input
                            type="email"
                            required
                            className="block w-full bg-gray-50 dark:bg-gray-800 border-0 rounded-xl px-4 py-3 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-emerald-600 dark:focus:ring-emerald-500 sm:text-sm sm:leading-6 transition-all"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t('login.emailPlaceholder')}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 ml-1">{t('login.password')}</label>
                        <input
                            type="password"
                            required
                            className="block w-full bg-gray-50 dark:bg-gray-800 border-0 rounded-xl px-4 py-3 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-700 focus:ring-2 focus:ring-inset focus:ring-emerald-600 dark:focus:ring-emerald-500 sm:text-sm sm:leading-6 transition-all"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={t('login.passwordPlaceholder')}
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                        {t('register.submit')}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/login')}
                        className="w-full mt-3 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 font-bold py-3.5 px-4 rounded-xl border border-gray-200 dark:border-gray-700 transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                        {t('register.loginLink')}
                    </button>
                </form>

                <p className="mt-8 text-center text-xs text-gray-400 dark:text-gray-500">
                    {t('login.footer')}
                </p>
            </div>
        </div>
    );
}
