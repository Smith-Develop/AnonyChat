import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile, updatePassword } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { User } from 'firebase/auth';

export default function Profile() {
    const { user } = useAuth();
    const [password, setPassword] = useState('');
    const [status, setStatus] = useState('');
    const [uploading, setUploading] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0] || !user) return;
        const file = e.target.files[0];

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);

        try {
            const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
            const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            const photoURL = data.secure_url;

            // Update Firebase Auth Profile
            await updateProfile(user, { photoURL });
            // Update Firestore Profile
            await updateDoc(doc(db, 'users', user.uid), { avatar: photoURL });

            alert('Avatar updated!');
        } catch (err) {
            console.error(err);
            alert('Failed to upload image');
        } finally {
            setUploading(false);
        }
    };

    const handleStatusUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !status) return;
        setLoading(true);
        try {
            await updateDoc(doc(db, 'users', user.uid), { status });
            alert('Status updated!');
            setStatus('');
        } catch (err) {
            console.error(err);
            alert('Failed to update status');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !password) return;
        try {
            await updatePassword(user, password);
            alert('Password updated');
            setPassword('');
        } catch (err: any) {
            alert('Failed to update password: ' + err.message);
        }
    };

    if (!user) return <div>Loading...</div>;

    return (
        <div className="p-8 max-w-lg mx-auto bg-white shadow rounded mt-10">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Edit Profile</h1>

            <div className="mb-6 flex flex-col items-center">
                <label className="relative cursor-pointer">
                    <img
                        src={user.photoURL || 'https://via.placeholder.com/150'}
                        alt="Avatar"
                        className="w-32 h-32 rounded-full object-cover border-4 border-gray-200 hover:border-blue-500 transition"
                    />
                    <input type="file" className="hidden" onChange={handleAvatarChange} accept="image/*" />
                    <div className="absolute bottom-0 right-0 bg-blue-600 text-white p-1 rounded-full text-xs">
                        Edit
                    </div>
                </label>
                {uploading && <p className="text-sm text-blue-500 mt-2">Uploading...</p>}
            </div>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Display Name / Username</label>
                <p className="p-2 bg-gray-100 rounded text-gray-900">{user.displayName || user.email}</p>
            </div>

            {/* Status Update */}
            <form onSubmit={handleStatusUpdate} className="mb-8 border-t pt-4">
                <h3 className="font-semibold mb-2 text-gray-800">Update Status</h3>
                <input
                    type="text"
                    placeholder="Set your status..."
                    className="w-full border p-2 rounded mb-2 text-gray-900"
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
                >
                    {loading ? 'Saving...' : 'Save Status'}
                </button>
            </form>

            {/* Password Update */}
            <form onSubmit={handlePasswordUpdate} className="border-t pt-4">
                <h3 className="font-semibold mb-2 text-gray-800">Change Password</h3>
                <input
                    type="password"
                    placeholder="New Password"
                    className="w-full border p-2 rounded mb-2 text-gray-900"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                />
                <button type="submit" className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
                    Update Password
                </button>
            </form>
        </div>
    );
}
