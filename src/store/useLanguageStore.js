import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useLanguageStore = create(
    persist(
        (set) => ({
            language: 'en', // 'en' or 'ar'
            setLanguage: (lang) => set({ language: lang }),
        }),
        {
            name: 'language-storage',
        }
    )
);

export default useLanguageStore;
