// frontend/src/App.tsx

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing/Landing";
import Home from "./pages/home/Home";
import Landing from "./pages/Landing/Landing";
import AuthSuccess from "./pages/auth/AuthSuccess";
import AuthError from "./pages/auth/AuthError";
import Monitor from "./pages/monitor/Monitor";
import Stats from "./pages/stats/Stats";
import Web from "./pages/web/Web";
import Game from "./pages/Game/Game";

export default function App() {
	console.log("Rendering App component");

	return (
		<Router>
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
