import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../firebase/auth';
import LoadingSpinner from '../components/common/LoadingSpinner';
import useTranslate from '../hooks/useTranslate';
import LanguageSwitcher from '../components/common/LanguageSwitcher';

const schema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

const Login = () => {
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { t } = useTranslate();

    useEffect(() => {
        document.title = `${t.nav.login} | Terllo`;
    }, [t.nav.login]);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
    });

    const onSubmit = async (data) => {
        setLoading(true);
        setError('');
        try {
            await loginUser(data.email, data.password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'Failed to login');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0f172a] relative overflow-hidden px-4 selection:bg-blue-500/30">
            {/* dynamic background blobs */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 blur-[120px] rounded-full"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/20 blur-[120px] rounded-full"></div>

            <div className="absolute top-6 right-6 z-50">
                <LanguageSwitcher />
            </div>

            <div className="relative z-10 w-full max-w-md">
                {/* Logo Area */}
                <div className="flex flex-col items-center mb-10">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/20 mb-4 transform hover:rotate-12 transition-transform duration-500">
                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-black text-white tracking-tighter">{t.nav.login}</h1>
                    <p className="text-white/40 text-sm font-medium mt-1 uppercase tracking-[0.2em]">{t.subtitle}</p>
                </div>

                <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-10 rounded-[2.5rem] shadow-2xl">
                    {error && (
                        <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl text-xs font-bold flex items-center gap-3 animate-shake">
                            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div>
                            <label className="block text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-2.5 ml-1">{t.auth.email}</label>
                            <input
                                {...register('email')}
                                type="email"
                                className={`w-full bg-white/5 border rounded-2xl p-4 text-white placeholder:text-white/20 focus:ring-2 focus:ring-blue-500/50 outline-none transition-all ${errors.email ? 'border-red-500/50' : 'border-white/10 hover:border-white/20'}`}
                                placeholder="your@email.com"
                            />
                            {errors.email && <p className="mt-2 text-[10px] font-bold text-red-500 ml-1">{errors.email.message}</p>}
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-2.5 ml-1">
                                <label className="block text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">{t.auth.password}</label>
                                <span className="text-[10px] font-bold text-blue-500 hover:text-blue-400 cursor-pointer transition-colors">Forgot?</span>
                            </div>
                            <input
                                {...register('password')}
                                type="password"
                                className={`w-full bg-white/5 border rounded-2xl p-4 text-white placeholder:text-white/20 focus:ring-2 focus:ring-blue-500/50 outline-none transition-all ${errors.password ? 'border-red-500/50' : 'border-white/10 hover:border-white/20'}`}
                                placeholder="••••••••"
                            />
                            {errors.password && <p className="mt-2 text-[10px] font-bold text-red-500 ml-1">{errors.password.message}</p>}
                        </div>

                        <button
                            disabled={loading}
                            type="submit"
                            className="w-full bg-white text-black py-4 rounded-2xl font-black text-sm hover:bg-blue-50 transition-all shadow-xl active:scale-95 disabled:opacity-50 mt-4 h-[56px] flex items-center justify-center"
                        >
                            {loading ? (
                                <LoadingSpinner size="sm" />
                            ) : t.auth.login}
                        </button>
                    </form>

                    <div className="mt-10 text-center">
                        <p className="text-sm text-white/30 font-medium">
                            {t.auth.noAccount}{' '}
                            <Link to="/register" className="text-white hover:text-blue-400 font-bold transition-colors ml-1">
                                {t.auth.signupHere}
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Global Footer in Login */}
                <p className="mt-10 text-center text-[10px] text-white/20 font-black uppercase tracking-[0.3em]">
                    SECURED BY TERLLO PROTOCOL
                </p>
            </div>
        </div>
    );
};

export default Login;
