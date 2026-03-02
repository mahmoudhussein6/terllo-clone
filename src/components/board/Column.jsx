import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import TaskCard from './TaskCard';

const Column = ({ id, title, count, cards = [], onAddTask, onUpdateTask, members, hideAdd = false, isOwner }) => {
    const { setNodeRef, isOver } = useDroppable({
        id: id,
    });

    return (
        <div
            ref={setNodeRef}
            className={`w-[320px] max-h-full flex flex-col gap-4 p-4 rounded-3xl transition-all duration-300 ${isOver ? 'bg-white/20 ring-2 ring-white/30 ring-dashed' : 'bg-white/10 backdrop-blur-md border border-white/10 shadow-xl shadow-black/5'}`}
        >
            {/* Column Header */}
            <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-3">
                    <h3 className="text-[13px] font-black text-white/90 uppercase tracking-widest">{title}</h3>
                    {count !== undefined && (
                        <div className="bg-black/20 backdrop-blur-sm px-2 py-0.5 rounded-lg border border-white/5">
                            <span className="text-[10px] font-black text-white/60">
                                {count}
                            </span>
                        </div>
                    )}
                </div>

                {!hideAdd && isOwner && (
                    <button
                        onClick={onAddTask}
                        className="w-7 h-7 flex items-center justify-center rounded-full bg-white/10 hover:bg-white text-white hover:text-blue-600 transition-all shadow-lg shadow-black/5 active:scale-95"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                        </svg>
                    </button>
                )}
            </div>

            {/* Task Container */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-3 custom-scrollbar">
                {cards.map((card) => (
                    <TaskCard
                        key={card.id}
                        task={card}
                        onUpdate={(updates) => onUpdateTask(card.id, updates)}
                        members={members}
                        disableAssign={!isOwner}
                    />
                ))}
            </div>

            {/* Bottom Add Button */}
            {!hideAdd && isOwner && (
                <button
                    onClick={onAddTask}
                    className="group flex items-center gap-3 w-full p-4 rounded-2xl border-2 border-dashed border-white/10 hover:border-white/20 hover:bg-white/5 transition-all text-white/40 hover:text-white/80 active:scale-[0.98]"
                >
                    <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                        <span className="text-lg font-light leading-none">+</span>
                    </div>
                    <span className="text-xs font-bold tracking-wide">Add a card</span>
                </button>
            )}
        </div>
    );
};

export default Column;
