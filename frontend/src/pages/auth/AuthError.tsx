import { useSearchParams, Link } from "react-router-dom";

export default function AuthError() {
  const [searchParams] = useSearchParams();
  const error = searchParams.get("error") ?? "unknown_error";

  const errorMessages: Record<string, string> = {
    authentication_failed: "La autenticación falló. Por favor, intenta de nuevo.",
    no_token: "No se recibió el token de acceso.",
    unknown_error: "Ocurrió un error desconocido.",
  };

  return (
    <div className="auth-error">
      <h1>Error de Autenticación</h1>
      <p>{errorMessages[error]}</p>
      <Link to="/">Volver al inicio</Link>
    </div>
  );
}