import React, { useEffect, useRef, useState } from "react";

function randomBetween(a: number, b: number) {
  return a + Math.random() * (b - a);
}

export default function Firefly() {
  const [pos, setPos] = useState({
    left: randomBetween(0, 100),
    top: randomBetween(0, 100),
  });
  const [size] = useState(randomBetween(8, 16));
  const [duration] = useState(randomBetween(3, 8));
  const [color] = useState(Math.random() > 0.5 ? "bg-yellow-200" : "bg-yellow-100");
  const requestRef = useRef<number>();

  useEffect(() => {
    let start: number | null = null;
    let x = pos.left;
    let y = pos.top;
    let dx = randomBetween(-0.1, 0.1);
    let dy = randomBetween(-0.1, 0.1);

    function animateFirefly(ts: number) {
      if (!start) start = ts;
      const elapsed = (ts - start) / 1000;
      // Change direction randomly
      if (Math.random() < 0.01) dx = randomBetween(-0.1, 0.1);
      if (Math.random() < 0.01) dy = randomBetween(-0.1, 0.1);
      x += dx;
      y += dy;
      // Keep in bounds
      x = Math.max(0, Math.min(100, x));
      y = Math.max(0, Math.min(100, y));
      setPos({ left: x, top: y });
      requestRef.current = requestAnimationFrame(animateFirefly);
    }
    requestRef.current = requestAnimationFrame(animateFirefly);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
    // eslint-disable-next-line
  }, []);

  return (
    <span
      className={`absolute rounded-full ${color} opacity-70 blur-[2px] pointer-events-none`}
      style={{
        width: size,
        height: size,
        left: `${pos.left}%`,
        top: `${pos.top}%`,
        transition: `box-shadow 0.2s`,
        boxShadow: `0 0 8px 2px #fff8b0, 0 0 32px 8px #fff8b0` // glow
      }}
    />
  );
}
