import { useNavigate, useLocation } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: "/home", label: "Home" },
    { path: "/game", label: "Game" },
    { path: "/stats", label: "Stats" },
    { path: "/monitor", label: "Monitor" },
  ];

  return (
    <nav className="navbar">
      {navItems.map((item) => (
        <button
          key={item.path}
          onClick={() => navigate(item.path)}
          className={`nav-btn ${location.pathname === item.path ? "active" : ""}`}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
