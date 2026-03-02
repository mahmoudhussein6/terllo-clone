import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../firebase/auth';
import { createUserProfile } from '../firebase/firestore';
import LoadingSpinner from '../components/common/LoadingSpinner';
import useTranslate from '../hooks/useTranslate';
import LanguageSwitcher from '../components/common/LanguageSwitcher';

const schema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

const Register = () => {
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { t } = useTranslate();

    useEffect(() => {
        document.title = `${t.nav.signup} | Terllo`;
    }, [t.nav.signup]);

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
            const userCredential = await registerUser(data.email, data.password);
            await createUserProfile(userCredential.user.uid, data.email);
            navigate('/dashboard');
        } catch (err) {
            setError(err.message || 'Failed to create account');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0f172a] relative overflow-hidden px-4 selection:bg-blue-500/30 py-12">
            {/* dynamic background blobs */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 blur-[120px] rounded-full"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/20 blur-[120px] rounded-full"></div>

            <div className="absolute top-6 right-6 z-50">
                <LanguageSwitcher />
            </div>

            <div className="relative z-10 w-full max-w-md">
                {/* Logo Area */}
                <div className="flex flex-col items-center mb-10">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/20 mb-4 transform hover:-rotate-12 transition-transform duration-500">
                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-black text-white tracking-tighter">{t.nav.signup}</h1>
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
                            <label className="block text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-2.5 ml-1">{t.auth.password}</label>
                            <input
                                {...register('password')}
                                type="password"
                                className={`w-full bg-white/5 border rounded-2xl p-4 text-white placeholder:text-white/20 focus:ring-2 focus:ring-blue-500/50 outline-none transition-all ${errors.password ? 'border-red-500/50' : 'border-white/10 hover:border-white/20'}`}
                                placeholder="••••••••"
                            />
                            {errors.password && <p className="mt-2 text-[10px] font-bold text-red-500 ml-1">{errors.password.message}</p>}
                        </div>

                        <div>
                            <label className="block text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-2.5 ml-1">{t.auth.verify}</label>
                            <input
                                {...register('confirmPassword')}
                                type="password"
                                className={`w-full bg-white/5 border rounded-2xl p-4 text-white placeholder:text-white/20 focus:ring-2 focus:ring-blue-500/50 outline-none transition-all ${errors.confirmPassword ? 'border-red-500/50' : 'border-white/10 hover:border-white/20'}`}
                                placeholder="••••••••"
                            />
                            {errors.confirmPassword && <p className="mt-2 text-[10px] font-bold text-red-500 ml-1">{errors.confirmPassword.message}</p>}
                        </div>

                        <button
                            disabled={loading}
                            type="submit"
                            className="w-full bg-white text-black py-4 rounded-2xl font-black text-sm hover:bg-blue-50 transition-all shadow-xl active:scale-95 disabled:opacity-50 mt-4 h-[56px] flex items-center justify-center"
                        >
                            {loading ? (
                                <LoadingSpinner size="sm" />
                            ) : t.auth.register}
                        </button>
                    </form>

                    <div className="mt-10 text-center">
                        <p className="text-sm text-white/30 font-medium">
                            {t.auth.hasAccount}{' '}
                            <Link to="/login" className="text-white hover:text-blue-400 font-bold transition-colors ml-1">
                                {t.auth.signinHere}
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
