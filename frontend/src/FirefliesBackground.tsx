import React from "react";
import { useFireflies } from "./useFireflies";

export default function FirefliesBackground() {
  const fireflies = useFireflies(15);
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,_#1a1a2e_0%,_#0f0f1a_60%,_#050510_100%)] pointer-events-none fixed inset-0 z-0">
      {fireflies.map(f => (
        <span
          key={f.id}
          className={`absolute rounded-full ${f.color} blur-[2px] pointer-events-none`}
          style={{
            width: f.size,
            height: f.size,
            left: `${f.left}%`,
            top: `${f.top}%`,
            opacity: f.opacity,
            transition: "opacity 0.5s, box-shadow 0.2s",
            boxShadow: `0 0 8px 2px #fff8b0, 0 0 32px 8px #fff8b0`,
          }}
        />
      ))}
    </div>
  );
}
