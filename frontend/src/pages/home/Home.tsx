// frontend/src/pages/home/Home.tsx

import { useNavigate } from "react-router-dom";
import "./Home.css";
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
	<div className="flex flex-col justify-center items-center min-h-screen w-full bg-gradient-radial from-[#10101a] via-[#0a0a16] to-[#050510] text-[#e8d5b0] font-sans gap-8 p-6 pt-16">
      <Navbar />
      <h1 className="mb-8 text-3xl font-bold text-center">Welcome to the Home Page</h1>
      <div className="flex gap-4 flex-wrap justify-center">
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
