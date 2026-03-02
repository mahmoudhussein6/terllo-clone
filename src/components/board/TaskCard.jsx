import React from 'react';
import { useDraggable } from '@dnd-kit/core';

const TaskCard = ({ task, onUpdate, members = [], isOverlay = false, disableAssign = false }) => {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: task.id,
        disabled: isOverlay
    });

    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    } : undefined;

    const getStatusStyles = (status) => {
        switch (status) {
            case 'Not Selected': return 'bg-gray-100/80 text-gray-600 border-gray-200';
            case 'On Going': return 'bg-amber-50 text-amber-600 border-amber-100';
            case 'Finished': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
            default: return 'bg-gray-50 text-gray-500 border-gray-100';
        }
    };

    const statusOptions = ['Not Selected', 'On Going', 'Finished'];

    if (isDragging && !isOverlay) {
        return (
            <div
                ref={setNodeRef}
                style={style}
                className="opacity-40"
            >
                <div className="bg-white/50 border-2 border-dashed border-blue-200 h-28 rounded-2xl" />
            </div>
        );
    }

    const assignedUser = members.find(m => (m.userId || m.id) === task.assignedTo);

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`group relative bg-white rounded-2xl p-4 shadow-sm border border-transparent hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/10 transition-all duration-300 ${isOverlay ? 'shadow-2xl border-blue-400 scale-105 select-none z-50' : ''}`}
        >
            {/* Drag Handle Overlay */}
            <div
                {...listeners}
                {...attributes}
                className="absolute inset-0 cursor-grab active:cursor-grabbing z-10"
            />

            {/* Top Bar: Title and Status */}
            <div className="flex justify-between items-start gap-4 mb-4 relative z-20">
                <h4 className="text-[15px] font-bold text-gray-800 leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
                    {task.title}
                </h4>

                <div className="relative shrink-0" onPointerDown={(e) => e.stopPropagation()}>
                    <select
                        value={task.status || 'Not Selected'}
                        onChange={(e) => onUpdate({ status: e.target.value })}
                        className={`text-[10px] px-2.5 py-1 rounded-lg font-black uppercase tracking-wider appearance-none cursor-pointer outline-none border transition-all ${getStatusStyles(task.status)}`}
                    >
                        {statusOptions.map((option) => (
                            <option key={option} value={option} className="bg-white text-gray-800 normal-case font-medium">
                                {option}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Bottom Bar: Assignee Display */}
            <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50 relative z-20">
                <div className="flex items-center gap-2">
                    {assignedUser ? (
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center border-2 border-white shadow-sm">
                                <span className="text-[10px] font-black text-white uppercase">
                                    {(assignedUser.email || '?').charAt(0)}
                                </span>
                            </div>
                            <span className="text-[11px] font-bold text-gray-500 truncate max-w-[120px]">
                                {assignedUser.email.split('@')[0]}
                            </span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 opacity-40">
                            <div className="w-6 h-6 rounded-full border-2 border-dashed border-gray-300"></div>
                            <span className="text-[10px] font-bold text-gray-400 italic">Unassigned</span>
                        </div>
                    )}
                </div>

                {/* Quick Check/Assign Toggle (Only for Owners) */}
                {!disableAssign && (
                    <div className="group/assign relative" onPointerDown={(e) => e.stopPropagation()}>
                        <button className="w-6 h-6 flex items-center justify-center rounded-lg bg-gray-50 text-gray-400 hover:bg-blue-600 hover:text-white transition-all">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                        </button>

                        <div className="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-100 p-2 opacity-0 invisible group-hover/assign:opacity-100 group-hover/assign:visible transition-all scale-95 group-hover/assign:scale-100 z-50">
                            <label className="text-[9px] text-gray-400 font-black uppercase tracking-widest p-2 block">Reassign Task</label>
                            <select
                                value={task.assignedTo || ''}
                                onChange={(e) => onUpdate({ assignedTo: e.target.value || null })}
                                className="w-full text-xs font-bold text-gray-700 bg-gray-50 border-none rounded-lg p-2 outline-none hover:bg-blue-50 transition-all cursor-pointer"
                            >
                                <option value="">Unassigned</option>
                                {members.map((member) => (
                                    <option key={member.userId || member.id} value={member.userId || member.id}>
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
