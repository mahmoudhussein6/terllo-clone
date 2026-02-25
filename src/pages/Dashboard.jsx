import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import { logoutUser } from '../firebase/auth';
import { createBoard, subscribeToUserBoards } from '../firebase/firestore';

const Dashboard = () => {
    const { user } = useAuthStore();
    const [boards, setBoards] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) return;

        const unsubscribe = subscribeToUserBoards(user.uid, (updatedBoards) => {
            setBoards(updatedBoards);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    const handleLogout = async () => {
        try {
            await logoutUser();
            navigate('/login');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const handleCreateBoard = async () => {
        const title = prompt('Enter board title:');
        if (!title || !title.trim()) return;

        try {
            const boardId = await createBoard(user.uid, title.trim());
            navigate(`/board/${boardId}`);
        } catch (error) {
            alert('Error creating board: ' + error.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white border-b px-8 py-4 flex justify-between items-center shadow-sm">
                <h1 className="text-xl font-bold text-blue-600">Trello Clone</h1>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">{user?.email}</span>
                    <button
                        onClick={handleLogout}
                        className="text-sm font-medium text-red-600 hover:text-red-700 transition"
                    >
                        Logout
                    </button>
                </div>
            </nav>

            <main className="p-8">
                <h2 className="text-2xl font-bold mb-6 text-gray-800">My Boards</h2>

                {loading ? (
                    <div className="flex gap-6 animate-pulse">
                        <div className="bg-gray-200 h-32 w-64 rounded-xl"></div>
                        <div className="bg-gray-200 h-32 w-64 rounded-xl"></div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {boards.map((board) => (
                            <div
                                key={board.id}
                                onClick={() => navigate(`/board/${board.id}`)}
                                className="bg-blue-600 h-32 rounded-xl p-4 text-white font-bold cursor-pointer hover:bg-blue-700 transition shadow-md hover:shadow-lg flex items-end"
                            >
                                {board.title}
                            </div>
                        ))}

                        <div
                            onClick={handleCreateBoard}
                            className="bg-white border-2 border-dashed border-gray-300 h-32 rounded-xl flex items-center justify-center text-gray-500 cursor-pointer hover:bg-gray-100 hover:border-blue-400 transition"
                        >
                            <span className="font-medium">+ Create new board</span>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Dashboard;
