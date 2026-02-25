import { useNavigate, useLocation } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: "/home", label: "Home", icon: "Home" },
    { path: "/game", label: "Game", icon: "Game" },
    { path: "/heroes", label: "Heroes", icon: "Heroes" },
    { path: "/profile", label: "Profile", icon: "Profile" },
    { path: "/stats", label: "Stats", icon: "Stats" },
    { path: "/monitor", label: "Monitor", icon: "Monitor" },
  ];

  return (
    <nav className="navbar">
      {navItems.map((item) => (
        <button
          key={item.path}
          onClick={() => navigate(item.path)}
          className={`nav-circle ${location.pathname === item.path ? "active" : ""}`}
          title={item.label}
        >
          <span className="nav-label">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
