import React from 'react';
import useTranslate from '../../hooks/useTranslate';

const LanguageSwitcher = () => {
    const { language, setLanguage } = useTranslate();

    const toggleLanguage = () => {
        setLanguage(language === 'en' ? 'ar' : 'en');
    };

    return (
        <button
            onClick={toggleLanguage}
            className="flex items-center gap-2.5 px-3 py-2 bg-white/5 border border-white/10 hover:border-blue-500/30 rounded-xl transition-all active:scale-95 group"
            title={language === 'en' ? 'Switch to Arabic' : 'التغيير للإنجليزية'}
        >
            <div className="w-5 h-5 flex items-center justify-center rounded-md bg-blue-500/20 text-[10px] font-black text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-all uppercase tracking-tighter">
                {language === 'en' ? 'AR' : 'EN'}
            </div>
            <span className="text-[10px] font-black text-white/40 group-hover:text-white uppercase tracking-[0.2em] transition-colors">
                {language === 'en' ? 'Arabic' : 'العربية'}
            </span>
        </button>
    );
};

export default LanguageSwitcher;
