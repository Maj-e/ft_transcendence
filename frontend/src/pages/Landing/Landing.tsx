import "./Landing.css";
import LoginButton from "../../components/LoginButton/LoginButton";

export default function Landing() {
  console.log("Rendering Landing page");

  return (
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
    </div>
  );
}
