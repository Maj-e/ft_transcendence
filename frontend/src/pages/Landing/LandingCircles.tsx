import React from "react";

/**
 * Animated background circles for the landing page.
 * Requires Tailwind custom animations (spin-cw, spin-ccw, etc.) in tailwind.config.js.
 */
export default function LandingCircles() {
  return (
    <div
      className="fixed top-0 left-0 w-screen h-screen flex items-center justify-center pointer-events-none z-[1]"
    >
      {/* Center dot */}
      <div
        className="absolute left-1/2 top-1/2 rounded-full bg-white shadow-lg z-10"
        style={{ width: 20, height: 20, transform: 'translate(-50%, -50%)' }}
      />
      {/* Circle 1 - Outermost */}
      <div
        className="absolute rounded-full border-2 border-white/15 animate-spin-cw"
        style={{ width: 600, height: 600, top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
      >
        <div className="absolute left-1/2" style={{ width: 18, height: 18, top: -9, transform: 'translateX(-50%)' }}>
          <div className="rounded-full bg-white shadow-md w-full h-full" />
        </div>
      </div>
      {/* Circle 2 - with 2 dots at random positions */}
      <div
        className="absolute rounded-full border-2 border-white/20 animate-spin-ccw"
        style={{ width: 500, height: 500, top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
      >
        <div className="absolute left-1/2" style={{ width: 18, height: 18, top: -9, transform: 'translateX(-50%)' }}>
          <div className="rounded-full bg-white shadow-md w-full h-full" />
        </div>
        <div className="absolute left-1/2" style={{ width: 18, height: 18, bottom: -9, transform: 'translateX(-50%)' }}>
          <div className="rounded-full bg-white shadow-md w-full h-full" />
        </div>
      </div>
      {/* Circle 3 */}
      <div
        className="absolute rounded-full border-2 border-white/25 animate-spin-cw"
        style={{ width: 400, height: 400, top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
      >
        <div className="absolute left-1/2" style={{ width: 18, height: 18, top: -9, transform: 'translateX(-50%)' }}>
          <div className="rounded-full bg-white shadow-md w-full h-full" />
        </div>
      </div>
      {/* Circle 4 - with 3 dots at random positions */}
      <div
        className="absolute rounded-full border-2 border-white/30 animate-spin-ccw"
        style={{ width: 300, height: 300, top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
      >
        <div className="absolute left-1/2" style={{ width: 18, height: 18, top: -9, transform: 'translateX(-50%)' }}>
          <div className="rounded-full bg-white shadow-md w-full h-full" />
        </div>
        <div className="absolute left-0 top-1/2" style={{ width: 18, height: 18, transform: 'translateY(-50%)' }}>
          <div className="rounded-full bg-white shadow-md w-full h-full" />
        </div>
        <div className="absolute right-0 top-1/2" style={{ width: 18, height: 18, transform: 'translateY(-50%)' }}>
          <div className="rounded-full bg-white shadow-md w-full h-full" />
        </div>
      </div>
      {/* Circle 5 */}
      <div
        className="absolute rounded-full border-2 border-white/35 animate-spin-cw-fast"
        style={{ width: 200, height: 200, top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
      >
        <div className="absolute left-1/2" style={{ width: 14, height: 14, top: -7, transform: 'translateX(-50%)' }}>
          <div className="rounded-full bg-white shadow-md w-full h-full" />
        </div>
      </div>
      {/* Circle 6 - Innermost */}
      <div
        className="absolute rounded-full border-2 border-white/40 animate-spin-ccw-fast"
        style={{ width: 120, height: 120, top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
      >
        <div className="absolute left-1/2" style={{ width: 12, height: 12, top: -6, transform: 'translateX(-50%)' }}>
          <div className="rounded-full bg-white shadow-md w-full h-full" />
        </div>
      </div>
    </div>
  );
}
