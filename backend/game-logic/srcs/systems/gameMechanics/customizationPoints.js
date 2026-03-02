const ELIGIBLE_PROJECTS = [
	'Born2beroot',
	'ft_irc',
	'Libft',
	'miniRT',
	'ft_printf',
	'Exam Rank 02',
	'Exam Rank 03',
	'Exam Rank 04',
	'Exam Rank 05',
	'Exam Rank 06',
	'cub3d',
	'get_next_line',
	'minishell',
	'webserv',
	'Philosophers',
	'ft_transcendence',
	'CPP Module 00',
	'CPP Module 01',
	'CPP Module 02',
	'CPP Module 03',
	'CPP Module 04',
	'CPP Module 05',
	'CPP Module 06',
	'CPP Module 07',
	'CPP Module 08',
	'CPP Module 09',
	'push_swap',
	'fract-ol',
	'Inception',
	'pipex',
	'minitalk',
	'NetPractice',
	'FdF',
	'so_long',
	'42_Collaborative_resume',
	'A-Maze-ing',
	'Call Me Maybe',
	'Python Module 00',
	'Python Module 01',
	'Python Module 02',
	'Python Module 03',
	'Python Module 04',
	'Python Module 05',
	'Python Module 06',
	'Python Module 07',
	'Python Module 08',
	'Python Module 09',
	'Python Module 10',
	'RAG against the machine',
	'The Answer Protocol',
	'tree_nity',
	'Agent Smith',
	'Codexion',
	'Fly-in',
	'Pac-Man'
]

export function calculateCustomizationPoints(approvedProjects) {
	if (!approvedProjects || approvedProjects.length === 0) {
		return 0;
	}

	let customizationPoints = 0;
	let pointBreakDown = {};
	
	approvedProjects.forEach((project) => {
		if (!ELIGIBLE_PROJECTS.includes(project.name)) {
			return;
		}

		/* CPP projects give 1-2 points */
		if (isCPPProject(project.name)) {
			const points = Math.min(2, Math.floor((project.finalMark - 80) / 10) + 1);
			pointBreakDown[project.name] = points;
			customizationPoints += points;
		}
		/* Python projects 1 point */
		else if (isPythonProject(project.name)) {
			pointBreakDown[project.name] = 1;
			customizationPoints += 1;
		}
		/* Rest of the projects between 2 and 6 */
		else {
			const points = 2 + Math.floor((project.finalMark - 80) / 10);
			pointBreakDown[project.name] = points;
			customizationPoints += points;
		}
	});
	
	return { total: customizationPoints, breakdown: pointBreakDown };
}

function isCPPProject(name) {
	return (name.startsWith("CPP"));
}

function isPythonProject(name) {
	return (name.startsWith("Python"));
}