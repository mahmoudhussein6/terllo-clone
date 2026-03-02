import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import TaskCard from './TaskCard';
import useTranslate from '../../hooks/useTranslate';

const Column = ({
    id,
    title,
    count,
    cards = [],
    onAddTask,
    onUpdateTask,
    onDelete,
    onDeleteTask,
    members,
    hideAdd = false,
    isOwner
}) => {
    const { t } = useTranslate();
    const { setNodeRef, isOver } = useDroppable({
        id: id,
    });

    return (
        <div
            ref={setNodeRef}
            className={`w-full sm:w-[280px] md:w-[350px] max-h-full flex flex-col gap-4 md:gap-6 p-4 md:p-6 rounded-[2rem] md:rounded-[2.5rem] transition-all duration-700 shrink-0 ${isOver ? 'bg-white/20 ring-4 ring-blue-500/20' : 'bg-white/5 backdrop-blur-3xl border border-white/5 shadow-2xl overflow-hidden'}`}
        >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 opacity-20"></div>

            {/* Column Header */}
            <div className="flex items-center justify-between px-2 gap-2">
                <div className="flex items-center gap-3 min-w-0">
                    <h3 className="text-[13px] font-black text-white/90 uppercase tracking-widest truncate">{title}</h3>
                    {count !== undefined && (
                        <div className="bg-black/20 backdrop-blur-sm px-2 py-0.5 rounded-lg border border-white/5 shrink-0">
                            <span className="text-[10px] font-black text-white/60">
                                {count}
                            </span>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                    {!hideAdd && isOwner && (
                        <button
                            onClick={onAddTask}
                            className="w-7 h-7 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all active:scale-95"
                            title={t.board.newList}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                            </svg>
                        </button>
                    )}
                    {isOwner && onDelete && (
                        <button
                            onClick={() => onDelete(id, title)}
                            className="w-7 h-7 flex items-center justify-center rounded-xl bg-white/5 hover:bg-red-500/10 text-white/20 hover:text-red-500 transition-all active:scale-95"
                            title={t.board.deleteList}
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>

            {/* Task Container */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-[150px] p-2 custom-scrollbar space-y-4 md:space-y-6">
                {cards.map((task) => (
                    <TaskCard
                        key={task.id}
                        task={task}
                        members={members}
                        onUpdate={(updates) => onUpdateTask(task.id, updates)}
                        onDelete={onDeleteTask}
                        isOwner={isOwner}
                    />
                ))}
                {cards.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-white/5 rounded-[1.5rem] opacity-20">
                        <span className="text-[8px] font-black uppercase tracking-widest">{t.board.noTasks}</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Column;
