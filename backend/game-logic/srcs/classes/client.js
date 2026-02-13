/*
**	Client class keeps track of the client user, intra achievements,
**	project progress and Player Characters created
*/

export class	Client {
	constructor(intraLogin)	{
		this.login = intraLogin;
		this.players = [];
		//this.projects = getProjects();
		//this.coalition = getCoalition();

	}

	/*
	**	Reads the API json for this login and creates a map from the
	**	user's data
	*/
	getProjects()	{
		
	}


	/*
	**	Extracts the users coalition from the API data
	*/
	getCoalition()	{

	}
}