import { useState } from "react";
import { useNavigate } from "react-router-dom";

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
        className="px-6 py-3 text-xl bg-black border-2 border-white text-white cursor-pointer transition-all uppercase font-mono hover:bg-white hover:text-black hover:shadow-lg"
        onClick={handleLoginClick}
      >
        Login
      </button>
      {showOptions && (
        <div className="mt-2 flex flex-col gap-2">
          <button
            className="px-6 py-3 text-lg bg-black border-2 border-white text-white cursor-pointer transition-all uppercase font-mono hover:bg-white hover:text-black hover:shadow-lg"
            onClick={handleLogin}
          >
            Login with 42
          </button>
          <button
            className="px-6 py-3 text-base bg-transparent border border-white/40 text-white cursor-pointer transition-all font-mono hover:bg-white hover:text-black"
            onClick={handleEmailLogin}
          >
            Login with Email
          </button>
        </div>
      )}
    </div>
  );
}
