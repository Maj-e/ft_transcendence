// frontend/src/pages/home/Home.tsx

import { useNavigate } from "react-router-dom";
import "./Home.css";
import HealthButton from "../../components/HealthButton/HealthButton";
import { createMonitorEvent, getHealth } from "../../lib/api";

export default function Home() {
  const navigate = useNavigate();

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
      <div className="home-hero">
        <h1 className="home-title">⚔ 42 RPG</h1>
        <p className="home-subtitle">ft_transcendence</p>
      </div>

      <div className="home-actions">
        <button className="home-btn home-btn--play" onClick={() => navigate("/game")}>
          🎮 Play Game
        </button>
        <button className="home-btn home-btn--stats" onClick={() => navigate("/stats")}>
          📊 Stats
        </button>
        <button className="home-btn home-btn--monitor" onClick={() => navigate("/monitor")}>
          🖥 Monitor
        </button>
      </div>

      <div className="home-health">
        <HealthButton
          text="Check API Health"
          variant="default"
          onClick={handleHealthClick}
        />
      </div>

      <button className="home-logout" onClick={() => navigate("/")}>
        ← Back to Landing
      </button>
    </div>
  );
}
