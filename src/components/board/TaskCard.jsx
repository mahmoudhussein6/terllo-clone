import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import useTranslate from '../../hooks/useTranslate';

const TaskCard = ({ task, onUpdate, onDelete, members = [], isOverlay = false, disableAssign = false, isOwner }) => {
    const { t } = useTranslate();
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: task.id,
        disabled: isOverlay
    });

    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    } : undefined;

    const getStatusStyles = (status) => {
        switch (status) {
            case 'Finished': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-emerald-500/10';
            case 'On Going': return 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-amber-500/10';
            default: return 'bg-white/5 text-white/40 border-white/10';
        }
    };

    const statusOptions = [
        { label: t.board.status.idle, value: 'Not Selected' },
        { label: t.board.status.ongoing, value: 'On Going' },
        { label: t.board.status.finished, value: 'Finished' }
    ];

    if (isDragging && !isOverlay) {
        return (
            <div ref={setNodeRef} style={style} className="opacity-40 scale-95 transition-all">
                <div className="bg-white/5 border-4 border-dashed border-white/10 h-32 rounded-[1.5rem]" />
            </div>
        );
    }

    const assignedUser = members.find(m => (m.userId || m.id) === task.assignedTo);

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`group relative bg-white/5 backdrop-blur-2xl rounded-[1.5rem] md:rounded-[2rem] p-5 md:p-6 shadow-2xl border border-white/5 hover:border-blue-500/30 hover:bg-white/10 transition-all duration-500 ${isOverlay ? 'shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border-blue-500 scale-105 select-none z-50 ring-4 ring-blue-500/10' : ''}`}
        >
            {/* Drag Handle Overlay */}
            <div {...listeners} {...attributes} className="absolute inset-0 cursor-grab active:cursor-grabbing z-10" />

            <div className="flex justify-between items-start gap-4 mb-6 relative z-20">
                <h4 className="text-sm md:text-base font-black text-white leading-tight group-hover:text-blue-400 transition-colors line-clamp-3 tracking-tight">
                    {task.title}
                </h4>

                <div className="flex flex-col items-end gap-2 shrink-0">
                    <div className="relative" onPointerDown={(e) => e.stopPropagation()}>
                        <select
                            value={task.status || 'Not Selected'}
                            onChange={(e) => onUpdate({ status: e.target.value })}
                            className={`text-[9px] md:text-[10px] px-3 py-1.5 rounded-xl font-black uppercase tracking-widest appearance-none cursor-pointer outline-none border transition-all shadow-lg ${getStatusStyles(task.status)}`}
                        >
                            {statusOptions.map((option) => (
                                <option key={option.value} value={option.value} className="bg-[#1e293b] text-white normal-case font-black">
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    {isOwner && onDelete && (
                        <button
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={() => onDelete(task.id, task.title)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/10 text-white/10 hover:text-red-500 transition-all active:scale-90"
                            title={t.board.deleteTask}
                        >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>

            <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5 relative z-20">
                <div className="flex items-center gap-3">
                    {assignedUser ? (
                        <div className="flex items-center gap-2 group/user cursor-help">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600 flex items-center justify-center border border-white/10 shadow-lg shadow-blue-500/20 group-hover/user:scale-110 transition-transform">
                                <span className="text-[10px] font-black text-white uppercase">
                                    {(assignedUser.email || '?').charAt(0)}
                                </span>
                            </div>
                            <span className="text-[10px] md:text-[11px] font-black text-white/40 uppercase tracking-widest hidden sm:inline">
                                {assignedUser.email.split('@')[0]}
                            </span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 opacity-20">
                            <div className="w-7 h-7 rounded-xl border-2 border-dashed border-white/20"></div>
                            <span className="text-[10px] font-black text-white/50 uppercase tracking-tighter italic">{t.board.unassigned}</span>
                        </div>
                    )}
                </div>

                {!disableAssign && (
                    <div className="group/assign relative" onPointerDown={(e) => e.stopPropagation()}>
                        <button className="w-8 h-8 flex items-center justify-center rounded-xl bg-white/5 text-white/20 hover:bg-blue-600 hover:text-white hover:shadow-lg hover:shadow-blue-500/40 transition-all duration-500 active:scale-90">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                        </button>

                        <div className="absolute bottom-full right-0 mb-3 w-56 bg-white/10 backdrop-blur-2xl rounded-2xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] border border-white/10 p-3 opacity-0 invisible group-hover/assign:opacity-100 group-hover/assign:visible transition-all duration-500 scale-90 origin-bottom-right group-hover/assign:scale-100 z-50">
                            <label className="text-[9px] text-white/30 font-black uppercase tracking-[0.2em] p-2 block mb-1">{t.board.reassign}</label>
                            <select
                                value={task.assignedTo || ''}
                                onChange={(e) => onUpdate({ assignedTo: e.target.value || null })}
                                className="w-full text-[11px] font-black text-white bg-white/5 border border-white/5 rounded-xl p-3 outline-none hover:bg-white/10 transition-all cursor-pointer uppercase tracking-tight"
                            >
                                <option value="" className="bg-[#1e293b]">{t.board.unassigned}</option>
                                {members.map((member) => (
                                    <option key={member.userId || member.id} value={member.userId || member.id} className="bg-[#1e293b]">
                                        {member.email}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                )}
            </div>
        </div>

    );
};

export default TaskCard;
