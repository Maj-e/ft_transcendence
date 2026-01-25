import "./Home.css";

export default function Home() {
	return (
		<main className="home">
			<section className="home__hero">
				<h1>ft_transcendence</h1>
				<p>Multiplayer isometric RPG — frontend scaffold ready.</p>
				<div className="home__actions">
					<button className="btn">Play</button>
					<button className="btn btn--ghost">Docs</button>
				</div>
			</section>
		</main>
	);
}
