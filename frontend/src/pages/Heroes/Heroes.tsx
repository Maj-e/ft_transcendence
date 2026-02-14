import "./Heroes.css";
import Navbar from "../../components/Navbar/Navbar";
import HeroModule from "./HeroModule";
import StatisticsModule from "./StatisticsModule";
import AbilitiesModule from "./AbilitiesModule";
import InventoryModule from "./InventoryModule";
import { useState } from "react";

export default function Heroes() {
  const [selectedClass, setSelectedClass] = useState<string | undefined>(undefined);
  return (
    <div className="heroes-container">
      <Navbar />
      <main className="heroes-main">
        <div className="heroes-layout">
          <div className="heroes-left">
            <HeroModule onSelect={(ct) => setSelectedClass(ct)} />
          </div>
          <div className="heroes-right">
            <h1>Heroes</h1>
            <p className="lead">Browse the playable heroes. Use the arrows to preview each character used in the game.</p>
            <section className="heroes-details">
              <AbilitiesModule classType={selectedClass} />
              <StatisticsModule classType={selectedClass} />
              <InventoryModule classType={selectedClass} />
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
