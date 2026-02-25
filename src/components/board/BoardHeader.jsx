import React from 'react';

const BoardHeader = ({ boardName, onShareClick }) => {
    return (
        <div className="bg-blue-700 text-white p-4 flex justify-between items-center shadow-md">
            <div className="flex items-center gap-4">
                <h1 className="text-xl font-bold">{boardName || 'Loading...'}</h1>
            </div>
            <div className="flex gap-2">
                <button className="bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded-lg text-sm font-medium transition">Filters</button>
                <button
                    onClick={onShareClick}
                    className="bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg text-sm font-medium transition flex items-center gap-1.5"
                >
                    <span className="text-lg">+</span> Share
                </button>
            </div>
        </div>
    );
};

export default BoardHeader;
