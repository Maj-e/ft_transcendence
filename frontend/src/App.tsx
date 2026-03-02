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
import SelectBaseClass from "./pages/Heroes/SelectBaseClass";
import Profile from "./pages/Profile/Profile";
import ChatWidget from "./components/Chat/ChatWidget";
import { getCurrentUser } from "./lib/auth";
import MusicController from "./components/MusicController";
import MuteButton from "./components/MuteButton";
import SfxMuteButton from "./components/SfxMuteButton";
import FirefliesBackground from "./FirefliesBackground";

function FirefliesWrapper() {
	const location = useLocation();
	const showFireflies = location.pathname !== "/";
	return showFireflies ? <FirefliesBackground /> : null;
}

// Pages where chat should NOT appear
const NO_CHAT_ROUTES = ["/", "/auth/success", "/auth/error", "/auth/set-password", "/auth/login-local"];

function GlobalChat() {
	const location = useLocation();
	const [userId, setUserId] = useState<string | null>(null);

	useEffect(() => {
		getCurrentUser().then((u) => setUserId(u?.id ?? null));
	}, [location.pathname]);

	if (!userId || NO_CHAT_ROUTES.includes(location.pathname)) return null;

	return <ChatWidget currentUserId={userId} />;
}

function App() {
	return (
		<Router>
			<MusicController />
			<MuteButton />
			<SfxMuteButton />
			<FirefliesWrapper />
			<GlobalChat />
			<Routes>
				<Route path="/" element={<Landing />} />
				<Route path="/home" element={<Home />} />
				<Route path="/heroes" element={<Heroes />} />
				<Route path="/heroes/:id" element={<HeroDetails />} />
				<Route path="/heroes/selectBaseClass" element={<SelectBaseClass />} />
				<Route path="/auth/success" element={<AuthSuccess />} />
				<Route path="/auth/error" element={<AuthError />} />
				<Route path="/profile" element={<Profile />} />
				<Route path="/profile/:userId" element={<Profile />} />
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

export default App;
