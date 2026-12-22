import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./Dashboard.css";

function Dashboard() {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        API.get("/me")
            .then((response) => setUser(response.data.user))
            .catch(() => {
                localStorage.removeItem("token");
                navigate("/login");
            });
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    return (
        <div className="dashboard">
            <nav>
                <h2>AuthSystem</h2>
                <button onClick={handleLogout}>Logout</button>
            </nav>

            <div className="dashboard-content">
                <h1>Welcome, {user?.name || "User"}!</h1>
                <p>You are successfully logged in.</p>

                <div className="profile-card">
                    <h2>Account Details</h2>
                    <p><strong>Name:</strong> {user?.name || "Loading..."}</p>
                    <p><strong>Email:</strong> {user?.email || "Loading..."}</p>
                </div>

                <div className="settings">
                    <h3>Account Settings</h3>
                    <button onClick={() => navigate("/change-password")}>
                        Change Password
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;