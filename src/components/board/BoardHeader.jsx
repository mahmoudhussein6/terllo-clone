import { useNavigate } from 'react-router-dom';

const BoardHeader = ({ boardName, onShareClick, viewMode, setViewMode, isOwner }) => {
    const navigate = useNavigate();

    return (
        <div className="backdrop-blur-md bg-white/10 border-b border-white/20 text-white p-4 flex justify-between items-center shadow-xl z-10">
            <div className="flex items-center gap-8">
                <button
                    onClick={() => navigate('/')}
                    className="p-2 hover:bg-white/10 rounded-xl transition-all group"
                    title="Back to Dashboard"
                >
                    <svg className="w-6 h-6 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                </button>

                <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50 mb-0.5">Project Board</span>
                    <h1 className="text-2xl font-black tracking-tight leading-none">{boardName || 'Loading...'}</h1>
                </div>

                <div className="flex bg-black/20 backdrop-blur-sm rounded-xl p-1.5 border border-white/5 shadow-inner">
                    <button
                        onClick={() => setViewMode('column')}
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${viewMode === 'column' ? 'bg-white text-blue-600 shadow-md' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                    >
                        Lists
                    </button>
                    <button
                        onClick={() => setViewMode('member')}
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${viewMode === 'member' ? 'bg-white text-blue-600 shadow-md' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                    >
                        Team
                    </button>
                </div>
            </div>

            <div className="flex items-center gap-4">
                {isOwner && (
                    <button
                        onClick={onShareClick}
                        className="bg-white/10 hover:bg-white/20 border border-white/10 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 shadow-lg backdrop-blur-sm"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                        Invite Member
                    </button>
                )}
            </div>
        </div>
    );
};

export default BoardHeader;
