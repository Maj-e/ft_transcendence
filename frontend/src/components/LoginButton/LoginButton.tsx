import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./LoginButton.css";

export default function LoginButton() {
  const navigate = useNavigate();
  const [showOptions, setShowOptions] = useState(false);

  const handleLogin = () => {
    window.location.href = "/api/auth/login";
  };

  const handleLoginClick = () => {
    setShowOptions(true);
  };

  const handleEmailLogin = () => {
    navigate("/auth/login-local");
  };

    return (
      <div>
        <button 
          className="btn-enter" 
          onClick={handleLoginClick}
        >
          Login
        </button>
        {showOptions && (
          <div>
            <button 
              className="btn-enter" 
              onClick={handleLogin}
              style={{ width: "100%", marginTop: "8px" }}
            >
              Login with 42
            </button>
            <button
              className="btn-enter"
              onClick={handleEmailLogin}
              style={{
                background: "transparent",
                border: "1px solid rgba(255,255,255,0.4)",
                fontSize: "14px",
                marginTop: "8px",
                width: "100%"
              }}
            >
              Login with Email/Password
            </button>
          </div>
        )}
      </div>
    );
}
