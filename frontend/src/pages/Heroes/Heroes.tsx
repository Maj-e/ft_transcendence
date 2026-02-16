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
            <section className="heroes-details">
              <StatisticsModule classType={selectedClass} />
              <AbilitiesModule classType={selectedClass} />
              <InventoryModule classType={selectedClass} />
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
