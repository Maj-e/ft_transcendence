// frontend/src/App.tsx

import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import Landing from "./pages/Landing/Landing";
import Home from "./pages/home/Home";
import AuthSuccess from "./pages/auth/AuthSuccess";
import AuthError from "./pages/auth/AuthError";
import SetPassword from "./pages/auth/SetPassword";
import LoginLocal from "./pages/auth/LoginLocal";
import Monitor from "./pages/monitor/Monitor";
import Stats from "./pages/stats/Stats";
import Web from "./pages/web/Web";
import Game from "./pages/Game/Game";
import Heroes from "./pages/Heroes/Heroes";
import HeroDetails from "./pages/Heroes/HeroDetails";
import { audioManager } from "./lib/audioManager";
import { getMasterVolume, setMasterVolume, getSfxMuted, toggleSfxMute } from "./pages/Game/useSound";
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

// Bouton mute global avec slider de volume au hover
function MuteButton() {
	const [isMuted, setIsMuted] = useState(audioManager.getMuted());
	const [volume, setVolume] = useState(audioManager.getVolume());
	const [showSlider, setShowSlider] = useState(false);

	const toggleMute = () => {
		const newMuted = audioManager.toggleMute();
		setIsMuted(newMuted);
	};

	const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const newVolume = parseFloat(e.target.value);
		setVolume(newVolume);
		audioManager.setVolume(newVolume);
		if (newVolume > 0 && isMuted) {
			audioManager.toggleMute();
			setIsMuted(false);
		}
	};

	// Icône minimaliste en SVG
	const VolumeIcon = () => {
		if (isMuted || volume === 0) {
			return (
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
					<path d="M11 5L6 9H2v6h4l5 4V5z"/>
					<line x1="23" y1="9" x2="17" y2="15"/>
					<line x1="17" y1="9" x2="23" y2="15"/>
				</svg>
			);
		}
		return (
			<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
				<path d="M11 5L6 9H2v6h4l5 4V5z"/>
				{volume >= 0.5 && <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>}
				<path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
			</svg>
		);
	};

	return (
		<div
			style={{
				position: "fixed",
				bottom: "15px",
				left: "15px",
				zIndex: 9999,
				display: "flex",
				alignItems: "center",
				gap: "8px",
			}}
			onMouseEnter={() => setShowSlider(true)}
			onMouseLeave={() => setShowSlider(false)}
		>
			<button
				onClick={toggleMute}
				style={{
					background: "transparent",
					border: "none",
					cursor: "pointer",
					opacity: showSlider ? 1 : 0.5,
					padding: "5px",
					transition: "opacity 0.2s",
					display: "flex",
					alignItems: "center",
				}}
				title={isMuted ? "Activer le son" : "Couper le son"}
			>
				<VolumeIcon />
			</button>
			
			{/* Volume slider */}
			<input
				type="range"
				min="0"
				max="1"
				step="0.05"
				value={volume}
				onChange={handleVolumeChange}
				style={{
					width: showSlider ? "60px" : "0px",
					opacity: showSlider ? 0.7 : 0,
					transition: "width 0.2s ease, opacity 0.2s ease",
					height: "2px",
					cursor: "pointer",
					accentColor: "white",
				}}
			/>
		</div>
	);
}

// Bouton SFX global avec slider de volume au hover
function SfxMuteButton() {
	const [isMuted, setIsMuted] = useState(getSfxMuted());
	const [volume, setVolume] = useState(getMasterVolume());
	const [showSlider, setShowSlider] = useState(false);

	const handleToggle = () => {
		const newMuted = toggleSfxMute();
		setIsMuted(newMuted);
	};

	const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const newVolume = parseFloat(e.target.value);
		setVolume(newVolume);
		setMasterVolume(newVolume);
		if (newVolume > 0 && isMuted) {
			toggleSfxMute();
			setIsMuted(false);
		}
	};

	// Icône épées croisées pour SFX
	const SfxIcon = () => {
		if (isMuted || volume === 0) {
			return (
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
					<path d="M4 20L10 14"/>
					<path d="M14 10L20 4"/>
					<path d="M18 2L22 6"/>
					<path d="M2 18L6 22"/>
					<line x1="1" y1="1" x2="23" y2="23" strokeOpacity="0.6"/>
				</svg>
			);
		}
		return (
			<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
				<path d="M4 20L10 14"/>
				<path d="M14 10L20 4"/>
				<path d="M18 2L22 6"/>
				<path d="M2 18L6 22"/>
				<circle cx="12" cy="12" r="2" fill="white" fillOpacity="0.4"/>
			</svg>
		);
	};

	return (
		<div
			style={{
				position: "fixed",
				bottom: "40px",
				left: "15px",
				zIndex: 9999,
				display: "flex",
				alignItems: "center",
				gap: "8px",
			}}
			onMouseEnter={() => setShowSlider(true)}
			onMouseLeave={() => setShowSlider(false)}
		>
			<button
				onClick={handleToggle}
				style={{
					background: "transparent",
					border: "none",
					cursor: "pointer",
					opacity: showSlider ? 1 : 0.5,
					padding: "5px",
					transition: "opacity 0.2s",
					display: "flex",
					alignItems: "center",
				}}
				title={isMuted ? "Activer les effets sonores" : "Couper les effets sonores"}
			>
				<SfxIcon />
			</button>

			{/* Volume slider */}
			<input
				type="range"
				min="0"
				max="1"
				step="0.05"
				value={volume}
				onChange={handleVolumeChange}
				style={{
					width: showSlider ? "60px" : "0px",
					opacity: showSlider ? 0.7 : 0,
					transition: "width 0.2s ease, opacity 0.2s ease",
					height: "2px",
					cursor: "pointer",
					accentColor: "white",
				}}
			/>
		</div>
	);
}

export default function App() {
	console.log("Rendering App component");

	return (
		<Router>
			<MusicController />
			<MuteButton />
			<SfxMuteButton />

			<Routes>
				<Route path="/" element={<Landing />} />
				<Route path="/home" element={<Home />} />
				<Route path="/heroes" element={<Heroes />} />
				<Route path="/heroes/:id" element={<HeroDetails />} />
				<Route path="/auth/success" element={<AuthSuccess />} />
        		<Route path="/auth/error" element={<AuthError />} />
				<Route path="/auth/set-password" element={<SetPassword />} />
				<Route path="/auth/login-local" element={<LoginLocal />} />
				<Route path="/stats" element={<Stats />} />
				<Route path="/monitor" element={<Monitor />} />
				<Route path="/web" element={<Web />} />
				<Route path="/game" element={<Game />} />
			</Routes>
		</Router>
	);
}
