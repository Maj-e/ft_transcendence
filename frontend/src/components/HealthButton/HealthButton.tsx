import "./HealthButton.css";

/*Define component properties*/
interface HealthButtonProps
{
	text: string;                 // Text to display on the button
	variant?: "default" | "ghost"; // Button type, can be "default" or "ghost" (optional)
	onClick?: () => void;         // Function to execute on button click (optional)
}

/*Define the component*/
export default function HealthButton({ text, variant = "default", onClick }: HealthButtonProps)
{

	// Create a variable to store the button CSS class
	let className;

	// Decide the class based on the 'variant' value
	if (variant === "ghost") {
		className = "btn btn--ghost"; // Ghost style button
	}
	else {
		className = "btn";            // Normal button
	}

	// Return the button with the corresponding class and text
	// Also assign the 'onClick' function if received
	return (
		<button className={className} onClick={onClick}>
			{text}
		</button>
	);
}

