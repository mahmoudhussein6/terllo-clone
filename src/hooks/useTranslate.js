import useLanguageStore from "../store/useLanguageStore";
import { translations } from "../locales/translations";

const useTranslate = () => {
    const { language } = useLanguageStore();
    const t = translations[language] || translations.en;

    return { t, language, setLanguage: useLanguageStore.getState().setLanguage };
};

export default useTranslate;
