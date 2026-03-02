import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import { useEffect, useState } from "react";
import { onAuthChange } from "../firebase/auth";
import useAuthStore from "../store/useAuthStore";
import useLanguageStore from "../store/useLanguageStore";
import SplashScreen from "../components/common/SplashScreen";

function App() {
    const setUser = useAuthStore((state) => state.setUser);
    const [isSplashLoading, setIsSplashLoading] = useState(true);
    const { language } = useLanguageStore();

    useEffect(() => {
        const unsubscribe = onAuthChange((user) => {
            setUser(user);
        });
        return () => unsubscribe();
    }, [setUser]);

    return (
        <div dir={language === 'ar' ? 'rtl' : 'ltr'} className={language === 'ar' ? 'font-arabic' : ''}>
            {isSplashLoading && (
                <SplashScreen finishLoading={() => setIsSplashLoading(false)} />
            )}
            <RouterProvider router={router} />
        </div>
    );
}

export default App;
