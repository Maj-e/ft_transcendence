
// import "./Landing.css";
import { useNavigate } from "react-router-dom";
import LoginButton from "../../components/LoginButton/LoginButton";
import { motion, useScroll, useTransform } from "framer-motion";
import LandingCircles from "./LandingCircles";


export default function Landing() {
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const filter = useTransform(scrollYProgress, [0, 1], ["blur(0px)", "blur(5px)"]);

  return (
    <>
      {/* Animated circles in fixed background */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-black">
        <LandingCircles />
      </div>
      {/* Main centered content, scrolls normally */}
      <motion.div
        className="min-h-screen flex flex-col items-center justify-center text-white font-mono overflow-x-hidden relative z-10"
        style={{ filter }}
      >
        <div className="max-w-4xl mx-auto px-4 text-center w-full">
          <h1 className="text-5xl mb-4 tracking-widest drop-shadow-[0_0_10px_white]">42RPG</h1>
          <p className="text-xl mb-12 opacity-80">ft_transcendence</p>
          <div className="relative z-10">
            <LoginButton />
            <button
              className="btn-enter"
              onClick={() => navigate("/auth/login-local")}
              style={{
                background: "transparent",
                border: "1px solid rgba(255,255,255,0.4)",
                fontSize: "14px",
                marginTop: "8px",
              }}
            >
              Login with Email/Password
            </button>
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
      {/* Credits block, scrolls normally */}
      <div className="relative z-20 bg-black text-white py-24 w-full text-center overflow-x-hidden min-h-screen flex flex-col justify-center">
        <div className="max-w-4xl mx-auto px-4">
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
