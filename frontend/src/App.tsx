import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/home/Home";
import Stats from "./pages/stats/Stats";

export default function App()
{
	return (
		<Router>
			<Routes>
				<Route path="/" element={<Home />} />
				<Route path="/stats" element={<Stats />} />
				<Route path="/monitor" element={<Stats />} />
			</Routes>
		</Router>
	);
}
