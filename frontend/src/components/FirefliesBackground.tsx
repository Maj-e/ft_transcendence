// frontend/src/components/FirefliesBackground.tsx
//
// Overlay of floating firefly particles.
// Uses `fixed inset-0` so it stays in place while the page scrolls.
// pointer-events-none + z-0 ensures it never blocks interaction.

import { useFireflies } from "../hooks/useFireflies";

export default function FirefliesBackground() {
  const fireflies = useFireflies(15);

  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      {fireflies.map((f) => (
        <span
          key={f.id}
          className={`absolute rounded-full ${f.color} pointer-events-none blur-[2px]`}
          style={{
            width: f.size,
            height: f.size,
            left: `${f.left}%`,
            top: `${f.top}%`,
            opacity: f.opacity,
            transition: "opacity 0.5s, box-shadow 0.2s",
            boxShadow: "0 0 8px 2px #fff8b0, 0 0 32px 8px #fff8b0",
          }}
        />
      ))}
    </div>
  );
}
