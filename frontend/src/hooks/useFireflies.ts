// frontend/src/hooks/useFireflies.ts
//
// Hook that manages a set of floating firefly particles.
// Each firefly drifts upward with slight horizontal sway,
// fades in from 0 → 0.7 opacity, fades out near the top,
// and respawns near the bottom when off-screen.

import { useEffect, useRef, useState } from "react";

export interface FireflyState {
  id: number;
  left: number;
  top: number;
  size: number;
  color: string;
  opacity: number;
}

function randomBetween(a: number, b: number) {
  return a + Math.random() * (b - a);
}

export function useFireflies(max: number) {
  const [fireflies, setFireflies] = useState<FireflyState[]>([]);
  const nextId = useRef(0);
  const animRefs = useRef<(number | null)[]>([]);

  // Progressive appearance — add one firefly at a time
  useEffect(() => {
    if (fireflies.length < max) {
      const timeout = setTimeout(
        () => {
          setFireflies((f) => [
            ...f,
            {
              id: nextId.current++,
              left: randomBetween(0, 100),
              top: randomBetween(0, 100),
              size: randomBetween(8, 16),
              color: Math.random() > 0.5 ? "bg-yellow-200" : "bg-yellow-100",
              opacity: 0,
            },
          ]);
        },
        700 + Math.random() * 1000,
      );
      return () => clearTimeout(timeout);
    }
  }, [fireflies.length, max]);

  // Smooth RAF animation — drift upward, fade out near top, respawn at bottom
  useEffect(() => {
    fireflies.forEach((firefly, i) => {
      if (animRefs.current[i]) return;
      let x = firefly.left;
      let y = firefly.top;
      let opacity = 0;
      let dx = randomBetween(-0.02, 0.02);
      let dy = randomBetween(-0.01, -0.003);

      function animate() {
        if (opacity < 0.7) opacity += 0.01;
        if (Math.random() < 0.01) dx = randomBetween(-0.02, 0.02);
        if (Math.random() < 0.01) dy = randomBetween(-0.01, -0.003);
        x += dx;
        y += dy;
        if (y < 20) opacity = Math.max(0, opacity - 0.02);
        if (y < -5) {
          setFireflies((f) => {
            const arr = f.filter((ff) => ff.id !== firefly.id);
            arr.push({
              id: nextId.current++,
              left: randomBetween(0, 100),
              top: randomBetween(80, 100),
              size: randomBetween(8, 16),
              color: Math.random() > 0.5 ? "bg-yellow-200" : "bg-yellow-100",
              opacity: 0,
            });
            return arr;
          });
          return;
        }
        x = Math.max(0, Math.min(100, x));
        setFireflies((f) => {
          const arr = [...f];
          if (arr[i]) arr[i] = { ...arr[i], left: x, top: y, opacity };
          return arr;
        });
        animRefs.current[i] = requestAnimationFrame(animate);
      }
      animRefs.current[i] = requestAnimationFrame(animate);
    });
    return () => {
      animRefs.current.forEach((id) => id && cancelAnimationFrame(id));
      animRefs.current = [];
    };
  }, [fireflies.length]);

  return fireflies;
}
