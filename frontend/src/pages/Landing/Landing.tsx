
import "./Landing.css";
import { useNavigate } from "react-router-dom";
import LoginButton from "../../components/LoginButton/LoginButton";
import { motion, useScroll, useTransform } from "framer-motion";


export default function Landing() {
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const filter = useTransform(scrollYProgress, [0, 1], ["blur(0px)", "blur(5px)"]);

  return (
    <>
      <motion.div className="landing-container" style={{ filter }}>
        {/* Animated circles background */}
        <div className="circles-container">
          {/* Center dot */}
          <div className="center-dot"></div>
          {/* Circle 1 - Outermost */}
          <div className="circle circle-1">
            <div className="orbit-dot"></div>
          </div>
          {/* Circle 2 - with 2 dots at random positions */}
          <div className="circle circle-2">
            <div className="orbit-dot"></div>
            <div className="orbit-dot dot-opposite"></div>
          </div>
          {/* Circle 3 */}
          <div className="circle circle-3">
            <div className="orbit-dot"></div>
          </div>
          {/* Circle 4 - with 3 dots at random positions */}
          <div className="circle circle-4">
            <div className="orbit-dot"></div>
            <div className="orbit-dot dot-120"></div>
            <div className="orbit-dot dot-240"></div>
          </div>
          {/* Circle 5 */}
          <div className="circle circle-5">
            <div className="orbit-dot"></div>
          </div>
          {/* Circle 6 - Innermost */}
          <div className="circle circle-6">
            <div className="orbit-dot"></div>
          </div>
        </div>

        <div className="landing-content">
          <h1>42RPG</h1>
          <p className="subtitle">ft_transcendence</p>
          <div className="action-buttons">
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

      <div className="landing-more">
        <div className="landing-more-inner">
          <h2 className="credit-title">Project by</h2>

          <div className="students-grid" role="list">
            <div className="student" role="listitem">Jmondon</div>
            <div className="student" role="listitem">Chanin</div>
            <div className="student" role="listitem">Mjeannin</div>
            <div className="student" role="listitem">Hgamiz-G</div>
          </div>

          <p className="summary">
            42RPG is a small multiplayer game built to fulfill the Transcendence project
            objectives. It showcases core gameplay mechanics, matchmaking, and real-time
            interactions implemented by the student team.
          </p>
          <p className="small-note">If you're not from 42 you can</p>
          <button
            className="btn-enter demo-button"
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
