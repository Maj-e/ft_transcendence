import { useNavigate, useLocation } from "react-router-dom";
import { logout } from "../../lib/auth";
// ...existing code...

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: "/home", label: "Home", icon: "Home" },
    { path: "/game", label: "Game", icon: "Game" },
    { path: "/heroes", label: "Heroes", icon: "Heroes" },
    { path: "/profile", label: "Profile", icon: "Profile" },
    // { path: "/stats", label: "Stats", icon: "Stats" },
    { path: "/monitor", label: "Monitor", icon: "Monitor" },
  ];

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="fixed top-3 left-1/2 -translate-x-1/2 flex gap-3 px-4 py-2 bg-white/5 backdrop-blur-md rounded-full shadow-[0_6px_20px_rgba(0,0,0,0.55)] border border-white/10 z-50">
      {navItems.map((item) => (
        <button
          key={item.path}
          onClick={() => navigate(item.path)}
          title={item.label}
          className={`min-w-[48px] h-10 px-2 rounded-full bg-white/5 inline-flex items-center justify-center cursor-pointer transition-all whitespace-nowrap box-border font-bold text-sm
            ${location.pathname === item.path ? "bg-white shadow-[0_6px_14px_rgba(0,0,0,0.6)] -translate-y-1 text-white" : "text-white hover:bg-white hover:text-black hover:-translate-y-1 hover:shadow-md"}
          `}
        >
          <span>{item.label}</span>
        </button>
      ))}

      <div className="w-px h-6 self-center bg-white/20 mx-1" />

      <button
        onClick={handleLogout}
        title="Logout"
        className="min-w-[48px] h-10 px-2 rounded-full bg-white/5 inline-flex items-center justify-center cursor-pointer transition-all whitespace-nowrap box-border font-bold text-sm text-white hover:bg-red-600 hover:text-white hover:-translate-y-1 hover:shadow-md"
      >
        <span>Logout</span>
      </button>
    </nav>
  );
}
