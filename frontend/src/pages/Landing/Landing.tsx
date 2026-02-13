import "./Landing.css";
import { useNavigate } from "react-router-dom";
import LoginButton from "../../components/LoginButton/LoginButton";


export default function Landing() {
  console.log("Rendering Landing page");
  const navigate = useNavigate();

  return (
    <>
      <div className="landing-container">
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
      </div>

      <div className="landing-more">
        <div className="landing-more-inner">
          <p>
            This project was created by four students from 42 for Transcendence.
          </p>
          <p className="students">Chanin, Jmondon, Mjeannin and Hgamiz-G</p>
          <p className="small-note">Scroll up to return to the landing view.</p>
        </div>
      </div>
    </>
  );
}
