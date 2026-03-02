import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import { logoutUser } from '../firebase/auth';
import {
    createBoard,
    subscribeToUserBoards,
    deleteBoard,
    subscribeToUserInvitations,
    acceptInvitation,
    declineInvitation,
    subscribeToBoardActivity
} from '../firebase/firestore';

import Swal from 'sweetalert2';

const Dashboard = () => {
    const { user } = useAuthStore();
    const [boards, setBoards] = useState([]);
    const [invitations, setInvitations] = useState([]);
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const activityUnsubsRef = React.useRef(new Map());

    useEffect(() => {
        if (!user) {
            // Cleanup all listeners on logout
            activityUnsubsRef.current.forEach(unsub => unsub());
            activityUnsubsRef.current.clear();
            return;
        }

        const unsubBoards = subscribeToUserBoards(user.uid, (updatedBoards) => {
            setBoards(updatedBoards);
            setLoading(false);

            // Clean up listeners for boards that are no longer in the list
            const currentBoardIds = new Set(updatedBoards.map(b => b.id));
            activityUnsubsRef.current.forEach((unsub, boardId) => {
                if (!currentBoardIds.has(boardId)) {
                    unsub();
                    activityUnsubsRef.current.delete(boardId);
                }
            });

            // Add listeners for new boards
            updatedBoards.forEach(board => {
                if (!activityUnsubsRef.current.has(board.id)) {
                    const unsub = subscribeToBoardActivity(board.id, (newActivity) => {
                        setActivities(prev => {
                            // Filter out existing activities from this board to avoid duplicates
                            const filtered = prev.filter(a => !newActivity.some(na => na.id === a.id));
                            const combined = [...newActivity, ...filtered]
                                .sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0))
                                .slice(0, 10);
                            return combined;
                        });
                    });
                    activityUnsubsRef.current.set(board.id, unsub);
                }
            });
        });

        const unsubInvites = subscribeToUserInvitations(user.uid, setInvitations);

        return () => {
            unsubBoards();
            unsubInvites();
            activityUnsubsRef.current.forEach(unsub => unsub());
            activityUnsubsRef.current.clear();
        };
    }, [user?.uid]); // Use optional chaining for stable cleanup

    const handleLogout = async () => {
        try {
            await logoutUser();
            navigate('/login');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const handleAcceptInvite = async (invite) => {
        try {
            await acceptInvitation(invite.id, invite.boardId, user.uid);
            Swal.fire({
                title: 'Joined!',
                text: `You are now a member of ${invite.boardTitle}`,
                icon: 'success',
                timer: 2000,
                showConfirmButton: false
            });
        } catch (error) {
            Swal.fire('Error', 'Failed to join board: ' + error.message, 'error');
        }
    };

    const handleDeclineInvite = async (inviteId) => {
        try {
            await declineInvitation(inviteId);
        } catch (error) {
            Swal.fire('Error', 'Failed to decline: ' + error.message, 'error');
        }
    };

    const handleCreateBoard = async () => {
        const { value: title } = await Swal.fire({
            title: 'Create new board',
            input: 'text',
            inputLabel: 'Board Title',
            inputPlaceholder: 'Enter board title...',
            showCancelButton: true,
            confirmButtonColor: '#3b82f6',
            cancelButtonColor: '#ef4444',
            background: '#ffffff',
            customClass: {
                title: 'text-xl font-bold text-gray-800',
                input: 'rounded-lg border-gray-200'
            }
        });

        if (title && title.trim()) {
            try {
                const boardId = await createBoard(user.uid, title.trim());
                navigate(`/board/${boardId}`);
            } catch (error) {
                Swal.fire('Error', error.message, 'error');
            }
        }
    };

    const handleDeleteBoard = async (e, boardId, boardTitle) => {
        e.stopPropagation();
        const result = await Swal.fire({
            title: 'Delete Board?',
            text: `Are you sure you want to delete "${boardTitle}"? This action cannot be undone.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete it!',
            background: '#ffffff',
        });

        if (result.isConfirmed) {
            try {
                await deleteBoard(boardId);
                Swal.fire({
                    title: 'Deleted!',
                    text: 'Your board has been deleted.',
                    icon: 'success',
                    timer: 1500,
                    showConfirmButton: false
                });
            } catch (error) {
                Swal.fire('Error', 'Failed to delete board: ' + error.message, 'error');
            }
        }
    };

    return (
        <div className="min-h-screen bg-[#f8fafc]">
            {/* Amazing Navbar */}
            <nav className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/70 border-b border-gray-200/50 px-8 py-3 flex justify-between items-center shadow-sm">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 p-1.5 rounded-lg shadow-blue-200 shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M3 5a2 2 0 012-2h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5zm2 1v12h4V6H5zm6 0v12h4V6h-4zm6 0v12h2V6h-2z" />
                        </svg>
                    </div>
                    <h1 className="text-xl font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent tracking-tight">
                        TrelloClone
                    </h1>
                </div>

                <div className="flex items-center gap-6">
                    <div className="hidden md:flex flex-col items-end">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Logged in as</span>
                        <span className="text-sm font-semibold text-gray-700">{user?.email}</span>
                    </div>
                    <div className="h-8 w-[1px] bg-gray-200 hidden md:block"></div>
                    <button
                        onClick={handleLogout}
                        className="group flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl font-bold text-sm hover:bg-red-600 hover:text-white transition-all duration-300 shadow-sm"
                    >
                        <span>Logout</span>
                        <svg className="w-4 h-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                    </button>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto p-8 lg:flex gap-12">
                <div className="flex-1">
                    {/* Pending Invitations Section */}
                    {invitations.length > 0 && (
                        <section className="mb-12">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="bg-yellow-100 p-2 rounded-lg">
                                    <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                    </svg>
                                </div>
                                <h2 className="text-xl font-black text-gray-900 tracking-tight">Pending Invitations</h2>
                                <span className="bg-yellow-100 text-yellow-700 text-xs font-black px-2 py-0.5 rounded-full">{invitations.length}</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {invitations.map((invite) => (
                                    <div key={invite.id} className="bg-white border-2 border-yellow-100 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
                                        <div>
                                            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Invitation to join</p>
                                            <h3 className="text-lg font-black text-gray-900 leading-tight">{invite.boardTitle}</h3>
                                            <p className="text-xs text-gray-400 mt-2">Sent by <span className="text-gray-600 font-bold">{invite.senderEmail}</span></p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleAcceptInvite(invite)}
                                                className="flex-1 bg-blue-600 text-white py-2 rounded-xl font-bold text-xs hover:bg-blue-700 transition shadow-lg shadow-blue-100"
                                            >
                                                Accept
                                            </button>
                                            <button
                                                onClick={() => handleDeclineInvite(invite.id)}
                                                className="px-4 py-2 bg-gray-50 text-gray-500 rounded-xl font-bold text-xs hover:bg-red-50 hover:text-red-500 transition"
                                            >
                                                Decline
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    <header className="flex justify-between items-center mb-10">
                        <div>
                            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Your Workspaces</h2>
                            <p className="text-gray-500 font-medium">Manage and collaborate on your projects.</p>
                        </div>
                        <button
                            onClick={handleCreateBoard}
                            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 hover:scale-105 transition-all duration-300 shadow-lg shadow-blue-200 flex items-center gap-2"
                        >
                            <span className="text-lg">+</span> Create Board
                        </button>
                    </header>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="bg-white border border-gray-100 h-40 rounded-2xl shadow-sm animate-pulse"></div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {boards.map((board) => (
                                <div
                                    key={board.id}
                                    onClick={() => navigate(`/board/${board.id}`)}
                                    className="group relative bg-white border border-gray-100 h-40 rounded-2xl p-5 cursor-pointer hover:shadow-xl hover:shadow-blue-50 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden"
                                >
                                    <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>

                                    <div className="flex justify-between items-start">
                                        <h3 className="text-lg font-bold text-gray-800 leading-tight group-hover:text-blue-600 transition-colors">
                                            {board.title}
                                        </h3>
                                        <button
                                            onClick={(e) => handleDeleteBoard(e, board.id, board.title)}
                                            className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200"
                                            title="Delete Board"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <div className="flex -space-x-2">
                                            {board.members?.slice(0, 3).map((m, i) => (
                                                <div key={i} className="w-7 h-7 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-blue-600">
                                                    {i + 1}
                                                </div>
                                            ))}
                                        </div>
                                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                            {board.members?.length || 1} Member{board.members?.length !== 1 ? 's' : ''}
                                        </span>
                                    </div>
                                </div>
                            ))}

                            <div
                                onClick={handleCreateBoard}
                                className="bg-gray-50 border-2 border-dashed border-gray-200 h-40 rounded-2xl flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:bg-blue-50 hover:border-blue-200 hover:text-blue-500 transition-all duration-300 group"
                            >
                                <div className="w-12 h-12 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center mb-2 group-hover:border-blue-300 transition-colors">
                                    <span className="text-2xl font-light">+</span>
                                </div>
                                <span className="font-bold text-sm tracking-wide">Add Workspace</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Live Activity Sidebar */}
                <aside className="w-full lg:w-80 mt-12 lg:mt-0">
                    <div className="sticky top-24">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                            <h2 className="text-xl font-black text-gray-900 tracking-tight">Live Activity</h2>
                        </div>

                        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm min-h-[400px]">
                            {activities.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-center py-10">
                                    <p className="text-sm font-medium text-gray-400">No activity yet.<br />Changes will appear here.</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {activities.map((activity) => (
                                        <div key={activity.id} className="relative pl-6 before:absolute before:left-0 before:top-2 before:bottom-[-24px] last:before:hidden before:w-0.5 before:bg-gray-100">
                                            <div className="absolute left-[-4px] top-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 border-2 border-white ring-4 ring-blue-50 focus:ring-opacity-0 transition"></div>
                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">
                                                {activity.timestamp?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                            <p className="text-sm text-gray-700 leading-snug">
                                                <span className="font-extrabold text-gray-900">{activity.userName.split('@')[0]}</span> changed status to
                                                <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-black ${activity.newStatus === 'Finished' ? 'bg-green-100 text-green-700' :
                                                    activity.newStatus === 'On Going' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    {activity.newStatus}
                                                </span>
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </aside>
            </main>
        </div>
    );
};

export default Dashboard;
