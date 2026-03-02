import React from 'react';

const LoadingSpinner = ({ fullScreen = false, size = 'md' }) => {
    const isSmall = size === 'sm';

    const spinner = (
        <div className={`flex flex-col items-center justify-center ${isSmall ? 'gap-2' : 'gap-6'}`}>
            <div className="relative group">
                {!isSmall && (
                    <>
                        {/* Outer Glows */}
                        <div className="absolute inset-[-20px] bg-blue-500/20 blur-[60px] rounded-full animate-pulse"></div>
                        <div className="absolute inset-[-10px] bg-indigo-500/10 blur-[30px] rounded-full animate-pulse delay-700"></div>
                    </>
                )}

                {/* Spinning Rings */}
                <div className={`${isSmall ? 'w-8 h-8 rounded-lg' : 'w-20 h-20 md:w-24 md:h-24 rounded-2xl'} border-2 border-white/5 border-t-blue-500 animate-spin flex items-center justify-center relative z-10`}>
                    {/* Inner Logo Icon */}
                    <div className={`${isSmall ? 'w-4 h-4 rounded-md' : 'w-10 h-10 md:w-12 md:h-12 rounded-xl'} bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg transform -rotate-12`}>
                        <svg className={`${isSmall ? 'w-2.5 h-2.5' : 'w-6 h-6 md:w-8 md:h-8'} text-white`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                        </svg>
                    </div>
                </div>

                {!isSmall && (
                    <>
                        {/* Satellite Dots */}
                        <div className="absolute top-0 left-0 w-full h-full animate-spin duration-[3s]">
                            <div className="absolute top-[-4px] left-1/2 -translate-x-1/2 w-2 h-2 bg-blue-400 rounded-full shadow-[0_0_10px_rgba(96,165,250,0.8)]"></div>
                        </div>
                        <div className="absolute top-0 left-0 w-full h-full animate-spin-slow duration-[5s]">
                            <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-indigo-400 rounded-full shadow-[0_0_8px_rgba(129,140,248,0.8)]"></div>
                        </div>
                    </>
                )}
            </div>

            {!isSmall && (
                <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[10px] md:text-xs font-black text-white/40 uppercase tracking-[0.5em] animate-pulse">
                        Synchronizing
                    </span>
                    <div className="h-[2px] w-12 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 w-1/2 animate-shimmer"></div>
                    </div>
                </div>
            )}
        </div>
    );

    if (fullScreen) {
        return (
            <div className="fixed inset-0 z-[9999] bg-[#0f172a] flex items-center justify-center overflow-hidden">
                {/* Background effects */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full"></div>
                <div className="relative z-10">
                    {spinner}
                </div>
            </div>
        );
    }

    return spinner;
};

export default LoadingSpinner;
