import "./Landing.css";
import LoginButton from "../../components/LoginButton/LoginButton";

export default function Landing() {
  console.log("Rendering Landing page");

  return (
    <div className="landing-container">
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
