// frontend/src/pages/home/Home.tsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";
import { getHealth } from "../../lib/api";
import TermsModal from "../../components/TermsModal";


export default function Home()
{
	const [showTerms, setShowTerms] = useState(false);

	const handleHealthClick = async () =>
	{
		const result = await getHealth();

		const timestamp = typeof result.timestamp === "number"
			? new Date(result.timestamp).toISOString()
			: result.timestamp;

		// (monitor supprimé) 

		// Show a message with status and timestamp
		alert(`Status: ${result.status}\nTimestamp: ${timestamp}`);
	};

	/*Render the Home component*/
	return (
		<div
			className="min-h-screen w-full flex flex-col items-center justify-center text-[#e8d5b0] font-sans gap-8 p-6 pt-16"
		>
			<Navbar />
			<h1 className="mb-8 text-4xl font-bold text-white text-center rounded-xl px-6 py-4" style={{ fontFamily: 'Georgia, serif' }}>
				Welcome to <span className="text-yellow-400">42RPG</span>
			</h1>
			<div className="flex flex-col items-center justify-center w-full max-w-3xl mx-auto">
				<p className="text-center text-xl text-gray-200 leading-relaxed mb-12 mt-4 px-4 py-12 rounded-xl shadow-md relative">
					<span className="block mb-6">
						<span className="text-yellow-400">42RPG</span> is a multiplayer role-playing game where you create your own <span className="text-yellow-400">hero</span> and join epic battles with other players.
					</span>
					<span className="block mb-6">
						To get started, you need to create a character. Go to the <span className="text-yellow-400">Heroes</span> page and click <span className="text-yellow-400">"Add a new Hero"</span>. Choose your class, customize your stats, and save your hero.
					</span>
					<span className="block mb-6">
						During character customization, you can equip your hero with special items. The number of <span className="text-yellow-400">customization points</span> you have depends on your <span className="text-yellow-400">approved projects in the intra</span>. The more approved projects and their marks, the more <span className="text-yellow-400">powerful items and abilities</span> you can unlock and use!
					</span>
					<span className="block mb-6">
						Once you have a character, you can join a game session from the <span className="text-yellow-400">Play</span> menu. Select a <span className="text-yellow-400">lobby</span>, invite <span className="text-yellow-400">friends</span>, or join an <span className="text-yellow-400">open match</span>. Your hero will fight, level up, and earn <span className="text-yellow-400">rewards</span> as you play!
					</span>
					<span className="block">
						If you have no character yet, you must create one before joining a game. You can always view and manage your <span className="text-yellow-400">heroes</span> from the <span className="text-yellow-400">Heroes</span> page.
					</span>
				</p>
			</div>
			<div className="mt-4 flex gap-4 flex-wrap justify-center">
			</div>

			{/* Footer: Terms & Privacy link */}
			<div className="mt-4 mb-8 text-center relative z-50">
				<span
					onClick={() => setShowTerms(true)}
					role="button"
					tabIndex={0}
					onKeyDown={(e) => e.key === 'Enter' && setShowTerms(true)}
					className="cursor-pointer hover:underline"
					style={{ 
						color: "#facc15", 
						fontSize: "14px",
						display: "inline-block",
						visibility: "visible",
						opacity: 1
					}}
				>
					Terms of Service &amp; Privacy Policy
				</span>
			</div>

			<TermsModal open={showTerms} onClose={() => setShowTerms(false)} />
		</div>
	);
}
