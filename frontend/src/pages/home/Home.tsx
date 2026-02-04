// frontend/src/pages/home/Home.tsx

import "./Home.css";
import HealthButton from "../../components/HealthButton/HealthButton";
import { createMonitorEvent, getHealth } from "../../lib/api";

export default function Home() {
  console.log("Rendering Home page");

  const handleHealthClick = async () => {
    const result = await getHealth();
    const timestamp = typeof result.timestamp === "number"
      ? new Date(result.timestamp).toISOString()
      : result.timestamp;
    await createMonitorEvent({
      type: "info",
      source: "frontend",
      message: "Health check solicitado desde Home",
      payload: { status: result.status, timestamp },
    });
    alert(`Status: ${result.status}\nTimestamp: ${timestamp}`);
  };

  return (
    <div className="home-container">
      <h1>Welcome to the Home Page</h1>
      <HealthButton 
        text="Check API Health" 
        variant="default" 
        onClick={handleHealthClick} 
      />
    </div>
  );
}
