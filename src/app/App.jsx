import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import { useEffect } from "react";
import { onAuthChange } from "../firebase/auth";
import useAuthStore from "../store/useAuthStore";

function App() {
    const setUser = useAuthStore((state) => state.setUser);

    useEffect(() => {
        const unsubscribe = onAuthChange((user) => {
            setUser(user);
        });
        return () => unsubscribe();
    }, [setUser]);

    return <RouterProvider router={router} />;
}

export default App;
