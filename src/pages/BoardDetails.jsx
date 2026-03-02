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
    getBoardMembers,
    getUserByEmail,
    sendInvitation
} from '../firebase/firestore';
import useAuthStore from '../store/useAuthStore';
import BoardHeader from '../components/board/BoardHeader';
import Column from '../components/board/Column';
import TaskCard from '../components/board/TaskCard';

const BoardDetails = () => {
    const { id: boardId } = useParams();
    const { user: currentUser } = useAuthStore();
    const [board, setBoard] = useState(null);
    const [columns, setColumns] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [members, setMembers] = useState([]);
    const [viewMode, setViewMode] = useState('column'); // 'column' or 'member'
    const [activeTask, setActiveTask] = useState(null);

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

        const unsubCols = subscribeToColumns(boardId, setColumns);
        const unsubTasks = subscribeToTasks(boardId, setTasks);

        return () => {
            unsubBoard();
            unsubCols();
            unsubTasks();
        };
    }, [boardId]);

    const handleCreateColumn = async () => {
        const { value: title } = await Swal.fire({
            title: 'Create new list',
            input: 'text',
            inputLabel: 'List Title',
            inputPlaceholder: 'Enter list title...',
            showCancelButton: true,
            confirmButtonColor: '#3b82f6',
        });

        if (title && title.trim()) {
            try {
                await createColumn(boardId, title.trim());
            } catch (error) {
                Swal.fire('Error', error.message, 'error');
            }
        }
    };

    const handleInviteMember = async () => {
        const { value: email } = await Swal.fire({
            title: 'Invite Team Member',
            input: 'email',
            inputLabel: 'User Email',
            inputPlaceholder: 'friend@example.com',
            showCancelButton: true,
            confirmButtonColor: '#3b82f6',
            confirmButtonText: 'Invite',
        });

        if (email) {
            try {
                const user = await getUserByEmail(email.trim().toLowerCase());
                if (user) {
                    if (board.members.includes(user.userId)) {
                        Swal.fire('Already Member', 'This user is already a member of this board.', 'info');
                        return;
                    }
                    await sendInvitation(boardId, board.title, currentUser.email, user.userId);
                    Swal.fire('Invitation Sent', `A membership request has been sent to ${email}!`, 'success');
                } else {
                    Swal.fire('Not Found', 'User not found. They must register first.', 'error');
                }
            } catch (error) {
                Swal.fire('Error', 'Failed to send invitation: ' + error.message, 'error');
            }
        }
    };

    const handleAddTask = async (columnId) => {
        const { value: title } = await Swal.fire({
            title: 'Add a card',
            input: 'text',
            inputLabel: 'Card Title',
            inputPlaceholder: 'What needs to be done?',
            showCancelButton: true,
            confirmButtonColor: '#3b82f6',
        });

        if (title && title.trim()) {
            try {
                await createTask(boardId, columnId, title.trim());
            } catch (error) {
                Swal.fire('Error', error.message, 'error');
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
                <div className="flex-1 overflow-x-auto overflow-y-hidden px-8 py-6 flex gap-6 items-start relative z-10 custom-scrollbar-horizontal">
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
                                    members={members}
                                    isOwner={isOwner}
                                />
                            ))}
                            {isOwner && (
                                <button
                                    onClick={handleCreateColumn}
                                    className="group min-w-[320px] h-[100px] flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-white/10 hover:border-white/30 bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all duration-300 active:scale-95"
                                >
                                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mb-2 group-hover:bg-white/20 transition-colors">
                                        <span className="text-2xl font-light leading-none">+</span>
                                    </div>
                                    <span className="text-[13px] font-black uppercase tracking-widest">New List</span>
                                </button>
                            )}
                        </>
                    ) : (
                        <>
                            {/* Unassigned column */}
                            <Column
                                key="unassigned"
                                id="unassigned"
                                title="Unassigned"
                                count={tasks.filter(t => !t.assignedTo).length}
                                cards={tasks.filter(t => !t.assignedTo)}
                                onUpdateTask={handleUpdateTask}
                                members={members}
                                hideAdd
                                isOwner={isOwner}
                            />
                            {/* Member columns */}
                            {members.map((member) => (
                                <Column
                                    key={member.userId}
                                    id={member.userId}
                                    title={member.email.split('@')[0]}
                                    count={getMemberTaskCount(member.userId)}
                                    cards={tasks.filter(t => t.assignedTo === member.userId)}
                                    onUpdateTask={handleUpdateTask}
                                    members={members}
                                    hideAdd
                                    isOwner={isOwner}
                                />
                            ))}
                        </>
                    )}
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
