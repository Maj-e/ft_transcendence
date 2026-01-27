import "./LoginButton.css";

export default function LoginButton() {
  const handleLogin = () => {
    window.location.href = "http://localhost:8080/home";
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
