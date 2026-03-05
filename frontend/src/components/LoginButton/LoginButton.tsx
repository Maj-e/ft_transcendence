import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginButton() {
  const navigate = useNavigate();
  const [showOptions, setShowOptions] = useState(false);

  const handleLogin = () => {
    window.location.href = "/api/auth/login";
  };

  const handleLoginClick = () => {
    setShowOptions((prev) => !prev);
  };

  const handleEmailLogin = () => {
    navigate("/auth/login-local");
  };

  return (
    <div className="flex flex-col items-center">
      <div className={`flex flex-col border-2 border-white bg-black w-fit`}>
        <button
          className={`px-6 py-3 text-xl text-white cursor-pointer transition-all uppercase font-mono hover:bg-white hover:text-black hover:shadow-lg`}
          onClick={handleLoginClick}
          style={{ borderBottom: showOptions ? '1px solid white' : undefined }}
        >
          Login
        </button>
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out flex flex-col ${showOptions ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}
        >
          <button
            className="px-6 py-3 text-lg text-white cursor-pointer transition-all uppercase font-mono hover:bg-white hover:text-black hover:shadow-lg border-t border-white"
            onClick={handleLogin}
            style={{ borderBottom: '1px solid white' }}
          >
            with 42
          </button>
          <button
            className="px-6 py-3 text-base text-white uppercase cursor-pointer transition-all font-mono hover:bg-white hover:text-black"
            onClick={handleEmailLogin}
          >
            with Email
          </button>
        </div>
      </div>
    </div>
  );
}
