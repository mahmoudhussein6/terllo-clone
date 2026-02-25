import React from 'react';

const AddColumnModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white w-full max-w-sm rounded-lg p-6 shadow-xl">
                <h2 className="text-lg font-bold mb-4">Add Column</h2>
                <input type="text" className="w-full p-2 border rounded mb-4" placeholder="Column name (e.g. To Do)" autoFocus />
                <div className="flex justify-end gap-2">
                    <button onClick={onClose} className="px-4 py-2 hover:bg-gray-100 rounded">Cancel</button>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Add Column</button>
                </div>
            </div>
        </div>
    );
};

export default AddColumnModal;
