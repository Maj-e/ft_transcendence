import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// Find the element with id "root" in the HTML
const container = document.getElementById("root");

if (container)
{
	// Create the React root and render the App component inside it
	createRoot(container).render(
		<StrictMode>
			<App />
		</StrictMode>,
	);
}
