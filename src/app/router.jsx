import { createBrowserRouter, Navigate } from "react-router-dom";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import BoardDetails from "../pages/BoardDetails";
import Landing from "../pages/Landing";
import useAuthStore from "../store/useAuthStore";
import LoadingSpinner from "../components/common/LoadingSpinner";

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuthStore();

    if (loading) {
        return <LoadingSpinner fullScreen />;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

const PublicRoute = ({ children }) => {
    const { user, loading } = useAuthStore();

    if (loading) {
        return <LoadingSpinner fullScreen />;
    };

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
};

export const router = createBrowserRouter([
    {
        path: "/",
        element: (
            <PublicRoute>
                <Landing />
            </PublicRoute>
        ),
    },
    {
        path: "/login",
        element: (
            <PublicRoute>
                <Login />
            </PublicRoute>
        ),
    },
    {
        path: "/register",
        element: (
            <PublicRoute>
                <Register />
            </PublicRoute>
        ),
    },
    {
        path: "/dashboard",
        element: (
            <ProtectedRoute>
                <Dashboard />
            </ProtectedRoute>
        ),
    },
    {
        path: "/board/:id",
        element: (
            <ProtectedRoute>
                <BoardDetails />
            </ProtectedRoute>
        ),
    },
]);
