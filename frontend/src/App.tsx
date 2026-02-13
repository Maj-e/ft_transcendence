// frontend/src/App.tsx

import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import Landing from "./pages/Landing/Landing";
import Home from "./pages/home/Home";
import AuthSuccess from "./pages/auth/AuthSuccess";
import AuthError from "./pages/auth/AuthError";
import Monitor from "./pages/monitor/Monitor";
import Stats from "./pages/stats/Stats";
import Web from "./pages/web/Web";
import Game from "./pages/Game/Game";
import { audioManager } from "./lib/audioManager";
import backgroundMusic from "./assets/audio/background.mp3";
import gameMusic from "./assets/audio/game.mp3";

// Composant pour gérer la musique selon la route
function MusicController() {
	const location = useLocation();

	useEffect(() => {
		// Choisir la musique selon la page
		if (location.pathname === "/game") {
			audioManager.play(gameMusic);
		} else {
			audioManager.play(backgroundMusic);
		}
	}, [location.pathname]);

	return null;
}

// Bouton mute global
function MuteButton() {
	const [isMuted, setIsMuted] = useState(audioManager.getMuted());

	const toggleMute = () => {
		const newMuted = audioManager.toggleMute();
		setIsMuted(newMuted);
	};

	return (
		<button
			onClick={toggleMute}
			style={{
				position: "fixed",
				bottom: "15px",
				left: "15px",
				zIndex: 9999,
				background: "transparent",
				border: "none",
				cursor: "pointer",
				color: "white",
				fontSize: "16px",
				opacity: 0.6,
				padding: "5px",
				transition: "opacity 0.2s",
			}}
			onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
			onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.6")}
			title={isMuted ? "Activer le son" : "Couper le son"}
		>
			{isMuted ? "🔇" : "🔊"}
		</button>
	);
}

export default function App() {
	console.log("Rendering App component");

	return (
		<Router>
			<MusicController />
			<MuteButton />

			<Routes>
				<Route path="/" element={<Landing />} />
				<Route path="/home" element={<Home />} />
				<Route path="/auth/success" element={<AuthSuccess />} />
        		<Route path="/auth/error" element={<AuthError />} />
				<Route path="/stats" element={<Stats />} />
				<Route path="/monitor" element={<Monitor />} />
				<Route path="/web" element={<Web />} />
				<Route path="/game" element={<Game />} />
			</Routes>
		</Router>
	);
}
