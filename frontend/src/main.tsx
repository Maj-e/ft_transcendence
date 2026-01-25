import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// Buscamos en el HTML el elemento con id "root"
const container = document.getElementById("root");

if (container)
{
	// Creamos la raíz de React y renderizamos el componente App dentro de ella
	createRoot(container).render(
		<StrictMode>
			<App />
		</StrictMode>,
	);
}
