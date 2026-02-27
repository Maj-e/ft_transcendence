import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

import "./tailwind.css";
import "./general.css";

console.log("main.tsx loading...");

// Find the element with id "root" in the HTML
const container = document.getElementById("root");

console.log("Root container:", container);

if (container)
{
	console.log("Creating React root and rendering App");
	// Create the React root and render the App component inside it
	createRoot(container).render(
		<StrictMode>
			<App />
		</StrictMode>,
	);
}
else
{
	console.error("Root container not found!");
}
