import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

function PasswordInput({ value, onChange, placeholder }) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="password-field">
            <input
                type={showPassword ? "text" : "password"}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required
            />

            <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
            >
                
                {showPassword ? <Eye size={19} /> : <EyeOff size={19} />}
            </button>
        </div>
    );
}

export default PasswordInput;