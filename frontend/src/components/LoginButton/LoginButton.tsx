import "./LoginButton.css";

export default function LoginButton() {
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
