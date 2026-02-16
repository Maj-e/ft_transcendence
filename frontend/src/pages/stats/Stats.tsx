// frontend/src/pages/stats/Stats.tsx

import "./Stats.css";
import { getHealth } from "../../lib/api";
import { useState } from "react";
import Navbar from "../../components/Navbar/Navbar";

export default function Stats() {
    console.log("Rendering Stats page");

    const [services, setServices] = useState<{ name: string; status: string; timestamp: string }[]>([]);

    const checkServices = async () => {
        const serviceList = ["gateway", "health", "users", "auth", "chat", "game", "dashboard", "notification", "monitor"];
        const results: typeof services = [];
        for (const service of serviceList) {
            try {
                const result = await getHealth();
                const timestamp = typeof result.timestamp === "number"
                    ? new Date(result.timestamp).toISOString()
                    : result.timestamp;
                results.push({ name: service, status: result.status, timestamp });
            } catch (error) {
                results.push({ name: service, status: "error", timestamp: new Date().toISOString() });
            }
        }
        setServices(results);
    };

    return (
        <div className="stats-container">
            <Navbar />
            <h1>Microservices Status</h1>
            <button onClick={checkServices}>Check Services</button>
            <ul>
                {services.map((service) => (
                    <li key={service.name}>
                        <strong>{service.name}</strong>: {service.status} (Last checked: {service.timestamp})
                    </li>
                ))}
            </ul>
        </div>
    );
}