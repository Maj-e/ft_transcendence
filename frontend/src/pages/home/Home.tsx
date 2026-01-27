// frontend/src/pages/home/Home.tsx

import "./Home.css";
import HealthButton from "../../components/HealthButton/HealthButton";
import { createMonitorEvent, getHealth } from "../../lib/api";

export default function Home()
{
	const handleHealthClick = async () =>
	{
		const result = await getHealth();

		const timestamp = typeof result.timestamp === "number"
			? new Date(result.timestamp).toISOString()
			: result.timestamp;

		// Send an event to the monitor to log the action
		await createMonitorEvent({
			type: "info",
			source: "frontend",
			message: "Health check solicitado desde Home",
			payload: { status: result.status, timestamp },
		});

		// Show a message with status and timestamp
		alert(`Status: ${result.status}\nTimestamp: ${timestamp}`);
	};

	/*Render the Home component*/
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
