// frontend/src/App.tsx

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/home/Home";
import Monitor from "./pages/monitor/Monitor";
import Stats from "./pages/stats/Stats";

export default function App()
{
	return (
		<Router>
			<Routes>
				<Route path="/" element={<Home />} />
				<Route path="/stats" element={<Stats />} />
				<Route path="/monitor" element={<Monitor />} />
			</Routes>
		</Router>
	);
}
