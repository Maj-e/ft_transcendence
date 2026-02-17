export function calculateCustomizationPoints(approvedProjects) {
	if (!approvedProjects || approvedProjects.length() === 0) {
		return 0;
	}

	let customizationPoints = 0;
	approvedProjects.forEach((project) => {
		if (isCPPProject(project.name) || isPythonProject(project.name))
			customizationPoints += 2;
		else
			customizationPoints += 2 + Math.floor((project.finalMark - 80) / 10);
	});
	
	return customizationPoints;
}

function isCPPProject(name) {
	return (name.startsWith("CPP"));
}

function isPythonProject(name) {
	return (name.startsWith("Python"));
}