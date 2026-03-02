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
import LoadingSpinner from '../components/common/LoadingSpinner';
import LanguageSwitcher from '../components/common/LanguageSwitcher';
import useTranslate from '../hooks/useTranslate';

const Dashboard = () => {
    const { user } = useAuthStore();
    const { t } = useTranslate();
    const [boards, setBoards] = useState([]);
    const [invitations, setInvitations] = useState([]);
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const activityUnsubsRef = React.useRef(new Map());

    useEffect(() => {
        document.title = `${t.nav.dashboard} | Terllo`;
    }, [t.nav.dashboard]);

    useEffect(() => {
        if (!user) {
            // Cleanup all listeners on logout
            activityUnsubsRef.current.forEach(unsub => unsub());
            activityUnsubsRef.current.clear();
            return;
        }

        const activityListeners = activityUnsubsRef.current;
        const unsubBoards = subscribeToUserBoards(user.uid, (updatedBoards) => {
            setBoards(updatedBoards);
            setLoading(false);

            const currentBoardIds = new Set(updatedBoards.map(b => b.id));
            activityListeners.forEach((unsub, boardId) => {
                if (!currentBoardIds.has(boardId)) {
                    unsub();
                    activityListeners.delete(boardId);
                }
            });

            updatedBoards.forEach(board => {
                if (!activityListeners.has(board.id)) {
                    const unsub = subscribeToBoardActivity(board.id, (newActivity) => {
                        setActivities(prev => {
                            // Inject boardId into each activity so we can group them later
                            const activityWithBoardId = newActivity.map(a => ({ ...a, boardId: board.id, boardTitle: board.title }));

                            const filtered = prev.filter(a => !activityWithBoardId.some(na => na.id === a.id));
                            const combined = [...activityWithBoardId, ...filtered]
                                .sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0))
                                .slice(0, 50); // Increased slice to allow grouping across multiple boards
                            return combined;
                        });
                    });
                    activityListeners.set(board.id, unsub);
                }
            });
        });

        const unsubInvites = subscribeToUserInvitations(user.uid, setInvitations);

        return () => {
            unsubBoards();
            unsubInvites();
            activityListeners.forEach(unsub => unsub());
            activityListeners.clear();
        };
    }, [user]); // user is the main dependency now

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
                title: 'Authorized',
                text: `Successfully synchronized with ${invite.boardTitle}`,
                icon: 'success',
                timer: 2000,
                showConfirmButton: false,
                background: '#0f172a',
                color: '#ffffff',
                customClass: {
                    popup: 'rounded-[2rem] border border-white/10 backdrop-blur-3xl shadow-2xl',
                    title: 'text-xl font-black tracking-tight text-white uppercase',
                }
            });
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Authorization Failed: ' + error.message,
                icon: 'error',
                background: '#0f172a',
                color: '#ffffff',
                confirmButtonColor: '#3b82f6'
            });
        }
    };

    const handleDeclineInvite = async (inviteId) => {
        try {
            await declineInvitation(inviteId);
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Termination Failed: ' + error.message,
                icon: 'error',
                background: '#0f172a',
                color: '#ffffff',
                confirmButtonColor: '#3b82f6'
            });
        }
    };

    const handleCreateBoard = async () => {
        const { value: title } = await Swal.fire({
            title: 'Create New Workspace',
            input: 'text',
            inputPlaceholder: 'Mission Title...',
            showCancelButton: true,
            confirmButtonColor: '#3b82f6',
            cancelButtonColor: '#ef4444',
            background: '#0f172a',
            color: '#ffffff',
            customClass: {
                popup: 'rounded-[2rem] border border-white/10 backdrop-blur-3xl shadow-2xl p-8',
                title: 'text-2xl font-black tracking-tight text-white uppercase mb-4',
                input: 'bg-white/5 border border-white/10 rounded-2xl text-white px-6 py-4 focus:ring-2 focus:ring-blue-500/50 outline-none transition-all',
                confirmButton: 'rounded-xl font-black uppercase tracking-widest px-8 py-3',
                cancelButton: 'rounded-xl font-black uppercase tracking-widest px-8 py-3'
            }
        });

        if (title && title.trim()) {
            try {
                const boardId = await createBoard(user.uid, title.trim());
                navigate(`/board/${boardId}`);
            } catch (error) {
                Swal.fire({
                    title: 'Error',
                    text: error.message,
                    icon: 'error',
                    background: '#0f172a',
                    color: '#ffffff',
                    confirmButtonColor: '#3b82f6'
                });
            }
        }
    };

    const handleDeleteBoard = async (e, boardId, boardTitle) => {
        e.stopPropagation();
        const result = await Swal.fire({
            title: 'Terminate Workspace?',
            text: `Permanently delete "${boardTitle}" and all protocols?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#3b82f6',
            confirmButtonText: 'Authorize Deletion',
            cancelButtonText: 'Abort',
            background: '#0f172a',
            color: '#ffffff',
            customClass: {
                popup: 'rounded-[2rem] border border-white/10 backdrop-blur-3xl shadow-2xl p-8',
                title: 'text-2xl font-black tracking-tight text-white uppercase mb-4',
            }
        });

        if (result.isConfirmed) {
            try {
                await deleteBoard(boardId);
                Swal.fire({
                    title: 'Workspace Terminated',
                    icon: 'success',
                    timer: 1500,
                    showConfirmButton: false,
                    background: '#0f172a',
                    color: '#ffffff',
                    customClass: {
                        popup: 'rounded-[2rem] border border-white/10 backdrop-blur-3xl shadow-2xl'
                    }
                });
            } catch (error) {
                Swal.fire({
                    title: 'Error',
                    text: 'Failed to delete board: ' + error.message,
                    icon: 'error',
                    background: '#0f172a',
                    color: '#ffffff',
                    confirmButtonColor: '#3b82f6'
                });
            }
        }
    };

    if (loading) {
        return <LoadingSpinner fullScreen />;
    }

    return (
        <div className="min-h-screen bg-[#0f172a] relative overflow-hidden text-white selection:bg-blue-500/30">
            {/* dynamic background blobs */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full"></div>

            {/* Premium Navbar */}
            <nav className="sticky top-0 z-50 bg-[#0f172a]/80 backdrop-blur-xl border-b border-white/5 px-4 md:px-8 py-4 md:py-6">
                <div className="max-w-[1700px] mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-3 md:gap-4 group cursor-pointer" onClick={() => navigate('/dashboard')}>
                        <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl md:rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/20 group-hover:rotate-12 transition-transform duration-500 shrink-0">
                            <svg className="w-6 h-6 md:w-8 md:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                            </svg>
                        </div>
                        <div className="flex flex-col">
                            <h1 className="text-xl md:text-3xl font-black text-white tracking-tighter leading-none">{t.brand}</h1>
                            <span className="text-[8px] md:text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mt-0.5">{t.subtitle}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 md:gap-8">
                        <div className="hidden md:block">
                            <LanguageSwitcher />
                        </div>
                        <div className="flex items-center gap-3 px-3 md:px-5 py-2 md:py-3 bg-white/5 border border-white/10 rounded-2xl">
                            <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-blue-600 flex items-center justify-center text-xs md:text-sm font-black text-white shadow-lg shrink-0">
                                {user?.email?.[0].toUpperCase()}
                            </div>
                            <div className="hidden sm:flex flex-col">
                                <span className="text-[10px] font-black text-white/40 uppercase tracking-widest leading-none mb-1">{t.nav.authenticated}</span>
                                <span className="text-xs md:text-sm font-bold text-white max-w-[120px] md:max-w-[200px] truncate">{user?.email}</span>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="p-2 md:px-6 md:py-3 bg-white/5 hover:bg-red-500/10 text-white/40 hover:text-red-500 border border-white/5 hover:border-red-500/20 rounded-xl md:rounded-2xl font-black text-xs md:text-sm transition-all active:scale-95 flex items-center gap-2"
                            title={t.nav.signOut}
                        >
                            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            <span className="hidden md:inline">{t.nav.signOut}</span>
                        </button>
                    </div>
                </div>
            </nav>

            <main className="relative z-10 w-full max-w-[1700px] mx-auto p-4 sm:p-6 md:p-10 lg:p-12 xl:p-16 flex flex-col lg:flex-row gap-8 xl:gap-16">
                <div className="flex-1 w-full min-w-0">
                    {/* Pending Invitations Section - Enhanced */}
                    {invitations.length > 0 && (
                        <section className="mb-12 md:mb-16 animate-in fade-in slide-in-from-top-4 duration-700">
                            <div className="flex items-center gap-4 mb-6 md:mb-8 px-2">
                                <div className="bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl text-amber-500 shadow-lg shadow-amber-500/5">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                    </svg>
                                </div>
                                <div className="flex flex-col">
                                    <h2 className="text-xl md:text-2xl font-black tracking-tight leading-none mb-1">{t.dashboard.invites}</h2>
                                    <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest leading-none">{t.dashboard.inviteSub}</p>
                                </div>
                                <span className="ml-auto bg-amber-500 text-white text-[10px] md:text-xs font-black px-4 py-1.5 rounded-full shadow-lg shadow-amber-500/30 ring-4 ring-amber-500/10">{invitations.length}</span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
                                {invitations.map((invite) => (
                                    <div key={invite.id} className="relative group overflow-hidden bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 md:p-8 shadow-2xl transition-all hover:bg-white/10 hover:border-white/20">
                                        <div className="relative z-10">
                                            <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                                                System Alert
                                            </p>
                                            <h3 className="text-xl md:text-2xl font-black mb-1 truncate group-hover:text-blue-400 transition-colors uppercase tracking-tight">{invite.boardTitle}</h3>
                                            <p className="text-xs text-white/40 mb-6 font-medium italic">Shared by <span className="text-white font-black not-italic ml-1 underline underline-offset-4 decoration-amber-500/30">{invite.senderEmail.split('@')[0]}</span></p>
                                            <div className="flex flex-col sm:flex-row gap-2 md:gap-3">
                                                <button
                                                    onClick={() => handleAcceptInvite(invite)}
                                                    className="flex-1 bg-white text-black py-3 md:py-4 rounded-xl font-black text-[10px] md:text-xs uppercase tracking-widest hover:translate-y-[-4px] transition-all shadow-xl active:scale-95 shadow-white/5"
                                                >
                                                    {t.dashboard.accept}
                                                </button>
                                                <button
                                                    onClick={() => handleDeclineInvite(invite.id)}
                                                    className="px-6 md:px-8 py-3 md:py-4 bg-white/5 border border-white/10 text-white/40 rounded-xl font-black text-[10px] md:text-xs uppercase tracking-widest hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 transition active:scale-95"
                                                >
                                                    {t.dashboard.decline}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10 md:mb-16 px-2 lg:px-4">
                        <div className="space-y-4">
                            <div className="inline-flex items-center gap-3 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full">
                                <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse shadow-[0_0_12px_rgba(59,130,246,0.8)]"></span>
                                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400 leading-none">{t.nav.authenticated}</span>
                            </div>
                            <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-[-0.05em] leading-[0.9]">{t.dashboard.workspaces}</h2>
                        </div>
                        <button
                            onClick={handleCreateBoard}
                            className="w-full md:w-auto px-8 md:px-10 py-5 bg-blue-600 text-white rounded-2xl font-black text-xs md:text-sm uppercase tracking-[0.2em] hover:bg-blue-500 hover:scale-[1.05] transition-all duration-500 shadow-2xl shadow-blue-600/40 flex items-center justify-center gap-3 active:scale-95 group"
                        >
                            <div className="w-5 h-5 flex items-center justify-center rounded-lg bg-white/20 group-hover:rotate-90 transition-transform">
                                <span className="text-lg font-light leading-none">+</span>
                            </div>
                            {t.dashboard.createBoard}
                        </button>
                    </header>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="bg-white/5 border border-white/10 h-[240px] rounded-[2.5rem] animate-pulse"></div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-2 3xl:grid-cols-3 gap-6 md:gap-8">
                            {boards.map((board) => (
                                <div
                                    key={board.id}
                                    onClick={() => navigate(`/board/${board.id}`)}
                                    className="group relative bg-[#1e293b]/30 backdrop-blur-3xl border border-white/5 h-[300px] md:h-[340px] rounded-[2.5rem] p-8 md:p-10 cursor-pointer hover:bg-[#1e293b]/50 hover:border-white/20 transition-all duration-700 flex flex-col justify-between shadow-2xl overflow-hidden active:scale-[0.98]"
                                >
                                    {/* Glass reflection & Lighting */}
                                    <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                    <div className="absolute top-[-40%] right-[-30%] w-[300px] h-[300px] bg-blue-600/10 blur-[100px] rounded-full group-hover:bg-blue-600/20 transition-all duration-1000"></div>

                                    <div className="relative z-10">
                                        <div className="flex justify-between items-start mb-6">
                                            <div className="flex items-center gap-2">
                                                <span className="w-6 h-[2px] bg-blue-500 rounded-full"></span>
                                                <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em] leading-none">{t.dashboard.moduleSecured}</p>
                                            </div>
                                            <div className="text-[9px] font-black text-white/10 uppercase tracking-widest">
                                                ID: {board.id.substring(0, 8)}
                                            </div>
                                        </div>

                                        <h3 className="text-2xl md:text-4xl font-black tracking-tight leading-[1] text-white group-hover:text-blue-400 transition-all transform group-hover:translate-x-2 duration-500 max-w-[85%] truncate mb-4">
                                            {board.title}
                                        </h3>

                                        <div className="flex items-center gap-4 text-white/20 font-black text-[9px] uppercase tracking-[0.2em]">
                                            <span className="flex items-center gap-1.5">
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                                                {t.dashboard.uptime}: 99.9%
                                            </span>
                                            <span className="opacity-40">/</span>
                                            <span>{t.dashboard.encrypted}</span>
                                        </div>
                                    </div>

                                    <div className="relative z-10 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="flex -space-x-3">
                                                {board.members?.slice(0, 3).map((m, i) => (
                                                    <div key={i} className="w-9 h-9 md:w-11 md:h-11 rounded-xl bg-[#0f172a] border-2 border-white/5 flex items-center justify-center text-[10px] font-black text-blue-400 shadow-xl group-hover:border-blue-500/30 transition-colors">
                                                        {(m || '?').substring(0, 1).toUpperCase()}
                                                    </div>
                                                ))}
                                                {board.members?.length > 3 && (
                                                    <div className="w-9 h-9 md:w-11 md:h-11 rounded-xl bg-blue-600 border-2 border-white/5 flex items-center justify-center text-[10px] font-black text-white shadow-xl">
                                                        +{board.members.length - 3}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-[8px] font-black text-white/20 uppercase tracking-[0.2em] leading-none mb-1">{t.dashboard.personnel}</span>
                                                <span className="text-[10px] font-black text-white/60 tracking-tight">{board.members?.length || 1} {t.dashboard.activeUnits}</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={(e) => handleDeleteBoard(e, board.id, board.title)}
                                                className="opacity-0 group-hover:opacity-100 w-11 h-11 flex items-center justify-center text-white/20 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all duration-500 hover:border hover:border-red-500/20"
                                                title={t.dashboard.delete}
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                            <div className="w-11 h-11 md:w-14 md:h-14 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-white group-hover:bg-blue-600 group-hover:border-blue-400 group-hover:shadow-[0_0_40px_rgba(37,99,235,0.4)] transition-all duration-700 transform group-hover:translate-x-3 shrink-0">
                                                <svg className="w-5 h-5 md:w-7 md:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <div
                                onClick={handleCreateBoard}
                                className="group relative bg-[#1e293b]/10 border-4 border-dashed border-white/5 h-[300px] md:h-[340px] rounded-[2.5rem] flex flex-col items-center justify-center text-white/5 cursor-pointer hover:bg-[#1e293b]/20 hover:border-blue-500/20 hover:text-blue-500 transition-all duration-700 shadow-inner"
                            >
                                <div className="w-14 h-14 md:w-20 md:h-20 rounded-2xl border-4 border-dashed border-white/5 flex items-center justify-center mb-6 group-hover:border-blue-500/50 group-hover:scale-110 group-hover:rotate-90 transition-all duration-700">
                                    <span className="text-3xl md:text-5xl font-extralight leading-none">+</span>
                                </div>
                                <div className="flex flex-col items-center gap-2">
                                    <span className="font-black text-[10px] md:text-xs uppercase tracking-[0.4em] group-hover:tracking-[0.6em] transition-all duration-700 text-center">Deploy New Unit</span>
                                    <span className="text-[9px] font-bold text-white/5 uppercase tracking-widest group-hover:text-blue-500/30 transition-colors">Expand Operations</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Live Activity Sidebar - Precision Tuned */}
                <aside className="w-full lg:w-[320px] xl:w-[380px] shrink-0 mt-8 lg:mt-0 lg:sticky lg:top-32 self-start animate-in fade-in slide-in-from-right-12 duration-1000 delay-300">
                    <div className="flex items-center gap-4 mb-8 px-4">
                        <div className="bg-indigo-500/10 border border-indigo-500/20 p-3 rounded-xl text-indigo-500 shrink-0 shadow-lg shadow-indigo-500/5">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <div className="flex flex-col">
                            <h2 className="text-xl md:text-2xl font-black tracking-tighter leading-none mb-1">{t.dashboard.liveFeed}</h2>
                            <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] leading-none">{t.dashboard.recentActivity}</p>
                        </div>
                    </div>

                    <div className="bg-[#1e293b]/30 backdrop-blur-3xl rounded-[2.5rem] border border-white/5 p-6 md:p-8 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-blue-500 via-indigo-500 to-purple-500 opacity-20"></div>

                        {activities.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-48 md:h-64 text-center space-y-5">
                                <div className="w-12 h-12 border-2 border-dashed border-white/5 rounded-full flex items-center justify-center animate-spin-slow">
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                                </div>
                                <p className="text-[10px] font-bold text-white/10 uppercase tracking-[0.2em]">
                                    {t.dashboard.signals}
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-12 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                                {boards.map(board => {
                                    const boardActivities = activities.filter(a => a.boardId === board.id);
                                    if (boardActivities.length === 0) return null;

                                    return (
                                        <div key={board.id} className="space-y-6">
                                            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                                                <div className="w-1 h-3 bg-blue-500 rounded-full"></div>
                                                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/80 truncate">
                                                    {board.title}
                                                </h3>
                                            </div>

                                            <div className="space-y-8">
                                                {boardActivities.map((activity) => (
                                                    <div key={activity.id} className="relative pl-8 group/card">
                                                        <div className="absolute left-[-2px] top-1.5 w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>
                                                        <div className="absolute left-[2px] top-4 w-[1px] h-full bg-white/5 group-last:hidden"></div>

                                                        <p className="text-[9px] text-white/20 font-black uppercase tracking-[0.2em] mb-2">
                                                            {activity.timestamp?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </p>

                                                        <div className="space-y-3">
                                                            <p className="text-xs md:text-[13px] font-medium text-white/50 leading-snug tracking-tight">
                                                                <span className="font-black text-white group-hover/card:text-blue-400 transition-colors uppercase">{activity.userName.split('@')[0]}</span>
                                                                <span className="mx-1.5 opacity-30 italic font-bold uppercase text-[9px]">deployed change to</span>
                                                                <span className="font-bold text-white/80 uppercase text-[10px]">{activity.boardTitle || 'Module'}</span>
                                                            </p>
                                                            <div className={`inline-flex px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-[0.2em] ${activity.newStatus === 'Finished' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                                                activity.newStatus === 'On Going' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-white/5 text-white/30 border border-white/5'
                                                                }`}>
                                                                {activity.newStatus}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className="mt-8 p-6 rounded-[2rem] bg-gradient-to-br from-blue-600/10 to-indigo-600/10 border border-white/5 flex items-center justify-between group cursor-pointer hover:border-blue-500/20 transition-all">
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black text-white uppercase tracking-widest leading-none mb-1">{t.dashboard.globalUptime}</span>
                            <span className="text-[9px] font-bold text-blue-400 uppercase tracking-tighter">{t.dashboard.region}</span>
                        </div>
                        <div className="text-xl font-black text-white group-hover:scale-110 transition-transform font-mono">99.99%</div>
                    </div>
                </aside>
            </main>
        </div>
    );
};

export default Dashboard;
