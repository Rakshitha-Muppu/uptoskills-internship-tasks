import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import "./ChangePassword.css";
import PasswordInput from "../components/PasswordInput";

function ChangePassword() {
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [message, setMessage] = useState("");

    const navigate = useNavigate();

    const handleChangePassword = async (e) => {
        e.preventDefault();

        try {
            const response = await API.put("/change-password", {
                oldPassword,
                newPassword
            });

            setMessage(response.data.message);
            setOldPassword("");
            setNewPassword("");
        } catch (error) {
            setMessage(error.response?.data?.message || "Password change failed");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    return (
        <div className="change-password-page">
            <h2>Change Password</h2>

            <form onSubmit={handleChangePassword}>
                <PasswordInput
                    placeholder="Old Password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                />

                <PasswordInput
                    placeholder="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                />

                <button type="submit">Change Password</button>
            </form>

            <p>{message}</p>
            <p><Link to="/dashboard">Back to Dashboard</Link></p>

            <button onClick={handleLogout}>Logout</button>
        </div>
    );
}

export default ChangePassword;