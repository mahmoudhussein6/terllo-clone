import React, { useState } from 'react';
import { getUserByEmail, addMemberToBoard } from '../../firebase/firestore';

const ShareModal = ({ isOpen, onClose, boardId }) => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    if (!isOpen) return null;

    const handleInvite = async () => {
        if (!email.trim()) return;
        setLoading(true);
        setMessage({ text: '', type: '' });

        try {
            const user = await getUserByEmail(email.trim().toLowerCase());
            if (user) {
                await addMemberToBoard(boardId, user.userId);
                setMessage({ text: `Successfully invited ${email}!`, type: 'success' });
                setEmail('');
            } else {
                setMessage({ text: 'User not found. They must register first.', type: 'error' });
            }
        } catch (error) {
            setMessage({ text: 'Failed to invite user: ' + error.message, type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white w-full max-w-md rounded-lg p-6 shadow-xl">
                <h2 className="text-lg font-bold mb-4 text-gray-800">Invite to Board</h2>

                {message.text && (
                    <div className={`mb-4 p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                        {message.text}
                    </div>
                )}

                <div className="mb-4">
                    <label className="text-sm font-medium mb-1 block text-gray-700">User Email</label>
                    <div className="flex gap-2">
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="flex-1 p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="friend@example.com"
                        />
                        <button
                            onClick={handleInvite}
                            disabled={loading}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition disabled:opacity-50"
                        >
                            {loading ? '...' : 'Invite'}
                        </button>
                    </div>
                </div>

                <div className="mt-6 flex justify-end">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ShareModal;
