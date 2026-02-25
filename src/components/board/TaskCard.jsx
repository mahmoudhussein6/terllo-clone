import React from 'react';

const TaskCard = ({ task, onUpdate, members = [] }) => {
    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'todo': return 'bg-gray-200 text-gray-700';
            case 'in progress': return 'bg-blue-100 text-blue-700';
            case 'done': return 'bg-green-100 text-green-700';
            case 'high': return 'bg-red-100 text-red-700';
            default: return 'bg-gray-100 text-gray-600';
        }
    };

    const statusOptions = ['Todo', 'In Progress', 'Done', 'High'];

    return (
        <div className="bg-white p-3 rounded-lg shadow-sm border border-transparent hover:border-blue-400 cursor-pointer transition-all group">
            <div className="mb-3">
                <p className="text-sm font-semibold text-gray-800 leading-tight group-hover:text-blue-600 transition-colors">
                    {task.title}
                </p>
            </div>

            <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                    <div className="relative">
                        <select
                            value={task.status || 'Todo'}
                            onChange={(e) => onUpdate({ status: e.target.value })}
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider appearance-none cursor-pointer outline-none focus:ring-2 focus:ring-blue-400 transition-all ${getStatusColor(task.status)}`}
                        >
                            {statusOptions.map((option) => (
                                <option key={option} value={option} className="bg-white text-gray-800 normal-case">
                                    {option}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex -space-x-1 overflow-hidden">
                        {task.assignedTo && (
                            <div
                                title={`Assigned to ${members.find(m => m.userId === task.assignedTo)?.email || 'Unknown'}`}
                                className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-blue-500 text-white text-[10px] flex items-center justify-center font-bold"
                            >
                                {members.find(m => m.userId === task.assignedTo)?.email?.substring(0, 1).toUpperCase() || '?'}
                            </div>
                        )}
                    </div>
                </div>

                <div className="border-t pt-2 mt-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Assignee</label>
                    <select
                        value={task.assignedTo || ''}
                        onChange={(e) => onUpdate({ assignedTo: e.target.value || null })}
                        className="w-full text-xs text-gray-600 bg-gray-50 border border-gray-100 rounded p-1 outline-none hover:bg-gray-100 transition"
                    >
                        <option value="">Unassigned</option>
                        {members.map((member) => (
                            <option key={member.userId} value={member.userId}>
                                {member.email}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
        </div>
    );
};

export default TaskCard;
