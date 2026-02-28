// frontend/src/pages/home/Home.tsx

import { useNavigate } from "react-router-dom";
import "./Home.css";
import HealthButton from "../../components/HealthButton/HealthButton";
import UserInfo from "../../components/UserInfo/UserInfo";
import Navbar from "../../components/Navbar/Navbar";
import { createMonitorEvent, getHealth } from "../../lib/api";
import FirefliesBackground from "../../FirefliesBackground";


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
			<Navbar />
			
			<h1>Welcome to the Home Page</h1>

			<div className="home-buttons">
				{/* Botón que usa nuestra función handleHealthClick al hacer clic */}
				<HealthButton 
					text="Check API Health" 
					variant="default" 
					onClick={handleHealthClick} 
				/>

				{/* Botón para ver la info del usuario */}
				<UserInfo />
			</div>

		</div>
	);
}
