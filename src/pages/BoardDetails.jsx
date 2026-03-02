import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import {
    DndContext,
    PointerSensor,
    useSensor,
    useSensors,
    DragOverlay,
    defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import {
    subscribeToBoard,
    subscribeToColumns,
    subscribeToTasks,
    createColumn,
    createTask,
    updateTask,
    deleteTask,
    deleteColumn,
    getBoardMembers,
    getUserByEmail,
    sendInvitation
} from '../firebase/firestore';
import useAuthStore from '../store/useAuthStore';
import BoardHeader from '../components/board/BoardHeader';
import Column from '../components/board/Column';
import TaskCard from '../components/board/TaskCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import useTranslate from '../hooks/useTranslate';

const BoardDetails = () => {
    const { t } = useTranslate();
    const { id: boardId } = useParams();
    const { user: currentUser } = useAuthStore();
    const [board, setBoard] = useState(null);
    const [columns, setColumns] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [members, setMembers] = useState([]);
    const [viewMode, setViewMode] = useState('column'); // 'column' or 'member'
    const [activeTask, setActiveTask] = useState(null);
    const [loading, setLoading] = useState(true);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        })
    );

    useEffect(() => {
        if (!boardId) return;

        const unsubBoard = subscribeToBoard(boardId, (boardData) => {
            setBoard(boardData);
            if (boardData && boardData.members) {
                getBoardMembers(boardData.members).then(setMembers);
            }
        });

        const unsubCols = subscribeToColumns(boardId, (cols) => {
            setColumns(cols);
            setLoading(false);
        });
        const unsubTasks = subscribeToTasks(boardId, setTasks);

        if (board?.title) {
            document.title = `${board.title} | Terllo`;
        }

        return () => {
            unsubBoard();
            unsubCols();
            unsubTasks();
        };
    }, [boardId, board?.title]);

    const handleCreateColumn = async () => {
        const { value: title } = await Swal.fire({
            title: t.board.createModal.title,
            input: 'text',
            inputPlaceholder: t.board.createModal.placeholder,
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
                await createColumn(boardId, title.trim());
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

    const handleInviteMember = async () => {
        const { value: email } = await Swal.fire({
            title: t.board.invite,
            input: 'email',
            inputPlaceholder: t.board.invitePlaceholder,
            showCancelButton: true,
            confirmButtonColor: '#3b82f6',
            cancelButtonColor: '#ef4444',
            confirmButtonText: t.board.sendInvite,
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

        if (email) {
            try {
                const user = await getUserByEmail(email.trim().toLowerCase());
                if (user) {
                    if (board.members.includes(user.userId)) {
                        Swal.fire({
                            title: 'Active Member',
                            text: 'This user is already part of this workspace.',
                            icon: 'info',
                            background: '#0f172a',
                            color: '#ffffff',
                            confirmButtonColor: '#3b82f6'
                        });
                        return;
                    }
                    await sendInvitation(boardId, board.title, currentUser.email, user.userId);
                    Swal.fire({
                        title: 'Invitation Sent',
                        text: `Access request dispatched to ${email}`,
                        icon: 'success',
                        background: '#0f172a',
                        color: '#ffffff',
                        confirmButtonColor: '#3b82f6'
                    });
                } else {
                    Swal.fire({
                        title: 'Not Found',
                        text: 'User profile not detected in system.',
                        icon: 'error',
                        background: '#0f172a',
                        color: '#ffffff',
                        confirmButtonColor: '#3b82f6'
                    });
                }
            } catch (error) {
                Swal.fire({
                    title: 'Error',
                    text: 'Failed to send invitation: ' + error.message,
                    icon: 'error',
                    background: '#0f172a',
                    color: '#ffffff',
                    confirmButtonColor: '#3b82f6'
                });
            }
        }
    };

    const handleAddTask = async (columnId) => {
        const { value: title } = await Swal.fire({
            title: t.board.createTaskTitle,
            input: 'text',
            inputPlaceholder: t.board.taskPlaceholder,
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
                await createTask(boardId, columnId, title.trim());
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

    const handleUpdateTask = async (taskId, updates) => {
        try {
            await updateTask(boardId, taskId, updates, currentUser.uid, currentUser.email);
        } catch (error) {
            console.error('Error updating task:', error);
        }
    };

    const handleDeleteColumn = async (columnId, columnTitle) => {
        const result = await Swal.fire({
            title: t.board.deleteListTitle,
            text: `${t.board.deleteListText} "${columnTitle}"`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#3b82f6',
            confirmButtonText: t.board.deleteList,
            cancelButtonText: t.auth.decline || 'Abort',
            background: '#0f172a',
            color: '#ffffff',
            customClass: {
                popup: 'rounded-[2rem] border border-white/10 backdrop-blur-3xl shadow-2xl p-8',
                title: 'text-2xl font-black tracking-tight text-white uppercase mb-4',
            }
        });

        if (result.isConfirmed) {
            try {
                await deleteColumn(boardId, columnId);
                Swal.fire({
                    title: 'List Terminated',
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
                    text: 'Deactivation Failed: ' + error.message,
                    icon: 'error',
                    background: '#0f172a',
                    color: '#ffffff',
                    confirmButtonColor: '#3b82f6'
                });
            }
        }
    };

    const handleDeleteTask = async (taskId, taskTitle) => {
        const result = await Swal.fire({
            title: t.board.deleteTaskTitle,
            text: `${t.board.deleteTaskTitle} "${taskTitle}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#3b82f6',
            confirmButtonText: t.board.deleteTask,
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
                await deleteTask(boardId, taskId);
            } catch (error) {
                Swal.fire({
                    title: 'Error',
                    text: 'Deletion Failed: ' + error.message,
                    icon: 'error',
                    background: '#0f172a',
                    color: '#ffffff',
                    confirmButtonColor: '#3b82f6'
                });
            }
        }
    };

    const handleDragStart = (event) => {
        const { active } = event;
        const task = tasks.find(t => t.id === active.id);
        setActiveTask(task);
    };

    const handleDragEnd = async (event) => {
        const { active, over } = event;
        setActiveTask(null);

        if (!over) return;

        const taskId = active.id;
        const dropId = over.id;

        if (viewMode === 'column') {
            // Drop targets are columns
            if (activeTask.columnId !== dropId) {
                await handleUpdateTask(taskId, { columnId: dropId });
            }
        } else {
            // Drop targets are members
            if (!isOwner) return; // Prevent non-owners from reassigning
            const memberId = dropId === 'unassigned' ? null : dropId;
            if (activeTask.assignedTo !== memberId) {
                await handleUpdateTask(taskId, { assignedTo: memberId });
            }
        }
    };

    const getMemberTaskCount = (memberId) => {
        return tasks.filter(t => t.assignedTo === memberId).length;
    };

    const isOwner = currentUser?.uid === board?.ownerId;

    if (loading) {
        return <LoadingSpinner fullScreen />;
    }

    return (
        <div className="h-screen flex flex-col overflow-hidden bg-[#0f172a] relative">
            {/* dynamic background blobs */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full"></div>

            <BoardHeader
                boardName={board?.title}
                viewMode={viewMode}
                setViewMode={setViewMode}
                onShareClick={handleInviteMember}
                isOwner={isOwner}
            />

            <DndContext
                sensors={sensors}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                <div className="flex-1 px-4 md:px-10 py-6 md:py-10 relative z-10 overflow-y-auto custom-scrollbar">
                    <div className="flex flex-wrap gap-4 md:gap-8 items-start justify-center md:justify-start pb-20">
                        {viewMode === 'column' ? (
                            <>
                                {columns.map((column) => (
                                    <Column
                                        key={column.id}
                                        id={column.id}
                                        title={column.title}
                                        cards={tasks.filter(t => t.columnId === column.id)}
                                        onAddTask={() => handleAddTask(column.id)}
                                        onUpdateTask={handleUpdateTask}
                                        onDelete={handleDeleteColumn}
                                        onDeleteTask={handleDeleteTask}
                                        members={members}
                                        isOwner={isOwner}
                                    />
                                ))}
                                {isOwner && (
                                    <button
                                        onClick={handleCreateColumn}
                                        className="group w-full sm:w-[280px] md:w-[350px] h-[120px] md:h-[150px] flex flex-col items-center justify-center rounded-[2.5rem] border-4 border-dashed border-white/5 hover:border-blue-500/20 bg-white/5 hover:bg-white/10 text-white/10 hover:text-blue-500 transition-all duration-700 active:scale-95 shrink-0"
                                    >
                                        <div className="w-12 h-12 md:w-16 md:h-16 rounded-full border-4 border-dashed border-white/5 flex items-center justify-center mb-3 group-hover:border-blue-500/50 group-hover:scale-110 group-hover:rotate-90 transition-all duration-700">
                                            <span className="text-2xl md:text-4xl font-light leading-none">+</span>
                                        </div>
                                        <div className="flex flex-col items-center gap-1">
                                            <span className="font-black text-[10px] md:text-xs uppercase tracking-[0.3em] group-hover:tracking-[0.5em] transition-all duration-700">{t.board.newList}</span>
                                            <span className="text-[8px] font-bold text-white/5 uppercase tracking-widest group-hover:text-blue-500/30 transition-colors">{t.board.addList}</span>
                                        </div>
                                    </button>
                                )}
                            </>
                        ) : (
                            <>
                                {/* Member View logic is similar, just ensuring responsiveness */}
                                <Column
                                    key="unassigned"
                                    id="unassigned"
                                    title="Unassigned Units"
                                    count={tasks.filter(t => !t.assignedTo).length}
                                    cards={tasks.filter(t => !t.assignedTo)}
                                    onUpdateTask={handleUpdateTask}
                                    onDeleteTask={handleDeleteTask}
                                    members={members}
                                    hideAdd
                                    isOwner={isOwner}
                                />
                                {members.map((member) => (
                                    <Column
                                        key={member.userId}
                                        id={member.userId}
                                        title={member.email.split('@')[0]}
                                        count={getMemberTaskCount(member.userId)}
                                        cards={tasks.filter(t => t.assignedTo === member.userId)}
                                        onUpdateTask={handleUpdateTask}
                                        onDeleteTask={handleDeleteTask}
                                        members={members}
                                        hideAdd
                                        isOwner={isOwner}
                                    />
                                ))}
                            </>
                        )}
                    </div>
                </div>

                <DragOverlay dropAnimation={{
                    sideEffects: defaultDropAnimationSideEffects({
                        styles: {
                            active: {
                                opacity: '0.4',
                            },
                        },
                    }),
                }}>
                    {activeTask ? (
                        <div className="w-72 shadow-2xl rotate-2">
                            <TaskCard
                                task={activeTask}
                                members={members}
                                isOverlay
                                disableAssign={!isOwner}
                            />
                        </div>
                    ) : null}
                </DragOverlay>
            </DndContext>
        </div>
    );
};

export default BoardDetails;
