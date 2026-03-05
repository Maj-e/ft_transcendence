export type LobbyStatus =
    | "waiting"
    | "in-game"
    | "finished";

export interface LobbyPlayer {
    id: string;
    name: string;
    ready: boolean;
    selectedCharacterId?: string;
    teamId?: string;
}