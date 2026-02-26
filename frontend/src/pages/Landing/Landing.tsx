
// import "./Landing.css";
import { useNavigate } from "react-router-dom";
import LoginButton from "../../components/LoginButton/LoginButton";
import { motion, useScroll, useTransform } from "framer-motion";


export default function Landing() {
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const filter = useTransform(scrollYProgress, [0, 1], ["blur(0px)", "blur(5px)"]);

  return (
    <>
      <motion.div
        className="min-h-screen flex flex-col justify-center items-center bg-black text-white font-mono overflow-x-hidden relative"
        style={{ filter }}
      >
        {/* Animated circles background */}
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

        <div className="relative z-10 text-center">
          <h1 className="text-5xl mb-4 tracking-widest drop-shadow-[0_0_10px_white]">42RPG</h1>
          <p className="text-xl mb-12 opacity-80">ft_transcendence</p>
          <div className="relative z-10">
            <LoginButton />
          </div>
        </div>

        {/* Dev mode button */}
        <button
          onClick={() => navigate("/home")}
          style={{
            position: "fixed",
            bottom: "15px",
            right: "15px",
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.3)",
            color: "rgba(255,255,255,0.5)",
            padding: "5px 10px",
            fontSize: "12px",
            cursor: "pointer",
            borderRadius: "4px",
          }}
        >
          dev mode
        </button>
      </motion.div>

      <div className="bg-black text-white py-24 px-6 text-center border-t border-white/5 relative z-20">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-lg mb-2 opacity-95 text-center">Project by</h2>
          <div className="grid grid-cols-2 gap-x-40 gap-y-14 mt-8 justify-items-center items-center max-w-4xl mx-auto px-12 md:grid-cols-2 sm:grid-cols-1 sm:gap-x-8 sm:gap-y-8">
            <div className="font-bold font-mono text-5xl tracking-wider uppercase leading-tight py-4 px-6 whitespace-nowrap">Jmondon</div>
            <div className="font-bold font-mono text-5xl tracking-wider uppercase leading-tight py-4 px-6 whitespace-nowrap">Chanin</div>
            <div className="font-bold font-mono text-5xl tracking-wider uppercase leading-tight py-4 px-6 whitespace-nowrap">Mjeannin</div>
            <div className="font-bold font-mono text-5xl tracking-wider uppercase leading-tight py-4 px-6 whitespace-nowrap">Hgamiz-G</div>
          </div>
          <p className="max-w-2xl mx-auto mt-8 text-lg leading-relaxed opacity-95 text-gray-300">
            42RPG is a small multiplayer game built to fulfill the Transcendence project objectives. It showcases core gameplay mechanics, matchmaking, and real-time interactions implemented by the student team.
          </p>
          <p className="mt-4 text-base opacity-80">If you're not from 42 you can</p>
          <button
            className="mt-4 inline-block cursor-pointer px-8 py-3 bg-yellow-500 hover:bg-yellow-600 text-black font-bold rounded transition text-lg"
            onClick={() => navigate("/game")}
            aria-label="Try the demo"
          >
            Try the demo
          </button>
        </div>
      </div>
    </>
  );
}
