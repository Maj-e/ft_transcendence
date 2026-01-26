import "./HealthButton.css";

/*Definir las propiedades del componente*/
interface HealthButtonProps
{
	text: string;                 // Texto que se mostrará en el botón
	variant?: "default" | "ghost"; // Tipo de botón, puede ser "default" o "ghost" (opcional)
	onClick?: () => void;         // Función que se ejecuta al hacer clic en el botón (opcional)
}

/*Definir el componente*/
export default function HealthButton({ text, variant = "default", onClick }: HealthButtonProps)
{

	// Creamos una variable que guardará la clase CSS del botón
	let className;

	// Decidimos la clase según el valor de 'variant'
	if (variant === "ghost") {
		className = "btn btn--ghost"; // Botón estilo ghost
	}
	else {
		className = "btn";            // Botón normal
	}

	// Devolvemos el botón con la clase y el texto correspondiente
	// También asignamos la función 'onClick' si la recibimos
	return (
		<button className={className} onClick={onClick}>
			{text}
		</button>
	);
}

