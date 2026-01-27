// frontend/src/App.tsx

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/home/Home";
import Monitor from "./pages/monitor/Monitor";
import Stats from "./pages/stats/Stats";
import Landing from "./pages/Landing/Landing";
import Game from "./pages/Game/Game";

export default function App()
{
	return (
		<Router>
			<Routes>
				<Route path="/" element={<Landing />} />
				<Route path="/home" element={<Home />} />
				<Route path="/stats" element={<Stats />} />
				<Route path="/monitor" element={<Monitor />} />
				<Route path="/game" element={<Game />} />
			</Routes>
		</Router>
	);
}
