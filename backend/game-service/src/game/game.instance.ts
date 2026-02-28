import { TurnManager, CharacterFactory, map } from "@game/logic";

export class GameInstance {
    id: string;
    turnManager: TurnManager;
    players: any[] = [];
    started = false;
    hostId: string | null = null;

    constructor(id: string, mapSize:number) {
        this.id = id;
        this.turnManager = new TurnManager([], map);
    }

    addPlayer(userId:string, name:string, classType:string) {

        if (this.started)
            return { success:false, message:"Game already started" };

        if (!this.turnManager.isValidName(name))
            return { success:false, message:"Name taken" };

        const char = CharacterFactory.create(classType, name);
        char.id = userId;
        char.position = this.turnManager.generateRandomPosition();

        this.players.push(char);
        this.turnManager.addPlayer(char);

        if (!this.hostId)
            this.hostId = userId;

        return {
            success:true,
            playerId:userId,
            state:this.state()
        };
    }

    removePlayer(playerId:string){

        this.players = this.players.filter(p=>p.id!==playerId);
        this.turnManager.players =
            this.turnManager.players.filter(p=>p.id!==playerId);

        if (this.hostId===playerId)
            this.hostId = this.players[0]?.id ?? null;

        return { success:true };
    }

    start(){

        if (this.players.length < 2)
            return { success:false, message:"Need at least 2 players" };

        const init = this.turnManager.rollInitiative(this.players) as unknown as {
            players: any[];
            rolls: any[];
        };

        this.turnManager.players = init.players;
        this.turnManager.currentIndex = 0;
        this.started = true;

        return {
            success:true,
            state:this.state(),
            initiative:init.rolls
        };
    }

    performAction(playerId:string, action:any){
        if (!this.started)
            return { success:false, message:"Game not started" };

        return this.turnManager.performAction(playerId, action);
    }

    state(){
        return {
            id:this.id,
            started:this.started,
            hostId:this.hostId,
            playerCount:this.players.length,
            ...this.turnManager.getGameState()
        };
    }

    get activePlayerId(){
        return this.turnManager.activePlayer?.id;
    }
}