import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute() {

    // Get the JWT token stored in browser localStorage
    const token = localStorage.getItem("token");

    // If token does not exist, redirect the user to Login page
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // If token exists, allow access to the child route.
    // Outlet displays the matching child page defined in App.jsx.
    // Example: Dashboard or ChangePassword.
    return <Outlet />;
}

export default ProtectedRoute;