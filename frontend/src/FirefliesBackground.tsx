import React from "react";
import Firefly from "./Firefly";

const FIREFLIES = 20;

export default function FirefliesBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      {Array.from({ length: FIREFLIES }).map((_, i) => (
        <Firefly key={i} />
      ))}
    </div>
  );
}
