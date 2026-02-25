import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
    subscribeToBoard,
    subscribeToColumns,
    subscribeToTasks,
    createColumn,
    createTask,
    updateTask,
    getBoardMembers
} from '../firebase/firestore';
import BoardHeader from '../components/board/BoardHeader';
import Column from '../components/board/Column';
import AddColumnModal from '../components/board/AddColumnModal';
import ShareModal from '../components/board/ShareModal';

const BoardDetails = () => {
    const { id: boardId } = useParams();
    const [board, setBoard] = useState(null);
    const [columns, setColumns] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [members, setMembers] = useState([]);
    const [isColumnModalOpen, setIsColumnModalOpen] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);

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
        const title = prompt('Enter column title:');
        if (!title || !title.trim()) return;
        try {
            await createColumn(boardId, title.trim());
        } catch (error) {
            alert('Error creating column: ' + error.message);
        }
    };

    const handleAddTask = async (columnId) => {
        const title = prompt('Enter task title:');
        if (!title || !title.trim()) return;
        try {
            await createTask(boardId, columnId, title.trim());
        } catch (error) {
            alert('Error creating task: ' + error.message);
        }
    };

    const handleUpdateTask = async (taskId, updates) => {
        try {
            await updateTask(boardId, taskId, updates);
        } catch (error) {
            alert('Error updating task: ' + error.message);
        }
    };

    return (
        <div className="h-screen flex flex-col overflow-hidden bg-blue-500">
            <BoardHeader
                boardName={board?.title}
                onShareClick={() => setIsShareModalOpen(true)}
            />

            <div className="flex-1 overflow-x-auto overflow-y-hidden p-4 flex gap-4 items-start">
                {columns.map((column) => (
                    <Column
                        key={column.id}
                        title={column.title}
                        cards={tasks.filter(t => t.columnId === column.id)}
                        onAddTask={() => handleAddTask(column.id)}
                        onUpdateTask={handleUpdateTask}
                        members={members}
                    />
                ))}

                <button
                    onClick={handleCreateColumn}
                    className="bg-white/20 hover:bg-white/30 text-white font-medium p-3 rounded-lg min-w-[280px] text-left transition"
                >
                    + Add another list
                </button>
            </div>

            <AddColumnModal
                isOpen={isColumnModalOpen}
                onClose={() => setIsColumnModalOpen(false)}
            />

            <ShareModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                boardId={boardId}
            />
        </div>
    );
};

export default BoardDetails;
