import { useNavigate } from "react-router-dom";
import "./LoginButton.css";

export default function LoginButton() {
  const navigate = useNavigate();

  const handleLogin = () => {
    window.location.href = "/api/auth/login";
  };

  return (
    <button 
        className="btn-enter" 
        onClick={handleLogin}
    >
        Login with 42
    </button>
  );
}
