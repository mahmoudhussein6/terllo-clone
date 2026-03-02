import React, { useEffect, useState } from 'react';

const SplashScreen = ({ finishLoading }) => {
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setVisible(false);
            if (finishLoading) {
                setTimeout(finishLoading, 700); // Wait for transition out
            }
        }, 3000); // 3 seconds splash

        return () => clearTimeout(timer);
    }, [finishLoading]);

    return (
        <div className={`fixed inset-0 z-[10000] bg-[#0f172a] flex flex-col items-center justify-center transition-all duration-1000 ease-in-out ${visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            {/* Dynamic Background */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-900/10 blur-[150px] rounded-full animate-pulse-slow"></div>
            <div className="absolute top-1/4 left-1/3 w-[300px] h-[300px] bg-indigo-600/5 blur-[100px] rounded-full animate-float"></div>
            <div className="absolute bottom-1/4 right-1/3 w-[300px] h-[300px] bg-purple-600/5 blur-[100px] rounded-full animate-float-delayed"></div>

            <div className="relative z-10 flex flex-col items-center gap-12 text-center group">
                {/* Visual Identity Logo Implementation */}
                <div className="relative flex flex-col items-center animate-in zoom-in-0 duration-1000 ease-out">
                    <div className="absolute inset-[-40px] bg-blue-500/10 blur-[80px] rounded-full animate-pulse group-hover:bg-blue-500/20 transition-all duration-1000"></div>
                    <div className="w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-blue-500 via-indigo-600 to-indigo-800 rounded-[2rem] md:rounded-[2.5rem] flex items-center justify-center shadow-[0_40px_80px_-15px_rgba(59,130,246,0.3)] hover:scale-105 transition-transform duration-700 relative overflow-hidden">
                        {/* Shimmer effect inside logo */}
                        <div className="absolute top-0 left-0 w-full h-[300%] bg-white/20 -rotate-45 animate-shimmer -translate-y-[100%]"></div>

                        <svg className="w-14 h-14 md:w-20 md:h-20 text-white relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                        </svg>
                    </div>
                </div>

                <div className="space-y-4 animate-in slide-in-from-bottom-12 duration-1000 delay-500 fill-mode-both">
                    <div className="flex flex-col items-center">
                        <h1 className="text-4xl md:text-7xl font-black text-white tracking-tighter leading-none uppercase">
                            Terllo<span className="text-blue-500">.</span>
                        </h1>
                        <div className="flex items-center gap-3 mt-2">
                            <span className="w-8 h-[1px] bg-white/10"></span>
                            <span className="text-[10px] md:text-sm font-black text-blue-500/60 uppercase tracking-[0.6em] whitespace-nowrap">
                                WORKSPACE OS
                            </span>
                            <span className="w-8 h-[1px] bg-white/10"></span>
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-4 pt-12">
                        <div className="w-48 h-[2px] bg-white/5 rounded-full overflow-hidden relative">
                            <div className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-600 to-indigo-600 animate-shimmer w-full origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-1000"></div>
                            {/* Visual Progress Bar */}
                            <div className="top-0 left-0 h-full bg-blue-500 w-full animate-loading-bar origin-left"></div>
                        </div>
                        <div className="flex items-center gap-4 text-[10px] font-black text-white/20 uppercase tracking-[0.3em]">
                            <span className="animate-pulse">Loading Core Modules</span>
                            <span className="w-1 h-1 bg-white/10 rounded-full"></span>
                            <span className="animate-pulse delay-500 uppercase">Version 5.2.0</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Tech Details */}
            <div className="absolute bottom-12 flex flex-col items-center gap-4 animate-in fade-in duration-1000 delay-1000 fill-mode-both">
                <p className="text-[9px] font-black text-white/10 uppercase tracking-[0.4em] text-center">
                    Developed by Quantum Dynamics Group<br />
                    A Deepmind Advanced Coding Project
                </p>
                <div className="flex gap-4">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping"></div>
                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping delay-200"></div>
                </div>
            </div>
        </div>
    );
};

export default SplashScreen;
