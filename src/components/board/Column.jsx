import React from 'react';
import TaskCard from './TaskCard';

const Column = ({ title, cards = [], onAddTask, onUpdateTask, members }) => {
    return (
        <div className="bg-gray-100 w-72 rounded-lg p-3 flex flex-col gap-3 min-h-[100px] shadow-sm max-h-full">
            <h3 className="font-semibold text-gray-700 px-2">{title}</h3>
            <div className="flex flex-col gap-2 overflow-y-auto">
                {cards.map((card) => (
                    <TaskCard
                        key={card.id}
                        task={card}
                        onUpdate={(updates) => onUpdateTask(card.id, updates)}
                        members={members}
                    />
                ))}
            </div>
            <button
                onClick={onAddTask}
                className="text-gray-600 text-sm hover:bg-gray-200 p-2 rounded text-left px-2 flex items-center gap-1 transition"
            >
                <span className="text-lg">+</span> Add a card
            </button>
        </div>
    );
};

export default Column;
