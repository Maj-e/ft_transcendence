import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function AuthSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get("token");
    
    if (token) {
      // Guardar token en localStorage
      localStorage.setItem("access_token", token);
      
      // Redirigir al home
      navigate("/home");
    } else {
      // Si no hay token, redirigir a error
      navigate("/auth/error?error=no_token");
    }
  }, [searchParams, navigate]);

  return (
    <div className="auth-loading">
      <p>Autenticando...</p>
    </div>
  );
}