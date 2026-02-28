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

  // Progressive appearance
    useEffect(() => {
      // Fill up to max fireflies
      if (fireflies.length < max) {
        const timeout = setTimeout(() => {
          setFireflies(f => [
            ...f,
            {
              id: nextId.current++,
              left: randomBetween(0, 100), // spawn anywhere horizontally
              top: randomBetween(0, 100), // spawn anywhere vertically
              size: randomBetween(8, 16),
              color: Math.random() > 0.5 ? "bg-yellow-200" : "bg-yellow-100",
              opacity: 0,
            },
          ]);
        }, 700 + Math.random() * 1000);
        return () => clearTimeout(timeout);
      }
    }, [fireflies.length, max]);

    // Smooth and wide animation: fireflies rise from bottom to top, fading out as they go up
    useEffect(() => {
      fireflies.forEach((firefly, i) => {
        if (animRefs.current[i]) return;
        let x = firefly.left;
        let y = firefly.top;
        let opacity = 0;
        // Fireflies move mostly upward, with some horizontal drift (slower)
        let dx = randomBetween(-0.02, 0.02); // very slow horizontal
        let dy = randomBetween(-0.01, -0.003); // very slow upward
        let t = 0;
        function animate() {
          t += 1;
          // Fade in
          if (opacity < 0.7) opacity += 0.01;
          // Change direction occasionally
          if (Math.random() < 0.01) dx = randomBetween(-0.02, 0.02);
          if (Math.random() < 0.01) dy = randomBetween(-0.01, -0.003);
          x += dx;
          y += dy;
          // Fade out as firefly rises
          if (y < 20) opacity = Math.max(0, opacity - 0.02); // fade out near top
          // Respawn firefly if it goes above the top
          if (y < -5) {
            setFireflies(f => {
              const arr = f.filter(ff => ff.id !== firefly.id);
              // Immediately respawn a new firefly
              arr.push({
                id: nextId.current++,
                left: randomBetween(0, 100),
                top: randomBetween(80, 100), // respawn near bottom
                size: randomBetween(8, 16),
                color: Math.random() > 0.5 ? "bg-yellow-200" : "bg-yellow-100",
                opacity: 0,
              });
              return arr;
            });
            return;
          }
          // Keep in bounds horizontally
          x = Math.max(0, Math.min(100, x));
          setFireflies(f => {
            const arr = [...f];
            if (arr[i]) arr[i] = { ...arr[i], left: x, top: y, opacity };
            return arr;
          });
          animRefs.current[i] = requestAnimationFrame(animate);
        }
        animRefs.current[i] = requestAnimationFrame(animate);
      });
      return () => {
        animRefs.current.forEach(id => id && cancelAnimationFrame(id));
        animRefs.current = [];
      };
      // eslint-disable-next-line
    }, [fireflies.length]);

    return fireflies;
}
