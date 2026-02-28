import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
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
import MusicController from "./components/MusicController";
import MuteButton from "./components/MuteButton";
import SfxMuteButton from "./components/SfxMuteButton";
import FirefliesBackground from "./FirefliesBackground";

function FirefliesWrapper() {
	const location = useLocation();
	const showFireflies = location.pathname !== "/";
	return showFireflies ? <FirefliesBackground /> : null;
}

function App() {
	return (
		<Router>
			<MusicController />
			<MuteButton />
			<SfxMuteButton />
			<FirefliesWrapper />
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

export default App;
