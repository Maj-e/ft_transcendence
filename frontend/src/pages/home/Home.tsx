// frontend/src/pages/home/Home.tsx

import { useNavigate } from "react-router-dom";
import HealthButton from "../../components/HealthButton/HealthButton";
import UserInfo from "../../components/UserInfo/UserInfo";
import Navbar from "../../components/Navbar/Navbar";
import { getHealth } from "../../lib/api";
import FirefliesBackground from "../../FirefliesBackground";


export default function Home()
{
	const handleHealthClick = async () =>
	{
		const result = await getHealth();

		const timestamp = typeof result.timestamp === "number"
			? new Date(result.timestamp).toISOString()
			: result.timestamp;

		// (monitor supprimé) 

		// Show a message with status and timestamp
		alert(`Status: ${result.status}\nTimestamp: ${timestamp}`);
	};

	/*Render the Home component*/
	return (
		<div
			className="min-h-screen w-full flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,_#1a1a2e_0%,_#0f0f1a_60%,_#050510_100%)] text-[#e8d5b0] font-sans gap-8 p-6 pt-16"
		>
			<Navbar />
			<h1 className="mb-8 text-2xl font-bold text-center">Welcome to the Home Page</h1>
			<div className="mt-4 flex gap-4 flex-wrap justify-center">
				<HealthButton
					text="Check API Health"
					variant="default"
					onClick={handleHealthClick}
				/>
				<UserInfo />
			</div>
		</div>
	);
}
