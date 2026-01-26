<<<<<<< HEAD
import "./Home.css";
import HealthButton from "../../components/HealthButton/HealthButton";
import { getHealth } from "../../lib/api";
=======
// frontend/src/pages/home/Home.tsx

import "./Home.css";
import HealthButton from "../../components/HealthButton/HealthButton";
import { createMonitorEvent, getHealth } from "../../lib/api";
>>>>>>> feature/gateway-service

export default function Home()
{
	/*Función para manejar el clic del botón*/
	const handleHealthClick = async () =>
	{
		// Llamamos a la función getHealth para consultar el estado de la API
		const result = await getHealth();

		// Normalizamos el timestamp: si es un número lo convertimos a string ISO
		const timestamp = typeof result.timestamp === "number"
			? new Date(result.timestamp).toISOString()
			: result.timestamp;

<<<<<<< HEAD
=======
		// Enviamos un evento al monitor para registrar la acción
		await createMonitorEvent({
			type: "info",
			source: "frontend",
			message: "Health check solicitado desde Home",
			payload: { status: result.status, timestamp },
		});

>>>>>>> feature/gateway-service
		// Mostramos un mensaje con el estado y la fecha/hora
		alert(`Status: ${result.status}\nTimestamp: ${timestamp}`);
	};

	/*Renderizamos el componente Home*/
	  return (
		<div className="home-container">
			
			<h1>Welcome to the Home Page</h1>

			{/* Botón que usa nuestra función handleHealthClick al hacer clic */}
			<HealthButton 
				text="Check API Health" 
				variant="default" 
				onClick={handleHealthClick} 
			/>

		</div>
	);
}
