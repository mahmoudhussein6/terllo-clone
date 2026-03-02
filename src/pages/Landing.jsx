import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useTranslate from '../hooks/useTranslate';
import LanguageSwitcher from '../components/common/LanguageSwitcher';

const Landing = () => {
    const navigate = useNavigate();
    const { t } = useTranslate();

    useEffect(() => {
        document.title = `Terllo | Workspace OS`;
    }, []);

    return (
        <div className="min-h-screen bg-[#0f172a] text-white overflow-hidden relative selection:bg-blue-500/30">
            {/* Animated Background Blobs */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 blur-[120px] rounded-full animate-pulse"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/20 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>

            {/* Navigation */}
            <nav className="relative z-20 flex justify-between items-center px-4 md:px-8 py-6 max-w-7xl mx-auto">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                        </svg>
                    </div>
                    <span className="text-xl md:text-2xl font-black tracking-tighter">{t.brand}</span>
                </div>
                <div className="flex items-center gap-3 md:gap-6">
                    <div className="hidden sm:block">
                        <LanguageSwitcher />
                    </div>
                    <button
                        onClick={() => navigate('/login')}
                        className="text-sm font-bold text-white/60 hover:text-white transition-colors"
                    >
                        {t.nav.login}
                    </button>
                    <button
                        onClick={() => navigate('/register')}
                        className="bg-blue-600 hover:bg-blue-500 px-4 md:px-6 py-2.5 rounded-xl text-xs md:text-sm font-black transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                    >
                        {t.nav.getStarted}
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="relative z-10 max-w-7xl mx-auto px-8 pt-20 pb-32 flex flex-col items-center text-center">
                <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full mb-8 backdrop-blur-md animate-bounce">
                    <span className="flex h-2 w-2 rounded-full bg-blue-500"></span>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400">{t.landing.badge}</span>
                </div>

                <h1 className="text-5xl md:text-8xl font-black tracking-tight leading-[0.9] mb-8 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40 max-w-4xl">
                    {t.landing.heroTitle}
                </h1>

                <p className="text-lg md:text-xl text-white/50 max-w-2xl font-medium leading-relaxed mb-12">
                    {t.landing.heroSub}
                </p>

                <div className="flex flex-col md:flex-row gap-4 mb-20 w-full max-w-md">
                    <button
                        onClick={() => navigate('/register')}
                        className="flex-1 bg-white text-black hover:bg-blue-50 px-8 py-4 rounded-2xl text-base font-black transition-all shadow-2xl active:scale-95"
                    >
                        {t.landing.signupFree}
                    </button>
                </div>

                {/* Dashboard Preview Overlay */}
                <div className="relative w-full max-w-5xl group">
                    <div className="absolute inset-0 bg-blue-600/20 blur-[100px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
                    <div className="relative bg-white/5 border border-white/10 p-2 rounded-[2rem] backdrop-blur-sm overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.5)]">
                        <div className="bg-[#0f172a] rounded-[1.5rem] overflow-hidden border border-white/5 aspect-[16/9] relative">
                            {/* Mock Dashboard UI */}
                            <div className="absolute top-0 left-0 w-full h-12 bg-white/5 border-b border-white/5 flex items-center px-4 gap-2">
                                <div className="flex gap-1.5">
                                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/40"></div>
                                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/40"></div>
                                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/40"></div>
                                </div>
                                <div className="ml-4 w-32 h-3 bg-white/10 rounded-full"></div>
                                <div className="ml-auto flex gap-2">
                                    <div className="w-6 h-6 rounded-lg bg-white/10"></div>
                                    <div className="w-6 h-6 rounded-lg bg-white/10"></div>
                                </div>
                            </div>
                            {/* Columns Mock */}
                            <div className="mt-16 px-6 flex gap-6 overflow-hidden">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="min-w-[240px] bg-white/5 rounded-2xl p-4 border border-white/5">
                                        <div className="w-20 h-3 bg-white/20 rounded-full mb-6"></div>
                                        <div className="space-y-3">
                                            {[1, 2, 3].map(j => (
                                                <div key={j} className="bg-white/10 h-20 rounded-xl border border-white/5 p-3">
                                                    <div className="w-full h-2 bg-white/20 rounded-full mb-2"></div>
                                                    <div className="w-2/3 h-2 bg-white/10 rounded-full"></div>
                                                    <div className="mt-4 flex justify-between">
                                                        <div className="w-6 h-4 bg-blue-500/40 rounded-full"></div>
                                                        <div className="w-6 h-6 rounded-full bg-white/20"></div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Features */}
            <section className="relative z-10 max-w-7xl mx-auto px-8 py-32 border-t border-white/5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-left">
                    <div className="space-y-4 group text-center md:text-left">
                        <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all mx-auto md:mx-0">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-black">{t.landing.features.realtime.title}</h3>
                        <p className="text-white/40 leading-relaxed">{t.landing.features.realtime.desc}</p>
                    </div>
                    <div className="space-y-4 group text-center md:text-left">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500 group-hover:bg-indigo-500 group-hover:text-white transition-all mx-auto md:mx-0">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-black">{t.landing.features.team.title}</h3>
                        <p className="text-white/40 leading-relaxed">{t.landing.features.team.desc}</p>
                    </div>
                    <div className="space-y-4 group text-center md:text-left">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-all mx-auto md:mx-0">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 5a1 1 0 01.3-.7l7-7a1 1 0 011.4 0l7 7a1 1 0 01.3.7v10a1 1 0 01-1 1h-2a1 1 0 01-1-1v-4a1 1 0 00-1-1h-2a1 1 0 00-1 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-black">{t.landing.features.control.title}</h3>
                        <p className="text-white/40 leading-relaxed">{t.landing.features.control.desc}</p>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="relative z-10 max-w-7xl mx-auto px-8 py-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex items-center gap-2 opacity-50">
                    <div className="w-6 h-6 bg-white/20 rounded-md"></div>
                    <span className="text-sm font-bold tracking-tighter">{t.brand}</span>
                </div>
                <p className="text-white/20 text-xs font-medium">© 2026 {t.brand}. All rights reserved.</p>
                <div className="flex gap-4">
                    <LanguageSwitcher />
                </div>
            </footer>
        </div>
    );
};

export default Landing;
