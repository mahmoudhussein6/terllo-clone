import { useNavigate } from 'react-router-dom';
import useTranslate from '../../hooks/useTranslate';
import LanguageSwitcher from '../common/LanguageSwitcher';

const BoardHeader = ({ boardName, onShareClick, viewMode, setViewMode, isOwner }) => {
    const navigate = useNavigate();
    const { t } = useTranslate();

    return (
        <div className="backdrop-blur-xl bg-[#0f172a]/80 border-b border-white/5 text-white p-4 md:p-5 md:px-10 flex justify-between items-center shadow-2xl z-50">
            <div className="flex items-center gap-4 md:gap-8 min-w-0">
                <button
                    onClick={() => navigate('/dashboard')}
                    className="p-2 md:p-3 hover:bg-white/5 rounded-2xl transition-all group shrink-0 border border-transparent hover:border-white/10"
                    title={t.board.back}
                >
                    <svg className="w-5 h-5 md:w-6 md:h-6 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                </button>

                <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                        <span className="w-4 h-[1px] bg-blue-500 rounded-full hidden md:block"></span>
                        <span className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] text-blue-500 truncate">{t.subtitle}</span>
                    </div>
                    <h1 className="text-lg md:text-3xl font-black tracking-tighter leading-none truncate max-w-[150px] md:max-w-none">
                        {boardName || '...'}
                    </h1>
                </div>

                <div className="flex bg-black/40 backdrop-blur-md rounded-2xl p-1 md:p-1.5 border border-white/5 shadow-2xl shrink-0">
                    <button
                        onClick={() => setViewMode('column')}
                        className={`px-3 md:px-6 py-1.5 md:py-2 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-widest transition-all duration-500 ${viewMode === 'column' ? 'bg-white text-black shadow-xl shadow-white/10 scale-[1.05]' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                    >
                        {t.board.columnView}
                    </button>
                    <button
                        onClick={() => setViewMode('member')}
                        className={`px-3 md:px-6 py-1.5 md:py-2 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-widest transition-all duration-500 ${viewMode === 'member' ? 'bg-white text-black shadow-xl shadow-white/10 scale-[1.05]' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                    >
                        {t.board.memberView}
                    </button>
                </div>
            </div>

            <div className="flex items-center gap-3 md:gap-4 shrink-0">
                <div className="hidden lg:block">
                    <LanguageSwitcher />
                </div>
                {isOwner && (
                    <button
                        onClick={onShareClick}
                        className="bg-blue-600 hover:bg-blue-500 px-3 md:px-8 py-2 md:py-4 rounded-2xl md:rounded-[1.25rem] text-[10px] md:text-xs font-black uppercase tracking-[0.2em] transition-all duration-500 flex items-center gap-2 md:gap-3 shadow-2xl shadow-blue-600/20 active:scale-95 border border-blue-400/20 group"
                    >
                        <svg className="w-4 h-4 md:w-5 md:h-5 group-hover:rotate-12 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                        <span className="hidden md:inline">{t.board.invite}</span>
                    </button>
                )}
            </div>
        </div>
    );
};

export default BoardHeader;
